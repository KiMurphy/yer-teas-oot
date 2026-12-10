/* Gran's at Two: art.js
   The drawn backdrops for each location and how colour follows your meters. */
/* ================= ART ================= */
const P = {ink:'#1c1814', stone:'#b8452c', stoneD:'#8c3020', stoneL:'#cc6447', slate:'#3e4a52', slateL:'#66747b', slateLL:'#8a969b',
  win:'#262b33', lit:'#e8c160', green:'#3f7a3a', greenD:'#26512a', grass:'#6a9a3e', path:'#cdb88c', road:'#363b40', pave:'#8b8f8c',
  brown:'#5e3a22', orange:'#d8742a', mustard:'#d6a33a', cream:'#ecdcb8', cone:'#f26419', white:'#f4f1ea', teal:'#2f7f86', blue:'#2d5f9a', rose:'#c2404f', roseD:'#8e2638', leaf:'#4f7a3c', purple:'#5b4a7a',
  navy:'#1f3f6e', moq:'#3a3e78', wood:'#4a2c1a', woodD:'#2a1810', brass:'#c9a23f', skin:'#e2b89a', skin2:'#a8734f', hair:'#2b211b', render:'#d9cdb0'};
/* Movement effects can be switched off by the player, and are off for anyone whose device asks to reduce motion. */
const FX = {on:true};
try { if (localStorage.getItem('grans-fx')==='off') FX.on=false; } catch(e){}
const art = {cv:null, ctx:null, off:null, prev:null, fade:0, key:null, sig:'', W:0, H:0, G:0, dpr:1, rain:0, sway:0, tilt:0, drops:[], outdoor:false, meta:{}};
const ART_KEY = {duke:'duke', bus:'bus', flat:'flat', street:'street', centre:'sauchiehall', walk:'cathcart', park:'park', gran:'gran', subway:'subway', greggs:'greggs', shop:'shop', bar:'bar', central:'central', train:'train', bowls:'bowls', close:'close', doze:'bus', kgout:'kgout', kghall:'kghall', kgdali:'kgdali'};
const OUTDOOR = new Set(['duke','street','park','city','cathcart','sauchiehall','bowls','kgout']);

function rng(seed){ return ()=>{ seed|=0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
function hex(c){ if (c[0]!=='#') return c.match(/\d+/g).slice(0,3).map(Number); const n=parseInt(c.slice(1),16); return [n>>16&255,n>>8&255,n&255]; }
function mix(a,b,f){ const A=hex(a),B=hex(b); return 'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*f)).join(',')+')'; }
function shade(c,f=0.25){ return mix(c,'#000000',f); }
let LW=3;
function rect(g,x,y,w,h,fill,lw=LW){ g.fillStyle=fill; g.fillRect(x,y,w,h); if(lw){ g.lineWidth=lw; g.strokeStyle=P.ink; g.strokeRect(x,y,w,h);} }
function rrect(g,x,y,w,h,r,fill,lw=LW){ g.beginPath(); g.roundRect ? g.roundRect(x,y,w,h,r) : g.rect(x,y,w,h); g.fillStyle=fill; g.fill(); if(lw){g.lineWidth=lw;g.strokeStyle=P.ink;g.stroke();} }
function poly(g,pts,fill,lw=LW){ g.beginPath(); pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y)); g.closePath(); g.fillStyle=fill; g.fill(); if(lw){g.lineWidth=lw;g.strokeStyle=P.ink;g.stroke();} }
function circ(g,x,y,r,fill,lw=LW){ g.beginPath(); g.arc(x,y,r,0,Math.PI*2); g.fillStyle=fill; g.fill(); if(lw){g.lineWidth=lw;g.strokeStyle=P.ink;g.stroke();} }
function ell(g,x,y,rx,ry,fill,lw=LW){ g.beginPath(); g.ellipse(x,y,Math.max(1,rx),Math.max(1,ry),0,0,Math.PI*2); g.fillStyle=fill; g.fill(); if(lw){g.lineWidth=lw;g.strokeStyle=P.ink;g.stroke();} }
function line(g,x1,y1,x2,y2,col=P.ink,lw=LW){ g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.strokeStyle=col; g.lineWidth=lw; g.stroke(); }

function skyCols(warm){
  if (warm) return ['#8fb6cf','#f0d29a'];
  if ((sunny() || sunSoon()) && s.screen!=='title') return ['#3f96dc','#b9e2f6'];
  const f = Math.max(0, Math.min(1, (s.t-START_T)/(GIVE_UP-START_T)));
  return [mix('#8f9ca4','#a3a99f',f), mix('#bfc5c2','#d9d0b5',f)];
}
function sky(g,W,H,horizon,warm){
  const [top,low]=skyCols(warm);
  rect(g,0,0,W,horizon+2,top,0);
  rect(g,0,horizon*0.55,W,horizon*0.45+2,low,0);
  const r=rng(7);
  if ((sunny() || sunSoon()) && !warm && s.screen!=='title'){
    const sx=W*0.8, sy=horizon*0.28, sr=Math.max(14,horizon*0.09);
    const gl=g.createRadialGradient(sx,sy,sr*0.5,sx,sy,sr*4); gl.addColorStop(0,'rgba(255,244,190,0.85)'); gl.addColorStop(1,'rgba(255,244,190,0)'); g.fillStyle=gl; g.fillRect(0,0,W,horizon);
    circ(g,sx,sy,sr,'#ffe066',LW*0.6);
    for (let i=0;i<2;i++){ const w=W*(0.18+r()*0.15), x=r()*W*0.6, y=horizon*(0.12+r()*0.3); ell(g,x,y,w/2,Math.max(6,w*0.06),'rgba(255,255,255,0.85)',LW*0.4); }
    return; }
  for (let i=0;i<6;i++){
    const w=W*(0.22+r()*0.35), x=r()*W*1.1-W*0.1, y=horizon*(0.08+r()*0.5);
    ell(g,x,y,w/2,Math.max(8,w*0.07), i%2? mix(top,'#ffffff',0.25) : mix(top,'#5a6870',0.25), LW*0.6);
  }
}
/* a standing figure; feet at y, total height h */
/* Glasgow's crowds: roughly four in five white, the rest a mix of Black, South Asian and East Asian folk.
   Chosen from what the figure is wearing (and an id for figures that change size), so each person keeps
   the same look from frame to frame. */
const SKINS = {white:['#f0cdb4','#e2b89a','#ecc2a6','#f3d7c4'], black:['#7a4e33','#5c3a26','#8b5a3c'], brown:['#b9825a','#a8734f','#c08a62'], eastasian:['#efcfa6','#e8c39a']};
function look(key){
  let h=2166136261; for (let i=0;i<key.length;i++){ h^=key.charCodeAt(i); h=Math.imul(h,16777619); } h>>>=0;
  const r=(h%1000)/1000, group = r<0.8 ? 'white' : r<0.87 ? 'brown' : r<0.94 ? 'black' : 'eastasian', set=SKINS[group];
  return {group, skin:set[(h>>>10)%set.length], h};
}
const LIGHT_HAIR = new Set(['#c9a050','#b5532e','#8a6a3a','#c58a3a']);
const RAINBOW=['#e40303','#ff8c00','#ffed00','#008026','#004dff','#750787'];
function person(g,x,feet,h,o={}){
  let skin=o.skin, hair=o.hair||P.hair; const body=o.body||P.slateL;
  const key=String(o.id!==undefined ? o.id : body+'|'+hair+'|'+Math.round(h)), lk=look(key);
  if (!skin){ skin=lk.skin; if (lk.group!=='white' && LIGHT_HAIR.has(hair)) hair='#1b1512'; }
  /* On a taps-aff day absolutely everyone strips off, except the memorial walk and the Hare Krishnas. */
  const bare = sunny() && !o.dressed && !o.legs && (s.screen==='game' || s.screen==='ending');
  const woman = o.woman!==undefined ? o.woman : ((lk.h>>>7)&1)===1, burns = SKINS.white.includes(skin) || skin===P.skin;
  if (o.legs){ /* trousers, belt and an open jacket, for someone who needs to look like a person and not a sack */
    const hip=feet-h*0.34;
    poly(g,[[x-h*0.115,hip],[x-h*0.005,hip],[x-h*0.02,feet-h*0.02],[x-h*0.11,feet-h*0.02]],o.legs,LW*0.7);
    poly(g,[[x+h*0.115,hip],[x+h*0.005,hip],[x+h*0.02,feet-h*0.02],[x+h*0.11,feet-h*0.02]],o.legs,LW*0.7);
    ell(g,x-h*0.075,feet-h*0.015,h*0.06,h*0.022,'#1e1a17',LW*0.5); ell(g,x+h*0.075,feet-h*0.015,h*0.06,h*0.022,'#1e1a17',LW*0.5);
    poly(g,[[x-h*0.13,hip+h*0.03],[x-h*0.11,feet-h*0.66],[x+h*0.11,feet-h*0.66],[x+h*0.13,hip+h*0.03]],body,LW*0.8);
    poly(g,[[x-h*0.04,feet-h*0.66],[x+h*0.04,feet-h*0.66],[x+h*0.05,hip+h*0.02],[x-h*0.05,hip+h*0.02]],'#e9e4d8',LW*0.5);
    rect(g,x-h*0.05,hip-h*0.005,h*0.1,h*0.025,'#2a1d14',LW*0.3); rect(g,x-h*0.013,hip-h*0.005,h*0.026,h*0.025,P.brass,LW*0.3); }
  else {
    /* Below the waist: two legs with a gap between them, or a skirt or dress to the knee with legs underneath.
       About half the women wear a skirt or dress; the hen party and the bride always do. */
    const skirt = !o.trousers && (o.dress || (woman && ((lk.h>>>9)&1)===1)), top = bare ? skin : body;
    const sw = o.stride!==undefined ? Math.sin(o.stride)*0.38 : 0;   // legs scissor as they walk
    if (skirt){
      for (const d of [-1,1]){ g.save(); g.translate(x+d*h*0.055,feet-h*0.17); g.rotate(d*sw*0.7); rect(g,-h*0.02,0,h*0.04,h*0.17,o.tights||skin,LW*0.5); g.restore(); }
      poly(g,[[x-h*0.15,feet-h*0.15],[x-h*0.11,feet-h*0.42],[x+h*0.11,feet-h*0.42],[x+h*0.15,feet-h*0.15]],body,LW*0.8);
    } else {
      if (sw) for (const d of [-1,1]){ g.save(); g.translate(x+d*h*0.062,feet-h*0.38); g.rotate(d*sw); poly(g,[[-h*0.06,0],[h*0.06,0],[h*0.055,h*0.38],[-h*0.055,h*0.38]],body,LW*0.7); g.restore(); }
      else for (const d of [-1,1]) poly(g,[[x+d*h*0.13,feet],[x+d*h*0.122,feet-h*0.38],[x+d*h*0.008,feet-h*0.38],[x+d*h*0.018,feet]],o.shorts?skin:body,LW*0.7);
      /* shorts: bare legs from mid-thigh down */
      if (o.shorts) for (const d of [-1,1]) poly(g,[[x+d*h*0.126,feet-h*0.24],[x+d*h*0.122,feet-h*0.38],[x+d*h*0.006,feet-h*0.38],[x+d*h*0.012,feet-h*0.24]],o.shorts,LW*0.7);
    }
    poly(g,[[x-h*0.124,feet-h*0.36],[x-h*0.11,feet-h*0.66],[x+h*0.11,feet-h*0.66],[x+h*0.124,feet-h*0.36]],top,LW*0.8);
    /* a rainbow vest: six stripes across the chest, bare shoulders (off on a taps-aff day, like everyone's top) */
    if (o.vest && !bare){ const sh=h*0.3/6; RAINBOW.forEach((col,k)=>rect(g,x-h*0.117+k*h*0.0022,feet-h*0.66+k*sh,h*0.234-k*h*0.0044,sh+0.5,col,0));
      poly(g,[[x-h*0.124,feet-h*0.36],[x-h*0.11,feet-h*0.66],[x+h*0.11,feet-h*0.66],[x+h*0.124,feet-h*0.36]],'rgba(0,0,0,0)',LW*0.8); }
    if (bare) rect(g,x-h*0.124,feet-h*0.4,h*0.248,h*0.05,o.shorts||body,LW*0.5);
    if (bare && woman) rect(g,x-h*0.112,feet-h*0.6,h*0.224,h*0.07,mix(body,'#ffffff',0.2),LW*0.5);
  }
  const sleeve = (bare || o.vest) ? skin : shade(body,0.12);
  poly(g,[[x-h*0.11,feet-h*0.66],[x-h*0.17,feet-h*0.6],[x-h*0.15,feet-h*0.36],[x-h*0.1,feet-h*0.4]],sleeve,LW*0.6);
  poly(g,[[x+h*0.11,feet-h*0.66],[x+h*0.17,feet-h*0.6],[x+h*0.15,feet-h*0.36],[x+h*0.1,feet-h*0.4]],sleeve,LW*0.6);
  if (bare && burns){ g.fillStyle='rgba(235,85,70,0.3)'; g.beginPath(); g.ellipse(x-h*0.12,feet-h*0.64,h*0.06,h*0.025,0,0,Math.PI*2); g.ellipse(x+h*0.12,feet-h*0.64,h*0.06,h*0.025,0,0,Math.PI*2); g.fill(); }
  rect(g,x-h*0.035,feet-h*0.72,h*0.07,h*0.07,skin,LW*0.5);
  circ(g,x,feet-h*0.82,h*0.11,skin,LW*0.8);
  g.beginPath(); g.arc(x,feet-h*0.83,h*0.115,Math.PI*1.05,Math.PI*1.95); g.lineTo(x+h*0.11,feet-h*0.8); g.lineTo(x-h*0.11,feet-h*0.8); g.closePath();
  g.fillStyle=hair; g.fill(); g.lineWidth=LW*0.6; g.strokeStyle=P.ink; g.stroke();
  if (o.apron) rect(g,x-h*0.08,feet-h*0.6,h*0.16,h*0.4,o.apron,LW*0.5);
}
/* Someone in a wheelchair, side on, facing `dir` (1 right, -1 left). `h` is their standing height, so they sit
   at the right size for where they are. `roll` is how far they've come, which turns the spokes. Wheels roll, so no hop. */
function wheelchair(g,x,feet,h,o={},dir=1,roll=0){
  const lk=look(String(o.id!==undefined?o.id:'chair'+Math.round(x))), skin=o.skin||lk.skin, body=o.body||P.slateL, d=dir;
  let hair=o.hair||P.hair; if (lk.group!=='white' && LIGHT_HAIR.has(hair)) hair='#1b1512';
  const bare = sunny() && !o.dressed && (s.screen==='game' || s.screen==='ending');
  const trousers=o.trousers||'#3e4a52', seat=feet-h*0.3, hipX=x-d*h*0.05, kneeX=x+d*h*0.17, R=h*0.2, wx=x-d*h*0.04, wy=feet-R;
  line(g,x-d*h*0.14,seat,x-d*h*0.15,feet-h*0.62,'#2b2f33',Math.max(2,h*0.025));                     // backrest
  line(g,x-d*h*0.15,feet-h*0.62,x-d*h*0.22,feet-h*0.6,'#2b2f33',Math.max(2,h*0.025));                 // push handle
  poly(g,[[hipX-d*h*0.07,seat],[hipX-d*h*0.06,feet-h*0.62],[hipX+d*h*0.11,feet-h*0.62],[hipX+d*h*0.12,seat]],bare?skin:body,LW*0.8);   // body
  poly(g,[[hipX-d*h*0.06,seat+h*0.05],[hipX-d*h*0.06,seat-h*0.06],[kneeX+d*h*0.03,seat-h*0.06],[kneeX+d*h*0.03,seat+h*0.05]],trousers,LW*0.7); // thighs
  poly(g,[[kneeX-d*h*0.03,seat],[kneeX+d*h*0.04,seat],[kneeX+d*h*0.06,feet-h*0.06],[kneeX-d*h*0.01,feet-h*0.06]],trousers,LW*0.7);         // shins
  ell(g,kneeX+d*h*0.06,feet-h*0.05,h*0.06,h*0.022,'#1e1a17',LW*0.5);                                  // foot on the footrest
  line(g,kneeX-d*h*0.02,feet-h*0.03,kneeX+d*h*0.1,feet-h*0.03,'#2b2f33',Math.max(2,h*0.02));
  rect(g,hipX+d*h*0.02-h*0.035,feet-h*0.69,h*0.07,h*0.07,skin,LW*0.5);
  circ(g,hipX+d*h*0.02,feet-h*0.78,h*0.11,skin,LW*0.8);
  g.beginPath(); g.arc(hipX+d*h*0.02,feet-h*0.79,h*0.115,Math.PI*1.05,Math.PI*1.95); g.lineTo(hipX+d*h*0.02+h*0.11,feet-h*0.76); g.lineTo(hipX+d*h*0.02-h*0.11,feet-h*0.76); g.closePath();
  g.fillStyle=hair; g.fill(); g.lineWidth=LW*0.6; g.strokeStyle=P.ink; g.stroke();
  line(g,hipX+d*h*0.02,feet-h*0.58,wx+d*R*0.5,wy-R*0.75,bare?skin:shade(body,0.12),Math.max(3,h*0.05));   // arm down to the rim
  /* the near wheel: tyre, hand rim and spokes, so you can see them through it */
  g.beginPath(); g.arc(wx,wy,R,0,Math.PI*2); g.lineWidth=Math.max(3,h*0.035); g.strokeStyle='#1e1e22'; g.stroke();
  g.beginPath(); g.arc(wx,wy,R*0.86,0,Math.PI*2); g.lineWidth=Math.max(1,h*0.01); g.strokeStyle='#9aa3aa'; g.stroke();
  const turn=roll/R*d;
  for (let k=0;k<6;k++){ const a=turn+k*Math.PI/3; line(g,wx,wy,wx+Math.cos(a)*R*0.86,wy+Math.sin(a)*R*0.86,'#9aa3aa',Math.max(1,h*0.008)); }
  circ(g,wx,wy,h*0.02,'#2b2f33',0);
  line(g,kneeX,seat+h*0.03,kneeX+d*h*0.03,feet-h*0.05,'#2b2f33',Math.max(2,h*0.018));                 // front fork
  circ(g,kneeX+d*h*0.03,feet-h*0.035,h*0.035,'#1e1e22',LW*0.4);                                       // castor
}
/* a figure seen from behind: head and shoulders */
function backHead(g,x,y,r,hair,coat){
  ell(g,x,y+r*1.9,r*2.1,r*1.2,sunny() && s.screen!=='title' ? look('back'+Math.round(x)).skin : coat,LW*0.8);
  circ(g,x,y,r,hair,LW*0.8);
}
function tenement(g,x,base,w,h,col,r,signCol,name,nameCol){
  rect(g,x,base-h,w,h,col);
  for (const c of [0.18,0.72]){
    rect(g,x+w*c,base-h-h*0.09,w*0.11,h*0.09,shade(col,0.2),LW*0.8);
    for (let k=0;k<3;k++) rect(g,x+w*c+w*0.012+k*w*0.033,base-h-h*0.12,w*0.022,h*0.03,P.orange,LW*0.5);
  }
  rect(g,x-3,base-h,w+6,h*0.045,shade(col,0.3),LW*0.8);
  const top=base-h+h*0.07, fh=(h*0.93)/4.2, cols=Math.max(2,Math.round(w/46));
  for (let f=0;f<3;f++){
    rect(g,x,top+f*fh+fh*0.9,w,LW*0.9,shade(col,0.3),0);
    for (let c=0;c<cols;c++){
      const ww=w/cols*0.42, wh=fh*0.62, wx=x+(c+0.5)*w/cols-ww/2, wy=top+f*fh+fh*0.16;
      rect(g,wx,wy,ww,wh, r()<0.12?P.lit:P.win, LW*0.8);
      line(g,wx,wy+wh*0.5,wx+ww,wy+wh*0.5,shade(col,0.1),LW*0.6);
    }
  }
  const gy=top+3*fh;
  rect(g,x+w*0.04,gy+fh*0.06,w*0.92,fh*0.24,signCol,LW*0.8);
  if (name){ const fs=Math.min(fh*0.19,(w*0.84)/(name.length*0.62)); g.font=`800 ${fs}px "Arial Narrow", Impact, sans-serif`; g.textAlign='center'; g.textBaseline='middle';
    g.fillStyle=nameCol||'#ffffff'; g.fillText(name,x+w/2,gy+fh*0.185); g.textAlign='start'; }
  rect(g,x+w*0.04,gy+fh*0.3,w*0.92,base-(gy+fh*0.3),P.win,LW*0.8);
  rect(g,x+w*0.42,gy+fh*0.38,w*0.16,base-(gy+fh*0.38),shade(signCol,0.4),LW*0.8);
}
/* What's in each named shop's window on Dumbarton Road. */
function shopWindow(g,x,base,w,h,name){
  const top=base-h+h*0.07, fh=(h*0.93)/4.2, gy=top+3*fh, y1=gy+fh*0.38, y2=base-fh*0.06, ph=y2-y1;
  const L=[x+w*0.07,x+w*0.39], R=[x+w*0.61,x+w*0.93];
  const pane=(p,fill)=>rect(g,p[0],y1,p[1]-p[0],ph,fill,LW*0.5);
  const txt=(s,cx,cy,size,col)=>{ g.font=`800 ${size}px "Arial Narrow", Impact, sans-serif`; g.textAlign='center'; g.textBaseline='middle'; g.fillStyle=col; g.fillText(s,cx,cy); g.textAlign='start'; };
  if (name==='GREGGS'){
    for (const p of [L,R]) pane(p,'#f3e2b4');
    for (let r2=0;r2<3;r2++){ const sy=y1+ph*(0.3+r2*0.28); line(g,L[0],sy,L[1],sy,'#b8a07a',1.5);
      for (let k=0;k<4;k++) rrect(g,L[0]+(L[1]-L[0])*(0.08+k*0.23),sy-ph*0.1,(L[1]-L[0])*0.17,ph*0.09,3,'#d9a447',LW*0.3); }
    for (let k=0;k<3;k++){ const hx=R[0]+(R[1]-R[0])*(0.2+k*0.3); circ(g,hx,y1+ph*0.42,ph*0.11,P.skin,LW*0.4); rect(g,hx-ph*0.12,y1+ph*0.55,ph*0.24,ph*0.45,['#2d5f9a','#7a3e5a','#3e4a52'][k],LW*0.4); }
  } else if (name==='BROKE LADS'){
    for (const p of [L,R]) pane(p,P.win);
    const pw=(L[1]-L[0]), sz=Math.max(6,Math.min(pw*0.14,ph*0.18));
    rect(g,L[0]+pw*0.06,y1+ph*0.08,pw*0.88,ph*0.62,'#f4c20d',LW*0.5); txt('FREE £5',L[0]+pw/2,y1+ph*0.28,sz,'#c0282a'); txt('BET*',L[0]+pw/2,y1+ph*0.5,sz,'#c0282a');
    rect(g,R[0]+pw*0.06,y1+ph*0.08,pw*0.88,ph*0.62,'#e0287a',LW*0.5); txt('ACCA OF',R[0]+pw/2,y1+ph*0.28,sz*0.9,'#ffffff'); txt('THE DAY',R[0]+pw/2,y1+ph*0.5,sz*0.9,'#ffffff');
    txt('*T&Cs apply. All of them.',x+w/2,y1+ph*0.86,Math.max(5,sz*0.45),'#e8e2d4');
  } else if (name==="ANWAR'S NEWSAGENT"){
    for (const p of [L,R]) pane(p,'#efe6c8');
    for (let k=0;k<4;k++){ const jx=L[0]+(L[1]-L[0])*(0.15+k*0.23), jy=y1+ph*0.62; rect(g,jx-ph*0.08,jy-ph*0.22,ph*0.16,ph*0.3,'rgba(230,240,245,0.8)',LW*0.4); rect(g,jx-ph*0.09,jy-ph*0.26,ph*0.18,ph*0.05,['#c0282a','#2d5f9a','#f4c20d','#3f7a3a'][k],0);
      for (let q=0;q<3;q++) circ(g,jx-ph*0.04+q*ph*0.04,jy-ph*0.02,ph*0.025,['#e0287a','#f4c20d','#16b3c9'][q],0); }
    for (let k=0;k<3;k++) rect(g,R[0]+(R[1]-R[0])*0.12,y1+ph*(0.18+k*0.24),(R[1]-R[0])*0.76,ph*0.16,'#f4f1ea',LW*0.4);
    const rx=x+w*0.66, rw=w*0.2; rect(g,rx,base-ph*0.42,rw,ph*0.42,'#5c6166',LW*0.5); for (let k=0;k<3;k++) rect(g,rx+rw*0.08,base-ph*(0.38-k*0.11),rw*0.84,ph*0.07,'#f4f1ea',LW*0.3);
  } else if (name==='CHARITY SHOP'){
    for (const p of [L,R]) pane(p,'#e6dfd2');
    const cx=(L[0]+L[1])/2; poly(g,[[cx-ph*0.06,y1+ph*0.3],[cx+ph*0.06,y1+ph*0.3],[cx+ph*0.22,y2],[cx-ph*0.22,y2]],'#ffffff',LW*0.5);
    circ(g,cx,y1+ph*0.2,ph*0.08,'#ece4da',LW*0.4); poly(g,[[cx-ph*0.06,y1+ph*0.14],[cx+ph*0.06,y1+ph*0.14],[cx+ph*0.14,y1+ph*0.6],[cx-ph*0.14,y1+ph*0.6]],'rgba(255,255,255,0.55)',0);
    line(g,R[0]+(R[1]-R[0])*0.1,y1+ph*0.22,R[1]-(R[1]-R[0])*0.1,y1+ph*0.22,'#7a6a5a',2);
    for (let k=0;k<4;k++) rect(g,R[0]+(R[1]-R[0])*(0.14+k*0.19),y1+ph*0.22,(R[1]-R[0])*0.15,ph*0.5,['#c2404f','#2d5f9a','#d6a33a','#3f7a3a'][k],LW*0.3);
  } else if (name==='BARBER'){
    for (const p of [L,R]) pane(p,P.win);
    const px=x+w*0.5+w*0.1, pt=y1-ph*0.1, plh=ph*0.7, pw2=Math.max(5,w*0.035);
    rect(g,px-pw2/2,pt,pw2,plh,'#ffffff',LW*0.5); g.save(); g.beginPath(); g.rect(px-pw2/2,pt,pw2,plh); g.clip();
    for (let k=-2;k<10;k++){ line(g,px-pw2,pt+k*plh/8,px+pw2,pt+k*plh/8+plh/10,k%2?'#c0282a':'#2d5f9a',Math.max(2,pw2*0.5)); } g.restore();
    circ(g,(L[0]+L[1])/2,y1+ph*0.45,ph*0.12,'#9aa7ae',0); rect(g,(L[0]+L[1])/2-ph*0.14,y1+ph*0.55,ph*0.28,ph*0.3,'#5c2a2a',0);
  }
}
function crane(g,x,base,h,col){
  const tw=h*0.07;
  rect(g,x-tw/2,base-h,tw,h,col,LW*0.8);
  const jy=base-h-h*0.05, jl=h*0.62, jr=h*0.3, jh=h*0.07;
  rect(g,x-jl,jy,jl+jr,jh,col,LW*0.8);
  g.beginPath(); for(let i=0;i<12;i++){ const xx=x-jl+i*(jl+jr)/12; g.moveTo(xx,jy+jh); g.lineTo(xx+(jl+jr)/24,jy); g.lineTo(xx+(jl+jr)/12,jy+jh); }
  g.lineWidth=LW*0.5; g.strokeStyle=P.ink; g.stroke();
  rect(g,x-tw,jy-h*0.06,tw*2,h*0.06,col,LW*0.8);
  rect(g,x+jr*0.6,jy+jh,h*0.06,h*0.08,shade(col,0.2),LW*0.6);
}
function spire(g,x,base,h,col){
  const w=h*0.13;
  rect(g,x-w/2,base-h*0.62,w,h*0.62,col,LW*0.8);
  poly(g,[[x-w/2-2,base-h*0.62],[x,base-h],[x+w/2+2,base-h*0.62]],col,LW*0.8);
}
function cone(g,x,y,h){
  const w=h*0.62;
  rect(g,x-w*0.62,y-h*0.08,w*1.24,h*0.08,'#2a2a2a',LW*0.8);
  poly(g,[[x-w/2,y-h*0.08],[x-w*0.1,y-h],[x+w*0.1,y-h],[x+w/2,y-h*0.08]],P.cone,LW);
  poly(g,[[x-w*0.36,y-h*0.38],[x-w*0.25,y-h*0.6],[x+w*0.25,y-h*0.6],[x+w*0.36,y-h*0.38]],P.white,LW*0.6);
}
/* a greyhound standing on the ground line; leash runs from (hx,hy) */
function greyhound(g,bx,ground,u,hx,hy,wag=0){
  const col='#9b9aa0', by=ground-u*0.24, legW=Math.max(2.5,u*0.035);
  for (const [o,lean] of [[-0.16,-0.03],[-0.1,0.02],[0.1,-0.02],[0.16,0.03]]){
    g.beginPath(); g.moveTo(bx+u*o,by); g.lineTo(bx+u*(o+lean),ground); g.lineWidth=legW+LW*1.2; g.strokeStyle=P.ink; g.stroke();
    g.lineWidth=legW; g.strokeStyle=col; g.stroke();
  }
  g.beginPath(); g.moveTo(bx-u*0.2,by-u*0.02); g.quadraticCurveTo(bx-u*0.34,by+u*0.02-wag*u*0.05,bx-u*(0.3+wag*0.06),by+u*(0.12-wag*0.1)); g.lineWidth=LW*0.9; g.strokeStyle=P.ink; g.stroke();
  g.beginPath();
  g.moveTo(bx-u*0.21,by-u*0.03); g.quadraticCurveTo(bx-u*0.05,by-u*0.1,bx+u*0.16,by-u*0.06);
  g.lineTo(bx+u*0.24,by-u*0.16); g.lineTo(bx+u*0.29,by-u*0.13); g.lineTo(bx+u*0.2,by-u*0.02);
  g.quadraticCurveTo(bx+u*0.05,by+u*0.08,bx-u*0.06,by+u*0.02); g.quadraticCurveTo(bx-u*0.16,by+u*0.04,bx-u*0.21,by-u*0.03); g.closePath();
  g.fillStyle=col; g.fill(); g.lineWidth=LW*0.8; g.strokeStyle=P.ink; g.stroke();
  poly(g,[[bx+u*0.23,by-u*0.18],[bx+u*0.34,by-u*0.15],[bx+u*0.25,by-u*0.12]],col,LW*0.7);
  poly(g,[[bx+u*0.23,by-u*0.18],[bx+u*0.2,by-u*0.22],[bx+u*0.26,by-u*0.18]],shade(col,0.2),LW*0.5);
  line(g,hx,hy,bx+u*0.21,by-u*0.13,P.ink,LW*0.7);
}
/* A glass bus shelter with its flag on a pole beside it; `sy` is where it stands. */
function busShelter(g,sx,sw,sy,sh,G){
  rect(g,sx,sy-sh,sw,sh,'rgba(200,220,230,0.35)',LW*0.6); rect(g,sx-3,sy-sh-G*0.012,sw+6,G*0.012,P.slate,LW*0.5);
  line(g,sx-G*0.03,sy,sx-G*0.03,sy-sh*1.15,P.slate,3); circ(g,sx-G*0.03,sy-sh*1.15,G*0.018,'#c0282a',LW*0.5);
}
function lamppost(g,x,foot,h){
  rect(g,x-3,foot-h,6,h,P.slate,LW*0.6); rect(g,x-14,foot-h-6,28,10,P.slate,LW*0.6); rect(g,x-8,foot-h+4,16,6,P.lit,LW*0.4);
}
function tile70(T){
  const c=document.createElement('canvas'); c.width=c.height=Math.ceil(T); const g=c.getContext('2d'); const R=T/2;
  g.fillStyle=P.cream; g.fillRect(0,0,T,T);
  const ring=(x,y,rs,cols)=>rs.forEach((r,i)=>{ g.beginPath(); g.arc(x,y,r,0,Math.PI*2); g.fillStyle=cols[i]; g.fill(); });
  for (const [x,y] of [[0,0],[T,0],[0,T],[T,T]]) ring(x,y,[R*0.96,R*0.74,R*0.52,R*0.3],[P.brown,P.orange,P.mustard,P.cream]);
  ring(R,R,[R*0.42,R*0.28,R*0.14],[P.orange,P.cream,P.brown]);
  return c;
}
function tileRose(T){
  const c=document.createElement('canvas'); c.width=c.height=Math.ceil(T); const g=c.getContext('2d');
  g.fillStyle='#efe6d2'; g.fillRect(0,0,T,T);
  const rose=(x,y,r)=>{
    g.strokeStyle=P.leaf; g.lineWidth=Math.max(1.5,T/90); g.beginPath(); g.moveTo(x,y+r); g.lineTo(x,y+T*0.48); g.stroke();
    g.fillStyle=P.leaf; g.beginPath(); g.ellipse(x-r*0.7,y+r*2,r*0.55,r*0.22,-0.5,0,Math.PI*2); g.fill(); g.beginPath(); g.ellipse(x+r*0.7,y+r*2.4,r*0.55,r*0.22,0.5,0,Math.PI*2); g.fill();
    g.fillStyle=P.rose; g.beginPath(); g.arc(x,y,r,0,Math.PI*2); g.fill();
    g.strokeStyle=P.roseD; g.lineWidth=Math.max(1.2,T/110);
    for (let k=1;k<4;k++){ g.beginPath(); g.arc(x+(k%2?r*0.08:-r*0.08),y,r*(1-k*0.24),Math.PI*0.1*k,Math.PI*(1.5+0.1*k)); g.stroke(); }
    g.fillStyle=P.purple; for (let i=0;i<3;i++) for (let j=0;j<3;j++) g.fillRect(x+r*1.4+i*r*0.22,y-r*0.4+j*r*0.22,r*0.14,r*0.14);
  };
  rose(T*0.25,T*0.22,T*0.09); rose(T*0.75,T*0.72,T*0.09);
  return c;
}
function tileCarpet(T){
  const c=document.createElement('canvas'); c.width=c.height=Math.ceil(T); const g=c.getContext('2d');
  g.fillStyle='#5a1f24'; g.fillRect(0,0,T,T);
  g.fillStyle='#2f4a34'; g.beginPath(); g.moveTo(T/2,0); g.lineTo(T,T/2); g.lineTo(T/2,T); g.lineTo(0,T/2); g.closePath(); g.fill();
  g.fillStyle=P.mustard; g.beginPath(); g.arc(T/2,T/2,T*0.12,0,Math.PI*2); g.fill();
  return c;
}

/* Every scene is composed around G: the bottom of the gap in the page where the art shows through. */
/* A pavement in front of the buildings, then a two-lane road, then the near kerb (under the text panel).
   Vehicles drive in the lanes; the far lane heads left, the near lane heads right. */
