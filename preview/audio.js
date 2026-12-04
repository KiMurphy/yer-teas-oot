/* Gran's at Two: audio.js
   The adaptive music, ambience for each place, and ending cues, all generated live. */
/* ================= AUDIO ================= */
const AU = {ctx:null, enabled:true, b:0.62, bTarget:0.62, mode:'play', next:0, bar:0, beat:0, ambKey:null, ambNodes:[], rain:null, mel:66, ambNext:0};
try { const v=localStorage.getItem('grans-sound'); if (v==='off') AU.enabled=false; } catch(e){}
const mtof = m => 440*Math.pow(2,(m-69)/12);
function impulse(C,sec,decay){ const len=C.sampleRate*sec, b=C.createBuffer(2,len,C.sampleRate); for(let ch=0;ch<2;ch++){ const d=b.getChannelData(ch); for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,decay); } return b; }
function noiseBuf(C,sec){ const len=C.sampleRate*sec, b=C.createBuffer(1,len,C.sampleRate), d=b.getChannelData(0); for(let i=0;i<len;i++) d[i]=Math.random()*2-1; return b; }

function audioStart(fromGesture){
  if (!AU.enabled) return;
  if (AU.ctx){ if (AU.ctx.state!=='running') AU.ctx.resume(); return; }
  const AC = window.AudioContext||window.webkitAudioContext; if (!AC) return;
  const C = AU.ctx = new AC();
  AU.comp = C.createDynamicsCompressor(); AU.comp.threshold.value=-16; AU.comp.ratio.value=4; AU.comp.connect(C.destination);
  AU.master = C.createGain(); AU.master.gain.value=0; AU.master.gain.setTargetAtTime(0.85,C.currentTime,0.8); AU.master.connect(AU.comp);
  AU.lp = C.createBiquadFilter(); AU.lp.type='lowpass'; AU.lp.frequency.value=700; AU.lp.Q.value=0.8; AU.lp.connect(AU.master);
  AU.music = C.createGain(); AU.music.gain.value=0.55; AU.music.connect(AU.lp);
  AU.verb = C.createConvolver(); AU.verb.buffer=impulse(C,3.4,2.6);
  AU.verbG = C.createGain(); AU.verbG.gain.value=0.5; AU.music.connect(AU.verb); AU.verb.connect(AU.verbG); AU.verbG.connect(AU.lp);
  AU.amb = C.createGain(); AU.amb.gain.value=0.7; AU.amb.connect(AU.master);
  AU.noise = noiseBuf(C,4);
  AU.next = C.currentTime+0.3; AU.ambNext=C.currentTime+1;
  AU.timer = setInterval(schedule, 110);
  AU.ambKey=null; setAmbience(ambKey());
  if (s.screen==='ending') audioEnding(s.ending.kind, s.ending.sub);
}
function audioReset(){
  if (!AU.ctx){ audioStart(); return; }
  const C=AU.ctx; AU.mode='play'; AU.b=AU.bTarget=0.62; AU.next=C.currentTime+0.4; AU.bar=0; AU.beat=0;
  AU.master.gain.cancelScheduledValues(C.currentTime); AU.master.gain.setTargetAtTime(AU.enabled?0.85:0,C.currentTime,0.5);
  AU.lp.frequency.cancelScheduledValues(C.currentTime);
}
function toggleSound(){
  AU.enabled=!AU.enabled;
  try { localStorage.setItem('grans-sound', AU.enabled?'on':'off'); } catch(e){}
  if (AU.enabled && !AU.ctx){ audioStart(true); return; }
  if (AU.ctx){ if (AU.enabled && AU.ctx.state!=='running') AU.ctx.resume(); AU.master.gain.cancelScheduledValues(AU.ctx.currentTime); AU.master.gain.setTargetAtTime(AU.enabled?0.85:0,AU.ctx.currentTime,0.15); }
}

