// Balance check for Yer Tea's Oot.
// Plays thousands of games with different kinds of player against the real engine.js + story.js,
// then fails if any ending can't be reached, anything gets stuck, or the difficulty drifts out of range.
//
// Usage:  node tools/check.js            normal runs
//         TAPS=1 node tools/check.js     every run is a taps-aff run
//         node tools/check.js --trace    also print one expert run step by step
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '../game');
const src = ['engine.js', 'story.js'].map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
const G = new Function('audioEnding', src + `
  return { fresh, sceneOf, applyChoice, canPay, coneStage, coneFavourite, CLUES, get s(){ return s; }, set s(v){ s = v; } };`)(() => {});

const visible = () => G.sceneOf(G.s.scene).choices.filter(c => !c.blocked && (!c.show || c.show()) && (!c.cost || G.canPay(c.cost)));
const prand = n => (Math.imul(n ^ 0x9e3779b9, 2654435761) >>> 0) / 4294967296;
const T = t => Math.floor(t / 60) + ':' + String(Math.round(t % 60)).padStart(2, '0');
const errors = [];

function play(policy, seed) {
  G.s = G.fresh(seed >>> 0); G.s.screen = 'game';
  if (process.env.TAPS) G.s.taps = { mode: 'chosen', at: 0 };
  const trail = [];
  try {
    for (let i = 0; i < 300 && G.s.screen !== 'ending'; i++) {
      const ch = visible();
      if (!ch.length) { errors.push('no choices at ' + G.s.scene); break; }
      const c = policy(ch, G.s, seed * 31 + i);
      trail.push(`${T(G.s.t)} ${G.s.scene}: ${c.label}  [H${Math.round(G.s.head)} G${Math.round(G.s.guts)} W${Math.round(G.s.water)} F${Math.round(G.s.fear)}]`);
      G.applyChoice(c);
      if (G.s.news) G.s.news = false;                       // the broadcast is a screen you tap past
    }
  } catch (e) { errors.push(e.stack.split('\n').slice(0, 3).join(' | ')); }
  const e = G.s.ending || { kind: 'stuck' };
  return { id: e.kind === 'gran' ? 'gran:' + e.sub : e.kind, whole: !!e.canWhole, t: G.s.t, trail };
}

/* ---- kinds of player ---- */
const random = (ch, s, n) => ch[Math.floor(prand(n) * ch.length)];
// 'Finish the Buckfast' is a knowing first-screen gamble (nine in ten end the run), so sensible players rarely take it.
const weight = l => /water|Irn-Bru|Lucozade|Paracetamol|Sausage roll|chips/i.test(l) ? 6
  : /Lie back down|one more|Close your eyes|Finish the Buckfast/.test(l) ? 0.15 : /Hair of the dog/.test(l) ? 0.6
  : /Back out|Go back up/.test(l) ? 1.2 : /Head out|Head for|Get the|bus|taxi|Ring|subway|Keep walking|Go into the Lorne|Wait on a bench|Search/.test(l) ? 3 : 1.5;
