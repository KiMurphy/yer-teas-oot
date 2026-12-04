/* Gran's at Two: ui.js
   Turns the state into the page: status bar, story, choices, title and ending screens. */
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const app = document.getElementById('app');
/* Shows what the last step changed. All four meters work the same way: going up is bad.
   The Drouth is how dry you are, shown as the opposite of the water level the engine keeps. */
function deltaLine(d){
  d = {...d, drouth: -d.water};
  const parts=[['The Heid','head',false],['The Guts','guts',false],['The Drouth','drouth',false],['The Fear','fear',false]]
    .filter(([,k])=>Math.abs(d[k])>=1)
    .map(([name,k,upGood])=>{ const v=Math.round(d[k]), good = upGood ? v>0 : v<0; return `<span class="${good?'good':'bad'}">${name} ${v>0?'+':'−'}${Math.abs(v)}</span>`; });
  const mins=Math.round(d.t);
  if (mins>=1) parts.push(`<span class="time">${mins>=60 ? Math.floor(mins/60)+' hr '+(mins%60)+' min' : mins+' min'}</span>`);
  return parts.length ? `<div class="delta" aria-label="What changed">${parts.join('')}</div>` : '';
}

function placeName(run){ const real=s; try { s=run; return S[run.scene]().place; } catch(e){ return 'somewhere'; } finally { s=real; } }

const SHARE_URL='https://claude.ai/artifact/SEGCJ7WhUpN1AJpyVUxU4U';
function shareText(e, f){
  const info = ENDINGS.find(x=>x.id===e.id) || {};
  const extra = e.whole ? ' And I found out what really happened last night.' : '';
  return `I got "${e.title}" at ${fmt(s.t)} in Yer Tea's Oot! ${info.line||''}${extra} (${foundShown(f)} of ${totalShown(f)} endings found) ${SHARE_URL}`;
}

/* Every choice is noted as a scene letter plus its position in that scene's list, so a run can be replayed exactly. */
const SCENE_CODE = {duke:'x',flat:'f',street:'s',greggs:'g',shop:'h',subway:'u',park:'p',centre:'c',bar:'b',central:'k',train:'t',bus:'o',walk:'w',bowls:'m',close:'l',doze:'z',kgout:'a',kghall:'e',kgdali:'d'};
function choose(c, idx){
  if (c.cost && !canPay(c.cost)) return;
  audioStart(); sfxTick();
  s.log = (s.log||'') + (SCENE_CODE[s.scene]||'?') + (idx>=0 ? idx.toString(36) : '?');
  const prev = c.timed && s.msg ? {text:s.msg.text, events:s.msg.events, receipt:s.msg.receipt} : null;
  applyChoice(c);
  if (prev && s.msg && s.screen==='game') s.msg.prior = prev;
  if (s.cues && s.cues.length){ s.cues.forEach(n=>{ playCue(n); if (n==='coneZap'||n==='coneNudge') coneFlash(n==='coneZap'); if (n==='rush') rushFlash(); }); s.cues = []; }
  save();
}
/* Sauchiehall Street all at once: a burst of neon colour over the scene. */
function rushFlash(){
  let el=document.getElementById('rush');
  if (!el){ el=document.createElement('div'); el.id='rush'; el.setAttribute('aria-hidden','true'); document.body.appendChild(el); }
  el.className=''; void el.offsetWidth; el.className='on';
}
/* The cone getting into your head: an orange pulse from the edges of the screen. */
function coneFlash(strong){
  let el=document.getElementById('zap');
  if (!el){ el=document.createElement('div'); el.id='zap'; el.setAttribute('aria-hidden','true'); document.body.appendChild(el); }
  el.className=''; void el.offsetWidth; el.className = strong ? 'strong' : 'soft';
}
/* A run in progress is kept in this browser, so closing the tab or locking the phone doesn't lose it. */
const RUN_KEY='grans-current-run';
function storeRun(){
  try {
    if (s.screen==='game') localStorage.setItem(RUN_KEY, JSON.stringify({v:GAME_VERSION, s}));
    else if (s.screen==='ending') localStorage.removeItem(RUN_KEY);
  } catch(e){}
}
function savedRun(){
  try { const x=JSON.parse(localStorage.getItem(RUN_KEY)||'null'); return x && x.v===GAME_VERSION && x.s && x.s.screen==='game' ? x.s : null; } catch(e){ return null; }
}
function save(){ storeRun(); render(); window.scrollTo({top:0, behavior: reduceMotion ? 'auto' : 'smooth'}); }

function meter(label, v, warn){
  return `<div class="meter${warn?' warn':''}"><div class="lbl">${label}<b>${Math.round(v)}</b></div><div class="bar"><i style="width:${v}%"></i></div></div>`;
}
/* Full screen, where the browser allows it (not iPhone Safari, and not inside some embedded pages).
   The same button takes you out again, as do Esc and the phone's own back or swipe gesture. */