function voice(midi,t,dur,o){
  const C=AU.ctx, f=mtof(midi), g=C.createGain(), dest=o.dest||AU.music;
  const gain=o.gain||0.05, a=o.a||0.02, r=o.r||0.5;
  g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(gain,t+a); g.gain.setValueAtTime(gain,t+Math.max(a,dur)); g.gain.setTargetAtTime(0.0001,t+Math.max(a,dur),r/3);
  g.connect(dest);
  let lfo=null;
  if (o.wob){ lfo=C.createOscillator(); lfo.frequency.value=o.rate||0.2; var lg=C.createGain(); lg.gain.value=o.wob; lfo.connect(lg); lfo.start(t); lfo.stop(t+dur+r*1.6); }
  (o.det||[0]).forEach(d=>{
    const osc=C.createOscillator(); osc.type=o.type||'triangle'; osc.frequency.setValueAtTime(f,t); osc.detune.value=d+(o.flat||0);
    if (o.drop) osc.frequency.exponentialRampToValueAtTime(f*o.drop, t+dur);
    if (lfo) lg.connect(osc.detune);
    osc.connect(g); osc.start(t); osc.stop(t+dur+r*1.6);
  });
}
const CHORDS = [[38,50,57,62,66],[35,47,54,59,62],[31,43,50,59,62],[33,45,52,57,61]];
const SCALE = [62,64,66,69,71,74,76];
function schedule(){
  const C=AU.ctx; if (!C) return;
  AU.b += (AU.bTarget-AU.b)*0.04;
  const b = AU.mode==='pub' ? 0.8 : AU.b, now=C.currentTime;
  if (AU.mode==='play' || AU.mode==='pub'){
    AU.lp.frequency.setTargetAtTime(AU.mode==='pub'?2600:420+Math.pow(1-b,2)*5400, now, 1.4);
    const beatLen = AU.mode==='pub' ? 0.42 : 1.05;
    if (AU.next < now) AU.next = now+0.05;
    while (AU.next < now+0.4){ playBeat(AU.next, b, beatLen); AU.beat++; if (AU.beat===4){ AU.beat=0; AU.bar++; } AU.next+=beatLen; }
  }
  if (AU.rain) AU.rain.g.gain.setTargetAtTime(0.008+0.085*art.rain, now, 1.2);
  while (AU.ambNext < now+0.4){ ambEvent(AU.ambNext); AU.ambNext += 0.5; }
}
function playBeat(t,b,len){
  const sea = (s.screen==='game' && s.guts>=75) ? (s.guts-75)/25 : 0;
  const ch = CHORDS[AU.bar%4], spread = 3+b*32, flat = -b*22, wob=b*30 + sea*60;
  if (AU.beat===0){
    ch.forEach((n,i)=> voice(n,t,len*4,{gain:i===0?0.07:0.045,a:1.1,r:1.8,det:[-spread,spread],flat,wob,rate:0.13+i*0.03,type:i===0?'sine':'triangle'}));
    if (b>0.35) voice(ch[3]+1,t+len*0.5,len*3,{gain:0.035*b,a:1.5,r:1.6,det:[0],flat:flat*1.5,wob:wob*1.4,rate:0.1,type:'sine'});
  }
  const p = AU.mode==='pub' ? 0.9 : 0.25+(1-b)*0.4;
  if (Math.random()<p){
    let idx = SCALE.indexOf(AU.mel); if (idx<0) idx=2;
    idx = Math.max(0,Math.min(SCALE.length-1, idx + [-2,-1,-1,1,1,2][Math.floor(Math.random()*6)]));
    let n = SCALE[idx]; AU.mel=n;
    if (b>0.55 && Math.random()<b*0.35) n = n===66?65:n===71?70:n;
    if (AU.mode==='pub') n+=12;
    const jit = Math.random()*b*0.16;
    voice(n,t+jit,len*0.55,{gain:AU.mode==='pub'?0.05:0.06,a:0.015,r:1.1,det:[-spread*0.4,spread*0.4],flat:flat*1.2,wob:b*18,rate:0.7,type:AU.mode==='pub'?'square':'triangle'});
  }
}
function ambKey(){
  if (s.screen==='coda'||s.screen==='credits'||s.screen==='whole') return 'gran';
  if (s.screen==='endings') return 'gran';
  if (s.screen==='title') return 'flat';
  if (s.screen==='ending'){ const k=s.ending.kind; return (k==='gran'||k==='shamed')?'gran':k==='spiral'?'pub':(k==='fear'||k==='coneshame'||k==='bedrot')?'flat':k==='endofline'?'bus':'out'; }
  return {flat:'flat',street:'out',greggs:'room',shop:'shop',subway:'subway',park:'out',centre:'town',bar:'pub',central:'station',train:'train',bus:'bus',walk:'out',bowls:'out',close:'room',doze:'bus',kgout:'out',kghall:'organ',kgdali:'choir',duke:'town'}[s.scene]||'out';
}
function nnode(type,freq,Q,gain,lfoRate,depth=0.7){
  const C=AU.ctx, src=C.createBufferSource(); src.buffer=AU.noise; src.loop=true; src.playbackRate.value=0.85+Math.random()*0.3;
  const f=C.createBiquadFilter(); f.type=type; f.frequency.value=freq; f.Q.value=Q;
  const g=C.createGain(); g.gain.value=0; src.connect(f); f.connect(g); g.connect(AU.amb); src.start();
  g.gain.setTargetAtTime(gain,C.currentTime,0.8);
  const n={src,g,extra:[]};
  if (lfoRate){ const l=C.createOscillator(); l.frequency.value=lfoRate; const lg=C.createGain(); lg.gain.value=gain*depth; l.connect(lg); lg.connect(g.gain); l.start(); n.extra.push(l); }
  return n;
}
function setAmbience(key){
  if (!AU.ctx || key===AU.ambKey) return;
  if (AU.juke){ clearInterval(AU.juke); AU.juke=null; }
  const C=AU.ctx, now=C.currentTime;
  AU.ambNodes.forEach(n=>{ n.g.gain.cancelScheduledValues(now); n.g.gain.setTargetAtTime(0,now,0.4); n.src.stop(now+2.5); n.extra.forEach(x=>x.stop(now+2.5)); });
  AU.ambNodes=[]; AU.rain=null; AU.ambKey=key;
  const add=n=>{ AU.ambNodes.push(n); return n; };
  if (key==='out'){ AU.rain=add(nnode('highpass',1500,0.5,0.05)); add(nnode('lowpass',380,0.7,0.1,0.07,0.12)); }
  else if (key==='town'){ AU.rain=add(nnode('highpass',1500,0.5,0.04)); add(nnode('bandpass',600,0.7,0.05)); add(nnode('bandpass',1200,1.0,0.02)); add(nnode('lowpass',200,0.7,0.07)); }
  else if (key==='flat'){ add(nnode('bandpass',900,0.6,0.022)); add(nnode('lowpass',160,0.7,0.035)); }
  else if (key==='room'){ add(nnode('bandpass',600,0.6,0.035)); add(nnode('lowpass',200,0.7,0.04)); }
  else if (key==='shop'){ add(nnode('lowpass',200,0.7,0.04)); const o=C.createOscillator(); o.frequency.value=100; const g=C.createGain(); g.gain.value=0; g.gain.setTargetAtTime(0.012,now,1); o.connect(g); g.connect(AU.amb); o.start(); add({src:o,g,extra:[]}); }
  else if (key==='subway'){ add(nnode('lowpass',150,0.9,0.5,0.4)); add(nnode('bandpass',3100,14,0.05,0.23)); }
  else if (key==='train'){ add(nnode('lowpass',240,0.8,0.28)); }
  else if (key==='bus'){ add(nnode('lowpass',110,1,0.36,0.3)); add(nnode('bandpass',1800,4,0.015,0.5)); }
  else if (key==='station'){ add(nnode('bandpass',480,0.5,0.05,0.08,0.15)); }
  else if (key==='pub'){ add(nnode('bandpass',650,0.8,0.04)); add(nnode('lowpass',220,0.7,0.06));
    /* a tinny jukebox in the corner: a cheery wee tune through a small, tired speaker */
    const spk=C.createBiquadFilter(); spk.type='bandpass'; spk.frequency.value=1600; spk.Q.value=1.4; const jg=C.createGain(); jg.gain.value=0.5; spk.connect(jg); jg.connect(AU.amb);
    const bars=[[60,64,67,72],[55,59,62,67],[57,60,64,69],[53,57,60,65]]; let bi=0;
    const play=()=>{ if (!AU.ctx || AU.ctx.state!=='running') return; const t0=AU.ctx.currentTime+0.05, ch=bars[bi++%bars.length];
      voice(ch[0]-12,t0,0.5,{gain:0.03,a:0.01,r:0.2,type:'square',dest:spk});
      [0,1,2,3,2,1].forEach((n,k)=>voice(ch[n]+12,t0+k*0.3,0.18,{gain:0.018,a:0.005,r:0.1,type:'square',dest:spk})); };
    play(); AU.juke=setInterval(play,1800); }
  else if (key==='gran'){ add(nnode('lowpass',220,0.7,0.02)); }
  else if (key==='organ'){ add(nnode('bandpass',500,0.6,0.03));
    const lp=C.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=900; lp.connect(AU.amb);
    [38,45,50,57,62].forEach((m,i)=>{ const o=C.createOscillator(); o.type=i<2?'sawtooth':'square'; o.frequency.value=mtof(m); const g=C.createGain(); g.gain.value=0; g.gain.setTargetAtTime(0.008,now,2); o.connect(g); g.connect(lp); o.start(); add({src:o,g,extra:[]}); }); }
  else if (key==='hush'){ add(nnode('lowpass',150,0.7,0.015)); }
  else if (key==='choir'){ add(nnode('lowpass',150,0.7,0.012));
    /* A wordless choir, made from buzzing tones shaped into an "ah" vowel. Original, slow, sacred-sounding. */
    const out=C.createGain(); out.gain.value=0; out.gain.setTargetAtTime(1,now,2.5); out.connect(AU.amb);
    const f1=C.createBiquadFilter(); f1.type='bandpass'; f1.frequency.value=720; f1.Q.value=6;
    const f2=C.createBiquadFilter(); f2.type='bandpass'; f2.frequency.value=1150; f2.Q.value=8;
    f1.connect(out); f2.connect(out);
    [50,57,62,66,69].forEach((m,i)=>{ const o=C.createOscillator(); o.type='sawtooth'; o.frequency.value=mtof(m); o.detune.value=(i%2?6:-6);
      const v=C.createOscillator(); v.frequency.value=4.5+i*0.3; const vg=C.createGain(); vg.gain.value=9; v.connect(vg); vg.connect(o.detune); v.start();
      const g=C.createGain(); g.gain.value=0.018; o.connect(g); g.connect(f1); g.connect(f2); o.start(); add({src:o,g:out,extra:[v]}); });
    AU.choir={out}; }
}
function burst(t,freq,Q,dur,gain,dest){
  const C=AU.ctx, src=C.createBufferSource(); src.buffer=AU.noise; const f=C.createBiquadFilter(); f.type='bandpass'; f.frequency.value=freq; f.Q.value=Q;
  const g=C.createGain(); g.gain.setValueAtTime(gain,t); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  src.connect(f); f.connect(g); g.connect(dest||AU.amb); src.start(t, Math.random()*3); src.stop(t+dur+0.05);
}
/* A herring gull: a harsh "keow" then a run of descending "ha-ha-ha" laughing calls. Built from two
   rough, slightly detuned tones shaped by a nasal formant, with a little breath noise. */
