/* Gran's at Two: engine.js
   State, the clock, meters and how a choice is applied. No story text and no drawing here. */
const START_T = 10*60+47, DINNER = 14*60, GIVE_UP = 15*60, BAR_OPEN = 12*60+30;
const TUNE = {lateFear:0.15, headDry:0.12, headMid:0, headWet:0.1, waterDrain:0.07, gutsDrift:0.036, bestHead:63, bestGuts:63, bestFear:65};
const GAME_VERSION = 41;
let SIMULATING = false;
function cue(name){ if (!SIMULATING) (s.cues = s.cues||[]).push(name); }
const fresh = (seed = (Date.now() ^ Math.floor(Math.random()*1e9))>>>0, plain) => wakeUpTo(plain, {screen:'title', t:START_T, head:72, guts:62, water:18, fear:35, cash:0,
  phone:false, keys:false, cone:false, pints:0, f:{}, scene:'flat', visits:{flat:1}, msg:null, ending:null, lastPlace:'flat',
  seed, seed0:seed, log:'', pend:[],
  later:[{at:13*60+15, fx:{fear:6}, need:'phone', msg:'@gran1315'},
         {at:13*60+45, fx:{fear:12}, need:'phone', msg:'Gran: "Well start without you then. Ive put yours in the oven." Then: "Gerry says where are you."'},
         {at:14*60+20, fx:{fear:15}, need:'phone', msg:'Gran has sent a photo of an empty chair.'}]});
/* Each run wakes to a slightly different morning (see MORNINGS in story.js), chosen from the run's seed so a
   results code replays the same morning. Codes from before version 41 replay with plain=true. */
function wakeUpTo(plain, st){ if (!plain && typeof morningFor==='function') morningFor(st); return st; }
let s = fresh(undefined, true);   // the title screen; a run gets its morning when it starts
/* Taps aff. Once in a while (and on request, once you've seen it) the sun comes out mid-morning and
   the whole city takes its top off. s.taps is set when a run starts; s.f.sun once it's happened. */
const sunny = () => !!(s && s.f && s.f.sun);
const wx = (rain, sun) => sunny() ? sun : rain;
/* On a run you chose to be taps aff, the sun is already up before the news says so. */
const sunSoon = () => !!(s && s.taps && s.taps.mode==='chosen' && !sunny());
const OUTSIDE = new Set(['street','kgout','park','centre','walk','bowls','duke']);
function tapsCheck(go){
  if (!s.taps || s.f.sun || !OUTSIDE.has(go) || s.t < s.taps.at) return;
  s.f.sun = true; s.f.sunAt = Math.round(s.t); s.news = true; fx({fear:-8}); cue('news');
}
function rand(){ s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0; return s.seed/4294967296; }
const clueCount = () => CLUES.filter(k=>s.f['c_'+k]).length;

const clamp = v => Math.max(0, Math.min(100, v));
const clampAll = () => { for (const k of ['head','guts','water','fear']) s[k] = clamp(s[k]); };
const fmt = t => { const h=Math.floor(t/60), m=Math.round(t%60); return String(h).padStart(2,'0')+':'+String(m).padStart(2,'0'); };
const money = a => '£'+a.toFixed(2);
const canPay = a => s.phone || s.cash >= a - 1e-9;
const pay = a => { if (!s.phone) s.cash = Math.round((s.cash - a)*100)/100; };
const badness = () => (s.head + s.guts + s.fear + (100 - s.water)) / 400;
function fx(o){ for (const k in o) s[k] += o[k]; clampAll(); }
function tick(dt){
  if (dt<=0) return;
  s.t += dt;
  coneTick(dt);
  if (s.water < 30) s.head += dt*TUNE.headDry; else if (s.water < 55) s.head += dt*TUNE.headMid; else if (s.water > 60) s.head -= dt*TUNE.headWet;
  s.water -= dt*TUNE.waterDrain*(s.f.sun ? 1.15 : 1);
  s.guts -= dt*TUNE.gutsDrift;
  s.fear += s.phone ? -dt*0.03 : dt*(s.morning==='jittery' ? 0.1 : 0.06);   // on a jittery morning the Fear creeps up faster
  const past = a => Math.max(0, Math.min(s.t, GIVE_UP) - Math.max(s.t-dt, a));
  s.fear += (past(13*60) + past(13*60+30) + past(DINNER)) * TUNE.lateFear;
  clampAll();
  if (s.later && s.later.length){
    const due = s.later.filter(x=>x.at<=s.t); s.later = s.later.filter(x=>x.at>s.t);
    due.forEach(x=>{ if (x.need==='phone' && !s.phone) return; if (x.need==='away' && s.screen==='ending') return; if (x.fx) fx(x.fx); note(x.msg==='@gran1315' ? granText() : x.msg); });
  }
}
function note(m){ (s.pend = s.pend||[]).push(m); }
function later(mins, fxo, msg, need){ (s.later = s.later||[]).push({at:s.t+mins, fx:fxo, msg, need}); }
const nextTrain = t => { const m = t%60, h = t-m; if (m<=12) return h+12; if (m<=42) return h+42; return h+72; };
const depFor = t => { let d = nextTrain(t+2); if (s.f.cancel===d) d = nextTrain(d+1); return d; };

