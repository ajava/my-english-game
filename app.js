'use strict';
const PAIRS=[
 [{id:"come",text:"Come here",pic:"👧⬅️"},{id:"go",text:"Go there",pic:"👧➡️"}],
 [{id:"sit",text:"Sit down",pic:"🪑⬇️"},{id:"stand",text:"Stand up",pic:"🧍⬆️"}],
 [{id:"stop",text:"Stop",pic:"✋🛑"},{id:"walk",text:"Go",pic:"🏃🟢"}],
 [{id:"give",text:"Give me",pic:"🤲🎁"},{id:"take",text:"Take it",pic:"🎁👉"}],
 [{id:"open",text:"Open it",pic:"📖"},{id:"close",text:"Close it",pic:"📕"}],
 [{id:"pick",text:"Pick it up",pic:"🧸⬆️"},{id:"put",text:"Put it down",pic:"🧸⬇️"}],
 [{id:"throw",text:"Throw the ball",pic:"🤾"},{id:"catch",text:"Catch the ball",pic:"🤲⚽"}],
 [{id:"eat",text:"Eat your food",pic:"🍚🥄"},{id:"drink",text:"Drink your water",pic:"🥛💧"}],
 [{id:"wash",text:"Wash your hands",pic:"🧼👐"},{id:"wipe",text:"Wipe your hands",pic:"🧻👐"}],
 [{id:"shoeon",text:"Wear your shoes",pic:"👟🦶"},{id:"shoeoff",text:"Remove your shoes",pic:"👟📤"}],
 [{id:"more",text:"I want more",pic:"🍪➕"},{id:"done",text:"I am done",pic:"🍽️✅"}],
 [{id:"help",text:"Help me",pic:"🙋"},{id:"can",text:"I can do it",pic:"💪"}],
 [{id:"happy",text:"I am happy",pic:"😄"},{id:"sad",text:"I am sad",pic:"😢"}],
 [{id:"yes",text:"Yes, please",pic:"👍😊"},{id:"no",text:"No, thank you",pic:"🙅"}],
 [{id:"brush",text:"Let's brush your teeth",pic:"🪥🦷"},{id:"face",text:"Let's wash your face",pic:"💦🙂"}],
 [{id:"toys",text:"Put your toys in the box",pic:"🧸📥"},{id:"book",text:"Take your book out",pic:"📚📤"}],
 [{id:"water",text:"Can I have some water?",pic:"🙏🥛"},{id:"here",text:"Here you are",pic:"🤝🥛"}],
 [{id:"hand",text:"Hold my hand",pic:"🤝"},{id:"outside",text:"Let's go outside",pic:"🚪🌳"}]
];
const LEVELS=[["Level 1: short action phrases",[0, 1, 2, 3, 4]],["Level 2: everyday actions with things",[5, 6, 7, 8, 9]],["Level 3: saying what she wants and feels",[10, 11, 12, 13]],["Level 4: longer sentences",[14, 15, 16, 17]]];
const PHRASES=PAIRS.flat();
const EXTRA=[['hello','Hello!'],['which','Which one is...'],['you','Now you!'],['well','Well done!'],['again',"Let's listen again."],['bye','Bye bye!']];
const LINES=EXTRA.concat(PHRASES.map(p=>[p.id,p.text]));
const TEXT=Object.fromEntries(LINES);