function gull(t){
  const C=AU.ctx, out=C.createGain(); out.gain.value=0.9;
  const pan=C.createStereoPanner?C.createStereoPanner():null; if (pan){ pan.pan.value=Math.random()*1.6-0.8; out.connect(pan); pan.connect(AU.amb); } else out.connect(AU.amb);
  const form=C.createBiquadFilter(); form.type='bandpass'; form.frequency.value=1500; form.Q.value=2.2; form.connect(out);
  const form2=C.createBiquadFilter(); form2.type='peaking'; form2.frequency.value=2900; form2.gain.value=9; form2.Q.value=3; form2.connect(form);
  const call=(st,f0,f1,f2,dur,amp)=>{
    const g=C.createGain(); g.gain.setValueAtTime(0,st); g.gain.linearRampToValueAtTime(amp,st+dur*0.12); g.gain.setValueAtTime(amp,st+dur*0.55); g.gain.linearRampToValueAtTime(0,st+dur); g.connect(form2);
    [0,11].forEach(det=>{ const o=C.createOscillator(); o.type='sawtooth'; o.detune.value=det;
      o.frequency.setValueAtTime(f0,st); o.frequency.exponentialRampToValueAtTime(f1,st+dur*0.25); o.frequency.exponentialRampToValueAtTime(f2,st+dur);
      const vib=C.createOscillator(); vib.frequency.value=28; const vg=C.createGain(); vg.gain.value=f1*0.025; vib.connect(vg); vg.connect(o.frequency); vib.start(st); vib.stop(st+dur+0.05);
      o.connect(g); o.start(st); o.stop(st+dur+0.05); });
    const n=C.createBufferSource(); n.buffer=AU.noise; const nf=C.createBiquadFilter(); nf.type='bandpass'; nf.frequency.value=2200; nf.Q.value=1.5;
    const ng=C.createGain(); ng.gain.setValueAtTime(0,st); ng.gain.linearRampToValueAtTime(amp*0.35,st+dur*0.1); ng.gain.linearRampToValueAtTime(0,st+dur); n.connect(nf); nf.connect(ng); ng.connect(form2); n.start(st, Math.random()*3); n.stop(st+dur+0.05);
  };
  let st=t;
  call(st, 820, 1150, 640, 0.42, 0.05); st+=0.55;
  const laughs = Math.random()<0.65 ? 3+Math.floor(Math.random()*4) : 0;
  for (let i=0;i<laughs;i++){ const f=1000-i*45; call(st, f*0.85, f, f*0.7, 0.17, 0.042-i*0.003); st+=0.2; }
}
function bird(t){ const C=AU.ctx, o=C.createOscillator(); o.type='sine'; const g=C.createGain(); g.gain.value=0;
  for (let i=0;i<4;i++){ const st=t+i*0.12; o.frequency.setValueAtTime(3200+Math.random()*900,st); o.frequency.exponentialRampToValueAtTime(4400,st+0.06); g.gain.setValueAtTime(0,st); g.gain.linearRampToValueAtTime(0.02,st+0.02); g.gain.linearRampToValueAtTime(0,st+0.08); }
  o.connect(g); g.connect(AU.amb); o.start(t); o.stop(t+0.6); }
