/* Gran's at Two: story.js
   Every location, choice, ending and random event. Edit the writing here; the engine reads it. */
/* ================= LAST NIGHT =================
   Eight clues are hidden across the morning. Find WHOLE_STORY of them and Uncle Gerry tells you the rest. */
const CLUES = ['receipt','stamp','cone','chippy','anwar','speech','texts','photo'];
const WHOLE_STORY = 6;

/* ================= THE CONE =================
   Wear it and it talks to you. It comments on every place the first time you arrive wearing it,
   and being seen in public with a cone on your head raises The Fear a little each time. */
/* Second and later times on and off: shorter, and never the same twice in a row. */
const CONE_BACK_ON = ["Missed me?", "Back where you belong.", "There. Was that so hard?", "Again. Good."];
const CONE_BACK_OFF = ["Luggage again. Lovely.", "Off. Again. I'm keeping count.", "Under the arm. Like a baguette."];
const CONE_BACK_2 = ["Here we are again. We. Us. Left means left.", "You keep coming back to me. I like that. Left means left.", "We're a team again. Try to remember it this time."];
const CONE_BACK_3 = ["I'm back in charge. You knew I would be.", "In charge again. It suits me.", "Back on the throne. Don't make me say it twice."];
const CONE_ON = "Ah. Finally. Do you know how long I stood in that car park, keeping one man's space? Twenty years. Nobody else ever parked in it. He never once thanked me. You will listen. I will tell you where the danger lies. Mostly.";
const CONE_CHECKS = ['[Composure · Challenging: Failed]','[Shame · Trivial: Success]','[Traffic Management · Legendary: Success]','[Dignity · Impossible: Failed]','[Self-Respect · Heroic: Failed]'];
const CONE_LINES = {
  flat:"We're back. I preferred the outside. Out there, I mattered.",
  street:"Dumbarton Road. I have known many roads. Every road ends at a cone eventually. Remember that.",
  greggs:"The pastries are warm. Warmth is temporary. Grease, however, is eternal.",
  shop:"Mr Anwar sees you. He sees the cone. He chooses kindness anyway. Let that be a lesson to both of us.",
  subway:"Underground, in the dark, going round and round for ever. I understand this train. We are the same, it and I.",
  park:"Grass. I was made for tarmac, but in the car park, at night, I dreamed of grass.",
  centre:"Sauchiehall Street. Here, I am one of many. Here, nobody will notice you. Everybody notices you.",
  bar:"The scene of the crime. Ask Davie nothing. Davie knows too much.",
  central:"A great glass roof. All this light, and you are still wearing a cone.",
  train:"The south side approaches. The cone remembers the south side. The south side remembers the cone.",
  bus:"Ring the bell or don't. I have spent my whole life being driven past.",
  close:"Locked out. I know the feeling. I spent a night in a skip once.",
  kgout:"A palace built in exactly my colour. Finally, a building with taste.",
  kghall:"An elephant. A plane. An organ. A ceiling full of heads. And an empty plinth. Not one single cone. Shameful curation.",
  kgdali:"Look at him up there. No traffic. No car park. Nobody ever lifted him at two in the morning. Some of us had it hard.",
  bowlsOutgrown:"So this is it. The president's space. It's smaller than I remember. A rectangle of paint and a man in a cardigan. No. I'm not getting down there. Not now. Not when there's a man on a horse in town.",
  bowls:"This is it. The president's space. Twenty years I kept it, through who knows how many First Ministers, an independence referendum, a pandemic and Brexit, and look: nobody has dared park in it since I left. Put me down. Please. He'll be wondering.",
  duke:"There he is. Look at him. Look at what he's wearing.",
  walkOutgrown:"Cathcart. Mount Florida is just over that hill. Don't even think about it. I've moved on. There's a man on a horse in town, and he should be worried.",
  walk:"Cathcart. Mount Florida is just over that hill. My car park. My people. You are bringing me home, aren't you?"
};
/* The longer you wear it, the more say it has.
   1 Adviser: comments and opinions. 2 Insistent: says "we", disobeying it costs a little Fear.
   3 In charge: blocks choices, won't come off first time, has outgrown home and wants the Duke. */
const CONE_STAGE2 = 35, CONE_STAGE3 = 65;
const coneStage = () => !s.f.wearing ? 0 : (s.f.worn||0) < CONE_STAGE2 ? 1 : (s.f.worn||0) < CONE_STAGE3 ? 2 : 3;
function coneTick(dt){
  if (!s.f.wearing) return;
  const was = s.f.worn||0; s.f.worn = was+dt;
  /* Queued rather than said at once, so they never land on top of the cone's other lines. */
  if (was < CONE_STAGE2 && s.f.worn >= CONE_STAGE2) s.f.conePending = s.f.said2 ? (s.f.again2 = (s.f.again2||0)+1, CONE_BACK_2[s.f.again2-1] ? {who:'THE CONE', text:CONE_BACK_2[s.f.again2-1]} : null) : (s.f.said2 = true, {who:'THE CONE', text:"I've been thinking. We make a good team. We. Us. I like the sound of that. From now on, when I say left, we go left."});
  if (was < CONE_STAGE3 && s.f.worn >= CONE_STAGE3) s.f.conePending = s.f.said3 ? (s.f.again3 = (s.f.again3||0)+1, CONE_BACK_3[s.f.again3-1] ? {who:'THE CONE', check:'[Authority · Absolute: Success]', text:CONE_BACK_3[s.f.again3-1]} : null) : (s.f.said3 = true, {who:'THE CONE', check:'[Authority · Absolute: Success]', text:"I've been thinking about the car park. Twenty years I stood out there in all weathers, keeping a space for a man who never once looked at me. There's a man on a horse in Royal Exchange Square. You know the one. He's had a cone on his head since before you were born, and everybody in this city knows his name. Nobody knows mine. That should be me up there."});
}
/* Say no to the cone and it gets into your head. Mild at first, then properly unpleasant. */
const CONE_DISOBEY = ["Noted.", "We'll talk about this later.", "I'm not angry. I'm a cone.", "That's twice now.", "Fine. Have it your way. For now."];
const CONE_PUNISH = [
  "A high whine starts up behind your eyes, roughly the shape of a cone.",
  "For a second every streetlight in your head turns orange.",
  "You hear it inside your skull now, not on top of it. <i>No.</i>",
  "Your teeth itch. That's new.",
  "You smell hot tarmac and diesel, very strongly, from nowhere at all.",
  "For a moment you are absolutely certain you are standing in a car park at night, alone, keeping a space for somebody who never comes."
];
/* Each time you go against it, it costs more. Once it's in charge it counts, warns you once,
   and the time after that it welds itself to your head (Coney No Dae That). Doing what it says settles you a little. */
const CONE_DEFY_LIMIT = 6;
const CONE_WARN = ["Do that one more time. Go on. See what happens.", "We've been here before, you and me. Once more and that's us."];
const OUTDOOR_ENDING = new Set(['street','kgout','park','centre','walk','bowls','duke']);
function coneDisobeyed(){
  const st = coneStage(), k = s.f.disobey = (s.f.disobey||0)+1;
  /* The grudge counts from the moment it starts giving orders. */
  const total = s.f.defy = (s.f.defy||0)+1;
  if (st===3){
    /* It always warns you first. Only going against it again after the warning welds it on. */
    if (s.f.coneWarned){ s.f.welded = true; cue('coneZap'); return; }
    const n = s.f.defy3 = (s.f.defy3||0)+1;
    fx({fear:Math.min(6, 2+n), head:1}); cue('coneZap');
    if (total >= CONE_DEFY_LIMIT-1){ s.f.coneWarned = true;
      /* Take it off and put it back on, and it can come to this again: it doesn't say the same thing twice. */
      const w = s.f.warnings = (s.f.warnings||0)+1, line = CONE_WARN[w-1];
      if (line) note({who:'THE CONE', check:'[Patience · Exhausted]', text:line});
      note({thought:true, text:"It starts to vibrate on your head, very slightly, like a fridge that has opinions."}); }
    else note({thought:true, text:[CONE_PUNISH[0], CONE_PUNISH[2], CONE_PUNISH[5]][Math.min(n,3)-1]});
    return;
  }
  const n2 = s.f.defy2 = (s.f.defy2||0)+1;
  fx({fear:Math.min(4, 1+n2)}); cue('coneNudge');
  /* A passing remark: only said if the cone has nothing else to say this step. */
  if (k%2===1 && CONE_DISOBEY[(k-1)/2]) s.f.coneQuip = {who:'THE CONE', text:CONE_DISOBEY[(k-1)/2]};
}
function coneObeyed(){ if (coneStage()>=2) fx({fear:-2}); }
/* Skip the shower and you smell like an ashtray dipped in vodka. People in close quarters notice,
   the first time you arrive in each of these places, and it gets to you a little. */
const SMELL = {
  greggs:["The woman behind you in the queue takes a small, polite step backwards.", 3],
  shop:["Mr Anwar props the door open to let some air in, which he has never once done in October.", 2],
  subway:["The carriage is rammed, but the seat next to you stays empty all the way into town.", 4],
  bar:["\"You smell like an ashtray that's been dipped in vodka,\" says Davie, not unkindly.", 2],
  train:["A woman across the aisle sniffs, looks at you, and goes back to her book with her scarf over her nose.", 3],
  bus:["The bus is busy, but nobody sits next to you. One man would rather stand.", 3]
};
function smellArrive(go){
  if (s.f.shower || !SMELL[go] || s.f['smelt_'+go]) return;
  s.f['smelt_'+go] = s.visits[go]; fx({fear:SMELL[go][1]});
}
/* The protagonist's own half-formed thoughts, set slightly apart from the narration. */
function thought(text){ note({thought:true, text}); }
function coneArrive(go){
  if (!s.f.wearing) return;
  if (go!=='flat' && go!=='park') fx({fear:3, head:1});
  if (s.f['coneSaid_'+go] || !CONE_LINES[go]) return;
  s.f['coneSaid_'+go] = true;
  const outgrown = (go==='bowls' || go==='walk') && coneStage()===3;
  if (outgrown) s.f.conePending = null;   /* this line says it all; no separate announcement */
  note({who:'THE CONE', check: rand()<0.5 ? CONE_CHECKS[Math.floor(rand()*CONE_CHECKS.length)] : '', text:CONE_LINES[outgrown ? go+'Outgrown' : go]});
}

/* Sir Roger has stood in Kelvingrove since the Edwardian era and speaks accordingly. */
const SIR_ROGER = [
  "Good morning. You appear to have had what we used to call a heavy evening at the Exhibition. I have seen worse. On one occasion in 1900, I was the worse.",
  "Steady now. Breathe through the trunk. Ah. You have no trunk. My condolences.",
  "More than a hundred years on this spot, and I will tell you this freely: nobody ever regretted the glass of water.",
  "In my day a gentleman took his hangover to the Turkish baths and sweated it out like a Christian. Now you all come here and stare at me. I don't mind. I've nothing else on."
];

/* What you could feel guilty about, limited to what you've actually found out so far. */
function knownSins(){
  const k=[];
  if (s.f.c_speech) k.push('the speech about the Kingston Bridge');
  if (s.cone || s.f.coneReturned || s.f.c_cone) k.push('the cone');
  if (s.f.c_texts) k.push('what you texted Uncle Gerry');
  if (s.f.c_photo) k.push('that photo');
  return k;
}
const listOf = a => a.length<2 ? (a[0]||'') : a.slice(0,-1).join(', ')+' and '+a[a.length-1];

/* ================= THE MORNING =================
   No two mornings are quite the same. Every run's starting meters wander a few points, your jeans hold a
   different handful of coins, and about two runs in three you wake up with something particular wrong with you.
   Each of those changes what helps: on a delicate morning the grease is riskier, on a pounding one the coffee
   and paracetamol do more for your heid, on a jittery one the coffee is a bad idea and the fag a good one.
   The flat's first screen says which morning it is, so a player can work it out. */
const MORNINGS = [
  {id:'plain',    w:3, line:null},
  {id:'delicate', w:2, start:{guts:6, head:-6},   line:"Your stomach is doing slow, careful somersaults. Anything greasy is a gamble today."},
  {id:'parched',  w:2, start:{water:-6, guts:-5},  line:"Your tongue is stuck to the roof of your mouth. You could drink the Clyde."},
  {id:'pounding', w:2, start:{head:8, fear:-5},   line:"There's a joiner working away inside your skull, and he's brought his big hammer."},
  {id:'jittery',  w:2, start:{fear:10, head:-5},   line:"Your heart is going like the clappers and you can't think why. Anything with caffeine in it would make it worse."}
];
function morningFor(st){
  const h = k => (Math.imul((st.seed0 ^ Math.imul(k+1, 0x9e3779b9))>>>0, 2654435761)>>>0);
  const total = MORNINGS.reduce((a,m)=>a+m.w,0); let pick = h(0) % total, m = MORNINGS[0];
  for (const x of MORNINGS){ if (pick < x.w){ m = x; break; } pick -= x.w; }
  const wander = k => (h(k) % 7) - 3;                     // -3..+3 on each meter
  st.head += wander(1); st.guts += wander(2); st.water += wander(3); st.fear += wander(4);
  for (const k in (m.start||{})) st[k] += m.start[k];
  for (const k of ['head','guts','water','fear']) st[k] = Math.max(5, Math.min(90, st[k]));
  st.morning = m.id;
  st.f.pocket = [3.15, 5.40, 7.95, 8.90, 10.30][h(5) % 5];  // what the jeans give up when you search the flat: sometimes next to nothing
}
const morning = () => (s && s.morning) || 'plain';
const on = id => morning()===id;
const morningLine = () => { const m = MORNINGS.find(x=>x.id===morning()); return m && m.line; };