const fsOK = () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
const fsOn = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
const fsBtn = () => fsOK() ? `<button class="chip fsbtn" id="fsBtn" aria-pressed="${fsOn()}">${fsOn()?'Exit full screen':'Full screen'}</button>` : '';
function toggleFs(){ try {
  if (fsOn()) (document.exitFullscreen||document.webkitExitFullscreen).call(document);
  else { const el=document.documentElement; const r=(el.requestFullscreen||el.webkitRequestFullscreen).call(el); if (r && r.catch) r.catch(()=>{}); }
} catch(e){} }
function bindFs(){ const b=document.getElementById('fsBtn'); if (b) b.onclick=toggleFs; }
['fullscreenchange','webkitfullscreenchange'].forEach(ev=>document.addEventListener(ev,()=>{ document.querySelectorAll('#fsBtn').forEach(b=>{ b.textContent=fsOn()?'Exit full screen':'Full screen'; b.setAttribute('aria-pressed',fsOn()); }); }));
const sndBtn = () => `<button class="snd" id="snd" aria-pressed="${AU.enabled}">${AU.enabled?'Sound on':'Sound off'}</button>`;
function bindSnd(){ const b=document.getElementById('snd'); if (b) b.onclick=()=>{ toggleSound(); b.setAttribute('aria-pressed',AU.enabled); b.textContent=AU.enabled?'Sound on':'Sound off'; }; }

/* Taps aff: unlocked by reaching Gran's once, then it happens once by surprise within the next three runs.
   After you've seen it, it's a button on the title screen; otherwise every run is the usual Glasgow. */
const TAPS_KEY='grans-taps';
function loadTaps(){ try { return JSON.parse(localStorage.getItem(TAPS_KEY)||'{}')||{}; } catch(e){ return {}; } }
function saveTaps(x){ try { localStorage.setItem(TAPS_KEY, JSON.stringify(x)); } catch(e){} }
function tapsState(){
  const tp=loadTaps(), f=loadFound();
  if (!tp.unlocked && Object.keys(f).some(k=>k.startsWith('gran:'))){ tp.unlocked=true; saveTaps(tp); }
  if (/tapsaff/i.test(location.hash) && !tp.seen){ tp.unlocked=true; tp.seen=true; saveTaps(tp); }
  return tp;
}
function beginRun(chosen){
  s = fresh(); s.screen = 'game';
  if (chosen){ s.taps = {mode:'chosen', at:0}; return; }
  const tp = tapsState();
  if (tp.unlocked && !tp.seen){
    tp.waited = (tp.waited||0) + 1; saveTaps(tp);
    const h = Math.imul(s.seed0 ^ 0x5bd1e995, 2654435761) >>> 0;
    if (tp.waited >= 3 || h % 3 === 0) s.taps = {mode:'surprise', at: START_T + 18 + h % 30};
  }
}
/* Endings found are kept in this browser only. If storage is blocked, the game still works; it forgets between visits. */
const FOUND_KEY='grans-endings';
function loadFound(){ try { return JSON.parse(localStorage.getItem(FOUND_KEY)||'{}')||{}; } catch(e){ return {}; } }
function recordEnding(e){
  const f=loadFound(), ids=[e.id].concat(e.whole?['whole']:[]), fresh=ids.filter(id=>!f[id]);
  fresh.forEach(id=>{ f[id]={at:Date.now(), clock:Math.round(s.t)}; });
  if (s.f.haggis && !f._haggis){ f._haggis=true; try { localStorage.setItem(FOUND_KEY, JSON.stringify(f)); } catch(err){} }
  if (e.kind==='gran'){ const tp=loadTaps(); if (!tp.unlocked){ tp.unlocked=true; saveTaps(tp); } }
  try { localStorage.setItem(FOUND_KEY, JSON.stringify(f)); } catch(err){}
  return fresh;
}
const foundCount = f => ENDINGS.filter(x=>f[x.id]).length;

/* Play history, kept in this browser only: one compact record per finished run.
   "Share your results" turns it into a code that can be pasted into a message. Nothing is sent anywhere. */