function ambEvent(t){
  const k=AU.ambKey;
  /* Warnings for each meter, so you can hear trouble coming. */
  if (s.screen==='game' && AU.mode==='play'){
    if (s.guts>=75 && Math.random()<0.04+(s.guts-75)*0.004) gurgle(t);
    if (s.head>=70 && Math.abs((t/1.05)%1) < 0.48) thump(t, 0.05+(s.head-70)/30*0.22);
    if (s.fear>=70 && Math.random()<0.06+(s.fear-70)*0.006) whisper(t);
  }
  if ((k==='out'||k==='flat'||k==='town') && Math.random()<(k==='town'?0.07:0.035)) gull(t);
  if (k==='town'){
    if (Math.random()<0.5) strum(t);
    if (Math.random()<0.02) for (let i=0;i<10;i++) beep(t+i*0.28);
    if (Math.random()<0.05) burst(t,300,0.6,0.6,0.08);
    if (Math.random()<0.04) for (let i=0;i<5;i++) burst(t+i*0.09,5000,4,0.05,0.04);
  }
  if (k==='train' && Math.floor(t*2)%2===0){ burst(t,900,2,0.08,0.12); burst(t+0.16,800,2,0.08,0.1); }
  if (k==='station' && Math.random()<0.08){ for(let i=0;i<8;i++) burst(t+i*0.045,3000,3,0.03,0.05); }
  if (k==='gran'){ burst(t,4200,6,0.02,0.05); if (Math.random()<0.06) bird(t+0.1); }
  if (k==='subway' && Math.random()<0.05) burst(t,2600,10,0.9,0.05);
}
const BUSK=[[52,56,59,64,68],[49,52,56,61,64],[45,52,57,61,64],[47,54,59,63,66]];
function strum(t){ if (!AU.ctx) return; const ch=BUSK[Math.floor(t/2)%4]; const pan=AU.ctx.createStereoPanner?AU.ctx.createStereoPanner():null; const bus=AU.ctx.createGain(); bus.gain.value=0.7; const lpf=AU.ctx.createBiquadFilter(); lpf.type='lowpass'; lpf.frequency.value=1800; bus.connect(lpf); if (pan){ pan.pan.value=-0.55; lpf.connect(pan); pan.connect(AU.amb); } else lpf.connect(AU.amb);
  ch.forEach((n,i)=>voice(n,t+i*0.018,0.25,{gain:0.022,a:0.004,r:1.1,det:[-4,4],type:'sawtooth',dest:bus})); }