/* ================= SCENES ================= */
const S = {
flat(){
  const first = !s.f.anyFlat;
  const text = first ? [
    "You wake on the living room floor with one sock on. The other one is under your head, doing a very poor job as a pillow. A traffic cone sits beside you, set down with some care, like a guest who's been told to make themselves at home. What the fuck did you do last night?",
    (sunSoon() ? "The sun is blazing through the blinds: the big light, the one you can never switch off." : wx("The light through the blinds is the colour of weak tea.", "The sun is coming through the blinds in stripes, like a prison film."))+" On the window ledge, a seagull is screaming at you. It sounds like it's laughing. It feels like it's pecking at your brain. Your mouth tastes of the bus station.",
    ...(morningLine() ? [morningLine()] : []),
    "Your phone isn't in your pocket. The laptop is open on the couch, showing a message from Gran: <i>\"Dinner at 2 darlin. Roast tatties. Dont be late your Uncle Gerry is coming.\"</i>",
    "Gran lives in Cathcart, on the other side of the river."
  ] : [
    s.cone ? "The flat. There's a cone-shaped gap in the corner where the cone used to be. You're holding it." : "The flat. The cone watches you from the floor.",
    s.f.searched ? "The fridge door is still open from where you found the keys." : "Your phone is somewhere. Possibly here. Possibly not."
  ];
  const tap = s.f.tap||0;
  return {place:'Your flat', area:'Partick', text, choices:[
    {label:'Drink a pint of tap water', dt:3, show:()=>tap<2, act(){
      s.f.tap = tap+1;
      if (tap===0){ fx({water:on('parched')?24:18, guts:4}); return "Cold, slightly metallic, perfect. Your body takes it like a dry sponge."; }
      fx({water:on('parched')?16:12, guts:8}); return "The second pint sits higher. You can feel it slosh when you turn your head.";
    }},
    {label:'Search the flat for your phone', dt:10, show:()=>!s.f.searched, act(){
      s.f.searched = true; s.keys = true; s.cash = s.f.pocket || 8.40; s.f.receipt = true; s.f.c_receipt = true;
      thought("Four tequilas. And a drink for the cone. For fuck's sake.");
      return {text:"No phone. Your keys are in the fridge, next to a slice of cheese with one bite out of it. Your jeans give up "+money(s.cash)+" in coins and a crumpled receipt.",
        receipt:"THE LORNE VAULTS\n214 SAUCHIEHALL ST\n01:52\n4 x TEQUILA ......... 18.00\n1 x LIME & SODA ....... 2.10\n1 x \"FOR THE CONE\" .... 4.80\nOPEN SUN FROM 12:30"};
    }},
    {label:'Have a shower', dt:15, show:()=>!s.f.shower, act(){
      s.f.shower = true; s.f.c_stamp = true; fx({head:-10, fear:-8, water:4});
      return "Hot water on the back of your neck. For four minutes you're a person again. Scrubbing your hands, you find a smudged stamp on the back of one: a wee lorry and the word GARAGE. Of all the places. Then the boiler cuts out and you're a cold person.";
    }},
    {label:'Take the cone with you', dt:1, show:()=>!s.cone, act(){
      s.cone = true; fx({fear:-6});
      return "It's light, orange and slightly damp. Leaving it here on its own feels wrong in a way you can't explain.";
    }},
    {label:'Look at the cone properly', dt:2, show:()=>!s.f.c_cone, act(){
      s.f.c_cone=true; fx({fear:4});
      thought("Mount Florida. Gerry plays bowls in Mount Florida. That'll be a coincidence.");
      return "Stencilled on the base, under a crust of something you decide not to investigate: MOUNT FLORIDA BOWLING CLUB · RESERVED · CLUB PRESIDENT. You have never been to Mount Florida Bowling Club. As far as you know. You are certainly not its president.";
    }},
    {label:'Lie back down for ten minutes', dt:40, show:()=>(s.f.lies||0)<2, act(){
      s.f.lies=(s.f.lies||0)+1;
      if (rand()<0.3){ fx({head:9, fear:14, guts:-8}); return "Ten minutes becomes forty. You wake up with your neck at an angle necks aren't meant to go, one arm dead, and a headache that has moved in and started redecorating."; }
      fx({head:-6, fear:14, guts:-8});
      return "Ten minutes becomes forty. You dream that Uncle Gerry is carving a turkey that is also your line manager. You wake up worse in a new way.";
    }},
    {label:'Head out', dt:4, go:'street', act(){
      s.f.leftFlat = true;
      if (!s.keys){ s.f.lockedOut = true; return "The door clicks shut behind you. Shite. Your keys are somewhere on the other side of it."; }
      return "You lock up. The close smells of a neighbour's fry-up, which your stomach decides to take personally.";
    }},
    {label:'Get back into bed. Properly. For good.', show:()=>(s.f.lies||0)>=2 || (s.visits.flat>1 && s.f.leftFlat), act(){ return {ending:'bedrot'}; }},
    /* The bottle by the cone. Nine times in ten it finishes you; one time in ten it's the cure. */
    {label:'Finish the Buckfast', note:'a good inch left', dt:2, show:()=>!s.f.buckie, act(){ s.f.buckie=true;
      if (rand()<0.1){ s.f.tonic=true; s.head=0; s.guts=0; s.water=100; clampAll(); cue('rush');
        return "You tip the bottle up and finish it. Sweet, thick, faintly medicinal. For a second nothing happens. Then the world snaps into focus, sharp and bright and in colour. Your headache is gone. Your stomach is calm. You could run up Ben Lomond. You could fight a swan. You still have no idea what you did last night."; }
      return {ending:'tonic'}; }}
  ].map(c=>{ const a=c.act; c.act=()=>{ s.f.anyFlat=true; return a?a():null; }; return c; })};
},

street(){
  const text = [
    "Dumbarton Road. Outside Broke Lads, the bookies, a man in a dressing gown is having a fag. So, somehow, is his greyhound. "+wx("The wind comes up off the Clyde sideways and finds the gap at the back of your neck.", "The sun is splitting the pavement, and somebody's speaker is playing Oasis out of an open window."),
    "The subway at Partick is two minutes away and gets you into town in about fifteen. The long way is the walk through Kelvingrove Park, the best part of an hour."
  ];
  if (s.cone && !s.f.coneStreet){ text.push("A woman at the bus stop looks at the cone, then at you, and decides not to ask."); }
  if (!s.phone && !s.cash) text.push("You have no money and no phone. Walking is free.");
  return {place:'Dumbarton Road', area:'Partick', text, choices:[
    {label:'Bum a fag off the man in the dressing gown', dt:6, show:()=>!s.f.fag, act(){
      s.f.fag=true; s.f.fagAt=s.t; fx({fear:on('jittery')?-18:-12, water:-6, guts:4, head:3});
      later(25,{fear:8},"The nicotine wears off and The Fear comes back, looking slightly smug about it.");
      if (s.guts>60){ fx({guts:4}); return "He gives you one without a word, the way a priest gives absolution. The first draw calms you right down. The second reminds your stomach that you don't actually smoke."; }
      return "He gives you one without a word, the way a priest gives absolution. For three minutes, "+wx("standing in the drizzle","standing in the sun")+" outside the bookies, you are completely at peace.";
    }},
    {label:'Go into Greggs', dt:2, go:'greggs'},
    {label:'Go into the corner shop', dt:2, go:'shop'},
    {label:'Take the subway into town', note:money(1.80), cost:1.80, dt:4, go:'subway', act(){ fx({fear:3}); return null; }},
    {label:'Walk along to Kelvingrove', dt:15, go:'kgout'},
    {label:'Go back up to the flat', dt:3, go:'flat', act(){ return s.keys ? null : {go:'close'}; }},
    /* Only while the walk is passing (the screen takes it away again once they're in the pub). */
    {label:'Bow your head as they pass', timed:15000, dt:1, show:()=>s.f.procAt===s.t && !s.f.bowed, act(){ s.f.bowed=true; fx({fear:-8});
      return "You stand still with your head bowed as they pass, which is the first thing you've done right all day."+" The piper stops at the door of the Rosevale and plays the last bars on the step. One by one they file in behind the photo. Through the window you watch someone set it on the bar, and the barman pours a pint and puts it down in front of the old man in the Partick Thistle scarf. Nobody touches it."; }}
  ].map(c=>{ const a=c.act; c.act=()=>{ s.f.coneStreet=true; return a?a():null; }; return c; })};
},

greggs(){
  const text = ["The queue is six deep and every single person in it looks the way you feel. The girl on the till calls everyone 'pal' with the patience of a saint."];
  if (s.cone) text.push("\"Is that a cone, pal?\" It is. She nods as if this is the fourth one today.");
  return {place:'Greggs', area:'Dumbarton Road', text, choices:[
    {label:'Sausage roll', note:money(1.30), cost:1.30, dt:4, show:()=>!s.f.sroll, act(){
      s.f.sroll=true;
      if (on('delicate')){ fx({guts:-10, head:-4, water:-6}); return "Flaky, greasy, hot. Your stomach takes it under protest. It helps, a bit."; }
      fx({guts:-15, head:-4, water:-6});
      return "Flaky, greasy, hot. It soaks up whatever's happening down there and things settle.";
    }},
    {label:'Steak bake', note:money(2.15), cost:2.15, dt:5, show:()=>!s.f.bake, act(){
      s.f.bake=true;
      if (s.guts>(on('delicate')?45:55)){ fx({guts:18}); return "Too much, too soon. The gravy lands in your stomach like a bad decision arriving on time."; }
      fx({guts:-24, fear:-6, water:-5}); return "The right call. Your stomach makes a low noise of thanks. Your mouth is now salty enough to cure a ham.";
    }},
    {label:'Large coffee', note:money(2.05), cost:2.05, dt:4, show:()=>!s.f.coffee, act(){
      s.f.coffee=true; fx({head:on('pounding')?-18:-10, fear:on('jittery')?22:14, water:8, guts:on('delicate')?14:10});
      later(35,{head:10, fear:6},"The coffee wears off and leaves you jittery, with a headache that has brought its pals.");
      return "The caffeine hits your headache and your heart rate at the same time. The headache backs off. Your heart does not, and your stomach starts making plans of its own.";
    }},
    {label:'Back out onto the street', dt:1, go:'street'}
  ]};
},

shop(){
  const text = ["The corner shop. Mr Anwar behind the counter has seen every possible kind of Sunday morning and nods at you the way a GP would."];
  if (s.cone) text.push("\"Nice hat,\" he says, looking at the cone.");
  return {place:'Corner shop', area:'Dumbarton Road', text, choices:[
    {label:'Can of Irn-Bru', note:money(1.45), cost:1.45, dt:2, show:()=>!s.f.bru, act(){
      s.f.bru=true; fx({water:on('parched')?14:10, guts:-12, head:-6});
      later(40,{head:10, fear:4},"The Irn-Bru sugar crash arrives all at once, like a bus you've been waiting forty minutes for.");
      return "The sugar and the fizz go to work together. You burp quietly into your sleeve and feel human for the first time today.";
    }},
    {label:'Bottle of water', note:money(0.95), cost:0.95, dt:2, show:()=>!s.f.bottle, act(){
      s.f.bottle=true; fx({water:on('parched')?26:20, guts:7});
      return "You drink the whole thing on the pavement outside, in one go, like a horse.";
    }},
    {label:'Ask Mr Anwar if he saw you last night', dt:2, show:()=>!s.f.c_anwar, act(){
      s.f.c_anwar=true; fx({fear:5});
      thought(s.f.c_photo ? "A man in a flat cap. Of course it was." : "A man in a flat cap. You don't know anyone in a flat cap.");
      return "\"Ten past three,\" he says. \"A Mars bar and a phone charger. You were with a man in a flat cap who kept calling you 'the wean'. You left the charger.\" He hands it over.";
    }},
    {label:'Paracetamol', note:money(0.79), cost:0.79, dt:3, show:()=>!s.f.para, act(){
      s.f.para=true; fx({head:on('pounding')?-28:-20});
      if (s.guts>70){ fx({guts:12}); return "Two, on an empty stomach, which the box specifically told you not to do. The headache shrinks. Your stomach takes it as a personal insult."; }
      return "Two, washed down with whatever you've got. Over the next while the headache shrinks to a dull knocking at the back of the skull.";
    }},
    {label:'Back out onto the street', dt:1, go:'street'}
  ]};
},

subway(){
  const text = [
    "The Clockwork Orange, rammed. The carriage is the size of a garden shed and heated like one in August, and every seat is taken. Partick, Kelvinhall, Hillhead.",
    "On the bench across the aisle, a wee boy with a balloon stares at you without blinking. His mum, squeezed in beside him, has clocked you too."
  ];
  if (s.cone) text.push("He points at the cone. \"Is that yours?\" His mum tells him not to be rude. You tell him it's a long story. You don't know the story.");
  return {place:'The subway', area:'Inner Circle', text, choices:[
    {label:'Stare at your shoes', dt:11, go:'centre', act(){ fx({guts:12}); return "Your shoes are filthy in a way that raises questions. You get off at Buchanan Street without answering any of them."; }},
    {label:'Watch the tunnel walls go by', dt:11, go:'centre', act(){ fx({guts:22, fear:-4}); return "A mistake. The black walls flicker past and your inner ear lodges a formal complaint. You stagger out at Buchanan Street."; }},
    {label:'Pull faces at the wee boy', dt:11, go:'centre', act(){ fx({fear:-12, guts:6}); return "He laughs. His mum laughs. For six stops you're a decent human being."; }}
  ]};
},

park(){
  const text = [
    wx("Kelvingrove Park is grey and wet and gorgeous. ", "Kelvingrove Park is packed and green and gorgeous: disposable barbecues, a game of three-and-in, a sea of pink shoulders. ")+"The university tower stands on the hill above you like it's marking your work.",
    "Joggers pass in both directions, which feels pointed."
  ];
  if (!s.f.weedDone) text.push("A man "+wx("in a black North Face jacket","with a black North Face jacket tied round his waist")+" has been loitering by the fountain. He falls into step beside you. \"Awright,\" he says, patting his pocket. \"You look like you need something to take the edge off.\" There's no telling how it'll land on top of last night.");
  return {place:'Kelvingrove Park', area:'West End', text, choices:[
    {label:'Take him up on it', note:'£5 · a gamble', cost:5, dt:8, show:()=>!s.f.weedDone, act(){
      s.f.weedDone=true; s.f.weed=true; s.f.highUntil=s.t+100;
      const roll=rand();
      if (roll<0.2){
        if (s.guts>=50 || s.pints) return {ending:'whitey'};
        fx({guts:35, water:-6});
        return "Two draws and the world goes white at the edges. You sit down on the "+wx("wet","warm")+" grass in a cold sweat, ears ringing, and for ten minutes you are a ghost. You nearly take a full whitey. You don't. Probably.";
      }
      if (roll<0.45){ fx({fear:30, head:4}); return "It hits like a bus. Within a minute you are certain the cone is a council tracking device and that the joggers are in on it. You walk on with your head down, trying to look like someone who has never seen a cone in their life."; }
      if (roll<0.7){ tick(12); if (!s.phone) s.cash=Math.max(0,Math.round((s.cash-2)*100)/100); fx({guts:-15, water:-12, fear:-6}); return "The munchies arrive like a weather front. You lose twelve minutes and two pounds in the Spar on Argyle Street, staring at the crisps as if they're in a gallery."; }
      fx({fear:-25, head:-8, water:-10});
      return "It's mellow. "+wx("The rain","The sun")+" is beautiful. The university tower is beautiful. You tell a pigeon you love it and mean every word. Your mouth, meanwhile, has become the Sahara.";
    }},
    {label:"Tell him you're fine", dt:1, show:()=>!s.f.weedDone, act(){
      s.f.weedDone=true; fx({fear:-3});
      return "He looks genuinely hurt. Then he tells you to drink more water, phone your gran and sort yourself out, takes one long draw, and disappears in a cloud of his own smoke. When it clears, he's gone. It's the best advice anyone's given you all year.";
    }},
    {label:'Sit by the fountain for a bit', dt:15, show:()=>!s.f.fountain, act(){
      s.f.fountain=true; fx({fear:-12, head:-4});
      return "A pigeon lands next to you and the two of you watch the water together. Neither of you mentions last night.";
    }},
    {label:'Go into the art gallery', dt:30, show:()=>false, act(){
      s.f.gallery=true; fx({fear:-16});
      return "You stand in front of the Dalí for a long time. Christ hangs over the dark water, calm about everything. It helps more than you'd expect.";
    }},
    {label:'Keep walking into town', dt:25, go:'centre', act(){
      fx({guts:-10, head:-6, water:-6});
      return "The fresh air does real work. By the time you hit Sauchiehall Street your head has cleared a notch.";
    }}
  ]};
},

centre(){
  const open = s.t >= BAR_OPEN;
  const text = [s.visits.centre>1 ? "Sauchiehall Street, still going full tilt." : "Sauchiehall Street, even on a Sunday: a hen party in matching sashes, a man selling the Big Issue, a busker giving it everything into a battery amp, chip shop fans blasting hot vinegar across the pavement, and pigeons that have stopped being afraid of anything."];
  if (!s.phone && s.f.receipt) text.push(open ? "The Lorne Vaults is open. A man is propping the door with a keg." : "The Lorne Vaults is shuttered. A sign in the window says SUNDAY 12.30. YES REALLY.");
  if (!s.phone && !s.f.receipt) text.push("Your phone could be in any bar on this street. You were in at least three of them.");
  if (s.phone) text.push("Your phone is in your pocket, on 4%. Central Station is ten minutes away.");
  return {place:'Sauchiehall Street', area:'City centre', text, choices:[
    {label:'Go into the Lorne Vaults', dt:1, go:'bar', show:()=>!s.phone && s.f.receipt && open},
    {label:'Wait on a bench until it opens', note:'until 12:30', dt:()=>Math.max(1,BAR_OPEN-s.t), show:()=>!s.phone && s.f.receipt && !open, act(){
      fx({fear:6}); return "You sit on a damp bench and watch a seagull take a chip off a toddler with total confidence. Sitting still gives The Fear time to catch you up.";
    }},
    {label:'Try the bars you might have been in', dt:25, show:()=>!s.phone && !s.f.receipt, act(){
      s.f.receipt = true;
      return "The second barman you ask says, \"Not here, pal. Try the Lorne Vaults. Everybody ends up in the Lorne Vaults.\"";
    }},
    {label:'Get a poke of chips', note:money(2.60), cost:2.60, dt:8, show:()=>!s.f.chips && s.t>=11*60+30, act(){
      s.f.chips=true; s.f.c_chippy=true; fx({fear:3});
      thought(s.f.c_photo ? "Bowling winnings. Gerry's bowling club. Gerry." : "Bowling winnings. Something about that snags, and then slips away.");
      const man = " The man behind the counter squints at you. \"Half one this morning,\" he says. \"You and a wee man in a flat cap. He paid in two-pence pieces and said they were his bowling winnings. And he kept calling that cone Mr President.\"";
      if (s.guts>(on('delicate')?65:75)){ fx({guts:16}); return "Salt, vinegar and grease, and your stomach wants none of it. You bin half the poke."+man; }
      fx({guts:-22, head:-5, water:-12}); return "Salt and vinegar, eaten hot out of the paper in a shop doorway. The best thing anyone has ever cooked."+man;
    }},
    {label:'Forget the phone, head for Central Station', dt:10, go:'central', show:()=>!s.phone},
    {label:'Head for Central Station', dt:10, go:'central', show:()=>s.phone},
    {label:'Let the cone take you to Royal Exchange Square', note:'the cone insists', dt:10, go:'duke', coneAgenda:true, show:()=>coneStage()===3},
    {label:'Stop and take it all in', dt:5, show:()=>!s.f.tookIn, act(){ s.f.tookIn=true; cue('rush');
      /* It all hits at once. Whether that's a lift or too much depends on your heid. */
      if (s.head>=70){ fx({head:10, fear:-2}); return "You stand in the middle of it all and let Sauchiehall Street happen to you: the busker, the hen party screaming, three different songs out of three different shops, every sign flashing at once. It goes straight in behind your eyes and stays there."; }
      fx({fear:-10, head:4}); return "You stand in the middle of it all and let Sauchiehall Street happen to you: the busker, the hen party screaming, three different songs out of three different shops, every sign flashing at once. For a minute it drowns everything else out, and you feel properly alive."; }},
    {label:"Shout 'Gauranga!'", timed:13000, dt:1, show:()=>s.f.krishnaAt===s.t && !s.f.gauranga, act(){ s.f.gauranga=true; s.f.sweet=true; fx({fear:-12, head:-2});
      return "\"GAURANGA!\" The whole line turns, beams at you and shouts it right back, drums going. One of them presses a wee sweet into your hand without breaking step. For a minute, everything is fine."; }},
    {label:'Join the hen party for a dance', dt:4, show:()=>!s.f.danced, act(){ s.f.danced=true;
      const frenzy = "The hen party have the busker surrounded, roaring \"HERE WE, HERE WE, HERE WE FUCKING GO\" at him, lost in a Dionysian frenzy, fuelled by alcopops inhaled through penis straws. You go in.";
      if (s.guts>=70){ fx({guts:4, head:6}); return frenzy+" The bride's big sister takes both your hands and spins you, and spins you, and keeps spinning you. You stop. The street doesn't. You have to hold on to a bin until it does."; }
      fx({fear:-12, head:2, guts:-8}); return frenzy+" For three glorious minutes you are one of them. Somebody puts a sash on you. The busker plays Mr Brightside for the fourth time. Nobody minds. Nobody has ever minded anything."; }}
  ]};
},

bar(){
  const first = !s.f.barSeen;
  const text = first ? [
    "Davie the barman sees you and starts laughing before you're fully through the door.",
    "\"Here they are.\" He takes your phone out from behind the till, where it's been charging next to the lime wedges. Four percent.",
    "\"You stood on that table,\" he says, pointing, \"and gave a speech about the Kingston Bridge. Twenty minutes. Something about how we all get over things eventually. People clapped. Your pal in the cap was greeting. Then you asked me to put a drink on for the cone.\""
  ] : ["The Lorne Vaults. Two old boys at the bar are watching an old football match on the telly with the sound off. One of them is mouthing along to the commentary. Davie is polishing a glass and looking at you with some fondness."];
  if (first){ s.phone = true; s.f.barSeen = true; s.f.c_speech = true; fx({fear:-10}); }
  return {place:'The Lorne Vaults', area:'Sauchiehall Street', text, choices:[
    {label:'Ask Davie for a glass of water', dt:3, show:()=>!s.f.barWater, act(){ s.f.barWater=true; fx({water:15}); return "He fills a pint glass from the tap and puts it in front of you without a word. A professional."; }},
    {label:'Read your messages', dt:4, show:()=>!s.f.read, act(){
      s.f.read=true; s.f.c_texts=true; fx({fear:8});
      thought("You texted Gerry. You don't text Gerry. You text Gerry on his birthday.");
      return {text:"You unlock it with your face, which the phone barely recognises.",
        receipt:"MUM (01:12)    did you get home safe\nFLATMATE (03:40)    why is there a cone in the close\nYOU → UNCLE GERRY (02:31)    gerry your a legend and i mean that\nGRAN (09:15)    Ill do extra yorkshires for you xx"};
    }},
    {label:"Ask Davie for his cure", dt:4, show:()=>!s.f.cure, act(){
      s.f.cure=true;
      if (rand()<0.5){ fx({guts:-20, head:-12, fear:-6}); return "A raw egg, a splash of Tabasco and half a can of Irn-Bru, stirred with a biro. You drink it in one. Against every law of nature, it works."; }
      fx({guts:30, fear:6, head:8}); return "A raw egg, a splash of Tabasco and half a can of Irn-Bru, stirred with a biro. The egg goes down in one piece. You feel it the whole way, and the Tabasco arrives behind your eyes a second later.";
    }},
    {label:'Look through your photos', dt:3, show:()=>!s.f.c_photo, act(){
      s.f.c_photo=true; fx({fear:6});
      thought("Uncle Gerry. Who is in his bed by ten. Gerry has never, in your entire life, been out at 02:47. Why were you out with Gerry?");
      return "The last one is from 02:47: you and Uncle Gerry outside this bar, holding the cone between you like a trophy, both pointing at the camera.";
    }},
    {label:'Hair of the dog', note:'£4.80 · card', dt:15, show:()=>s.pints===0, act(){
      s.pints=1; s.f.pintAt=s.t; fx({head:-18, fear:-20, guts:6, water:-12});
      later(45,{head:18, fear:14},"The pint wears off right on schedule, and the hangover comes back with interest.");
      return "The first mouthful is horrible and the second is the best thing that has ever happened to you.";
    }},
    {label:'Go on then, one more', note:'£4.80 · card', dt:15, show:()=>s.pints===1, act(){ s.pints=2; return {ending:'spiral'}; }},
    {label:'Thank Davie and head for Central', dt:10, go:'central', act(){ return "\"Mind and bring that cone back,\" he shouts after you. You don't think it was ever his."; }}
  ]};
},

central(){
  const dep = depFor(s.t);
  const text = [
    "Central Station. The big glass roof, pigeons in the girders, the departure board flicking over with a soft clatter.",
    (s.f.cancel && s.f.cancel>s.t ? "The "+fmt(s.f.cancel)+" is cancelled. " : "")+"The next train for Cathcart leaves at <b>"+fmt(dep)+"</b> and takes about a quarter of an hour.",
    "Or there's the bus from Union Street, round the corner. It leaves now but it's slower, and you'll need to ring for your stop."
  ];
  if (s.phone) text.push("There's a taxi rank round the side. Your phone can pay, if it survives.");
  const broke = !canPay(3.20);
  return {place:'Central Station', area:'Gordon Street', text, choices:[
    {label:'Bottle of Lucozade', note:money(1.85), cost:1.85, dt:3, show:()=>!s.f.luco, act(){ s.f.luco=true; fx({water:12, guts:-6}); later(30,{head:7},"The Lucozade glow fades. You're back where you started, minus £1.85."); return "Orange, fizzy, faintly medical. Exactly what you needed."; }},
    {label:'Get the '+fmt(dep)+' to Cathcart', note:money(3.20)+' · '+(dep-s.t)+' min wait', cost:3.20, dt:()=>depFor(s.t)-s.t, go:'train', show:()=>!broke},
    {label:'Get the bus from Union Street', note:money(2.80)+' · leaves now', cost:2.80, dt:5, go:'bus', act(){ s.f.byBus=true; return null; }},
    {label:'Follow someone through the barrier', note:'no ticket', dt:()=>depFor(s.t)-s.t, go:'train', show:()=>broke, act(){ s.f.dodged=true; fx({fear:18}); return "You tailgate a man with a wheelie case. Nobody stops you. You spend the next ten minutes certain someone will."; }},
    {label:'Let the cone take you to Royal Exchange Square', note:'the cone insists', dt:6, go:'duke', coneAgenda:true, show:()=>coneStage()===3},
    {label:'Get a taxi', note:'£17 · card', dt:20, show:()=>s.phone, act(){
      fx({guts:16}); s.f.taxi=true;
      return {ending:'gran', text:"The driver takes Pollokshaws Road like he's late for his own wedding and tells you about his hernia the whole way."};
    }},
    /* Free, slow, and one time in four you never come out the other side of Tradeston. */
    {label:'Walk it', note:'free · over an hour', dt:80, act(){
      s.f.onFoot = true; fx({water:-16, head:5, guts:3});
      if (rand() < 0.25) return {ending:'nomans'};
      return {go:'walk', text:"Over the river, down Eglinton Street, through Pollokshields and Strathbungo, round the edge of Queen's Park. Your feet stop complaining around Battlefield, because they've given up."};
    }}
  ]};
},

train(){
  const text = [
    "The Cathcart Circle. Pollokshields East, Queen's Park, Crosshill, Mount Florida: tenements and back greens sliding past in the "+wx("drizzle","sun")+".",
    "Across the aisle, a man opens a tuna and sweetcorn sandwich with the slow care of a surgeon."
  ];
  return {place:'The train', area:'Cathcart Circle', text, choices:[
    {label:'Move to the next carriage', dt:14, go:'walk', act(){ fx({fear:6, guts:4}); return "You stand by the doors for the rest of the trip. A teenager gives you a look. You deserve it."; }},
    {label:'Breathe through your mouth', dt:14, go:'walk', act(){ fx({guts:10, head:4}); return "You can taste it anyway. You can taste everything."; }},
    {label:'Look out the window and think about tatties', dt:14, go:'walk', act(){ fx({guts:18, fear:-12}); return "Roast tatties. Gravy. Gran's good plates. The tuna recedes."; }},
    {label:'Get off at Mount Florida', note:'take the cone home', coneHome:true, dt:11, go:'bowls', show:()=>s.cone && (s.f.c_cone || s.f.wearing) && !s.f.coneReturned, act(){ return "You step off a stop early. The cone, under your arm or on your head, seems to sit up straighter."; }}
  ]};
},

bus(){
  return {place:'The bus', area:'Cathcart Road', text:[
    "Upstairs, front seat, the way you liked it when you were wee. The bus grinds over the river and down through the Gorbals, stopping every hundred yards.",
    "Your stop is the one after the railway bridge. Nobody else is getting off there. If you don't ring the bell, the driver won't stop."
  ], choices:[
    {label:'Ring the bell for your stop', dt:24, go:'walk', act(){ fx({guts:10}); return "You press it a stop too early and stand swaying at the top of the stairs. The driver brakes like he means it. You make it."; }},
    {label:'Sit downstairs by the doors', dt:26, go:'walk', act(){ fx({guts:3, fear:5}); return "Less swaying. A woman with a tartan shopping trolley tells you about her hip all the way there. You ring the bell in plenty of time."; }},
    {label:'Close your eyes for a minute', dt:10, go:'doze', act(){ return "Only for a minute. The seat is warm. The heater is blowing directly onto your shins."; }},
    {label:'Ring the bell for Mount Florida', note:'take the cone home', coneHome:true, dt:20, go:'bowls', show:()=>s.cone && (s.f.c_cone || s.f.wearing) && !s.f.coneReturned, act(){ fx({guts:6}); return "You ring for the stop before yours. The driver gives you a look in the mirror that says he has seen a lot of things on this route, and now this."; }}
  ]};
},

walk(){
  return {place:'Cathcart', area:'South Side', text:[
    s.f.muirend && !s.f.fromBowls ? "You come back up the hill from Muirend on foot, "+wx("damp to the knees","pink to the ears")+", past the stop you slept through. Gran's bungalow is a few minutes further on, past the old mill, past the church, past the house with the gnomes." :
    s.f.onFoot ? "You come into Cathcart on foot, past the old mill, past the church, past the house with the gnomes. You have walked from the town centre. You will be telling people this for years." :
    s.f.fromBowls ? "You come down the hill into Cathcart. Gran's bungalow is at the bottom, with its windows lit." : s.f.byBus ? "The bus pulls away and leaves you in a cloud of diesel. Gran's bungalow is a few minutes' walk past the old mill, past the church, past the house with the gnomes." : "Cathcart station. Gran's bungalow is a six-minute walk past the old mill, past the church, past the house with the gnomes.",
    "You can smell the roast from the end of the street. Or you're imagining it.",
    gateCheck()
  ], choices:[
    {label:"Ring Gran's doorbell", dt:0, act(){ return {ending:'gran'}; }},
    {label:'Stand at the gate and get yourself together first', dt:2, act(){ fx({fear:-12, head:-3}); return {ending:'gran'}; }},
    {label:'Walk over the hill to Mount Florida', note:'take the cone home', coneHome:true, dt:12, go:'bowls', show:()=>s.cone && (s.f.c_cone || s.f.wearing) && !s.f.coneReturned, act(){ fx({water:-3}); return "Gran's is right there. You turn your back on it and walk up the hill with the cone. You don't fully know why. The cone does."; }}
  ]};
},

/* Half asleep on the bus. Each step down leaves fewer ways back up:
   first you can fight it or give it five more minutes; once you're under, it's drag yourself awake or give in. */
doze(){
  const deep = s.f.deep;
  return {place:'The bus, half asleep', area:'Cathcart Road', text: deep ? [
    "You're properly under now. The bus could be anywhere. Somewhere far above you, a bell rings for someone else's stop.",
    "Uncle Gerry is carving a cone. Gran is saying something about Yorkshires. It would be so easy to stay."
  ] : [
    "The bus rocks. The engine hums somewhere under you like a big kind animal. Streetlights you can't see pass over your eyelids.",
    "Your stop is somewhere ahead. Or behind. Or in a dream about Uncle Gerry carving a cone."
  ], choices: deep ? [
    {label:'Drag yourself awake', dt:20, go:'walk', act(){ s.f.muirend=true;
      if (rand()<0.5){ fx({head:8, fear:12}); return "You come to with your forehead against the window, which has been vibrating for twenty minutes at exactly the frequency of your headache. Muirend. Muirend! You trudge back up the hill in the "+wx("drizzle","heat")+"."; }
      fx({head:-6, fear:12}); return "You open your eyes at Muirend. Muirend! You get off and trudge back up the hill in the "+wx("drizzle","heat")+"."; }},
    {label:'Let the bus take you', act(){ return {ending:'endofline'}; }}
  ] : [
    {label:'Force yourself awake', dt:14, go:'walk', act(){ fx({head:6, fear:8, guts:4}); return "You pinch the back of your hand until it hurts, sit bolt upright and glare at the window like it owes you money. You make your stop. Your eyes feel like they've been rolled in sand."; }},
    {label:'Five more minutes', dt:10, act(){ s.f.deep=true; fx({head:-4}); return "Five minutes. The heater is blowing on your shins. Your stop goes past, probably."; }}
  ]};
},

/* ================= KELVINGROVE ART GALLERY =================
   On the walk from Partick you reach the gallery before the park. Sunday opening is eleven. */
kgout(){
  const open = s.t >= 11*60;
  return {place:'Kelvingrove Art Gallery', area:'West End', text:[
    "Kelvingrove Art Gallery and Museum: a palace of red sandstone, all towers and turrets and carved figures, sitting at the edge of the park like it's waiting to be told it can go home.",
    open ? "The doors are open. Warm air and the sound of a school trip come out of them." : "The doors open at eleven on a Sunday. A small queue of pensioners and one man with a rucksack are already waiting with the air of people who do this every week."
  ], choices:[
    {label:'Go in', dt:3, go:'kghall', show:()=>open, act(){ return "You go up the steps and through the doors. It's warm. It smells of floor polish and history."; }},
    {label:'Wait for the doors to open', note:'until 11:00', dt:()=>Math.max(1,11*60-s.t), show:()=>!open, act(){ return "You wait with the pensioners. One of them offers you a Polo mint without being asked. You take it."; }},
    {label:'Walk on into the park', dt:5, go:'park'}
  ]};
},
kghall(){
  const text = [
    "The main hall is enormous: arches, balconies, light coming down through high windows. At the far end, the great organ climbs the wall in tiers of golden pipes.",
    "Sir Roger the elephant stands at the end of the hall, stuffed and very patient, as he has for more than a hundred years. Above him, dozens of heads hang from the ceiling on wires, each one pulling a different face. Over the other side, a Spitfire hangs mid-turn, going nowhere.",
    s.f.coneMuseum ? "In the corner, on its plinth, your cone is holding its own." : "In the corner there's an empty plinth with nothing on it, which looks like a mistake."
  ];
  return {place:'The main hall', area:'Kelvingrove', text, choices:[
    {label:'Listen to the organ', dt:10, show:()=>!s.f.organ, act(){
      s.f.organ=true;
      if (rand()<0.6){ cue('organSoft'); fx({fear:-10, head:-3}); return "The organist is playing something slow and quiet that fills the whole hall without pushing. You sit on a bench and let it hold you up."; }
      cue('organLoud'); fx({head:8, fear:-4}); return "The organist opens up every stop at once. The sound goes through the floor, up your legs and straight into your skull, where it stays. It is magnificent. You are in agony.";
    }},
    {label:'Leave the cone among the exhibits', dt:4, coneAgenda:true, show:()=>s.cone && coneStage()<3, act(){
      const spoke = s.f.wearing || s.f.everWore;
      s.cone=false; s.f.wearing=false; s.f.coneMuseum=true; fx({fear:-6});
      if (spoke) note({who:'THE CONE', text:"Shameful curation, corrected. Go on. Don't look back, it's undignified. I'm in a museum now."});
      return "The empty plinth in the corner is still empty, as if it's been waiting. You set the cone on it. It fits in alarmingly well. A gallery attendant walks past, looks at the cone, looks at you, and nudges it a centimetre to the left. Then she carries on.";
    }},
    {label:'Say hello to Sir Roger', dt:4, show:()=>!s.f.roger, act(){
      s.f.roger=true; fx({fear:-8});
      note({who:'SIR ROGER', style:'roger', text:SIR_ROGER[Math.floor(rand()*SIR_ROGER.length)]});
      if (s.f.wearing){
        note({who:'THE CONE', text:"Big man."});
        note({who:'SIR ROGER', style:'roger', text:"Madam. Or sir. Forgive me, I am uncertain how one addresses a cone."});
        note({who:'THE CONE', text:"Most people don't bother."});
      }
      return "You stand in front of the elephant for a while. He has seen more than a century of Glaswegians come through this hall, many of them in a worse state than you. Then, without moving his trunk, he speaks.";
    }},
    {label:'Go and find the Dalí', dt:4, go:'kgdali', show:()=>!s.f.dali},
    {label:'Out the back door and into the park', dt:5, go:'park'},
    /* Only while it's running across the floor. */
    {label:'Grab the haggis', timed:6000, dt:2, show:()=>s.f.haggisAt===s.t && !s.f.haggis, act(){ s.f.haggis=true; fx({fear:-6});
      return "You dive. You actually dive, across the floor of Kelvingrove Art Gallery, and come up holding a warm, round, ginger, furious creature about the size of a bag of messages. Its little legs are still going. A gallery attendant looks at you, looks at it, and decides this is above her pay grade. You tuck it under your arm. It settles, eventually, and starts to purr. You didn't know they purred. You didn't know they existed."; }}
  ]};
},
kgdali(){
  return {place:'The Dalí', area:'Kelvingrove', text:[
    "A quieter room upstairs, darker than the rest. People stand in a loose half-circle without talking, their faces lit by the painting on the far wall.",
    "Christ of St John of the Cross. He hangs high above a dark bay, seen from somewhere even higher, completely calm about everything. You've seen it on postcards. It is not like the postcards."
  ], choices:[
    {label:'Stand in front of it', dt:6, show:()=>!s.f.dali, act(){
      s.f.dali=true; s.f.gallery=true; s.f.daliVisit=s.visits.kgdali;
      /* It meets you where you are. Come in frightened and clean and it's kind; come in with this
         morning's fag or pint on you, or wearing a traffic cone, and it is less kind. */
      const roll=rand();
      let heal = 0.45 + (s.fear>=60 ? 0.15 : 0) - (s.f.fag ? 0.15 : 0) - (s.f.weed ? 0.2 : 0) - (s.pints ? 0.1 : 0) - (s.f.wearing ? 0.3 : 0);
      heal = Math.max(0.1, Math.min(0.8, heal));
      const judge = heal + (1-heal)*0.6;
      if (roll<judge && roll>=heal && s.f.wearing){ s.f.daliOut='judge'; cue('daliJudge'); fx({fear:26}); return "It looks down from a great height, which is the whole point of it, and then it looks at the cone on your head for a long time. You take it off. You put it back on. Neither helps. You leave the room walking backwards, which is not a thing people do."; }
      if (roll<heal){ s.f.daliOut='heal'; cue('daliHeal'); fx({fear:-22, head:-6}); return "You stand there for a long time. Something in your chest unclenches. For the first time today you feel forgiven, for all of it, "+(s.f.c_speech ? "the Kingston Bridge included." : "including the parts you can't remember."); }
      if (roll<judge){ s.f.daliOut='judge'; cue('daliJudge'); fx({fear:22}); return "The room goes cold. Every person in the half-circle turns round, slowly, at the same time, and points at you. Above them, it looks down from a great height, which is the whole point of it, and it knows. "+(knownSins().length ? "About "+listOf(knownSins())+". About everything you can't remember, too." : "Everything you did last night, which you can't remember, and it can.")+" You leave the room walking backwards, which is not a thing people do."; }
      s.f.daliOut='none'; tick(20); fx({water:-2});
      return "You stare at it for twenty minutes. Nothing happens. It's a painting and you're hungover. A gallery attendant asks if you're all right. You say you're having a moment. You aren't.";
    }},
    {label:'Back down to the main hall', dt:3, go:'kghall'},
    {label:'Leave for the park', dt:6, go:'park'}
  ]};
},

/* The close: where you end up if you go back for the flat without your keys. */
close(){
  return {place:'The close', area:'Partick', text:[
    "The close. Green and cream wally tiles, a smell of bleach and somebody's dinner, and your own front door, locked, with you on the wrong side of it.",
    s.f.patted ? "Your keys are still not in any of your pockets." : "You pat every pocket. Twice. Your keys are in your fridge, next to the cheese, though you don't know that."
  ], choices:[
    {label:'Buzz Mrs McGinty', dt:8, show:()=>!s.f.mcginty, act(){
      s.f.patted=true; s.f.mcginty=true; fx({fear:8, water:14});
      return "She comes to her door in a housecoat. She hasn't got a spare key. She has got opinions: about young people, about your mother, and"+(s.cone?", at length, about that cone":" about the noise last night")+". She gives you a pint glass of water and the full set.";
    }},
    {label:'Sit on the stairs for a bit', dt:10, act(){ s.f.patted=true; fx({fear:5, head:-4}); return "The stairs are cold. The light is on a timer and clicks off every two minutes, and every two minutes you have to wave at it to prove you're still alive."; }},
    {label:'Give up and go back down', dt:2, go:'street', act(){ s.f.patted=true; return "You leave the flat to its own devices. It seems relieved."; }}
  ]};
},

/* Mount Florida Bowling Club: where the cone came from. Put it back, then choose the club or Gran's. */
bowls(){
  const back = s.f.coneReturned;
  const text = back ? [
    "The cone is back in its space at the end of the row. From here it looks like it never left.",
    "Mr Ferguson, the club president, has come out of the clubhouse in a cardigan with his chain of office round his neck, which he appears to have put on specially. \"You'll be Gerry's,\" he says. It isn't a question. \"There's a roast on. You may as well come in.\""
  ] : [
    "Mount Florida Bowling Club. A low white clubhouse, a green so flat it looks ironed, and a small car park. The space nearest the door has PRESIDENT painted on the tarmac in letters a foot high. It is empty. Nobody has dared park in it.",
    "Through the clubhouse window, somebody in a cardigan is watching you."
  ];
  return {place:'Mount Florida Bowling Club', area:'South Side', text, choices: back ? [
    {label:'Go in for the bowling club roast', act(){ return {ending:'conehome'}; }},
    {label:"Thank him and walk round to Gran's", dt:12, go:'walk', act(){ s.f.fromBowls=true; return "\"Tell Gerry,\" Mr Ferguson says, and then decides not to say what. You walk back over the hill with nothing under your arm. It feels strange. It feels light."; }}
  ] : [
    {label:'Put the cone back in its space', dt:3, coneHome:true, act(){
      s.cone=false; s.f.wearing=false; s.f.coneReturned=true; fx({fear:-15});
      note({who:'THE CONE', text:"Thank you. You were a terrible custodian and a decent person. Go and see your gran. And tell Gerry nothing."});
      return "You set it down in the middle of the painted letters. It looks right. It looks official. Behind the clubhouse window, the man in the cardigan stands up very straight.";
    }},
    {label:"Keep the cone and walk round to Gran's", dt:12, go:'walk', act(){ s.f.fromBowls=true; s.f.coneSaid_walk=true; if (s.f.wearing && !s.f.saidISee){ s.f.saidISee=true; note({who:'THE CONE', text:"I see. I see how it is."}); } fx({fear:4}); return "You look at the empty space. The cone looks at the empty space. You leave. The man in the cardigan writes something down."; }}
  ]};
},

/* Royal Exchange Square. The cone in charge brings you here; anyone who arrives can finish what it started. */
duke(){
  const text = [
    "Royal Exchange Square. The Gallery of Modern Art stands behind its columns, and in front of it the Duke of Wellington sits on his horse, high on his plinth, looking out over the traffic.",
    "On the gallery steps, a dozen goths in long black coats watch you with the professional disinterest of people who have seen a lot of folk try this.",
    s.f.dukeDream ? "Normally there's a traffic cone on his head. There has been, on and off, since the early eighties." : "On his head, as there has been on and off since the early eighties, is a traffic cone."
  ];
  if (s.f.dukeDream) text.push("You come to with one hand on the plinth. The Duke's old cone is lying "+wx("in a puddle","on the hot pavement")+" at your feet, blown off in the wind. Up there, he's bareheaded. It looks wrong. It looks like the whole city is missing something.");
  else if (s.f.wearing) text.push("Your cone goes very quiet. Then, so low you nearly miss it: <i>Move him.</i>");
  else if (s.cone) text.push("Under your arm, the cone has gone very still.");
  return {place:'Royal Exchange Square', area:'City centre', text, choices:[
    {label:'Put your cone on the Duke', dt:20, coneAgenda:true, show:()=>s.cone && !s.f.dukeDream, act(){ return {ending:'duke'}; }},
    {label:'Take the cone back up to him', dt:20, coneAgenda:true, show:()=>s.f.dukeDream, act(){ return {ending:'duke'}; }},
    {label:'Walk back to Central', dt:6, go:'central', show:()=>!s.f.wearing, act(){ return s.cone ? "You leave the Duke as he is. The cone doesn't say anything, which is somehow worse." : null; }}
  ]};
}
};