/* ================= ENGINE ================= */
function checkFatal(){
  /* Judged on the number the player sees: a bar showing 100 has finished you. */
  if (Math.round(s.guts)>=100){ ending('boak'); return true; }
  if (Math.round(s.head)>=100){ ending('collapse'); return true; }
  if (Math.round(s.fear)>=100){ ending('fear'); return true; }
  if (Math.round(s.water)<=0){ ending('dry'); return true; }
  if (s.t>=GIVE_UP){ ending('missed'); return true; }
  return false;
}
function applyChoice(c){
  const before = {head:s.head, guts:s.guts, water:s.water, fear:s.fear, t:s.t};
  /* Once the cone is insistent, going against its wishes costs a little Fear. */
  if (!SIMULATING && !c.cone && coneStage()>=2){
    const fav = coneFavourite(sceneOf(s.scene).choices);
    if (fav && fav.label!==c.label) coneDisobeyed(); else if (fav) coneObeyed();
    if (s.f.welded){ s.lastPlace = s.scene; ending('coneshame'); return; }
  }
  if (c.cost) pay(c.cost);
  const here = s.scene;
  const dt = typeof c.dt==='function' ? c.dt() : (c.dt||0);
  tick(dt);
  const r = c.act ? c.act() : null;
  let msg = null;
  if (typeof r==='string') msg = {text:r};
  else if (r && (r.text||r.receipt)) msg = {text:r.text, receipt:r.receipt};
  s.lastPlace = here;
  if (r && r.ending){ ending(r.ending, r.text); return; }
  if (checkFatal()) return;
  const go = (r && r.go) || c.go || here;
  let ev = null;
  if (go!==here){ s.visits[go] = (s.visits[go]||0)+1; s.lastPlace = go; tapsCheck(go); ev = arrive(go); if (ev) note(ev); coneArrive(go); smellArrive(go); }
  /* The cone's big announcements wait for a step when it isn't already saying something else. */
  const coneSpoke = (s.pend||[]).some(n=>n && n.who==='THE CONE');
  if (!coneSpoke && s.f.wearing && s.f.conePending){ note(s.f.conePending); s.f.conePending = null; }
  else if (!coneSpoke && s.f.wearing && s.f.coneQuip) note(s.f.coneQuip);
  s.f.coneQuip = null;
  if (s.pend && s.pend.length){ msg = msg||{}; msg.events = s.pend; s.pend = []; }
  if (checkFatal()) return;
  /* Net change over the whole step: the choice itself, time passing, any event or delayed effect. */
  msg = msg||{};
  msg.delta = {head:s.head-before.head, guts:s.guts-before.guts, water:s.water-before.water, fear:s.fear-before.fear, t:s.t-before.t};
  s.scene = go; s.lastPlace = go; s.msg = msg;
}