function beep(t){ const C=AU.ctx, o=C.createOscillator(); o.type='square'; o.frequency.value=1250; const g=C.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(0.018,t+0.01); g.gain.setValueAtTime(0.018,t+0.09); g.gain.linearRampToValueAtTime(0.0001,t+0.11); o.connect(g); g.connect(AU.amb); o.start(t); o.stop(t+0.13); }
function gurgle(t){ const C=AU.ctx, src=C.createBufferSource(); src.buffer=AU.noise; const f=C.createBiquadFilter(); f.type='bandpass'; f.Q.value=9;
  f.frequency.setValueAtTime(320,t); f.frequency.exponentialRampToValueAtTime(90,t+0.7); const g=C.createGain(); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(0.18,t+0.08); g.gain.linearRampToValueAtTime(0,t+0.8);
  src.connect(f); f.connect(g); g.connect(AU.amb); src.start(t, Math.random()*3); src.stop(t+0.9); }
function whisper(t){ const C=AU.ctx, src=C.createBufferSource(); src.buffer=AU.noise; const f=C.createBiquadFilter(); f.type='bandpass'; f.frequency.value=2600+Math.random()*1800; f.Q.value=3;
  const g=C.createGain(), d=0.5+Math.random()*0.6; g.gain.setValueAtTime(0,t);
  for (let i=0;i<4;i++){ const st=t+i*d/4; g.gain.linearRampToValueAtTime(0.035*Math.random(),st+d/8); g.gain.linearRampToValueAtTime(0.002,st+d/4); }
  const pan=C.createStereoPanner?C.createStereoPanner():null; src.connect(f); f.connect(g);
  if (pan){ pan.pan.value=Math.random()<0.5?-0.9:0.9; g.connect(pan); pan.connect(AU.amb); } else g.connect(AU.amb);
  src.start(t, Math.random()*3); src.stop(t+d+0.1); }