/* ================= ENDINGS ================= */
/* The collection screen lists these. 'line' shows once found; 'hint' shows while locked. */
const ENDINGS = [
  {id:'gran:best', title:'Sunday Best',            group:'Made it',  line:'The biggest Yorkshire on the plate.',     hint:'Arrive on time and in one piece.'},
  {id:'gran:ok',   title:'Present, Technically',   group:'Made it',  line:'Four peas, with enormous care.',          hint:'Arrive on time. Technically.'},
  {id:'gran:late', title:"Gerry's Already Carving", group:'Made it',  line:'The gravy had a skin on it.',             hint:'Arrive. Eventually.'},
  {id:'boak',      title:'The Boak',                group:'The Guts', line:'Forty thousand views and a drill remix.', hint:'Your stomach has opinions.'},
  {id:'collapse',  title:'Heids, You Lose!',         group:'The Heid', line:'Mistaken for street furniture.',          hint:'Mind your heid.'},
  {id:'fear',      title:'The Fear',                group:'The Fear', line:'A thumbs-up from Uncle Gerry.',           hint:'Let it catch up with you.'},
  {id:'dry',       title:'Dried Oot',               group:'The Drouth', line:'Technically, a roast.',                   hint:'Forget to drink anything.'},
  {id:'spiral',    title:'Hair of the Whole Dog',   group:'Pints',    line:'You are the bride.',                      hint:'Davie is a bad influence.'},
  {id:'missed',    title:'The Plates Are Cleared',  group:'The clock',line:'Gran got a dog for the occasion.',        hint:'Take your time. All of it.'},
  {id:'whitey',    title:'The Whitey',              group:'The Guts', line:'The shade of a white pudding.',           hint:'Mix your poisons in the park.'},
  {id:'coneshame', title:'Coney No Dae That',       group:'The cone', line:'A plaque at your feet.',                  hint:'Defy the cone! Think for yourself!'},
  {id:'conehome',  title:'The Cone Comes Hame',     group:'The cone', line:'Won by a single vote, in 1998.',          hint:'The cone wants to go home. Take it.'},
  {id:'duke',      title:'Heid of State',           group:'The cone', line:'Two cones, one Duke.',                    hint:"Wear the cone until it's in charge."},
  {id:'endofline', title:'The End of the Line',     group:'The bus',  line:'A horse in a field, understanding.',       hint:'Give in to the bus.'},
  {id:'tonic',     title:'Tonic Whine',             group:'Pints',    line:'So sweet and heavy bowfin.',              hint:'Finish what you started last night.'},
  {id:'nomans',    title:"No Man's Land",           group:'On foot',  line:'It fell off the back of a lorry.',          hint:'Walk it. All the way.'},
  {id:'bedrot',    title:'Back in Yer Scratcher',   group:'Bed',      line:'A crack in the ceiling shaped like Arran.', hint:'Give up on the day. Properly.'},
  {id:'shamed',    title:'In a State',              group:'Gran',     line:'She cut your meat up for you.',           hint:"Turn up at Gran's in no fit state."},
];
/* ================= THE NEXT SUNDAY =================
   Follows The Whole Story, the real ending. A short coda, then Gran's card. */