/* storage */
const load=()=>{try{return JSON.parse(localStorage.getItem('ema'))||null}catch{return null}};
const state=load()||{pairs:[0],events:[],uses:{}};
const save=()=>localStorage.setItem('ema',JSON.stringify(state));
const dbp=new Promise((ok,no)=>{const r=indexedDB.open('ema',1);r.onupgradeneeded=()=>r.result.createObjectStore('audio');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function db(mode,fn){const d=await dbp;return new Promise((ok,no)=>{const t=d.transaction('audio',mode),q=fn(t.objectStore('audio'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>no(t.error)})}
const getAudio=id=>db('readonly',s=>s.get(id));
const putAudio=(id,v)=>db('readwrite',s=>s.put(v,id));
const delAudio=id=>db('readwrite',s=>s.delete(id));
navigator.storage?.persist?.();

/* sound: recorded voice, else the iPad's own voice */
let ctx;
function unlock(){ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();ctx.resume()}
async function play(id){
  unlock();
  try{
    const rec=await getAudio(id);
    if(rec){const buf=await ctx.decodeAudioData(rec.data.slice(0));
      return await new Promise(ok=>{const s=ctx.createBufferSource();s.buffer=buf;s.connect(ctx.destination);s.onended=ok;s.start();setTimeout(ok,buf.duration*1000+500)})}
  }catch(e){console.warn(e)}
  if(!window.speechSynthesis)return;
  await new Promise(ok=>{const u=new SpeechSynthesisUtterance(TEXT[id]);u.lang='en-IN';u.rate=.8;u.onend=u.onerror=ok;speechSynthesis.speak(u);setTimeout(ok,3000)});
}

/* ui helpers */
const screen=document.getElementById('screen');
let token=0;
function el(tag,attrs={},...kids){const e=document.createElement(tag);for(const[k,v]of Object.entries(attrs)){if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else e.setAttribute(k,v)}e.append(...kids.flat().filter(x=>x!=null));return e}
function show(...kids){screen.replaceChildren(...kids.flat().filter(Boolean))}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const tap=(label,cls='')=>new Promise(ok=>screen.append(el('button',{class:cls,onclick:ok},label)));
const shuffle=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const day=(t=Date.now())=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const log=(type,id,extra={})=>{state.events.push({t:Date.now(),type,id,...extra});save()};

function home(){
  token++;
  let timer;
  const stop=()=>clearTimeout(timer);
  const parents=el('button',{class:'soft hold',onpointerdown:()=>{timer=setTimeout(parentArea,2000)},onpointerup:stop,onpointerleave:stop,onpointercancel:stop},'Parents (hold)');
  const learned=[...new Set(state.events.filter(e=>e.type==='listen'&&Date.now()-e.t<7*864e5).map(e=>e.id))];
  show(parents,el('div',{class:'hero bounce'},'🐘'),
    el('button',{class:'big',onclick:()=>session(false)},'▶ Play'),
    learned.length>2?el('button',{class:'soft',onclick:()=>session(true)},'🔁 Revision game'):null);
}

/* a session: hello, listen, find, do, bye */
async function session(revision){
  unlock();
  const me=++token, live=()=>me===token, start=Date.now();
  const active=state.pairs.length?state.pairs:[0];
  // newest two chosen pairs, plus one older pair to revise
  let pairs=active.slice(-2);
  const older=active.slice(0,-2);
  if(older.length)pairs=pairs.concat(older[Math.floor(Math.random()*older.length)]);
  let items=pairs.flatMap(i=>PAIRS[i]);
  if(revision){
    const seen=new Set(state.events.filter(e=>e.type==='listen'&&Date.now()-e.t<7*864e5).map(e=>e.id));
    items=shuffle(PHRASES.filter(p=>seen.has(p.id))).slice(0,6);
  }
  const quit=el('button',{class:'soft hold',onclick:home},'✕');
  const picture=(p,extra='')=>[quit,el('div',{class:'hero '+extra},p.pic),el('p',{class:'phrase'},p.text)];

  show(quit,el('div',{class:'hero bounce'},'🐘'));
  await play('hello'); if(!live())return;

  if(!revision)for(const p of items){
    show(picture(p,'bounce'));
    await play(p.id); await sleep(700); await play(p.id); if(!live())return;
    log('listen',p.id);
    await tap('Next ➜','big'); if(!live())return;
  }

  for(const p of shuffle(items)){
    const other=shuffle(items.filter(x=>x!==p))[0];
    const tries={n:0};
    await new Promise(done=>{
      const cards=shuffle([p,other]).map(c=>el('button',{class:'card','aria-label':c.text,onclick:async ev=>{
        if(tries.done)return;
        const b=ev.currentTarget;
        if(c===p){tries.done=true;b.classList.add('yes','bounce');log('find',p.id,{first:tries.n===0});await play('well');done()}
        else{tries.n++;b.classList.add('dim');await play('again');await play(p.id)}
      }},c.pic));
      show(quit,el('button',{class:'soft',onclick:()=>play(p.id)},'🔊 Hear again'),el('div',{class:'row'},cards));
      (async()=>{await play('which');if(live())await play(p.id)})();
    });
    await sleep(500); if(!live())return;
  }

  for(const p of items){
    show(picture(p,'bounce'));
    await play('you'); await play(p.id); if(!live())return;
    const result=await new Promise(ok=>screen.append(el('p',{class:'muted'},'Parent: what did she do?'),
      el('div',{class:'row'},
        el('button',{onclick:()=>ok('did')},'⭐ Did it'),
        el('button',{onclick:()=>ok('said')},'🌟 Said it'),
        el('button',{class:'soft',onclick:()=>ok('later')},'Not yet'))));
    if(!live())return;
    log('do',p.id,{result});
    if(result!=='later')await play('well');
  }

  log('session',null,{minutes:Math.max(1,Math.round((Date.now()-start)/6e4))});
  show(el('div',{class:'hero bounce'},'🐘👋'),el('p',{class:'phrase'},'Bye bye!'));
  await play('bye'); await sleep(2500); if(live())home();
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
/* suggest the next pair once the newest one is understood */
function nextHint(){
  const next=PAIRS.findIndex((_,i)=>!state.pairs.includes(i));
  if(next<0)return 'All pairs added.';
  const latest=PAIRS[state.pairs[state.pairs.length-1]];
  const ready=latest.every(p=>!['Not started','Heard'].includes(stage(p.id)));
  const name=PAIRS[next].map(p=>p.text).join(' / ');
  return ready?'She is ready. Next to add: '+name:'Next after the current pair: '+name+'. Wait until she understands the current one.';
}
const panel=(title,...kids)=>el('section',{class:'panel'},el('h2',{},title),...kids);

function parentArea(tab='progress'){
  token++;
  if(typeof tab!=='string')tab='progress';
  const tabs=el('div',{class:'row'},
    [['progress','Progress'],['phrases','Phrases'],['voice',"Mum's voice"],['backup','Backup']].map(([k,l])=>el('button',{class:k===tab?'on':'soft',onclick:()=>{stopRec();parentArea(k)}},l)),
    el('button',{onclick:()=>{stopRec();home()}},'Done'));
  if(tab==='progress')show(tabs,
    [['Today',1],['Last 7 days',7],['Last 30 days',30]].map(([t,d])=>panel(t,summary(d).map(s=>el('div',{},s)))),
    panel('Next step',el('div',{},nextHint())),
    panel('Each phrase',PHRASES.filter(p=>state.pairs.some(i=>PAIRS[i].includes(p))).map(p=>el('div',{class:'line'},el('span',{},p.text+': '+stage(p.id)),
      el('button',{class:state.uses[p.id]?'on':'soft',onclick:()=>{state.uses[p.id]=!state.uses[p.id];save();parentArea('progress')}},'Uses on her own')))),
    panel('This month, try in real play',el('div',{},'Tidy up: "Pick it up", "Put it down". Ball game: "Throw the ball", "Catch the ball", "Stop", "Go". Hide and seek: "Come here", "Go there".')));
  if(tab==='phrases')show(tabs,panel('Easiest first',el('div',{class:'muted'},'Add one new pair every few days, in order. The two added last are played each time, with one older pair.'),el('div',{},nextHint())),
    LEVELS.map(([name,ids])=>panel(name,ids.map(i=>el('div',{class:'line'},el('span',{},PAIRS[i][0].text+' / '+PAIRS[i][1].text),
      el('button',{class:state.pairs.includes(i)?'on':'soft',onclick:()=>{const at=state.pairs.indexOf(i);if(at<0)state.pairs.push(i);else if(state.pairs.length>1)state.pairs.splice(at,1);save();parentArea('phrases')}},state.pairs.includes(i)?'✓ Learning':'Add'))))));
  if(tab==='voice')voiceTab(tabs);
  if(tab==='backup')show(tabs,panel('Keep a copy',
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
  const row=([id,text])=>el('div',{class:'line'},el('strong',{},text),el('span',{class:'row'},
      el('button',{class:have.has(id)?'soft':'',onclick:e=>record(id,e.currentTarget)},have.has(id)?'Record again':'● Record'),
      have.has(id)?el('button',{class:'soft',onclick:()=>play(id)},'▶'):null,
      have.has(id)?el('button',{class:'soft','aria-label':'Delete',onclick:async()=>{await delAudio(id);parentArea('voice')}},'🗑'):null));
  const y=scrollY;
  show(tabs,panel(`Read each line aloud (${have.size} of ${LINES.length} recorded)`,
    el('div',{class:'muted'},'Quiet room. Tap Record, read the line warmly, tap Stop. Say her name with the Hello and Bye lines. Record level by level; there is no need to do all at once. Lines not recorded use the iPad voice.'),
    EXTRA.map(row)),
    LEVELS.map(([name,ids])=>panel(name,ids.flatMap(i=>PAIRS[i]).map(p=>row([p.id,p.text])))));
  scrollTo(0,y);
}
async function record(id,btn){
  if(recorder&&recorder.state!=='inactive'){recorder.stop();return}
  let stream;
  try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}
  catch{alert('Please allow the microphone, then try again.');return}
  const chunks=[], r=recorder=new MediaRecorder(stream);
  r.ondataavailable=e=>chunks.push(e.data);
  r.onstop=async()=>{stream.getTracks().forEach(t=>t.stop());const blob=new Blob(chunks,{type:r.mimeType});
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
    Object.assign(state,d.state);save();alert('Restored.');parentArea('progress');
  }catch{alert('That file is not a backup from this app.')}
}

if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(console.warn);
home();