const RUNS_KEY='grans-runs';
function loadRuns(){ try { const r=JSON.parse(localStorage.getItem(RUNS_KEY)||'[]'); return Array.isArray(r)?r:[]; } catch(e){ return []; } }
function recordRun(e){
  const runs=loadRuns();
  runs.push([GAME_VERSION, e.id, e.canWhole?1:0, Math.round(s.t), Math.round(s.head), Math.round(s.guts), Math.round(s.water), Math.round(s.fear), clueCount(), s.seed0>>>0, s.log||'', new Date().toISOString().slice(0,10), s.taps ? (s.taps.mode==='chosen'?2:1)+(s.f.sun?10:0) : 0]);
  try { localStorage.setItem(RUNS_KEY, JSON.stringify(runs.slice(-150))); } catch(err){}
}
function resultsCode(){
  const json=JSON.stringify(loadRuns());
  const b64=btoa(unescape(encodeURIComponent(json))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  return 'GRAN-'+b64;
}
function shareBlock(){
  const n=loadRuns().length;
  if (!n) return '';
  return `<div class="share" id="shareBlock">
      <div class="tag">Help tune the game</div>
      <p>This browser has played ${n} ${n===1?'game':'games'} to the end. Copy your results and send them to whoever sent you the game. It's only the choices, endings and meters: no names, nothing personal.</p>
      <div class="row"><button class="ghost" id="copyRes">Copy my results</button><span class="copied" id="copied" aria-live="polite"></span></div>
      <textarea id="resCode" readonly rows="3" hidden aria-label="Your results code"></textarea>
    </div>`;
}
function bindShare(){
  const b=document.getElementById('copyRes'); if (!b) return;
  b.onclick=()=>{
    const code=resultsCode(), ta=document.getElementById('resCode'), msg=document.getElementById('copied');
    ta.value=code; ta.hidden=false;
    const fallback=()=>{ ta.focus(); ta.select(); msg.textContent='Selected. Copy it from the box below.'; };
    try { navigator.clipboard.writeText(code).then(()=>{ msg.textContent='Copied. Paste it into a message.'; }, fallback); } catch(err){ fallback(); }
  };
}
/* The collection claims twelve until the secret is found. Then Gran corrects it to thirteen in biro. */
const totalShown = f => ENDINGS.length + (f.whole ? 1 : 0);
const foundShown = f => foundCount(f) + (f.whole ? 1 : 0);
const isComplete = f => foundCount(f)===ENDINGS.length && !!f.whole;
function penTotal(f, animate){
  if (!f.whole) return String(ENDINGS.length);
  return `<span class="penfix${animate?' animate':''}"><span class="old">${ENDINGS.length}</span><span class="new">${ENDINGS.length+1}</span></span>`;
}
function endingsLink(f){
  return `<button class="ghost" id="seeEndings">Your endings · ${foundShown(f)}/${totalShown(f)}</button>`;
}
/* The same list, compact, for the drop-down in the top bar during a run. */
function endingsList(f){
  const items = ENDINGS.map(x=>({x, got:!!f[x.id]})).concat(f.whole ? [{x:SECRET, got:true, secret:true}] : []);
  return `<ul class="elist">${items.map(({x,got,secret})=>`<li class="${got?'got':''}${secret?' secret':''}"><span class="tick" aria-hidden="true">${got?'✓':''}</span><b>${x.title}</b><span>${got ? x.line : x.hint}</span></li>`).join('')}</ul>`;
}
let drawerOpen = false;
/* On phones the status panel starts slim (place, time, four bars) so the picture shows; tap More for the rest. */
let statusOpen = false;
function bindEndings(){ const b=document.getElementById('seeEndings'); if (b) b.onclick=()=>{ s.back=s.screen; s.screen='endings'; save(); }; }

const TIMED = {start:new Map(), gone:new Set(), t:{}};
function render(){
  if (s.screen==='whole') return renderWhole();
  if (s.screen==='coda') return renderCoda();
  if (s.screen==='credits') return renderCredits();
  if (s.screen==='endings') return renderEndings();
  if (s.screen==='title') return renderTitle();
  if (s.screen==='ending') return renderEnding();
  if (s.news) return renderNews();
  const sc = sceneOf(s.scene);
  const late = s.t > DINNER - 30;
  const chips = [
    s.phone ? '<span class="chip on">Phone · 4%</span>' : '<span class="chip">No phone</span>',
    s.phone ? '<span class="chip on">Card</span>' : `<span class="chip${s.cash>0?' on':''}">Cash ${money(s.cash)}</span>`,
    `<span class="chip${s.keys?' on':''}">${s.keys?'Keys':'No keys'}</span>`,
    s.f.haggis ? '<span class="chip on">A haggis</span>' : '',
    s.f.sweet && !s.f.sweetEaten ? '<span class="chip on">A wee sweet</span>' : '',
    s.cone ? `<span class="chip on${s.f.wearing && s.f.coneWarned ? ' angry' : ''}">${s.f.wearing?'Cone on your head':'Traffic cone'}</span>` : '',
    clueCount() ? `<span class="chip on">Last night ${clueCount()}/${CLUES.length}</span>` : ''
  ].join('');
  let story = '';
  const one = m => {
    let out='';
    if (m.text) out += `<div class="msg">${m.text}</div>`;
    if (m.delta) out += deltaLine(m.delta);
    if (m.events) m.events.forEach(ev=>{
      out += typeof ev==='object' && ev.thought ? `<div class="thought">${ev.text}</div>`
        : typeof ev==='object' && ev.style==='roger' ? `<div class="rogervoice"><span>${ev.who}</span>${ev.text}</div>`
        : typeof ev==='object'
        ? `<div class="conevoice"><span>${ev.who}${ev.check?` <em>${ev.check}</em>`:''}</span>${ev.text}</div>`
        : `<div class="event"><span>Meanwhile</span>${ev}</div>`;
    });
    if (m.receipt) out += `<div class="receipt">${m.receipt}</div>`;
    return out; };
  if (s.msg){
    /* After a quick decision, the moment it belonged to stays on screen, with what you did added underneath. */
    if (s.msg.prior) story += `<div class="earlier">${one(s.msg.prior)}</div><div class="then"><span>Then</span></div>`;
    story += one(s.msg);
  }
  story += sc.text.map(p=>`<p>${p}</p>`).join('');
  /* Timed choices only last while the moment does: a bar drains, then the choice goes. Kept per moment so a redraw doesn't restart it. */
  const tkey = c => s.seed0+'|'+s.scene+'|'+s.t+'|'+c.label;
  const choices = sc.choices.filter(c=>(!c.show || c.show()) && !(c.timed && TIMED.gone.has(tkey(c))));
  const btn = (c,i) => {
          const dt = typeof c.dt==='function' ? null : c.dt;
          const note = c.timed ? '' : (c.note || (dt>=5 ? dt+' min' : ''));
          const broke = c.cost && !canPay(c.cost), dis = broke || !!c.blocked;
          const adv = s.f.wearing && !dis && c!==fav ? coneAdvice(c, sc.choices.indexOf(c)) : null;
          const advTxt = c.blocked ? `<span class="coneadv">${c.blocked}</span>`
            : c===fav ? `<span class="coneadv fav">The cone wants this</span>`
            : adv ? `<span class="coneadv">The cone says ${adv==='ends'?'this ends you':adv}</span>` : '';
          let timer='';
          if (c.timed){ const k=tkey(c); if (!TIMED.start.has(k)) TIMED.start.set(k, performance.now()); const left=Math.max(0, c.timed-(performance.now()-TIMED.start.get(k)));
            timer=`<span class="tbar" aria-hidden="true"><i style="animation-duration:${c.timed}ms;animation-delay:-${c.timed-left}ms"></i></span>`;
            clearTimeout(TIMED.t[k]); TIMED.t[k]=setTimeout(()=>{ TIMED.gone.add(k); if (s.screen==='game') render(); }, left); }
          return `<button class="choice${c.timed?' timed':''}${c.blocked?' vetoed':c===fav?' fav-pick':''}" id="choice-${s.scene}-${i}" data-i="${i}"${dis?' disabled':''}><span class="t"><span class="lab">${c.label}</span>${advTxt}${timer}</span>${note?`<span class="n">${note}${broke?'<br>can\'t afford':''}</span>`:''}</button>`; };
  const fav = s.f.wearing ? coneFavourite(choices) : null;
  app.innerHTML = `
    <header class="panel status${statusOpen?'':' slim'}">
      <div class="toprow">
        <div class="place"><small>${sc.area.toUpperCase()}</small>${sc.place}</div>
        <div class="right"><button class="more" id="moreBtn" aria-expanded="${statusOpen}">${statusOpen?'Less ▴':'More ▾'}</button>${sndBtn()}<div class="clock${late?' late':''}"><span>DINNER 14:00</span>${fmt(s.t)}</div></div>
      </div>
      <div class="meters">
        ${meter('The Heid', s.head, s.head>=80)}
        ${meter('The Guts', s.guts, s.guts>=80)}
        ${meter('The Drouth', 100-s.water, s.water<=20)}
        ${meter('The Fear', s.fear, s.fear>=80)}
      </div>
      <div class="chips">${chips}<button class="chip fxbtn" id="fxBtn" aria-pressed="${FX.on}">Effects ${FX.on?'on':'off'}</button>${fsBtn()}<button class="chip drawerbtn" id="drawerBtn" aria-expanded="${drawerOpen}" aria-controls="drawer">Endings ${foundShown(loadFound())}/${totalShown(loadFound())} ${drawerOpen?'▴':'▾'}</button><button class="chip" id="menuBtn">Main menu</button></div>
      <div class="menuask" id="menuAsk" hidden><span><b>Is that you away, aye?</b> Your game's kept. You can carry on from the menu.</span><div class="row"><button class="ghost" id="menuYes">Aye, cheerio</button><button class="ghost" id="menuNo">Naw, I'm staying</button></div></div>
      <div class="drawer" id="drawer"${drawerOpen?'':' hidden'}>${endingsList(loadFound())}</div>
    </header>
    <div class="window" aria-hidden="true"></div>
    <section class="panel play">
      <div class="story${s.head>=75 && FX.on?' woozy':''}">${story}</div>
      <nav class="choices" aria-label="What do you do?">
        ${choices.map((c,i)=>[c,i]).filter(([c])=>!c.timed).map(([c,i])=>btn(c,i)).join('')}
      </nav>
      ${choices.some(c=>c.timed) ? `<div class="moment" role="alert">${choices.map((c,i)=>[c,i]).filter(([c])=>c.timed).map(([c,i])=>btn(c,i)).join('')}</div>` : ''}
    </section>`;
  /* the panel's blur would trap a pinned bar inside it, so lift the bar out to the top level */
  const mo=app.querySelector('.moment'); if (mo) app.appendChild(mo);
  /* The button shows it's been pressed straight away, and the work happens on the next frame.
     A second tap while that's happening is ignored, so it can't land on the next screen's button. */
  app.querySelectorAll('.choice').forEach(b=>b.addEventListener('click',()=>{ if (app.dataset.busy) return; app.dataset.busy='1'; b.classList.add('pressed');
    const c=choices[+b.dataset.i]; requestAnimationFrame(()=>setTimeout(()=>{ delete app.dataset.busy; choose(c, sc.choices.indexOf(c)); },0)); }));
  document.body.classList.toggle('coned', !!s.f.wearing);
  /* Final warning: the edges of the screen throb orange until you take it off or push your luck. */
  document.body.classList.toggle('conewarn', !!(s.f.wearing && s.f.coneWarned));
  const fb=document.getElementById('fxBtn'); if (fb) fb.onclick=()=>{ FX.on=!FX.on; try{ localStorage.setItem('grans-fx', FX.on?'on':'off'); }catch(e){} fb.textContent='Effects '+(FX.on?'on':'off'); fb.setAttribute('aria-pressed',FX.on); sceneUpdate(); render(); };
  document.getElementById('moreBtn').onclick=()=>{ statusOpen=!statusOpen; render(); };
  /* Back to the title. The run is saved as it stands, so Carry on picks it up again. */
  const mb=document.getElementById('menuBtn'), ma=document.getElementById('menuAsk');
  if (mb){ mb.onclick=()=>{ ma.hidden=false; mb.hidden=true; document.getElementById('menuNo').focus(); };
    document.getElementById('menuNo').onclick=()=>{ ma.hidden=true; mb.hidden=false; };
    document.getElementById('menuYes').onclick=()=>{ storeRun(); s=fresh(); s.screen='title'; render(); window.scrollTo({top:0}); }; }
  const db=document.getElementById('drawerBtn');
  db.onclick=()=>{ drawerOpen=!drawerOpen; const d=document.getElementById('drawer'); d.hidden=!drawerOpen; db.setAttribute('aria-expanded',drawerOpen); const f=loadFound(); db.textContent=`Endings ${foundShown(f)}/${totalShown(f)} ${drawerOpen?'▴':'▾'}`; };
  bindSnd(); bindFs(); sceneUpdate();
}

/* The ending count in words, worked out from the list so it can't go stale. */
const numWord = n => ['Zero','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen','Twenty'][n] || String(n);
function renderTitle(){
  document.body.classList.remove('conewarn');
  document.body.classList.remove('coned');
  app.innerHTML = `
    <div class="window tall" aria-hidden="true"></div>
    <section class="panel hero">
      <div class="tag">Three hours · One cone · No excuses</div>
      <h1><span class="nw">Yer Tea's</span><br><em>Oot!</em></h1>
      <p class="lede">It's 10:47. You've woken on the floor in Partick with a traffic cone and no memory. Gran's roast is on in Cathcart at two o'clock, and Uncle Gerry is coming.</p>
      <dl class="rules">
        <dt>The Heid</dt><dd>Your headache. Gets worse when you're dry. Hit 100 and it wins.</dd>
        <dt>The Guts</dt><dd>Hit 100 and you're sick, wherever you are.</dd>
        <dt>The Drouth</dt><dd>How dry you are. Drink something to bring it down. Hit 100 and you dry up.</dd>
        <dt>The Fear</dt><dd>Grows while your phone is missing, and when you're running late.</dd>
      </dl>
      ${savedRun() ? `<div class="resume"><span>You were at ${placeName(savedRun())}, ${fmt(savedRun().t)}.</span><div class="row"><button class="primary" id="resume">Carry on</button><button class="ghost" id="start">Start again</button>${sndBtn()}${fsBtn()}</div></div>`
        : `<div class="row"><button class="primary" id="start">Get up off the floor</button>${sndBtn()}${fsBtn()}</div>`}
      ${tapsState().seen ? `<div class="row"><button class="ghost taps" id="tapsRun">☀ Taps aff</button><span class="tapsnote">The sun comes out the minute you step outside.</span></div>` : ''}
      ${Object.keys(loadFound()).length ? `<div class="row">${endingsLink(loadFound())}</div>
        <div class="wipe"><button class="linkbtn" id="wipeAsk">Start again from scratch</button>
          <div class="wipeconfirm" id="wipeConfirm" hidden>
            <p>This forgets every ending you've found, your results code and any game in progress, on this device. It can't be undone. If you're sending your results to someone, copy your code from Your endings first.</p>
            <div class="row"><button class="danger" id="wipeYes">Yes, wipe it all</button><button class="ghost" id="wipeNo">Keep my progress</button></div>
          </div></div>` : ''}
      <div class="foot">Best with sound. The city and the music follow how you're feeling. Every choice helps something and costs something else. ${loadFound().whole ? `<span class="penfix"><span class="old">${numWord(ENDINGS.length)}</span><span class="new">${numWord(ENDINGS.length+1)}</span></span> endings.` : numWord(ENDINGS.length)+' endings, and one secret about last night.'}</div>
    </section>`;
  /* Wiping progress takes two deliberate taps. Sound and effects settings are kept. */
  const wa=document.getElementById('wipeAsk');
  if (wa){ const box=document.getElementById('wipeConfirm');
    wa.onclick=()=>{ box.hidden=false; wa.hidden=true; document.getElementById('wipeNo').focus(); };
    document.getElementById('wipeNo').onclick=()=>{ box.hidden=true; wa.hidden=false; };
    document.getElementById('wipeYes').onclick=()=>{ try { [FOUND_KEY, RUNS_KEY, RUN_KEY, TAPS_KEY, 'grans-pen-seen'].forEach(k=>localStorage.removeItem(k)); } catch(e){} s=fresh(); s.screen='title'; render(); }; }
  /* Getting up: the room slowly comes into focus, and a seagull on the ledge is the alarm clock. */
  document.getElementById('start').onclick = ()=>{ document.body.classList.add('waking'); setTimeout(()=>document.body.classList.remove('waking'),4000);
    beginRun(); audioStart(true); save(); setTimeout(()=>{ try { playCue('gullWake'); } catch(e){} }, 500); };
  const tb=document.getElementById('tapsRun'); if (tb) tb.onclick = ()=>{ document.body.classList.add('waking'); setTimeout(()=>document.body.classList.remove('waking'),4000);
    beginRun(true); audioStart(true); save(); setTimeout(()=>{ try { playCue('gullWake'); } catch(e){} }, 500); };
  const rb=document.getElementById('resume'); if (rb) rb.onclick = ()=>{ const r=savedRun(); if (!r) return; s = r; s.msg = null; audioStart(true); save(); };
  bindSnd(); bindFs(); bindEndings(); sceneUpdate();
}

/* Breaking news: the programme is interrupted, the sun has come out, and Glasgow is taps aff. */
function renderNews(){
  document.body.classList.remove('coned');
  if (s.taps && s.taps.mode==='surprise'){ const tp=loadTaps(); if (!tp.seen){ tp.seen=true; saveTaps(tp); } }
  const place = sceneOf(s.scene).place;
  app.innerHTML = `
    <div class="window tall" aria-hidden="true"></div>
    <section class="panel news" role="alert" aria-live="assertive">
      <div class="tag">The News Where You Are · Live · ${fmt(s.t)}</div>
      <h2 class="etitle">Breaking: taps aff</h2>
      <p>"We're interrupting this morning's programmes to bring you some breaking news. The sun has come out over Glasgow."</p>
      <p>"It is currently twenty-three degrees in the city centre. The Met Office is advising people to stay calm, drink plenty of water and keep an eye on elderly neighbours. It's understood this advice is already being ignored."</p>
      <p>"Our reporter in Kelvingrove Park has counted three hundred disposable barbecues and one man in a deckchair eating a whole watermelon with a spoon. We'll bring you more as it happens. And now, the news where you are."</p>
      <p class="newsafter">By ${fmt(s.t+1)}, ${place} is taps aff.</p>
      <div class="row"><button class="primary" id="newsGo">Back to it</button></div>
    </section>`;
  document.getElementById('newsGo').onclick = ()=>{ s.news = false; save(); };
  sceneUpdate();
}

function renderEnding(){
  document.body.classList.remove('conewarn');
  document.body.classList.remove('coned');
  const e = s.ending;
  if (!e.recorded){ e.newIds = recordEnding(e); recordRun(e); e.recorded = true; }
  const found = loadFound(), isNew = (e.newIds||[]).length>0;
  const newLine = isNew ? `<div class="newbadge">${(e.newIds||[]).map(id=>id==='whole'?'Secret found: The Whole Story':'New ending').join(' · ')}</div>` : '';
  app.innerHTML = `
    <div class="window tall" aria-hidden="true"></div>
    <section class="panel hero ending">
      ${newLine}
      <div class="tag">${e.tag} · ${fmt(s.t)}</div>
      <h2>${e.title}</h2>
      ${e.text.map(p=>`<p>${p}</p>`).join('')}
      <div class="summary">
        <div>The Heid<b>${Math.round(s.head)}</b></div>
        <div>The Guts<b>${Math.round(s.guts)}</b></div>
        <div>The Drouth<b>${Math.round(100-s.water)}</b></div>
        <div>The Fear<b>${Math.round(s.fear)}</b></div>
      </div>
      ${e.canWhole ? `<div class="complete"><button class="primary" id="followGerry">Follow Gerry outside</button></div>`
        : isComplete(found) ? `<div class="complete"><span>All ${ENDINGS.length+1} endings found.</span><button class="primary" id="different">Sunday Funday</button></div>` : ''}
      <div class="row">${e.canWhole ? '' : '<button class="primary" id="again">Wake up again</button>'}${endingsLink(found)}<button class="ghost" id="shareEnd">Share my ending</button>${sndBtn()}</div>
      <div class="copied" id="shareMsg" aria-live="polite"></div>
      <textarea id="shareText" readonly rows="3" hidden aria-label="Your ending, ready to paste"></textarea>
    </section>`;
  const dif=document.getElementById('different'); if (dif) dif.onclick=()=>{ s.screen='coda'; save(); };
  const fg=document.getElementById('followGerry'); if (fg) fg.onclick=()=>{ s.screen='whole'; save(); };
  document.getElementById('shareEnd').onclick=()=>{
    const text=shareText(e, found), ta=document.getElementById('shareText'), m=document.getElementById('shareMsg');
    ta.value=text; ta.hidden=false;
    const fallback=()=>{ ta.focus(); ta.select(); m.textContent='Selected. Copy it from the box below.'; };
    try { navigator.clipboard.writeText(text).then(()=>{ m.textContent='Copied. Paste it wherever you like.'; }, fallback); } catch(err){ fallback(); }
  };
  const ag=document.getElementById('again'); if (ag) ag.onclick = ()=>{ beginRun(); audioReset(); save(); };
  bindSnd(); bindFs(); bindEndings(); sceneUpdate();
}

function renderEndings(){
  const f = loadFound(), n = foundShown(f);
  let animate = false;
  if (f.whole){ try { if (!localStorage.getItem('grans-pen-seen')){ animate = true; localStorage.setItem('grans-pen-seen','1'); } } catch(e){} }
  const card = (x, secret) => {
    const got = !!f[x.id];
    return `<li class="ecard${got?' got':''}${secret?' secret':''}">
      <span class="egroup">${secret ? 'Secret' : x.group}${got && f[x.id].clock ? ' · '+fmt(f[x.id].clock) : ''}</span>
      <b>${x.title}</b>
      <span class="eline">${got ? x.line : x.hint}</span>
      ${secret ? '<span class="pennote">One more. Gran</span>' : ''}
    </li>`;
  };
  const done = isComplete(f);
  app.innerHTML = `
    <div class="window" aria-hidden="true"></div>
    <section class="panel hero">
      <div class="tag">Your endings</div>
      <h2 class="etitle">${n} of ${penTotal(f, animate)} found</h2>
      <div class="ebar"><i style="width:${100*n/totalShown(f)}%"></i></div>
      <ul class="egrid">${ENDINGS.map(x=>card(x,false)).join('')}${f.whole ? card(SECRET,true) : ''}</ul>
      ${done ? `<div class="complete"><span>The set is complete.</span><button class="primary" id="different">The Next Sunday</button></div>` : ''}
      <div class="foot">Saved in this browser only. Found endings show the time on the clock when you reached them.</div>
      ${shareBlock()}
      <div class="row"><button class="primary" id="back">${s.back==='ending' ? 'Back' : 'Back to the start'}</button><button class="primary" id="go">Wake up again</button></div>
    </section>`;
  document.getElementById('back').onclick = ()=>{ s.screen = s.back==='ending' && s.ending ? 'ending' : 'title'; save(); };
  const dif=document.getElementById('different'); if (dif) dif.onclick=()=>{ s.back2='endings'; s.screen='coda'; save(); };
  bindShare();
  document.getElementById('go').onclick = ()=>{ const had = !!AU.ctx; beginRun(); had ? audioReset() : audioStart(true); save(); };
  sceneUpdate();
}

/* Out by the bins: The Whole Story, on its own screen after the dinner. Recorded as found when it's seen. */
function renderWhole(){
  const e = s.ending;
  if (!e.wholeSeen){
    e.wholeSeen = true; e.whole = true;
    const f = loadFound(); e.wholeNew = !f.whole;
    if (!f.whole){ f.whole = {at:Date.now(), clock:Math.round(s.t)}; try { localStorage.setItem(FOUND_KEY, JSON.stringify(f)); } catch(err){} }
    audioWhole();
  }
  const found = loadFound();
  app.innerHTML = `
    <div class="window tall" aria-hidden="true"></div>
    <section class="panel hero ending">
      ${e.wholeNew ? '<div class="newbadge">Secret found: The Whole Story</div>' : ''}
      <div class="tag">The back green</div>
      <h2>The Whole Story</h2>
      ${e.wholeText.map(p=>`<p>${p}</p>`).join('')}
      ${isComplete(found) ? `<div class="complete"><span>All ${ENDINGS.length+1} endings found.</span><button class="primary" id="different">Sunday Funday</button></div>` : ''}
      <div class="row"><button class="primary" id="again">Wake up again</button>${endingsLink(found)}${sndBtn()}</div>
    </section>`;
  const dif=document.getElementById('different'); if (dif) dif.onclick=()=>{ s.screen='coda'; save(); };
  document.getElementById('again').onclick = ()=>{ beginRun(); audioReset(); save(); };
  bindSnd(); bindFs(); bindEndings(); sceneUpdate();
}

function renderCoda(){
  document.body.classList.remove('coned');
  audioCoda();
  app.innerHTML = `
    <div class="window tall" aria-hidden="true"></div>
    <section class="panel hero coda">
      <div class="tag">Seven days later</div>
      <h2 class="etitle">The Next Sunday</h2>
      ${CODA.map(p=>`<p>${p}</p>`).join('')}
      <div class="row"><button class="primary" id="credits">Where are they now</button></div>
    </section>`;
  document.getElementById('credits').onclick = ()=>{ s.screen='credits'; save(); };
  sceneUpdate();
}

/* Where are they now: your own hands, your own notebook, back in the flat where it started.
   A biro writes each entry in turn. Tap the page to skip. */
function renderCredits(){
  const still = reduceMotion || !FX.on;
  app.innerHTML = `
    <div class="window" aria-hidden="true"></div>
    <section class="notebook" id="notebook" aria-label="Where are they now">
      <div class="leaf${still?' still':''}" id="leaf">
      <div class="page front" id="front">
        <div class="nbhead">Where are they now</div>
        <ol class="entries">${WHERE_NOW.map(([who,what])=>`<li class="entry${still?' done':''}"><b>${who}.</b> ${what}</li>`).join('')}</ol>
        <div class="entry nbnote${still?' done':''}">Note to self: drink water.</div>
      </div>
      <div class="page back" id="back" aria-hidden="true">
        <div class="nbhead">Credits</div>
        <ul class="credits">
          <li><b>Yer Tea's Oot!</b></li>
          <li>Directed and co-written by Ki, who is practising calling himself a prompt engineer without involuntarily gagging.</li>
          <li>Written, drawn, scored and built by Claude (Anthropic).</li>
          <li>No cones were harmed in the making of this game. One was promoted.</li>
          <li>Thanks for playing.</li>
        </ul>
      </div>
      </div>
      <svg class="pen" id="pen" viewBox="0 0 120 20" aria-hidden="true"${still?' hidden':''}><path d="M4 10 L18 6 L18 14 Z" fill="#2a2a2a"/><rect x="18" y="5" width="80" height="10" rx="2" fill="#e9eef2" stroke="#1c1814" stroke-width="1.5"/><rect x="96" y="4" width="20" height="12" rx="3" fill="#1d3f8a" stroke="#1c1814" stroke-width="1.5"/><rect x="70" y="2" width="22" height="4" rx="1" fill="#1d3f8a"/></svg>
    </section>
    <section class="panel row">
      <button class="ghost" id="flip">Turn the page over</button><button class="primary" id="toEndings">Your endings</button><button class="primary" id="go">Wake up again</button>
    </section>`;
  document.getElementById('toEndings').onclick = ()=>{ s.back='title'; s.screen='endings'; save(); };
  /* Turn the notebook page over to the credits on the back, and back again. */
  const leaf=document.getElementById('leaf'), flip=document.getElementById('flip');
  flip.onclick = ()=>{ const nb=document.getElementById('notebook'); nb.dispatchEvent(new Event('click'));
    const over = leaf.classList.toggle('flipped');
    document.getElementById('front').setAttribute('aria-hidden', over); document.getElementById('back').setAttribute('aria-hidden', !over);
    flip.textContent = over ? 'Turn it back' : 'Turn the page over';
    nb.scrollIntoView({behavior: still ? 'auto' : 'smooth', block:'start'}); };
  document.getElementById('go').onclick = ()=>{ const had = !!AU.ctx; beginRun(); had ? audioReset() : audioStart(true); save(); };
  sceneUpdate();
  if (still) return;
  const nb=document.getElementById('notebook'), pen=document.getElementById('pen'), items=[...nb.querySelectorAll('.entry')];
  let i=0, timer=null;
  const finish=()=>{ clearTimeout(timer); items.forEach(el=>el.classList.add('done')); pen.setAttribute('hidden',''); };
  const next=()=>{
    if (i>=items.length){ pen.setAttribute('hidden',''); return; }
    const el=items[i++], box=nb.getBoundingClientRect(), r=el.getBoundingClientRect();
    const lines=Math.max(1,Math.round(r.height/30)), ms=Math.min(3200, 450+lines*420);
    pen.style.transition='none'; pen.style.left=(r.left-box.left+r.width*0.1)+'px'; pen.style.top=(r.top-box.top+8)+'px';
    void pen.offsetWidth;
    el.style.transitionDuration=ms+'ms'; el.classList.add('writing');
    pen.style.transition=`left ${ms}ms linear, top ${ms}ms linear`; pen.style.left=(r.left-box.left+r.width*0.75)+'px'; pen.style.top=(r.top-box.top+r.height-14)+'px';
    timer=setTimeout(()=>{ el.classList.add('done'); next(); }, ms+150);
  };
  nb.addEventListener('click', finish);
  timer=setTimeout(next, 600);
}


/* ================= BOOT ================= */
function start(data){
  if (data && data.state && data.state.screen) s = data.state;
  artInit();
  render();
}
window.claude?.hot?.snapshot?.(()=>({state:s}));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