const sensible = (ch, s, n) => {
  const ws = ch.map(c => (/corner shop|Greggs/.test(c.label) && !s.visits[/shop/.test(c.label) ? 'shop' : 'greggs']) ? 5 : weight(c.label));
  let r = prand(n) * ws.reduce((a, b) => a + b, 0);
  for (let i = 0; i < ch.length; i++) { r -= ws[i]; if (r <= 0) return ch[i]; } return ch[ch.length - 1];
};
const attentive = (ch, s, n) => {
  const good = ch.find(c => /water|Irn-Bru|Lucozade|Paracetamol|Sausage roll|chips|shower/i.test(c.label)); if (good) return good;
  const enter = ch.find(c => /corner shop|Greggs/.test(c.label) && !s.visits[/shop/.test(c.label) ? 'shop' : 'greggs']); if (enter) return enter;
  const ok = ch.filter(c => !/Lie back|one more|Close your eyes|Hair of the dog|Go back up|Go into|cure|Take him up|into bed|Buckfast/.test(c.label));
  const pool = ok.length ? ok : ch; return pool[Math.floor(prand(n) * pool.length)];
};
// Someone who knows the game: hunts the clues and gets to Gran's on time, reads the morning, and budgets.
// On a skint morning they keep the bus fare to Cathcart (2.80) back, and if that leaves no subway fare,
// they walk into town through Kelvingrove and the park instead.
const expert = (ch, s) => {
  const pick = re => ch.find(c => re.test(c.label));
  const first = list => { for (const p of list) { const c = ch.find(c => c.label.startsWith(p)); if (c) return c; } return null; };
  // paracetamol and Irn-Bru come first; the fare home is kept back only once those are bought
  const reserve = () => (s.f.para && s.f.bru ? 2.80 : 0) + (s.f._walkIn || s.visits.subway ? 0 : 1.80);
  const spare = a => s.phone || s.cash - a >= reserve();
  if (s.scene === 'flat') { if (!s.f.tap) return pick(/tap water/); const c = first(['Search the flat', 'Have a shower', 'Take the cone', 'Look at the cone', 'Head out']) || ch[0];
    if (/Head out/.test(c.label)) s.f._walkIn = !s.phone && s.cash < 4.5; return c; }
  if (s.scene === 'close') return pick(/out|street/i) || ch[0];
  if (s.scene === 'street' && s.morning === 'jittery' && !s.f.fag && s.guts <= 55) { const c = pick(/Bum a fag/); if (c) return c; }
  if (s.scene === 'street') { if (!s.f._g) return pick(/Greggs/) || ch[0]; if (!s.f._s) return pick(/corner shop/) || ch[0];
    return (s.f._walkIn ? pick(/Kelvingrove/) : pick(/subway/)) || pick(/Kelvingrove/) || ch[0]; }
  if (s.scene === 'greggs') { const c = !s.f.sroll && spare(1.30) && pick(/Sausage roll/); if (c) return c; s.f._g = 1; return pick(/Back out/) || ch[0]; }
  if (s.scene === 'shop') { const c = (spare(1.45) && pick(/Irn-Bru/)) || (s.guts <= 70 && spare(0.79) && pick(/Paracetamol/)) || (s.guts <= (s.morning === 'delicate' ? 50 : 70) && spare(0.95) && pick(/Bottle of water/)) || pick(/Ask Mr Anwar/); if (c) return c; s.f._s = 1; return pick(/Back out/) || ch[0]; }
  if (s.scene === 'kgout') return pick(/into the park/) || ch[0];
  if (s.scene === 'park') return pick(/Keep walking into town/) || ch[0];
  if (s.scene === 'subway') return pick(/Pull faces/) || ch[0];
  if (s.scene === 'centre') return (s.guts <= (s.morning === 'delicate' ? 60 : 72) && spare(2.60) && pick(/poke of chips/)) || first(['Wait on a bench', 'Go into the Lorne', 'Head for Central', 'Forget the phone']) || ch[0];
  if (s.scene === 'bar') return first(['Ask Davie for a glass', 'Read your messages', 'Look through your photos', 'Thank Davie']) || ch[0];
  if (s.scene === 'central') { if (!s.f.luco && s.water < 45 && spare(1.85)) { const c = pick(/Lucozade/); if (c) return c; }
    const tr = pick(/^Get the [0-9]/), wait = tr ? +((tr.note || '').match(/(\d+) min wait/) || [0, 99])[1] : 99;
    return (wait <= 22 && tr) || pick(/bus/) || tr || pick(/Follow someone/) || ch[0]; }
  if (s.scene === 'train') return (s.guts > 40 ? pick(/Move to the next/) : pick(/Look out the window/)) || ch[0];
  if (s.scene === 'bus') return pick(/Sit downstairs/) || ch[0];
  if (s.scene === 'walk') return pick(/Stand at the gate/) || pick(/doorbell/) || ch[0];
  return ch[0];
};
// Self-destructive players: each pushes one meter as hard as it can, one step ahead.
const pusher = stat => (ch, s, n) => {
  const target = { head: 'collapse', guts: 'boak', fear: 'fear', water: 'dry' }[stat];
  let best = 0, bv = -Infinity;
  ch.forEach((c, i) => {
    const saved = structuredClone(G.s); G.applyChoice(c);
    let v = stat === 'water' ? -G.s.water : G.s[stat];
    if (G.s.screen === 'ending') v = G.s.ending.kind === target ? 1e6 : -1e5;
    v += prand(n + i) * 2; if (v > bv) { bv = v; best = i; } G.s = saved;
  });
  return ch[best];
};
// Cone players: put it on early, never take it off. One does whatever it says; one goes against it.
const coneOn = ch => ch.find(c => /Put the cone on/.test(c.label));
const notCone = ch => ch.filter(c => !c.cone && !/into bed|Lie back|Buckfast/.test(c.label));
const obedient = (ch, s, n) => { const on = coneOn(ch); if (on) return on;
  const fav = G.coneStage() >= 1 ? G.coneFavourite(G.sceneOf(s.scene).choices) : null;
  if (fav) { const c = ch.find(c => c.label === fav.label); if (c) return c; }
  const pool = notCone(ch); return (pool.length ? pool : ch)[Math.floor(prand(n) * (pool.length || ch.length))]; };