function road(g,W,H,G,base){
  const kerb=base+G*0.045;
  rect(g,-4,base,W+8,kerb-base,P.pave,LW*0.6);
  rect(g,-4,kerb,W+8,H,P.road,LW*0.8);
  for (let x=0;x<W;x+=G*0.14) rect(g,x,(kerb+G)/2-1.5,G*0.07,3,'#d8d2c0',0);
  for (const o of [G*0.012,G*0.02]) line(g,0,G-o,W,G-o,P.mustard,LW*0.6);
  rect(g,-4,G,W+8,H,P.pave,LW*0.8);
  art.meta.road = {base, kerb, far:kerb+(G-kerb)*0.42, near:G-G*0.032, G};
}
/* Vehicles, side on, drawn from the front bumper back. dir +1 faces right. */
function vehicle(c,type,x,y,u,dir,col){
  if (type==='bike' || type==='deliv'){
    /* a cyclist, or a delivery rider with the big insulated box on their back */
    u*=0.68; const f=v=>x-dir*v, wr=u*0.32, back=f(u*1.5), front=f(u*0.25), hub=y-wr, lk=look('rider'+col);
    for (const wx of [back,front]){ c.beginPath(); c.arc(wx,hub,wr,0,Math.PI*2); c.lineWidth=Math.max(2,u*0.06); c.strokeStyle=P.ink; c.stroke(); }
    const seat=[f(u*1.05),y-u*0.95], bar=[f(u*0.4),y-u*1.05], crank=[f(u*0.85),hub];
    c.lineWidth=Math.max(2,u*0.07); c.strokeStyle=type==='deliv'?'#3e4a52':col; c.beginPath(); c.moveTo(back,hub); c.lineTo(crank[0],crank[1]); c.lineTo(bar[0],bar[1]); c.lineTo(front,hub); c.moveTo(crank[0],crank[1]); c.lineTo(seat[0],seat[1]); c.lineTo(bar[0],bar[1]); c.stroke();
    const jacket = type==='deliv' ? '#1fb5a8' : col, shoulder=[f(u*0.7),y-u*1.75];
    line(c,seat[0],seat[1]-u*0.05,shoulder[0],shoulder[1],jacket,Math.max(5,u*0.32));
    line(c,shoulder[0],shoulder[1],bar[0],bar[1]-u*0.05,jacket,Math.max(3,u*0.14));
    line(c,seat[0],seat[1],crank[0],crank[1]-u*0.05,'#2f3b4a',Math.max(3,u*0.16));
    circ(c,f(u*0.5),y-u*2.05,u*0.2,lk.skin,LW*0.5);
    g2arc(c,f(u*0.5),y-u*2.1,u*0.23,type==='deliv'?'#1c1814':'#f4c20d');
    if (type==='deliv'){ const bx=f(u*1.15), by=y-u*2.35, bs=u*0.75; rect(c,Math.min(bx,bx-dir*bs),by,bs,bs*0.95,'#1fb5a8',LW*0.7); line(c,Math.min(bx,bx-dir*bs),by+bs*0.3,Math.min(bx,bx-dir*bs)+bs,by+bs*0.3,'#178f85',2); }
    return u*1.9;
  }
  const L = type==='bus' ? u*5.4 : type==='cab' ? u*2.5 : u*2.3, fx = f => dir>0 ? x-L*f : x+L*f, wr=u*0.2;   /* f=0 is the front bumper, at x */
  const span=(a,b,y1,h,fill,lw)=>{ const l=Math.min(fx(a),fx(b)); rect(c,l,y1,Math.abs(fx(b)-fx(a)),h,fill,lw); };
  if (type==='bus'){
    span(0,1,y-u*2.35,u*2.2,'#1f5e3a',LW*0.8);                 // green lower deck
    span(0,1,y-u*2.35,u*1.0,'#e07b1f',0);                       // orange upper deck
    span(0,1,y-u*1.4,u*0.22,'#efe6c8',0);                       // cream band between decks
    span(0,1,y-u*2.35,u*2.2,'rgba(0,0,0,0)',LW*0.8);
    for (let k=0;k<6;k++){ span(0.06+k*0.15,0.18+k*0.15,y-u*2.2,u*0.55,'#2b3540',LW*0.4); if (k>0) span(0.06+k*0.15,0.18+k*0.15,y-u*1.1,u*0.5,'#2b3540',LW*0.4); }
    span(0.88,0.98,y-u*1.15,u*0.95,'#2b3540',LW*0.4);           // platform at the back
    span(0.01,0.05,y-u*1.1,u*0.55,'#cfe0ea',LW*0.4);            // windscreen
    span(0.02,0.14,y-u*2.32,u*0.14,'#111',0);                   // destination blind
    circ(c,fx(0.16),y-wr,wr,'#222',LW*0.6); circ(c,fx(0.8),y-wr,wr,'#222',LW*0.6);
  } else if (type==='cab'){
    span(0,1,y-u*0.62,u*0.45,'#141414',LW*0.8);
    const r1=fx(0.22), r2=fx(0.85); poly(c,[[r1,y-u*0.62],[r1+(r2-r1)*0.08,y-u*1.12],[r2,y-u*1.12],[r2,y-u*0.62]],'#141414',LW*0.8);
    span(0.3,0.52,y-u*1.02,u*0.34,'#9aa7ae',LW*0.4); span(0.56,0.8,y-u*1.02,u*0.34,'#9aa7ae',LW*0.4);
    span(0.42,0.6,y-u*1.24,u*0.12,'#f4c20d',LW*0.4);            // TAXI light, lit
    circ(c,fx(0.18),y-wr,wr,'#222',LW*0.6); circ(c,fx(0.8),y-wr,wr,'#222',LW*0.6);
  } else {
    span(0,1,y-u*0.6,u*0.4,col,LW*0.8);
    const r1=fx(0.25), r2=fx(0.75); poly(c,[[r1,y-u*0.6],[r1+(r2-r1)*0.18,y-u*0.95],[r2-(r2-r1)*0.1,y-u*0.95],[r2,y-u*0.6]],col,LW*0.8);
    span(0.33,0.49,y-u*0.9,u*0.27,'#9aa7ae',LW*0.4); span(0.52,0.68,y-u*0.9,u*0.27,'#9aa7ae',LW*0.4);
    circ(c,fx(0.2),y-wr,wr,'#222',LW*0.6); circ(c,fx(0.8),y-wr,wr,'#222',LW*0.6);
  }
  return L;
}
/* Traffic on Dumbarton Road (busy) and in Cathcart (quiet). Cosmetic only; it stops for the memorial walk:
   the far lane holds back from the pub, the near lane crawls behind the last mourner until they're all inside. */
