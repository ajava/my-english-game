'use strict';
const PAIRS=[
 [{id:"come",text:"Come here"},{id:"go",text:"Go there"}],
 [{id:"sit",text:"Sit down"},{id:"stand",text:"Stand up"}],
 [{id:"stop",text:"Stop"},{id:"walk",text:"Go"}],
 [{id:"give",text:"Give me"},{id:"take",text:"Take it"}],
 [{id:"open",text:"Open it"},{id:"close",text:"Close it"}],
 [{id:"pick",text:"Pick it up"},{id:"put",text:"Put it down"}],
 [{id:"throw",text:"Throw the ball"},{id:"catch",text:"Catch the ball"}],
 [{id:"eat",text:"Eat your food"},{id:"drink",text:"Drink your water"}],
 [{id:"wash",text:"Wash your hands"},{id:"wipe",text:"Wipe your hands"}],
 [{id:"shoeon",text:"Wear your shoes"},{id:"shoeoff",text:"Remove your shoes"}],
 [{id:"more",text:"I want more"},{id:"done",text:"I am done"}],
 [{id:"help",text:"Help me"},{id:"can",text:"I can do it"}],
 [{id:"happy",text:"I am happy"},{id:"sad",text:"I am sad"}],
 [{id:"yes",text:"Yes, please"},{id:"no",text:"No, thank you"}],
 [{id:"brush",text:"Let's brush your teeth"},{id:"face",text:"Let's wash your face"}],
 [{id:"toys",text:"Put your toys in the box"},{id:"book",text:"Take your book out"}],
 [{id:"water",text:"Can I have some water?"},{id:"here",text:"Here you are"}],
 [{id:"hand",text:"Hold my hand"},{id:"letgo",text:"Let go"}],
 [{id:"outside",text:"Let's go outside"},{id:"inside",text:"Come inside"}],
 [{id:"comein",text:"Come in"},{id:"goout",text:"Go out"}],
 [{id:"wake",text:"Wake up"},{id:"sleep",text:"Go to sleep"}],
 [{id:"puton",text:"Put it on"},{id:"takeoff",text:"Take it off"}],
 [{id:"hot",text:"It's hot"},{id:"cold",text:"It's cold"}],
 [{id:"putin",text:"Put it in"},{id:"takeout",text:"Take it out"}],
 [{id:"turnon",text:"Turn it on"},{id:"turnoff",text:"Turn it off"}],
 [{id:"getin",text:"Get in"},{id:"getout",text:"Get out"}]
];
const LEVELS=[["Level 1: short action phrases",[0, 1, 2, 3, 4, 19]],["Level 2: everyday actions with things",[5, 6, 7, 8, 9, 20, 21, 23, 24, 25]],["Level 3: saying what she wants and feels",[10, 11, 12, 13, 22]],["Level 4: longer sentences",[14, 15, 16, 17, 18]]];
/* the order she meets the pairs in, easiest first */
const ORDER=LEVELS.flatMap(l=>l[1]);
/* the picture menu: every phrase, grouped by her day */
const TOPICS=[
 {name:'Moving',pic:'stand',c:'#ffd76b',ids:['come','go','sit','stand','stop','walk']},
 {name:'Morning and night',pic:'wake',c:'#b9a6ff',ids:['wake','sleep','brush','face','puton','takeoff']},
 {name:'Eating and drinking',pic:'eat',c:'#ffab8f',ids:['eat','drink','hot','cold','more','done','water','here']},
 {name:'Playing',pic:'catch',c:'#8fdcff',ids:['throw','catch','pick','put','give','take']},
 {name:'Things at home',pic:'turnoff',c:'#ff9fcb',ids:['open','close','turnon','turnoff','putin','takeout']},
 {name:'Clean and tidy',pic:'toys',c:'#8fe3cf',ids:['wash','wipe','toys','book']},
 {name:'Going out',pic:'getout',c:'#a8e08a',ids:['shoeon','shoeoff','comein','goout','hand','letgo','getin','getout','outside','inside']},
 {name:'Feelings and manners',pic:'happy',c:'#ffc3dd',ids:['happy','sad','help','can','yes','no']}];
const PHRASES=PAIRS.flat();
const TALK={
 'Her name (Mamma calls her)':[['name','{name}!']],
 'Introduction (Mamma speaks)':[['ihello2','Hello! I am Mamma.'],['ibaby2','This is {name}!'],['ipappa','This is Pappa.'],['ichetta','This is Chetta.'],['iplay','We want to play with you!'],['itouch2','Touch {name}!'],['imagic','Wow! You did it! When you touch, something happens.'],['iready',"Are you ready? Let's go!"],['back',"Hello again! Let's play!"]],
 'In the game (Mamma speaks)':[['pops','Pop the bubbles!'],['find','Now, look at the pictures.'],['which','Which one is...'],['again',"Let's listen again."],['well','Well done!'],['you','Now you!'],['egg','A surprise! Tap the egg!'],['bye','Bye bye! See you soon!']],
 'Mamma answers':[['hug','Come, give me a hug!'],['thanksb','Thank you, my baby!'],['mhere','Here you are, my dear!'],['mhelp2','Mamma will help you!'],['mcan','Yes, you can!'],['mhappy','I am happy too!'],['mok',"That's okay!"],['mwait',"Let's wait a little!"],['mcold','Brrr! So cold!']],
 'The little girl answers (already in a little girl\'s voice; record only if you want your own)':[['hibaby','Hello!'],['okay2','Okay, Mamma!'],['coming2','I am coming, Mamma!'],['gave2','Here you are, Mamma!'],['thanks2','Thank you, Mamma!'],['did2','I did it, Mamma!'],['yummy','Yummy!'],['wow','Wow! Look at that!'],['yay','Yay!']]
};
const EXTRA=Object.values(TALK).flat();
const LINES=EXTRA.concat(PHRASES.map(p=>[p.id,p.text]));
const TEXT={};
/* her pet name is typed in Settings and stays on this iPad */
const setTexts=()=>{for(const [id,t] of LINES)TEXT[id]=t.replace('{name}',state.name||'Baby')};