const defiant = (ch, s, n) => { const on = coneOn(ch); if (on) return on;
  const fav = G.coneStage() >= 2 ? G.coneFavourite(G.sceneOf(s.scene).choices) : null;
  const water = ch.find(c => /water|Irn-Bru|Lucozade/i.test(c.label));
  const pool = notCone(ch).filter(c => !fav || c.label !== fav.label);
  if (water && prand(n + 3) < 0.33 && (!fav || water.label !== fav.label)) return water;
  return (pool.length ? pool : ch)[Math.floor(prand(n) * (pool.length || ch.length))]; };

function run(name, policy, N) {
  const tally = {}, wholes = [], mornings = {}, pockets = {};
  for (let i = 1; i <= N; i++) { const r = play(policy, i * 7919); tally[r.id] = (tally[r.id] || 0) + 1; if (r.whole) wholes.push(r);
    const m = mornings[G.s.morning] = mornings[G.s.morning] || { n: 0, gran: 0, best: 0 }; m.n++; if (/^gran/.test(r.id)) m.gran++; if (r.id === 'gran:best') m.best++;
    const p = pockets[G.s.f.pocket] = pockets[G.s.f.pocket] || { n: 0, gran: 0, best: 0 }; p.n++; if (/^gran/.test(r.id)) p.gran++; if (r.id === 'gran:best') p.best++; }
  // Runs that end on the Buckfast gamble ('tonic') are set aside: it's an opt-in joke on the first screen,
  // so the difficulty numbers are measured on the days that actually got going.
  const M = N - (tally['tonic'] || 0);
  const pct = k => 100 * (tally[k] || 0) / Math.max(1, M);
  // 'Bad' means the day beat you. The cone's homecoming, Heid of State and the end of the line are story endings
  // you steer into rather than failures, so (as in every version of this check) they aren't counted here.
  const bad = ['boak', 'collapse', 'fear', 'dry', 'spiral', 'missed', 'whitey', 'shamed', 'coneshame', 'bedrot', 'stuck'].reduce((a, k) => a + pct(k), 0);
  // Of the runs the day beat, the share taken by the commonest way to lose.
  const BAD = ['boak', 'collapse', 'fear', 'dry', 'spiral', 'missed', 'whitey', 'shamed', 'coneshame', 'bedrot'];
  const worst = BAD.map(k => [k, pct(k)]).sort((a, b) => b[1] - a[1])[0];
  return { name, N, tally, pct, bad, best: pct('gran:best'), whole: 100 * wholes.length / Math.max(1, M), mornings, pockets, worst: [worst[0], bad ? 100 * worst[1] / bad : 0] };
}

const results = [
  run('Random tapping', random, 6000),
  run('Loosely sensible', sensible, 6000),
  run('Careful first-timer', attentive, 4000),
  run('Knows the game', expert, 1500),
  run('Does what the cone says', obedient, 1500),
  run('Defies the cone', defiant, 1500),
  ...['head', 'guts', 'fear', 'water'].map(st => run('Pushing ' + st, pusher(st), 200)),
];