const TRAFFIC = {street:{every:2600, mix:[['bus',0.12],['cab',0.14],['bike',0.04],['deliv',0.05],['car',0.65]]}, cathcart:{every:9000, mix:[['bus',0.1],['cab',0.1],['bike',0.06],['car',0.74]]}};
const CAR_COLS=['#b8332c','#2d5f9a','#d6a33a','#e8e4d8','#3f7a3a','#5c6166','#7a3e5a'];
function animTraffic(c,W,H,ts){
  const key=art.key, cfg=TRAFFIC[key], m=art.meta.road; if (!cfg || !m || s.screen!=='game') return;
  const G=m.G, uFor = lane => G*(lane? 0.095 : 0.08), yFor = lane => lane ? m.near : m.far;
  const pick = () => { let r=Math.random(); for (const [t,w] of cfg.mix){ if ((r-=w)<=0) return t; } return 'car'; };
  if (!FX.on || reduceMotion){
    (key==='street' ? [['bus',0,W*0.55],['cab',1,W*0.85]] : [['car',0,W*0.62]]).forEach(([t,l,x])=>vehicle(c,t,x,yFor(l),uFor(l),l?-1:1,CAR_COLS[0]));
    return;
  }
  let T=art.traffic;
  if (!T || T.key!==key || T.W!==W){
    T = art.traffic = {key, W, cars:[], last:ts, next:ts+400};
    for (let k=0;k<(key==='street'?3:1);k++){ const lane=k%2; T.cars.push({lane, type:k===0&&key==='street'?'bus':'car', x:W*(0.2+k*0.3), v:W*(0.1+Math.random()*0.05), cur:0, col:CAR_COLS[k%CAR_COLS.length]}); }
  }
  const dt=Math.min(100, ts-T.last); T.last=ts;
  const pr = key==='street' ? art.proc : null;
  if (ts>T.next){
    const lane = Math.random()<0.5 ? 0 : 1, u=uFor(lane);
    if (!(pr && lane===1)){
      let type=pick(); if (type==='bus' && T.cars.some(v=>v.type==='bus')) type='car';   /* one bus at a time */
      const v=W*(type==='bus'?0.08:(type==='bike'||type==='deliv')?0.09+Math.random()*0.02:0.11+Math.random()*0.05), L=(type==='bus'?5.4:2.4)*u;
      /* While the walk is on, new arrivals in the near lane join the back of the queue. */
      const x0 = lane ? W+L+10 : (pr && pr.active ? Math.min(-10, pr.tail - G*0.06) : -10);
      T.cars.push({lane, type, x: x0, v, cur:v, col:CAR_COLS[Math.floor(Math.random()*CAR_COLS.length)]});
    }
    T.next = ts + cfg.every*(0.6+Math.random()*0.9);
  }
  for (const lane of [0,1]){
    const dir = lane ? -1 : 1, u=uFor(lane);
    const cars = T.cars.filter(v=>v.lane===lane).sort((a,b)=> dir>0 ? b.x-a.x : a.x-b.x);
    let limit = dir>0 ? Infinity : -Infinity;
    cars.forEach(v=>{
      const L=(v.type==='bus'?5.4:v.type==='cab'?2.5:2.3)*u;
      /* Only vehicles that haven't reached the walk yet are held up by it; anything already past drives on. */
      if (pr && pr.active){
        /* The far lane shares the walk's direction and queues behind it; the near lane is held short of the pub. */
        if (lane===0 && v.x <= pr.tail+G*0.02) limit = Math.min(limit, pr.tail - G*0.06);
        if (lane===1 && v.x >= pr.door+G*0.1) limit = Math.max(limit, pr.door + G*0.14);   /* oncoming traffic waits beyond the pub */
      }
      /* Anything caught among the mourners when the walk arrives gets on out of the way, sharpish. */
      if (pr && pr.active && lane===1 && v.x < pr.door+G*0.1) v.v = Math.max(v.v, W*0.35);
      if (pr && pr.active && lane===0 && v.x > pr.tail){ v.v = Math.max(v.v, W*0.35); v.cur = Math.max(v.cur, W*0.15); }   /* anything ahead of the walk gets out of its road */
      const want = v.v;
      v.cur += (want - v.cur) * Math.min(1, dt/500);
      let nx = v.x + dir*v.cur*dt/1000;
      /* Buses heading right pull in at the stop: a few seconds, somebody gets off, whoever's waiting gets on. */
      const st=art.meta.street;
      if (pr && pr.active && v.dwell && v.x > pr.tail){ v.dwell=0; v.board=0; }   /* nothing waits at the stop with the walk coming up behind */
      if (key==='street' && st && lane===0 && v.type==='bus' && !v.served && !(pr && pr.active) && v.x>=st.stopX && v.x<st.stopX+G*0.3){
        v.served=true; if (Math.random()<0.75){ v.dwell=ts+4200; v.board=ts+1600; } }
      if (v.dwell && ts<v.dwell){ nx=v.x; v.cur=0;
        if (v.board && ts>v.board && art.street){ v.board=0;
          if (art.street.waiting){ art.street.waiting=false; art.street.next=ts+18000+Math.random()*10000; }
          if (Math.random()<0.8) art.street.walkers.push({x:v.x-L*0.85, dir:Math.random()<0.5?-1:1, v:W*0.022, col:['#7a3e5a','#3f7a3a','#e8e4d8'][Math.floor(Math.random()*3)], temp:true}); } }
      if (dir>0 && nx>limit) nx=Math.max(v.x,limit); if (dir<0 && nx<limit) nx=Math.min(v.x,limit);
      v.x = nx;
      /* bikes keep to the kerb and get overtaken, so they never hold anyone up */
      if (v.type!=='bike' && v.type!=='deliv') limit = dir>0 ? v.x - L - G*0.03 : v.x + L + G*0.03;
    });
  }
  T.cars = T.cars.filter(v => v.lane ? v.x > -G*0.6 : v.x < W+G*0.6);
  const isBike=v=>v.type==='bike'||v.type==='deliv';
  for (const lane of [0,1]) T.cars.filter(v=>v.lane===lane).sort((a,b)=>isBike(b)-isBike(a)).forEach(v=>vehicle(c,v.type,v.x,yFor(lane)-(isBike(v)?0:0),uFor(lane),lane?-1:1,v.col));
}
const DRAW = {
flat(g,W,H,G){
  const floorY=G-G*0.1;
  g.fillStyle=g.createPattern(tile70(Math.max(70,Math.min(W,H)*0.17)),'repeat'); g.fillRect(0,0,W,floorY);
  rect(g,-4,floorY,W+8,H-floorY+4,'#7a4a2a',0);
  const r=rng(3); g.fillStyle='#9a5d33'; for(let i=0;i<260;i++){ g.fillRect(r()*W,floorY+r()*(H-floorY),3,3); }
  rect(g,-4,floorY-G*0.03,W+8,G*0.03,P.cream);
  const ww=Math.min(W*0.44,380), wx=W*0.96-ww, wy=G*0.08, wh=G*0.5;
  rect(g,wx-10,wy-10,ww+20,wh+20,P.white);
  g.save(); g.beginPath(); g.rect(wx,wy,ww,wh); g.clip();
  const [top,low]=skyCols(s.screen==='coda'||s.screen==='credits'); rect(g,wx,wy,ww,wh,low,0); rect(g,wx,wy,ww,wh*0.4,top,0);
  tenement(g,wx-ww*0.1,wy+wh*1.25,ww*1.2,wh*1.0,P.stoneD,rng(11),P.teal);
  g.fillStyle='#e9e2cf'; g.strokeStyle=shade('#e9e2cf',0.3); g.lineWidth=1;
  for (let y=wy; y<wy+wh*0.7; y+=13){ g.fillRect(wx,y,ww,8); g.strokeRect(wx,y,ww,8); }
  g.restore();
  /* On a taps-aff morning the sun is blazing in through the blinds: the big light. */
  if ((sunny()||sunSoon()) && s.screen==='game'){ const gl=g.createLinearGradient(wx,wy,wx+ww,wy+wh); gl.addColorStop(0,'rgba(255,236,160,0.75)'); gl.addColorStop(1,'rgba(255,214,120,0.35)'); g.fillStyle=gl; g.fillRect(wx,wy,ww,wh);
    g.fillStyle='rgba(255,230,150,0.18)'; g.beginPath(); g.moveTo(wx,wy+wh); g.lineTo(wx+ww,wy+wh); g.lineTo(wx+ww*0.6,G*1.05); g.lineTo(wx-ww*0.6,G*1.05); g.closePath(); g.fill(); }
  g.lineWidth=LW; g.strokeStyle=P.ink; g.strokeRect(wx,wy,ww,wh);
  rect(g,wx-18,wy+wh+8,ww+36,G*0.03,P.white);
  art.meta.flat = {gx:wx+ww*0.72, gy:wy+wh-2, u:Math.min(G*0.055,wh*0.11), win:[wx,wy,ww,wh]};
  const cw=Math.min(W*0.46,400), cx=-cw*0.12;
  rect(g,cx,floorY-G*0.3,cw,G*0.2,P.mustard);
  rect(g,cx,floorY-G*0.12,cw,G*0.16,shade(P.mustard,0.12));
  rect(g,cx+cw-G*0.08,floorY-G*0.2,G*0.09,G*0.24,P.orange);
  const lx=cx+cw*0.42, ly=floorY-G*0.12;
  rect(g,lx+cw*0.03,ly-4,cw*0.24,5,P.slateL,LW*0.7);
  /* The laptop, open, with Gran's message up on the screen: a glow, a chat header, her bubble and a wee avatar. */
  { const sl=lx+cw*0.05, sr=lx+cw*0.25, st=ly-G*0.11, sb=ly-G*0.006;
    const glow=g.createRadialGradient((sl+sr)/2,(st+sb)/2,2,(sl+sr)/2,(st+sb)/2,cw*0.3); glow.addColorStop(0,'rgba(190,225,255,0.35)'); glow.addColorStop(1,'rgba(190,225,255,0)'); g.fillStyle=glow; g.fillRect(sl-cw*0.3,st-cw*0.3,cw*0.8,cw*0.6);
    rect(g,sl,st,sr-sl,sb-st,'#2b2f36',LW*0.8);
    const il=sl+cw*0.012, ir=sr-cw*0.012, it=st+G*0.008, ib=sb-G*0.004, iw=ir-il, ih=ib-it;
    rect(g,il,it,iw,ih,'#eef4fa',0);
    rect(g,il,it,iw,ih*0.2,'#3b6fb0',0);
    circ(g,il+iw*0.1,it+ih*0.1,ih*0.06,'#f4f1ea',0);
    rect(g,il+iw*0.2,it+ih*0.07,iw*0.35,ih*0.06,'#cfe0f2',0);
    circ(g,il+iw*0.1,it+ih*0.45,ih*0.09,'#e2b89a',LW*0.3);
    rrect(g,il+iw*0.2,it+ih*0.32,iw*0.72,ih*0.36,4,'#ffffff',LW*0.3);
    for (let k=0;k<3;k++) rect(g,il+iw*0.25,it+ih*(0.38+k*0.1),iw*(k===2?0.35:0.6),ih*0.045,'#8a95a2',0);
    rect(g,il+iw*0.08,ib-ih*0.15,iw*0.84,ih*0.09,'#dfe6ee',0); }
  /* A poster above the couch, half torn away: BUCKFAST MAKES YOU, and you know the rest. Plain lettering in the
     colours only, not the real label. The tops of the next line just show along the rip. */
  { const pw=Math.min(cw*0.34,G*0.27), ph=pw*0.82, px=Math.max(W*0.05, cx+cw*0.2), py=floorY-G*0.3-G*0.12-ph;
    const yel='#f1cf3b', plum='#4a1730', rip=[];
    for (let k=0;k<=12;k++) rip.push([px+pw*(1-k/12), py+ph*(0.735+0.03*Math.sin(k*2.3)+(k%3===0?0.03:0)+(k%4===1?-0.02:0))]);
    g.save(); g.beginPath(); g.moveTo(px,py); g.lineTo(px+pw,py); rip.forEach(([x,y])=>g.lineTo(x,y)); g.closePath();
    g.fillStyle=yel; g.fill(); g.lineWidth=LW*0.6; g.strokeStyle=P.ink; g.stroke(); g.clip();
    const ln=(t,y,f)=>{ let sz=f; g.font=`900 ${sz}px sans-serif`; while (sz>6 && g.measureText(t).width>pw*0.86){ sz--; g.font=`900 ${sz}px sans-serif`; } g.fillStyle=plum; g.textAlign='center'; g.textBaseline='middle'; g.fillText(t,px+pw/2,y); };
    rect(g,px+pw*0.08,py+ph*0.09,pw*0.84,ph*0.035,plum,0);
    ln('BUCKFAST',py+ph*0.3,ph*0.2); ln('MAKES YOU',py+ph*0.53,ph*0.14); ln('FUCK FAST',py+ph*0.86,ph*0.2);
    g.textAlign='left'; g.restore();
    for (const x of [px+4,px+pw-4]) circ(g,x,py+4,2,'#b8452c',0); }
  if (!s.cone && s.screen!=='coda' && s.screen!=='credits'){ const ch=Math.min(G*0.3,160), cxp=Math.min(W*0.62, wx+ww*0.25); cone(g,cxp,G-G*0.01,ch); }
  /* The bottle, dropped off the couch: on its side, neck towards you, the last of it running out across the carpet.
     Beside the couch where there's room; at the foot of it on a narrow screen, so it never covers the cone. */
  if (s.screen!=='coda' && s.screen!=='credits'){ const ch=Math.min(G*0.3,160), bl=ch*0.62, br=bl*0.17, ang=0.38;
    const couchR=cx+cw, coneL=Math.min(W*0.62, wx+ww*0.25)-ch*0.45, beside = coneL-couchR > bl*1.9;
    const bx = beside ? couchR+bl*0.22 : cx+cw*0.45, by = beside ? G-G*0.06 : G-G*0.02;
    const dx=Math.cos(ang), dy=Math.sin(ang), tipX=bx+dx*bl*0.8, tipY=by+dy*bl*0.8;
    g.save(); g.translate(tipX+dx*bl*0.38, tipY+dy*bl*0.3); g.rotate(ang*0.6);
    g.fillStyle='rgba(74,23,48,0.85)'; g.beginPath(); g.ellipse(0,0,bl*0.48,br*0.85,0,0,Math.PI*2); g.ellipse(bl*0.28,br*0.5,bl*0.2,br*0.5,0.3,0,Math.PI*2); g.fill(); g.restore();
    g.save(); g.translate(bx,by); g.rotate(ang);
    rrect(g,-bl*0.22,-br,bl*0.72,br*2,br*0.6,'#2a0f18',LW*0.7);
    poly(g,[[bl*0.5,-br*0.75],[bl*0.66,-br*0.32],[bl*0.66,br*0.32],[bl*0.5,br*0.75]],'#2a0f18',LW*0.6);
    rect(g,bl*0.65,-br*0.32,bl*0.13,br*0.64,'#2a0f18',LW*0.5);
    rect(g,-bl*0.08,-br*0.85,bl*0.3,br*1.7,'#f1cf3b',LW*0.4);
    line(g,-bl*0.1,-br*0.55,bl*0.4,-br*0.55,'rgba(255,255,255,0.25)',2);
    g.restore(); }
},
street(g,W,H,G){
  const r=rng(21), base=G*0.8;
  sky(g,W,H,base);
  /* In the wide surround the tenements either side are a storey lower, so the Finnieston crane and the spire
     stand clear of the roofline out to the sides. */
  if (art.surroundPass){ crane(g,W*0.12,base-G*0.06,G*0.68,P.slateLL); spire(g,W*0.9,base-G*0.06,G*0.7,P.slateLL); }
  else { crane(g,W*0.8,base-G*0.06,G*0.55,P.slateLL); spire(g,W*0.16,base-G*0.06,G*0.72,P.slateLL); }
  const cols=[P.stone,P.stoneD,P.stoneL], signs=[P.teal,P.blue,P.orange,P.mustard,'#2f5a3a'];
  /* Lay the row out first so the shops can be named relative to the bookies, which sits behind the man with the greyhound. */
  const row=[]; let x=-20;
  while (x<W+20){ const w=110+r()*90, h=G*((art.surroundPass?0.4:0.56)+r()*0.12); row.push({x,w,h,sc:signs[Math.floor(r()*signs.length)]}); x+=w; }
  const bk=Math.max(0,row.findIndex(b=>b.x<=W*0.3 && b.x+b.w>W*0.3));
  const SHOPS={'-1':['BARBER','#2d5f9a','#ffffff'], '0':['BROKE LADS','#2f6b3c','#ffffff'], '1':['GREGGS','#1f3f6e','#f4c20d'], '2':["ANWAR'S NEWSAGENT",'#b8452c','#ffffff'], '3':['CHARITY SHOP','#5b4a7a','#ffffff']};
  row.forEach((b,i)=>{ const sh=art.surroundPass ? null : SHOPS[i-bk]; tenement(g,b.x,base,b.w,b.h,cols[i%3],r,sh?sh[1]:b.sc,sh&&sh[0],sh&&sh[2]); if (sh) shopWindow(g,b.x,base,b.w,b.h,sh[0]); });
  road(g,W,H,G,base);
  /* The Rosevale, where the memorial walk ends up. */
  if (art.surroundPass) return;
  const pw=Math.min(G*0.34,W*0.26), px=W*0.86-pw/2, ph=G*0.2;
  rect(g,px,base-ph,pw,ph,'#24452f',LW*0.8);
  rect(g,px,base-ph,pw,ph*0.24,'#1b3324',LW*0.6);
  const fs=Math.min(ph*0.17,pw/6.2);
  g.font=`700 ${fs}px Georgia, serif`; g.textAlign='center'; g.textBaseline='middle'; g.fillStyle='#d9b45a'; g.fillText('ROSEVALE',px+pw/2,base-ph*0.875); g.textAlign='start';
  rect(g,px+pw*0.06,base-ph*0.68,pw*0.3,ph*0.42,P.lit,LW*0.6); rect(g,px+pw*0.64,base-ph*0.68,pw*0.3,ph*0.42,P.lit,LW*0.6);
  rect(g,px+pw*0.4,base-ph*0.72,pw*0.2,ph*0.72,'#141a16',LW*0.6);
  art.pubX=px+pw/2;
  /* The lamppost and the bus stop stand at the kerb, in front of the pavement walkers, so they're drawn in animStreet after them. */
  const sx=W*0.08, sw=Math.max(G*0.16,W*0.07), sh=G*0.15, sy=base+G*0.03;
  art.meta.street = {mx:W*0.3, my:base+G*0.035, mh:G*0.12, base, G, stopX:sx+sw*0.9, shelter:[sx,sw,sy,sh], lamp:[W*0.62,base+G*0.04,G*0.42]};
  art.street = null;
},
park(g,W,H,G){
  const r=rng(33), M=G-G*0.06, hx=W*0.7, bw=Math.min(W*0.5,520), by=M-G*0.325;
  sky(g,W,H,M);
  /* Gilmorehill: the slope rises to a level top wide enough for the whole university to stand on. */
  const L=hx-bw*0.45-G*0.03, R=hx+bw*0.55+G*0.03;
  g.beginPath(); g.moveTo(-10,M-G*0.05); g.bezierCurveTo(W*0.25,M-G*0.08,L-G*0.25,by+G*0.02,L,by); g.lineTo(R,by);
  g.quadraticCurveTo(R+G*0.15,by+G*0.01,W+10,by+G*0.05); g.lineTo(W+10,M+10); g.lineTo(-10,M+10); g.closePath();
  g.fillStyle=P.green; g.fill(); g.lineWidth=LW; g.strokeStyle=P.ink; g.stroke();
  /* A path climbs the slope to the university; it narrows as it goes away up the hill. */
  { const q={p0:[W*0.6,M-G*0.03], p1:[W*0.6,M-G*0.12], p2:[L-G*0.2,by+G*0.12], p3:[L+G*0.04,by+G*0.004]};
    const pt=tt=>{ const u=1-tt; return [u*u*u*q.p0[0]+3*u*u*tt*q.p1[0]+3*u*tt*tt*q.p2[0]+tt*tt*tt*q.p3[0], u*u*u*q.p0[1]+3*u*u*tt*q.p1[1]+3*u*tt*tt*q.p2[1]+tt*tt*tt*q.p3[1]]; };
    const wAt=tt=>G*(0.01+0.025*(1-tt));
    const left=[], right=[]; for (let k=0;k<=24;k++){ const tt=k/24, [x,y]=pt(tt), [x2,y2]=pt(Math.min(1,tt+0.01)); const dx=x2-x, dy=y2-y, l=Math.hypot(dx,dy)||1, nx=-dy/l, ny=dx/l, w=wAt(tt); left.push([x+nx*w,y+ny*w]); right.unshift([x-nx*w,y-ny*w]); }
    poly(g,left.concat(right),P.path,LW*0.6);
    art.meta.parkpath = Object.assign(q,{G, by}); }
  if (!art.surroundPass){
  rect(g,hx-bw*0.45,by-G*0.11,bw,G*0.11,P.slateLL,LW*0.8);
  for (let k=0;k<9;k++){ const px=hx-bw*0.45+k*bw/8; poly(g,[[px-4,by-G*0.11],[px,by-G*0.15],[px+4,by-G*0.11]],P.slateLL,LW*0.5); }
  const tw=Math.max(24,G*0.07);
  rect(g,hx-tw/2,by-G*0.36,tw,G*0.36,P.slateL,LW*0.9);
  for (let k=0;k<4;k++) rect(g,hx-tw*0.3,by-G*0.32+k*G*0.07,tw*0.6,G*0.04,P.win,LW*0.5);
  poly(g,[[hx-tw*0.6,by-G*0.36],[hx,by-G*0.5],[hx+tw*0.6,by-G*0.36]],P.slateL,LW*0.9);
  for (const sx of [-0.55,0.55]) poly(g,[[hx+tw*sx-4,by-G*0.36],[hx+tw*sx,by-G*0.42],[hx+tw*sx+4,by-G*0.36]],P.slateL,LW*0.5);
  }
  rect(g,-4,M,W+8,H-M+4,P.grass);
  g.beginPath(); g.moveTo(W*0.05,H); g.bezierCurveTo(W*0.3,M+G*0.1,W*0.55,M+G*0.02,W*0.95,M+G*0.01); g.lineTo(W*0.98,M+G*0.04); g.bezierCurveTo(W*0.6,M+G*0.06,W*0.42,M+G*0.2,W*0.3,H); g.closePath();
  g.fillStyle=P.path; g.fill(); g.lineWidth=LW*0.8; g.strokeStyle=P.ink; g.stroke();
  const trees=[];
  for (let k=0;k<9;k++){
    const tx=r()*W, ty=M-G*(r()*0.06), tr=G*(0.06+r()*0.05), col=k%2?P.greenD:P.leaf;
    rect(g,tx-tr*0.12,ty-tr*0.5,tr*0.24,tr*0.6,P.brown,LW*0.6);
    circ(g,tx,ty-tr*1.1,tr,col,LW*0.8); trees.push([tx,ty,tr,col]);
  }
  if (art.meta.parkpath){ art.meta.parkpath.trees=trees; art.meta.parkpath.main={p0:[W*0.175,H], p1:[W*0.36,M+G*0.15], p2:[W*0.585,M+G*0.04], p3:[W*0.965,M+G*0.025], far:M+G*0.01}; }
  if (!art.surroundPass) parkFountain(g,W,G);
},
city(g,W,H,G){
  const r=rng(45);
  sky(g,W,H,G);
  let x=-10; while(x<W){ const w=40+r()*70, h=G*(0.1+r()*0.25); rect(g,x,G-h,w,h,r()<0.5?P.slateLL:P.slateL,LW*0.7); for(let k=0;k<3;k++) rect(g,x+w*0.2+k*w*0.22,G-h*0.8,w*0.1,h*0.15,r()<0.2?P.lit:P.win,LW*0.4); x+=w; }
  const ax=W*0.38, as=Math.min(W*0.2,G*0.3);
  for (let k=3;k>=0;k--) ell(g,ax+k*as*0.28,G,as*(0.42-k*0.06),as*(0.62-k*0.1),mix('#c9ccc8','#8a9398',k*0.15),LW*0.8);
  crane(g,W*0.74,G,G*0.5,P.slate);
  rect(g,-4,G,W+8,H*0.14,'#56656b');
},
subway(g,W,H,G){
  rect(g,-4,-4,W+8,H+8,'#e2d4b6',0);
  rect(g,-4,-4,W+8,G*0.38,'#d4c6a8',0);
  g.save(); g.beginPath(); g.rect(0,0,W,G*0.38); g.clip(); ell(g,W/2,G*0.4,W*0.8,G*0.22,'#ebe0c8',0); g.restore();
  line(g,0,G*0.38,W,G*0.38,P.ink,LW);
  rect(g,W*0.06,G*0.22,W*0.88,G*0.03,'#fff8de',LW*0.6);
  line(g,0,G*0.34,W,G*0.34,P.slateL,LW*1.2);
  const wins=[], wW=Math.max(90,G*0.42), gap=G*0.12;
  for (let x=-wW*0.4; x<W; x+=wW+gap){ rrect(g,x,G*0.41,wW,G*0.22,12,'#0d0f12',LW); wins.push([x,G*0.41,wW,G*0.22]); }
  art.meta.subway=wins;
  rect(g,-4,G*0.63,W+8,G*0.06,P.orange,LW*0.8);
  /* The old cars have a long bench down each side and a narrow aisle between: the bench opposite is near, with a short strip of floor. */
  rect(g,-4,G*0.69,W+8,G*0.21,'#8e2d3f',LW);
  g.fillStyle='#c25a3a'; for (let x=8;x<W;x+=22) for (let y=G*0.71;y<G*0.88;y+=18) g.fillRect(x+(y%36?11:0),y,6,6);
  rect(g,-4,G*0.9,W+8,G*0.07,shade('#8e2d3f',0.15),LW);
  rect(g,-4,G*0.97,W+8,H,'#5c6166',LW);
  subwayPeople(g,W,G); subwayPoles(g,W,G);
},
greggs(g,W,H,G){
  rect(g,-4,-4,W+8,H+8,'#e7ebea',0);
  g.strokeStyle='#cfd6d5'; g.lineWidth=1.5; for (let x=0;x<W;x+=26){ line(g,x,0,x,G,'#cfd6d5',1.5); } for (let y=0;y<G;y+=26) line(g,0,y,W,y,'#cfd6d5',1.5);
  const mx=W*0.06, mw=W*0.88, my=G*0.05, mh=G*0.24;
  rect(g,mx,my,mw,mh,P.navy);
  const cols=Math.max(2,Math.floor(mw/170));
  for (let c=0;c<cols;c++) for (let k=0;k<4;k++){ const x=mx+12+c*(mw-12)/cols, y=my+mh*0.16+k*mh*0.2; rect(g,x,y,(mw/cols)*0.5,mh*0.08,P.cream,0); rect(g,x+(mw/cols)*0.62,y,(mw/cols)*0.18,mh*0.08,P.mustard,0); }
  rect(g,-4,G*0.36,W+8,G*0.05,'#b9c3c2',LW*0.8);
  for (let x=W*0.05;x<W;x+=G*0.16) ell(g,x,G*0.35,G*0.06,G*0.03,'#c98f45',LW*0.6);
  person(g,W*0.6,G*0.98,G*0.56,{body:P.navy,apron:'#e9ecea',hair:'#7a4a2a'});
  rect(g,-4,G*0.62,W+8,G*0.22,'#d4e7ea',LW);
  for (const [yy,col] of [[G*0.7,'#d9a24a'],[G*0.8,'#c78a3c']]){
    line(g,0,yy+G*0.015,W,yy+G*0.015,shade('#d4e7ea',0.25),LW*0.6);
    for (let x=W*0.03;x<W;x+=G*0.13){ rrect(g,x,yy-G*0.035,G*0.1,G*0.045,6,col,LW*0.6); line(g,x+G*0.03,yy-G*0.03,x+G*0.03,yy+G*0.005,shade(col,0.3),1.5); line(g,x+G*0.06,yy-G*0.03,x+G*0.06,yy+G*0.005,shade(col,0.3),1.5); }
  }
  g.fillStyle='rgba(255,255,255,0.35)'; g.fillRect(W*0.1,G*0.63,W*0.08,G*0.2);
  rect(g,-4,G*0.84,W+8,H,'#2f4f6f',LW);
  backHead(g,W*0.12,G*0.86,G*0.07,P.hair,'#6b5b4b');
  backHead(g,W*0.3,G*0.9,G*0.065,'#b98a4a','#3f5a46');
},
shop(g,W,H,G){
  rect(g,-4,-4,W+8,H+8,'#d8d2bf',0);
  const sw=W*0.36, r=rng(55), prod=[P.rose,P.mustard,P.teal,P.blue,P.orange,P.green,P.purple,P.white];
  rect(g,-4,G*0.06,sw+4,G*0.94,P.wood,LW);
  for (let k=0;k<5;k++){
    const by=G*0.22+k*G*0.17;
    let x=4; while (x<sw-8){ const pw=10+r()*16, ph=G*(0.07+r()*0.06); rect(g,x,by-ph,pw,ph,prod[Math.floor(r()*prod.length)],LW*0.5); x+=pw+3; }
    rect(g,0,by,sw,G*0.02,P.woodD,LW*0.6);
  }
  const fx=W*0.68, fw=W*0.34;
  rect(g,fx,G*0.04,fw,H,P.white);
  rect(g,fx+8,G*0.08,fw-16,H,'#cfe8ee',LW*0.8);
  for (let k=0;k<4;k++){
    const by=G*0.25+k*G*0.18;
    line(g,fx+8,by,fx+fw-8,by,P.slateL,LW*0.8);
    let x=fx+14; let j=0; while (x<fx+fw-20){ const isCan = (k%2===0); const cw=isCan?14:12, ch=isCan?G*0.08:G*0.13; rect(g,x,by-ch,cw,ch,isCan?P.orange:(j%2?'#7fb3d4':P.green),LW*0.5); if(isCan) rect(g,x,by-ch*0.6,cw,ch*0.2,P.blue,0); x+=cw+5; j++; }
  }
  g.fillStyle='rgba(255,255,255,0.3)'; g.fillRect(fx+16,G*0.1,fw*0.12,G*0.9);
  person(g,W*0.52,G*0.98,G*0.56,{body:'#6c7378',hair:'#1c1a1a',skin:P.skin2});
  rect(g,W*0.3,G*0.7,W*0.42,H,P.brown,LW);
  rect(g,W*0.3,G*0.68,W*0.42,G*0.04,shade(P.brown,0.25),LW);
  rect(g,W*0.56,G*0.58,G*0.14,G*0.1,P.slate,LW*0.8); rect(g,W*0.56+G*0.02,G*0.6,G*0.1,G*0.03,'#9fd3a8',0);
  for (let k=0;k<6;k++) rect(g,W*0.33+k*W*0.035,G*0.74,W*0.03,G*0.1,prod[k],LW*0.5);
  rect(g,W*0.02,G*0.78,W*0.22,H,'#8a8f92',LW);
  for (let k=0;k<3;k++) rect(g,W*0.03+k*W*0.07,G*0.8,W*0.06,G*0.12,[P.white,'#f0e6c8',P.white][k],LW*0.5);
},
bar(g,W,H,G){
  rect(g,-4,-4,W+8,H+8,P.wood,0);
  g.strokeStyle=shade(P.wood,0.25); g.lineWidth=2; for (let x=0;x<W;x+=Math.max(60,W*0.1)) g.strokeRect(x+6,G*0.56,Math.max(60,W*0.1)-12,G*0.1);
  /* The bottle gantry stops short of the left wall, which is where the telly hangs. */
  const tvW=Math.min(W*0.3,G*0.42), gx=W*0.035+tvW+W*0.03, gw=W*0.92-gx, gy=G*0.14, gh=G*0.4;
  rect(g,gx,gy,gw,gh,'#76847e',LW);
  g.fillStyle='rgba(255,255,255,0.12)'; g.fillRect(gx+gw*0.1,gy,gw*0.1,gh);
  const r=rng(77), bc=['#2f6b3a','#7a2a1f','#c79a3a','#3b4f7a','#e3d3a8','#5b2a4a'];
  for (let k=0;k<3;k++){
    const sy=gy+gh*(0.33+k*0.32);
    rect(g,gx,sy,gw,G*0.015,P.woodD,LW*0.5);
    let x=gx+8; while (x<gx+gw-14){ const bw=9+r()*7, bh=gh*(0.16+r()*0.08), col=bc[Math.floor(r()*bc.length)];
      rect(g,x,sy-bh,bw,bh,col,LW*0.45); rect(g,x+bw*0.3,sy-bh-bh*0.25,bw*0.4,bh*0.25,col,LW*0.45); x+=bw+5; }
  }
  for (const lx of [gx+gw*0.2,gx+gw*0.5,gx+gw*0.8]){
    line(g,lx,0,lx,G*0.08,P.ink,2);
    const grd=g.createRadialGradient(lx,G*0.1,2,lx,G*0.1,G*0.22); grd.addColorStop(0,'rgba(242,196,109,0.55)'); grd.addColorStop(1,'rgba(242,196,109,0)');
    g.fillStyle=grd; g.fillRect(lx-G*0.22,G*0.0,G*0.44,G*0.32);
    poly(g,[[lx-G*0.04,G*0.12],[lx-G*0.015,G*0.08],[lx+G*0.015,G*0.08],[lx+G*0.04,G*0.12]],P.brass,LW*0.6);
  }
  /* The telly, on a bracket on the left: an old match on a loop. Hoops against blue, 6-2. Low enough to sit below
     the status panel on a phone. The players and the ball are drawn live (see animBar). */
  const tw=tvW, th=tw*0.6, tx=W*0.035, ty=G*0.14, sx0=tx+5, sy0=ty+5, sw=tw-10, sh=th-10;
  g.fillStyle='rgba(0,0,0,0.25)'; g.fillRect(tx+4,ty+5,tw,th);                        // its shadow on the wall
  rect(g,tx,ty,tw,th,'#111',LW);
  /* hung from the ceiling on a bracket, with the quiz poster on the wall underneath */
  line(g,tx+tw*0.5,-4,tx+tw*0.5,ty,'#2a2a2a',4); rect(g,tx+tw*0.38,ty-G*0.012,tw*0.24,G*0.012,'#2a2a2a',0);
  /* A4, portrait, taped up under the telly and running down onto the panelling */
  const py=ty+th+G*0.03, ph=Math.max(G*0.12, G*0.63-py), pw=ph/1.414, px=tx+(tw-pw)/2;
  g.save(); g.translate(px+pw/2,py+ph/2); g.rotate(-0.025); g.translate(-(px+pw/2),-(py+ph/2));
  rect(g,px,py,pw,ph,'#f6f0de',LW*0.6);
  for (const [cx,cy] of [[px,py],[px+pw,py]]) { g.fillStyle='rgba(235,235,210,0.8)'; g.save(); g.translate(cx,cy); g.rotate(cx===px?-0.7:0.7); g.fillRect(-pw*0.12,-ph*0.025,pw*0.24,ph*0.05); g.restore(); }
  const ln=(txt,y,sz,col,bold)=>{ let f=Math.round(sz); const set=()=>g.font=`${bold?'700 ':''}${f}px sans-serif`; set(); while (f>5 && g.measureText(txt).width>pw*0.84){ f--; set(); } g.fillStyle=col; g.textAlign='center'; g.textBaseline='middle'; g.fillText(txt,px+pw/2,y); };
  ln('PUB',py+ph*0.12,pw*0.23,'#b8452c',1); ln('QUIZ',py+ph*0.28,pw*0.23,'#b8452c',1);
  line(g,px+pw*0.2,py+ph*0.375,px+pw*0.8,py+ph*0.375,'#b8452c',1.5);
  ln('Tuesdays',py+ph*0.47,pw*0.14,'#1c1814',0); ln('8pm',py+ph*0.57,pw*0.16,'#1c1814',1);
  ln('Questions',py+ph*0.69,pw*0.11,'#1c1814',0); ln('by Davie',py+ph*0.77,pw*0.11,'#1c1814',0);
  ln('No phones',py+ph*0.9,pw*0.13,'#b8452c',1);
  g.textAlign='left'; g.restore();
  art.meta.tv={sx0,sy0,sw,sh};
  const dvx=W*0.5, tap0=dvx+G*0.14;
  person(g,dvx,G*0.98,G*0.56,{body:'#efeae0',hair:'#6b6b6b'});
  art.meta.davie = {x:dvx, h:G*0.56, G, tap:[tap0+G*0.01, G*0.56]};
  rect(g,-4,G*0.66,W+8,G*0.05,P.woodD,LW);
  rect(g,-4,G*0.71,W+8,H,'#5a341f',LW);
  line(g,0,G*0.92,W,G*0.92,P.brass,LW*1.4);
  { /* a regular on his stool at the end of the bar, side on, facing the bar; his arm and pint are drawn live so he can take a drink */
    const zx=W*0.88, top=G*0.66, u=G*0.4, seat=G*0.86, jumper=sunny()?P.skin:'#b5651d', trousers='#2f3b4a';
    line(g,zx-u*0.12,seat,zx-u*0.18,G*0.99,P.woodD,3); line(g,zx+u*0.12,seat,zx+u*0.18,G*0.99,P.woodD,3); line(g,zx-u*0.15,G*0.93,zx+u*0.15,G*0.93,P.woodD,2);
    ell(g,zx,seat,u*0.22,u*0.05,'#7a2a1f',LW*0.6);
    rect(g,zx-u*0.3,seat-u*0.13,u*0.36,u*0.12,trousers,LW*0.6);                       // thigh, towards the bar
    rect(g,zx-u*0.31,seat-u*0.02,u*0.1,G*0.97-seat,trousers,LW*0.6);                    // shin
    rect(g,zx-u*0.39,G*0.97-u*0.02,u*0.2,u*0.06,'#1c1814',0);                            // shoe
    rrect(g,zx-u*0.06,top-u*0.25,u*0.24,seat-top+u*0.12,u*0.06,jumper,LW*0.8);           // body, sitting up
    circ(g,zx+u*0.05,top-u*0.38,u*0.13,P.skin,LW*0.7);                                   // head
    g.beginPath(); g.arc(zx+u*0.07,top-u*0.4,u*0.135,-Math.PI*0.6,Math.PI*0.45); g.fillStyle='#9a9a9a'; g.fill(); g.lineWidth=LW*0.6; g.strokeStyle=P.ink; g.stroke();
    poly(g,[[zx-u*0.08,top-u*0.4],[zx-u*0.13,top-u*0.34],[zx-u*0.07,top-u*0.33]],P.skin,LW*0.5);   // nose
    art.meta.bar = {zx, top, u}; }
  for (let k=0;k<3;k++){ const px=W*0.5+G*0.14+k*G*0.07; rect(g,px,G*0.54,G*0.02,G*0.12,P.brass,LW*0.6); circ(g,px+G*0.01,G*0.56,G*0.022,[P.rose,P.teal,P.mustard][k],LW*0.5); }
  
},
central(g,W,H,G){
  rect(g,-4,-4,W+8,G*0.46,'#d2dad7',0);
  g.strokeStyle=P.slateL; g.lineWidth=1.5;
  for (let x=0;x<W;x+=34) line(g,x,0,x,G*0.42,P.slateL,1.5);
  for (let x=-G*0.4;x<W;x+=68){ line(g,x,G*0.42,x+G*0.4,0,P.slateL,1.2); }
  rect(g,-4,G*0.08,W+8,G*0.04,P.slate,LW*0.8);
  rect(g,-4,G*0.4,W+8,G*0.05,P.slate,LW*0.8);
  g.beginPath(); for (let x=0;x<W;x+=24){ g.moveTo(x,G*0.45); g.lineTo(x+12,G*0.4); g.lineTo(x+24,G*0.45); } g.strokeStyle=P.slateLL; g.lineWidth=1.5; g.stroke();
  /* Pigeons on the girder, not in a neat row: a pair, a loner, each doing its own thing. */
  art.meta.central = {perch:[W*0.44,G*0.4], u:G*0.03, G};
  rect(g,-4,G*0.45,W+8,G*0.5,'#c9bca2',0);
  /* Through the arches: the platforms, with a train standing at one of them, and a row of ticket barriers in front. */
  const aw=Math.max(90,W*0.14), arch=x=>{ g.beginPath(); g.moveTo(x,G*0.94); g.lineTo(x,G*0.62); g.arc(x+aw*0.4,G*0.62,aw*0.4,Math.PI,0); g.lineTo(x+aw*0.8,G*0.94); g.closePath(); };
  for (let x=W*0.02;x<W;x+=aw){ arch(x); g.fillStyle='#8f9a9e'; g.fill();
    g.save(); arch(x); g.clip();
    const ty=G*0.66, th=G*0.22; rect(g,x-4,ty,aw+8,th,'#e8e4dc',LW*0.6); rect(g,x-4,ty+th*0.62,aw+8,th*0.22,'#2d4f8a',0); rect(g,x-4,ty+th*0.84,aw+8,th*0.06,'#e0a03a',0);
    for (let k=0;k<3;k++) rect(g,x+aw*(0.05+k*0.27),ty+th*0.14,aw*0.18,th*0.34,'#3a4650',LW*0.4);
    rect(g,x-4,G*0.88,aw+8,G*0.06,'#6c7276',0); g.restore();
    arch(x); g.lineWidth=LW*0.6; g.strokeStyle=P.ink; g.stroke(); }
  for (let x=W*0.01;x<W*0.44;x+=G*0.09){ rect(g,x,G*0.86,G*0.025,G*0.08,'#5c6166',LW*0.5); rect(g,x+G*0.025,G*0.88,G*0.045,G*0.012,'#d4473a',0); }
  const cx=W*0.24, cy=G*0.6, cr=Math.min(G*0.08,W*0.08);
  if (!art.surroundPass){   /* one clock and one departure board, on the stage only */
  line(g,cx,G*0.45,cx,cy-cr,P.ink,LW);
  circ(g,cx,cy,cr+4,P.slate); circ(g,cx,cy,cr,P.cream,LW*0.6);
  const hr=(s.t/60)%12, mn=s.t%60;
  const ha=hr/12*Math.PI*2-Math.PI/2, ma=mn/60*Math.PI*2-Math.PI/2;
  line(g,cx,cy,cx+Math.cos(ha)*cr*0.5,cy+Math.sin(ha)*cr*0.5,P.ink,LW*1.1);
  line(g,cx,cy,cx+Math.cos(ma)*cr*0.78,cy+Math.sin(ma)*cr*0.78,P.ink,LW*0.7);
  const bx=W*0.44, bw=W*0.53, by=G*0.5, bh=G*0.3;
  rect(g,bx,by,bw,bh,'#101214',LW);
  const dep=depFor(s.t), rows=[[dep,'CATHCART'],[dep+6,'EAST KILBRIDE'],[dep+11,'NEILSTON'],[dep+19,'LARGS']];
  const fs=Math.max(9,Math.min(bh/6.2,bw/17));
  g.font=`700 ${fs}px ui-monospace, Menlo, Consolas, monospace`; g.textBaseline='middle';
  rows.forEach((rw,i)=>{ g.fillStyle=i===0?'#ffcf4a':'#e5a92a'; const y=by+bh*(0.17+i*0.22); g.fillText(fmt(rw[0]),bx+bw*0.05,y); g.fillText(rw[1],bx+bw*0.05+fs*3.6,y); });
  }
  rect(g,-4,G*0.94,W+8,H,'#b9b2a2',0);
  for (let x=0;x<W;x+=40) for (let y=G*0.94;y<H;y+=40) if (((x+y)/40)%2<1) rect(g,x,y,40,40,'#a59e8e',0);
  line(g,0,G*0.94,W,G*0.94,P.ink,LW);
  art.meta.commuters = {G, W};
},
train(g,W,H,G){
  rect(g,-4,-4,W+8,H+8,'#d3d6d1',0);
  line(g,0,G*0.07,W,G*0.07,P.slateL,LW*1.4); line(g,0,G*0.1,W,G*0.1,P.slateL,LW*1.4);
  const wx=W*0.06, ww=W*0.88, wy=G*0.36, wh=G*0.32;
  rrect(g,wx-8,wy-8,ww+16,wh+16,22,'#9aa2a6');
  g.save(); g.beginPath(); g.roundRect ? g.roundRect(wx,wy,ww,wh,16) : g.rect(wx,wy,ww,wh); g.clip();
  const [top,low]=skyCols(); rect(g,wx,wy,ww,wh,low,0); rect(g,wx,wy,ww,wh*0.35,top,0);
  const r=rng(101); let x=wx-30; let i=0;
  while (x<wx+ww){ const w=90+r()*70; tenement(g,x,wy+wh*0.78,w,wh*0.62,[P.stone,P.stoneD,P.stoneL][i%3],r,P.teal); x+=w; i++; }
  art.meta.train = {wx,wy,ww,wh,G};
  rect(g,wx,wy+wh*0.78,ww,wh*0.22,P.grass,0);
  line(g,wx,wy+wh*0.84,wx+ww,wy+wh*0.81,P.ink,1.2);
  const wash=[P.rose,P.white,P.mustard,P.blue,P.white,P.teal];
  for (let k=0;k<wash.length;k++){ const lx=wx+ww*0.15+k*ww*0.1; rect(g,lx,wy+wh*0.83-k*1.2,ww*0.05,wh*0.08,wash[k],LW*0.5); }
  g.restore();
  g.lineWidth=LW; g.strokeStyle=P.ink; if (g.roundRect){ g.beginPath(); g.roundRect(wx,wy,ww,wh,16); g.stroke(); } else g.strokeRect(wx,wy,ww,wh);
  const seat=(x,w)=>{ rrect(g,x,G*0.72,w,G*0.07,10,'#5a5f9a'); rect(g,x,G*0.78,w,G*0.16,P.moq);
    g.fillStyle='#d36a8c'; for (let yy=G*0.8;yy<G*0.92;yy+=16) for (let xx=x+6;xx<x+w-6;xx+=16) g.fillRect(xx+((yy/16)%2?8:0),yy,5,5); };
  seat(W*0.02,W*0.36); seat(W*0.5,W*0.46);
  /* a grown man: sitting, his head and shoulders stand well clear of the seat back */
  const mx=W*0.78, sy=G*0.96, mh=G*0.5;
  if (!art.surroundPass) trainMan(g,mx,sy,mh);
  art.meta.train.man={mx,sy,mh};
  rect(g,-4,G*0.94,W+8,H,'#4a4f56',LW);
},
cathcart(g,W,H,G){
  const r=rng(121), base=G*0.82;
  sky(g,W,H,base);
  spire(g,W*0.86,base-G*0.05,G*0.72,P.slateLL);
  const mx=W*0.04, mw=Math.min(W*0.3,G*0.5), mh=G*0.32;
  rect(g,mx,base-G*0.06-mh,mw,mh,'#a8a294',LW*0.8);
  poly(g,[[mx-6,base-G*0.06-mh],[mx+mw/2,base-G*0.06-mh-G*0.1],[mx+mw+6,base-G*0.06-mh]],P.slateL,LW*0.8);
  for (let k=0;k<3;k++) rect(g,mx+mw*(0.12+k*0.3),base-G*0.06-mh*0.75,mw*0.14,mh*0.3,P.win,LW*0.5);
  const wr=mh*0.42, wcx=mx+mw+wr*0.4, wcy=base-G*0.06-wr*0.6;
  circ(g,wcx,wcy,wr,P.brown,LW*0.8); circ(g,wcx,wcy,wr*0.75,'#a8a294',LW*0.5);
  for (let k=0;k<8;k++){ const a=k/8*Math.PI*2; line(g,wcx,wcy,wcx+Math.cos(a)*wr,wcy+Math.sin(a)*wr,P.brown,LW*0.7); }
  const bodies=[P.render,'#cfc4a6',P.stoneL,'#e3d8bf'], doors=[P.teal,P.rose,P.navy,P.green];
  let x=-30, i=0;
  while (x<W+20){
    const w=150+r()*60, h=G*0.26, rh=G*0.16, isGran = x>W*0.55 && !art.meta.granDone;
    rect(g,x,base-h,w,h,bodies[i%4]);
    poly(g,[[x-8,base-h],[x+w*0.25,base-h-rh],[x+w*0.75,base-h-rh],[x+w+8,base-h]],P.slate);
    rect(g,x+w*0.68,base-h-rh-G*0.05,w*0.08,G*0.07,shade(bodies[i%4],0.15),LW*0.7);
    rect(g,x+w*0.08,base-h*0.82,w*0.36,h*0.6,shade(bodies[i%4],0.08),LW*0.8);
    for (let k=0;k<3;k++) rect(g,x+w*0.1+k*w*0.11,base-h*0.75,w*0.09,h*0.42, isGran?P.lit:P.win,LW*0.6);
    rect(g,x+w*0.56,base-h*0.7,w*0.14,h*0.7,doors[i%4],LW*0.8);
    rect(g,x+w*0.76,base-h*0.75,w*0.16,h*0.38,isGran?P.lit:P.win,LW*0.6);
    if (isGran) art.meta.granDone=true;
    rrect(g,x+4,base-G*0.08,w*0.48,G*0.08,10,P.greenD,LW*0.7);
    if (i%3===1){ for (let k=0;k<3;k++){ const gx2=x+w*0.86+k*G*0.03, gy2=base-G*0.005; rect(g,gx2-G*0.01,gy2-G*0.03,G*0.02,G*0.03,P.blue,LW*0.4); circ(g,gx2,gy2-G*0.04,G*0.011,P.skin,LW*0.4); poly(g,[[gx2-G*0.013,gy2-G*0.045],[gx2,gy2-G*0.08],[gx2+G*0.013,gy2-G*0.045]],P.rose,LW*0.4); } }
    x+=w+G*0.04; i++;
  }
  art.meta.granDone=false;
  road(g,W,H,G,base);
  lamppost(g,W*0.42,base+G*0.04,G*0.4);
},
gran(g,W,H,G){
  const dado=G*0.62;
  g.fillStyle=g.createPattern(tileRose(Math.max(90,Math.min(W,H)*0.22)),'repeat'); g.fillRect(0,0,W,dado);
  rect(g,-4,dado,W+8,G*0.025,P.brown);
  rect(g,-4,dado+G*0.025,W+8,H,'#4c6b4a',0);
  const pw=Math.max(60,W*0.08); for(let xx=W*0.05;xx<W;xx+=pw) { g.strokeStyle=shade('#4c6b4a',0.25); g.lineWidth=2; g.strokeRect(xx,dado+G*0.06,pw-14,G*0.2); }
  const ww=Math.min(W*0.4,330), wx=W*0.06, wy=G*0.08, wh=G*0.48;
  rect(g,wx-10,wy-10,ww+20,wh+20,P.white);
  g.save(); g.beginPath(); g.rect(wx,wy,ww,wh); g.clip();
  const [top,low]=skyCols(true); rect(g,wx,wy,ww,wh,top,0); rect(g,wx,wy+wh*0.45,ww,wh*0.2,low,0);
  circ(g,wx+ww*0.8,wy+wh*0.22,wh*0.08,'#f6d36b',LW*0.7);
  rect(g,wx,wy+wh*0.62,ww,wh*0.4,P.grass,0);
  g.fillStyle=P.brown; for(let xx=wx;xx<wx+ww;xx+=ww/9){ g.fillRect(xx,wy+wh*0.55,ww/14,wh*0.12); }
  rhubarb(g,wx+ww*0.45,wy+wh*0.96,wh*1.7,s.cone);
  g.restore();
  art.meta.granWin={wx,wy,ww,wh,rx:wx+ww*0.45,ry:wy+wh*0.93};
  g.lineWidth=LW; g.strokeStyle=P.ink; g.strokeRect(wx,wy,ww,wh);
  const cell=ww/6;
  for (let i=1;i<6;i++) line(g,wx+i*cell,wy,wx+i*cell,wy+cell,P.ink,2);
  line(g,wx,wy+cell,wx+ww,wy+cell,P.ink,2);
  for (let i=0;i<6;i+=2){ g.fillStyle=i%4?P.purple:P.rose; g.fillRect(wx+i*cell+cell*0.3,wy+cell*0.3,cell*0.4,cell*0.4); }
  /* Warm lamplight in the corner, and a table set for Sunday: cream cloth, tartan runner, everything out at once. */
  const lx=W*0.92, glow=g.createRadialGradient(lx,G*0.3,4,lx,G*0.3,G*0.7); glow.addColorStop(0,'rgba(255,196,110,0.32)'); glow.addColorStop(1,'rgba(255,196,110,0)');
  g.fillStyle=glow; g.fillRect(0,0,W,H);
  line(g,lx,G*0.3,lx,G*0.8,P.brass,Math.max(3,G*0.008));
  poly(g,[[lx-G*0.07,G*0.3],[lx-G*0.045,G*0.18],[lx+G*0.045,G*0.18],[lx+G*0.07,G*0.3]],'#e8b54a',LW*0.7);
  for (let k=0;k<9;k++){ const fx=lx-G*0.065+k*G*0.0163; line(g,fx,G*0.3,fx,G*0.32,'#b8862a',1.5); }
  /* The table from your seat: Gran and Gerry across from you, everything out at once down the middle,
     and your own plate in front of you, which tells the story of the day as much as the text does. */
  const mood=tableMood(), T=G*0.66, k=Math.min(W*0.07,G*0.085);
  const off=Math.min(W*0.16,G*0.44), grX=W/2-off, geX=W/2+off, hr=G*0.056, hy=G*0.4;
  const carve = mood.k==='late' && mood.carve, geY = carve ? G*0.27 : hy, gX = carve ? W/2+hr*3 : geX;
  /* chair backs, so an empty place still looks like a place */
  for (const x of [grX,geX]){ rect(g,x-hr*2.2,hy+hr*1.2,hr*4.4,hr*0.45,P.wood,LW*0.7);
    for (const d of [-1,1]) rect(g,x+d*hr*2.05-hr*0.18,hy+hr*1.2,hr*0.36,T-hy,P.wood,LW*0.7); }
  const gran={body:'#d6a33a', skin:P.skin, hair:'gran', glasses:true, collar:'#f8f5ee', pearls:true, cardi:true};
  const gerry={body:'#5c5348', skin:P.skin, hair:'gerry', collar:'#e9e4d8', tie:'#7a2a2a'};
  const face = {
    idle:  [{eyes:'happy',mouth:'smile',cheeks:1},{eyes:'open',mouth:'flat'}],
    best:  [{eyes:'happy',mouth:'smile',cheeks:1},{eyes:'happy',mouth:'chew'}],
    ok:    [{eyes:'narrow',mouth:'flat',brows:'down'},{eyes:'open',mouth:'o'}],
    late:  [{eyes:'open',mouth:'flat'},{eyes:'wide',mouth:carve?'flat':'o'}],
    shamed:[{eyes:'open',mouth:'sad',brows:'up'},{eyes:'wide',mouth:'flat',brows:'up'}],
    missed:[null,{eyes:'shut',mouth:'open',tilt:1}]
  }[mood.k];
  if (face[0]) diner(g,grX,hy,hr,T,{...gran,...face[0]});
  art.meta.granFront = face[0] ? (c=>{ rect(c,grX-hr*2.2,hy+hr*1.2,hr*4.4,hr*0.45,P.wood,LW*0.7);
    for (const d of [-1,1]) rect(c,grX+d*hr*2.05-hr*0.18,hy+hr*1.2,hr*0.36,T-hy,P.wood,LW*0.7);
    diner(c,grX,hy,hr,T,{...gran,...face[0]}); }) : null;
  diner(g,gX,geY,hr,T,{...gerry,...face[1]});
  /* the cloth and the tartan runner */
  poly(g,[[W*0.03,T],[W*0.97,T],[W*1.06,H+4],[-W*0.06,H+4]],'#f3ead8',LW);
  const ry1=T+G*0.025, ry2=T+G*0.1;
  poly(g,[[-4,ry1],[W+4,ry1],[W+4,ry2],[-4,ry2]],'#a8322d',LW*0.6);
  g.save(); g.beginPath(); g.rect(-4,ry1,W+8,ry2-ry1); g.clip();
  for (let x=-4;x<W;x+=k*0.9){ g.fillStyle='rgba(20,45,30,0.35)'; g.fillRect(x,ry1,k*0.3,ry2-ry1); g.fillStyle='rgba(255,220,120,0.35)'; g.fillRect(x+k*0.5,ry1,2,ry2-ry1); }
  for (const f of [0.3,0.7]){ g.fillStyle='rgba(20,45,30,0.35)'; g.fillRect(-4,ry1+(ry2-ry1)*f-2,W+8,4); }
  g.restore();
  const myBack=T+G*0.055, myFront=T+G*0.125, gone = mood.k==='missed'; let my=myBack;
  /* Everything out at once, spread along the whole table: dishes repeat as needed so it's always full.
     If you never turned up, it's what's left after everybody else has had theirs. */
  const bowl=(x,col,fill)=>{ ell(g,x,my,k*0.75,k*0.3,'#f8f5ee',LW*0.7); if (gone){ ell(g,x+k*0.1,my-k*0.04,k*0.3,k*0.08,mix(col,'#f8f5ee',0.55),0); return; } ell(g,x,my-k*0.06,k*0.6,k*0.2,col,LW*0.4); fill(x); };
  const dish = {
    teapot:x=>{ ell(g,x,my-k*0.35,k*0.62,k*0.55,'#7a4a8a',LW*0.7); for (let j=-2;j<=2;j++) line(g,x+j*k*0.2,my-k*0.85,x+j*k*0.25,my+k*0.1,'#5e3670',1.5); circ(g,x,my-k*0.92,k*0.14,'#e8b54a',LW*0.5); },
    peas:x=>bowl(x,'#5d9a3a',x=>{ for (let j=0;j<8;j++) circ(g,x-k*0.45+j*k*0.13,my-k*0.08+((j*7)%3-1)*k*0.04,k*0.07,'#6fb045',0); }),
    tatties:x=>bowl(x,'#d9a447',x=>{ for (const [dx,dy] of [[-0.3,-0.05],[0,-0.12],[0.3,-0.04],[-0.12,0.04],[0.16,0.04]]) ell(g,x+k*dx,my+k*dy,k*0.17,k*0.11,'#e2a63c',LW*0.4); }),
    beef:x=>{ ell(g,x,my+k*0.05,k*1.25,k*0.42,'#f8f5ee',LW*0.8); if (gone){ ell(g,x-k*0.2,my+k*0.02,k*0.3,k*0.08,'#b98a70',0); return; }
      ell(g,x,my-k*0.05,k*(carve?0.6:0.85),k*0.3,'#7a3e22',LW*0.6); for (let j=0;j<3;j++) ell(g,x+k*(0.35+j*0.18),my+k*0.12,k*0.16,k*0.1,'#c46a5a',LW*0.4); },
    yorkies:x=>bowl(x,'#e0b35c',x=>{ for (const dx of [-0.3,0,0.3]){ ell(g,x+k*dx,my-k*0.12,k*0.2,k*0.13,'#c98a35',LW*0.4); ell(g,x+k*dx,my-k*0.14,k*0.09,k*0.05,'#8a5a20',0); } }),
    carrots:x=>bowl(x,'#e8792a',x=>{ for (let j=0;j<6;j++) circ(g,x-k*0.35+j*k*0.14,my-k*0.08,k*0.07,'#f08a2e',0); }),
    jug:x=>poly(g,[[x-k*0.3,my+k*0.15],[x-k*0.35,my-k*0.8],[x+k*0.35,my-k*0.8],[x+k*0.3,my+k*0.15]],'rgba(200,225,240,0.75)',LW*0.6),
    gravy:x=>{ ell(g,x,my,k*0.45,k*0.2,P.white,LW*0.6); poly(g,[[x+k*0.4,my-k*0.06],[x+k*0.7,my-k*0.2],[x+k*0.44,my+k*0.06]],P.white,LW*0.6); },
    trifle:x=>{ const ty=my+k*0.15; poly(g,[[x-k*0.6,ty-k*0.9],[x+k*0.6,ty-k*0.9],[x+k*0.45,ty],[x-k*0.45,ty]],'rgba(230,240,245,0.5)',LW*0.7);
      rect(g,x-k*0.5,ty-k*0.35,k*1.0,k*0.3,'#c43a3a',0); if (gone) return; rect(g,x-k*0.55,ty-k*0.6,k*1.1,k*0.25,'#f2d45a',0); rect(g,x-k*0.58,ty-k*0.88,k*1.16,k*0.28,'#fbf6ea',0); circ(g,x,ty-k*0.95,k*0.08,'#c43a3a',0); }
  };
  /* The communal dishes bunched in the middle of the table, two rows deep, for passing round:
     the beef in pride of place at the back, between Gran and Gerry. */
  const slot=k*2.05, rows=[[myBack,['jug','peas','beef','yorkies','teapot']],[myFront,['tatties','gravy','carrots','trifle']]];
  for (const [y,list] of rows){ my=y; list.forEach((d,i)=>dish[d](W/2+(i-(list.length-1)/2)*slot)); }
  my=myBack;
  /* Gran's and Gerry's own plates, just outside the shared dishes on their side of the table.
     Full if you're on time; scraped clean if they started without you; cleared away if you never came. */
  if (!gone){
    const half=2*slot+k*0.75, pu=k*0.95, side=Math.max(pu*1.15+W*0.03, W/2-half-pu*1.1), state={best:'full',idle:'full',ok:'half',shamed:'half',late:'done'}[mood.k]||'full';
    sidePlate(g,Math.min(grX,side),myBack+k*0.15,pu,state==='done'?'half':state);
    sidePlate(g,Math.max(gX,W-side),myBack+k*0.15,pu,state);
  }
  /* hands go over the dishes */
  const gH = { idle:[['rest'],['rest']], best:[['rest'],['fork']], ok:[['rest'],['knifeup']], late:[['mitts'],[carve?'carve':'yorkie']],
    shamed:[['rest'],['forkup']], missed:[null,['slump']] }[mood.k];
  if (face[0]) hands(g,grX,hy,hr,T,gran,gH[0][0]);
  hands(g,gX,geY,hr,T,gerry,gH[1][0],{beefX:W/2,my,k});
  /* your plate */
  const px=W/2, py=G*0.93, prx=Math.min(W*0.22,G*0.3), pry=prx*0.36;
  ell(g,px,py,prx,pry,'#f8f5ee',LW*0.9); ell(g,px,py,prx*0.72,pry*0.7,'#ffffff',LW*0.4);
  /* a fork on the left and a butter knife on the right */
  const cw=Math.max(2.5,prx*0.05), fx=px-prx*1.2, kx=px+prx*1.2;
  line(g,fx,py-pry*0.35,fx-prx*0.02,py+pry*0.95,'#a9aeb3',cw);
  rrect(g,fx-prx*0.07,py-pry*0.5,prx*0.14,pry*0.22,prx*0.04,'#a9aeb3',0);
  for (const d of [-0.05,0,0.05]) line(g,fx+prx*d,py-pry*0.5,fx+prx*d,py-pry*0.85,'#a9aeb3',1.5);
  rrect(g,kx-prx*0.045,py+pry*0.05,prx*0.09,pry*0.95,prx*0.04,'#8e959b',LW*0.4);
  g.beginPath(); g.moveTo(kx-prx*0.04,py+pry*0.05); g.lineTo(kx-prx*0.05,py-pry*0.6); g.quadraticCurveTo(kx,py-pry*1.0,kx+prx*0.06,py-pry*0.55); g.lineTo(kx+prx*0.04,py+pry*0.05); g.closePath();
  g.fillStyle='#d6dade'; g.fill(); g.lineWidth=LW*0.4; g.strokeStyle=P.ink; g.stroke();
  yourPlate(g,px,py,prx,pry,mood);
  art.meta.gran={mood:mood.k, carve, geX:gX, geY, hr, px, py, prx, pry, my, k, W};
}
};
DRAW.bus = function(g,W,H,G){
  rect(g,-4,-4,W+8,H+8,'#c3c7c2',0);
  const wx=W*0.03, ww=W*0.94, wy=G*0.3, wh=G*0.52, vx=W*0.5, vy=wy+wh*0.42;
  g.save(); g.beginPath(); g.rect(wx,wy,ww,wh); g.clip();
  const [top,low]=skyCols(); rect(g,wx,wy,ww,wh,low,0); rect(g,wx,wy,ww,wh*0.25,top,0);
  poly(g,[[wx,wy-wh*0.1],[vx-ww*0.05,vy-wh*0.12],[vx-ww*0.05,vy+wh*0.04],[wx,wy+wh*1.05]],P.stone,LW*0.8);
  poly(g,[[wx+ww,wy-wh*0.1],[vx+ww*0.05,vy-wh*0.12],[vx+ww*0.05,vy+wh*0.04],[wx+ww,wy+wh*1.05]],P.stoneD,LW*0.8);
  for (let k=0;k<5;k++){ const f=k/5, x1=wx+(vx-ww*0.05-wx)*f, y1=wy-wh*0.1+(vy-wh*0.12-wy+wh*0.1)*f; const hh=(wh*1.15)*(1-f*0.85);
    rect(g,x1+ww*0.03*(1-f),y1+hh*0.25,ww*0.035*(1-f*0.8),hh*0.18,P.win,LW*0.4);
    const x2=wx+ww-(wx+ww-vx-ww*0.05)*f; rect(g,x2-ww*0.07*(1-f),y1+hh*0.25,ww*0.035*(1-f*0.8),hh*0.18,P.win,LW*0.4); }
  poly(g,[[vx-ww*0.05,vy+wh*0.04],[vx+ww*0.05,vy+wh*0.04],[wx+ww*0.92,wy+wh],[wx+ww*0.08,wy+wh]],P.road,LW*0.8);
  g.restore();
  art.meta.bus = {wx,wy,ww,wh,vx,vy,G};
  g.lineWidth=LW*1.6; g.strokeStyle=P.ink; g.strokeRect(wx,wy,ww,wh);
  line(g,vx,wy,vx,wy+wh,P.ink,LW*1.6);
  line(g,0,wy+wh-G*0.05,W,wy+wh-G*0.05,'#e3b23c',LW*1.4);
  rect(g,-4,wy+wh,W+8,G*0.12,'#3a3f44',LW);
  rect(g,W*0.86,wy+wh-G*0.08,G*0.05,G*0.05,P.white,LW*0.6); circ(g,W*0.86+G*0.025,wy+wh-G*0.055,G*0.015,P.rose,LW*0.5);
  rect(g,-4,wy+wh+G*0.12,W+8,H,'#5c6166',LW);
};
// The Garage, 490 Sauchiehall Street: dark frontage with a yellow American-style lorry bursting out above the door.
function garageFront(g,x,base,w,h,G){
  rect(g,x,base-h,w,h,'#2b2a33');
  for (let y=base-h+10;y<base-G*0.2;y+=12) line(g,x,y,x+w,y,'#353440',1);
  // sign
  const sy=base-h+h*0.08, sh=h*0.14;
  rect(g,x+w*0.06,sy,w*0.88,sh,'#c8202a',LW*0.8);
  const fs=Math.min(sh*0.7,(w*0.8)/(10*0.62));
  g.font=`800 ${fs}px "Arial Narrow", Impact, sans-serif`; g.textAlign='center'; g.textBaseline='middle';
  g.fillStyle='#ffffff'; g.fillText('THE GARAGE',x+w/2,sy+sh*0.55);
  // lorry: the cab's side recedes into the wall, its front face pokes out towards us
  const cw=w*0.52, ch=h*0.36, cx=x+w*0.5-cw/2+w*0.06, cy=sy+sh+h*0.08, d=w*0.12;
  poly(g,[[cx-d,cy-d*0.5],[cx,cy],[cx,cy+ch],[cx-d,cy+ch-d*0.5]],'#c99a12',LW*0.8);   // side
  poly(g,[[cx-d,cy-d*0.5],[cx+cw-d,cy-d*0.5],[cx+cw,cy],[cx,cy]],'#f7d23e',LW*0.8);  // roof
  rect(g,cx,cy,cw,ch,'#f4c20d',LW);                                                    // front
  rect(g,cx+cw*0.08,cy+ch*0.08,cw*0.84,ch*0.34,'#9fc3d6',LW*0.7);                      // windscreen
  line(g,cx+cw*0.5,cy+ch*0.08,cx+cw*0.5,cy+ch*0.42,P.ink,LW*0.6);
  circ(g,cx+cw*0.3,cy+ch*0.27,ch*0.07,'#e2b89a',LW*0.5);                                // the dummy driver
  rect(g,cx+cw*0.22,cy+ch*0.33,cw*0.16,ch*0.09,'#3f6fa0',0);
  rect(g,cx+cw*0.3,cy+ch*0.5,cw*0.4,ch*0.3,'#cfd4d8',LW*0.7);                          // grille
  for (let k=1;k<5;k++) line(g,cx+cw*0.3,cy+ch*(0.5+k*0.06),cx+cw*0.7,cy+ch*(0.5+k*0.06),'#8d959b',1);
  circ(g,cx+cw*0.15,cy+ch*0.64,ch*0.09,'#fff6c8',LW*0.6); circ(g,cx+cw*0.85,cy+ch*0.64,ch*0.09,'#fff6c8',LW*0.6);
  rect(g,cx-cw*0.03,cy+ch*0.86,cw*1.06,ch*0.12,'#b8bec3',LW*0.7);                      // bumper
  // doors
  rect(g,x+w*0.3,base-G*0.13,w*0.4,G*0.13,'#15141a',LW*0.8);
  line(g,x+w*0.5,base-G*0.13,x+w*0.5,base,'#555',1.5);
  g.textAlign='start';
}
DRAW.sauchiehall = function(g,W,H,G){
  const r=rng(303), base=G*0.7;
  sky(g,W,H,base);
  const tx=W*0.72, tw=Math.max(60,W*0.13), th=G*0.66;
  rect(g,tx,base-th,tw,th,'#8fa3ad',LW*0.8);
  for (let y=base-th+10;y<base;y+=14) line(g,tx,y,tx+tw,y,'#b9c9cf',1);
  for (let xx=tx+10;xx<tx+tw;xx+=14) line(g,xx,base-th,xx,base,'#7a8e98',1);
  crane(g,W*0.1,base-G*0.2,G*0.32,P.slateLL);
  const signCols=['#e0287a','#16b3c9','#f4c20d','#e8452c','#7a3fd0','#1fa35a','#ff7a1a'];
  // Every sign on the street is different: shuffle once and deal from the deck.
  const deck=['CHIPS',"LET'S GO EXPRESS",'PHONES','KEBAB','TATTOO','VAPE','BAR','CASH','NAILS','PIZZA','SALE','KARAOKE','BOOKS','HOTEL','OPEN','CAFE'];
  for (let k=deck.length-1;k>0;k--){ const j=Math.floor(r()*(k+1)); [deck[k],deck[j]]=[deck[j],deck[k]]; }
  const deal=(max=99)=>{ const k=deck.findIndex(w=>w.length<=max); return k<0?'':deck.splice(k,1)[0]; };
  // Make sure Let's Go Express gets a shopfront rather than being dealt last.
  // Same for one chippy, since the text mentions chip shop fans.
  for (const [w,at] of [["LET'S GO EXPRESS",1],['CHIPS',3]]){ deck.splice(deck.indexOf(w),1); deck.splice(at,0,w); }
  const flash=[]; let x=W<600?-2:-20, i=0, willow=false, garage=false;
  while (x<W+20){
    const w=100+r()*80, h=G*(0.42+r()*0.12), mid=x+w/2;
    let type = (!art.surroundPass && !willow && mid>W*0.4 && mid<W*0.7) ? 'willow' : (!art.surroundPass && !garage && mid>W*0.05 && mid<W*0.4) ? 'garage' : (i%3===1 ? 'glass' : 'stone');
    if (type==='garage'){ garage=true; garageFront(g,x,base,w,h,G); x+=w; i++; continue; }
    const sc=signCols[Math.floor(r()*signCols.length)];
    if (type==='stone') tenement(g,x,base,w,h,[P.stone,P.stoneL,P.stoneD][i%3],r,sc);
    else if (type==='glass'){
      rect(g,x,base-h,w,h,'#7f96a2');
      for (let y=base-h+12;y<base-G*0.14;y+=16) line(g,x,y,x+w,y,'#a9bcc4',1.5);
      for (let xx=x+12;xx<x+w;xx+=20) line(g,xx,base-h,xx,base-G*0.14,'#6d828c',1.5);
      rect(g,x,base-G*0.14,w,G*0.14,P.win,LW*0.8);
    } else {
      willow=true;
      rect(g,x,base-h,w,h,'#f2efe6');
      const sq=Math.max(6,w*0.04);
      for (let k=0;k*sq<w;k++){ g.fillStyle=k%2?P.ink:'#f2efe6'; g.fillRect(x+k*sq,base-h+sq,sq,sq); g.fillStyle=k%2?'#f2efe6':P.ink; g.fillRect(x+k*sq,base-h+sq*2,sq,sq); }
      const bw=w*0.56, bx=x+(w-bw)/2, btop=base-h*0.82, bh=h*0.5;
      g.beginPath(); g.moveTo(bx,btop+bh); g.lineTo(bx,btop+bw*0.25); g.quadraticCurveTo(bx+bw/2,btop-bw*0.1,bx+bw,btop+bw*0.25); g.lineTo(bx+bw,btop+bh); g.closePath();
      g.fillStyle=P.win; g.fill(); g.lineWidth=LW; g.strokeStyle=P.ink; g.stroke();
      g.save(); g.clip(); for (let xx=bx;xx<bx+bw;xx+=bw/7) line(g,xx,btop-bw,xx,btop+bh,'#c9cfd3',1.4); for (let y=btop;y<btop+bh;y+=bh/9) line(g,bx,y,bx+bw,y,'#c9cfd3',1.4);
      circ(g,bx+bw*0.5,btop+bh*0.35,bw*0.07,P.rose,0); g.restore();
      for (let k=0;k<6;k++){ g.fillStyle=k%2?P.ink:'#f2efe6'; g.fillRect(x+sq,base-h+sq*(4+k*2),sq,sq*2); g.fillRect(x+w-sq*2,base-h+sq*(4+k*2),sq,sq*2); }
      rect(g,x+w*0.38,base-G*0.12,w*0.24,G*0.12,P.purple,LW*0.8);
    }
    if (type!=='willow'){
      const sy=base-G*0.19, sh=G*0.055;
      rect(g,x+w*0.04,sy,w*0.92,sh,sc,LW*0.8);
      const word=deal();
      const fs=Math.min(sh*0.75,(w*0.85)/(word.length*0.62));
      g.font=`800 ${fs}px "Arial Narrow", Impact, sans-serif`; g.textAlign='center'; g.textBaseline='middle';
      g.fillStyle=(sc==='#f4c20d'||sc==='#16b3c9')?P.ink:'#ffffff'; g.fillText(word,x+w/2,sy+sh*0.55);
      if (flash.length<4 && r()<0.6) flash.push([x+w*0.04,sy,w*0.92,sh]);
      if (r()<0.55 && deck.some(w=>w.length<=5)){
        const bxs=x+w*0.86, bys=base-h*0.7, bws=Math.max(18,w*0.12), bhs=G*0.16, col=signCols[Math.floor(r()*signCols.length)];
        rect(g,bxs-2,bys+bhs*0.2,6,3,P.ink,0); rect(g,bxs+4,bys,bws,bhs,col,LW*0.8);
        const wd=deal(5); const f2=Math.min(bws*0.7,bhs/(wd.length+0.5));
        g.font=`800 ${f2}px "Arial Narrow", Impact, sans-serif`; g.fillStyle=(col==='#f4c20d'||col==='#16b3c9')?P.ink:'#ffffff';
        for (let k=0;k<wd.length;k++) g.fillText(wd[k],bxs+4+bws/2,bys+f2*(k+0.8));
        if (flash.length<6 && r()<0.4) flash.push([bxs+4,bys,bws,bhs]);
      }
    }
    x+=w; i++;
  }
  g.textAlign='start';
  const flagCols=['#e0287a','#f4c20d','#16b3c9','#ffffff','#1fa35a'];
  for (const [yy,sag] of [[G*0.1,G*0.04],[G*0.17,G*0.035]]){
    g.beginPath(); for (let xx=0;xx<=W;xx+=8){ const y=yy+Math.sin(xx/W*Math.PI)*sag; xx?g.lineTo(xx,y):g.moveTo(xx,y); } g.lineWidth=1.5; g.strokeStyle=P.ink; g.stroke();
    let k=0; for (let xx=10;xx<W;xx+=26){ const y=yy+Math.sin(xx/W*Math.PI)*sag; poly(g,[[xx-8,y],[xx+8,y],[xx,y+16]],flagCols[k++%flagCols.length],1); }
  }
  rect(g,-4,base,W+8,H,'#a39d91',0);
  for (let y=base;y<H;y+=22) line(g,0,y,W,y,'#8f897d',1);
  for (let xx=0;xx<W;xx+=40) line(g,xx,base,xx,H,'#8f897d',1);
  line(g,0,base,W,base,P.ink,LW);
  const coats=['#e8452c','#16b3c9','#f4c20d','#3f7a3a','#2d5f9a','#5b4a7a','#e0287a','#d8742a','#3e4a52','#efe6d2'];
  const hairs=[P.hair,'#8a6a3a','#c9a050','#d8d0c0','#5a2a1a'];
  /* Everyone stands on the pavement between the shopfronts (far, small) and the bottom of the view (near, big).
     The crowd is drawn in the animation layer with the walkers, the hens and the Krishnas, all sorted back to front,
     so nobody walking past at the back can end up painted over someone standing at the front. */
  const depth=G-base, at=f=>base+depth*f, hOf=fy=>G*(0.085+0.17*((fy-base)/depth));
  const crowd=[], pick=a=>a[Math.floor(r()*a.length)];
  const add=(y,draw)=>crowd.push({y,draw});
  const umbrella=(g,px,fy,ph,col)=>{ g.beginPath(); g.arc(px,fy-ph*0.98,ph*0.3,Math.PI,0); g.closePath(); g.fillStyle=col; g.fill(); g.lineWidth=LW*0.7; g.strokeStyle=P.ink; g.stroke(); line(g,px,fy-ph*0.98,px,fy-ph*0.68,P.ink,LW*0.6); };
  const n=Math.max(12,Math.round(W/30)), hx=W*0.16+G*0.36;
  for (let k=0;k<n;k++){ const px=r()*W, fy=at(0.06+r()*0.62); if (Math.abs(px-hx)<G*0.14 && fy>at(0.4) && fy<at(0.7)) continue;
    const body=pick(coats), hair=pick(hairs), umb=r()<0.3 ? pick(coats) : null;
    add(fy,g=>{ const ph=hOf(fy); person(g,px,fy,ph,{body,hair}); if (umb && !sunny()) umbrella(g,px,fy,ph,umb); }); }
  const hens=[]; for (let k=0;k<5;k++) hens.push({x:hx+(k-2)*G*0.07, y:at(0.66+(k%2)*0.05), bride:k===2, hair:hairs[(k+1)%5], k});
  { const bx=W*0.16, fy=at(0.72);
    add(fy,g=>{ const bh=hOf(fy);
      rect(g,bx-bh*0.55,fy-bh*0.28,bh*0.3,bh*0.28,'#222',LW*0.8); circ(g,bx-bh*0.4,fy-bh*0.15,bh*0.08,'#555',LW*0.5);
      person(g,bx,fy,bh,{body:'#3b3b3b',hair:'#b5532e'});
      ell(g,bx+bh*0.02,fy-bh*0.42,bh*0.13,bh*0.1,'#b07a3a',LW*0.7); line(g,bx+bh*0.1,fy-bh*0.47,bx+bh*0.38,fy-bh*0.62,P.brown,LW*1.2);
      rect(g,bx+bh*0.15,fy-bh*0.06,bh*0.42,bh*0.07,'#5a2a1a',LW*0.6); for (let k=0;k<4;k++) circ(g,bx+bh*(0.22+k*0.09),fy-bh*0.025,bh*0.016,P.mustard,0); }); }
  { const ix=W*0.86, fy=at(0.74);
    add(fy,g=>{ const ih=hOf(fy); person(g,ix,fy,ih,{body:'#3e4a52',hair:P.hair}); rect(g,ix-ih*0.1,fy-ih*0.62,ih*0.2,ih*0.3,'#d6262c',LW*0.6); rect(g,ix+ih*0.12,fy-ih*0.5,ih*0.14,ih*0.18,'#f4f1ea',LW*0.5); }); }
  /* A dropped poke of chips on the pavement: the open paper, chips spilling out across the slabs. The pigeons working it are animated. */
  const chipX=W*0.42, chipY=at(0.86), cu=hOf(chipY)*0.22;
  add(chipY-cu,g=>{ poly(g,[[chipX-cu*1.1,chipY],[chipX+cu*0.9,chipY-cu*0.15],[chipX+cu*1.2,chipY+cu*0.05],[chipX-cu*0.8,chipY+cu*0.3]],'#f4f1ea',LW*0.5);
    for (let k=0;k<9;k++){ const a=k*0.7, d=cu*(0.3+((k*37)%10)/10*1.4), x=chipX+Math.cos(a)*d, y=chipY+Math.sin(a)*d*0.25;
      line(g,x-cu*0.18,y,x+cu*0.18,y-cu*0.06,'#e8b84a',Math.max(2,cu*0.1)); } });
  const pigeons=[]; for (let k=0;k<5;k++){ const ang=k*1.3+0.4, d=cu*(1.6+(k%3)*0.7); pigeons.push({x:chipX+Math.cos(ang)*d*1.8, y:chipY+Math.sin(ang)*d*0.3+cu*0.1, u:hOf(chipY)*0.1, ph:k*1.9, dir:Math.cos(ang)>0?-1:1}); }
  /* People walking across, one lane each from the shopfronts to the front of the view. */
  const walkers=[]; for (let k=0;k<11;k++){ const y=at(0.12+k*0.08); walkers.push({v:0.02+r()*0.03, o:r()*4000, dir:k%2?1:-1, y, h:hOf(y), col:pick(coats), hair:pick(hairs)}); }
  /* On about half your visits, one of them is in a wheelchair: a different lane each time, rolling rather than hopping. */
  { const v=(Math.imul((s.seed0||1) ^ Math.imul((s.visits&&s.visits.centre)||0, 2654435761), 1103515245)>>>0);
    if (v%2===0){ const w=walkers[3+(v>>>3)%6]; w.chair=true; w.v=0.025; } }
  art.meta.saucy={flash,walkers,pigeons,hens,hOf,at,crowd};
};
/* Royal Exchange Square. The Gallery of Modern Art (the old Royal Exchange): an eight-column Corinthian portico
   with a pediment, and behind it a tall lantern tower (masonry base with clock, a ring of columns, shallow dome).
   Everything is sized from one unit so the building keeps exactly the same shape on every screen.
   In front, the Duke of Wellington on his horse. Before the ending he wears the old faded cone; in the
   dream it has blown off into a puddle; after the ending he wears yours. */