const CODA = [
  "You wake up in your own bed, which is already a personal best. Actual sheets. An actual pillow.",
  "The light through the blinds is the colour of actual sunlight. Outside, the seagull is screaming about something, but for once it sounds like good news.",
  "Your head is fine. Your stomach is fine. The Fear has the week off.",
  "Your phone rings. Gran. \"Same time next week, darlin? Gerry's bringing a trifle. He says it's a celebration one. I don't know what makes a trifle a celebration one, but he's very sure.\"",
  "You say yes. Of course you say yes."
];
const WHERE_NOW = [
  ['Uncle Gerry', "Barred from Mount Florida Bowling Club for life. He is appealing, and in the meantime is planning to stand for club president. Still maintains he was only out for an hour or so. Check-ups every six months. All clear, every time."],
  ['Davie', "Still behind the bar at the Lorne Vaults. Does your speech about the Kingston Bridge, word for word, for the regulars at last orders. It gets a round of applause every time."],
  ['Mr Anwar', "Kept your phone charger. Uses it every day. Thinks of you fondly whenever his phone reaches a hundred percent."],
  ['Shona from work', "Made the photo from the bus stop her profile picture on the work Teams. Says it's motivational."],
  ['The wee boy with the balloon', "Grew up to drive the subway. Pulls faces at hungover passengers between every stop. He says it's the job."],
  ['The man in the North Face jacket', "Retrained as a mindfulness coach. Same bench in Kelvingrove Park. Excellent reviews."],
  ['The greyhound', "Retired. Still stands outside Broke Lads every morning, now in a dressing gown of his own. Down to five a day."],
  ['Mrs McGinty', "Has reported the cone to the council eleven more times. Has started, privately, to miss it."],
  ['The hen party from Paisley', "Married, as planned. A traffic cone appears in every one of the wedding photos. Nobody can explain how."],
  ['Fiona the paramedic', "Runs a training session for new recruits called \"The Pork Scratching\". It is the most requested course at the Queen Elizabeth."],
  ['The cone', "Back in the president's space at Mount Florida Bowling Club. Or guarding Gran's rhubarb from the foxes. Or on a plinth in Kelvingrove, with a small card that says Untitled. Or on the Duke of Wellington's head, where the view is better. Depends which ending you believe. Either way, when the wind is right, it still says something."],
  ['The haggis', "Lives under Gran's rhubarb. Comes out for leftover tatties. Has never once been explained to Uncle Gerry."],
  ['Me', "No bad."]
];
const SECRET = {id:'whole', title:'The Whole Story', group:'Secret', line:'An hour or so.', hint:'Find out what really happened last night.'};

