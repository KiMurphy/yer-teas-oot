"""Depth check for Yer Tea's Oot: finds people (and the lampposts and bus shelters they pass) drawn in the wrong order or at the wrong size for where they stand.

Every scene is flat 2D, so depth is faked two ways: someone further away stands higher up the ground (smaller feet y)
and is drawn smaller, and nearer people are drawn later so they overlap the further ones. This opens the real game,
records every person() call in every scene (the still picture and several frames of the animation on top of it),
and reports:

  ORDER  two people overlap on screen and the one further away was drawn on top of the nearer one
         (usually someone from the animation layer drawn over the still picture, which is always underneath)
  SIZE   on outdoor ground, someone much bigger or smaller than the others standing at the same depth

Usage: python3 tools/depth.py [--all] [--shots]
  --all    list every problem rather than the first few per scene
  --shots  save a screenshot of each scene with problems marked to tools/shots/depth_<scene>.png
Exits non-zero if any ORDER problem is found. SIZE findings are reported for a look, not failed.
"""
import asyncio, json, pathlib, sys
from playwright.async_api import async_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from browser import serve, PORT, SHOTS

# Places where people sit, kneel or stand on different floors by design: size isn't checked there.
NO_SIZE = {'gran', 'subway', 'bus', 'train', 'bar', 'greggs', 'shop', 'flat', 'kghall', 'kgdali', 'close', 'central', 'news', 'backgreen'}

RECORD = """async ([scene, variant]) => {
  if (!window._depthHooked){
    window._depthHooked = true; window._log = []; window._frame = 0;
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = cb => raf(t => { window._frame++; cb(t); });
    const rec = (g, kind, x0, x1, feet, top, who) => { if (window._logging) window._log.push({layer: g.canvas === art.cv ? 'anim' : 'still',
      frame: window._frame, kind, x0, x1, feet, h: feet - top, x: (x0 + x1) / 2, who, seq: window._log.length}); };
    const wrap = (name, box) => { const real = window[name]; if (typeof real !== 'function') return; window[name] = function(g, ...a){ box(g, ...a); return real.apply(this, arguments); }; };
    wrap('person', (g, x, feet, h, o) => rec(g, 'person', x - h * 0.22, x + h * 0.22, feet, feet - h, (o && (o.id !== undefined ? String(o.id) : o.body)) || ''));
    wrap('wheelchair', (g, x, feet, h, o) => rec(g, 'person', x - h * 0.25, x + h * 0.25, feet, feet - h * 0.9, 'wheelchair'));
    /* Things people walk past, which also have to be drawn in the right order: */
    wrap('lamppost', (g, x, foot, h) => rec(g, 'lamppost', x - 3, x + 3, foot, foot - h, 'lamppost'));
    wrap('busShelter', (g, sx, sw, sy, sh, G) => rec(g, 'bus shelter', sx - G * 0.03, sx + sw, sy, sy - sh * 1.15, 'bus shelter'));
  }
  beginRun(); s.scene = scene; s.t = 11*60+20; s.head = s.guts = s.fear = 20; s.water = 70; s.msg = null;
  if (variant === 'krishna'){ s.visits.centre = 1; s.f.krishnaAt = s.t; s.f.krishnaVisit = 1; }
  if (variant === 'procession'){ s.visits.street = 1; const ev = EVENTS.find(e => /procession|piper/i.test(e.run.toString())); s.msg = {text: 'You arrive.', events: [ev.run()]}; }
  save(); render(); window._log = []; window._logging = true; art.sig = null; sceneUpdate();
  await new Promise(r => setTimeout(r, 1600));
  window._logging = false;
  return {key: artKey(), G: art.G, W: art.W, log: window._log};
}"""