/* A feral pigeon, side on: grey-blue body, darker wing bars, a green-purple sheen at the neck, pink feet.
   peck 0..1 tips the head down to the ground. */
function pigeon(c,x,y,u,dir,peck){
  const f=v=>x+dir*v;
  line(c,f(-u*0.2),y-u*0.45,f(-u*0.25),y,'#d9787a',Math.max(1.5,u*0.12)); line(c,f(u*0.15),y-u*0.45,f(u*0.2),y,'#d9787a',Math.max(1.5,u*0.12));
  poly(c,[[f(-u*1.0),y-u*1.0],[f(-u*1.7),y-u*1.25],[f(-u*1.6),y-u*0.85]],'#5f6670',LW*0.4);
  ell(c,x,y-u*0.95,u*1.05,u*0.6,'#8f98a4',LW*0.5);
  line(c,f(-u*0.5),y-u*1.05,f(u*0.1),y-u*0.95,'#4a505a',Math.max(1.5,u*0.12)); line(c,f(-u*0.45),y-u*0.85,f(u*0.05),y-u*0.78,'#4a505a',Math.max(1.5,u*0.12));
  const hx=f(u*(0.85+0.25*peck)), hy=y-u*(1.45-1.0*peck);
  line(c,f(u*0.55),y-u*1.15,hx,hy,'#6d7b74',Math.max(3,u*0.45));
  circ(c,hx,hy,u*0.32,'#7d8794',LW*0.4); circ(c,f(u*0.95+0.25*peck*u),hy-u*0.06,u*0.07,'#e86b2a',0);
  line(c,hx+dir*u*0.28,hy+u*0.05,hx+dir*u*0.5,hy+u*0.12,'#3a3a3a',Math.max(1.5,u*0.1));
}
/* The same pigeon in flight: body level, wings beating (flap -1..1). */
function pigeonFly(c,x,y,u,dir,flap){
  const f=v=>x+dir*v;
  poly(c,[[f(-u*1.0),y],[f(-u*1.7),y-u*0.25],[f(-u*1.6),y+u*0.25]],'#5f6670',LW*0.4);
  ell(c,x,y,u*1.05,u*0.45,'#8f98a4',LW*0.5);
  for (const side of [-1,1]) poly(c,[[f(-u*0.3),y],[f(u*0.3),y],[f(-u*0.1),y-side*u*1.6*Math.max(0.25,Math.abs(flap))*(side===1?(flap>0?1:0.4):(flap<0?1:0.4))]],'#7a838f',LW*0.4);
  circ(c,f(u*1.0),y-u*0.15,u*0.3,'#7d8794',LW*0.4); line(c,f(u*1.25),y-u*0.1,f(u*1.5),y-u*0.05,'#3a3a3a',Math.max(1.5,u*0.1));
}
/* Gran's rhubarb patch, k is the scale. With the cone over it, the cone sits on the soil like a forcing pot:
   red stalks splay out from under its rim, the big leaves lie either side, and one pokes out of the top. */
function rhubarb(g,rx,ry,k,withCone){
  ell(g,rx,ry,k*0.16,k*0.03,'#5a4030',LW*0.5);
  const leaf=(x,y,rw,rh,rot)=>{ g.save(); g.translate(x,y); g.rotate(rot); ell(g,0,0,rw,rh,'#4f7a3c',LW*0.6); line(g,-rw*0.8,0,rw*0.8,0,'#3b5e2c',1.5); g.restore(); };
  if (withCone){
    for (const [dx,ex,ey] of [[-0.03,-0.13,-0.03],[0.03,0.13,-0.035],[-0.015,-0.07,-0.06],[0.02,0.08,-0.065]]) line(g,rx+k*dx,ry-k*0.005,rx+k*ex,ry+k*ey,P.rose,Math.max(2,k*0.008));
    leaf(rx-k*0.15,ry-k*0.04,k*0.06,k*0.03,-0.3); leaf(rx+k*0.15,ry-k*0.045,k*0.065,k*0.03,0.3);
    leaf(rx-k*0.09,ry-k*0.075,k*0.045,k*0.025,-0.6); leaf(rx+k*0.1,ry-k*0.08,k*0.05,k*0.025,0.6);
    cone(g,rx,ry,k*0.2);
    line(g,rx,ry-k*0.19,rx+k*0.01,ry-k*0.24,P.rose,Math.max(2,k*0.006)); leaf(rx+k*0.025,ry-k*0.255,k*0.035,k*0.02,0.4);
  } else {
    for (const o of [-0.05,-0.015,0.02,0.05]) line(g,rx+k*o*0.4,ry,rx+k*o*1.6,ry-k*0.1,P.rose,Math.max(2,k*0.008));
    leaf(rx-k*0.08,ry-k*0.11,k*0.06,k*0.035,-0.4); leaf(rx+k*0.08,ry-k*0.115,k*0.065,k*0.035,0.4); leaf(rx,ry-k*0.14,k*0.055,k*0.03,0);
  }
}
/* The fountain in Kelvingrove Park, always drawn in front of the trees behind it. */
function parkFountain(g,W,G){
  /* Kelvingrove's Stewart Memorial Fountain: a wide basin, a tiered Gothic stone tower with arches and pinnacles,
     a bowl spilling water, and the Lady of the Lake in bronze on top. */
  const fx=W*0.22, fy=G-G*0.005, fr=Math.min(W*0.2,G*0.3), stone='#c9c2b2', stoneD='#a8a090';
  ell(g,fx,fy,fr,fr*0.18,stoneD,LW*0.8); ell(g,fx,fy-fr*0.05,fr*0.9,fr*0.14,'#7ba3b4',LW*0.6);
  const tw=fr*0.36, tb=fy-fr*0.06, th=fr*0.62;
  rect(g,fx-tw/2,tb-th,tw,th,stone,LW*0.8);
  for (const k of [-1,0,1]){ const ax=fx+k*tw*0.3, aw=tw*0.18; g.beginPath(); g.moveTo(ax-aw/2,tb-th*0.15); g.lineTo(ax-aw/2,tb-th*0.62); g.lineTo(ax,tb-th*0.82); g.lineTo(ax+aw/2,tb-th*0.62); g.lineTo(ax+aw/2,tb-th*0.15); g.closePath(); g.fillStyle='#5c5a55'; g.fill(); g.lineWidth=LW*0.5; g.strokeStyle=P.ink; g.stroke(); }
  for (const k of [-1,1]){ const px=fx+k*tw*0.5; rect(g,px-fr*0.025,tb-th-fr*0.04,fr*0.05,th+fr*0.04,stoneD,LW*0.5); poly(g,[[px-fr*0.035,tb-th-fr*0.04],[px,tb-th-fr*0.2],[px+fr*0.035,tb-th-fr*0.04]],stoneD,LW*0.5); }
  ell(g,fx,tb-th,fr*0.42,fr*0.07,stone,LW*0.7);
  const t2=tb-th, w2=tw*0.55, h2=fr*0.32; rect(g,fx-w2/2,t2-h2,w2,h2,stone,LW*0.7);
  for (const k of [-1,1]) poly(g,[[fx+k*w2*0.5-fr*0.025,t2-h2],[fx+k*w2*0.5,t2-h2-fr*0.14],[fx+k*w2*0.5+fr*0.025,t2-h2]],stoneD,LW*0.5);
  ell(g,fx,t2-h2,fr*0.2,fr*0.04,stone,LW*0.6);
  const ly=t2-h2, lh=fr*0.34, bronze='#4f6658';
  poly(g,[[fx-lh*0.14,ly],[fx-lh*0.08,ly-lh*0.7],[fx+lh*0.08,ly-lh*0.7],[fx+lh*0.14,ly]],bronze,LW*0.6);
  circ(g,fx,ly-lh*0.8,lh*0.1,bronze,LW*0.5); line(g,fx+lh*0.06,ly-lh*0.62,fx+lh*0.2,ly-lh*0.9,bronze,Math.max(2,lh*0.05));
  g.strokeStyle='rgba(255,255,255,0.85)'; g.lineWidth=LW*0.7;
  for (const d of [-1,1]){ g.beginPath(); g.moveTo(fx+d*fr*0.4,tb-th); g.quadraticCurveTo(fx+d*fr*0.66,tb-th*0.85,fx+d*fr*0.72,fy-fr*0.06); g.stroke();
    g.beginPath(); g.moveTo(fx+d*fr*0.18,t2-h2); g.quadraticCurveTo(fx+d*fr*0.34,t2-h2*0.6,fx+d*fr*0.38,t2+fr*0.02); g.stroke(); }
}
function fadedCone(g,x,y,h){ const o=P.cone; P.cone='#e7c2a6'; cone(g,x,y,h); P.cone=o; }
/* The old cone, knocked over on the ground: same size as the one on the Duke, lying on its side, point away from the plinth. */
function fadedConeDown(g,x,y,h){ g.save(); g.translate(x,y-h*0.3); g.rotate(1.35); fadedCone(g,0,h*0.3,h); g.restore(); }
function goma(g,W,base,u){
  const sand='#d8ceb6', sandL='#e6dcc6', sandD='#c3b89c', cx=W/2;
  // lantern tower, behind
  const tb=base-u*0.42, tw=u*0.34;
  rect(g,cx-tw/2,tb-u*0.14,tw,u*0.14,sandD,LW*0.8);
  for (let k=1;k<4;k++) line(g,cx-tw/2,tb-u*0.035*k,cx+tw/2,tb-u*0.035*k,'#b0a58a',1);
  circ(g,cx,tb-u*0.07,u*0.04,'#f4f1ea',LW*0.6); line(g,cx,tb-u*0.07,cx,tb-u*0.098,P.ink,1.5); line(g,cx,tb-u*0.07,cx+u*0.02,tb-u*0.07,P.ink,1.5);
  const dw=u*0.27, db=tb-u*0.14, dh=u*0.17;
  rect(g,cx-dw/2,db-dh,dw,dh,'#4a4540',LW*0.6);
  for (let k=0;k<6;k++){ const x=cx-dw/2+dw*(k+0.5)/6; rect(g,x-u*0.012,db-dh,u*0.024,dh,sandL,LW*0.5); }
  rect(g,cx-dw/2-u*0.015,db-dh-u*0.025,dw+u*0.03,u*0.025,sandL,LW*0.6);
  g.beginPath(); g.moveTo(cx-dw/2,db-dh-u*0.025); g.bezierCurveTo(cx-dw/2,db-dh-u*0.09,cx-u*0.03,db-dh-u*0.07,cx,db-dh-u*0.12); g.bezierCurveTo(cx+u*0.03,db-dh-u*0.07,cx+dw/2,db-dh-u*0.09,cx+dw/2,db-dh-u*0.025); g.closePath();
  g.fillStyle='#6f7f78'; g.fill(); g.lineWidth=LW*0.7; g.strokeStyle=P.ink; g.stroke();
  line(g,cx,db-dh-u*0.12,cx,db-dh-u*0.16,P.ink,2); circ(g,cx,db-dh-u*0.165,u*0.008,P.brass,0);
  // main block with wings
  const bw=u*2.2, bx=cx-bw/2, bh=u*0.42, top=base-bh;
  rect(g,bx,top,bw,bh,sand,LW);
  rect(g,bx-u*0.01,top-u*0.03,bw+u*0.02,u*0.03,sandL,LW*0.6);
  for (const side of [-1,1]) for (let r=0;r<2;r++) for (let k=0;k<3;k++){
    const ww=u*0.09, wh=u*0.12, x = side<0 ? bx+u*(0.07+k*0.17) : bx+bw-u*(0.07+k*0.17)-ww, y=top+u*(0.06+r*0.18);
    rect(g,x-u*0.01,y-u*0.012,ww+u*0.02,u*0.012,sandL,LW*0.4); rect(g,x,y,ww,wh,P.win,LW*0.6); }
  // portico: eight Corinthian columns, entablature, pediment
  const pw=u*1.0, px=cx-pw/2, colTop=top+u*0.02;
  rect(g,px,colTop,pw,base-colTop,'#3e3934',0);
  const n=8, cw=u*0.06;
  for (let k=0;k<n;k++){ const x=px+cw/2+k*(pw-cw)/(n-1);
    rect(g,x-cw/2,colTop+u*0.03,cw,base-colTop-u*0.05,'#f0e8d4',LW*0.6);
    for (let f=1;f<3;f++) line(g,x-cw/2+cw*f/3,colTop+u*0.04,x-cw/2+cw*f/3,base-u*0.03,'#d8cfb8',1);
    rect(g,x-cw*0.75,colTop+u*0.012,cw*1.5,u*0.022,sandL,LW*0.5); rect(g,x-cw*0.7,base-u*0.03,cw*1.4,u*0.015,sandL,LW*0.4); }
  const et=colTop-u*0.06; rect(g,px-u*0.02,et,pw+u*0.04,u*0.06,sandL,LW*0.8);
  poly(g,[[px-u*0.04,et],[cx,et-u*0.15],[px+pw+u*0.04,et]],sandL,LW);
  poly(g,[[px+u*0.05,et-u*0.012],[cx,et-u*0.13],[px+pw-u*0.05,et-u*0.012]],'#cfd6d8',LW*0.5);
  for (let k=0;k<14;k++){ const fx=px+u*0.12+((k*0.37)%1)*(pw-u*0.24), fy=et-u*0.02-((k*0.61)%1)*u*0.08*(1-Math.abs(fx-cx)/(pw/2)); g.fillStyle=['#f4f1ea','#9fc3d6','#e8c160'][k%3]; g.fillRect(fx,fy,u*0.012,u*0.012); }
  for (let k=0;k<3;k++) rect(g,px-u*0.03*(k+1),base-u*0.012*(3-k),pw+u*0.06*(k+1),u*0.012,'#cfc4ab',LW*0.4);
}
DRAW.duke = function(g,W,H,G){
  const base=G*0.6, won = s.screen==='ending' && s.ending && s.ending.kind==='duke', dream = !!s.f.dukeDream;
  sky(g,W,H,base);
  const u=Math.min(W/2.35, G*0.55);
  goma(g,W,base,u);
  rect(g,-4,base,W+8,H,'#9a948a',LW);
  for (let y=base+G*0.04;y<H;y+=G*0.06) line(g,0,y,W,y,'#8a847a',1);
  for (let x=0;x<W;x+=G*0.12) line(g,x,base,x+(x-W/2)*0.3,H,'#8a847a',1);
  const cx=W*0.5, pb=G*0.98, ph=G*0.17, pwid=G*0.2;
  rect(g,cx-pwid/2-8,pb-G*0.03,pwid+16,G*0.03,'#77726a',LW*0.7);
  rect(g,cx-pwid/2,pb-ph,pwid,ph-G*0.03,'#8f8a80',LW*0.8);
  rect(g,cx-pwid/2-5,pb-ph-G*0.018,pwid+10,G*0.022,'#77726a',LW*0.7);
  const ht=pb-ph-G*0.018, hs=G*0.24, br='#3d4c42', brL='#526456';
  for (const [x1,x2] of [[-0.28,-0.3],[-0.18,-0.2],[0.24,0.25]]) line(g,cx+hs*x1,ht-hs*0.45,cx+hs*x2,ht,br,hs*0.055);
  line(g,cx+hs*0.33,ht-hs*0.45,cx+hs*0.44,ht-hs*0.28,br,hs*0.055); line(g,cx+hs*0.44,ht-hs*0.28,cx+hs*0.41,ht-hs*0.16,br,hs*0.05);
  poly(g,[[cx-hs*0.34,ht-hs*0.62],[cx-hs*0.46,ht-hs*0.45],[cx-hs*0.44,ht-hs*0.26],[cx-hs*0.38,ht-hs*0.42]],br,LW*0.6);
  ell(g,cx,ht-hs*0.56,hs*0.38,hs*0.15,br,LW*0.8);
  poly(g,[[cx+hs*0.2,ht-hs*0.64],[cx+hs*0.36,ht-hs*0.96],[cx+hs*0.47,ht-hs*0.92],[cx+hs*0.38,ht-hs*0.5]],br,LW*0.8);
  poly(g,[[cx+hs*0.38,ht-hs*0.99],[cx+hs*0.6,ht-hs*0.83],[cx+hs*0.56,ht-hs*0.76],[cx+hs*0.39,ht-hs*0.86]],br,LW*0.8);
  ell(g,cx-hs*0.05,ht-hs*0.62,hs*0.12,hs*0.03,brL,0);
  poly(g,[[cx-hs*0.02,ht-hs*0.66],[cx+hs*0.12,ht-hs*0.66],[cx+hs*0.09,ht-hs*0.36],[cx+hs*0.02,ht-hs*0.36]],br,LW*0.7);
  poly(g,[[cx-hs*0.07,ht-hs*0.66],[cx-hs*0.05,ht-hs*1.06],[cx+hs*0.1,ht-hs*1.06],[cx+hs*0.11,ht-hs*0.66]],br,LW*0.8);
  poly(g,[[cx-hs*0.05,ht-hs*1.04],[cx-hs*0.16,ht-hs*0.72],[cx-hs*0.07,ht-hs*0.7]],brL,LW*0.6);
  circ(g,cx+hs*0.03,ht-hs*1.14,hs*0.065,br,LW*0.7);
  if (won) cone(g,cx+hs*0.03,ht-hs*1.17,hs*0.3);
  else if (!dream) fadedCone(g,cx+hs*0.03,ht-hs*1.17,hs*0.3);
  if (won || dream){ ell(g,cx+pwid*0.95,pb+G*0.004,hs*0.3,G*0.012,'#6f7880',0); fadedConeDown(g,cx+pwid*0.8,pb,hs*0.3); }
  art.meta.duke = won ? {cx,pb,ht,hs,pwid,G} : null;
  if (!won){
    /* The GoMA goths, on the gallery steps as ever. */
    const gs=Math.min(W/2.35,G*0.55);
    for (let k=0;k<8;k++){ const gx=W/2+(k-3.5)*gs*0.12+((k*37)%5-2)*gs*0.01, gh=G*(0.1+((k*13)%3)*0.008);
      person(g,gx,G*0.6-((k*7)%3)*G*0.006,gh,{body:k%3===1?'#2a1f33':'#141417',hair:k%4===2?'#7a1f3a':'#0d0d10',skin:'#efe6e0'}); }
    person(g,W*0.12,G*0.97,G*0.21,{body:P.teal}); person(g,W*0.88,G*0.96,G*0.2,{body:P.rose}); }
};
/* The hen party's pyramid against the plinth: four on the bottom, three in the middle, the bride on top
   reaching for you; the auntie up on the plinth holding the tail; you standing on the horse. It wobbles. */