const PLACE_BOAK = {flat:'on the living room carpet', street:'into a bin on Dumbarton Road', greggs:'in the Greggs queue', shop:"on Mr Anwar's newspaper stand", subway:'on the subway between Kelvinhall and Hillhead', park:'behind a tree in Kelvingrove Park', centre:'in a planter on Sauchiehall Street', bar:'in the Lorne Vaults toilets', central:'on the concourse at Central Station', train:'on the Cathcart Circle, between Crosshill and Mount Florida', bus:'down the stairs of the bus, on Cathcart Road', walk:"into a hedge two doors down from Gran's", bowls:'into the ditch round the bowling green, which is the worst place in Scotland to do it', close:'on the wally tiles of your own close', doze:'down the stairs of the bus, half asleep', kgout:'on the steps of the art gallery, in front of a school trip', kghall:"at Sir Roger's feet. He has seen worse", kgdali:'in front of the Dalí, which you will be hearing about for years', duke:'at the foot of the Duke of Wellington, in front of the whole square'};

const PLACE_SIT = {flat:'on the living room floor, back where you started', street:'on the step of the bookies', greggs:'on the Greggs floor, by the bin for the trays', shop:"on a crate of Irn-Bru in Mr Anwar's back shop", subway:'on the platform at Buchanan Street', park:'on a bench by the fountain, beside a pigeon', centre:'on the steps of the Concert Hall', bar:'on a bar stool, which Davie says is now yours', central:'under the big clock at Central', train:'on the floor of the train, between two seats', bus:'on the bottom step of the bus', walk:"on a wall two doors down from Gran's, beside the gnomes", bowls:'on the bench by the bowling green, beside a plaque for someone called Jessie', close:'on the bottom step of your own close', doze:'on the back seat of the bus', kgout:'on the gallery steps', kghall:"on the floor beside Sir Roger", kgdali:'on the bench in front of the Dalí', duke:'on the steps of the Gallery of Modern Art'};
const PLACE_HIDE = {flat:'under your duvet with the curtains shut', street:'in the doorway of a charity shop, behind a mannequin in a wedding dress', greggs:'in the Greggs toilet, which you are not technically allowed to use', shop:"behind Mr Anwar's newspaper stand, where he lets you stay", subway:'in the subway, going round and round the Inner Circle for three hours', park:'inside a rhododendron in Kelvingrove Park', centre:'in a photo booth on Sauchiehall Street', bar:'in the cubicle at the Lorne Vaults, reading the graffiti', central:'in the photo booth at Central', train:'on the train, riding the Cathcart Circle round and round until it gets dark', bus:'on the top deck of the bus to the depot', walk:"behind Gran's hedge, twenty feet from her front door, for an hour", bowls:"in the bowling club's equipment shed, among the jacks", close:'on the top landing of your own close, behind the bikes', doze:'on the top deck of the bus to the depot', kgout:'behind a pillar outside the gallery', kghall:'under the Spitfire, which feels appropriate', kgdali:'in the dark corner of the Dalí room, until closing', duke:'behind the Duke\'s plinth, while the whole square looks at its phones'};
const PLACE_DRY = {park:'You lie face down in the Kelvingrove fountain and try to drink it. A heron moves you on.', get centre(){ return wx('You drink from a puddle on Sauchiehall Street. It tastes of Buckfast and tram lines.', 'You drink the melted end of a stranger\'s 99 off the pavement on Sauchiehall Street. It does nothing.'); }, street:"You ask Mr Anwar for water and find you can't make the word.", central:'You try to lick the condensation off the departure board.', bar:'You ask Davie for water and fall asleep before he can bring it.', walk:"You collapse onto Gran's neighbour's lawn as the sprinkler comes on. You don't move.", bus:'You fall asleep on the top deck and wake up in the depot, dry as a cream cracker.', train:'You slump against the window and fog it with your last breath of moisture.', bowls:'You try to drink from the bowling green sprinkler. A man in white flannels stops you.', close:'You lie on the cold tiles of the close and stare at your own front door until it goes dark.', doze:'You fall asleep on the top deck and wake up in the depot, dry as a cream cracker.', get kgout(){ return wx('You lie on the gallery steps and try to lick the rain off a carved sandstone lion.', 'You crawl to a dog\'s water bowl outside the gallery café and drink from it. The dog lets you.'); }, kghall:"You try to drink from the water feature in the museum cafe. It's decorative.", kgdali:'You stand in front of a painting of the sea and feel personally taunted.', flat:'You lie on the kitchen floor, a yard from the tap, and cannot face the yard.', greggs:'You press your face against the Greggs drinks fridge and try to drink through the glass.', shop:"You slide down Mr Anwar's chiller, inches from forty bottles of water.", subway:'You slump in your seat and go round the Inner Circle twice before anyone notices.', duke:'You lie at the foot of the plinth and try to drink the rain off the granite.'};
/* Gran's 13:15 text. If one meter is heading for trouble she hints at it, in her own way. */
function granText(){
  const over = {head:s.head-TUNE.bestHead, guts:s.guts-TUNE.bestGuts, fear:s.fear-TUNE.bestFear};
  const worst = Object.keys(over).sort((a,b)=>over[b]-over[a])[0];
  const say = over[worst] < -5 ? "Gerrys here. Hes brought a trifle. Are you coming darlin"
    : worst==='head' ? "Gerrys here. He says you were in some state last night. Have you had any water darlin"
    : worst==='guts' ? "Gerrys here. Get something in your stomach before you come, you know what youre like"
    : "Gerrys here. Youve been awful quiet. Is everything alright darlin";
  return 'Your phone buzzes. Gran: "'+say+'"';
}
/* Three or more meters in the red: you are in no fit state, whatever the clock says. */
/* In a State on the meters alone: three of them bad, or two of them right at the edge. */
const wrecked = () => [s.head>=80, s.guts>=80, s.fear>=80, s.water<=20].filter(Boolean).length >= 3
  || [s.head>=92, s.guts>=92, s.fear>=92, s.water<=8].filter(Boolean).length >= 2;