/* While you carry the cone, every scene gains a choice to wear it or take it off.
   They go last, so the numbers recorded for the other choices never shift. */
function sceneOf(name){
  const sc = S[name]();
  if (typeof SMELL!=='undefined' && SMELL[name] && s.f['smelt_'+name] && s.f['smelt_'+name]===s.visits[name]) sc.text.push(SMELL[name][0]);
  if (!s.f.wearing && (s.cone || name==='flat')) sc.choices.push({label:'Put the cone on your head', dt:1, cone:true, act(){
    s.cone = true; s.f.wearing = true; s.f.everWore = true; fx({fear:-4});
    const on = s.f.onCount = (s.f.onCount||0)+1;
    if (on===1) note({who:'THE CONE', check:'[Dignity · Impossible: Failed]', text:CONE_ON}); else if (CONE_BACK_ON[on-2]) note({who:'THE CONE', text:CONE_BACK_ON[on-2]});
    return "You lower it onto your head. It fits like it was made for you, which it was not.";
  }});
  if (s.f.wearing && !s.f.dukeDream) sc.choices.push({label:'Take the cone off your head', dt:1, cone:true, act(){
    const st = coneStage();
    /* At the Duke, it will not come off. Instead you go somewhere else entirely. */
    if (s.scene==='duke'){
      s.f.dukeDream = true; fx({fear:6, head:4}); cue('coneZap');
      note({thought:true, text:"Statues don't have hangovers. Who even was the Duke of Wellington? Waterloo. A boot. Possibly the beef."});
      return "You reach up to take it off, and your arms don't come. They're heavy. They're bronze. You are on a horse, very high up, and pigeons have opinions about you. Below, Glasgow goes about its Sunday, "+wx("grey and wet","taps aff and sunburnt")+", and the wind has taken the cone off your head and dropped it "+wx("in a puddle","on the pavement")+", and everyone can see. A Duke with no cone is just a man on a horse. Down there, on some hungover idiot "+wx("in a puddle","on the pavement")+", is a cone. You have to take it back.";
    }
    if (st===3 && !s.f.offTry){ s.f.offTry=1; fx({fear:8}); note({who:'THE CONE', text:"No."}); return "You reach up to take it off. Your arms stop halfway, as if they've been told something you haven't."; }
    s.f.offTry=0; s.f.wearing = false; s.f.worn = 0; s.f.defy2 = 0; s.f.defy3 = 0; s.f.defy = 0; s.f.coneWarned = false;
    fx({fear: st===3 ? 6 : st===2 ? 6 : -3});
    const off = s.f.offCount = (s.f.offCount||0)+1;
    const offLine = st===3 ? (s.f.saidOff3 ? null : (s.f.saidOff3=true, "You'll be back. They always come back. I'll be right here, under your arm, thinking.")) : off===1 ? "Fine. FINE. Carry me, then. Like luggage. Like a thing." : CONE_BACK_OFF[off-2];
    if (offLine) note({who:'THE CONE', text:offLine});
    return st===3 ? "You get your fingers under the rim and pull. It comes off with a sound like a boot out of mud. The silence is enormous." : "You take it off. The silence is enormous.";
  }});
  /* The sweet from the Hare Krishnas, if you joined in: yours to eat whenever you like. */
  if (s.f.sweet && !s.f.sweetEaten) sc.choices.push({label:'Eat the wee sweet', dt:1, act(){
    s.f.sweetEaten = true; fx({guts:-8, fear:-3});
    return "It's soft and milky, with something like cardamom in it. It's the best thing you've eaten all day, and you couldn't say what it was.";
  }});
  /* The cone in charge: it has outgrown home, it insists on the Duke when he's within reach,
     and otherwise it vetoes one choice per screen. There is always something left you can choose. */
  const st = coneStage();
  if (st===3){
    const open = sc.choices.filter(c=>!c.cone && (!c.show || c.show()));
    open.filter(c=>c.coneHome).forEach(c=>{ c.blocked = "The cone has outgrown home"; });
    const duke = open.find(c=>c.go==='duke');
    if (duke) open.forEach(c=>{ if (c!==duke) c.blocked = "The cone won't let you"; });
    else {
      /* Never veto something you can't afford anyway, or your only way out of here. */
      const exits = open.filter(c=>c.go && c.go!==name && !c.blocked && (!c.cost || canPay(c.cost)));
      /* ...and never your only way onwards, even if you could still go back the way you came. */
      const onward = exits.filter(c=>(CONE_ROUTE[c.go]||0) > (CONE_ROUTE[name]||0));
      const free = open.filter(c=>!c.blocked && !c.coneAgenda && (!c.cost || canPay(c.cost)) && !(exits.length<2 && exits.includes(c)) && !(onward.length<2 && onward.includes(c)));
      if (free.length>=3){ const h=(Math.imul(s.seed0 ^ Math.imul(name.length+name.charCodeAt(0), 2654435761) ^ Math.round(s.t), 1103515245)>>>0) % free.length; free[h].blocked = "The cone won't let you"; }
    }
  } else if (st>=1) sc.choices.forEach(c=>{ if (c.coneHome) c.coneAgenda = true; });
  return sc;
}
/* The cone sees where a choice leads by playing it out on a copy of the morning.
   It is right most of the time. One time in five, it lies. */
