"""Browser test for Yer Tea's Oot: opens the real game in Chromium at phone and desktop sizes and checks it works.

  - every scene draws (plain, wearing the cone, and with the cone in charge), with no page errors
  - every ending draws in several places, and the endings collection fills up
  - the secret ending, the coda, the credits and the title screen
  - each ending shows the right picture (Gran's table, the back garden, or where you were)
  - taps aff: locked, unlocked by reaching Gran's, the surprise, the title button, the broadcast
  - the procession and the Hare Krishnas carry on after you act, and the moment's text stays on screen
  - the wee sweet, the main menu, the cone's final warning, the picture staying put with More open
  - results codes made by real play decode with tools/results.js
  - how long a tap takes with the processor slowed to a quarter of its speed

Usage: python3 tools/browser.py [--shots]     (--shots also saves screenshots to tools/shots/)
Needs: pip install playwright && playwright install chromium   (already present in Claude's workspace)
"""
import asyncio, http.server, json, pathlib, socketserver, subprocess, sys, threading
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
GAME, SHOTS = ROOT / "game", ROOT / "tools" / "shots"
PORT = 8791
failures = []

def check(ok, label, detail=""):
    print(("PASS " if ok else "FAIL ") + label.ljust(46) + str(detail))
    if not ok: failures.append(label)

def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **k): super().__init__(*a, directory=str(GAME), **k)
        def log_message(self, *a): pass
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.TCPServer(("127.0.0.1", PORT), Quiet)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd

FULL = """async () => {
  const out={scenes:0, fails:[]};
  for (const sc of Object.keys(S)) for (const st of [{},{cone:true,f:{wearing:true,worn:10}},{cone:true,f:{wearing:true,worn:70}}]){
    s=fresh(3); s.screen='game'; s.scene=sc; s.t=12*60; s.cash=8; s.phone=true; if (st.cone) s.cone=true; Object.assign(s.f, st.f||{});
    try { render(); await new Promise(r=>setTimeout(r,30)); out.scenes++; } catch(e){ out.fails.push(sc+': '+e.message); } }
  localStorage.clear();
  const kinds=[['gran',{t:13*60+40,head:30,guts:30,fear:20,water:70}],['gran',{t:13*60+50,head:70,guts:30,fear:20,water:70}],['gran',{t:14*60+20,head:30,guts:30,fear:20,water:70}],
    ['boak',{}],['collapse',{}],['fear',{}],['dry',{}],['spiral',{}],['missed',{t:15*60}],['whitey',{}],['shamed',{t:13*60+40,head:97,guts:97}],['coneshame',{}],['conehome',{}],['duke',{}],['endofline',{}],['nomans',{}],['bedrot',{}],['tonic',{}]];
  for (const place of ['street','subway','bar','park','flat','duke','kghall']) for (const [k,st] of kinds){
    s=fresh(7); s.screen='game'; s.scene='walk'; s.lastPlace=place; Object.assign(s,st);
    try { ending(k); s.screen='ending'; render(); await new Promise(r=>setTimeout(r,10)); } catch(e){ out.fails.push('ending '+k+'@'+place+': '+e.message); } }
  out.found=Object.keys(loadFound()).filter(k=>ENDINGS.some(e=>e.id===k)).length+' of '+ENDINGS.length;
  s=fresh(9); s.screen='game'; s.scene='walk'; Object.assign(s,{t:13*60+40,head:30,guts:30,fear:20,water:70}); CLUES.forEach(c=>s.f['c_'+c]=1);
  ending('gran'); s.screen='ending'; render(); document.getElementById('followGerry').click(); await new Promise(r=>setTimeout(r,150));
  out.secret=s.screen==='whole' && !!loadFound().whole;
  /* the Whole Story goes straight on to the next Sunday; the endings screen can replay it */
  { const n=document.getElementById('nextSunday'); if (n){ n.click(); await new Promise(r=>setTimeout(r,150)); } out.coda=s.screen; }
  s.screen='endings'; render(); out.replay=!!document.getElementById('different');
  /* a bad ending never offers the next Sunday, even with every ending found */
  s=fresh(11); s.screen='game'; s.scene='walk'; ending('boak'); s.screen='ending'; render(); out.badCoda=!!document.getElementById('different') || !!document.getElementById('nextSunday');
  s.screen='coda'; render();
  const cr=document.getElementById('credits'); if (cr){ cr.click(); await new Promise(r=>setTimeout(r,200)); } out.credits=s.screen;
  s=fresh(); s.screen='title'; render(); out.title=!!document.getElementById('start') || !!document.getElementById('resume');
  return out; }"""