function animDuke(c,W,H,ts){
  const m=art.meta.duke; if (!m) return;
  const {cx,pb,ht,hs,pwid,G}=m, moving = FX.on && !reduceMotion;
  const wob = (row,k) => moving ? Math.sin(ts/260 + row*1.3 + k*0.7)*G*0.004*(row+1) : 0;
  const pinks=['#e58aa8','#f2b8c8','#d9668c','#c4507a'], h=G*0.19, step=h*0.72, sp=h*0.36, px=cx-pwid*0.5-h*0.14;
  const hen=(x,feet,hh,col,k,bride)=>{ const goth = col==='goth';
    person(c,x,feet,hh,{woman:bride?true:undefined,body:bride?'#f6f2ea':goth?'#141417':col,hair:goth?'#0d0d10':['#2b211b','#c9a050','#5a2a1a','#8a6a3a'][k%4],skin:goth?'#efe6e0':P.skin});
    if (!goth) line(c,x-hh*0.1,feet-hh*0.64,x+hh*0.11,feet-hh*0.36,bride?'#e58aa8':'#f6f2ea',Math.max(2,hh*0.035));
    if (bride) poly(c,[[x-hh*0.1,feet-hh*0.9],[x+hh*0.1,feet-hh*0.9],[x+hh*0.18,feet-hh*0.5],[x-hh*0.18,feet-hh*0.5]],'rgba(255,255,255,0.55)',0); };
  const rows=[4,3];
  rows.forEach((n,row)=>{ for (let k=0;k<n;k++){ const x=px-(n-1-k)*sp-row*sp*0.5+wob(row,k), feet=pb-row*step;
    hen(x,feet,h,(k+row)%2 ? 'goth' : pinks[(k+row)%pinks.length],k+row*4,false);
    line(c,x-h*0.12,feet-h*0.62,x-h*0.2,feet-h*0.48,P.ink,1.5); line(c,x+h*0.12,feet-h*0.62,x+h*0.2,feet-h*0.48,P.ink,1.5); } });
  const bx=px-sp*1.5+wob(2,0), bfeet=pb-2*step;
  hen(bx,bfeet,h,'#fff',9,true);
  line(c,bx+h*0.12,bfeet-h*0.62,cx-hs*0.08,ht-hs*0.66,P.skin,Math.max(2,h*0.05));
  const ax=cx-hs*0.62, ah=G*0.15;
  hen(ax+wob(1,5)*0.5,ht,ah,'#9a4a7a',6,false);
  line(c,ax+ah*0.12,ht-ah*0.55,cx-hs*0.42,ht-hs*0.45,P.skin,Math.max(2,ah*0.05));
  const yx=cx-hs*0.2, yh=hs*0.55, yf=ht-hs*0.6+(moving?Math.sin(ts/300)*G*0.003:0);
  person(c,yx,yf,yh,{body:'#5b6d7a'});
  line(c,yx+yh*0.1,yf-yh*0.62,cx+hs*0.0,ht-hs*1.2,P.skin,Math.max(2,yh*0.06));
}
DRAW.bowls = function(g,W,H,G){
  const base=G*0.74;
  sky(g,W,H,base);
  g.beginPath(); g.moveTo(-10,base-G*0.06); g.quadraticCurveTo(W*0.35,base-G*0.2,W*0.7,base-G*0.1); g.quadraticCurveTo(W*0.9,base-G*0.05,W+10,base-G*0.12); g.lineTo(W+10,base); g.lineTo(-10,base); g.closePath();
  g.fillStyle=P.greenD; g.fill(); g.lineWidth=LW*0.8; g.strokeStyle=P.ink; g.stroke();
  for (let k=0;k<4;k++){ const x=W*(0.08+k*0.08), y=base-G*(0.12+k*0.01); rect(g,x,y-G*0.08,G*0.07,G*0.08,P.stoneD,LW*0.5); poly(g,[[x-3,y-G*0.08],[x+G*0.035,y-G*0.12],[x+G*0.07+3,y-G*0.08]],P.slate,LW*0.5); }
  const cx=W*0.5, cw=Math.min(W*0.5,G*0.9), ch=G*0.2;
  rect(g,cx-cw/2,base-ch,cw,ch,'#efebe0');
  poly(g,[[cx-cw/2-8,base-ch],[cx-cw/2+cw*0.08,base-ch-G*0.08],[cx+cw/2-cw*0.08,base-ch-G*0.08],[cx+cw/2+8,base-ch]],P.slate);
  for (let k=0;k<5;k++) rect(g,cx-cw/2+cw*(0.08+k*0.18),base-ch*0.75,cw*0.1,ch*0.4,P.lit,LW*0.6);
  rect(g,cx-cw*0.05,base-ch*0.62,cw*0.1,ch*0.62,P.navy,LW*0.7);
  const fx=cx+cw/2+W*0.06; rect(g,fx-2,base-G*0.42,4,G*0.42,P.slateL,LW*0.5);
  rect(g,fx+2,base-G*0.42,G*0.12,G*0.075,'#1d5fb3',LW*0.6); line(g,fx+2,base-G*0.42,fx+2+G*0.12,base-G*0.345,'#ffffff',G*0.012); line(g,fx+2,base-G*0.345,fx+2+G*0.12,base-G*0.42,'#ffffff',G*0.012);
  rect(g,-4,base,W+8,G-base,'#5c9a3e',LW*0.8);
  for (let x=0;x<W;x+=Math.max(34,W*0.06)) rect(g,x,base,Math.max(34,W*0.06)/2,G-base,'#67a845',0);
  for (const [bx,by,c] of [[0.3,0.4,'#2b2b2b'],[0.36,0.55,'#2b2b2b'],[0.62,0.45,'#2b2b2b'],[0.55,0.6,P.white]]) ell(g,W*bx,base+(G-base)*by,G*0.012,G*0.008,c,LW*0.3);
  rect(g,-4,G,W+8,H,'#4a4f56',LW);
  g.strokeStyle='#e8e4d8'; g.lineWidth=3; for (let x=W*0.05;x<W;x+=W*0.16){ g.beginPath(); g.moveTo(x,G+G*0.02); g.lineTo(x+W*0.05,H); g.stroke(); }
  const ry=G-G*0.005, rh=G*0.09;
  for (let x=-6;x<W;x+=G*0.035) rect(g,x,ry-rh,G*0.008,rh,'#2f5a3a',0);
  rect(g,-4,ry-rh,W+8,G*0.012,'#2f5a3a',0); rect(g,-4,ry-rh*0.35,W+8,G*0.01,'#2f5a3a',0);
  /* The president's space: a painted bay by the clubhouse door, with the cone in it once it's back. */
  const tz=G*0.84; rect(g,-4,tz,W+8,G-tz+2,'#4a4f56',LW*0.8);
  const bx=W*0.5, bw=Math.min(W*0.34,G*0.6), by=tz+G*0.012, bd=G-tz-G*0.02;
  g.strokeStyle='#f1ecdd'; g.lineWidth=4;
  g.beginPath(); g.moveTo(bx-bw/2,by); g.lineTo(bx-bw/2-bw*0.1,by+bd); g.moveTo(bx+bw/2,by); g.lineTo(bx+bw/2+bw*0.1,by+bd); g.moveTo(bx-bw/2,by); g.lineTo(bx+bw/2,by); g.stroke();
  const fs=Math.max(10,Math.min(bw/7.5,G*0.06));
  g.save(); g.translate(bx,by+bd*0.45); g.scale(1,0.55); g.font=`800 ${fs}px "Arial Narrow", Impact, sans-serif`; g.textAlign='center'; g.textBaseline='middle'; g.fillStyle='#f1ecdd'; g.fillText('PRESIDENT',0,0); g.restore(); g.textAlign='start';
  if (s.f.coneReturned) cone(g,bx+bw*0.32,by+bd*0.95,G*0.13);
};
DRAW.close = function(g,W,H,G){
  const dado=G*0.55;
  rect(g,-4,-4,W+8,dado+4,'#ece4cc',0);
  for (let y=dado;y<G;y+=G*0.06) for (let x=0;x<W;x+=G*0.06){ rect(g,x,y,G*0.06,G*0.06,((x+y)/(G*0.06))%2<1?'#3f7a5a':'#4c8a68',1); }
  rect(g,-4,dado-G*0.03,W+8,G*0.03,'#8c3a2e',LW*0.7);
  for (let x=0;x<W;x+=G*0.05) rect(g,x,dado-G*0.03,G*0.025,G*0.03,'#e2c25a',0);
  rect(g,-4,G,W+8,H,'#b9b3a6',LW);
  const sx=W*0.62, stepW=(W-sx)/7, stepH=G*0.06;
  for (let k=0;k<7;k++) rect(g,sx+k*stepW,G-(k+1)*stepH,W-sx-k*stepW+8,stepH,k%2?'#a9a293':'#b9b3a6',LW*0.6);
  line(g,sx,G-stepH*1.5,W,G-stepH*8.5,P.brown,LW*1.6);
  const dx=W*0.14, dw=Math.min(W*0.3,G*0.4), dh=G*0.72;
  rect(g,dx-8,G-dh-8,dw+16,dh+8,'#efe8d2');
  rect(g,dx,G-dh,dw,dh,'#2f4f6f');
  for (let k=0;k<2;k++) rect(g,dx+dw*0.12,G-dh+dh*(0.1+k*0.45),dw*0.76,dh*0.36,shade('#2f4f6f',0.15),LW*0.6);
  rect(g,dx+dw*0.3,G-dh*0.55,dw*0.4,dh*0.05,P.brass,LW*0.5);
  rect(g,dx+dw*0.38,G-dh*0.78,dw*0.24,dh*0.04,P.brass,LW*0.5);
  circ(g,dx+dw*0.82,G-dh*0.5,dw*0.04,P.brass,LW*0.5);
  const lx=W*0.5; line(g,lx,0,lx,G*0.12,P.ink,2); ell(g,lx,G*0.15,G*0.06,G*0.035,'#f6f1dc',LW*0.6);
  const grd=g.createRadialGradient(lx,G*0.15,4,lx,G*0.15,G*0.5); grd.addColorStop(0,'rgba(255,245,200,0.35)'); grd.addColorStop(1,'rgba(255,245,200,0)'); g.fillStyle=grd; g.fillRect(0,0,W,G);
};
DRAW.kgout = function(g,W,H,G){
  /* Composed to fit the visible gap: towers no higher than about half-way up the scene, building standing on the lawn. */
  const base=G*0.92, r=rng(404);
  sky(g,W,H,base);
  const bw=Math.min(W*1.05,G*1.5), bx=W/2-bw/2, bh=G*0.17, top=base-bh;
  for (const side of [-1,1]) for (let k=0;k<3;k++){ const tx=W/2+side*(bw*0.5+G*(0.04+k*0.09)), tr=G*(0.07+r()*0.03); rect(g,tx-tr*0.12,base-tr*0.9,tr*0.24,tr*0.9,P.brown,LW*0.5); circ(g,tx,base-tr*1.25,tr,k%2?P.greenD:P.leaf,LW*0.7); }
  rect(g,bx,top,bw,bh,P.stone);
  for (const [fx,fw] of [[0.0,0.16],[0.84,0.16]]){ rect(g,bx+bw*fx,base-G*0.22,bw*fw,G*0.22,P.stoneL); poly(g,[[bx+bw*fx-4,base-G*0.22],[bx+bw*(fx+fw/2),base-G*0.27],[bx+bw*(fx+fw)+4,base-G*0.22]],P.slate); }
  const tw=bw*0.07;
  for (const fx of [0.36,0.64]){ const x=bx+bw*fx-tw/2;
    rect(g,x,base-G*0.29,tw,G*0.29,P.stoneD); rect(g,x-tw*0.15,base-G*0.305,tw*1.3,G*0.02,shade(P.stoneD,0.2),LW*0.7);
    poly(g,[[x-tw*0.1,base-G*0.305],[x+tw/2,base-G*0.37],[x+tw*1.1,base-G*0.305]],P.slate); rect(g,x+tw*0.25,base-G*0.27,tw*0.5,G*0.05,P.win,LW*0.5); }
  for (let k=0;k<12;k++){ const x=bx+bw*(0.04+k*0.08); if (Math.abs(k-5.5)<1) continue; rrect(g,x,top+bh*0.18,bw*0.04,bh*0.3,6,P.win,LW*0.5); rrect(g,x,top+bh*0.58,bw*0.04,bh*0.3,6,P.win,LW*0.5); }
  /* From the Argyle Street side: the path runs straight up to the arched entrance. */
  const ax=W/2, aw=bw*0.12;
  g.beginPath(); g.moveTo(ax-aw/2,base); g.lineTo(ax-aw/2,base-bh*0.55); g.arc(ax,base-bh*0.55,aw/2,Math.PI,0); g.lineTo(ax+aw/2,base); g.closePath(); g.fillStyle=P.win; g.fill(); g.lineWidth=LW; g.strokeStyle=P.ink; g.stroke();
  rect(g,bx-6,top-G*0.02,bw+12,G*0.02,shade(P.stone,0.25),LW*0.7);
  rect(g,-4,base,W+8,H,P.grass,LW*0.8);
  g.beginPath(); g.moveTo(ax-aw*0.6,base); g.lineTo(ax+aw*0.6,base); g.lineTo(ax+aw*2.9,H); g.lineTo(ax-aw*2.9,H); g.closePath(); g.fillStyle=P.path; g.fill(); g.lineWidth=LW*0.6; g.strokeStyle=P.ink; g.stroke();
};
DRAW.kghall = function(g,W,H,G){
  rect(g,-4,-4,W+8,H+8,'#e4d6bb',0);
  const aw=Math.max(80,W*0.16);
  for (let x=-aw*0.3;x<W;x+=aw){ g.beginPath(); g.moveTo(x,G*0.75); g.lineTo(x,G*0.32); g.arc(x+aw/2,G*0.32,aw/2,Math.PI,0); g.lineTo(x+aw,G*0.75); g.fillStyle='#d2c0a0'; g.fill(); g.lineWidth=LW*0.6; g.strokeStyle=P.ink; g.stroke(); }
  rect(g,-4,G*0.48,W+8,G*0.03,P.stoneD,LW*0.6);
  for (let x=0;x<W;x+=14) rect(g,x,G*0.51,8,G*0.04,'#c7b18a',LW*0.3);
  const ox=W*0.5, ow=Math.min(W*0.36,G*0.55);
  rect(g,ox-ow/2,G*0.3,ow,G*0.42,P.woodD,LW);
  for (let k=0;k<15;k++){ const px=ox-ow/2+ow*(0.05+k*0.064), ph=G*(0.12+Math.sin(k/14*Math.PI)*0.16); rect(g,px,G*0.68-ph,ow*0.045,ph,P.mustard,LW*0.4); ell(g,px+ow*0.0225,G*0.68-ph,ow*0.022,G*0.008,shade(P.mustard,0.3),0); }
  const sx=W*0.66, sy=G*0.5, sw=Math.min(W*0.3,G*0.42);
  if (!art.surroundPass){   /* one Spitfire, one Sir Roger: on the stage only */
  line(g,sx,0,sx+sw*0.1,sy,P.ink,1.5); line(g,sx+sw*0.7,0,sx+sw*0.6,sy,P.ink,1.5);
  ell(g,sx+sw*0.35,sy+sw*0.08,sw*0.42,sw*0.06,'#6f7e62',LW*0.7);
  poly(g,[[sx+sw*0.2,sy+sw*0.08],[sx+sw*0.35,sy-sw*0.12],[sx+sw*0.55,sy-sw*0.12],[sx+sw*0.5,sy+sw*0.08]],'#6f7e62',LW*0.6);
  poly(g,[[sx+sw*0.2,sy+sw*0.1],[sx+sw*0.35,sy+sw*0.32],[sx+sw*0.55,sy+sw*0.32],[sx+sw*0.5,sy+sw*0.1]],'#7f8d70',LW*0.6);
  circ(g,sx+sw*0.42,sy-sw*0.03,sw*0.05,'#1d3f8a',LW*0.4); circ(g,sx+sw*0.42,sy-sw*0.03,sw*0.025,'#c0282a',0);
  }
  rect(g,-4,G*0.75,W+8,H,'#9a6b45',LW);
  for (let x=0;x<W;x+=40) line(g,x,G*0.75,x-20,H,'#8a5d3a',1.2);
  const ex=W*0.17, ey=G*0.96, eu=Math.min(G*0.36,W*0.32);
  if (!art.surroundPass){
  /* The hanging heads above Sir Roger: shown from a distance as pale shapes on wires (the faces are the artist's, so they aren't drawn). */
  for (let k=0;k<11;k++){ const hx=ex+eu*(-0.75+k*0.16)+((k*37)%7-3)*eu*0.02, hy=G*(0.26+((k*53)%9)/9*0.2), hr=eu*(0.075+((k*29)%4)*0.01);
    line(g,hx,0,hx,hy-hr*1.2,'#6b6355',1); ell(g,hx,hy,hr*0.85,hr*1.15,['#efe7d6','#e6dccb','#f4efe4'][k%3],LW*0.5); }
  ell(g,ex,ey-eu*0.52,eu*0.42,eu*0.26,'#8f8f8f',LW*0.8);
  for (const dx of [-0.3,-0.12,0.14,0.3]) rect(g,ex+eu*dx-eu*0.06,ey-eu*0.4,eu*0.12,eu*0.38,'#8f8f8f',LW*0.6);
  circ(g,ex+eu*0.42,ey-eu*0.66,eu*0.2,'#8f8f8f',LW*0.8);
  poly(g,[[ex+eu*0.5,ey-eu*0.58],[ex+eu*0.62,ey-eu*0.3],[ex+eu*0.56,ey-eu*0.1],[ex+eu*0.5,ey-eu*0.3]],'#8f8f8f',LW*0.6);
  ell(g,ex+eu*0.3,ey-eu*0.7,eu*0.14,eu*0.18,'#7d7d7d',LW*0.6);
  }
  rect(g,ex-eu*0.65,ey,eu*1.3,eu*0.06,P.woodD,LW*0.6);
  /* An empty plinth in the corner, waiting. Once you've left the cone here, it's on it. */
  { const px=W*0.84, pw=G*0.1, pt=ey-G*0.14; rect(g,px-pw/2-3,pt-G*0.012,pw+6,G*0.012,'#e2dccb',LW*0.6); rect(g,px-pw/2,pt,pw,ey-pt,'#f1ece0',LW*0.7); rect(g,px-pw/2-4,ey-G*0.012,pw+8,G*0.012,'#e2dccb',LW*0.6);
    if (s.f.coneMuseum) cone(g,px,pt-G*0.012,G*0.12); }
  art.meta.hall = {floor:G*0.995, G};
};
DRAW.kgdali = function(g,W,H,G){
  rect(g,-4,-4,W+8,H+8,'#1c2433',0);
  const fx=W*0.55, fy=G*0.1, fh=G*0.62, fw=Math.min(W*0.2,G*0.24);
  const grd=g.createRadialGradient(fx,fy+fh*0.5,10,fx,fy+fh*0.5,G*0.9); grd.addColorStop(0,'rgba(255,236,190,0.55)'); grd.addColorStop(1,'rgba(255,236,190,0)'); g.fillStyle=grd; g.fillRect(0,0,W,H);
  poly(g,[[fx,fy],[fx+fw,fy+G*0.08],[fx+fw,fy+fh-G*0.08],[fx,fy+fh]],P.brass,LW);
  poly(g,[[fx+fw*0.1,fy+fh*0.04],[fx+fw*0.92,fy+G*0.1],[fx+fw*0.92,fy+fh-G*0.1],[fx+fw*0.1,fy+fh*0.96]],'#2a2620',LW*0.6);
  rect(g,-4,G*0.85,W+8,H,'#2c3446',LW);
  rect(g,W*0.25,G*0.8,W*0.5,G*0.05,P.woodD,LW*0.7);
  const r=rng(707), folk=[];
  for (let k=0;k<6;k++) folk.push([W*(0.08+k*0.15)+r()*20, G*(0.97+r()*0.03), G*(0.32+r()*0.06), shade(['#5b4a7a','#3e4a52','#6b5b4b','#2f5a3a'][k%4],0.3)]);
  art.meta.dali = {folk, fx, fy, fh, fw, G};
};
/* The Dalí room, live. The onlookers stand with their backs to us looking up at it. If it forgives you, the painting
   blazes with light. If it judges you, they all turn round at once and point. */
function animDali(c,W,H,ts){
  const m=art.meta.dali; if (!m) return;
  const out = s.screen==='game' && s.scene==='kgdali' && s.f.daliVisit===s.visits.kgdali ? s.f.daliOut : null, moving=FX.on && !reduceMotion;
  if (out && art.daliKey!==s.t+out){ art.daliKey=s.t+out; art.daliT0=ts; }
  const el = out ? (ts-art.daliT0)/1000 : 0;
  if (out==='heal'){
    const k=Math.min(1,el/2.5), pulse = moving ? 0.85+0.15*Math.sin(ts/600) : 1, cx=m.fx+m.fw*0.5, cy=m.fy+m.fh*0.45;
    const gl=c.createRadialGradient(cx,cy,10,cx,cy,m.G*1.1); gl.addColorStop(0,`rgba(255,244,210,${0.75*k*pulse})`); gl.addColorStop(0.4,`rgba(255,226,150,${0.3*k*pulse})`); gl.addColorStop(1,'rgba(255,226,150,0)');
    c.fillStyle=gl; c.fillRect(0,0,W,H);
    c.save(); c.globalAlpha=0.22*k*pulse; c.fillStyle='#fff6dc';
    for (let i=0;i<9;i++){ const a=-Math.PI/2+(i-4)*0.22+(moving?Math.sin(ts/2400+i)*0.03:0); c.beginPath(); c.moveTo(cx,cy); c.lineTo(cx+Math.cos(a-0.04)*m.G*1.4,cy+Math.sin(a-0.04)*m.G*1.4); c.lineTo(cx+Math.cos(a+0.04)*m.G*1.4,cy+Math.sin(a+0.04)*m.G*1.4); c.closePath(); c.fill(); }
    c.restore();
  }
  const turn = out==='judge' ? Math.min(1, Math.max(0,(el-0.4)/0.5)) : 0;
  m.folk.forEach(([px,py,ph,body],k)=>{
    const lag = out==='judge' ? Math.min(1,Math.max(0,(el-0.4-k*0.06)/0.45)) : 0;
    person(c,px,py,ph,{body,hair:'#1a1612',id:'dali'+k});
    const hx=px, hy=py-ph*0.82, hr=ph*0.115;
    if (lag<0.5){ circ(c,hx,hy,hr,'#1a1612',LW*0.6); }   /* the backs of their heads */
    else { /* facing you: wide eyes, and a hand thrust out towards you */
      c.fillStyle='#fff'; c.beginPath(); c.arc(hx-hr*0.35,hy,hr*0.2,0,Math.PI*2); c.arc(hx+hr*0.35,hy,hr*0.2,0,Math.PI*2); c.fill();
      c.fillStyle='#111'; c.beginPath(); c.arc(hx-hr*0.35,hy+hr*0.04,hr*0.09,0,Math.PI*2); c.arc(hx+hr*0.35,hy+hr*0.04,hr*0.09,0,Math.PI*2); c.fill();
      ell(c,hx,hy+hr*0.5,hr*0.15,hr*0.1,'#2a0a0a',0);
      /* the arm swings up and out, aimed at you, down at the front of the room */
      const reach=Math.min(1,(lag-0.5)*2), side = px < W/2 ? 1 : -1, sx=px+side*ph*0.13, sy=py-ph*0.6;
      const tx=W*0.5, ty=m.G*1.25, d=Math.hypot(tx-sx,ty-sy), ux=(tx-sx)/d, uy=(ty-sy)/d, len=ph*0.42*reach;
      const ex=sx+ux*len, ey=sy+uy*len-ph*0.12*reach;
      const sk=look('dali'+k).skin;
      line(c,sx,sy,ex,ey,body,Math.max(4,ph*0.07));
      circ(c,ex,ey,ph*0.04,sk,LW*0.5); line(c,ex,ey,ex+ux*ph*0.09,ey+uy*ph*0.09-ph*0.02,sk,Math.max(3,ph*0.028)); }
  });
  if (out==='judge'){ c.fillStyle=`rgba(90,0,0,${0.35*turn})`; c.fillRect(0,0,W,H); }
}
/* The back green at Gran's: bins, a folded washing line, the rhubarb, and Gerry looking at the bins.
   Only drawn for The Whole Story. Late afternoon after rain, low gold light. */