const ALL = ['tonic', 'gran:best', 'gran:ok', 'gran:late', 'boak', 'collapse', 'fear', 'dry', 'spiral', 'missed', 'whitey', 'shamed', 'coneshame', 'conehome', 'duke', 'endofline', 'nomans', 'bedrot'];
console.log('\nPlayer                      best    bad   whole-story   endings seen');
for (const r of results) console.log(r.name.padEnd(26), r.best.toFixed(0).padStart(4) + '%', r.bad.toFixed(0).padStart(5) + '%', r.whole.toFixed(1).padStart(8) + '%   ', Object.keys(r.tally).sort().join(' '));

const seen = new Set(results.flatMap(r => Object.keys(r.tally)));
const R = Object.fromEntries(results.map(r => [r.name, r]));
const checks = [
  ['every ending can be reached', ALL.every(k => seen.has(k)), ALL.filter(k => !seen.has(k)).join(', ') || 'all ' + ALL.length],
  ['nothing gets stuck or crashes', !seen.has('stuck') && errors.length === 0, errors[0] || 'clean'],
  ['the whole story can be found', R['Knows the game'].whole > 0, R['Knows the game'].whole.toFixed(0) + '% of expert runs'],
  ['each meter can finish you', [['Pushing head', 'collapse'], ['Pushing guts', 'boak'], ['Pushing fear', 'fear'], ['Pushing water', 'dry']].every(([n, k]) => R[n].pct(k) > 5), 'collapse/boak/fear/dry'],
  ['random tapping fails often (25%+)', R['Random tapping'].bad >= 25, R['Random tapping'].bad.toFixed(0) + '%'],
  // The upper limit was raised from 45% as the game grew; it is the line not to cross again without trimming costs.
  ['loose play fails sometimes (15-57%)', R['Loosely sensible'].bad >= 15 && R['Loosely sensible'].bad <= 57, R['Loosely sensible'].bad.toFixed(1) + '%'],
  ['careful first try earns best 8-40%', R['Careful first-timer'].best >= 8 && R['Careful first-timer'].best <= 40, R['Careful first-timer'].best.toFixed(0) + '%'],
  ['an expert can win reliably (80%+)', R['Knows the game'].best >= 80, R['Knows the game'].best.toFixed(0) + '%'],
  // Every kind of morning can be won: someone who reads it gets to Gran's every time, and mostly at their best.
  ['every morning can be won', Object.values(R['Knows the game'].mornings).every(m => m.gran === m.n && m.best / m.n >= 0.6),
    Object.entries(R['Knows the game'].mornings).sort().map(([k, m]) => k + ' ' + Math.round(100 * m.best / m.n) + '%').join(', ')],
  // However little is in your jeans, you can still get there, and still at your best at least half the time.
  ['every pocket can be won', Object.values(R['Knows the game'].pockets).every(m => m.gran === m.n && m.best / m.n >= 0.5),
    Object.entries(R['Knows the game'].pockets).sort((a, b) => a[0] - b[0]).map(([k, m]) => '£' + (+k).toFixed(2) + ' ' + Math.round(100 * m.best / m.n) + '%').join(', ')],
  // No single way of losing crowds out the rest (the boak used to be a third of all loose-play failures).
  ['bad endings are a mix (none over 30%)',  R['Loosely sensible'].worst[1] <= 30, R['Loosely sensible'].worst[0] + ' ' + R['Loosely sensible'].worst[1].toFixed(0) + '% of losses'],
];
console.log('');
let fail = 0;
for (const [label, ok, detail] of checks) { console.log((ok ? 'PASS ' : 'FAIL ') + label.padEnd(40) + detail); if (!ok) fail++; }
console.log('\nDefies the cone -> Coney No Dae That: ' + R['Defies the cone'].pct('coneshame').toFixed(0) + '%   Does what it says -> Heid of State: ' + R['Does what the cone says'].pct('duke').toFixed(0) + '%');
if (process.argv.includes('--trace')) { const r = play(expert, 7919); console.log('\nExpert run:\n' + r.trail.join('\n') + '\n=> ' + r.id + (r.whole ? ' + whole story' : '')); }
process.exit(fail ? 1 : 0);