ENDMAP = """() => { const out={};
  const at=(setup,kind,place)=>{ beginRun(); s.scene=place||'walk'; s.lastPlace=place||'walk'; setup(); ending(kind); return [s.ending.id, artKey(), artKey()==='gran'?tableMood():null]; };
  out.best=at(()=>{s.t=13*60+40;s.head=s.guts=s.fear=20;},'gran');
  out.ok=at(()=>{s.t=13*60+40;s.head=20;s.guts=75;s.fear=20;},'gran');
  out.late=at(()=>{s.t=14*60+25;s.head=s.guts=s.fear=20;},'gran');
  out.shamed=at(()=>{s.t=13*60+40;s.head=97;s.guts=97;},'gran');
  out.missed=at(()=>{s.t=15*60;},'missed','street');
  out.boak=at(()=>{},'boak','train');
  out.tonic=at(()=>{},'tonic','flat');
  return out; }"""

async def main():
    shots = "--shots" in sys.argv
    if shots: SHOTS.mkdir(exist_ok=True)
    httpd = serve()
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for w, h, tag in [(390, 844, "phone"), (1280, 800, "desktop")]:
            pg = await b.new_page(viewport={"width": w, "height": h}); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto(f"http://127.0.0.1:{PORT}/index.html"); await pg.wait_for_timeout(400)
            r = await pg.evaluate(FULL)
            check(not r["fails"] and r["scenes"] >= 57, f"{tag}: every scene and ending draws", f"{r['scenes']} scene views, {r['found']} endings" + (f" -- {r['fails'][0]}" if r["fails"] else ""))
            check(r["secret"] and r["coda"] == "coda" and r["credits"] == "credits" and r["title"], f"{tag}: secret ending, coda, credits, title", "ok" if r["secret"] else r)
            check(r["replay"] and not r["badCoda"], f"{tag}: next Sunday only after the Whole Story", "ok" if r["replay"] and not r["badCoda"] else r)
            if shots:
                for sc in ["flat", "street", "centre", "bar", "central", "park", "kgdali", "subway"]:
                    await pg.evaluate("(sc) => { beginRun(); s.scene=sc; s.head=20;s.guts=20;s.fear=20;s.water=70; s.msg=null; save(); }", sc)
                    await pg.wait_for_timeout(900); await pg.screenshot(path=str(SHOTS / f"{tag}-{sc}.png"))
            check(not errs, f"{tag}: no page errors", errs[0] if errs else "clean")
            await pg.close()

        pg = await b.new_page(viewport={"width": 390, "height": 844}); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.goto(f"http://127.0.0.1:{PORT}/index.html"); await pg.wait_for_timeout(300)

        m = await pg.evaluate(ENDMAP)
        good = (m["best"][1] == "gran" and m["best"][2]["k"] == "best" and m["late"][2]["k"] == "late" and m["late"][2].get("carve")
                and m["shamed"][2]["k"] == "shamed" and m["missed"][1] == "gran" and m["missed"][2]["k"] == "missed"
                and m["boak"][1] == "train" and m["tonic"][1] == "flat")
        check(good, "endings show the right picture", "Gran's table x5, train, flat" if good else json.dumps(m))

        t = await pg.evaluate("""() => { localStorage.clear(); const out={};
          beginRun(); out.locked=!s.taps;
          s.t=13*60+50; s.head=s.guts=s.fear=20; ending('gran'); recordEnding(s.ending); out.unlocked=!!loadTaps().unlocked;
          let n=0; do { beginRun(); n++; } while(!s.taps && n<5); out.surpriseWithin=n; out.mode=s.taps&&s.taps.mode; return out; }""")
        check(t["locked"] and t["unlocked"] and t["surpriseWithin"] <= 3 and t["mode"] == "surprise", "taps aff: locked, unlocks, surprise within 3", t)
        n = await pg.evaluate("""() => { beginRun(true); const sc=sceneOf('flat'); const i=sc.choices.findIndex(c=>c.go==='street'); choose(sc.choices[i],i); return [s.scene, !!s.news, sunny()]; }""")
        await pg.wait_for_timeout(400)
        check(n == ["street", True, True] and await pg.is_visible("#newsGo"), "taps aff: broadcast on first step outside", n)
        await pg.click("#newsGo"); await pg.wait_for_timeout(200)
        await pg.evaluate("() => { localStorage.setItem('grans-taps', JSON.stringify({unlocked:true,seen:true})); s=fresh(); render(); }"); await pg.wait_for_timeout(300)
        check(await pg.is_visible("#tapsRun"), "taps aff: title button once seen")

        for scene, pat, what in [("street", "procession|piper", "procession"), ("centre", "Krishna", "Hare Krishnas")]:
            await pg.evaluate("""([sc,pat]) => { beginRun(); s.head=30;s.guts=30;s.fear=30;s.water=70; s.scene=sc; s.visits[sc]=1;
              const ev=EVENTS.find(e=>new RegExp(pat,'i').test(e.run.toString())); s.msg={text:'You arrive.', events:[ev.run()]}; save(); }""", [scene, pat])
            await pg.wait_for_timeout(400); await pg.click(".moment .choice"); await pg.wait_for_timeout(400)
            r = await pg.evaluate("(sc) => [sc==='street' ? !!art.proc : (s.f.krishnaVisit===s.visits.centre), document.querySelectorAll('.earlier').length]", scene)
            check(r[0] and r[1] == 1, f"{what} carry on, and their text stays", r)

        r = await pg.evaluate("""() => { beginRun(); s.f.sweet=true; s.guts=60; render(); const sc=sceneOf(s.scene); const i=sc.choices.findIndex(c=>/wee sweet/.test(c.label));
          const chip=!!document.querySelector('.chip') && document.body.innerHTML.includes('A wee sweet'); choose(sc.choices[i],i); return [chip, Math.round(s.guts), !!s.f.sweetEaten]; }""")
        check(r[0] and r[1] == 52 and r[2], "the wee sweet: chip, eat it, settles the Guts", r)

        await pg.evaluate("() => { localStorage.clear(); beginRun(); statusOpen=true; save(); }"); await pg.wait_for_timeout(300)
        await pg.click("#menuBtn"); await pg.click("#menuNo"); stay = await pg.evaluate("() => s.screen")
        await pg.click("#menuBtn"); await pg.click("#menuYes"); await pg.wait_for_timeout(300)
        title = await pg.evaluate("() => s.screen"); await pg.click("#resume"); await pg.wait_for_timeout(300)
        back = await pg.evaluate("() => s.screen")
        check(stay == "game" and title == "title" and back == "game", "main menu: stay, leave, carry on", [stay, title, back])

        r = await pg.evaluate("""() => { beginRun(); s.scene='park'; s.cone=true; s.f.wearing=true; s.f.worn=70; s.f.defy=5; s.head=s.guts=s.fear=30; s.water=70; statusOpen=true; save();
          const all=sceneOf(s.scene).choices, fav=coneFavourite(all); const i=all.findIndex(c=>!c.blocked&&!c.cone&&(!c.show||c.show())&&c.label!==fav.label&&!c.go&&(!c.cost||canPay(c.cost)));
          choose(all[i],i); return [!!s.f.coneWarned, document.body.classList.contains('conewarn'), !!document.querySelector('.chip.angry'), s.screen]; }""")
        check(r == [True, True, True, "game"], "the cone warns before it welds", r)

        await pg.evaluate("() => { beginRun(); s.scene='centre'; statusOpen=false; save(); }"); await pg.wait_for_timeout(500)
        g0 = await pg.evaluate("() => art.G"); await pg.click("#moreBtn"); await pg.wait_for_timeout(500); g1 = await pg.evaluate("() => art.G")
        check(abs(g0 - g1) < 0.5, "picture stays put with More open", f"{g0:.0f} / {g1:.0f}")

        # real play makes real results codes, and the decoder replays them
        code = await pg.evaluate("""() => { localStorage.clear();
          for (const seed of [11,12,13]){ s=fresh(seed); s.screen='game'; let r=seed;
            for (let i=0;i<200 && s.screen==='game';i++){ if (s.news) s.news=false;
              const sc=sceneOf(s.scene), ok=sc.choices.map((c,j)=>[c,j]).filter(([c])=>!c.blocked&&(!c.show||c.show())&&(!c.cost||canPay(c.cost)));
              r=(Math.imul(r^0x9e3779b9,2654435761)>>>0); const [c,j]=ok[r%ok.length]; choose(c,j); }
            if (s.ending) recordEnding(s.ending); }
          return resultsCode(); }""")
        (ROOT / "tools" / ".codes.txt").write_text(code)
        out = subprocess.run(["node", str(ROOT / "tools" / "results.js"), str(ROOT / "tools" / ".codes.txt")], capture_output=True, text=True).stdout
        check("3 finished run(s)" in out and "couldn't be replayed" not in out, "results codes decode and replay", out.splitlines()[0] if out else "no output")

        cdp = await pg.context.new_cdp_session(pg); await cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4})
        times = await pg.evaluate("""async () => { beginRun(); save(); const out=[];
          for (const dest of ['street','kgout','park','centre']){ const sc=sceneOf(s.scene); const i=sc.choices.findIndex(c=>c.go===dest && !c.blocked && (!c.show||c.show()));
            if (i<0) continue; const t0=performance.now(); choose(sc.choices[i],i); await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))); out.push(Math.round(performance.now()-t0)); if (s.news){ s.news=false; save(); } }
          return out; }""")
        check(times and max(times) < 600, "taps answer quickly at quarter speed", f"{times} ms")
        check(not errs, "no page errors in feature tests", errs[0] if errs else "clean")
        await b.close()
    httpd.shutdown()
    print("\nAll browser checks passed." if not failures else f"\n{len(failures)} browser check(s) failed.")
    sys.exit(1 if failures else 0)

if __name__ == '__main__':
    asyncio.run(main())