/* Highland pipes: two drones and a chanter, a slow original lament in A mixolydian with grace notes. */
function pipes(t){
  const C=AU.ctx, out=C.createGain(); out.gain.value=0; out.gain.linearRampToValueAtTime(0.9,t+1.5); out.gain.setValueAtTime(0.9,t+16); out.gain.linearRampToValueAtTime(0,t+21);
  const pan=C.createStereoPanner?C.createStereoPanner():null; if (pan){ pan.pan.setValueAtTime(-0.7,t); pan.pan.linearRampToValueAtTime(0.7,t+20); out.connect(pan); pan.connect(AU.amb); } else out.connect(AU.amb);
  const tone=C.createBiquadFilter(); tone.type='bandpass'; tone.frequency.value=1100; tone.Q.value=0.8; tone.connect(out);
  [45,57,57].forEach((m,i)=>{ const o=C.createOscillator(); o.type='sawtooth'; o.frequency.value=mtof(m); o.detune.value=i*4; const g=C.createGain(); g.gain.value=0.012; o.connect(g); g.connect(tone); o.start(t); o.stop(t+21.5); });
  const ch=C.createOscillator(); ch.type='sawtooth'; const chg=C.createGain(); chg.gain.value=0.028; ch.connect(chg); chg.connect(tone);
  const tune=[[76,1.2],[74,0.6],[73,0.6],[71,1.2],[69,1.2],[71,0.6],[73,0.6],[76,1.2],[78,1.6],[76,0.8],[74,0.8],[73,1.2],[71,0.6],[69,2.4]];
  let tt=t+1.2;
  ch.frequency.setValueAtTime(mtof(69),t);
  tune.forEach(([n,d])=>{ ch.frequency.setValueAtTime(mtof(79),tt); ch.frequency.setValueAtTime(mtof(n),tt+0.045); tt+=d; });
  ch.start(t+1); ch.stop(tt+0.4);
  for (let k=0;k<12;k++){ const st=t+1.2+k*1.2; burst(st,3500,2,0.06,0.05,out); burst(st+0.6,3500,2,0.05,0.035,out); }
}
/* One-off cues the story asks for. */
function playCue(name){
  if (!AU.ctx || !AU.enabled) return;
  const C=AU.ctx, t=C.currentTime+0.15;
  if (name==='piper'){ pipes(t); return; }
  /* The News Where You Are: urgent ticking, then a bright four-chord sting over two low hits. */
  if (name==='news'){
    const out=C.createGain(); out.gain.value=1; out.connect(AU.master);
    for (let i=0;i<8;i++) voice(86, t+i*0.125, 0.03, {dest:out, gain:0.035, type:'square', r:0.04});
    [[62,66,69],[64,67,71],[66,69,74],[62,69,74,78]].forEach((ch,i)=>ch.forEach(m=>voice(m, t+1+i*0.26, i===3?1.1:0.16, {dest:out, gain:0.028, type:'sawtooth', det:[-7,7], r:i===3?1.3:0.12})));
    voice(38, t+1, 0.25, {dest:out, gain:0.14, type:'sine', drop:0.5, r:0.35}); voice(38, t+1.78, 0.45, {dest:out, gain:0.16, type:'sine', drop:0.5, r:0.6});
    return; }
  /* A kirtan going by: a two-tone hand drum, finger cymbals on the off-beat, a sung drone, fading in and out over thirteen seconds. */
  if (name==='kirtan'){
    const out=C.createGain(); out.gain.setValueAtTime(0.0001,t); out.gain.exponentialRampToValueAtTime(1,t+3); out.gain.setValueAtTime(1,t+9); out.gain.exponentialRampToValueAtTime(0.0001,t+13); out.connect(AU.master);
    for (let b=0;b<34;b++){ const tb=t+b*0.38;
      const o=C.createOscillator(), g=C.createGain(); o.type='sine'; o.frequency.setValueAtTime(b%2?180:110,tb); o.frequency.exponentialRampToValueAtTime(b%2?120:70,tb+0.15);
      g.gain.setValueAtTime(0.12,tb); g.gain.exponentialRampToValueAtTime(0.0001,tb+0.22); o.connect(g); g.connect(out); o.start(tb); o.stop(tb+0.25);
      if (b%2) voice(98,tb+0.19,0.05,{gain:0.012,a:0.002,r:0.4,type:'sine',dest:out}); }
    [[57,64],[55,62],[57,64],[59,66]].forEach((ch,i)=>ch.forEach(n=>voice(n,t+i*3.2,3,{gain:0.012,a:0.4,r:0.6,type:'triangle',dest:out})));
    return;
  }
  /* The seagull that wakes you: a run of loud, laughing calls. */
  if (name==='gullWake'){ for (let k=0;k<3;k++) gull(t+k*0.55); return; }
  /* Sauchiehall Street all at once: the crowd swells, snatches of three songs from three shops, a bus horn. */
  if (name==='rush'){
    const n=C.createBufferSource(); n.buffer=AU.noise; const f=C.createBiquadFilter(); f.type='bandpass'; f.Q.value=0.9; f.frequency.setValueAtTime(400,t); f.frequency.exponentialRampToValueAtTime(1400,t+1.2);
    const g=C.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.12,t+0.35); g.gain.exponentialRampToValueAtTime(0.0001,t+1.9);
    n.connect(f); f.connect(g); g.connect(AU.master); n.start(t); n.stop(t+2);
    [[76,79,83],[69,72,76],[74,78,81]].forEach((ch,i)=>ch.forEach((m,j)=>voice(m,t+0.15+i*0.22+j*0.07,0.35,{gain:0.03,a:0.01,r:0.3,type:i===1?'square':'triangle'})));
    [[57,0.9],[61,0.9]].forEach(([m,d])=>voice(m,t+0.9,d*0.5,{gain:0.035,a:0.02,r:0.2,type:'sawtooth'}));
    return;
  }
  /* The cone in your head: a thin whine that bends upwards, with a wobble. Stronger when it's in charge. */
  if (name==='coneZap' || name==='coneNudge'){
    const strong = name==='coneZap', dur = strong ? 1.4 : 0.6;
    const o=C.createOscillator(), g=C.createGain(), lfo=C.createOscillator(), lg=C.createGain();
    o.type='sine'; o.frequency.setValueAtTime(strong?2400:1800,t); o.frequency.exponentialRampToValueAtTime(strong?3600:2200,t+dur);
    lfo.frequency.value=strong?9:6; lg.gain.value=strong?60:25; lfo.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(strong?0.05:0.02,t+0.08); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(g); g.connect(AU.master); o.start(t); lfo.start(t); o.stop(t+dur+0.05); lfo.stop(t+dur+0.05);
    return;
  }
  if (name==='organSoft'){
    [[38,50,57,62,66],[43,50,59,62,67],[45,52,57,61,64],[38,50,57,62,66]].forEach((ch,i)=> ch.forEach(n=>{ voice(n,t+i*2.4,2.6,{gain:0.03,a:0.25,r:1.2,det:[0],type:'sine',dest:AU.amb}); voice(n+12,t+i*2.4,2.6,{gain:0.012,a:0.25,r:1.2,det:[0],type:'square',dest:AU.amb}); }));
  }
  if (name==='organLoud'){
    const lp=C.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=4200; lp.connect(AU.master);
    [[26,38,50,57,62,66,74],[31,43,50,59,62,67,74],[33,45,52,57,61,64,73],[26,38,50,57,62,66,74,78]].forEach((ch,i)=> ch.forEach(n=>{ voice(n,t+i*1.8,2.0,{gain:0.032,a:0.04,r:1.6,det:[-4,4],type:'sawtooth',dest:lp}); }));
  }
  if (name==='daliHeal'){ if (AU.choir){ const o=AU.choir.out.gain; o.cancelScheduledValues(t); o.setTargetAtTime(3.2,t,0.8); o.setTargetAtTime(1,t+9,3); }
    /* a great major chord opening up, then high bells */
    [[50,57,62,66,69],[55,62,67,71,74]].forEach((ch,i)=>ch.forEach(n=>voice(n,t+0.2+i*2.2,3.2,{gain:0.03,a:0.9,r:2.5,det:[-4,4],type:'triangle',dest:AU.amb})));
    [86,90,93,98,93,90].forEach((n,i)=>voice(n,t+1+i*0.35,1.2,{gain:0.02,a:0.01,r:1.4,type:'sine',dest:AU.amb})); }
  if (name==='daliJudge'){ /* the turn: a sharp dissonant stab, then a low, crawling drone */
    [37,38,44,49,50].forEach(n=>voice(n,t+0.35,0.9,{gain:0.06,a:0.005,r:1.6,det:[-25,25],type:'sawtooth',dest:AU.master}));
    { const n=C.createBufferSource(); n.buffer=AU.noise; const f=C.createBiquadFilter(); f.type='lowpass'; f.frequency.value=220; const g=C.createGain(); g.gain.setValueAtTime(0.0001,t+0.3); g.gain.exponentialRampToValueAtTime(0.35,t+0.4); g.gain.exponentialRampToValueAtTime(0.0001,t+2.4); n.connect(f); f.connect(g); g.connect(AU.master); n.start(t+0.3); n.stop(t+2.5); } }
  if (name==='daliJudge' && AU.choir){ const o=AU.choir.out.gain; o.cancelScheduledValues(t); o.setTargetAtTime(0.4,t,0.8);
    [26,27,33,39].forEach(n=>voice(n,t+0.3,6,{gain:0.05,a:2,r:3,det:[-15,15],wob:30,rate:0.3,type:'sawtooth',dest:AU.amb})); o.setTargetAtTime(1,t+8,3); }
}
function sfxTick(){ if (!AU.ctx || !AU.enabled) return; burst(AU.ctx.currentTime+0.01,2400,4,0.04,0.05,AU.master); }