/* storage */
const load=()=>{try{return JSON.parse(localStorage.getItem('ema'))||null}catch{return null}};
const state=load()||{pairs:[],events:[],uses:{}};
state.music??=true;
/* no log is kept unless a parent turns it on; this empties the old one once */
function upgrade(){
  if(!(state.v>=3))Object.assign(state,{record:false,events:[],uses:{}});
  /* since version 4 every phrase is open from the start; "at" is the next new pair */
  if(!(state.v>=4))Object.assign(state,{v:4,pairs:[...ORDER],at:0,all:false});
}
upgrade();
const save=()=>localStorage.setItem('ema',JSON.stringify(state));
const dbp=new Promise((ok,no)=>{const r=indexedDB.open('ema',1);r.onupgradeneeded=()=>r.result.createObjectStore('audio');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function db(mode,fn){const d=await dbp;return new Promise((ok,no)=>{const t=d.transaction('audio',mode),q=fn(t.objectStore('audio'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)})}
const getAudio=id=>db('readonly',s=>s.get(id));
const putAudio=(id,v)=>db('readwrite',s=>s.put(v,id));
const delAudio=id=>db('readwrite',s=>s.delete(id));
setTexts();save();
navigator.storage?.persist?.();

/* voice: Mum's recording, else the iPad's own voice */
let hush=null;
const voice=()=>{const v=speechSynthesis.getVoices();return v.find(x=>x.lang==='en-IN')||v.find(x=>x.lang==='en-GB')||v.find(x=>x.lang.startsWith('en'))};
async function play(id,actor){
  unlock();hush?.();music.duck(true);if(actor)actor.talk=1;
  try{await voiceLine(id)}finally{if(actor)actor.talk=0;music.duck(false)}
}
/* the little girl's lines come with the app, in a small child's voice */
const GIRL=new Set([...TALK_BABY,...BABY_SAYS]),girl={};
const sound=buf=>new Promise(ok=>{const n=ctx.createBufferSource();n.buffer=buf;n.connect(ctx.destination);n.onended=ok;n.start();hush=()=>{try{n.stop()}catch{}ok()};setTimeout(ok,buf.duration*1000+500)});
async function voiceLine(id){
  try{
    const rec=await getAudio(id);
    if(rec){const buf=await ctx.decodeAudioData(rec.data.slice(0));
      return await sound(buf)}
  }catch(e){console.warn(e)}
  if(GIRL.has(id)&&ctx)try{
    const buf=girl[id]??=await ctx.decodeAudioData(await (await fetch(`girl/${id}.mp3`)).arrayBuffer());
    return await sound(buf);
  }catch(e){console.warn(e)}
  if(!window.speechSynthesis)return;
  await new Promise(ok=>{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(TEXT[id].replace('...',''));u.voice=voice()||null;u.lang=u.voice?.lang||'en-IN';u.rate=.8;u.pitch=TALK_BABY.has(id)||BABY_SAYS.has(id)?1.9:1.1;u.onend=u.onerror=ok;hush=()=>{speechSynthesis.cancel();ok()};speechSynthesis.speak(u);setTimeout(ok,2200+TEXT[id].length*95)});
}

/* ui helpers */
const screen=document.getElementById('screen'), ui=document.getElementById('ui'), board=document.getElementById('stage'), sky=document.getElementById('fx');
let token=0;
function el(tag,attrs={},...kids){const e=document.createElement(tag);for(const[k,v]of Object.entries(attrs)){if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else e.setAttribute(k,v)}e.append(...kids.flat().filter(x=>x!=null));return e}
function show(...kids){screen.replaceChildren(...kids.flat().filter(Boolean))}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const shuffle=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const day=(t=Date.now())=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const log=(type,id,extra={})=>{if(!state.record)return;state.events.push({t:Date.now(),type,id,...extra});save()};
const ICON={
  play:'<svg viewBox="-50 -50 100 100"><path d="M-16,-27 Q-16,-34 -9,-31 L29,-6 Q36,0 29,6 L-9,31 Q-16,34 -16,27Z" fill="#fff"/></svg>',
  again:'<svg viewBox="-50 -50 100 100"><path d="M24,-14 A28,28 0 1 0 28,8" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/><path d="M32,-34 V-8 H6Z" fill="#fff"/></svg>',
  ear:'<svg viewBox="-50 -50 100 100"><path d="M-32,-12 h16 L6,-32 V32 L-16,12 h-16Z" fill="currentColor"/><path d="M18,-15 q12,15 0,30 M29,-26 q22,26 0,52" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/></svg>',
  look:'<svg viewBox="-50 -50 100 100"><circle cx="-7" cy="-7" r="21" fill="none" stroke="#fff" stroke-width="9"/><path d="M10,10 L30,30" stroke="#fff" stroke-width="12" stroke-linecap="round"/></svg>',
  grid:'<svg viewBox="-50 -50 100 100"><g fill="#fff"><rect x="-31" y="-31" width="27" height="27" rx="8"/><rect x="4" y="-31" width="27" height="27" rx="8"/><rect x="-31" y="4" width="27" height="27" rx="8"/><rect x="4" y="4" width="27" height="27" rx="8"/></g></svg>',
  back:'<svg viewBox="-50 -50 100 100"><path d="M14,-28 L-14,0 L14,28" fill="none" stroke="currentColor" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  star:`<svg viewBox="-18 -18 36 36"><path d="${STAR}" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>`
};
const icon=(n,attrs={},...kids)=>{const b=el('button',attrs);b.innerHTML=ICON[n];b.append(...kids);return b};

/* ---------- the stage ---------- */
let world,scene,onTap=null;
function resize(){const a=innerWidth/innerHeight,W=Math.max(560,620*a),H=W/a;for(const v of [board,sky])v.setAttribute('viewBox',`${-W/2} ${-(H-150)} ${W} ${H}`);if(world)world.sun.x=Math.max(-285,-W/2+85)}
addEventListener('resize',resize);resize();
const spark=new Scene(sky,true);
function newWorld(i){world?.kill();world=new World(board,i);board.prepend(world.g);resize()}
let toldStory=false;
function clearPlay(){hush?.();onTap=null;scene?.kill();scene=null;ui.replaceChildren();ui.className=''}
const party=(n=40)=>{const v=board.viewBox.baseVal;for(let i=0;i<4;i++)spark.burst('confetti',v.x+v.width*(i+.5)/4,v.y+v.height*.35,n/4,1.5)};

/* touches: the game gets them first, then the world */
board.addEventListener('pointerdown',e=>{
  unlock();e.preventDefault();
  if(onTap?.(e))return;
  const it=e.target.closest('[data-item]'),p=spark.point(e.clientX,e.clientY);
  if(it&&world.g.contains(it))world.poke(it.dataset.item);
  else{spark.burst('star',p.x,p.y,3,.4);SFX.pop()}
});
document.addEventListener('gesturestart',e=>e.preventDefault());
document.addEventListener('touchmove',e=>{if(!document.body.classList.contains('parents'))e.preventDefault()},{passive:false});
const near=(item,e,pad=34)=>{const b=item.g.getBoundingClientRect();return e.clientX>b.left-pad&&e.clientX<b.right+pad&&e.clientY>b.top-pad&&e.clientY<b.bottom+pad};
const middle=(s,item)=>{const b=(item.e?.body||item.g).getBoundingClientRect();return s.point(b.left+b.width/2,b.top+b.height/2)};

/* ---------- home: a place to play, with the friends she has found ---------- */
const SPOTS=[[-262,62],[262,62],[-206,70],[206,70],[-150,64],[150,64],[-232,96],[232,96],[-176,100]];
state.friends=state.friends||[];
function home(){
  token++;clearPlay();document.body.classList.remove('parents');show();
  newWorld(Math.floor(new Date().getHours()/6)===3?2:state.friends.length%THEMES.length);
  const s=scene=new Scene(board);
  s.add('pappa',new Person('pappa',-202,10,.8));const m=s.add('mum',new Person('mamma',-72,16,.8));s.add('chetta',new Person('chetta',66,14,.78));const e=s.add('elly',new Person('girl',190,24,.74));
  state.friends.forEach((k,i)=>s.add('f_'+k,new Actor(k,SPOTS[i][0],SPOTS[i][1],.27)));
  (async()=>{await s.wait(400);for(;;){for(let i=0;i<3;i++){await e.pose({rx:112,ry:-262},240,'io');await e.pose({rx:78,ry:-280},240,'io')}await e.rest();await s.wait(6000)}})();
  let busy=false;
  onTap=ev=>{
    const t=ev.target.closest('[data-item]');if(!t||!s.g.contains(t))return false;
    const a=s.n[t.dataset.item];startMusic();if(a===m||a===s.n.pappa||a===s.n.chetta){if(!a.b){a.b=1;SFX[a===m?'chime':a===s.n.pappa?'trumpet':'boing']();s.burst(a===m?'heart':'star',a.x,-250,12);if(a===m)play('name',m);(a===s.n.chetta?s.to(a,{r:360},700,'io').then(()=>{a.r=0;return a.cheer(1)}):a.cheer(2)).then(()=>a.b=0)}return true}
    if(a!==e){SFX.note();s.burst('heart',a.x,a.y-120,4,.6);if(!a.b){a.b=1;a.dance=1;s.wait(1400).then(()=>{a.dance=0;a.b=0})}return true}
    if(!busy){busy=true;tickle(s,e).then(()=>busy=false)}return true};
  let timer;const stop=()=>clearTimeout(timer);
  const learned=recent();
  ui.append(el('button',{class:'corner',onpointerdown:()=>{timer=setTimeout(parentArea,2000)},onpointerup:stop,onpointerleave:stop,onpointercancel:stop},'Parents (hold)'),
    el('div',{class:'dock'},tagged('Play',icon('play',{class:'round go','aria-label':'Play',onclick:()=>session()})),
      tagged('All phrases',icon('grid',{class:'round allbtn','aria-label':'All phrases',onclick:()=>menu()})),
      learned.length>2?tagged('Look and find',icon('look',{class:'round rev','aria-label':'Revision game',onclick:()=>session({find:shuffle(learned).slice(0,6)})})):null));
}
const tagged=(name,b)=>el('div',{class:'tagged'},b,el('span',{},name));
/* the pairs a parent has left on, easiest first; and those she has met, for the revision game */
const active=()=>{const a=ORDER.filter(i=>state.pairs.includes(i));return a.length?a:[0]};
const recent=()=>{const a=active();return(state.all?a:a.slice(0,state.at)).flatMap(i=>PAIRS[i]).map(p=>p.id)};

/* ---------- the picture menu: topics, then every phrase in a topic ---------- */
function tile(id,label,c,go){
  const v=document.createElementNS(NS,'svg');v.setAttribute('viewBox','-260 -430 520 520');
  v.innerHTML=`<rect x="-260" y="-430" width="520" height="520" fill="${c}"/><path d="M-260,-20 Q0,-56 260,-20 V100 H-260Z" fill="#fff" opacity=".45"/>`;
  const s=new Scene(v,true);stageScene(s,id);
  /* closer to the child, unless Mamma is part of the picture */
  if(['come','give','take','yes','no','water','here','hand','letgo','inside'].includes(id))frame(s,530);else{s.n.mum.g.remove();v.setAttribute('viewBox','-240 -396 480 480')}
  if(id==='come')s.n.mum.lx=-120,s.n.mum.ly=-190,s.n.mum.rx=130,s.n.mum.ry=-190;
  if(id==='happy')Object.assign(s.n.elly,up,{open:1,eye:0});
  s.tick(0);scenes.delete(s);
  const b=el('button',{class:'tile','aria-label':label,onclick:go},v,el('span',{},label));return b}
function menu(topic){
  const me=++token;clearPlay();document.body.classList.remove('parents');show();if(!world)newWorld(0);ui.classList.add('veil');
  const wide=innerWidth>innerHeight,on=id=>active().some(i=>PAIRS[i].some(p=>p.id===id));
  const ids=topic&&topic.ids.filter(on);
  const tiles=topic?ids.map(id=>tile(id,TEXT[id],topic.c,()=>{if(me===token)session({one:id,topic})}))
    :TOPICS.filter(t=>t.ids.some(on)).map(t=>tile(on(t.pic)?t.pic:t.ids.find(on),t.name,t.c,()=>{SFX.pop();menu(t)}));
  const n=tiles.length,cols=wide?(n<=4?Math.min(n,4):n<=6?3:n<=8?4:5):(n<=6?2:n<=8?2:3),rows=Math.ceil(n/cols);
  const grid=el('div',{class:'tiles',style:`--c:${cols};--r:${rows}`},tiles);
  ui.append(icon('back',{class:'corner back','aria-label':'Back',onclick:()=>{unlock();SFX.pop();topic?menu():home()}}),
    el('div',{class:'title'},topic?topic.name:'All phrases'),grid,
    topic&&ids.length>3?icon('look',{class:'corner findall','aria-label':'Look and find',onclick:()=>session({find:shuffle(ids).slice(0,6),topic})}):'');
}
const startMusic=()=>{if(state.music)music.start()};
/* tickle her: something different each time */
let lastTickle=-1;
async function tickle(s,e){
  let k;do k=Math.floor(Math.random()*5);while(k===lastTickle);lastTickle=k;
  if(k===0){SFX.giggle();e.pose({eye:0,open:1},120);for(let i=0;i<6;i++)await e.pose({r:i%2?6:-6},90,'io');await e.rest()}
  if(k===1){const y=e.y;await e.pose({rx:34,ry:-186,lx:-40,ly:-120},260);for(let i=0;i<6;i++){SFX.pop();s.burst('bubble',e.x+30,y-150,5);await s.wait(150)}e.pose({eye:0,open:1},200);await s.wait(500);await e.rest()}
  if(k===2){SFX.boing();await e.cheer(2)}
  if(k===3){const y0=e.y;SFX.whoosh();s.to(e,{y:e.y-120},380,'out').then(()=>s.to(e,{y:y0},380,'in'));await s.to(e,{r:360},760,'io');e.r=0;SFX.thump();s.burst('star',e.x,10,14);await e.pose({sq:.8},80);await e.pose({sq:1},400,'bounce')}
  if(k===4){e.pose({lx:-30,ly:-228,rx:30,ry:-228,eye:0},260);await s.wait(1000);SFX.boing();s.burst('heart',e.x,-190,14);await e.pose({lx:-130,ly:-250,rx:130,ry:-250,eye:1,open:1},220);await s.wait(700);await e.rest()}
}

/* ---------- one phrase, waiting for her finger ---------- */
function interact(s,act,again){
  const t=act.touch,names=(t.tap||t.drag||t.tool).split(',');
  return new Promise(done=>{
    let idle=0,over=false,pid=null,drag=null,fails=0,rub=0,lastP=null;
    const hint=s.add('hint',thing('handhint',0,0,1.15));hint.o=0;hint.g.style.pointerEvents='none';
    const goal=()=>t.rub?{x:t.at[0],y:t.at[1]}:middle(s,s.n[t.to||names[0]]);
    const each=s.each;
    s.each=dt=>{each?.(dt);if(over)return;idle+=dt;
      if(!drag&&!t.rub&&!each){for(const n of names){const i=s.n[n];if(i.sq===undefined){i.sx=i.sy=1+Math.max(0,Math.sin(now*4))*.07}}}
      if(idle>1.6&&!drag){const k=(idle-1.6)%1.8/1.8,a=middle(s,s.n[names[0]]),b=goal();hint.o=Math.min(1,k*6,(1-k)*6);
        if(t.tap){hint.x=a.x;hint.y=a.y+Math.abs(Math.sin(k*9))*22}
        else if(t.rub){hint.x=b.x+Math.sin(k*18)*42;hint.y=b.y}
        else{const q=EASE.io(Math.min(1,k*1.25));hint.x=a.x+(b.x-a.x)*q;hint.y=a.y+(b.y-a.y)*q}}
      else hint.o=0;
      if(idle>8){idle=1.6;again()}};
    const finish=()=>{if(over)return;over=true;hint.o=0;s.each=each;removeEventListener('pointermove',move);removeEventListener('pointerup',drop);removeEventListener('pointercancel',drop);
      onTap=()=>true;for(const n of names){const i=s.n[n];if(i.sq===undefined)i.sx=i.sy=1}SFX.pop();done()};
    const move=e=>{
      if(over||e.pointerId!==pid)return;
      const p=s.point(e.clientX,e.clientY);
      if(drag){idle=0;drag.i.x=p.x+drag.dx;drag.i.y=p.y+drag.dy;const g=goal(),m=middle(s,drag.i);if(Math.hypot(g.x-m.x,g.y-m.y)<78)finish()}
      if(t.rub&&lastP){idle=0;const i=s.n[t.tool];i.x=p.x;i.y=p.y;const d=Math.hypot(p.x-lastP.x,p.y-lastP.y);
        if(Math.hypot(p.x-t.at[0],p.y-t.at[1])<140){const b=Math.floor(rub/45);rub+=d;if(Math.floor(rub/45)>b){s.burst(t.fx,p.x,p.y,3,.6);SFX[b%2?'pop':'splash']()}if(rub>560)finish()}lastP=p}};
    const drop=e=>{if(e.pointerId!==pid)return;pid=null;lastP=null;if(!drag||over)return;const d=drag;drag=null;const g=goal(),m=middle(s,d.i);
      if(Math.hypot(g.x-m.x,g.y-m.y)<130||++fails>1)return finish();SFX.uhoh();s.to(d.i,{x:d.x0,y:d.y0},420,'back')};
    addEventListener('pointermove',move);addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
    onTap=e=>{
      const p=s.point(e.clientX,e.clientY);
      if(pid!==null&&(drag||lastP))return true;
      if(t.rub){if(Math.hypot(p.x-t.at[0],p.y-t.at[1])<150||near(s.n[t.tool],e)){pid=e.pointerId;lastP=p;rub+=70;s.burst(t.fx,p.x,p.y,4,.6);SFX.pop();if(rub>560)finish();return true}return false}
      const n=names.find(n=>near(s.n[n],e));if(!n)return false;
      if(t.tap){finish();return true}
      const i=s.n[n];SFX.pop();pid=e.pointerId;i.held=null;s.tw=s.tw.filter(w=>w.o!==i);drag={i,dx:i.x-p.x,dy:i.y-p.y,x0:i.x,y0:i.y};return true};
  });
}

/* ---------- bubbles to pop, one of them hides an animal ---------- */
function bubbles(live){
  return new Promise(done=>{
    const s=new Scene(board),v=board.viewBox.baseVal,N=7,secret=Math.floor(Math.random()*N);let left=N,t=0;
    const end=()=>{if(s.dead)return;onTap=null;s.kill();done()};
    const all=Array.from({length:N},(_,i)=>{
      const x=v.x+v.width*(i+.7)/(N+.4),b=s.add('b'+i,new Thing(`<circle r="46" fill="${COLORS[i]}" fill-opacity=".35" stroke="${COLORS[i]}" stroke-width="4"/><ellipse cx="-16" cy="-20" rx="12" ry="8" fill="#fff" opacity=".85" transform="rotate(-35 -16 -20)"/>${i===secret?'':`<path d="${i%2?STAR:HEART}" fill="${COLORS[i]}" transform="scale(1.3)"/>`}`,x,200+rnd(0,160),rnd(.9,1.25)));
      b.v=rnd(95,150);b.x0=x;if(i===secret)b.pal=s.add('hid',new Actor(pick(Object.keys(SKINS).slice(1)),x,0,.2));if(b.pal)b.pal.e.sh.style.display='none';return b});
    s.each=dt=>{t+=dt;for(const b of all){if(b.gone)continue;b.y-=b.v*dt;b.x=b.x0+Math.sin(now*1.6+b.x0)*16;if(b.pal){b.pal.x=b.x;b.pal.y=b.y+33}if(b.y<v.y-70){b.gone=1;left--}}
      if(left<=0||t>9||!live())end()};
    onTap=e=>{const b=all.find(b=>!b.gone&&near(b,e,14));if(!b)return false;
      b.gone=1;SFX.pop();SFX.note(all.indexOf(b));s.burst('confetti',b.x,b.y,10);b.o=0;b.g.style.display='none';
      if(b.pal){const p=b.pal;SFX.giggle();p.pose({lx:-110,ly:-280,rx:110,ry:-280,open:1},150);s.to(p,{s:.5},300,'back');s.arc(p,p.x,30,90,800).then(async()=>{await p.cheer(1);left--})}else left--;
      return true};
  });
}

/* ---------- a session ---------- */
async function session({one,find,topic}={}){
  const revision=!!find,leave=()=>topic?menu(topic):home();
  unlock();
  const me=++token,live=()=>me===token,start=Date.now();
  // the next two new pairs, plus one she has met before
  const all=active();if(state.at>=all.length)state.at=0;
  const fresh2=all.slice(state.at,state.at+2),met=state.all?all.filter(i=>!fresh2.includes(i)):all.slice(0,state.at);
  let items=(met.length?[pick(met)]:[]).concat(fresh2).flatMap(i=>PAIRS[i]);
  if(revision)items=PHRASES.filter(p=>find.includes(p.id));
  if(one)items=PHRASES.filter(p=>p.id===one);
  clearPlay();newWorld(Math.floor(Math.random()*THEMES.length));

  /* keep it short: she hears them all, finds up to four and acts out up to three */
  const finds=revision?shuffle(items):shuffle(items).slice(0,4),does=shuffle(items).slice(0,3);
  const steps=one?0:(revision?0:items.length)+finds.length+does.length,dots=el('div',{class:'dots'});let doneSteps=0;
  for(let i=0;i<steps;i++){const d=el('i');d.innerHTML=ICON.star;dots.append(d)}
  const step=()=>{dots.children[doneSteps++]?.classList.add('on')};
  let qt;const off=()=>{clearTimeout(qt);quit.classList.remove('hold')},quit=el('button',{class:'corner x','aria-label':'Hold to close',onpointerdown:()=>{quit.classList.add('hold');qt=setTimeout(leave,1000)},onpointerup:off,onpointerleave:off,onpointercancel:off},'✕');
  const says=p=>{const c=el('button',{class:'caption','aria-label':'Hear again',onclick:()=>speak(p)});c.innerHTML=ICON.ear;c.append(el('span',{},p.text));return c};
  let cap=null;const speak=async (p,who)=>{cap?.classList.remove('talk');void cap?.offsetWidth;cap?.classList.add('talk');await play(p.id,who)};
  const layout=(...k)=>{ui.className='';ui.replaceChildren(quit,dots,...k.filter(Boolean))};
  const fresh=()=>{onTap=null;scene?.kill();return scene=new Scene(board)};

  const reply=(id,q)=>{if(!id)return;const baby=TALK_BABY.has(id),c=says({id,text:TEXT[id]});c.classList.add(baby?'baby':'mum');cap?.replaceWith(c);cap=c;c.classList.add('talk');return play(id,q?.n[baby?'elly':'mum'])};
  const W=()=>board.viewBox.baseVal.width;

  /* the family introduces itself; the long way once each time the app is opened */
  startMusic();layout();
  let s=fresh();
  if(!one&&!topic){
  const pa=s.add('pappa',new Person('pappa',-620,6,.8)),ch=s.add('chetta',new Person('chetta',620,8,.78)),m=s.add('mum',new Person('mamma',-520,22,.86)),e=s.add('elly',new Person('girl',-640,38,.78));
  const line=async(id,q=s)=>{if(!live())return;const c=says({id,text:TEXT[id]});c.classList.add(TALK_BABY.has(id)?'baby':'mum');layout(c,skip);c.classList.add('talk');await play(id,q.n[TALK_BABY.has(id)?'elly':'mum'])};
  let skipped=false;const skip=icon('play',{class:'skip','aria-label':'Skip',onclick:()=>{skipped=true;hush?.();skipNow()}});
  let skipNow;const skipping=new Promise(r=>skipNow=r);
  await Promise.race([skipping,(async()=>{
    const go=()=>live()&&!skipped;
    m.walkTo(-62,1500);await e.walkTo(82,1900);if(!go())return;
    m.pose({rx:112,ry:-262,open:1},250);e.pose({rx:112,ry:-262,open:1},250);
    if(toldStory){pa.walkTo(-208,1100);ch.walkTo(212,1100);await line('back');return}
    await line('ihello2');if(!go())return;await m.rest();
    m.pose({rx:120,ry:-120},300);await line('ibaby2');if(!go())return;
    e.hop(70);await line('hibaby');if(!go())return;e.rest();
    m.pose({rx:74,ry:-92,lx:-120,ly:-130},300);SFX.whoosh();await pa.walkTo(-208,1000);if(!go())return;pa.pose({rx:112,ry:-262,open:1},250);await line('ipappa');if(!go())return;pa.rest();
    m.rest();SFX.whoosh();await ch.walkTo(212,1000);if(!go())return;ch.pose({lx:-90,ly:-270,open:1},250);await line('ichetta');if(!go())return;ch.rest();
    for(const q of [pa,ch,m,e])q.dance=.7;await line('iplay');for(const q of [pa,ch,m,e])q.dance=0;if(!go())return;
    e.hop(40);line('itouch2');
    await interact(s,{touch:{tap:'elly'}},()=>line('itouch2'));if(!go())return;
    SFX.wow();party(60);s.burst('star',e.x,-160,18);await tickle(s,e);if(!go())return;
    m.pose({lx:-95,ly:-235,rx:95,ry:-235},250);await line('imagic');if(!go())return;
    m.rest();await line('iready');if(!go())return;await Promise.all([pa,ch,m,e].map(q=>q.cheer(1)));
  })()]);
  toldStory=true;if(!live())return;
  }

  /* she makes each phrase happen */
  if(!revision)for(const [i,p] of items.entries()){
    s=fresh();const act=ACTS[p.id];stageScene(s,p.id);frame(s,W());cap=says(p);cap.classList.add(BABY_SAYS.has(p.id)?'baby':'mum');layout(cap);
    const who=s.n[BABY_SAYS.has(p.id)?'elly':'mum'],tell=()=>{if(who===s.n.mum)gesture(who,p.id);return speak(p,who)},[first,then]=ANSWERS[p.id];
    s.g.classList.add('enter');SFX.whoosh();
    await sleep(350);if(who===s.n.mum){await play('name',who);if(!live())return}await tell();if(!live())return;
    await interact(s,act,tell);if(!live())return;
    await Promise.all([act.go(s,true),sleep(200).then(()=>live()&&reply(first,s))]);if(!live())return;
    SFX.wow();party(30);visitor(s);await sleep(1100);if(!live())return;
    cap.replaceWith(cap=says(p));cap.classList.add(who===s.n.mum?'mum':'baby');await speak(p,who);if(!live())return;
    await reply(then,s);await sleep(500);if(!live())return;
    log('listen',p.id);step();if(one){leave();return}
    /* remember the place, so the next game goes on with new phrases */
    const k=all.indexOf(PAIRS.findIndex(q=>q[1]===p));if(k>=0&&k===state.at){state.at++;if(state.at>=all.length){state.at=0;state.all=true}save()}
    if(i%2===1){layout();fresh();play('pops');await bubbles(live);if(!live())return}
  }

  /* find it: two living pictures */
  layout();fresh();await play('find');if(!live())return;
  for(const [n,p] of finds.entries()){
    const other=PAIRS.find(q=>q.includes(p)).find(q=>q!==p),wrong=revision&&n%2?pick(items.filter(q=>q!==p)):other;
    s=fresh();cap=says(p);
    const running=[];
    await new Promise(done=>{
      let tries=0,over=false,asked=false;
      const cards=shuffle([p,wrong]).map((c,i)=>{
        const v=document.createElementNS(NS,'svg');v.setAttribute('viewBox','-260 -430 520 520');
        v.innerHTML=`<rect x="-260" y="-430" width="520" height="520" fill="${i?'#ffe9a8':'#bfeaff'}"/><path d="M-260,-20 Q0,-56 260,-20 V100 H-260Z" fill="${i?'#ffc56b':'#8bd98f'}"/>`;
        const box={};running.push(box);
        (async()=>{while(live()&&!box.stop){box.s?.kill();const q=box.s=new Scene(v,true);stageScene(q,c.id);frame(q,530);await q.wait(700+i*250);await ACTS[c.id].go(q);await q.wait(700)}})();
        const b=el('button',{class:'card '+['pop','drop','swing'][n%3],'aria-label':c.text,onclick:async()=>{
          if(over)return;
          if(!asked){SFX.pop();return}
          if(c===p){over=true;b.classList.add('yes');SFX.wow();party(70);log('find',p.id,{first:tries===0});step();await sleep(900);await play('well');await speak(p);done()}
          else{tries++;SFX.uhoh();b.classList.remove('no');void b.offsetWidth;b.classList.add('no');await sleep(650);await play('again');if(!over&&live())await speak(p)}}});
        b.append(v);return b});
      layout(cap,el('div',{class:'cards'},cards));ui.classList.add('veil');
      (async()=>{await play('which');if(!live())return;asked=true;await speak(p)})();
    });
    for(const r of running){r.stop=true;r.s?.kill()}
    await sleep(350);if(!live())return;
  }

  /* now you: she does it, a parent notes it */
  for(const p of does){
    cap=says(p);let ok;const result=new Promise(r=>ok=r);let stop=false;
    /* with the log on a parent notes it, by holding, so stray taps do nothing; else one big star */
    const held=v=>{let h;const off=()=>clearTimeout(h);return{onpointerdown:()=>{off();h=setTimeout(()=>ok(v),600)},onpointerup:off,onpointerleave:off,onpointercancel:off}};
    layout(cap,state.record?el('div',{class:'parentbar asleep'},el('span',{},'Parent, hold one:'),
      icon('star',{class:'did',...held('did')},'Did it'),icon('star',{class:'said',...held('said')},'Said it'),el('button',{class:'later',...held('later')},'Not yet'))
      :icon('star',{class:'round didit asleep','aria-label':'I did it',onclick:()=>ok('did')}));
    (async()=>{while(live()&&!stop){const q=scene=(onTap=null,scene?.kill(),new Scene(board));stageScene(q,p.id);frame(q,W());await q.wait(500);await ACTS[p.id].go(q,true);await q.wait(1600)}})();
    await play('you');if(!live())return;await speak(p);if(!live())return;await sleep(1500);ui.querySelector('.asleep')?.classList.remove('asleep');
    const r=await result;stop=true;if(!live())return;
    log('do',p.id,{result:r});step();
    if(r==='later'){SFX.uhoh();await sleep(800)}
    else{SFX.wow();party(70);await sleep(900);await play('well');if(!live())return;await sleep(300)}
  }
  log('session',null,{minutes:Math.max(1,Math.round((Date.now()-start)/6e4))});

  /* the surprise egg: a new friend each time */
  layout();s=fresh();
  const fresher=Object.keys(SKINS).slice(1).filter(k=>!state.friends.includes(k)),who=pick(fresher.length?fresher:state.friends);
  s.g.setAttribute('transform','translate(12,4) scale(.87)');const bm=s.add('mum',new Person('mamma',-196,14,.84)),b=s.add('elly',new Person('girl',-66,40,.72));const egg=s.add('egg',thing('egg',130,-420,1));SFX.whoosh();
  await s.to(egg,{y:40},800,'bounce');SFX.thump();b.pose({rx:130,ry:-170,open:1},250);play('egg',bm);
  await new Promise(done=>{let k=0;const crack=egg.q('.crack'),lines=['M-20,-170 l14,20 l-12,16 l20,16','M30,-150 l-14,24 l18,12 l-16,24','M-50,-110 l26,8 l6,22 l28,-6 l14,20'];
    const hint=s.add('hint',thing('handhint',130,-60,1.15));s.each=()=>{hint.y=-60+Math.abs(Math.sin(now*4))*20;if(!k)egg.r=Math.sin(now*9)*Math.max(0,Math.sin(now*1.5))*7};
    onTap=ev=>{if(!near(egg,ev))return false;if(k>2)return true;crack.insertAdjacentHTML('beforeend',`<path d="${lines[k]}"/>`);k++;SFX.crunch();hint.o=0;s.burst('star',130,-60,6);s.to(egg,{r:k%2?10:-10},80).then(()=>s.to(egg,{r:0},400,'bounce'));if(k===3)setTimeout(done,450);return true}});
  if(!live())return;
  egg.o=0;s.each=null;const pal=s.add('pal',new Actor(who,130,34,.2));SFX.wow();party(80);s.burst('confetti',130,-60,24,1.4);
  if(!state.friends.includes(who)){state.friends.push(who);save()}
  await s.to(pal,{s:.62},600,'back');await Promise.all([pal.cheer(2),b.cheer(2),bm.cheer(2),...['pappa','chetta'].map(async(k,i)=>{const q=s.add(k,new Person(k,i?520:-520,-14,.72));s.layer.prepend(q.g);await q.walkTo(i?236:-268,800);await q.cheer(1)})]);if(!live())return;
  bm.dance=b.dance=pal.dance=1;for(let i=0;i<8;i++){SFX.note([0,2,4,5,4,2,4,0][i]);s.burst('note',rnd(-160,160),-280,2,.6);await s.wait(260)}
  bm.dance=b.dance=pal.dance=0;for(const a of [bm,b,pal])a.pose({rx:112,ry:-262,open:1},250);
  await Promise.all([play('bye',bm),s.wait(2200)]);if(live())leave();
}

/* parents */
function stage(id){
  const ev=state.events.filter(e=>e.id===id);
  if(state.uses[id])return 'Uses on her own';
  if(ev.some(e=>e.result==='said'))return 'Says';
  if(new Set(ev.filter(e=>e.type==='find'&&e.first).map(e=>day(e.t))).size>=2)return 'Understands';
  if(ev.length)return 'Heard';
  return 'Not started';
}
function summary(days){
  const from=new Date();from.setHours(0,0,0,0);from.setDate(from.getDate()-days+1);
  const ev=state.events.filter(e=>e.t>=from.getTime());
  const ses=ev.filter(e=>e.type==='session'), finds=ev.filter(e=>e.type==='find');
  const names=a=>[...new Set(a.map(e=>TEXT[e.id]))].join(', ')||'none yet';
  return [
    `Sessions finished: ${ses.length} (${ses.reduce((n,e)=>n+e.minutes,0)} min)`,
    `Played: ${names(ev.filter(e=>e.id))}`,
    `Found first time: ${finds.filter(e=>e.first).length} of ${finds.length}`,
    `Did: ${names(ev.filter(e=>e.result==='did'||e.result==='said'))}`,
    `Said: ${names(ev.filter(e=>e.result==='said'))}`,
    `To repeat: ${names(ev.filter(e=>e.result==='later'||(e.type==='find'&&!e.first)))}`
  ];
}
const nextHint=()=>{const a=active();return 'Play goes on with: '+[0,1].map(k=>a[state.at+k]).filter(i=>i!==undefined).map(i=>PAIRS[i].map(p=>p.text).join(' / ')).join(', then ')+'.'};
const panel=(title,...kids)=>el('section',{class:'panel'},el('h2',{},title),...kids);

function parentArea(tab='progress'){
  token++;clearPlay();music.stop();document.body.classList.add('parents');
  if(typeof tab!=='string')tab='progress';
  const tabs=el('div',{class:'row'},
    [['progress','Progress'],['phrases','Phrases'],['voice',"Mamma's voice"],['settings','Settings']].map(([k,l])=>el('button',{class:k===tab?'on':'soft',onclick:()=>{stopRec();parentArea(k)}},l)),
    el('button',{onclick:()=>{stopRec();home()}},'Done'));
  if(tab==='progress'&&!state.record)show(tabs,panel('Nothing is being logged',el('div',{},'The log is empty and stays empty while you test. Turn on "Record her progress" in Settings when she starts for real.')));
  if(tab==='progress'&&state.record)show(tabs,
    [['Today',1],['Last 7 days',7],['Last 30 days',30]].map(([t,d])=>panel(t,summary(d).map(s=>el('div',{},s)))),
    panel('Next step',el('div',{},nextHint())),
    panel('Each phrase',PHRASES.filter(p=>state.pairs.some(i=>PAIRS[i].includes(p))).map(p=>el('div',{class:'line'},el('span',{},p.text+': '+stage(p.id)),
      el('button',{class:state.uses[p.id]?'on':'soft',onclick:()=>{state.uses[p.id]=!state.uses[p.id];save();parentArea('progress')}},'Uses on her own')))),
    panel('This month, try in real play',el('div',{},'Tidy up: "Pick it up", "Put it down". Ball game: "Throw the ball", "Catch the ball", "Stop", "Go". Hide and seek: "Come here", "Go there".')));
  if(tab==='phrases')show(tabs,panel('All phrases are on',el('div',{class:'muted'},'Play brings two new pairs each time, easiest first, with one pair she has met before. She can open any phrase herself from All phrases. Turn off a pair you do not want yet.'),el('div',{},nextHint()),el('div',{class:'row'},el('button',{class:'soft',onclick:()=>{state.at=0;state.all=false;save();parentArea('phrases')}},'Start again from the easiest'))),
    LEVELS.map(([name,ids])=>panel(name,ids.map(i=>el('div',{class:'line'},el('span',{},PAIRS[i][0].text+' / '+PAIRS[i][1].text),
      el('button',{class:state.pairs.includes(i)?'on':'soft',onclick:()=>{const at=state.pairs.indexOf(i);if(at<0)state.pairs.push(i);else if(state.pairs.length>1)state.pairs.splice(at,1);state.at=Math.min(state.at,active().length-1);save();parentArea('phrases')}},state.pairs.includes(i)?'✓ On':'Off'))))));
  if(tab==='voice')voiceTab(tabs);
  const toggle=(k,on,off)=>el('button',{class:state[k]?'on':'soft',onclick:()=>{state[k]=!state[k];save();parentArea('settings')}},state[k]?on:off);
  if(tab==='settings')show(tabs,
    panel('Her pet name',el('div',{class:'muted'},'Mamma calls her by this name in the game. It stays on this iPad.'),el('input',{id:'petname',maxlength:20,placeholder:'Type her name here',value:state.name||'',autocomplete:'off','aria-label':'Her pet name',onchange:e=>{state.name=e.target.value.trim();setTexts();save()}})),
    panel('Sound and log',el('div',{class:'line'},el('span',{},'Background music'),toggle('music','On','Off')),
      el('div',{class:'line'},el('span',{},'Record her progress'),toggle('record','On','Off')),
      el('div',{class:'line'},el('span',{},'Empty the log'),el('button',{class:'soft',onclick:e=>{const b=e.currentTarget;if(b.dataset.sure){state.events=[];state.uses={};save();b.textContent='Emptied'}else{b.dataset.sure=1;b.textContent='Tap again to empty'}}},'Empty'))),
    panel('Keep a copy',
    el('div',{class:'muted'},'The backup holds her progress and the recordings. Keep it private.'),
    el('div',{class:'row'},el('button',{onclick:backup},'Save backup'),
      el('label',{},'Restore: ',el('input',{type:'file',accept:'.json,application/json',onchange:restore})))));
}

/* recorder */
let recorder=null;
function stopRec(){if(recorder&&recorder.state!=='inactive')recorder.stop()}
async function voiceTab(tabs){
  const me=token;
  const have=new Set(await db('readonly',s=>s.getAllKeys()));
  if(me!==token)return;
  const row=([id,text,by])=>el('div',{class:'line'},el('span',{},el('strong',{},text),by?el('span',{class:'by'},by):null),el('span',{class:'row'},
      el('button',{class:have.has(id)?'soft':'',onclick:e=>record(id,e.currentTarget)},have.has(id)?'Record again':'● Record'),
      have.has(id)?el('button',{class:'soft',onclick:()=>play(id)},'▶'):null,
      have.has(id)?el('button',{class:'soft','aria-label':'Delete',onclick:async()=>{await delAudio(id);parentArea('voice')}},'🗑'):null));
  const y=scrollY;
  show(tabs,panel(`Read each line aloud (${have.size} of ${LINES.length} recorded)`,
    el('div',{class:'muted'},'Quiet room. Tap Record, read the line warmly, tap Stop. Start with the introduction, then one level at a time; there is no need to do all at once. You are the voice of Mamma. Lines not recorded use the iPad voice.'),
    ),Object.entries(TALK).map(([name,ls])=>panel(name,ls.map(([id])=>row([id,TEXT[id]])))),
    LEVELS.map(([name,ids])=>panel(name,ids.flatMap(i=>PAIRS[i]).map(p=>row([p.id,p.text,BABY_SAYS.has(p.id)?'girl says':'Mamma says'])))));
  scrollTo(0,y);
}
async function record(id,btn){
  if(recorder&&recorder.state!=='inactive'){recorder.stop();return}
  let stream;
  if(navigator.audioSession)navigator.audioSession.type='play-and-record';
  try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}
  catch{alert('Please allow the microphone, then try again.');return}
  const chunks=[], r=recorder=new MediaRecorder(stream);
  r.ondataavailable=e=>chunks.push(e.data);
  r.onstop=async()=>{stream.getTracks().forEach(t=>t.stop());if(navigator.audioSession)navigator.audioSession.type='playback';const blob=new Blob(chunks,{type:r.mimeType});
    if(blob.size)await putAudio(id,{type:blob.type,data:await blob.arrayBuffer()});
    if(btn.isConnected)parentArea('voice')};
  r.start(); btn.textContent='■ Stop'; btn.className='rec';
}

/* backup */
const toB64=buf=>{let s='';for(const b of new Uint8Array(buf))s+=String.fromCharCode(b);return btoa(s)};
const fromB64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
async function backup(){
  const audio={};
  for(const k of await db('readonly',s=>s.getAllKeys())){const a=await getAudio(k);audio[k]={type:a.type,data:toB64(a.data)}}
  const url=URL.createObjectURL(new Blob([JSON.stringify({state,audio})],{type:'application/json'}));
  el('a',{href:url,download:`english-backup-${day()}.json`}).click();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
async function restore(e){
  try{
    const d=JSON.parse(await e.target.files[0].text());
    if(!Array.isArray(d.state.events)||!Array.isArray(d.state.pairs))throw 0;
    for(const[k,a]of Object.entries(d.audio))await putAudio(k,{type:a.type,data:fromB64(a.data)});
    state.v=0;Object.assign(state,d.state);upgrade();setTexts();save();alert('Restored.');parentArea('progress');
  }catch{alert('That file is not a backup from this app.')}
}

if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(console.warn);
home();
