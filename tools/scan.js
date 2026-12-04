// Story scans for Yer Tea's Oot: things the balance check doesn't look at.
//  1. Text: thousands of sunny runs, looking for broken text or rain words after the sun comes out.
//  2. Set pieces: how often the procession, the haggis and the Hare Krishnas turn up.
//  3. The cone: soft-locks while you wear it, and any cone line said twice in one run.
// Usage: node tools/scan.js   (exits non-zero if anything is wrong)
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '../game');
const src = ['engine.js', 'story.js'].map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
const G = new Function('audioEnding', src + `
  return { fresh, sceneOf, applyChoice, canPay, coneStage, get s(){ return s; }, set s(v){ s = v; } };`)(() => {});
const next = r => Math.imul(r ^ 0x9e3779b9, 2654435761) >>> 0;
const avail = () => G.sceneOf(G.s.scene).choices.filter(c => !c.blocked && (!c.show || c.show()) && (!c.cost || G.canPay(c.cost)));
const flat = x => typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(flat) : x && typeof x === 'object' ? Object.values(x).flatMap(flat) : [];
let problems = 0;
const report = (ok, label, detail) => { console.log((ok ? 'PASS ' : 'FAIL ') + label.padEnd(44) + detail); if (!ok) problems++; };

/* 1. Sunny text */
{
  const broken = new Set(), rain = new Set();
  const RAIN = /\b(rain|drizzle|puddle|wet|umbrellas)\b/i, ALLOWED = /selling umbrellas an hour ago/;
  for (let n = 0; n < 4000; n++) {
    G.s = G.fresh(); G.s.screen = 'game'; G.s.seed = (n * 2654435761) >>> 0; G.s.taps = { mode: 'chosen', at: n % 2 ? 0 : 11 * 60 + 10 };
    let r = n;
    const look = t => { if (/undefined|NaN|\[object/.test(t)) broken.add(t.slice(0, 100)); if (G.s.f.sun && RAIN.test(t) && !ALLOWED.test(t)) rain.add(G.s.scene + ': ' + t.match(/.{0,40}\b(rain|drizzle|puddle|wet|umbrellas)\b.{0,20}/i)[0]); };
    for (let i = 0; i < 300 && G.s.screen !== 'ending'; i++) {
      const sc = G.sceneOf(G.s.scene), ch = avail();
      [...flat(sc.text), ...flat(G.s.msg)].forEach(look);
      r = next(r); G.applyChoice(ch[r % ch.length]); if (G.s.news) G.s.news = false;
    }
    if (G.s.ending) flat([G.s.ending.text, G.s.ending.wholeText]).forEach(look);
  }
  report(!broken.size, 'no broken text in 4,000 sunny runs', broken.size ? [...broken][0] : 'clean');
  report(!rain.size, 'no rain after the sun comes out', rain.size ? [...rain][0] : 'clean');
}

/* 2. Set pieces */
{
  const seen = { street: 0, centre: 0, kghall: 0 }, got = { proc: 0, kr: 0, hag: 0 };
  for (let n = 0; n < 6000; n++) {
    G.s = G.fresh(); G.s.screen = 'game'; G.s.seed = (n * 2654435761 + 7) >>> 0; let r = n * 7 + 1;
    for (let i = 0; i < 300 && G.s.screen !== 'ending'; i++) { const ch = avail().filter(c => !c.cone); r = next(r); G.applyChoice(ch[r % ch.length] || avail()[0]); }
    for (const k in seen) if (G.s.visits[k]) seen[k]++;
    if (G.s.f.procAt) got.proc++; if (G.s.f.krishnaAt) got.kr++; if (G.s.f.haggisAt) got.hag++;
  }
  const p = (a, b) => Math.round(100 * a / b);
  const rates = [p(got.proc, seen.street), p(got.hag, seen.kghall), p(got.kr, seen.centre)];
  report(rates.every(x => x >= 25 && x <= 60), 'set pieces turn up about equally (25-60%)', `procession ${rates[0]}%, haggis ${rates[1]}%, Krishnas ${rates[2]}%`);
}

/* 3. The cone */
{
  let stuck = 0, brokeBlocked = 0, kgBlocked = 0, kgSeen = 0, maxSteps = 0;
  const dupes = {};
  for (let n = 0; n < 4000; n++) {
    G.s = G.fresh(); G.s.screen = 'game'; G.s.seed = (n * 2654435761 + 3) >>> 0; let r = n * 13 + 5, i = 0; const said = {};
    for (; i < 400 && G.s.screen !== 'ending'; i++) {
      const all = G.sceneOf(G.s.scene).choices, ch = avail();
      if (!ch.length) break;
      if (G.s.scene === 'street' && G.coneStage() >= 2) {
        const kg = all.find(c => c.go === 'kgout' && (!c.show || c.show())), sub = all.find(c => c.go === 'subway' && (!c.show || c.show()));
        const broke = !sub || (sub.cost && !G.canPay(sub.cost)) || sub.blocked;
        if (kg) { kgSeen++; if (kg.blocked) { kgBlocked++; if (broke) brokeBlocked++; } }
      }
      r = next(r);
      // put the cone on, and now and again take it off and put it back, to shake out repeated lines
      const pool = ch.filter(c => !c.cone && !/into bed|Lie back|Buckfast/.test(c.label));
      const pick = ch.find(c => /Put the cone on/.test(c.label)) || (r % 9 === 0 && ch.find(c => /Take the cone off/.test(c.label))) || (pool.length ? pool : ch)[r % (pool.length || ch.length)];
      const before = G.s.msg; G.applyChoice(pick); if (G.s.news) G.s.news = false;
      if (G.s.msg !== before) for (const e of (G.s.msg && G.s.msg.events) || []) if (e && e.who === 'THE CONE' && e.text !== 'No.') { const k = e.text.slice(0, 50); said[k] = (said[k] || 0) + 1; }
    }
    maxSteps = Math.max(maxSteps, i); if (G.s.screen !== 'ending') stuck++;
    for (const [k, v] of Object.entries(said)) if (v > 1) dupes[k] = (dupes[k] || 0) + 1;
  }
  report(!stuck, 'wearing the cone never gets you stuck', `${stuck} of 4,000 stuck, longest run ${maxSteps} choices`);
  report(!brokeBlocked, 'cone never blocks Kelvingrove when skint', `Kelvingrove blocked on ${Math.round(100 * kgBlocked / Math.max(1, kgSeen))}% of visits, ${brokeBlocked} when skint`);
  const d = Object.keys(dupes);
  report(!d.length, 'no cone line said twice in one run', d.length ? d[0] : 'clean');
}
process.exit(problems ? 1 : 0);
