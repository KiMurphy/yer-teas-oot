// Decode "GRAN-..." results codes from players, replay every run through the real game, and summarise.
// Usage: node tools/results.js codes.txt   (paste one or more codes anywhere in the file)
//        node tools/results.js codes.txt --runs   (also list every run step by step)
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '../game');
const src = ['engine.js', 'story.js'].map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
const G = new Function('audioEnding', src + `
  return { fresh, sceneOf, applyChoice, START_T, GAME_VERSION, ENDINGS, get s(){ return s; }, set s(v){ s = v; } };`)(() => {});

// Must match SCENE_CODE in game/ui.js.
const SCENE = { x:'duke', f:'flat', s:'street', g:'greggs', h:'shop', u:'subway', p:'park', c:'centre', b:'bar', k:'central', t:'train', o:'bus', w:'walk', m:'bowls', l:'close', z:'doze', a:'kgout', e:'kghall', d:'kgdali' };
const T = t => Math.floor(t / 60) + ':' + String(Math.round(t % 60)).padStart(2, '0');
const title = id => (G.ENDINGS.find(e => e.id === id) || { title: id }).title;

const text = fs.readFileSync(process.argv[2] || 0, 'utf8');
const codes = text.match(/GRAN-[A-Za-z0-9_-]+/g) || [];
const runs = [];
codes.forEach((code, pi) => {
  const b64 = code.slice(5).replace(/-/g, '+').replace(/_/g, '/');
  try { JSON.parse(Buffer.from(b64, 'base64').toString('utf8')).forEach(r => runs.push({ player: pi + 1, r })); }
  catch (e) { console.log(`Code ${pi + 1} couldn't be read (it may have been cut off when copied).`); }
});

// One stored run: [version, ending id, whole story?, clock, heid, guts, water, fear, clues, seed, choices, date, taps]
function replay([ver, id, whole, t, h, g, w, f, clues, seed, log, date, taps]) {
  G.s = G.fresh(seed, ver < 41); G.s.screen = 'game';
  const mode = (taps || 0) % 10;
  if (mode === 2) G.s.taps = { mode: 'chosen', at: 0 };
  if (mode === 1) { const hh = Math.imul(G.s.seed0 ^ 0x5bd1e995, 2654435761) >>> 0; G.s.taps = { mode: 'surprise', at: G.START_T + 18 + hh % 30 }; }
  const steps = [];
  for (let i = 0; i + 1 < log.length; i += 2) {
    const scene = SCENE[log[i]], idx = parseInt(log[i + 1], 36);
    if (G.s.screen === 'ending') break;
    if (G.s.scene !== scene) return { ok: false, steps, why: `went off-track at step ${i / 2 + 1}` };
    const c = G.sceneOf(scene).choices[idx];
    if (!c) return { ok: false, steps, why: 'unknown choice' };
    steps.push({ t: G.s.t, scene, label: c.label });
    G.applyChoice(c); if (G.s.news) G.s.news = false;
  }
  return { ok: true, steps };
}

if (!runs.length) { console.log('No results codes found.'); process.exit(0); }
const byPlayer = {};
runs.forEach(({ player, r }) => (byPlayer[player] = byPlayer[player] || []).push(r));

console.log(`${Object.keys(byPlayer).length} player(s), ${runs.length} finished run(s). Game version now: ${G.GAME_VERSION}\n`);
const endCount = {}, placeTime = {}, lastPlace = {};
let wins = 0, offTrack = 0, oldVersion = 0;
for (const [p, rs] of Object.entries(byPlayer)) {
  const found = new Set(rs.map(r => r[1]));
  const firstWin = rs.findIndex(r => String(r[1]).startsWith('gran:'));
  console.log(`Player ${p}: ${rs.length} run(s), ${found.size} different ending(s)` + (firstWin >= 0 ? `, first made it to Gran's on run ${firstWin + 1}` : ', never made it to Gran\'s'));
  rs.forEach((r, i) => {
    endCount[r[1]] = (endCount[r[1]] || 0) + 1; if (String(r[1]).startsWith('gran:')) wins++;
    const sun = (r[12] || 0) >= 10 ? ' ☀' : '';
    console.log(`   ${String(i + 1).padStart(2)}. ${title(r[1]).padEnd(26)} at ${T(r[3])}  Heid ${r[4]} Guts ${r[5]} Drouth ${100 - r[6]} Fear ${r[7]}  clues ${r[8]}/8${r[2] ? '  + secret' : ''}${sun}${r[0] !== G.GAME_VERSION ? `  (v${r[0]})` : ''}`);
    if (r[0] !== G.GAME_VERSION) { oldVersion++; return; }   // older runs can't be replayed against today's choices
    const rp = replay(r);
    if (!rp.ok) { offTrack++; return; }
    rp.steps.forEach((st, k) => { const next = rp.steps[k + 1]; placeTime[st.scene] = (placeTime[st.scene] || 0) + ((next ? next.t : r[3]) - st.t); });
    const last = rp.steps.length ? rp.steps[rp.steps.length - 1].scene : 'flat';
    if (!String(r[1]).startsWith('gran:')) lastPlace[last] = (lastPlace[last] || 0) + 1;
    if (process.argv.includes('--runs')) rp.steps.forEach(st => console.log(`        ${T(st.t)} ${st.scene}: ${st.label}`));
  });
  console.log('');
}
const pct = n => Math.round(100 * n / runs.length) + '%';
console.log(`Made it to Gran's: ${wins} of ${runs.length} (${pct(wins)})`);
console.log('Endings: ' + Object.entries(endCount).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${title(k)} ${v}`).join(', '));
if (Object.keys(lastPlace).length) console.log('Where game overs happened: ' + Object.entries(lastPlace).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', '));
if (Object.keys(placeTime).length) console.log('Where the time went (minutes): ' + Object.entries(placeTime).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${Math.round(v)}`).join(', '));
if (oldVersion) console.log(`${oldVersion} run(s) were from an older version of the game, so they're summarised but not replayed.`);
if (offTrack) console.log(`${offTrack} run(s) couldn't be replayed step by step.`);