function coneSim(c){
  const real = s; let out = {verdict:null, score:0};
  SIMULATING = true;
  try {
    s = structuredClone(real);
    const before = badness();
    applyChoice(c);
    if (s.screen==='ending'){
      const best = s.ending.kind==='gran' && s.ending.sub==='best', gran = s.ending.kind==='gran';
      out = best ? {verdict:'yes', score:-10} : gran ? {verdict:null, score:0} : {verdict:'ends', score:10};
    } else {
      const d = badness() - before;
      /* For its favourite the cone also weighs the clock and dislikes going back the way you came. */
      const back = c.go && c.go!==real.scene && real.visits[c.go] ? 0.05 : 0;
      out = {verdict: d < -0.02 ? 'yes' : d > 0.02 ? 'no' : null, score: d + (s.t-real.t)*0.004 + back};
    }
  } catch(e){}
  finally { s = real; SIMULATING = false; }
  return out;
}
/* What the cone wants on this screen. Its own agenda if it has one here; otherwise something that genuinely
   helps you right now; otherwise the next step towards Gran's; otherwise the least bad option. */
const CONE_ROUTE = {flat:0, close:0, street:1, greggs:1, shop:1, kgout:2, kghall:2, kgdali:2, park:3, subway:3, centre:4, bar:4, duke:5, central:5, train:6, bus:6, doze:6, walk:7, bowls:7};
function coneFavourite(choices){
  const open = choices.filter(c=>!c.cone && !c.blocked && (!c.show || c.show()) && (!c.cost || canPay(c.cost)));
  if (!open.length) return null;
  const agenda = open.find(c=>c.coneAgenda); if (agenda) return agenda;
  const sims = open.map(c=>({c, r:coneSim(c)}));
  const by = a => a.sort((x,y)=>x.r.score-y.r.score)[0];
  const here = CONE_ROUTE[s.scene]||0;
  const helps = sims.filter(x=>x.r.score < -0.02 && (!x.c.go || x.c.go===s.scene));
  const ahead = sims.filter(x=>x.c.go && (CONE_ROUTE[x.c.go]||0) > here && x.r.verdict!=='ends');
  const best = sims.filter(x=>x.r.score<=-10);
  return (by(best) || by(helps) || by(ahead) || by(sims.filter(x=>x.r.verdict!=='ends')) || by(sims)).c;
}
function coneAdvice(c, i){
  if (c.cone) return null;
  let verdict = coneSim(c).verdict;
  const h = (Math.imul((s.seed0 ^ Math.imul(i+1, 2654435761) ^ (s.scene.charCodeAt(0)*7919)) >>> 0, 1103515245) >>> 0) % 100;
  if (verdict==='ends' && h < 10) return 'yes';
  if (h < 20 && verdict==='yes') return 'no';
  if (h < 20 && verdict==='no') return 'yes';
  return verdict;
}