DRAW.backgreen = function(g,W,H,G){
  const hz=G*0.5;
  const sk=g.createLinearGradient(0,0,0,hz); sk.addColorStop(0,'#b9b7a6'); sk.addColorStop(0.6,'#e8cf98'); sk.addColorStop(1,'#f3d9a0');
  g.fillStyle=sk; g.fillRect(0,0,W,hz+2);
  ell(g,W*0.72,hz*0.78,G*0.07,G*0.07,'#fbe6b4',0);
  for (const [x,y,w] of [[0.15,0.2,0.3],[0.55,0.14,0.35],[0.85,0.32,0.25]]) ell(g,W*x,hz*y,W*w/2,G*0.025,'#d7c39a',LW*0.5);
  const r=rng(909); let x=-20;
  while (x<W+20){ const w=G*(0.32+r()*0.12), h=G*(0.15+r()*0.04);
    rect(g,x,hz-h,w,h,r()<0.5?'#c9b99a':'#b8a789');
    poly(g,[[x-4,hz-h],[x+w*0.5,hz-h-G*0.09],[x+w+4,hz-h]],'#5a5f66');
    rect(g,x+w*0.66,hz-h-G*0.1,w*0.08,G*0.06,'#8e7f68',LW*0.5);
    for (let k=0;k<2;k++) rect(g,x+w*(0.18+k*0.42),hz-h*0.72,w*0.22,h*0.34, r()<0.35?'#f2c46d':'#3a3f48',LW*0.5);
    x+=w; }
  rect(g,-4,hz,W+8,G*0.2,'#7a5a3a',LW*0.8);
  for (let fx=0;fx<W;fx+=G*0.045) line(g,fx,hz,fx,hz+G*0.2,'#5e4229',1.5);
  rect(g,-4,hz+G*0.2,W+8,H,'#5f8f45',LW*0.8);
  for (let k=0;k<160;k++){ g.fillStyle=k%2?'#6c9c4f':'#548440'; g.fillRect(r()*W,hz+G*0.2+r()*(H-hz),2,6); }
  const hw=Math.min(W*0.34,G*0.55);
  rect(g,-4,G*0.1,hw+4,G*0.9+H,'#e8dcc2');
  line(g,hw-8,G*0.1,hw-8,G,'#6b6f75',3);
  /* The back door is sized to Gerry (a bit taller than him), and the kitchen window only goes in if the wall has room for both. */
  const dh=G*0.44, dw=dh*0.42, room = hw >= dw*2.9, dx = room ? hw-dw-hw*0.1 : (hw-dw)/2;
  if (room){ const kw=Math.min(hw-dw-hw*0.3, dh*0.62), kh=kw*0.8, kx=hw*0.08, ky=G-dh*0.92;
    rect(g,kx-6,ky-6,kw+12,kh+12,'#f4efe4');
    const kl=g.createLinearGradient(0,ky,0,ky+kh); kl.addColorStop(0,'#ffd98a'); kl.addColorStop(1,'#f0b44f'); g.fillStyle=kl; g.fillRect(kx,ky,kw,kh);
    line(g,kx+kw/2,ky,kx+kw/2,ky+kh,'#f4efe4',4);
    g.fillStyle='rgba(60,40,30,0.55)'; g.beginPath(); g.arc(kx+kw*0.32,ky+kh*0.5,kh*0.14,0,Math.PI*2); g.fill(); g.beginPath(); g.ellipse(kx+kw*0.32,ky+kh*0.95,kh*0.3,kh*0.3,0,Math.PI,0); g.fill();
    g.lineWidth=LW; g.strokeStyle=P.ink; g.strokeRect(kx,ky,kw,kh);
    rect(g,kx-8,ky+kh+4,kw+16,G*0.015,'#f4efe4',LW*0.5); }
  rect(g,dx-dw*0.08,G-dh-dw*0.08,dw*1.16,dh+dw*0.08,'#f4efe4',LW*0.6);
  rect(g,dx,G-dh,dw,dh,'#3f6b5a'); rect(g,dx+dw*0.15,G-dh*0.9,dw*0.7,dh*0.3,'#f0b44f',LW*0.5);
  rect(g,dx+dw*0.15,G-dh*0.5,dw*0.7,dh*0.38,shade('#3f6b5a',0.15),LW*0.4); circ(g,dx+dw*0.84,G-dh*0.52,dw*0.05,P.brass,LW*0.3);
  rect(g,dx-dw*0.15,G-G*0.02,dw*1.3,G*0.02,'#a39a8a',LW*0.6);
  const bin=(bx,col,lid)=>{ const bw=G*0.11, bh=G*0.19;
    poly(g,[[bx,G-G*0.015],[bx-bw*0.06,G-bh],[bx+bw*1.06,G-bh],[bx+bw,G-G*0.015]],col,LW*0.8);
    poly(g,[[bx-bw*0.1,G-bh],[bx-bw*0.04,G-bh-G*0.02],[bx+bw*1.1,G-bh-G*0.025],[bx+bw*1.12,G-bh]],lid,LW*0.7);
    circ(g,bx+bw*0.2,G-G*0.012,G*0.014,'#222',LW*0.4); circ(g,bx+bw*0.8,G-G*0.012,G*0.014,'#222',LW*0.4); };
  bin(hw+G*0.04,'#2f6b3c','#2a5e35'); bin(hw+G*0.17,'#2a5aa0','#244f8c');
  /* The whirligig, up: the rain's just stopped, so Gran has a washing out. */
  const wx=W*0.66, hy=G-G*0.5, ax=G*0.24, az=G*0.045;
  line(g,wx,G,wx,hy,'#9aa0a6',Math.max(3,G*0.008));
  const ends=[[wx-ax,hy+az*0.6],[wx+ax,hy+az*0.6],[wx-ax*0.45,hy-az],[wx+ax*0.45,hy-az]];
  g.strokeStyle='#b8bec4'; g.lineWidth=1.2; g.beginPath();
  ends.forEach(([x,y])=>{ g.moveTo(wx,hy-G*0.01); g.lineTo(x,y); });
  g.moveTo(ends[0][0],ends[0][1]); g.lineTo(ends[2][0],ends[2][1]); g.lineTo(ends[3][0],ends[3][1]); g.lineTo(ends[1][0],ends[1][1]); g.lineTo(ends[0][0],ends[0][1]); g.stroke();
  const hang=(x1,y1,w,h,col,shape)=>{ g.save(); if (shape==='pants'){ poly(g,[[x1,y1],[x1+w,y1],[x1+w*0.85,y1+h],[x1+w*0.58,y1+h*0.62],[x1+w*0.42,y1+h*0.62],[x1+w*0.15,y1+h]],col,LW*0.5); }
    else if (shape==='cardi'){ rect(g,x1,y1,w,h,col,LW*0.5); rect(g,x1-w*0.3,y1,w*0.3,h*0.85,col,LW*0.5); rect(g,x1+w,y1,w*0.3,h*0.85,col,LW*0.5); line(g,x1+w/2,y1,x1+w/2,y1+h,shade(col,0.25),1.5); }
    else { poly(g,[[x1,y1],[x1+w,y1],[x1+w*1.04,y1+h],[x1+w*0.02,y1+h*0.96]],col,LW*0.5); if (shape==='towel') rect(g,x1,y1+h*0.7,w,h*0.1,'#c0282a',0); }
    g.restore(); };
  hang(wx-ax*0.4,hy-az+2,G*0.11,G*0.14,'#f4efe1','sheet');
  hang(wx+ax*0.1,hy-az+2,G*0.07,G*0.08,'#efe9dc','towel');
  hang(wx-ax*0.92,hy+az*0.5,G*0.1,G*0.1,'#d6a33a','cardi');
  hang(wx-ax*0.3,hy+az*0.55,G*0.07,G*0.08,'#ffffff','pants');
  hang(wx+ax*0.35,hy+az*0.5,G*0.08,G*0.09,'#efe9dc','towel');
  rhubarb(g,Math.min(W*0.86,W-G*0.12),G-G*0.01,G,s.cone);
  art.meta.bg={rbx:Math.min(W*0.86,W-G*0.12), G};
  /* Gerry stands in front of everything else in the garden; on a narrow screen he stands in front of the bins. */
  const gh=G*0.38, gx = W < G*1.6 ? hw+G*0.17 : hw+G*0.42;
  person(g,gx,G+G*0.005,gh,{body:'#5c5348',hair:'#8a8278',skin:P.skin,legs:'#3d3b3a'});
  /* same Gerry as at the table: collar and tie, grey moustache, looking out at you */
  { const f=G+G*0.005, hx=gx, hyy=f-gh*0.82, r=gh*0.11;
    if (sunny()){ /* taps aff like everyone else, but he's kept the tie on */
      poly(g,[[gx-gh*0.13,f-gh*0.35],[gx-gh*0.11,f-gh*0.66],[gx+gh*0.11,f-gh*0.66],[gx+gh*0.13,f-gh*0.35]],P.skin,LW*0.8);
      for (const d of [-1,1]) poly(g,[[gx+d*gh*0.11,f-gh*0.66],[gx+d*gh*0.17,f-gh*0.6],[gx+d*gh*0.15,f-gh*0.36],[gx+d*gh*0.1,f-gh*0.4]],P.skin,LW*0.6);
      ell(g,gx,f-gh*0.42,gh*0.1,gh*0.05,shade(P.skin,0.05),0);
      rect(g,gx-gh*0.05,f-gh*0.345,gh*0.1,gh*0.025,'#2a1d14',LW*0.3); rect(g,gx-gh*0.013,f-gh*0.345,gh*0.026,gh*0.025,P.brass,LW*0.3);
      g.fillStyle='rgba(235,85,70,0.3)'; g.beginPath(); g.ellipse(gx-gh*0.12,f-gh*0.64,gh*0.06,gh*0.025,0,0,Math.PI*2); g.ellipse(gx+gh*0.12,f-gh*0.64,gh*0.06,gh*0.025,0,0,Math.PI*2); g.fill(); }
    if (!sunny()){ poly(g,[[gx-gh*0.07,f-gh*0.66],[gx-gh*0.005,f-gh*0.6],[gx-gh*0.01,f-gh*0.66]],'#e9e4d8',LW*0.4); poly(g,[[gx+gh*0.07,f-gh*0.66],[gx+gh*0.005,f-gh*0.6],[gx+gh*0.01,f-gh*0.66]],'#e9e4d8',LW*0.4); }
    poly(g,[[gx-gh*0.012,f-gh*0.64],[gx+gh*0.012,f-gh*0.64],[gx+gh*0.018,f-gh*0.5],[gx,f-gh*0.47],[gx-gh*0.018,f-gh*0.5]],'#7a2a2a',LW*0.4);
    for (const d of [-1,1]){ circ(g,hx+d*r*0.36,hyy+r*0.05,r*0.16,'#ffffff',LW*0.3); circ(g,hx+d*r*0.36,hyy+r*0.07,r*0.075,P.ink,0); }
    ell(g,hx,hyy+r*0.45,r*0.34,r*0.1,'#8a8278',LW*0.4);
    circ(g,hx,hyy,r*0.98,P.skin,0);
    /* heavy-lidded, looking off past the rhubarb */
    for (const d of [-1,1]){ const ex=hx+d*r*0.36, ey=hyy+r*0.08;
      ell(g,ex,ey,r*0.15,r*0.12,'#ffffff',LW*0.3); circ(g,ex+r*0.06,ey+r*0.03,r*0.07,P.ink,0);
      g.save(); g.beginPath(); g.ellipse(ex,ey,r*0.16,r*0.13,0,0,Math.PI*2); g.clip(); rect(g,ex-r*0.2,ey-r*0.2,r*0.4,r*0.15,P.skin,0); g.restore();
      line(g,ex-r*0.16,ey-r*0.05,ex+r*0.16,ey-r*0.05,P.ink,1.6); line(g,ex-r*0.16,ey-r*0.26,ex+r*0.14,ey-r*0.24,'#8a8278',1.6); }
    ell(g,hx,hyy+r*0.45,r*0.34,r*0.1,'#8a8278',LW*0.4);
    g.beginPath(); g.arc(hx,hyy-r*0.02,r*1.02,Math.PI*1.08,Math.PI*1.92); g.lineTo(hx+r*0.6,hyy-r*0.55); g.quadraticCurveTo(hx,hyy-r*0.8,hx-r*0.6,hyy-r*0.55); g.closePath();
    g.fillStyle='#8a8278'; g.fill(); g.lineWidth=LW*0.6; g.strokeStyle=P.ink; g.stroke(); }
  /* a normal-sized e-cigarette, the old kind made to look like a real one */
  const ex=gx+gh*0.115, ey=G-gh*0.755;
  line(g,gx+gh*0.04,G-gh*0.765,ex,ey,'#f2efe6',Math.max(1.5,gh*0.014)); line(g,gx+gh*0.04,G-gh*0.765,gx+gh*0.065,G-gh*0.762,'#d9a45a',Math.max(1.5,gh*0.014));
  circ(g,ex+gh*0.004,ey,Math.max(1.2,gh*0.008),'#ff4a2a',0);
  const ec=g.createRadialGradient(ex,ey,1,ex,ey,gh*0.05); ec.addColorStop(0,'rgba(255,90,50,0.5)'); ec.addColorStop(1,'rgba(255,90,50,0)'); g.fillStyle=ec; g.fillRect(ex-gh*0.05,ey-gh*0.05,gh*0.1,gh*0.1);
  for (let k=0;k<3;k++){ g.beginPath(); g.ellipse(gx+gh*(0.17+k*0.05),G-gh*(0.79+k*0.06),gh*(0.03+k*0.015),gh*0.015,0.4,0,Math.PI*2); g.fillStyle=`rgba(240,236,228,${0.35-k*0.1})`; g.fill(); }
  g.fillStyle='rgba(40,30,20,0.25)'; g.beginPath(); g.ellipse(gx+gh*0.5,G+G*0.005,gh*0.6,gh*0.05,0,0,Math.PI*2); g.fill();
  const glow=g.createLinearGradient(W,0,0,G); glow.addColorStop(0,'rgba(255,196,110,0.28)'); glow.addColorStop(1,'rgba(255,196,110,0)'); g.fillStyle=glow; g.fillRect(0,0,W,H);
};
/* A piper leading a memorial walk across the front of Dumbarton Road, timed to the pipes. */
function drawProcession(c,W,G,ts){
  /* It carries on whatever you do while you're standing there; it's gone once you've left Dumbarton Road. */
  if (s.screen!=='game' || s.scene!=='street' || !s.f.procAt || s.f.procVisit!==s.visits.street){ art.proc=null; return; }
  if (art.procKey!==s.f.procAt){ art.procKey=s.f.procAt; art.procStart=ts; }
  /* They walk along Dumbarton Road and file into the Rosevale behind the photo; the piper plays on the step and goes in last. */
  const rd=art.meta.road||{near:G-G*0.006, far:G*0.9, base:G*0.8}, ground=(rd.far+rd.near)/2+G*0.01, base=rd.base, h=G*0.17, gapX=G*0.07, door=art.pubX||W*0.86, step=door-gapX*1.4;
  const still = !FX.on || reduceMotion;
  const raw = still ? door+gapX*5 : -W*0.15 + (ts-art.procStart)*W*1.5/20000;
  const bob = k => still ? 0 : Math.abs(Math.sin((ts/520)+k))*h*0.02;
  /* Within a step of the door, walkers turn in: up from the kerb to the doorway, getting smaller. */
  const place = (x,hh) => { if (x>=door) return null; const t=Math.max(0,Math.min(1,(x-step)/(door-step))); return {x, y:ground-(ground-base)*t, hh:hh*(1-0.3*t)}; };
  const mourners=['#232629','#2c2f35','#1f2226','#33302e','#26282c','#2e2a33','#222','#2b2f2c','#30333a','#262321'];
  const lastX = raw-gapX*(mourners.length+0.6);
  for (let k=mourners.length-1;k>=0;k--){ const x=raw-gapX*(k+1.6); if (x<-h) continue;
    const pl=place(x,h*(0.9+((k*37)%10)/80)); if (!pl) continue; const y=pl.y-bob(k), hh=pl.hh;
    person(c,pl.x,y,hh,{dressed:1,body:mourners[k],hair:['#2b211b','#8a8a8a','#c9c0b0','#4a3a2a'][k%4],id:'mourner'+k});
    if (k===1){ rect(c,pl.x-hh*0.11,y-hh*0.6,hh*0.22,hh*0.2,'#6b4a2a',LW*0.6); rect(c,pl.x-hh*0.08,y-hh*0.57,hh*0.16,hh*0.14,'#d8cdb4',0); } }
  const px = lastX < door ? Math.min(raw, step) : step + (lastX-door);
  /* Tell the traffic where the back of the walk is, until the piper has gone in. */
  art.proc = px < door ? {active:true, tail: Math.min(lastX, px) - h*0.2, head: Math.max(px, raw) + h*0.3, door} : null;
  const pl = px>-h ? place(px,h) : null;
  if (pl){ const y=pl.y-bob(9), x=pl.x, hp=pl.hh;
    person(c,x,y,hp,{body:'#1b1e22',hair:'#1b1e22',id:'piper',dressed:1});
    rect(c,x-hp*0.13,y-hp*0.36,hp*0.26,hp*0.2,'#2f5a3a',LW*0.6);
    for (let k=0;k<4;k++){ line(c,x-hp*0.13+k*hp*0.08,y-hp*0.36,x-hp*0.13+k*hp*0.08,y-hp*0.16,'#8c3020',1.2); }
    rect(c,x-hp*0.09,y-hp*0.16,hp*0.18,hp*0.1,'#e8e2d4',0);
    ell(c,x+hp*0.1,y-hp*0.55,hp*0.1,hp*0.075,'#2f5a3a',LW*0.6);
    for (const [dx,len] of [[0.05,0.38],[0.12,0.42],[0.19,0.34]]){ line(c,x+hp*dx,y-hp*0.58,x+hp*(dx-0.12),y-hp*(0.58+len),'#1b1e22',Math.max(2,hp*0.02)); circ(c,x+hp*(dx-0.12),y-hp*(0.58+len),hp*0.018,'#e8e2d4',0); }
    line(c,x-hp*0.02,y-hp*0.62,x+hp*0.1,y-hp*0.38,'#1b1e22',Math.max(2,hp*0.018));
    rect(c,x-hp*0.11,y-hp*0.98,hp*0.22,hp*0.06,'#1b1e22',LW*0.4); }
}
/* The haggis bolting across the main hall: round, shaggy and ginger, legs a blur, gone in a few seconds. */
function animHaggis(c,W,H,ts){
  const m=art.meta.hall; if (!m || s.screen!=='game' || s.scene!=='kghall' || s.f.haggisAt!==s.t) return;
  if (art.hagKey!==s.f.haggisAt){ art.hagKey=s.f.haggisAt; art.hagStart=ts; }
  const still=!FX.on||reduceMotion, p= still ? 0.45 : (ts-art.hagStart)/6000; if (p>1.1 || s.f.haggis) return;
  const G=m.G, r=G*0.045, x=-r*2+p*(W+r*4), y=m.floor-r*0.9-(still?0:Math.abs(Math.sin(ts/60))*r*0.25);
  for (let k=0;k<4;k++){ const a=still?0:Math.sin(ts/45+k*1.6)*r*0.5; line(c,x-r*0.5+k*r*0.33,y+r*0.6,x-r*0.5+k*r*0.33+a,y+r*1.05,'#5a3418',Math.max(2,r*0.16)); }
  ell(c,x,y,r*1.15,r*0.8,'#b8682e',LW*0.7);
  for (let k=0;k<9;k++){ const fx=x-r*0.9+k*r*0.22; line(c,fx,y-r*0.55+((k%3)-1)*r*0.12,fx-r*0.18,y-r*0.85,'#8e4a1e',1.4); }
  poly(c,[[x-r*1.1,y-r*0.2],[x-r*1.55,y-r*0.55],[x-r*1.3,y]],'#8e4a1e',LW*0.5);
  circ(c,x+r*0.8,y-r*0.15,r*0.11,'#fff',LW*0.3); circ(c,x+r*0.84,y-r*0.15,r*0.05,P.ink,0);
  circ(c,x+r*1.12,y+r*0.05,r*0.08,P.ink,0);
}
/* Commuters crossing the concourse, at their own pace; now and then one stops to squint at the departure board. */
function animCommuters(c,W,G,ts,moving){
  const folk=[[0.2,1,26000,'#3e4a52'],[0.21,-1,31000,'#6a5a7a'],[0.23,1,37000,'#7b5a3a'],[0.2,-1,23000,'#2d5f9a'],[0.22,1,44000,'#8c3020'],[0.24,-1,29000,'#3f7a3a']];
  folk.forEach(([hh,dir,per,col],k)=>{
    const p = moving ? ((ts+k*per*0.37)%per)/per : (k+0.5)/6, stop = p>0.45 && p<0.6, q = p<0.45 ? p/0.9 : p<0.6 ? 0.5 : (p-0.15)/0.9;
    const x = dir>0 ? -G*0.2+(W+G*0.4)*q : W+G*0.2-(W+G*0.4)*q, y=G*(0.995+(k%3)*0.012), bob = moving && !stop ? Math.abs(Math.sin(ts/200+k))*G*hh*0.04 : 0;
    person(c,x,y-bob,G*hh,{body:col,id:'commuter'+k});
  });
}
function animCentral(c,W,H,ts){
  const m=art.meta.central; if (!m || s.screen!=='game') return;
  const py=m.perch[1], u=m.u, G=m.G, moving=FX.on && !reduceMotion;
  animCommuters(c,W,G,ts,moving);
  /* Four pigeons with their own spots on the girder. Each hops and pecks about, and every so often
     one flies off out of the station and later comes back in to land. They take turns. */
  [0.07,0.17,0.82,0.92].forEach((fx,k)=>{
    const px=W*fx, per=48000, p = moving ? ((ts+k*per/4)%per)/per : 0.3, dir = k%2 ? -1 : 1;   /* staggered: one away now and again */
    if (p<0.9){ const peck = moving && Math.sin(ts/1300+k*2.3)>0.6 ? Math.max(0,Math.sin(ts/230+k)) : 0;
      pigeon(c,px,py,u,dir,peck); }
    else if (p<0.93){ const q=(p-0.9)/0.03, ex=dir>0 ? W+u*4 : -u*4; pigeonFly(c,px+(ex-px)*q,py-u*0.8-G*0.2*q,u,dir,Math.sin(ts/70)); }
    else if (p>=0.96){ const q=(p-0.96)/0.04, sx=dir>0 ? -u*4 : W+u*4; pigeonFly(c,sx+(px-sx)*q,py-u*0.8-G*0.2*(1-q),u,dir,q>0.9?0.2:Math.sin(ts/70)); }
  });
}
/* Dumbarton Road, live: the man in the dressing gown and his greyhound having their fags (and the bunnet off for the
   procession), a few unhurried people on the pavement, and whoever's waiting at the bus stop. */
function animStreet(c,W,H,ts){
  const m=art.meta.street; if (!m) return;
  const moving=FX.on && !reduceMotion, {mx,my,mh,G}=m;
  if (!art.street) art.street={walkers:[0,1].map(k=>({x:Math.random()*W, dir:k?1:-1, v:W*(0.018+Math.random()*0.012), col:['#3e4a52','#8c3020','#2d5f9a','#5b4a7a'][Math.floor(Math.random()*4)]})), waiting:true, next:0, last:ts};
  const S=art.street, dt=Math.min(100,ts-S.last); S.last=ts;
  /* pavement walkers, behind the man and dog */
  if (moving) S.walkers.forEach(w=>{ w.x+=w.dir*w.v*dt/1000; if (w.x>W+40) w.x=-40; if (w.x<-40) w.x=W+40; });
  S.walkers.forEach(w=>{ if (!w.gone) person(c,w.x,m.base+G*0.022-(moving ? Math.abs(Math.sin(ts/210+(w.dir>0?0:1.3)))*G*0.11*0.05 : 0),G*0.11,{body:w.col}); });
  S.walkers = S.walkers.filter(w=>!(w.temp && (w.x<-30 || w.x>W+30)));
  /* someone waiting at the stop, unless the bus has just taken them */
  const [sx,sw,sy,sh]=m.shelter;
  if (!S.waiting && ts>S.next) S.waiting=true;
  if (S.waiting) person(c,sx+sw*0.45,sy-G*0.005,G*0.11,{body:'#d8742a',hair:'#c9a050'});
  /* the shelter and the lamppost stand at the kerb, so the walkers on the pavement pass behind them */
  busShelter(c,sx,sw,sy,sh,G); lamppost(c,...m.lamp);
  /* the man and his greyhound */
  const doffed = !!art.proc;
  if (sunny()){ poly(c,[[mx-mh*0.13,my-mh*0.42],[mx-mh*0.15,my-mh*0.7],[mx+mh*0.15,my-mh*0.7],[mx+mh*0.13,my-mh*0.42]],P.skin,LW*0.8);
    for (const d of [-1,1]){ rect(c,mx+d*mh*0.058-mh*0.032,my-mh*0.21,mh*0.064,mh*0.2,'#6f8fbf',LW*0.5); line(c,mx+d*mh*0.058,my-mh*0.2,mx+d*mh*0.058,my-mh*0.02,'#4a6290',1); ell(c,mx+d*mh*0.06,my-mh*0.01,mh*0.05,mh*0.022,'#3d4a7a',LW*0.5); }
    poly(c,[[mx-mh*0.15,my-mh*0.18],[mx-mh*0.14,my-mh*0.44],[mx+mh*0.14,my-mh*0.44],[mx+mh*0.15,my-mh*0.18]],'#7c6b8e',LW*0.8); line(c,mx-mh*0.13,my-mh*0.43,mx+mh*0.13,my-mh*0.43,'#5e4f70',LW*1.4); }
  else { for (const d of [-1,1]){ rect(c,mx+d*mh*0.058-mh*0.032,my-mh*0.21,mh*0.064,mh*0.2,'#6f8fbf',LW*0.5); line(c,mx+d*mh*0.058,my-mh*0.2,mx+d*mh*0.058,my-mh*0.02,'#4a6290',1); ell(c,mx+d*mh*0.06,my-mh*0.01,mh*0.05,mh*0.022,'#3d4a7a',LW*0.5); }
    poly(c,[[mx-mh*0.15,my-mh*0.18],[mx-mh*0.15,my-mh*0.7],[mx+mh*0.15,my-mh*0.7],[mx+mh*0.15,my-mh*0.18]],'#7c6b8e',LW*0.8);
    line(c,mx+mh*0.01,my-mh*0.66,mx-mh*0.03,my-mh*0.19,'#5e4f70',LW*0.8);
    line(c,mx-mh*0.1,my-mh*0.5,mx+mh*0.1,my-mh*0.45,'#5e4f70',LW*1.4); }
  circ(c,mx,my-mh*0.82,mh*0.12,P.skin,LW*0.8);
  const cap=(x,y,sc)=>{ ell(c,x+mh*0.03*sc,y,mh*0.15*sc,mh*0.035*sc,'#7a6a52',LW*0.6); g2arc(c,x,y,mh*0.12*sc,'#8a7a60'); };
  if (doffed){ cap(mx+mh*0.03,my-mh*0.58,0.9); circ(c,mx,my-mh*0.88,mh*0.04,'#d8d0c0',0); }
  else cap(mx,my-mh*0.9,1);
  const wag = moving ? Math.sin(ts/180) : 0;
  greyhound(c,mx+mh*0.62,my,mh,mx+mh*0.12,my-mh*0.4,wag);
  const fag=(x1,y1,x2,y2,k0)=>{ line(c,x1,y1,x2,y2,'#f2efe6',Math.max(2,mh*0.022));
    const glow = moving ? 0.6+0.4*Math.max(0,Math.sin(ts/900+k0)) : 1; circ(c,x2,y2,Math.max(1.5,mh*0.014),`rgba(255,${Math.round(90+60*(1-glow))},42,${glow})`,0);
    for (let k=0;k<3;k++){ const ph=moving ? ((ts/2200+k/3+k0)%1) : k/3; c.beginPath(); c.ellipse(x2+mh*(0.02+ph*0.1),y2-mh*(0.05+ph*0.22),mh*(0.022+ph*0.03),mh*0.014,0.5,0,Math.PI*2); c.fillStyle=`rgba(240,236,228,${0.5*(1-ph)})`; c.fill(); } };
  if (!doffed) fag(mx+mh*0.06,my-mh*0.79,mx+mh*0.16,my-mh*0.77,0);
  else fag(mx-mh*0.1,my-mh*0.45,mx-mh*0.2,my-mh*0.42,0);
  { const bx=mx+mh*0.62, by=my-mh*0.24, u=mh; fag(bx+u*0.3,by-u*0.13,bx+u*0.4,by-u*0.15,0.5); }
}
/* the crown of a flat cap */
function g2arc(c,x,y,r,col){ c.beginPath(); c.arc(x,y,r,Math.PI,0); c.closePath(); c.fillStyle=col; c.fill(); c.lineWidth=LW*0.6; c.strokeStyle=P.ink; c.stroke(); }
/* Which of the six pub customers comes in on round `n`: everyone once per six rounds, in a fresh shuffled order each
   time round and different on every visit, never the same person twice in a row. */
function barOrder(n){
  const seed=((s.seed0||1) ^ Math.imul(((s.visits&&s.visits.bar)||0)+1, 2654435761))>>>0;
  const deal=lap=>{ const d=[0,1,2,3,4,5]; let h=(Math.imul(seed ^ Math.imul(lap+1, 1103515245), 2654435761)>>>0)||1;
    for (let k=5;k>0;k--){ h=Math.imul(h ^ (h>>>15), 2246822507)>>>0; const j=h%(k+1); [d[k],d[j]]=[d[j],d[k]]; } return d; };
  const lap=Math.floor(n/6), d=deal(lap);
  if (lap>0 && d[0]===deal(lap-1)[5]) [d[0],d[1]]=[d[1],d[0]];
  return d[n%6];
}
/* The Lorne Vaults regular, asleep on his stool with his head on his arms, a z drifting up now and then. */
function animBar(c,W,H,ts){
  const m=art.meta.bar, d=art.meta.davie, moving=FX.on && !reduceMotion;
  /* the match on the telly: hoops and blues running about, the ball going between them */
  const tv=art.meta.tv;
  if (tv){ const {sx0,sy0,sw,sh}=tv, T = moving ? ts : 0;
    c.save(); c.beginPath(); c.rect(sx0,sy0,sw,sh); c.clip();
    for (let k=0;k<6;k++) rect(c,sx0+k*sw/6,sy0,sw/6,sh,k%2?'#3f8a3a':'#4a9644',0);
    line(c,sx0+sw/2,sy0,sx0+sw/2,sy0+sh,'rgba(255,255,255,0.6)',1); c.beginPath(); c.arc(sx0+sw/2,sy0+sh*0.55,sh*0.18,0,Math.PI*2); c.strokeStyle='rgba(255,255,255,0.6)'; c.lineWidth=1; c.stroke();
    const pw=Math.max(4,sw*0.045), ph=pw*1.9;
    const pl=(x,y,hoops)=>{ if (hoops){ for (let k=0;k<4;k++) rect(c,x-pw/2,y-ph+k*ph/4,pw,ph/4,k%2?'#ffffff':'#0b8a43',0); } else rect(c,x-pw/2,y-ph,pw,ph,'#1f4fa8',0);
      rect(c,x-pw/2,y,pw,ph*0.35,'#ffffff',0); circ(c,x,y-ph-pw*0.45,pw*0.45,P.skin,0); };
    const team=[[0.22,0.75,1],[0.4,0.55,1],[0.62,0.8,1],[0.78,0.5,1],[0.32,0.88,0],[0.55,0.62,0],[0.7,0.92,0]];
    const at=i=>{ const [x,y]=team[i]; return [sx0+sw*(x+0.07*Math.sin(T/1300+i*1.9)), sy0+sh*(y+0.05*Math.sin(T/1700+i*2.7))]; };
    team.forEach(([,,h],i)=>{ const [x,y]=at(i); pl(x,y,h); });
    /* the ball goes from one hooped player to the next */
    const hoops=[0,1,2,3], leg=2400, q=(T%(leg*4))/leg, a=Math.floor(q), f=q-a, [x1,y1]=at(hoops[a]), [x2,y2]=at(hoops[(a+1)%4]), e=f*f*(3-2*f);
    circ(c,x1+(x2-x1)*e+pw*0.6,y1+(y2-y1)*e+ph*0.3-Math.sin(e*Math.PI)*sh*0.08,Math.max(1.5,sw*0.02),'#ffffff',0);
    const bw=sw*0.5, bh=sh*0.17; rect(c,sx0+3,sy0+3,bw,bh,'rgba(10,10,20,0.85)',0);
    c.font=`700 ${bh*0.72}px "Arial Narrow", Arial, sans-serif`; c.textBaseline='middle'; c.fillStyle='#fff'; c.fillText('CEL 6-2 RAN',sx0+6,sy0+3+bh*0.55);
    c.restore(); }
  /* A customer comes in from the left, Davie pulls him a pint, he takes it and goes. Every 26 seconds. */
  if (d){ const G=d.G, p = moving ? (ts%26000)/26000 : 0.3, [tx,ty]=d.tap, sh=[d.x+d.h*0.13, G*0.98-d.h*0.6], stand=Math.max(W*0.08, d.x-G*0.3), cH=d.h*0.95;
    let cx=null, carry=false;
    if (p<0.14) cx=-W*0.1+(stand+W*0.1)*(p/0.14);
    else if (p<0.62) cx=stand;
    else if (p<0.84){ cx=stand-(stand+W*0.15)*((p-0.62)/0.22); carry=true; }
    const pour = p>0.2 && p<0.5, fill = pour ? Math.min(1,(p-0.22)/0.25) : (p>=0.5 && p<0.62 ? 1 : 0), gx=tx-G*0.025, gy=G*0.66;
    if (pour){ line(c,sh[0],sh[1],tx,ty+G*0.02,sunny()?look(String('#efeae0|#6b6b6b|'+Math.round(d.h))).skin:'#efeae0',Math.max(3,d.h*0.035)); }
    if (pour || (p>=0.5 && p<0.62)){
      const px = p>=0.5 ? gx+(stand-gx)*Math.min(1,(p-0.5)/0.06) : gx;
      rect(c,px,gy-G*0.1,G*0.05,G*0.1,'rgba(230,240,245,0.6)',LW*0.5);
      rect(c,px,gy-G*0.1*fill,G*0.05,G*0.1*fill,'rgba(214,163,58,0.9)',0); if (fill>0.1) rect(c,px,gy-G*0.1*fill,G*0.05,G*0.015,'#f4f1ea',0);
      if (pour && fill<1) line(c,tx,ty+G*0.04,tx,gy-G*0.1*fill,'rgba(214,163,58,0.9)',2); }
    /* a different customer each round: a lad, a woman in a red coat, an old boy, one of the hen party, a goth,
       and Karl in his rainbow vest and gold shorts */
    const who=[{body:'#2d5f9a',hair:'#5a2a1a'},{body:'#c0282a',hair:'#c9a050',woman:true},{body:'#5c5348',hair:'#d8d0c0',cap:1},{body:'#ff7fb6',hair:'#8a6a3a',sash:1,woman:true},{body:'#141417',hair:'#0d0d10',skin:'#efe6e0'},
      {id:'karl',body:'#750787',hair:'#2b211b',vest:1,shorts:'#d4af37',woman:false,trousers:true}][barOrder(Math.floor(ts/26000))];
    /* walking in and out they hop along like everyone else; standing at the bar they stand still */
    const walking = moving && (p<0.14 || (p>=0.62 && p<0.84)), hop = walking ? Math.abs(Math.sin(ts/210))*cH*0.045 : 0;
    if (cx!==null){ person(c,cx,G*1.0-hop,cH*(who.cap?0.95:1),who);
      if (who.sash) line(c,cx-cH*0.1,G*1.0-hop-cH*0.64,cx+cH*0.11,G*1.0-hop-cH*0.36,'#ffffff',Math.max(2,cH*0.035));
      if (who.cap){ const hy=G*1.0-hop-cH*0.95*0.82; ell(c,cx+cH*0.03,hy-cH*0.06,cH*0.13,cH*0.03,'#7a6a52',LW*0.6); g2arc(c,cx,hy-cH*0.06,cH*0.1,'#8a7a60'); }
      if (carry){ rect(c,cx-cH*0.32,G*1.0-hop-cH*0.58,G*0.05,G*0.1,'rgba(214,163,58,0.9)',LW*0.5); rect(c,cx-cH*0.32,G*1.0-hop-cH*0.58,G*0.05,G*0.015,'#f4f1ea',0); } } }
  if (!m || m.x!==undefined) return;
  const {zx,top,u}=m;
  /* The regular takes a drink every eight seconds; the pint goes down a bit each time and Davie quietly tops him up after five. */
  const cyc = moving ? Math.floor(ts/8000) : 0, p = moving ? (ts%8000)/8000 : 0;
  const lift = p<0.12 ? 0 : p<0.22 ? (p-0.12)/0.1 : p<0.4 ? 1 : p<0.5 ? 1-(p-0.4)/0.1 : 0;
  const level = 1 - (cyc%5)*0.18 - (p>0.3 ? 0.09 : 0);
  const rest=[zx-u*0.42, top], mouth=[zx-u*0.17, top-u*0.22];
  const gx = rest[0]+(mouth[0]-rest[0])*lift, gy = rest[1]+(mouth[1]-rest[1])*lift, gw=u*0.12, gh=u*0.24;
  line(c,zx+u*0.02,top-u*0.18,gx+gw*0.9,gy-gh*0.45,sunny()?P.skin:'#b5651d',Math.max(4,u*0.08));
  rect(c,gx,gy-gh,gw,gh,'rgba(230,240,245,0.55)',LW*0.5);
  rect(c,gx,gy-gh*level,gw,gh*level,'rgba(214,163,58,0.9)',0); rect(c,gx,gy-gh*level,gw,Math.min(gh*0.08,gh*level),'#f4f1ea',0);
}
/* Kelvingrove Park's path, busy with joggers and dog walkers: walking away they shrink towards the far end, coming back they grow. */
function parkPath(m,t){ const u=1-t, P0=m.p0, P1=m.p1, P2=m.p2, P3=m.p3;
  return [u*u*u*P0[0]+3*u*u*t*P1[0]+3*u*t*t*P2[0]+t*t*t*P3[0], u*u*u*P0[1]+3*u*u*t*P1[1]+3*u*t*t*P2[1]+t*t*t*P3[1]]; }