/* At Gran's gate you take stock, honestly. It names whatever Gran is going to notice,
   so a near miss teaches you something, and says whether a minute at the gate would help. */
function gateCheck(){
  const out = [];
  if (wrecked() && !underInfluence()) out.push("You are in no fit state. Gran will see it from the step.");
  if (underInfluence()) out.push(s.f.weed ? "You're still a bit high. Gran will clock it in seconds." : "You can still taste the pint and the fag. Gran will smell them from the hall.");
  if (s.head>=TUNE.bestHead) out.push("Your heid is pounding hard enough that she'll see it in your eyes.");
  else if (s.head>=TUNE.bestHead-8) out.push("Your heid is thumping, but you might get away with it.");
  if (s.guts>=TUNE.bestGuts) out.push("Your stomach is turning over, and nothing out here is going to settle it.");
  else if (s.guts>=TUNE.bestGuts-8) out.push("Your stomach is holding, just about.");
  if (s.fear>=TUNE.bestFear+12) out.push("Your heart is going like the clappers. It'll take more than a minute at the gate.");
  else if (s.fear>=TUNE.bestFear) out.push("Your heart is going like the clappers. A minute at the gate might settle it.");
  else if (s.fear>=TUNE.bestFear-8) out.push("The Fear is hovering, but it's behaving.");
  if (s.t+5>DINNER) out.push(s.t>=DINNER ? "And you're already late." : "And it's nearly two. Every minute out here counts.");
  if (!out.length) out.push("Hands steady. Stomach quiet. You'd pass for someone who had an early night.");
  return "<i>You stop at the end of the path and take stock. "+out.join(' ')+"</i>";
}
/* Who sees you be sick, and how they take it. Public places also get filmed. */
const BOAK_WITNESS = {
  flat:"Nobody sees. You clean it up with a tea towel you'll have to throw out, and it takes forty minutes.",
  close:"Mrs McGinty's door opens two inches, then closes again. You hear the chain go on.",
  street:"The man in the dressing gown moves his greyhound back a step without taking the fag out of his mouth. The greyhound takes its out of its mouth to look at you.",
  greggs:"The queue parts like the Red Sea. The girl on the till says \"Aw, pal,\" in a voice that will stay with you, and goes for the mop.",
  shop:"Mr Anwar doesn't say a word. He brings the mop from the back and a bottle of water, and won't take money for either. The kindness is unbearable.",
  subway:"The wee boy with the balloon stares at you in silent horror. His mum pulls him onto her knee. Nobody on the carriage can move, because there's nowhere to move to, and it's another minute to Hillhead. It is the longest minute of everyone's life.",
  park:"A pigeon watches with professional interest.",
  centre:"The hen party scream in perfect harmony. A pigeon moves in with professional interest.",
  bar:"Davie doesn't even sigh. He puts a bucket beside you, nods at the mop and says, \"You know where it is.\" The two old boys at the bar don't look away from the football.",
  central:"The concourse clears around you in a perfect circle. Over the tannoy, a calm voice asks for a cleaner to the departure board.",
  train:"The man with the tuna sandwich slowly folds it back into its packet. Somehow that's the worst part.",
  bus:"The driver stops the bus, comes up the stairs, looks, and goes back down without a word. The bus doesn't move for twenty minutes, and everyone on it knows why.",
  doze:"You wake up to it. So does everyone else on the bus.",
  walk:"Two doors down from Gran's. Behind a net curtain, a woman who has known Gran for forty years is already reaching for the phone.",
  bowls:"Through the clubhouse window, the man in the cardigan writes something down.",
  kgout:"The school trip is delighted. Their teacher is not.",
  kghall:"A gallery attendant arrives with a mop and the air of a woman who has seen everything, and has now seen this. Sir Roger says nothing, which from him is damning.",
  kgdali:"The half-circle of people in front of the painting turns, as one, to look at you. Nobody says anything. Nobody has to.",
  duke:"The pigeons on the Duke rise all at once. A man selling the Big Issue moves his pitch further down Queen Street."
};
const FILMED = new Set(['street','subway','park','centre','central','train','bus','kgout','duke','greggs']);
/* Turning up at Gran's still high, or straight from a pint and a fag, is its own ending. */
const underInfluence = () => (s.f.weed && s.t < (s.f.highUntil||0)) || (s.pints>=1 && s.f.fag && s.t-(s.f.pintAt||0) < 60);
function ending(kind, extra){
  if (kind==='gran' && (underInfluence() || wrecked())) kind = 'shamed';
  const e = {kind, text:[], sub:null};
  if (extra) e.text.push(extra);
  if (kind==='gran'){
    const t = s.t, rough = s.guts>=TUNE.bestGuts || s.head>=TUNE.bestHead || s.fear>=TUNE.bestFear, n = clueCount();
    /* Small variations change from run to run (fixed by the run's seed, so replays match). */
    const pick = (arr, k) => arr[((s.seed0>>>k) % arr.length)];
    /* The afternoon in the order it happens, whatever you turned up with:
       door → hall → table → pudding → leaving, then the loose ends you take home. */
    const door=[], hall=[], soup=[], main=[], pudding=[], leaving=[], loose=[];
    const late = t>DINNER, over = late ? "Over dinner" : "Over the soup";
    let selfNote = '';
    if (t<=DINNER && !rough){
      e.sub='best'; e.tag='Best ending'; e.title='Sunday Best';
      door.push(pick([
        "Gran opens the door and looks you up and down. \"You're peely-wally,\" she says, and pulls you in by the sleeve.",
        "Gran has the door open before you reach it. \"Look at you,\" she says. \"On time and everything.\" Then she goes back to the gravy.",
        "Gran is at the window when you come up the path, pretending she wasn't watching for you. \"There's my favourite,\" she says, which she says to all of you."
      ], 3));
      soup.push("Uncle Gerry is already in the good chair.");
      main.push("You get the biggest Yorkshire on the plate and you eat every bit of it.");
    } else if (t<=DINNER){
      e.sub='ok'; e.tag='On time, technically'; e.title='Present, Technically';
      door.push(pick(["You make it for two. Just.", "You're on the doorstep at two on the dot, and you'd give anything to be lying down.", "You're there for two. Most of you is."], 5));
      /* At the table, Gran clocks what gives you away: one line per meter over the line. */
      const tells = [];
      soup.push("Uncle Gerry talks about "+pick(["his new boiler", "the price of a stamp", "a man at the bowling club he can't stand"], 7)+" the whole way through the soup.");
      if (s.head>=TUNE.bestHead){ tells.push('The Heid'); soup.push("\"You're grey, darlin,\" says Gran. \"Your eyes are like two holes in the snow.\""); }
      if (s.guts>=TUNE.bestGuts){ tells.push('The Guts'); main.push("You eat four peas and half a tattie with enormous care. Gran watches every one of them go down."); }
      if (s.fear>=TUNE.bestFear){ tells.push('The Fear'); main.push("Gerry drops a fork and you nearly leave your seat. Gran asks why you keep looking at the door like that."); }
      main.push("Gran keeps putting her hand on your forehead. She knows. Gran always knows.");
      if (tells.length) selfNote = "Note to self: it was "+(tells.length===1 ? tells[0] : tells.slice(0,-1).join(', ')+' and '+tells[tells.length-1])+" that gave you away.";
    } else {
      e.sub='late'; e.tag='Late'; e.title="Gerry's Already Carving";
      door.push("It's "+fmt(t)+". "+pick(["You can hear cutlery from the path.", "The curtains are open and you can see them all at the table.", "The house smells of gravy from the gate."], 3)+" Gran opens the door with the oven gloves still on and lets you in without a word.");
      main.push(pick([
        "In the living room, Gerry is standing over the beef with the electric knife, like a man in a film. Everyone turns to look at you.",
        "In the living room, Gerry is carving himself seconds before you've had firsts. Everyone turns to look at you."
      ], 5), "\"We started,\" says Gran, \"but I kept yours warm.\" She did. The gravy has a skin on it. You love her.");
      /* Late and rough: Gran notices that too. One line for each meter that's giving you away. */
      const tells = [];
      if (s.head>=TUNE.bestHead){ tells.push('The Heid'); main.push("Gran takes one look at you and gets the paracetamol out of the drawer before she's even said hello."); }
      if (s.guts>=TUNE.bestGuts){ tells.push('The Guts'); main.push("You push your dinner round the plate and eat none of it. Gerry asks if you're no wanting that, and has it before you've answered."); }
      if (s.fear>=TUNE.bestFear){ tells.push('The Fear'); main.push("Every time the electric knife starts up, you flinch. Gran asks if you're all right, in the voice she used when you had the chickenpox."); }
      if (s.water<=30){ tells.push('The Drouth'); main.push("You drink three glasses of water before you've sat down. Gran keeps filling the jug without a word."); }
      selfNote = "Note to self: two o'clock means two o'clock."+(tells.length ? " And it was "+(tells.length===1 ? tells[0] : tells.slice(0,-1).join(', ')+' and '+tells[tells.length-1])+" that gave you away." : "");
    }
    /* The hall: whatever you've brought in with you. */
    if (s.f.wearing){ hall.push("You arrive still wearing the cone. Gran lifts it off your head like a school hat and, without a word, pops it on top of the coat stand, where it looks like a very tall, very orange visitor. From the hall, very faintly, it says: remember me.");
      pudding.push("After pudding, Gran takes the cone off the coat stand, goes out the back and puts it over her rhubarb. \"Keeps the foxes off,\" she says when she comes back in."); }
    else if (s.cone && s.f.c_cone) hall.push("Gran turns the cone over and reads the stencil. \"That's the president's cone,\" she says. \"Off the bowling club. Gerry. Is that no Ferguson's cone?\" From the living room, Gerry says nothing at all. Gran takes it straight out the back door and puts it over her rhubarb. \"Keeps the foxes off,\" she says when she comes back in.");
    else if (s.cone) hall.push("Without a word, Gran takes the cone off you, goes straight out the back door and puts it over her rhubarb. \"Keeps the foxes off,\" she says when she comes back in.");
    if (s.f.soaked && !s.f.muirend) hall.push("Your jeans are still damp from the knees down. Gran hands you a towel and doesn't ask.");
    if (s.f.burnt) hall.push("Gran takes one look at the back of your neck and goes for the after-sun.");
    if (s.f.haggis) hall.push("Gran takes one look at the haggis under your arm, says \"Oh, for God's sake,\" and carries it out the back, where it settles in under the rhubarb like it's always lived there.");
    if (s.f.muirend) hall.push(wx("Your trainers are still soaked from the walk back from Muirend. Gran puts them on the radiator.", "Your face is still scarlet from the walk back from Muirend in the heat. Gran pours you a big glass of diluting juice.")+" When you explain, she says everybody's done that once.");
    const smells = [s.pints && 'the pint', s.f.fag && 'the smoke', s.f.weed && 'something else', !s.f.shower && 'last night'].filter(Boolean);
    if (smells.length){
      const list = smells.length===1 ? smells[0] : smells.slice(0,-1).join(', ')+' and '+smells[smells.length-1];
      let line = (smells.length===1 && s.f.weed)
        ? "In the hallway, Gran sniffs the air, frowns, and decides for everyone's sake that she hasn't smelt anything."
        : "In the hallway, Gran smells "+list+" on you, and says nothing, which is worse.";
      if (s.f.fag) line += " Then she opens a window, slowly, without taking her eyes off you.";
      hall.push(line);
    }
    /* At the table: the cone's fate comes up over the soup, and Gerry is either evasive or watchful. */
    if (s.f.coneReturned) soup.push(over+", Gran asks where the cone went. You tell her you took it home. She nods as if that's the most sensible thing anyone's said to her all week. Across the table, Uncle Gerry goes very pale.");
    if (s.f.coneMuseum) soup.push(over+", Uncle Gerry asks, too casually, whether you've seen a traffic cone anywhere. You tell him it's in Kelvingrove. He nods slowly, as if that makes sense.");
    if (!s.phone) soup.push("Gran tried to phone you three times. Your phone is still in a bar on Sauchiehall Street. She says that's the best place for it.");
    if (n<WHOLE_STORY){
      if (s.f.c_photo) main.push("Uncle Gerry won't meet your eye all through dinner. You still don't know why you were out with him at three in the morning. Every time you look up, he looks at the ceiling.");
      else if (n>=3) pudding.push("Uncle Gerry watches you over the trifle like a man doing sums, patting his cardigan pocket now and again as if checking something's still there.");
      if (s.f.read) leaving.push("When you leave, he gives you a longer hug than usual. \"A legend,\" he says. \"Apparently.\"");
    }
    /* What's waiting for you afterwards. */
    if (s.f.lockedOut) loose.push("The keys, meanwhile, are still in your fridge. That's a problem for tonight.");
    if (sunny()) soup.push("Uncle Gerry comes in from the back garden taps aff, and Gran sends him straight back out for his shirt.");
    if (s.f.dodged) loose.push("And you never paid for the train. Somewhere, ScotRail has made a note.");
    e.text.push(...door, ...hall, ...(late ? main.concat(soup) : soup.concat(main)), ...pudding, ...leaving, ...loose);
    if (selfNote) e.text.push("<i>"+selfNote+"</i>");
    /* With enough clues, Gerry beckons and the reveal gets a screen of its own (see renderWhole). */
    if (n>=WHOLE_STORY){
      e.canWhole = true;
      e.text.push("While Gran does the dishes, Uncle Gerry takes one of those old-fashioned e-cigarettes out of his cardigan pocket, the kind made to look like a real one, and nods towards the back door. \"Keep us company,\" he says.");
      e.wholeText = [...(sunny() ? ["Gerry is taps aff, like the rest of the south side. He has kept the tie on, and nobody asks."] : []), "Out by the bins, Gerry draws on the e-cigarette. The little light at the end glows red, as if it's pretending. He holds the smoke in the way people do when they've been doing it for forty years, then lets it go.",
        ...(s.f.fag ? ["\"I could smell it on you at the door,\" he says, without looking at you. \"Don't start. Take it from me.\""] : []),
        "You ask him what happened last night. Why you were out with him at all.",
        "He looks at you for a long moment. \"You don't remember,\" he says. It isn't a question.",
        "So he tells you the lot. The bowling club social in Mount Florida, where he lasted about an hour. The president's cone, which he has wanted to lift for twenty years, ever since it first went down to keep the space for Ferguson, the man who beat him to president by a single vote. You said it looked lonely. That settled it. Last orders at the chippy. The Lorne Vaults. Then the Garage, God help you: you got in, Gerry didn't, and you texted him from the dance floor to say he was a legend. Then back to the Lorne Vaults for the lock-in, and your speech about the Kingston Bridge, which he says was the best thing he has ever heard, and he was at the Commonwealth Games. Mr Anwar's at ten past three.",
        "\"I told your gran I'd be an hour or so,\" he says. You point out that he came stoating up Dumbarton Road with you at three in the morning. \"Or so,\" he says, gravely. \"Or so.\"",
        "Then he stops, and looks at the bins for a while.",
        "\"I told you at the chippy,\" he says. \"The hospital phoned on Friday. All clear.\" He hadn't told your gran. He hadn't told anyone. He wanted one good night out first, and he wanted it with you. You cried into your chips, he says. Then you stood on a table in the Lorne Vaults and made a speech about getting over things, and for some reason you called it the Kingston Bridge.",
        s.f.c_texts ? "\"So that's what the legend text was about,\" you say. \"Aye,\" he says. \"You meant it, as well. I could tell.\""
                    : "You don't know what to say, so you say \"Gerry.\" \"Aye,\" he says. \"I know.\"",
        "\"Well,\" he says. \"Now you know twice.\" Then he goes back in, sits down beside your gran and takes her hand, and you watch her face while he tells her. For once Uncle Gerry talks for a long time, and nobody interrupts him."];
    }
  }
  const where = s.lastPlace;
  if (kind==='boak'){
    e.tag='Game over · The Guts'; e.title='The Boak';
    e.text.push("Your stomach makes the decision for you. You're sick "+(PLACE_BOAK[where]||'somewhere public')+".",
      BOAK_WITNESS[where] || "A pigeon watches with professional interest.",
      ...(FILMED.has(where) ? ["Someone films it. By teatime it has forty thousand views and a drill remix, and Shona from work has shared it to the team chat with the caption <i>is this u</i>."] : []),
      "Gran sends a plate round with your cousin, wrapped in tinfoil, with a note: <i>drink water x</i>.");
  }
  if (kind==='collapse'){
    e.tag='Game over · The Heid'; e.title='Heids, You Lose!';
    e.text.push("The headache arrives at full strength, like someone emptying a skip inside your skull. You sit down "+(PLACE_SIT[where]||'on the nearest step')+" and you do not get up.",
      "A stranger lends you their phone. You tell Gran you're not well. \"I know, darlin,\" she says. \"Your mammy told me what time you got in.\"",
      ['street','park','centre','walk','bowls','kgout','duke'].includes(where)
        ? "At four o'clock a man from the council asks if you're part of the street furniture. You genuinely have to think about it. So does he. In the end he takes a coin out of his hi-vis and flips it. Heids."
        : where==='flat' ? "At four o'clock your flatmate comes home, steps over you and puts the kettle on. They flip a coin to decide whether to phone your gran. Heids."
        : where==='close' ? "Mrs McGinty steps over you twice on her way to the bins. The second time, she flips a coin to decide whether to phone somebody. Heids."
        : "At four o'clock somebody in a lanyard asks whether you're with anyone. You genuinely have to think about it. So do they. In the end they flip a coin to decide whether to call someone. Heids.");
  }
  if (kind==='endofline'){
    e.tag='Game over · The bus'; e.title='The End of the Line';
    e.text.push("You surrender to the bus. It rocks you like a wean in a pram. Your stop comes and goes. Muirend comes and goes. Clarkston comes and goes. The houses get bigger and the gardens get further apart.",
      "At some point you half open one eye and see a horse in a field, standing in the "+wx("rain","sun")+", looking straight at you with complete understanding. You close the eye again.",
      "You wake at the terminus at ten to five, the only passenger, with a crisp packet stuck to your cheek. The driver is eating a sandwich in his cab. \"End of the line,\" he says, not unkindly. \"Kettle's on in the depot if you want it.\"",
      "Gran's roast was hours ago. You have never felt more rested in your life.");
  }
  if (kind==='tonic'){
    e.tag='Game over · The flat'; e.title='Tonic Whine'; e.subtitle='So sweet and heavy bowfin.';
    e.text.push("You tip the bottle up and finish it. It's sweet and thick and tastes like cough syrup that's been in a fight.",
      "Your heart takes off like a moped. You stand up, sit down, and then lie down again on the exact patch of carpet you got up from.",
      "You wake at seven o'clock at night. The cone is still watching you. On the laptop there are three missed calls from Gran, and then one message: <i>We kept you a plate.</i>");
  }
  if (kind==='nomans'){
    e.tag='Game over · Tradeston'; e.title="No Man's Land";
    e.text.push("You cross the river on the squiggly bridge, take one wrong turn under the motorway, and Glasgow stops making sense. Warehouses. A tyre place. A car wash with nobody washing any cars. Every street looks like the one you just left.",
      "A man in a hi-vis vest standing at a roller door looks you up and down and says, \"You the new start?\" It's easier to say yes.",
      "Three months later you're still there, five days a week, selling tellies, perfume and two hundred left-footed trainers to people who don't ask questions. All of it fell off the back of a lorry. Nobody has ever seen the lorry.",
      "Gran and Uncle Gerry think you've finally gone on that interrailing trip you were always banging on about. Gran tells everyone at the church you're in Prague.");
  }
  if (kind==='bedrot'){
    e.tag='Game over · Bed'; e.title='Back in Yer Scratcher';
    e.text.push("You message Gran: <i>not well sorry xx</i>. She replies with a thumbs-up. Eleven minutes later she adds <i>ok darlin.</i> The full stop is doing a lot of work.",
      "The afternoon passes the way afternoons do in bed: the ceiling, a crack in the ceiling shaped like Arran, forty-seven videos of dogs, and a stretch of time that may have been sleep. The laptop battery dies. You don't charge it. Charging it would mean getting up.",
      s.cone ? "The cone lies on the pillow beside you. Around three o'clock it says: this is not what I meant when I said I wanted to go home. It doesn't speak again." : "At some point a seagull lands on the window ledge, looks in at you, and leaves.",
      "At half four the light goes. At six you get up for the bitten slice of cheese, eat it standing at the window, and that's Sunday. Gran sends a photo of your dinner under tinfoil, captioned <i>ill keep it</i>.");
  }
  if (kind==='conehome'){
    e.tag='Ending · The cone'; e.title='The Cone Comes Hame';
    e.text.push("Mr Ferguson brings you in out of the "+wx("rain","sun")+" and sits you at the end of a long table, under a photograph of the 1987 championship team. Somebody puts a plate of roast beef in front of you. Somebody else puts a glass of orange squash beside it.",
      "They toast the cone. They toast you. Mr Ferguson tells the story of the 1998 presidential election, which he won by a single vote, at considerable length. You get the feeling Uncle Gerry has heard it many times. His name is said once, with feeling, and then never again.",
      s.phone ? "Your phone buzzes all afternoon. Gran. Gran. Gran. You will have to explain. You will never be able to explain." : "Over the hill, a Yorkshire pudding goes cold with your name on it. You will have to explain. You will never be able to explain.");
  }
  if (kind==='duke'){
    e.tag='Ending · The cone'; e.title='Heid of State';
    const climb = "You can't climb a statue. It turns out you don't have to. The hen party from Paisley appear from nowhere, assess the situation in seconds and start building a human pyramid against the plinth. The goths on the gallery steps watch for a while, sigh, and come over to help. Four on the bottom, three in the middle, pink sashes and long black coats, the bride on top to pull you up. Somebody's auntie gets up on the plinth and holds the horse's tail for balance. You go up on three.";
    if (s.f.dukeDream) e.text.push(climb, "At the top, you take the cone off your own head. It comes away easily now, as if it was only ever waiting for this. You put it on the Duke. He looks like himself again. The whole square cheers. A man selling the Big Issue takes his hat off.");
    else e.text.push(climb, "At the top you lift the old cone off the Duke's head. It's faded almost white, and it doesn't say anything at all, which is a relief. You put yours on in its place. The whole square cheers. A man selling the Big Issue takes his hat off.");
    e.text.push(
      "Up there against the sky, your cone says one last thing: <i>I am exactly where I am supposed to be.</i> It doesn't speak again.",
      "Getting down takes much longer. By the time you're back on the ground it's after two, Gran's roast is on the table without you, and a photo of you on the Duke's horse is on the Glasgow Times website. "+(s.phone ? "Gran sends you the link with no comment. Then: <i>Your Uncle Gerry wants to know if you need a lift.</i>" : "You find out later that Gran saw it before the gravy was poured. Uncle Gerry asked to see it twice."),
      "You get the bus home holding the old cone. It's very light.");
  }
  if (kind==='coneshame'){
    e.tag='Game over · The cone'; e.title='Coney No Dae That';
    const gallery = ['kghall','kgdali'].includes(where), outside = OUTDOOR_ENDING.has(where);
    e.text.push("You go against it one more time. The cone goes very quiet. Then it tightens, with a sound like a jar lid, and you know it's never coming off.",
      gallery ? "You stop moving, because moving makes it worse. Within the hour people have stopped seeing a person. A curator puts a rope round you on wee brass posts. A school trip sits on the floor and draws you. By teatime there's a card on the wall beside you: <i>Untitled (Sunday). Traffic cone and local idiot. Mixed media.</i>"
      : outside ? "You stop moving, because moving makes it worse. Within the hour people have stopped seeing a person. A tourist gets her man to stand next to you for a photo. A pigeon lands on top of the cone and stays. By teatime the council has screwed a wee plaque to the ground at your feet: <i>Untitled (Sunday). Traffic cone and local idiot.</i>"
      : "You stop moving, because moving makes it worse. Within the hour people have stopped seeing a person. Somebody hangs their jacket on you. By teatime there's a wee plaque on the wall beside you: <i>Untitled (Sunday). Traffic cone and local idiot.</i>",
      "Gran sees you on the six o'clock news, in the bit at the end. \"Gonnae no dae that,\" she says to the telly, and phones Gerry.");
  }
  if (kind==='fear'){
    e.tag='Game over · The Fear'; e.title='The Fear';
    e.text.push("It comes all at once: "+(knownSins().length ? listOf(knownSins())+", and " : "")+"whatever you said to whoever you said it to. You can't face Uncle Gerry. You can't face anyone. You hide "+(PLACE_HIDE[where]||'under your duvet')+".",
      "At some point you write Uncle Gerry a four-hundred-word apology for things you can't remember doing, and send it. He replies with a thumbs-up. You will think about that thumbs-up for the rest of your life.");
  }
  if (kind==='dry'){
    e.tag='Game over · The Drouth'; e.title='Dried Oot';
    e.text.push("Your body runs out of water entirely and takes on the texture of a pork scratching. "+(PLACE_DRY[where]||"You lie down on the pavement and start, slowly, to curl at the edges."),
      "A paramedic called Fiona gives you a bottle of Lucozade and the look you'd give a dog that's eaten a sock.",
      "You spend Sunday dinner on a trolley in the Queen Elizabeth with a drip in your arm. Uncle Gerry visits with a Yorkshire pudding in a napkin and points out that, technically, you're being fed through a tube, so it still counts as a roast.");
  }
  if (kind==='shamed'){
    e.tag='Game over · Gran'; e.title='In a State';
    e.text.push("Gran opens the door and looks at your eyes for a long second. She doesn't say anything. She stands aside to let you in.",
      "Dinner is very quiet. Gran cuts your beef into wee squares for you, the way she did when you were six, and nobody mentions it. Uncle Gerry, for the first time in recorded history, has nothing to say.",
      "At the door, she presses a tenner into your hand. \"I'm no angry, darlin,\" she says, and doesn't say what she is instead.");
  }
  if (kind==='whitey'){
    e.tag='Game over · The Guts'; e.title='The Whitey';
    e.text.push("Two draws on top of last night, and the colour leaves your body all at once. You go the shade of a white pudding. The trees tilt. The pigeons begin to talk.",
      "You lie down on the "+wx("wet","warm")+" grass in the recovery position, which you have put yourself in, and which a passing nurse says is honestly impressive.",
      "The man in the North Face jacket comes back to check on you, gives you a Capri-Sun, and says he's never seen anyone take a whitey that fast. He sounds proud.");
  }
  if (kind==='spiral'){
    e.tag='Game over'; e.title='Hair of the Whole Dog';
    e.text.push("One more becomes four. By three o'clock you and Davie are best friends and the hen party from Paisley have made the cone an honorary bridesmaid.",
      "By six o'clock, through a series of decisions nobody can reconstruct, you are the bride.",
      "Gran's roast goes cold without you. Uncle Gerry eats your Yorkshires.");
  }
  if (kind==='missed'){
    e.tag='Game over'; e.title='The Plates Are Cleared';
    e.text.push("It's three o'clock. In Cathcart, Gran is scraping plates into the bin and Uncle Gerry is asleep in the good chair with his mouth open.",
      "Your roast tatties are in the dog. Gran doesn't have a dog. She got one for the occasion.");
  }
  e.id = kind==='gran' ? 'gran:'+e.sub : kind; e.whole = false;
  s.ending = e; s.screen = 'ending';
  if (!SIMULATING) audioEnding(kind, e.sub);
}