def problems(rec):
    log, G, key = rec['log'], rec['G'], rec['key']
    still = [p for p in log if p['layer'] == 'still']
    # the last still picture only (scenes can be rebuilt on resize)
    if still:
        last = max(p['seq'] for p in still); first = last
        while any(p['seq'] == first - 1 and p['layer'] == 'still' for p in still): first -= 1
        still = [p for p in still if p['seq'] >= first]
    frames = sorted({p['frame'] for p in log if p['layer'] == 'anim'})
    picks = frames[::max(1, len(frames) // 6)][:6] or [None]
    box = lambda p: (p['x0'], p['feet'] - p['h'], p['x1'], p['feet'])
    def overlap(a, b):
        A, B = box(a), box(b)
        w = min(A[2], B[2]) - max(A[0], B[0]); h = min(A[3], B[3]) - max(A[1], B[1])
        if w <= 0 or h <= 0: return 0
        return w * h / min((A[2]-A[0])*(A[3]-A[1]), (B[2]-B[0])*(B[3]-B[1]))
    order, seen = [], set()
    for f in picks:
        drawn = still + [p for p in log if p['layer'] == 'anim' and p['frame'] == f]
        for i, near in enumerate(drawn):
            for far in drawn[i+1:]:
                # `far` was drawn after `near`: wrong if it stands clearly further back and covers part of `near`
                people = [p for p in (near, far) if p['kind'] == 'person']
                if not people: continue
                if near['kind'] == far['kind'] == 'person': further = near['feet'] - far['feet'] > max(near['h'], far['h']) * 0.12 and far['h'] < near['h'] * 0.97
                else: further = near['feet'] - far['feet'] > people[0]['h'] * 0.06
                if further and overlap(near, far) > (0.12 if len(people) == 2 else 0.02):
                    k = (round(near['x'] / 20), round(near['feet'] / 20), round(far['feet'] / 20), far['layer'])
                    if k in seen: continue
                    seen.add(k); order.append((near, far))
    size = []
    ground = [p for p in still + [p for p in log if p['layer'] == 'anim' and p['frame'] == picks[0]] if p['kind'] == 'person']
    if key not in NO_SIZE and len(ground) >= 4:
        # Fit h = a*(feet - horizon) through everyone; flag anyone more than 30% off the line.
        n = len(ground); mx = sum(p['feet'] for p in ground) / n; my = sum(p['h'] for p in ground) / n
        vx = sum((p['feet'] - mx) ** 2 for p in ground)
        a = sum((p['feet'] - mx) * (p['h'] - my) for p in ground) / vx if vx else 0
        for p in ground:
            want = my + a * (p['feet'] - mx)
            if want > 0 and abs(p['h'] - want) / want > 0.3: size.append((p, want))
    return order, size

async def main():
    show_all, shots = '--all' in sys.argv, '--shots' in sys.argv
    httpd = serve(); bad = 0
    async with async_playwright() as pw:
        b = await pw.chromium.launch()
        for tag, vp in [('phone', {'width': 390, 'height': 844}), ('desktop', {'width': 1280, 'height': 800})]:
            pg = await b.new_page(viewport=vp)
            await pg.goto(f'http://127.0.0.1:{PORT}/index.html'); await pg.wait_for_timeout(300)
            scenes = await pg.evaluate('() => Object.keys(S)')
            runs = [(sc, None) for sc in scenes] + [('centre', 'krishna'), ('street', 'procession')]
            done = set()
            for sc, variant in runs:
                rec = await pg.evaluate(RECORD, [sc, variant])
                name = rec['key'] + (f' ({variant})' if variant else '')
                if name in done: continue
                done.add(name)
                order, size = problems(rec)
                if not order and not size: continue
                bad += len(order)
                print(f'{tag:8} {name}: {len(order)} order, {len(size)} size')
                for near, far in order[: None if show_all else 3]:
                    print(f'   ORDER  {far["layer"]} {far["kind"]} h={far["h"]:.0f} feet={far["feet"]:.0f} x={far["x"]:.0f} drawn over '
                          f'{near["layer"]} {near["kind"]} h={near["h"]:.0f} feet={near["feet"]:.0f} x={near["x"]:.0f}')
                for p, want in size[: None if show_all else 3]:
                    print(f'   SIZE   {p["layer"]} figure at feet={p["feet"]:.0f} x={p["x"]:.0f} is h={p["h"]:.0f}, others there are about {want:.0f}')
                if shots:
                    SHOTS.mkdir(exist_ok=True)
                    marks = [[f['x'], f['feet'], f['h'], 'red'] for _, f in order] + [[p['x'], p['feet'], p['h'], 'orange'] for p, _ in size]
                    await pg.evaluate("""(m) => { document.querySelectorAll('.depthmark').forEach(e=>e.remove());
                      for (const [x,f,h,c] of m){ const d=document.createElement('div'); d.className='depthmark';
                        Object.assign(d.style,{position:'fixed',left:(x-h*0.25)+'px',top:(f-h)+'px',width:(h*0.5)+'px',height:h+'px',border:'2px solid '+c,zIndex:99,pointerEvents:'none'}); document.body.appendChild(d); } }""", marks)
                    await pg.screenshot(path=str(SHOTS / f'depth_{tag}_{name.replace(" ", "_")}.png'))
                    await pg.evaluate("() => document.querySelectorAll('.depthmark').forEach(e=>e.remove())")
            await pg.close()
        await b.close()
    httpd.shutdown()
    print('Depth: ' + ('no one drawn in front of someone nearer.' if not bad else f'{bad} people drawn over someone nearer.'))
    sys.exit(1 if bad else 0)

asyncio.run(main())