function audioEnding(kind, sub){
  if (!AU.ctx) return;
  const C=AU.ctx, t=C.currentTime+0.25;
  AU.lp.frequency.cancelScheduledValues(C.currentTime);
  if (kind==='spiral'){ AU.mode='pub'; return; }
  AU.mode='end';
  if (kind==='conehome'){ kind='gran'; sub='ok'; }
  if (kind==='duke'){ kind='gran'; sub='best'; }
  if (kind==='gran'){
    const d = sub==='best'?0:sub==='ok'?9:4;
    AU.lp.frequency.setTargetAtTime(7000,t,1.4);
    const seq=[[31,43,50,59,62,67],[33,45,52,57,61,64],[26,38,50,57,62,66,69]], durs=[2.3,2.3,10];
    let tt=t; seq.forEach((ch,i)=>{ ch.forEach((n,j)=>voice(n,tt,durs[i],{gain:j===0?0.07:0.042,a:0.5,r:3.5,det:[-d-2,d+2],type:j===0?'sine':'triangle'})); tt+=durs[i]; });
    const arp=[62,66,69,74,78,81,86];
    arp.forEach((n,i)=>{ voice(n,t+4.7+i*0.36,1.4,{gain:0.05,a:0.01,r:2.5,det:[-d,d],type:'sine'}); voice(n+12,t+4.7+i*0.36,0.6,{gain:0.012,a:0.01,r:1.5,type:'sine'}); });
  } else if (kind==='boak' || kind==='collapse' || kind==='dry' || kind==='whitey'){
    AU.lp.frequency.setTargetAtTime(kind==='boak'?260:180,t,kind==='boak'?0.8:2);
    [38,44,50,53,56].forEach(n=>voice(n,t,4,{gain:0.06,a:0.1,r:2,det:[-30,30],wob:60,rate:0.6,drop:kind==='boak'?0.25:0.5,type:'sawtooth'}));
    if (kind==='boak') burst(t+0.2,300,0.7,1.4,0.35,AU.master);
  } else if (kind==='fear' || kind==='coneshame'){
    AU.lp.frequency.setTargetAtTime(260,t,2);
    voice(26,t,16,{gain:0.12,a:2,r:4,det:[-25,25],wob:70,rate:0.45,type:'sine'});
    voice(39,t+2,14,{gain:0.04,a:3,r:4,det:[-40,40],wob:50,rate:0.3,type:'triangle'});
    for (let i=0;i<14;i++){ thump(t+i*0.9,0.35); thump(t+i*0.9+0.24,0.22); }
  } else {
    AU.lp.frequency.setTargetAtTime(650,t,2);
    [26,38,50,57,62,65].forEach((n,j)=>voice(n,t,10,{gain:j===0?0.07:0.04,a:1.5,r:4,det:[-7,7],wob:10,rate:0.15,type:j===0?'sine':'triangle'}));
    AU.master.gain.setTargetAtTime(AU.enabled?0.4:0,t+6,3);
  }
}
function thump(t,gain){ const C=AU.ctx, o=C.createOscillator(); o.type='sine'; o.frequency.setValueAtTime(70,t); o.frequency.exponentialRampToValueAtTime(38,t+0.18); const g=C.createGain(); g.gain.setValueAtTime(gain,t); g.gain.exponentialRampToValueAtTime(0.0001,t+0.22); o.connect(g); g.connect(AU.master); o.start(t); o.stop(t+0.25); }