/* ================= RANDOM EVENTS ================= */
/* Each event: where it can happen, its chance on arrival, an optional condition, and what it does.
   Events marked once fire at most once a run. At most one event fires per arrival. */
const EVENTS = [
  {at:'kghall', p:0.35, once:1, first:1, run(){ s.f.haggisAt = s.t; fx({fear:3});
      return "Something small, round and ginger shoots across the floor of the main hall, legs going like the clappers, and vanishes under a bench. Nobody else reacts. Either the haggis from the case upstairs has made a break for it, or you need to drink more water."; }},
  {at:'street', p:0.18, once:1, first:1, run(){
      cue('piper'); s.f.procAt = s.t+7; s.f.procVisit = s.visits.street; tick(7); fx({head:5});
      let tx = "A procession comes down Dumbarton Road at walking pace: a lone piper in front, then forty or so people in black behind him, one of them carrying a framed photo of an old man in a Partick Thistle scarf. A memorial walk. The traffic stops. The man in the dressing gown takes off his bunnet. The pipes go straight through you, slow and sore and beautiful.";
      if (s.f.wearing){ /* only for the moment: it goes straight back on, and nothing about the cone changes */
        note({who:'THE CONE', text:"Take me off. A cone on your head, at a man's wake? Have some respect. Put me back on after."}); tx += " You take the cone off when the pipes start and hold it against your chest while they pass. It goes back on afterwards."; }
      return tx;
    }},
  {at:'street', p:0.3, once:1, if:()=>s.visits.street===1, run(){ fx({fear:8}); return "Shona from your work is at the bus stop. \"State of you,\" she says, delighted, and gets her phone out."; }},
  {at:'street', p:0.3, once:1, if:()=>s.cone && s.visits.street===1, run(){ fx({fear:6}); return "Mrs McGinty from downstairs is on the close step. \"The council were round,\" she says, looking straight at the cone. \"About a cone.\""; }},
  {at:'street', p:0.25, once:1, if:()=>s.f.sroll, run(){ fx({guts:5, fear:3}); return "A seagull takes the last of your sausage roll clean out of your hand. It doesn't even break stride."; }},
  {at:'street', p:0.12, once:1, if:()=>canPay(0.5), run(){ pay(0.5); fx({guts:-4}); return "A man offers to sell you a Mars bar out of a bin bag for fifty pence. You buy one. You will never know why."; }},
  {at:'park', p:0.3, once:1, run(){ fx({fear:-10}); return "A spaniel runs over and leans its whole weight against your legs until you feel a bit better."; }},
  {at:'park', p:0.2, once:1, run(){ fx({head:6}); return "A wean's football hits you square on the side of the heid. The wean applauds."; }},
  {at:'park', p:0.15, once:1, run(){ fx({fear:-8}); tick(5); return "A tai chi class by the river adopts you for one slow movement. It is the nicest five minutes of your life."; }},
  {at:'subway', p:0.25, run(){ tick(6); fx({guts:8}); return "The train stops dead in the tunnel at Kelvinbridge for six minutes. The lights flicker. Nobody speaks."; }},
  {at:'subway', p:0.22, once:1, run(){ fx({head:8}); return "You stand up too fast and crack your head on the curved roof of the carriage. Everybody over five foot ten winces in sympathy."; }},
  {at:'subway', p:0.2, once:1, run(){ fx({head:5}); return "A piper is warming up on the platform at Partick. Your head takes every drone personally."; }},
  {at:['subway','train','bus'], p:0.22, if:()=>s.cone, run(){ fx({fear:6}); return "Everyone looks at the cone, then at you, then at the cone."; }},
  {at:'greggs', p:0.35, once:1, run(){ tick(8); fx({fear:4}); return "The man at the front of the queue is ordering for an entire five-a-side team, one sausage roll at a time."; }},
  {at:'greggs', p:0.22, once:1, run(){ fx({guts:-6, fear:-6}); return "The girl on the till slips you a free yum yum because, she says, you look like you need it. You do."; }},
  {at:'shop', p:0.2, once:1, run(){ fx({head:6}); return "Mr Anwar's radio is playing the football phone-in at full volume. A man from Airdrie is furious about a throw-in."; }},
  {at:'shop', p:0.25, once:1, run(){ tick(6); return "A wee boy ahead of you is buying forty penny sweets and choosing each one individually. Nobody rushes him. That's the law."; }},
  {at:'centre', p:0.3, once:1, run(){ fx({fear:-8}); return "The busker starts on a song you used to love. For a whole verse you feel fine."; }},
  {at:'centre', p:0.2, once:1, run(){ fx({fear:3}); return "A man painted entirely silver is standing on a box being a statue. Every time you look away, he's moved. You're nearly sure. You check four times. He's very good."; }},
  {at:'centre', p:0.15, once:1, run(){ fx({fear:5}); return "A street preacher points at you, specifically, and says the end is coming. You believe him."; }},
  {at:'centre', p:0.15, once:1, run(){ fx({water:8, guts:6, fear:4}); return "A promo team in neon hand you a free can of energy drink. You drink it before thinking. Your eyelids start to vibrate."; }},
  {at:'centre', p:0.4, once:1, if:()=>s.cone, run(){ fx({fear:-8}); return "The hen party want a selfie with the cone. Then with you. You are now in their group chat, which is called BRIDEZILLAS ON TOUR."; }},
  {at:'bar', p:0.25, once:1, run(){ fx({fear:-6}); return "On the telly, a horse called Gran's Gravy wins at 33-1. Davie says it's a sign. He doesn't say of what."; }},
  {at:'bar', p:0.15, once:1, run(){ fx({guts:8, fear:4}); return "The hen party from Sauchiehall Street arrive and order a round of tequila. The smell alone sets you back an hour."; }},
  {at:'central', p:0.22, once:1, if:()=>s.visits.central===1, run(){ s.f.cancel = nextTrain(s.t+2); return "The "+fmt(s.f.cancel)+" to Cathcart is cancelled. A recorded voice apologises for any inconvenience this may cause."; }},
  {at:'central', p:0.25, once:1, run(){ fx({fear:-6}); return "A pigeon has got into the WH Smith. The whole concourse stops to watch. For a minute, everyone in Glasgow is on the same side."; }},
  {at:'central', p:0.2, once:1, run(){ fx({guts:6}); return "The man next to you under the departure board is eating a scotch egg with his whole face."; }},
  {at:'train', p:0.25, once:1, run(){ tick(7); fx({fear:6}); return "The train sits outside Pollokshields East for seven minutes \"waiting for a platform\"."; }},
  {at:'train', p:0.6, once:1, if:()=>s.f.dodged, run(){ fx({fear:22}); return "A ticket inspector. You've no ticket. She writes you a penalty fare with the calm of a nun and mentions, in passing, that she knows your gran."; }},
  {at:'train', p:0.15, once:1, if:()=>!s.f.dodged, run(){ fx({fear:4}); return "A ticket inspector checks your ticket and says \"big night?\" without looking up."; }},
  {at:'bus', p:0.3, once:1, run(){ fx({guts:10}); return "Someone upstairs opens a bag of pickled onion crisps."; }},
  {at:'bus', p:0.3, once:1, run(){ tick(10); fx({fear:6}); return "The bus is on diversion. Nobody, including the driver, knows why or to where."; }},
  {at:'walk', p:0.3, once:1, run(){ tick(4);
      if (s.t > DINNER-10){ fx({fear:8}); return "Gran's neighbour is washing his car. \"She's been at that window since half one,\" he says, and goes back to his hubcaps without another word."; }
      fx({fear:-4}); return "Gran's neighbour is washing his car. \"She's been at that window since half one,\" he says. \"She'll be glad to see you.\" He wants to know how your mammy's getting on, in detail."; }},
  {at:'walk', p:0.3, once:1, run(){ fx({fear:3}); return "One of the gnomes two doors down has been turned to face the wall, like it's on the naughty step. You get a strong feeling that was you."; }},
  /* Added last so the earlier events keep their numbers. */
  {at:'street', p:0.14, once:1, run(){ if (sunny()){ s.f.burnt=true; fx({fear:4, head:2}); return "You've been out in it for ten minutes and the back of your neck is already the colour of a postbox."; } s.f.soaked=true; fx({fear:4});
      return "A big green-and-orange double-decker takes the kerb lane at speed and goes straight through the puddle beside you. You're soaked from the knees down. The driver doesn't so much as glance."; }},
  /* A second batch of small moments. Appended so earlier events keep their numbers. */
  {at:'street', p:0.2, once:1, run(){ fx({fear:5}); return "The window cleaner on his ladder at the first floor looks down at you. \"Were you no in the Garage last night?\" he says. You don't know. He seems to."; }},
  {at:'street', p:0.18, once:1, run(){ fx({guts:-4, fear:-4}); return "A wee woman at the bus stop holds out a Polo mint without a word, waits till you take it, and pats your arm."; }},
  {at:'street', p:0.15, once:1, run(){ fx({head:5}); return wx("An ice cream van comes up Dumbarton Road playing its tune at full volume, in the drizzle, on a Sunday morning. Nobody is buying anything. It plays it again.", "An ice cream van comes up Dumbarton Road playing its tune at full volume. The queue goes round the corner. It plays it again, for the love of it."); }},
  {at:'park', p:0.2, once:1, run(){ fx({fear:-3}); return "Four students carry a sofa through the park, in no particular hurry. A fifth is asleep on it."; }},
  {at:'park', p:0.2, once:1, run(){ fx({fear:-4}); return "A wedding party is doing photos by the fountain. The bride's dad is getting increasingly firm with a swan."; }},
  {at:'park', p:0.2, once:1, run(){ fx({fear:-6}); return "The sun comes out for thirty seconds. Everyone in the park stops and looks up at it, like it's a celebrity. Then it goes back in."; }},
  {at:'centre', p:0.2, once:1, run(){ fx({fear:2}); return "Someone hands you a flyer for a student night at the Garage. "+(s.f.c_stamp ? "You look at the stamp on the back of your hand. You've already been." : "For some reason, the back of your hand itches."); }},
  {at:['central','train','bus','walk'], p:0.2, once:1, if:()=>s.phone, run(){ fx({fear:1}); return "Your music app wants you to know that last night, between two and three in the morning, you played \"Loch Lomond\" fourteen times."; }},
  {at:['central','train','bus','walk'], p:0.15, once:1, if:()=>s.phone, run(){ fx({fear:3}); return "A text from a number you don't have saved: <i>great meeting u last nite. hope ur gran's ok x</i>. You have no idea. You will never have any idea."; }},
  {at:['central','train','bus','walk'], p:0.2, once:1, if:()=>s.phone, run(){ fx({fear:2}); return "Your bank sends a notification. <i>£47.60, THE GARAGE, 02:14.</i> You put the phone face down."; }},
  {at:'central', p:0.2, once:1, run(){ fx({fear:-2}); return wx("Out under the Hielanman's Umbrella, a man is selling umbrellas. The price goes up every time the rain gets heavier.", "Out under the Hielanman's Umbrella, a man who was selling umbrellas an hour ago is now selling sunglasses. The price goes up every five minutes."); }},
  {at:'central', p:0.2, once:1, run(){ fx({fear:-3}); return "The announcer reads out every stop on the Milngavie train with total commitment. Half the concourse mouths \"Mul-guy\" along with him."; }},
  {at:'bus', p:0.25, once:1, run(){ fx({guts:8}); return "The man across the aisle is eating a full fish supper with a wooden fork. The vinegar fills the whole bus."; }},
  {at:'bus', p:0.25, once:1, if:()=>!s.phone, run(){ s.cash = Math.round((s.cash+0.4)*100)/100; fx({fear:-4}); return "The driver watches you count out the fare in coppers, sighs, and pushes some of it back. \"On ye go.\""; }},
  {at:'centre', p:0.4, once:1, first:1, run(){ s.f.krishnaAt = s.t; s.f.krishnaVisit = s.visits.centre; cue('kirtan');
      return "Down the middle of Sauchiehall Street comes a line of Hare Krishnas in saffron and white: drums, finger cymbals, the lot, chanting and smiling at everybody. They're the happiest people you've seen all day."; }}
];
/* The big set pieces (the procession, the haggis, the Hare Krishnas) get their chance before the smaller events,
   so they aren't crowded out by whatever else happens to fire first. */
function arrive(go){
  const order=EVENTS.map((ev,i)=>i).sort((a,b)=>(EVENTS[b].first?1:0)-(EVENTS[a].first?1:0));
  for (const i of order){
    const ev=EVENTS[i], where=[].concat(ev.at);
    if (!where.includes(go) || (ev.once && s.f['ev'+i]) || (ev.if && !ev.if())) continue;
    if (rand() < ev.p){ if (ev.once) s.f['ev'+i]=true; return ev.run(); }
  }
  return null;
}