function animPark(c,W,H,ts){
  const m=art.meta.parkpath; if (!m || !m.main) return;
  const moving=FX.on && !reduceMotion, G=m.G;
  /* Each walker comes in from the bottom on the front path and heads away to the right; a while later they appear
     from behind the trees on the path up the hill to the university, getting smaller. Some do it the other way round. */
  const folk=[{per:44000,o:0.0,jog:1,col:'#e0287a'},{per:60000,o:0.3,dog:1,col:'#3f7a3a'},{per:40000,o:0.62,jog:1,col:'#16b3c9',back:1},{per:64000,o:0.85,dog:1,col:'#7a3e22',back:1}];
  /* On about one visit in four, someone in a wheelchair is out on the paths too (Sauchiehall Street gets one more often). */
  { const v=(Math.imul((s.seed0||1) ^ Math.imul(((s.visits&&s.visits.park)||0)+17, 2654435761), 1103515245)>>>0);
    if (v%4===0) folk.push({per:70000,o:0.45,chair:1,col:['#5b4a7a','#2d5f9a','#c2404f'][(v>>>4)%3],back:(v>>>6)&1}); }
  const front=[], hill=[];
  for (const f of folk){
    let ph = moving ? ((ts/f.per+f.o)%1) : f.o; if (f.back) ph=1-ph;
    if (ph<0.45){ const a=ph/0.45; let x,y;
      if (a<0.85){ [x,y]=parkPath(m.main,0.5+a/0.85*0.5); } else { x=m.main.p3[0]+(W+40-m.main.p3[0])*((a-0.85)/0.15); y=m.main.p3[1]; }
      if (y<=G+4) front.push({f,x,y,h:G*(0.035+0.16*Math.max(0,Math.min(1,(y-m.main.far)/(G-m.main.far)))),dir:f.back?-1:1}); }
    else if (ph>=0.55){ const b=(ph-0.55)/0.45, [x,y]=parkPath(m,b), [x2]=parkPath(m,Math.min(1,b+0.01)); hill.push({f,x,y,h:G*(0.028+0.05*(1-b)),dir:(x2>=x)===!f.back?1:-1}); }
  }
  const draw=({f,x,y,h,dir})=>{
    if (f.chair){ wheelchair(c,x,y,h,{body:f.col,hair:'#5a2a1a',id:'parkchair'},dir,x*dir); return; }
    const bob = !moving ? 0 : f.jog ? Math.abs(Math.sin(ts/140))*h*0.05 : Math.abs(Math.sin(ts/230))*h*0.035;
    person(c,x,y-bob,h,{body:f.col,hair:f.jog?'#2b211b':'#8a8a8a',id:'park'+f.col});
    if (f.dog){ const d=h*0.35, dx=x+h*0.35; ell(c,dx,y-d*0.55,d*0.55,d*0.25,'#c9a050',LW*0.4); circ(c,dx+d*0.5,y-d*0.75,d*0.18,'#c9a050',LW*0.3);
      line(c,dx-d*0.3,y-d*0.4,dx-d*0.3,y,'#5e3a22',1.5); line(c,dx+d*0.3,y-d*0.4,dx+d*0.3,y,'#5e3a22',1.5); line(c,x+h*0.1,y-h*0.4,dx,y-d*0.6,P.ink,1); } };
  hill.sort((a,b)=>a.y-b.y).forEach(draw);
  /* the trees stand in front of the hill path */
  const xs=[m.p0[0],m.p1[0],m.p2[0],m.p3[0]], x0=Math.min(...xs), x1=Math.max(...xs);
  (m.trees||[]).filter(([tx,,tr])=>tx+tr>x0 && tx-tr<x1).forEach(([tx,ty,tr,col])=>{ rect(c,tx-tr*0.12,ty-tr*0.5,tr*0.24,tr*0.6,P.brown,LW*0.6); circ(c,tx,ty-tr*1.1,tr,col,LW*0.8); });
  parkFountain(c,W,G);
  front.sort((a,b)=>a.y-b.y).forEach(draw);
  if (s.screen==='game' && s.scene==='park'){
    const nx=W*0.22+Math.min(W*0.2,G*0.3)*1.2, nh=G*0.15, jacket=(x,y,h)=>{ person(c,x,y,h,{body:sunny()?'#2f3540':'#151618',hair:'#1b1b1b',skin:P.skin,trousers:true}); if (sunny()){ rect(c,x-h*0.125,y-h*0.42,h*0.25,h*0.06,'#151618',LW*0.5); poly(c,[[x-h*0.02,y-h*0.38],[x+h*0.06,y-h*0.38],[x+h*0.1,y-h*0.2],[x+h*0.03,y-h*0.2]],'#151618',LW*0.4); } else rect(c,x-h*0.11,y-h*0.66,h*0.22,h*0.05,'#2a2c30',0);
      /* a comically big spliff, and its smoke */
      const sx=x+h*0.08, sy=y-h*0.79; poly(c,[[sx,sy-h*0.012],[sx+h*0.24,sy-h*0.05],[sx+h*0.24,sy+h*0.02],[sx,sy+h*0.012]],'#f2efe6',LW*0.4); circ(c,sx+h*0.245,sy-h*0.015,h*0.022,'#ff5a2a',0);
      for (let q=0;q<3;q++){ const ph=moving?((ts/2400+q/3)%1):q/3; c.beginPath(); c.ellipse(sx+h*(0.26+ph*0.08),sy-h*(0.06+ph*0.3),h*(0.03+ph*0.05),h*0.022,0.4,0,Math.PI*2); c.fillStyle=`rgba(225,232,220,${0.55*(1-ph)})`; c.fill(); } };
    if (!s.f.weedDone){ art.nfGone=null; jacket(nx,G*0.995,nh); }
    else if (moving){ if (!art.nfGone || art.nfGone.run!==s.seed0) art.nfGone={run:s.seed0, t0:ts};
      /* he goes up in a cloud of his own smoke and isn't there when it clears */
      const q=(ts-art.nfGone.t0)/3200, by=G*0.995-nh*0.5;
      if (q<1){
        if (q<0.45){ c.save(); c.globalAlpha=Math.max(0,1-q/0.45); jacket(nx,G*0.995,nh); c.restore(); }
        for (let k=0;k<9;k++){ const a=k*2.4, grow=Math.min(1,q*3), rise=q*nh*0.35*(0.5+(k%3)*0.25);
          const px=nx+Math.cos(a)*nh*0.22*grow, py=by+Math.sin(a)*nh*0.32*grow-rise, pr=nh*(0.1+0.12*grow+0.04*(k%3));
          circ(c,px,py,pr,`rgba(228,233,224,${(q<0.2?q/0.2:1)*0.85*(1-Math.max(0,q-0.55)/0.45)})`,0); } } }
  }
}
/* Which version of Sunday dinner to draw. Matches the ending text, including which way Gerry's carving goes. */
function tableMood(){
  if (s.screen!=='ending' || !s.ending) return {k:'idle'};
  const e=s.ending;
  if (e.kind==='missed') return {k:'missed'};
  if (e.kind==='shamed') return {k:'shamed'};
  if (e.kind==='gran') return {k:e.sub||'best', peas: s.guts>=TUNE.bestGuts, carve: e.sub==='late'};
  return {k:'idle'};
}
/* Someone sitting across the table from you: head and shoulders, with a face. */
function diner(g,x,hy,r,T,o){
  const sh=hy+r*1.5, tilt=o.tilt?0.35:0;
  rect(g,x-r*0.32,hy+r*0.7,r*0.64,r*0.9,o.skin,LW*0.5);
  poly(g,[[x-r*2.5,T+r],[x-r*2.25,sh+r*0.4],[x-r*0.9,sh-r*0.05],[x+r*0.9,sh-r*0.05],[x+r*2.25,sh+r*0.4],[x+r*2.5,T+r]],o.body,LW*0.8);
  if (o.cardi){ line(g,x,sh+r*0.6,x,T,shade(o.body,0.3),2); for (let i=0;i<3;i++) circ(g,x+r*0.12,sh+r*(0.9+i*0.55),r*0.07,'#f2efe6',0); }
  if (o.collar){ poly(g,[[x-r*0.75,sh-r*0.08],[x-r*0.05,sh+r*0.55],[x-r*0.1,sh-r*0.08]],o.collar,LW*0.5); poly(g,[[x+r*0.75,sh-r*0.08],[x+r*0.05,sh+r*0.55],[x+r*0.1,sh-r*0.08]],o.collar,LW*0.5); }
  if (o.tie) poly(g,[[x-r*0.1,sh+r*0.1],[x+r*0.1,sh+r*0.1],[x+r*0.16,sh+r*1.4],[x,sh+r*1.6],[x-r*0.16,sh+r*1.4]],o.tie,LW*0.5);
  if (o.pearls) for (let i=-3;i<=3;i++) circ(g,x+i*r*0.15,sh+r*0.05+(9-i*i)*r*0.0-(i*i)*r*0.02+r*0.22,r*0.07,'#f6f2ea',LW*0.3);
  g.save(); g.translate(x,hy); g.rotate(tilt); g.translate(-x,-hy);
  circ(g,x,hy,r,o.skin,LW*0.8);
  if (o.hair==='gran'){ for (let a=0;a<=12;a++){ const t=Math.PI*(0.95+a*0.1/1.2); circ(g,x+Math.cos(t)*r*0.92,hy+Math.sin(t)*r*0.88-r*0.08,r*0.3,'#e6e2da',LW*0.4); }
    circ(g,x-r*0.25,hy-r*0.85,r*0.3,'#e6e2da',LW*0.4); circ(g,x+r*0.2,hy-r*0.9,r*0.3,'#e6e2da',LW*0.4); }
  else if (o.hair==='neat'){ g.beginPath(); g.arc(x,hy-r*0.05,r*1.04,Math.PI*0.98,Math.PI*2.02); g.quadraticCurveTo(x+r*0.4,hy-r*0.75,x-r*0.2,hy-r*0.62); g.quadraticCurveTo(x-r*0.7,hy-r*0.5,x-r*1.0,hy-r*0.1); g.closePath();
    g.fillStyle='#2b211b'; g.fill(); g.lineWidth=LW*0.6; g.strokeStyle=P.ink; g.stroke(); }
  else { g.beginPath(); g.arc(x,hy-r*0.02,r*1.02,Math.PI*1.08,Math.PI*1.92); g.lineTo(x+r*0.6,hy-r*0.55); g.quadraticCurveTo(x,hy-r*0.8,x-r*0.6,hy-r*0.55); g.closePath();
    g.fillStyle='#8a8278'; g.fill(); g.lineWidth=LW*0.6; g.strokeStyle=P.ink; g.stroke();
    ell(g,x,hy+r*0.4,r*0.36,r*0.11,'#8a8278',LW*0.4); }
  const ex=r*0.36, ey=hy+r*0.02, ink=P.ink;
  for (const d of [-1,1]){ const cx=x+d*ex;
    if (o.eyes==='happy'){ g.beginPath(); g.arc(cx,ey+r*0.06,r*0.11,Math.PI*1.15,Math.PI*1.85); g.lineWidth=2; g.strokeStyle=ink; g.stroke(); }
    else if (o.eyes==='narrow') line(g,cx-r*0.11,ey,cx+r*0.11,ey,ink,2.2);
    else if (o.eyes==='wide'){ circ(g,cx,ey,r*0.16,'#ffffff',LW*0.4); circ(g,cx,ey+r*0.02,r*0.07,ink,0); }
    else if (o.eyes==='shut'){ g.beginPath(); g.arc(cx,ey-r*0.03,r*0.1,Math.PI*0.15,Math.PI*0.85); g.lineWidth=2; g.strokeStyle=ink; g.stroke(); }
    else circ(g,cx,ey,r*0.085,ink,0);
    if (o.brows==='down') line(g,cx-d*r*0.16,ey-r*0.28,cx+d*r*0.1,ey-r*0.2,ink,2);
    if (o.brows==='up') line(g,cx-d*r*0.14,ey-r*0.24,cx+d*r*0.12,ey-r*0.32,ink,2);
    if (o.glasses){ g.beginPath(); g.arc(cx,ey,r*0.22,0,Math.PI*2); g.lineWidth=1.6; g.strokeStyle='#6a4a2a'; g.stroke(); }
    if (o.cheeks){ g.fillStyle='rgba(220,90,90,0.28)'; g.beginPath(); g.arc(cx+d*r*0.15,ey+r*0.32,r*0.15,0,Math.PI*2); g.fill(); } }
  if (o.glasses) line(g,x-ex+r*0.22,ey,x+ex-r*0.22,ey,'#6a4a2a',1.6);
  const mx=x, myy=hy+r*(o.hair==='gerry'?0.6:0.52);
  if (o.mouth==='smile'){ g.beginPath(); g.arc(mx,myy-r*0.2,r*0.3,Math.PI*0.2,Math.PI*0.8); g.lineWidth=2.2; g.strokeStyle=ink; g.stroke(); }
  else if (o.mouth==='sad'){ g.beginPath(); g.arc(mx,myy+r*0.18,r*0.24,Math.PI*1.25,Math.PI*1.75); g.lineWidth=2.2; g.strokeStyle=ink; g.stroke(); }
  else if (o.mouth==='o') ell(g,mx,myy,r*0.09,r*0.11,'#5a2a22',LW*0.3);
  else if (o.mouth==='open') ell(g,mx,myy+r*0.04,r*0.13,r*0.17,'#5a2a22',LW*0.3);
  else if (o.mouth==='chew') ell(g,mx,myy,r*0.14,r*0.05,'#5a2a22',0);
  else line(g,mx-r*0.16,myy,mx+r*0.16,myy,ink,2.2);
  g.restore();
}
/* Their hands, drawn over the dishes. */
function hands(g,x,hy,r,T,o,pose,at){
  if (!pose) return;
  const sh=hy+r*1.5, arm=(sx,hx,hy2,item)=>{ line(g,sx,sh+r*0.7,hx,hy2,P.ink,r*0.6+3); line(g,sx,sh+r*0.7,hx,hy2,shade(o.body,0.08),r*0.6);
    if (item==='mitt'){ rrect(g,hx-r*0.38,hy2-r*0.3,r*0.76,r*0.6,r*0.25,'#c9493c',LW*0.5); for (let i=0;i<3;i++) line(g,hx-r*0.3,hy2-r*0.15+i*r*0.15,hx+r*0.3,hy2-r*0.15+i*r*0.15,'#f2efe6',1); return; }
    circ(g,hx,hy2,r*0.26,o.skin,LW*0.5);
    if (item==='fork'||item==='forkup'){ line(g,hx,hy2,hx+r*0.15,hy2-r*1.0,'#a9aeb3',2.5); for (const d of [-0.08,0,0.08]) line(g,hx+r*(0.15+d),hy2-r*1.0,hx+r*(0.15+d),hy2-r*1.25,'#a9aeb3',1.4);
      if (item==='forkup'){ rect(g,hx+r*0.02,hy2-r*1.25,r*0.26,r*0.2,'#7a3e22',LW*0.3); } }
    if (item==='knifeup') line(g,hx,hy2,hx-r*0.1,hy2-r*1.1,'#a9aeb3',3);
    if (item==='yorkie'){ line(g,hx,hy2,hx+r*0.1,hy2-r*0.8,'#a9aeb3',2.5); ell(g,hx+r*0.1,hy2-r*0.95,r*0.32,r*0.2,'#c98a35',LW*0.4); ell(g,hx+r*0.1,hy2-r*0.98,r*0.14,r*0.07,'#8a5a20',0); } };
  /* resting: arms tucked in behind the dishes, just the hands on the edge of the table */
  const tucked=(item)=>{ for (const d of [-1,1]){ const hx=x+d*r*0.75, hy2=T+r*0.15;
    if (item==='mitt'){ rrect(g,hx-r*0.38,hy2-r*0.3,r*0.76,r*0.6,r*0.25,'#c9493c',LW*0.5); for (let i=0;i<3;i++) line(g,hx-r*0.3,hy2-r*0.15+i*r*0.15,hx+r*0.3,hy2-r*0.15+i*r*0.15,'#f2efe6',1); }
    else ell(g,hx,hy2,r*0.3,r*0.2,o.skin,LW*0.5); } };
  if (pose==='rest') tucked();
  if (pose==='fork'){ arm(x+r*2.0,x+r*1.15,hy+r*1.9,'fork'); }
  if (pose==='forkup'){ arm(x+r*2.0,x+r*1.2,hy+r*2.0,'forkup'); }
  if (pose==='knifeup') arm(x-r*2.0,x-r*1.25,hy+r*2.4,'knifeup');
  if (pose==='yorkie'){ arm(x+r*2.0,x+r*0.9,hy+r*1.6,'yorkie'); }
  if (pose==='mitts') tucked('mitt');
  if (pose==='slump') tucked();
  if (pose==='carve' && at){ const {beefX,my,k}=at, hx=beefX+k*0.75, hy2=my-k*0.75;
    arm(x-r*2.0,beefX+k*0.05,my-k*0.35); line(g,beefX+k*0.05,my-k*0.35,beefX-k*0.15,my-k*0.05,'#a9aeb3',2.5);
    arm(x+r*1.6,hx,hy2);
    line(g,hx-r*0.7,hy2,beefX+k*0.1,my-k*0.12,P.ink,6); line(g,hx-r*0.7,hy2,beefX+k*0.1,my-k*0.12,'#d6dade',4);
    rrect(g,hx-r*0.85,hy2-r*0.28,r*1.3,r*0.56,r*0.2,'#e9e4d8',LW*0.6); rect(g,hx-r*0.3,hy2-r*0.12,r*0.3,r*0.24,'#c9493c',LW*0.3);
    circ(g,hx,hy2,r*0.26,o.skin,LW*0.5);
    g.beginPath(); g.moveTo(hx+r*0.45,hy2); g.quadraticCurveTo(hx+r*1.4,hy2+r*0.2,hx+r*1.2,hy2+r*1.4); g.lineWidth=1.5; g.strokeStyle=P.ink; g.stroke(); }
}
/* A diner's plate across the table: full, picked at, or finished with the knife and fork laid together. */
function sidePlate(g,x,y,u,state){
  const v=u*0.38;
  ell(g,x,y,u,v,'#f8f5ee',LW*0.7); ell(g,x,y,u*0.7,v*0.68,'#ffffff',LW*0.3);
  if (state==='done'){ ell(g,x-u*0.15,y+v*0.05,u*0.35,v*0.25,'rgba(122,74,42,0.3)',0); circ(g,x+u*0.25,y-v*0.1,u*0.04,'#6fb045',0);
    line(g,x+u*0.05,y-v*0.45,x+u*0.55,y+v*0.35,'#a9aeb3',2); line(g,x+u*0.15,y-v*0.5,x+u*0.65,y+v*0.3,'#a9aeb3',2); return; }
  ell(g,x,y+v*0.08,u*0.55,v*0.5,'#7a4a2a',0);
  ell(g,x-u*0.25,y+v*0.1,u*0.25,v*0.32,'#8a4a30',LW*0.4);
  if (state==='full'){ ell(g,x+u*0.05,y-v*0.25,u*0.2,v*0.36,'#c98a35',LW*0.4); ell(g,x+u*0.05,y-v*0.28,u*0.09,v*0.15,'#8a5a20',0); }
  for (const [dx,dy] of state==='full' ? [[0.3,0.1],[0.4,-0.15]] : [[0.32,0.05]]) ell(g,x+u*dx,y+v*dy,u*0.1,v*0.2,'#e2a63c',LW*0.3);
  for (let i=0;i<(state==='full'?6:3);i++) circ(g,x-u*(0.02-i*0.06),y+v*0.4,u*0.035,'#6fb045',0);
}
/* What's on your plate. */
function yourPlate(g,px,py,u,v,mood){
  const k=mood.k;
  if (k==='missed'){ ell(g,px-u*0.15,py+v*0.1,u*0.35,v*0.22,'rgba(122,74,42,0.25)',0); circ(g,px+u*0.3,py-v*0.2,u*0.04,'#6fb045',0); ell(g,px+u*0.05,py+v*0.3,u*0.08,v*0.08,'#f08a2e',0); return; }
  const dull = k==='late', c = col => dull ? shade(col,0.12) : col;
  ell(g,px+u*0.02,py+v*0.08,u*0.6,v*0.55,c('#7a4a2a'),0);
  if (dull){ for (let i=0;i<4;i++){ g.beginPath(); g.moveTo(px-u*0.45+i*u*0.05,py-v*0.1+i*v*0.15); g.bezierCurveTo(px-u*0.1,py-v*0.3+i*v*0.15,px+u*0.1,py+v*0.1+i*v*0.15,px+u*0.45,py-v*0.05+i*v*0.15); g.strokeStyle='rgba(190,140,95,0.8)'; g.lineWidth=1.6; g.stroke(); } }
  if (k==='shamed'){ for (let i=0;i<3;i++) for (let j=0;j<3;j++) rect(g,px-u*0.5+i*u*0.13,py-v*0.05+j*v*0.22,u*0.1,v*0.18,'#8a4a30',LW*0.3); }
  else { ell(g,px-u*0.32,py+v*0.08,u*0.28,v*0.36,c('#8a4a30'),LW*0.5); ell(g,px-u*0.32,py+v*0.08,u*0.15,v*0.18,c('#c46a5a'),0);
    ell(g,px-u*0.18,py+v*0.2,u*0.26,v*0.32,c('#8a4a30'),LW*0.5); ell(g,px-u*0.18,py+v*0.2,u*0.13,v*0.15,c('#c46a5a'),0); }
  for (const [dx,dy] of [[0.28,0.15],[0.42,-0.05],[0.18,0.4]]) ell(g,px+u*dx,py+v*dy,u*0.11,v*0.2,c('#e2a63c'),LW*0.4);
  for (let i=0;i<5;i++) circ(g,px+u*(0.42+(i%2)*0.08),py+v*(0.3+i*0.1),u*0.045,c('#f08a2e'),0);
  const peas = k==='ok' && mood.peas;
  for (let i=0;i<10;i++) circ(g,px-u*(0.05-((i*37)%7)*0.03),py+v*(0.35+((i*13)%4)*0.09),u*0.035,c('#6fb045'),0);
  if (peas){ for (let i=0;i<4;i++) circ(g,px-u*(0.78-i*0.07),py-v*(0.2+(i%2)*0.08),u*0.035,'#6fb045',LW*0.2); }
  const big = k==='best' ? 1.35 : 1, yx=px+u*0.06, yy=py-v*0.3;
  ell(g,yx,yy,u*0.24*big,v*0.4*big,c('#c98a35'),LW*0.5); ell(g,yx,yy-v*0.04,u*0.11*big,v*0.17*big,c('#8a5a20'),0);
  if (k==='ok' && !peas) { /* barely touched: one tattie cut in half and left */ line(g,px+u*0.28,py+v*0.0,px+u*0.28,py+v*0.3,'#f6e2b0',2); }
}
/* The live bits at Gran's: Gerry's electric knife going, Gerry snoring, and the dog's tail. */
/* The haggis: ginger, round, legs going like the clappers. Shown wherever it's ended up, and on the endings
   screen once you've ever caught it. */
function haggisHere(){ return s.screen==='endings' ? !!(typeof loadFound==='function' && loadFound()._haggis) : !!(s.f && s.f.haggis); }
function drawHaggis(c,x,y,r,dir,ts,moving){
  const f=v=>x+dir*v;
  for (let k=0;k<4;k++){ const lx=x+(k-1.5)*r*0.45, sw=moving?Math.sin(ts/60+k*1.7)*r*0.25:0; line(c,lx,y-r*0.2,lx+sw,y+r*0.15,'#5e3a22',1.6); }
  ell(c,x,y-r*0.7,r*1.15,r*0.75,'#b8682e',LW*0.6);
  for (let k=0;k<6;k++) line(c,x-r*0.75+k*r*0.3,y-r*1.25,x-r*0.9+k*r*0.3,y-r*1.5,'#8e4a1e',1.3);
  circ(c,f(r*0.7),y-r*0.85,r*0.14,'#fff',LW*0.3); circ(c,f(r*0.74),y-r*0.85,r*0.07,P.ink,0); circ(c,f(r*1.08),y-r*0.62,r*0.09,P.ink,0);
}
/* Out from under the rhubarb, a run about, and back under: where it is at time ts, or null while it's hiding. */
function haggisRun(ts,cx,cy,span,lift,r,period){
  const ph=(ts%period)/period;
  if (ph<=0.12 || ph>=0.82) return null;
  if (ph<0.2) return {x:cx+r*0.6, y:cy+r*(1-(ph-0.12)/0.08)*0.8, dir:1};
  if (ph>=0.74) return {x:cx+r*0.6, y:cy+r*((ph-0.74)/0.08)*0.8, dir:-1};
  const q=(ph-0.2)/0.54, a=q*Math.PI*2;
  return {x:cx+Math.sin(a)*span, y:cy+lift*Math.sin(a*2)-Math.abs(Math.sin(ts/70))*r*0.25, dir:Math.cos(a)>=0?1:-1};
}
function animGran(c,W,H,ts){
  const m=art.meta.gran; if (!m) return; const moving=FX.on && !reduceMotion;
  /* If you brought the haggis, it's out the window under the rhubarb, and every so often it comes out for a run about. */
  const gw=art.meta.granWin;
  if (gw && haggisHere() && moving){
    const r=gw.wh*0.05, p=haggisRun(ts,gw.rx,gw.ry,gw.ww*0.3,gw.wh*0.02,r,11000);
    if (p){ c.save(); c.beginPath(); c.rect(gw.wx,gw.wy,gw.ww,gw.wh); c.clip();
      drawHaggis(c,p.x,p.y,r,p.dir,ts,true);
      if (art.meta.granFront) art.meta.granFront(c);   // Gran and her chair stay in front of the window
      c.restore(); }
  }
  if (m.mood==='late' && m.carve && moving && Math.floor(ts/140)%2){ const x=m.W/2+m.k*0.2, y=m.my-m.k*0.35;
    for (let i=0;i<3;i++) line(c,x+m.k*(0.1+i*0.15),y-m.k*0.25,x+m.k*(0.18+i*0.15),y-m.k*0.4,'rgba(60,60,60,0.6)',1.5); }
  if (m.mood==='missed'){
    if (moving){ for (let i=0;i<3;i++){ const ph=((ts/2600)+i/3)%1; c.globalAlpha=1-ph; c.fillStyle=P.ink; c.font=`${Math.round(m.hr*(0.5+ph*0.5))}px ${getComputedStyle(document.body).fontFamily}`;
      c.fillText('z',m.geX+m.hr*(0.9+ph*1.1),m.geY-m.hr*(0.9+ph*1.6)); } c.globalAlpha=1; }
    /* the dog Gran got for the occasion, up on the table, finishing your dinner */
    const {px,py,prx:u,pry:v}=m, wag = moving ? Math.sin(ts/90)*0.45 : 0.2, munch = moving ? Math.abs(Math.sin(ts/170))*v*0.12 : 0;
    const d=u*0.62, bx=px+u*1.3, by=py-v*0.55, foot=py+v*0.75, fur='#f1ebe0', patch='#8a5a35';
    for (const lx of [-0.55,-0.3,0.35,0.6]) rect(c,bx+lx*d-d*0.07,by,d*0.14,foot-by,fur,LW*0.6);
    c.save(); c.translate(bx+d*0.85,by-d*0.12); c.rotate(-0.6+wag); rrect(c,-d*0.05,-d*0.55,d*0.1,d*0.55,d*0.05,fur,LW*0.5); c.restore();
    ell(c,bx,by,d*0.9,d*0.38,fur,LW*0.8); ell(c,bx+d*0.25,by-d*0.1,d*0.3,d*0.2,patch,0);
    const hx=px+u*0.42, hy=py-v*0.15+munch;
    poly(c,[[bx-d*0.7,by-d*0.25],[bx-d*0.55,by+d*0.2],[hx+d*0.25,hy+d*0.05],[hx+d*0.15,hy-d*0.3]],fur,LW*0.7);
    ell(c,hx+d*0.1,hy-d*0.08,d*0.3,d*0.24,fur,LW*0.7);
    ell(c,hx-d*0.18,hy+d*0.02,d*0.2,d*0.13,fur,LW*0.6); circ(c,hx-d*0.36,hy+d*0.02,d*0.05,P.ink,0);
    ell(c,hx+d*0.2,hy-d*0.02,d*0.1,d*0.22,patch,LW*0.5);
    c.beginPath(); c.arc(hx+d*0.02,hy-d*0.14,d*0.05,Math.PI*0.1,Math.PI*0.9); c.lineWidth=1.8; c.strokeStyle=P.ink; c.stroke(); }
}
/* The News Where You Are: a studio, an anchor, a live picture of the Finnieston Crane under a blazing sun,
   and the banner. The ticker along the bottom is animated. */
DRAW.news = function(g,W,H,G){
  const bg=g.createLinearGradient(0,0,0,G); bg.addColorStop(0,'#0e2c55'); bg.addColorStop(1,'#071a36'); g.fillStyle=bg; g.fillRect(-4,-4,W+8,H+8);
  for (let i=0;i<7;i++){ g.fillStyle=`rgba(120,170,230,${0.05+0.03*(i%2)})`; g.fillRect(i*W/7,0,W/14,G*0.75); }
  /* the live picture */
  const narrow = W < G*1.3, pw = narrow ? W*0.62 : Math.min(W*0.42,G*0.95), ph = pw*0.62, px = narrow ? W*0.34 : W*0.5, py = G*0.12;
  rrect(g,px-6,py-6,pw+12,ph+12,10,'#1b2e48',LW);
  g.save(); g.beginPath(); g.rect(px,py,pw,ph); g.clip();
  const sk=g.createLinearGradient(0,py,0,py+ph); sk.addColorStop(0,'#2f8fe0'); sk.addColorStop(1,'#a8dcf5'); g.fillStyle=sk; g.fillRect(px,py,pw,ph);
  const sx=px+pw*0.74, sy=py+ph*0.3, sr=ph*0.16;
  const glow=g.createRadialGradient(sx,sy,sr*0.5,sx,sy,sr*3.2); glow.addColorStop(0,'rgba(255,240,170,0.9)'); glow.addColorStop(1,'rgba(255,240,170,0)'); g.fillStyle=glow; g.fillRect(px,py,pw,ph);
  for (let k=0;k<12;k++){ const a=k*Math.PI/6; line(g,sx+Math.cos(a)*sr*1.3,sy+Math.sin(a)*sr*1.3,sx+Math.cos(a)*sr*1.9,sy+Math.sin(a)*sr*1.9,'#ffd23a',Math.max(2,sr*0.14)); }
  circ(g,sx,sy,sr,'#ffd23a',LW*0.6);
  const river=py+ph*0.8; rect(g,px,river,pw,ph*0.2,'#3a7fb0',0);
  for (let k=0;k<6;k++) line(g,px+pw*(0.05+k*0.17),river+ph*0.08,px+pw*(0.12+k*0.17),river+ph*0.08,'rgba(255,255,255,0.5)',1.5);
  /* the Finnieston Crane: lattice tower, long jib, counterweight and cab */
  const cx=px+pw*0.32, base=river, top=py+ph*0.28, ink='#1d2a36', tw=pw*0.05;
  poly(g,[[cx-tw,base],[cx-tw*0.55,top],[cx+tw*0.55,top],[cx+tw,base]],ink,0);
  g.strokeStyle='#5d7a90'; g.lineWidth=1; g.beginPath(); for (let k=0;k<7;k++){ const y1=base-(base-top)*k/7, y2=base-(base-top)*(k+1)/7; g.moveTo(cx-tw*0.8,y1); g.lineTo(cx+tw*0.7,y2); } g.stroke();
  rect(g,cx-pw*0.22,top-ph*0.07,pw*0.5,ph*0.07,ink,0);
  rect(g,cx-pw*0.21,top-ph*0.13,pw*0.08,ph*0.07,ink,0);
  rect(g,cx-tw*0.6,top-ph*0.13,tw*1.2,ph*0.06,ink,0);
  line(g,cx+pw*0.24,top,cx+pw*0.24,river-ph*0.12,ink,1.2);
  g.restore();
  rect(g,px+8,py+8,pw*0.14,ph*0.11,'#c4262e',0); g.fillStyle='#fff'; g.font=`bold ${Math.round(ph*0.07)}px sans-serif`; g.textBaseline='middle'; g.fillText('LIVE',px+12,py+8+ph*0.058);
  /* the anchor, at the desk */
  const ax = narrow ? W*0.17 : W*0.3, ar = Math.min(G*0.075, W*0.09), ahy = G*0.42, desk = G*0.68;
  diner(g,ax,ahy,ar,desk,{body:'#283a5c', skin:look('anchor').skin, hair:'neat', collar:'#f4f4f4', tie:'#c4262e', eyes:'open', mouth:'smile'});
  poly(g,[[-4,desk],[W+4,desk],[W+4,G*1.2],[-4,G*1.2]],'#d9dee5',LW);
  rect(g,-4,desk+G*0.02,W+8,G*0.03,'#c4262e',0);
  /* the channel's logo */
  const lf=Math.round(Math.max(11,Math.min(16,W*0.03)));
  g.font=`bold ${lf}px sans-serif`; const lt='The News Where You Are', lw=g.measureText(lt).width;
  rrect(g,14,14,lw+20,lf*1.9,6,'rgba(255,255,255,0.92)',0); g.fillStyle='#0e2c55'; g.textBaseline='middle'; g.fillText(lt,24,14+lf*0.95);
  /* the banner */
  const by=G*0.76, bh=G*0.15, bf=Math.round(Math.max(13,Math.min(28,bh*0.34)));
  rect(g,-4,by,W+8,bh,'#ffffff',0);
  g.font=`bold ${bf}px sans-serif`; const bw=g.measureText('BREAKING').width+bf;
  rect(g,-4,by,bw+8,bh,'#c4262e',0); g.fillStyle='#fff'; g.textBaseline='middle'; g.fillText('BREAKING',bf*0.5,by+bh*0.5);
  g.fillStyle='#0e1c2e'; g.fillText('TAPS AFF',bw+bf*0.6,by+bh*0.33);
  const sub='Glasgow hits 23°C. Residents urged to stay calm.', room=W-bw-bf*1.0; let sf=Math.round(bf*0.62); g.font=`${sf}px sans-serif`;
  while (sf>9 && g.measureText(sub).width>room){ sf--; g.font=`${sf}px sans-serif`; }
  g.fillText(sub,bw+bf*0.6,by+bh*0.72);
  art.meta.news={y:by+bh, h:G*0.07, W};
};
function animNews(c,W,H,ts){
  const m=art.meta.news; if (!m) return;
  rect(c,-4,m.y,W+8,m.h,'#0e2c55',0);
  const f=Math.round(Math.max(11,m.h*0.5)), msg="SUN CREAM SOLD OUT ACROSS PARTICK  ·  FIRST MEN SEEN TAPS AFF ON BYRES ROAD  ·  ICE CREAM VANS REPORT RECORD MORNING  ·  SCHOOLS WOULD BE SHUT IF IT WASN'T A SUNDAY  ·  ";
  c.font=`${f}px sans-serif`; c.textBaseline='middle'; c.fillStyle='#ffffff';
  const w=c.measureText(msg).width, off = (FX.on && !reduceMotion) ? (ts*0.06)%w : 0;
  for (let k=-1;k<3;k++) c.fillText(msg,k*w-off,m.y+m.h*0.5);
}
/* The people in the subway carriage. Drawn into the scene, and again over the passing tunnel lights,
   so the lights only ever show in the windows behind them. */
/* The grab poles stand at the ends of a bench section, in the gaps between passengers, from the bench up to the
   ceiling. Drawn after the people, since they're nearer you. These two frame the wee boy's bit of bench. */
function subwayPoles(g,W,G){
  /* Subway orange, from the ceiling down to the front edge of the bench, where they're fixed. */
  const bx=W*0.5, sp=G*0.33*1.45*0.42, pw=Math.max(6,G*0.016), foot=G*0.9, top=G*0.38;
  for (const k of [-1.63,1.75]){ const x=bx+sp*k;
    rect(g,x-pw/2,top,pw,foot-top,'#f26a1b',LW*0.7); line(g,x-pw*0.15,top+4,x-pw*0.15,foot-4,'rgba(255,255,255,0.45)',Math.max(1,pw*0.25));
    rect(g,x-pw*0.9,foot-pw*0.35,pw*1.8,pw*0.7,'#6b7076',LW*0.5); }
}
function subwayPeople(g,W,G){
  const bx=W*0.5, seat=G*0.91, bh=G*0.33;
  /* A full carriage, everyone sitting along the bench, the wee boy's mum beside him. */
  const sitter=(x,sz,body,hair,skin=P.skin,woman)=>{ const bare=sunny()&&s.screen!=='title'; rect(g,x-sz*0.17,seat-sz*0.5,sz*0.34,sz*0.5,bare?skin:body,LW*0.8); if (bare && woman) rect(g,x-sz*0.165,seat-sz*0.44,sz*0.33,sz*0.08,mix(body,'#ffffff',0.2),LW*0.5); rect(g,x-sz*0.15,seat,sz*0.11,sz*0.28,shade(body,0.3),LW*0.6); rect(g,x+sz*0.04,seat,sz*0.11,sz*0.28,shade(body,0.3),LW*0.6);
    circ(g,x,seat-sz*0.64,sz*0.14,skin,LW*0.8); g.beginPath(); g.arc(x,seat-sz*0.66,sz*0.145,Math.PI,Math.PI*2); g.fillStyle=hair; g.fill(); g.lineWidth=LW*0.6; g.strokeStyle=P.ink; g.stroke(); };
  const big=bh*1.45, sp=big*0.42;
  sitter(bx-sp*1.05,big,'#7a3e5a','#5a2a1a',P.skin,true);                         // his mum
  for (const [k,body,hair,skin] of [[-2.2,'#3e4a52','#2b211b',P.skin],[-3.3,'#d8742a','#c9a050',P.skin2],[1.2,'#2d5f9a','#8a8a8a',P.skin],[2.3,'#efe6d2','#2b211b',P.skin2],[3.4,'#3f7a3a','#c9c0b0',P.skin]])
    sitter(bx+sp*k,big,body,hair,skin,k===-3.3||k===2.3);
  /* and the rest of the bench, out to the edges on a wide screen */
  const more=[['#5b4a7a','#2b211b'],['#8c3020','#c9a050'],['#2f7f86','#5a2a1a'],['#6c7378','#8a8a8a'],['#c2404f','#1b1512'],['#3a3e78','#c9c0b0']];
  for (let side of [-1,1]) for (let j=0, k=side<0?4.4:4.5; Math.abs(bx+sp*side*k-bx) < W*0.5+sp; j++, k+=1.1){
    const [bd,hr]=more[(j*2+(side>0?1:0))%more.length], id='sub'+side+j, lk=look(id);
    sitter(bx+sp*side*k,big,bd,lk.group==='white'?hr:'#1b1512',lk.skin,((lk.h>>>7)&1)===1); }
  rect(g,bx-bh*0.16,seat-bh*0.5,bh*0.32,bh*0.5,P.teal,LW*0.8);
  rect(g,bx-bh*0.14,seat,bh*0.1,bh*0.3,P.navy,LW*0.6); rect(g,bx+bh*0.04,seat,bh*0.1,bh*0.3,P.navy,LW*0.6);
  circ(g,bx,seat-bh*0.66,bh*0.16,P.skin,LW*0.8);
  g.beginPath(); g.arc(bx,seat-bh*0.68,bh*0.165,Math.PI,Math.PI*2); g.fillStyle='#c58a3a'; g.fill(); g.lineWidth=LW*0.6; g.strokeStyle=P.ink; g.stroke();
  /* If you've been sick in front of him, he is horrified. */
  const aghast = s.screen==='ending' && s.ending && s.ending.kind==='boak';
  const er = aghast ? bh*0.04 : bh*0.025;
  circ(g,bx-bh*0.05,seat-bh*0.66,er,aghast?'#fff':P.ink,aghast?LW*0.4:0); circ(g,bx+bh*0.05,seat-bh*0.66,er,aghast?'#fff':P.ink,aghast?LW*0.4:0);
  if (aghast){ circ(g,bx-bh*0.05,seat-bh*0.66,er*0.4,P.ink,0); circ(g,bx+bh*0.05,seat-bh*0.66,er*0.4,P.ink,0); ell(g,bx,seat-bh*0.58,bh*0.035,bh*0.045,'#5a1a1a',LW*0.4); }
  const bbx=bx+bh*0.55, bby=G*0.5;
  line(g,bx+bh*0.16,seat-bh*0.3,bbx,bby+bh*0.24,P.ink,1.5);
  ell(g,bbx,bby,bh*0.19,bh*0.23,P.rose,LW*0.8);
}
/* A herring gull: white head and body, grey wings with black tips, yellow beak with its red spot, pink legs. */
function seagull(c,x,y,u,dir,cry){
  const f=v=>x+dir*v;
  line(c,f(-u*0.15),y-u*0.6,f(-u*0.2),y,'#e7a0a0',Math.max(2,u*0.1)); line(c,f(u*0.15),y-u*0.6,f(u*0.18),y,'#e7a0a0',Math.max(2,u*0.1));
  ell(c,x,y-u*0.95,u*1.15,u*0.38,'#f6f4ee',LW*0.5);                                                   // lean body
  poly(c,[[f(-u*0.3),y-u*1.2],[f(u*0.75),y-u*1.22],[f(u*0.35),y-u*0.88],[f(-u*1.6),y-u*0.82],[f(-u*2.35),y-u*0.86]],'#a9b2bb',LW*0.5);   // long folded wing
  poly(c,[[f(-u*1.6),y-u*0.82],[f(-u*2.35),y-u*0.86],[f(-u*1.75),y-u*1.0]],'#1c1814',0);             // black wingtip
  for (let k=0;k<3;k++) circ(c,f(-u*(1.9+k*0.14)),y-u*0.87,u*0.035,'#f6f4ee',0);                    // white mirror spots
  const hx=f(u*(1.05-0.3*cry)), hy=y-u*(1.65+0.4*cry);
  line(c,f(u*0.75),y-u*1.12,hx,hy,'#f6f4ee',Math.max(3,u*0.34));                                      // slender neck
  ell(c,hx,hy,u*0.3,u*0.25,'#f6f4ee',LW*0.5); circ(c,hx+dir*u*0.1,hy-u*0.07,u*0.05,'#1c1814',0);
  const bx=hx+dir*u*0.26, ang=-0.25*cry;
  poly(c,[[bx,hy-u*0.05],[bx+dir*u*0.5,hy-u*0.04+ang*u*2],[bx,hy+u*0.05]],'#f2c230',LW*0.4);
  if (cry>0.3) poly(c,[[bx,hy+u*0.06],[bx+dir*u*0.42,hy+u*0.22],[bx,hy+u*0.12]],'#f2c230',LW*0.4);
  circ(c,bx+dir*u*0.36,hy-u*0.01+ang*u,u*0.045,'#d62828',0);
}
/* The gull in flight: long wings beating, head forward. */
function seagullFly(c,x,y,u,dir,flap){
  const f=v=>x+dir*v;
  for (const side of [1,-1]){ const up = side===1 ? flap : -flap*0.4;
    poly(c,[[f(-u*0.3),y],[f(u*0.35),y],[f(-u*0.2),y-u*2.2*up]],'#a9b2bb',LW*0.4);
    poly(c,[[f(-u*0.2),y-u*2.2*up],[f(-u*0.05),y-u*1.6*up],[f(-u*0.45),y-u*1.7*up]],'#1c1814',0); }
  ell(c,x,y,u*1.1,u*0.3,'#f6f4ee',LW*0.5);
  circ(c,f(u*1.15),y-u*0.12,u*0.25,'#f6f4ee',LW*0.4); poly(c,[[f(u*1.35),y-u*0.14],[f(u*1.75),y-u*0.1],[f(u*1.35),y-u*0.04]],'#f2c230',LW*0.3);
}
/* Waking up: the gull screeches on the ledge for a few seconds, then takes off out of the window,
   leaving a parting gift on the glass that stays there for the rest of the day. */