/* The Next Sunday: the hangover theme, fully resolved, played once per visit to the coda. */
let codaPlayed = false;
function audioCoda(){
  if (!AU.ctx || codaPlayed) return; codaPlayed = true;
  AU.master.gain.cancelScheduledValues(AU.ctx.currentTime); AU.master.gain.setTargetAtTime(AU.enabled?0.85:0, AU.ctx.currentTime, 0.5);
  audioEnding('gran','best');
}

/* Out by the bins: the resolved theme again, quieter. */
function audioWhole(){
  if (!AU.ctx) return;
  AU.master.gain.cancelScheduledValues(AU.ctx.currentTime); AU.master.gain.setTargetAtTime(AU.enabled?0.55:0, AU.ctx.currentTime, 1.5);
  audioEnding('gran','best');
}

/* Pause all sound when the game isn't on screen (another tab, another app, the phone locked) and pick up again on return. */
function audioPauseForHidden(){
  if (!AU.ctx) return;
  if (document.hidden){ if (AU.ctx.state==='running') AU.ctx.suspend(); }
  else if (AU.enabled && AU.ctx.state!=='running') AU.ctx.resume();
}
document.addEventListener('visibilitychange', audioPauseForHidden);
addEventListener('pagehide', ()=>{ if (AU.ctx && AU.ctx.state==='running') AU.ctx.suspend(); });
addEventListener('pageshow', audioPauseForHidden);