function animFlat(c,W,H,ts){
  const m=art.meta.flat; if (!m || s.screen!=='game' || s.scene!=='flat') return;
  const moving=FX.on && !reduceMotion, [wx,wy,ww,wh]=m.win, u=m.u;
  if (!s.f.gullGone && art.gullRun!==s.seed0){ art.gullRun=s.seed0; art.gullT0=ts; }   /* a fresh gull for every new morning */
  const el = s.f.gullGone ? 99 : (ts-art.gullT0)/1000;
  c.save(); c.beginPath(); c.rect(wx,wy,ww,wh); c.clip();
  if (el<3.6){ const cry = moving ? Math.max(0, Math.sin(ts/420))**3 * ((Math.floor(ts/2600)%2)?1:0) : 0.8; seagull(c,m.gx,m.gy,u,-1,cry); }
  else if (el<5.4 && moving){ const q=(el-3.6)/1.8; seagullFly(c,m.gx+q*(wx+ww+u*4-m.gx),m.gy-u*1.3-q*wh*0.18,u,1,Math.sin(ts/70)); }
  if (el>=3.7){ /* the parting gift */
    const sx=m.gx-u*0.4, sy=wy+wh*0.78; c.fillStyle='rgba(250,250,245,0.92)';
    c.beginPath(); c.ellipse(sx,sy,u*0.45,u*0.3,0.3,0,Math.PI*2); c.fill();
    c.beginPath(); c.ellipse(sx+u*0.35,sy-u*0.2,u*0.16,u*0.12,0,0,Math.PI*2); c.fill();
    for (const [dx,len] of [[-0.2,0.9],[0.1,0.6],[0.3,1.2]]){ c.fillRect(sx+u*dx,sy,u*0.08,u*len); c.beginPath(); c.arc(sx+u*dx+u*0.04,sy+u*len,u*0.06,0,Math.PI*2); c.fill(); }
    c.fillStyle='rgba(120,110,90,0.5)'; c.beginPath(); c.arc(sx-u*0.05,sy+u*0.02,u*0.07,0,Math.PI*2); c.fill(); }
  if (el>=5.4) s.f.gullGone = true;
  c.fillStyle='#e9e2cf'; c.strokeStyle=shade('#e9e2cf',0.3); c.lineWidth=1;
  for (let y=wy; y<wy+wh*0.7; y+=13){ c.fillRect(wx,y,ww,8); c.strokeRect(wx,y,ww,8); }
  c.restore();
  c.lineWidth=LW; c.strokeStyle=P.ink; c.strokeRect(wx,wy,ww,wh);
}
/* Out of the train window: back greens, tenements and the odd lamp post sliding past at different speeds. */
function trainStrip(m){
  if (art.trainStrip && art.trainStrip.key===m.ww+'x'+m.wh) return art.trainStrip;
  const r=rng(101), cv=document.createElement('canvas'), dpr=art.dpr||1; let w=0; const bs=[];
  while (w<m.ww*1.6){ const bw=90+r()*70; bs.push(bw); w+=bw; }
  cv.width=Math.ceil(w*dpr); cv.height=Math.ceil(m.wh*dpr); const g=cv.getContext('2d'); g.scale(dpr,dpr);
  let x=0; bs.forEach((bw,i)=>{ tenement(g,x,m.wh*0.78,bw,m.wh*0.62,[P.stone,P.stoneD,P.stoneL][i%3],r,P.teal); x+=bw; });
  return art.trainStrip={key:m.ww+'x'+m.wh, cv, w};
}
/* The man across the aisle. His head rises in front of the window, so the animation redraws him after the view. */
function trainMan(g,mx,sy,mh){
  /* he sits across the table from you: you see him from the table up, and the table hides the rest */
  rect(g,mx-mh*0.17,sy-mh*0.48,mh*0.34,mh*0.44,sunny()?P.skin:'#7b5a3a',LW*0.8);
  circ(g,mx,sy-mh*0.62,mh*0.13,P.skin,LW*0.8);
  g.beginPath(); g.arc(mx,sy-mh*0.64,mh*0.135,Math.PI*1.05,Math.PI*1.95); g.fillStyle='#9a9a9a'; g.fill(); g.lineWidth=LW*0.6; g.strokeStyle=P.ink; g.stroke();
  rrect(g,mx-mh*0.16,sy-mh*0.02,mh*0.22,mh*0.07,3,'rgba(235,240,240,0.9)');   // the empty packet on the table
}
function animTrain(c,W,H,ts){
  const m=art.meta.train; if (!m) return;
  const moving=FX.on && !reduceMotion, {wx,wy,ww,wh}=m, T = moving ? ts : 0;
  c.save(); c.beginPath(); c.roundRect ? c.roundRect(wx,wy,ww,wh,16) : c.rect(wx,wy,ww,wh); c.clip();
  const [top,low]=skyCols(); rect(c,wx,wy,ww,wh,low,0); rect(c,wx,wy,ww,wh*0.35,top,0);
  const st=trainStrip(m), off=(T*ww*0.00012)%st.w;
  for (let k=-1;k<2;k++) c.drawImage(st.cv,wx-off+k*st.w,wy,st.w,wh);
  rect(c,wx,wy+wh*0.78,ww,wh*0.22,P.grass,0);
  const near=(T*ww*0.0006)%(ww*0.6);
  for (let k=-1;k<3;k++){ const px=wx+ww-near+k*ww*0.6-ww*0.6; line(c,px,wy,px,wy+wh,'#4a4f55',Math.max(3,ww*0.008)); rect(c,px-ww*0.012,wy+wh*0.08,ww*0.024,wh*0.03,'#4a4f55',0); }
  const wash=[P.rose,P.white,P.mustard,P.blue,P.white,P.teal], wo=(T*ww*0.0003)%(ww*1.4);
  line(c,wx,wy+wh*0.84,wx+ww,wy+wh*0.81,P.ink,1.2);
  for (let k=0;k<wash.length;k++){ const lx=wx+ww*1.2-wo+k*ww*0.08; rect(c,lx,wy+wh*0.83-k*1.2,ww*0.05,wh*0.08,wash[k],LW*0.5); }
  c.restore();
  c.lineWidth=LW; c.strokeStyle=P.ink; if (c.roundRect){ c.beginPath(); c.roundRect(wx,wy,ww,wh,16); c.stroke(); } else c.strokeRect(wx,wy,ww,wh);
  /* the man across the aisle works his way through the tuna and sweetcorn, one slow bite at a time */
  const man=m.man; if (!man) return; const {mx,sy,mh}=man;
  trainMan(c,mx,sy,mh);
  /* unless you've been sick in front of him, in which case it goes back in its packet and stays there */
  const putAway = s.screen==='ending' && s.ending && s.ending.kind==='boak';
  if (putAway){ poly(c,[[mx-mh*0.13,sy-mh*0.04],[mx-mh*0.0,sy-mh*0.04],[mx-mh*0.065,sy-mh*0.12]],P.cream,LW*0.5);
    circ(c,mx-mh*0.02,sy-mh*0.08,mh*0.04,P.skin,LW*0.4); return; }
  const cyc=6500, n=moving ? Math.floor(ts/cyc) : 1, f=moving ? (ts%cyc)/cyc : 0, bites=n%5;
  const up = f<0.15 ? 0 : f<0.3 ? (f-0.15)/0.15 : f<0.5 ? 1 : f<0.65 ? 1-(f-0.5)/0.15 : 0, e=up*up*(3-2*up);
  const left = bites + (f>0.4 ? 1 : 0), size = left>=5 ? 0 : 1-left*0.17;
  const hx=mx+mh*0.02, hy=sy-mh*0.27+(-mh*0.21)*e;
  line(c,mx+mh*0.15,sy-mh*0.44,hx+mh*0.07,hy+mh*0.03,sunny()?P.skin:'#7b5a3a',Math.max(3,mh*0.07));
  if (size>0){ const k=mh*0.13*size*(1-0.25*e); poly(c,[[hx-k,hy+mh*0.06],[hx+k,hy+mh*0.06],[hx,hy+mh*0.06-k*1.15]],P.cream,LW*0.7);
    line(c,hx-k*0.7,hy+mh*0.03,hx+k*0.7,hy+mh*0.03,P.mustard,LW*0.8); }
  circ(c,hx+mh*0.07,hy+mh*0.05,mh*0.04,P.skin,LW*0.4);
  if (moving && f>0.62 && f<0.95 && size>0){ const ch=Math.abs(Math.sin(ts/90)); ell(c,mx,sy-mh*0.555,mh*0.035,mh*0.012+ch*mh*0.01,'#5a2a22',0); }
}
/* Out of the front of the bus: the road markings and lamp posts coming towards you. */
function animBus(c,W,H,ts){
  const m=art.meta.bus; if (!m) return;
  const moving=FX.on && !reduceMotion, {wx,wy,ww,wh,vx,vy}=m, T = moving ? ts : 0, y0=vy+wh*0.04, y1=wy+wh;
  c.save(); c.beginPath(); c.rect(wx,wy,ww,wh); c.clip();
  for (let k=0;k<5;k++){ const f=((T/1400+k/5)%1), e=f*f, y=y0+(y1-y0)*e; rect(c,vx-2-6*e,y,4+12*e,wh*0.04*e+2,P.white,0); }
  for (const side of [-1,1]) for (let k=0;k<2;k++){ const f=((T/2600+k/2+(side>0?0.25:0))%1), e=f*f*f, x=vx+side*(ww*0.05+(ww*0.5)*e), yb=y0+(y1-y0)*e*1.1, h=wh*(0.08+1.1*e);
    line(c,x,yb,x,yb-h,'#4a4f55',Math.max(1.5,ww*0.008*e+1)); rect(c,x-side*h*0.12,yb-h,side*h*0.12,Math.max(2,h*0.03),'#4a4f55',0); }
  c.restore();
  line(c,vx,wy,vx,wy+wh,P.ink,LW*1.6);
}
const ANIM = {
  train: animTrain,
  bus: animBus,
  kgdali: animDali,
  flat: animFlat,
  street: animStreet,
  bar: animBar,
  park: animPark,
  central: animCentral,
  duke: animDuke,
  kghall: animHaggis,
  backgreen(c,W,H,ts){
    const m=art.meta.bg; if (!m || !haggisHere()) return; const moving=FX.on && !reduceMotion, r=m.G*0.035, G=m.G;
    const p = moving ? haggisRun(ts,m.rbx-G*0.12,G-G*0.006,G*0.22,G*0.02,r,9000) : {x:m.rbx-G*0.2, y:G-G*0.005, dir:1};
    if (p) drawHaggis(c,p.x,p.y,r,p.dir,ts,moving);
  },
  news: animNews,
  gran: animGran,
  sauchiehall(c,W,H,ts){
    const m=art.meta.saucy; if (!m) return;
    const moving = FX.on && !reduceMotion;
    if (moving) m.flash.forEach((f,i)=>{ if (Math.floor(ts/(380+i*170))%2){ c.fillStyle='rgba(255,255,255,0.5)'; c.fillRect(f[0],f[1],f[2],f[3]); } });
    /* everyone coming and going, and the hen party dancing to the busker, drawn back to front */
    const live=[], T = moving ? ts : 1000;
    m.crowd.forEach(cr=>live.push([cr.y,()=>cr.draw(c)]));
    (m.pigeons||[]).forEach(p=>live.push([p.y,()=>pigeon(c,p.x+(moving?Math.sin(ts/1700+p.ph)*p.u*1.2:0),p.y,p.u,p.dir,moving?Math.max(0,Math.sin(ts/260+p.ph*2)):0.3)]));
    m.walkers.forEach(w=>{ const span=W+200, xpos=((ts*w.v+w.o)%span)-100, x=w.dir>0?xpos:W-xpos;
      live.push([w.y, w.chair ? ()=>wheelchair(c, x, w.y, w.h, {body:w.col, hair:w.hair, id:'chair'+w.y.toFixed(0)}, w.dir, moving?xpos:0)
                              : ()=>person(c, x, w.y-Math.abs(Math.sin(T/210+w.o))*w.h*0.04, w.h, {body:w.col, hair:w.hair})]); });
    (m.hens||[]).forEach(hn=>live.push([hn.y,()=>{ const ph=m.hOf(hn.y), beat=T/330+hn.k*0.9, bounce=Math.abs(Math.sin(beat))*ph*0.05, sway=Math.sin(beat/2)*ph*0.04, x=hn.x+sway, fy=hn.y-bounce;
      const up = Math.sin(beat/2+hn.k)>0;
      line(c,x-ph*0.1,fy-ph*0.6,x-ph*(up?0.22:0.2),fy-ph*(up?0.98:0.4),P.skin,Math.max(2,ph*0.04)); line(c,x+ph*0.1,fy-ph*0.6,x+ph*(up?0.2:0.24),fy-ph*(up?0.95:0.75),P.skin,Math.max(2,ph*0.04));
      person(c,x,fy,ph,{body:hn.bride?'#f4f1ea':'#ff7fb6',hair:hn.hair,id:'hen'+hn.k,woman:true,dress:true});
      if (!hn.bride) line(c,x-ph*0.1,fy-ph*0.64,x+ph*0.11,fy-ph*0.3,'#ffffff',Math.max(2,ph*0.045));
      else { c.beginPath(); c.arc(x,fy-ph*0.93,ph*0.07,Math.PI,0); c.strokeStyle=P.mustard; c.lineWidth=Math.max(2,ph*0.03); c.stroke(); } }]));
    /* the Hare Krishnas, while they're passing: a line down the middle of the street in saffron and white, drum and cymbals going */
    if (s.screen==='game' && s.scene==='centre' && s.f.krishnaAt && s.f.krishnaVisit===s.visits.centre){
      if (art.krKey!==s.seed0+'|'+s.f.krishnaAt){ art.krKey=s.seed0+'|'+s.f.krishnaAt; art.krT0=ts; }
      const el=(ts-art.krT0)/13000, y=m.at(0.8), ph=m.hOf(y), gap=ph*0.42;
      if (el<1.15 || !moving) for (let k=0;k<7;k++){ const x = moving ? -gap*2+(W+gap*9)*el-k*gap : W*0.3+k*gap, step = moving ? Math.abs(Math.sin(T/260+k))*ph*0.025 : 0;
        live.push([y+k*0.01,()=>{ const robe=k%3===1?'#f4f1ea':'#f39c1f', id='krishna'+k, sk=look(id).skin;
          person(c,x,y-step,ph,{body:robe,hair:sk,skin:sk,dressed:1});
          line(c,x-ph*0.1,y-step-ph*0.64,x+ph*0.11,y-step-ph*0.3,'#e05a2a',Math.max(2,ph*0.04));
          if (k===2){ ell(c,x+ph*0.02,y-step-ph*0.45,ph*0.2,ph*0.07,'#9a5a2a',LW*0.6); }
          if (k===4 && moving && Math.sin(T/180)>0.5){ circ(c,x-ph*0.2,y-step-ph*0.62,ph*0.04,'#e8c160',0); circ(c,x+ph*0.2,y-step-ph*0.62,ph*0.04,'#e8c160',0); } }]); }
    }
    live.sort((a,b)=>a[0]-b[0]).forEach(([,draw])=>draw());
  },
  subway(c,W,H,ts){
    const m=art.meta.subway; if (!m || reduceMotion) return;
    c.save(); c.beginPath(); m.forEach(w=>c.rect(w[0],w[1],w[2],w[3])); c.clip();
    c.strokeStyle='rgba(255,214,140,0.6)'; c.lineWidth=2.5; c.beginPath();
    for (let i=0;i<5;i++){ const y=m[0][1]+m[0][3]*(0.18+i*0.16); const off=(ts*(0.8+i*0.15)+i*211)%(W+300); const x=W+150-off; c.moveTo(x,y); c.lineTo(x+70+i*14,y); }
    c.stroke(); c.restore();
    subwayPeople(c,W,art.G); subwayPoles(c,W,art.G);
  }
};

function artInit(){
  art.cv=document.getElementById('scene'); art.ctx=art.cv.getContext('2d'); art.sv=document.getElementById('surround');
  addEventListener('resize', ()=>{ artResize(); art.sig=''; sceneUpdate(); });
  artResize();
  for (let i=0;i<220;i++) art.drops.push({x:Math.random(), y:Math.random(), v:0.6+Math.random()*0.6});
  requestAnimationFrame(frame);
}
/* On a wide screen the picture keeps the proportions it was drawn for: it's drawn in a centred column (the stage),
   and the rest of the screen shows the same place, wider, dimmed and softened behind it (the surround). */
function stageWidth(vw, vh){ return (vw >= 900 && vw/vh > 1.05) ? Math.round(Math.min(vw-160, 900, Math.max(720, vh*0.82))) : vw; }
function artResize(){
  art.dpr=Math.min(window.devicePixelRatio||1,2); art.VW=window.innerWidth; art.H=window.innerHeight;
  art.W=stageWidth(art.VW, art.H); art.staged = art.W < art.VW; art.left=Math.round((art.VW-art.W)/2);
  art.cv.width=Math.round(art.W*art.dpr); art.cv.height=Math.round(art.H*art.dpr);
  art.cv.style.left=art.left+'px'; art.cv.style.width=art.W+'px';
  document.body.classList.toggle('staged', art.staged);
  if (art.sv){ art.sv.width=Math.round(art.VW*Math.min(art.dpr,1)); art.sv.height=Math.round(art.H*Math.min(art.dpr,1)); }
  LW=Math.max(2,Math.min(art.W,art.H)/240);
}
/* The surround: the scene drawn across the whole screen. Drawn first, so the stage's own drawing has the last say
   over anything the scene remembers for its animation (art.meta). */
function drawSurround(key){
  if (!art.sv) return; const sc=art.sv.getContext('2d');
  sc.setTransform(1,0,0,1,0,0); sc.clearRect(0,0,art.sv.width,art.sv.height);
  if (!art.staged) return;
  const k=art.sv.width/art.VW; sc.setTransform(k,0,0,k,0,0); sc.lineJoin='round'; sc.lineCap='round';
  const keepLW=LW; LW=Math.max(2,Math.min(art.VW,art.H)/240);
  art.surroundPass = true;
  try { (SURROUND[key]||DRAW[key]||DRAW.city)(sc,art.VW,art.H,art.G); } catch(e){}
  art.surroundPass = false;
  LW=keepLW;
}
/* Places whose own picture has things in it that should only appear once (a poster, a telly, a named pub):
   their surround is the room or street itself, without them. Everywhere else the surround is the scene, drawn
   wide, with its one-off landmarks left out (see art.surroundPass in the scenes). */
const SURROUND = {
  flat(g,W,H,G){   // the wallpaper, the skirting and the carpet, all the way round
    const floorY=G-G*0.1;
    g.fillStyle=g.createPattern(tile70(Math.max(70,Math.min(W,H)*0.17)),'repeat'); g.fillRect(0,0,W,floorY);
    rect(g,-4,floorY,W+8,H-floorY+4,'#7a4a2a',0);
    const r=rng(4); g.fillStyle='#9a5d33'; for(let i=0;i<600;i++){ g.fillRect(r()*W,floorY+r()*(H-floorY),3,3); }
    rect(g,-4,floorY-G*0.03,W+8,G*0.03,P.cream);
  },
  bar(g,W,H,G){    // panelled wall, shelves of bottles the length of the room, the bar top
    rect(g,-4,-4,W+8,H+8,P.wood,0);
    g.strokeStyle=shade(P.wood,0.25); g.lineWidth=2; for (let x=0;x<W;x+=Math.max(60,W*0.1)) g.strokeRect(x+6,G*0.56,Math.max(60,W*0.1)-12,G*0.1);
    const gy=G*0.14, gh=G*0.4, r=rng(78), bc=['#2f6b3a','#7a2a1f','#c79a3a','#3b4f7a','#e3d3a8','#5b2a4a'];
    rect(g,-4,gy,W+8,gh,'#76847e',LW);
    for (let k=0;k<3;k++){ const sy=gy+gh*(0.33+k*0.32); rect(g,-4,sy,W+8,G*0.015,P.woodD,LW*0.5);
      let x=4; while (x<W-14){ const bw=9+r()*7, bh=gh*(0.16+r()*0.08), col=bc[Math.floor(r()*bc.length)];
        rect(g,x,sy-bh,bw,bh,col,LW*0.45); rect(g,x+bw*0.3,sy-bh-bh*0.25,bw*0.4,bh*0.25,col,LW*0.45); x+=bw+5; } }
    rect(g,-4,G*0.66,W+8,G*0.05,P.woodD,LW); rect(g,-4,G*0.71,W+8,H,'#5a341f',LW); line(g,0,G*0.92,W,G*0.92,P.brass,LW*1.4);
  }
};
function focusG(){
  const H=art.H, el=document.querySelector('.window');
  if (!el) return H*0.6;
  const r=el.getBoundingClientRect(), top=r.top+window.scrollY, bot=r.bottom+window.scrollY;
  return Math.max(H*0.42, Math.min(H*0.78, bot-(bot-top)*0.06));
}
function artBuild(key){
  const {W,H,dpr}=art; const off=document.createElement('canvas'); off.width=Math.round(W*dpr); off.height=Math.round(H*dpr);
  const g=off.getContext('2d'); g.setTransform(dpr,0,0,dpr,0,0); g.lineJoin='round'; g.lineCap='round';
  (DRAW[key]||DRAW.city)(g,W,H,art.G); return off;
}
function artKey(){
  if (s.screen==='game' && s.news) return 'news';
  if (s.screen==='whole') return 'backgreen';
  if (s.screen==='coda') return 'flat';
  if (s.screen==='credits') return 'flat';
  if (s.screen==='endings') return (typeof loadFound==='function' && loadFound().whole) ? 'backgreen' : 'gran';
  if (s.screen==='title') return 'flat';
  if (s.screen==='ending') return (s.ending.kind==='gran'||s.ending.kind==='shamed'||s.ending.kind==='missed') ? 'gran' : (ART_KEY[s.lastPlace]||'city');
  return ART_KEY[s.scene]||'city';
}
function sceneUpdate(){
  if (!art.cv) return;
  const key=artKey();
  /* Opening the status panel on a phone pushes the picture's frame down; the picture itself stays put
     rather than stretching to follow it. */
  if (!(s.screen==='game' && typeof statusOpen!=='undefined' && statusOpen && art.G)) art.G=focusG();
  const sig = key+'|'+s.screen+'|'+(s.ending&&s.ending.id)+'|'+Math.round(s.t)+'|'+s.cone+'|'+!!s.f.coneReturned+'|'+!!s.f.coneMuseum+'|'+!!s.f.dukeDream+'|'+Math.round(art.G);
  if (sig!==art.sig){
    const changed = key!==art.key;
    if (changed && art.off){ art.prev=art.off; art.fade=performance.now(); }
    drawSurround(key);
    art.off=artBuild(key); art.key=key; art.sig=sig;
  }
  art.outdoor = OUTDOOR.has(key);
  let sat, sick=0, blur=0, bright=1, vig, hue=0;
  const b=badness();
  if (s.screen==='game' && s.news){ sat=1.1; vig=0; art.rain=0; }
  else if (s.screen==='title'){ sat=0.35; blur=7; bright=0.5; vig=0.9; art.rain=0; }
  else if (s.screen==='endings'||s.screen==='whole'){ sat=1.1; vig=0.12; art.rain=0; }
  else if (s.screen==='credits'){ sat=1.3; vig=0; art.rain=0; }
  else if (s.screen==='coda'){ sat=1.35; vig=0; art.rain=0; }
  else if (s.screen==='ending'){
    const e=s.ending;
    if (false){ }
    else if (e.kind==='gran'){ sat = e.sub==='best'?1.35:e.sub==='ok'?0.85:1.05; vig=e.sub==='best'?0:0.2; art.rain=0; }
    else if (e.kind==='boak'){ sat=0.6; sick=0.7; vig=0.4; art.rain=0.6; }
    else if (e.kind==='collapse'){ sat=0.25; blur=6; vig=0.5; art.rain=0.8; }
    else if (e.kind==='fear'){ sat=0.08; bright=0.6; vig=1; art.rain=0.9; }
    else if (e.kind==='dry'){ sat=0.5; sick=0.9; hue=-60; bright=1.15; vig=0.5; art.rain=0; }
    else if (e.kind==='whitey'){ sat=0.04; sick=0.15; bright=1.5; vig=0.35; art.rain=0.3; }
    else if (false){ }
    else if (e.kind==='endofline'){ sat=0.9; bright=0.8; vig=0.3; art.rain=0.4; }
    else if (e.kind==='tonic'){ sat=0.8; hue=-40; bright=0.7; vig=0.7; art.rain=0; }
    else if (e.kind==='bedrot'){ sat=0.3; bright=0.62; vig=0.6; art.rain=0; }
    else if (e.kind==='conehome'){ sat=1.2; vig=0.05; art.rain=0; }
    else if (e.kind==='duke'){ sat=1.3; vig=0.05; art.rain=0; }
    else if (e.kind==='coneshame'){ sat=0.3; hue=-25; bright=0.7; vig=1; art.rain=0.6; }
    else if (e.kind==='shamed'){ sat=0.4; bright=0.85; vig=0.55; art.rain=0; }
    else if (e.kind==='spiral'){ sat=1.7; hue=-18; vig=0.25; art.rain=0; }
    else { sat=0.04; bright=0.8; vig=0.6; art.rain=1; }
  } else {
    const w=1-b;
    sat = 0.12 + Math.pow(w,1.4)*1.3;
    blur = s.head>60 ? (s.head-60)/40*2.4 : 0;
    sick = s.guts>55 ? (s.guts-55)/45*0.55 : 0;
    vig = Math.max(0,(s.fear-20)/80);
    art.rain = Math.max(0, Math.min(1, b*1.5-0.25));
    if (s.f.weed && s.t < (s.f.highUntil||0)){ hue += 40 + 30*Math.sin(s.t/7); sat += 0.35; }
    if (s.water < 20){ const d=(20-s.water)/20; sat *= 1-d*0.6; bright = 1 + d*0.18; }
  }
  if (sunny() && (s.screen==='game' || s.screen==='ending')){ art.rain = 0; bright *= 1.05; sat += 0.12; }
  const live = s.screen==='game' && !s.news;
  art.sway = live ? Math.max(0,(s.head-50)/50) : 0;
  art.tilt = live ? (s.guts-45)/55*0.02 : 0;
  art.throb = live && s.head>=70 ? (s.head-70)/30 : 0;
  art.sea = live && s.guts>=75 ? (s.guts-75)/25 : 0;
  art.para = live && s.fear>=70 ? (s.fear-70)/30 : 0;
  document.getElementById('vignette').classList.toggle('breathe', FX.on && !reduceMotion && art.para>0);
  if (!art.filterSet){ art.cv.style.transition='none'; }
  art.cv.style.filter = `saturate(${sat.toFixed(2)}) sepia(${sick.toFixed(2)}) hue-rotate(${(sick*70+hue).toFixed(0)}deg) brightness(${bright}) blur(${blur.toFixed(1)}px)`;
  document.getElementById('vignette').style.opacity = (vig*0.9).toFixed(2);
  if (!art.filterSet){ art.filterSet=true; void art.cv.offsetWidth; requestAnimationFrame(()=>{ art.cv.style.transition=''; }); }
  if (s.screen==='game') AU.bTarget = b;
  setAmbience(ambKey());
}
let lastFrame=0;
function frame(ts){
  requestAnimationFrame(frame);
  if (!art.off || ts-lastFrame<33) return; lastFrame=ts;
  const c=art.ctx, {W,H,dpr}=art;
  c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,art.cv.width,art.cv.height);
  c.setTransform(dpr,0,0,dpr,0,0);
  const moving = FX.on && !reduceMotion;
  const rock = ['bus','train','subway'].includes(art.key) && s.screen==='game' ? 1 : 0;
  if (moving && (art.sway>0 || art.tilt!==0 || art.throb>0 || art.sea>0 || rock)){
    const beat = Math.pow(Math.max(0, Math.sin(ts/1050*Math.PI)), 12);
    const a = Math.sin(ts/2600)*0.012*art.sway + art.tilt + Math.sin(ts/2400)*0.03*art.sea + rock*Math.sin(ts/900)*0.004;
    const sc = 1.06 + 0.02*art.sway*Math.sin(ts/3700) + 0.02*art.throb*beat;
    c.translate(W/2,art.G + Math.sin(ts/1900)*8*art.sea); c.rotate(a); c.scale(sc,sc); c.translate(-W/2,-art.G);
  }
  const fadeT = art.prev ? Math.min(1,(ts-art.fade)/700) : 1;
  if (art.prev && fadeT<1){ c.drawImage(art.prev,0,0,W,H); c.globalAlpha=fadeT; }
  else art.prev=null;
  c.drawImage(art.off,0,0,W,H); c.globalAlpha=1;
  if (ANIM[art.key]) ANIM[art.key](c,W,H,ts);
  animTraffic(c,W,H,ts);
  if (art.key==='street') drawProcession(c,W,art.G,ts);
  c.setTransform(dpr,0,0,dpr,0,0);
  if (art.outdoor && art.rain>0.02){
    const n=Math.floor(art.drops.length*art.rain);
    c.strokeStyle='rgba(225,232,236,0.55)'; c.lineWidth=1.2; c.beginPath();
    for (let i=0;i<n;i++){
      const d=art.drops[i];
      if (!reduceMotion){ d.y += 0.03*d.v; d.x -= 0.006*d.v; if (d.y>1){ d.y-=1; d.x=Math.random()*1.1; } if (d.x<0) d.x+=1.1; }
      const x=d.x*W, y=d.y*H; c.moveTo(x,y); c.lineTo(x-4,y+16);
    }
    c.stroke();
  }
  if (moving && art.throb>0){
    const beat = Math.pow(Math.max(0, Math.sin(ts/1050*Math.PI)), 12);
    c.fillStyle = `rgba(90,10,10,${(0.12*art.throb*beat).toFixed(3)})`; c.fillRect(0,0,W,H);
  }
  /* The Fear: now and then, a pair of eyes in the dark that's gone when you look again. */
  if (art.para>0 && FX.on){
    if (!art.eyes || ts > art.eyes.until + art.eyes.gap){
      art.eyes = {x:W*(0.1+Math.random()*0.8), y:art.G*(0.25+Math.random()*0.5), at:ts, until:ts+700, gap:2500+Math.random()*5000/(0.3+art.para)};
    }
    if (ts < art.eyes.until){
      const k = Math.sin((ts-art.eyes.at)/700*Math.PI), e = art.eyes, sz = Math.max(4, art.G*0.012);
      c.globalAlpha = 0.75*k*Math.min(1,0.4+art.para);
      for (const dx of [-sz*1.6, sz*1.6]){ c.beginPath(); c.ellipse(e.x+dx,e.y,sz,sz*0.55,0,0,Math.PI*2); c.fillStyle='#f4f1ea'; c.fill(); c.beginPath(); c.arc(e.x+dx,e.y,sz*0.38,0,Math.PI*2); c.fillStyle='#111'; c.fill(); }
      c.globalAlpha = 1;
    }
  }
}

