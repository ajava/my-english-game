'use strict';
/* Drawing, animation and sound. Coordinates: x=0 is the middle, y=0 is the ground, up is negative. */
const NS='http://www.w3.org/2000/svg';
const G=(html='',attrs={})=>{const g=document.createElementNS(NS,'g');g.innerHTML=html;for(const k in attrs)g.setAttribute(k,attrs[k]);return g};
const rnd=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.floor(Math.random()*a.length)];

/* ---------- sound effects, made on the fly ---------- */
let ctx;
function unlock(){if(!ctx&&navigator.audioSession)navigator.audioSession.type='playback';ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();if(ctx.state!=='running')ctx.resume()}
function tone(f0,f1,dur,type='sine',vol=.16,when=0){
  if(!ctx)return;const t=ctx.currentTime+when,o=ctx.createOscillator(),g=ctx.createGain();
  o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+dur+.05)}
function noise(dur,freq,vol=.12,when=0){
  if(!ctx)return;const t=ctx.currentTime+when,b=ctx.createBuffer(1,ctx.sampleRate*dur,ctx.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);
  const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=freq;g.gain.value=vol;
  s.connect(f).connect(g).connect(ctx.destination);s.start(t)}
const clap=when=>{for(let i=0;i<16;i++)noise(.05,rnd(1100,2300),.13,when+i*.075+rnd(0,.05))};
const SCALE=[523,587,659,784,880,1047,1175,1319];
const SFX={
  pop:()=>tone(rnd(500,700),1300,.1,'sine',.2),
  boing:()=>{tone(180,520,.16,'triangle',.22);tone(520,240,.22,'triangle',.14,.15)},
  note:i=>tone(SCALE[(i??Math.floor(rnd(0,8)))%8],SCALE[(i??0)%8],.5,'triangle',.18),
  chime:()=>[0,2,3,5].forEach((n,i)=>tone(SCALE[n],SCALE[n],.5,'triangle',.14,i*.09)),
  win:()=>[0,2,3,5,3,5,7].forEach((n,i)=>tone(SCALE[n],SCALE[n],.45,'triangle',.15,i*.11)),
  whoosh:()=>noise(.35,900,.22),
  splash:()=>{noise(.3,2400,.14);tone(900,400,.12,'sine',.06)},
  thump:()=>tone(150,60,.18,'sine',.35),
  crunch:()=>[0,.13,.26].forEach(t=>noise(.09,1500,.35,t)),
  trumpet:()=>{tone(330,620,.18,'sawtooth',.05);tone(620,480,.4,'sawtooth',.05,.17)},
  uhoh:()=>pick([()=>{tone(440,415,.22,'sine',.16);tone(330,300,.38,'sine',.16,.27)},()=>{tone(300,170,.4,'triangle',.16);tone(170,230,.25,'sine',.12,.42)},()=>[523,466,392].forEach((f,i)=>tone(f,f*.97,.22,'triangle',.13,i*.17))])(),
  wow:()=>pick([
    ()=>{[0,0,0,2,4,7].forEach((n,i)=>tone(SCALE[n],SCALE[n],i>4?.7:.2,'triangle',.18,[0,.12,.24,.38,.54,.72][i]));clap(.75)},
    ()=>{for(let i=0;i<12;i++)tone(700+i*140,760+i*140,.14,'sine',.1,i*.055);[0,2,4,7].forEach(n=>tone(SCALE[n],SCALE[n],.9,'triangle',.09,.7));clap(.7)},
    ()=>{tone(300,900,.4,'sine',.2);tone(900,420,.5,'sine',.2,.4);[2,4,7].forEach((n,i)=>tone(SCALE[n],SCALE[n],.6,'triangle',.14,.95+i*.1));clap(.95)},
    ()=>{SFX.trumpet();[4,5,7].forEach((n,i)=>tone(SCALE[n],SCALE[n],.5,'triangle',.16,.62+i*.13));clap(.8)}])(),
  giggle:()=>[0,.11,.22,.33].forEach((t,i)=>tone(700+i*60,980+i*60,.09,'sine',.15,t)),
  skid:()=>tone(900,320,.35,'triangle',.08),
  step:()=>tone(210,130,.06,'sine',.12)
};

/* a soft music box tune, quieter while someone talks */
const SEMI={C:0,D:2,E:4,F:5,G:7,A:9,B:11},hz=n=>440*2**((SEMI[n[0]]+12*(+n[1]+1)-69)/12);
const TUNE_A='E5 . G5 . A5 . G5 . E5 . . . C5 . . . D5 . E5 . G5 . E5 . D5 . . . . . . . E5 . G5 . A5 . C6 . A5 . . . G5 . . . E5 . D5 . C5 . D5 . C5 . . . . . . .'.split(' ');
const TUNE_B='A5 . A5 . G5 . A5 . C6 . . . A5 . . . G5 . G5 . E5 . G5 . A5 . . . . . . . F5 . A5 . G5 . E5 . D5 . . . E5 . . . G5 . E5 . D5 . E5 . D5 . . . G4 . . .'.split(' ');
const CH={C:['C3','G3','E4'],F:['F3','C4','A4'],G:['G3','D4','B4'],A:['A3','E4','C5']},BASS_A='CCGGCFGC',BASS_B='FFCAFGCG';
const music={on:false,step:0,next:0,bus:null,
  start(){if(this.on||!ctx)return;this.on=true;if(!this.bus){this.bus=ctx.createGain();this.bus.connect(ctx.destination)}this.bus.gain.setTargetAtTime(1,ctx.currentTime,.4);this.next=ctx.currentTime+.1;this.timer=setInterval(()=>this.fill(),120)},
  stop(){if(!this.on)return;this.on=false;clearInterval(this.timer);this.bus.gain.setTargetAtTime(0,ctx.currentTime,.15)},
  duck(q){if(this.on)this.bus.gain.setTargetAtTime(q?.22:1,ctx.currentTime,q?.08:.5)},
  pluck(f,t,d,v,type){const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(this.bus);o.start(t);o.stop(t+d+.05)},
  fill(){if(ctx.state!=='running')return;if(this.next<ctx.currentTime)this.next=ctx.currentTime+.05;
    while(this.next<ctx.currentTime+.4){const i=this.step%256,b=Math.floor(i/64)===2,k=i%64,n=(b?TUNE_B:TUNE_A)[k];
      if(n!=='.'){this.pluck(hz(n),this.next,.9,.045,'sine');this.pluck(hz(n)*2,this.next,.35,.012,'sine')}
      if(k%2===0){const c=CH[(b?BASS_B:BASS_A)[Math.floor(k/8)]];this.pluck(hz(c[[0,1,2,1][(k/2)%4]]),this.next,.5,.022,'triangle')}
      this.step++;this.next+=.27}}};
document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden){ctx.suspend();window.speechSynthesis?.cancel()}else ctx.resume()});

/* ---------- one clock for everything ---------- */
const EASE={out:t=>1-(1-t)**3,io:t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,lin:t=>t,in:t=>t*t,
  back:t=>1+2.4*(t-1)**3+1.4*(t-1)**2,
  bounce:t=>{const n=7.56,d=2.75;return t<1/d?n*t*t:t<2/d?n*(t-=1.5/d)*t+.75:t<2.5/d?n*(t-=2.25/d)*t+.9375:n*(t-=2.625/d)*t+.984}};
const scenes=new Set();
let now=0,last=0;
const finger={x:0,y:0,t:-9};
addEventListener('pointermove',e=>{finger.x=e.clientX;finger.y=e.clientY;finger.t=now},{passive:true});
addEventListener('pointerdown',e=>{finger.x=e.clientX;finger.y=e.clientY;finger.t=now},{passive:true});
requestAnimationFrame(function tick(ms){
  const dt=Math.min(.05,(ms-last)/1000||0);last=ms;now+=dt;
  for(const s of [...scenes])s.tick(dt);
  requestAnimationFrame(tick)});

/* ---------- a scene holds characters, things and sparkles ---------- */
class Scene{
  constructor(parent,quiet){this.g=G();parent.append(this.g);this.items=[];this.tw=[];this.bits=[];this.jobs=[];this.quiet=quiet;this.n={};
    this.layer=G();this.top=G();this.g.append(this.layer,this.top);scenes.add(this)}
  kill(){this.dead=true;scenes.delete(this);this.g.remove()}
  add(name,item){item.scene=this;this.n[name]=item;this.items.push(item);this.layer.append(item.g);item.g.dataset.item=name;item.draw(0);return item}
  sfx(n,a){if(!this.quiet&&!this.dead)SFX[n](a)}
  wait(ms){return new Promise(ok=>this.jobs.push({t:now+ms/1000,ok}))}
  to(o,props,ms=400,ease='io'){
    for(const w of this.tw)if(w.o===o)for(const k in props)delete w.p[k];
    const from={};for(const k in props)from[k]=o[k];
    return new Promise(ok=>this.tw.push({o,p:{...props},from,t0:now,d:ms/1000,e:EASE[ease],ok}))}
  /* throw something in a curve */
  async arc(o,x,y,h,ms=600){
    const x0=o.x,y0=o.y,c={k:0};o.held=null;o.flying=c;
    c.fn=()=>{if(o.flying!==c)return;o.x=x0+(x-x0)*c.k;o.y=y0+(y-y0)*c.k-4*h*c.k*(1-c.k)};
    await this.to(c,{k:1},ms,'lin');o.flying=null;o.x=x;o.y=y}
  burst(kind,x,y,n=10,pow=1){
    for(let i=0;i<n;i++){const g=G(BITS[kind]());this.top.append(g);const a=rnd(0,6.28),v=rnd(80,260)*pow;
      const floaty=kind==='puff'||kind==='bubble'||kind==='heart'||kind==='note';
      this.bits.push({g,x,y,vx:Math.cos(a)*v*(floaty?.5:1),vy:(floaty?-Math.abs(Math.sin(a)*v*.7)-40:Math.sin(a)*v-120*pow),grav:floaty?-20:420,r:rnd(0,360),vr:floaty?0:rnd(-300,300),s:rnd(.6,1.2),life:rnd(.8,1.5),age:0})}}
  tick(dt){
    for(const w of [...this.tw]){const k=Math.min(1,(now-w.t0)/w.d),e=w.e(k);for(const p in w.p)w.o[p]=w.from[p]+(w.p[p]-w.from[p])*e;w.o.fn?.();
      if(k>=1){this.tw.splice(this.tw.indexOf(w),1);w.ok()}}
    for(const j of [...this.jobs])if(now>=j.t){this.jobs.splice(this.jobs.indexOf(j),1);j.ok()}
    this.each?.(dt);
    for(const i of this.items)i.draw(dt);
    for(const b of [...this.bits]){b.age+=dt;b.vy+=b.grav*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.r+=b.vr*dt;
      const f=Math.max(0,1-(b.age/b.life)**3);b.g.setAttribute('transform',`translate(${b.x},${b.y}) rotate(${b.r}) scale(${b.s})`);b.g.setAttribute('opacity',f);
      if(b.age>b.life){b.g.remove();this.bits.splice(this.bits.indexOf(b),1)}}}
  point(cx,cy){const m=this.g.getScreenCTM().inverse();return{x:m.a*cx+m.c*cy+m.e,y:m.b*cx+m.d*cy+m.f}}
}
const COLORS=['#ff6b6b','#ffd93d','#4ecdc4','#a78bfa','#ff9f43','#5cc8ff','#ff8fc7'];
const STAR='M0,-14 L4,-4.5 L14,-4 L6.5,2.5 L9,13 L0,7 L-9,13 L-6.5,2.5 L-14,-4 L-4,-4.5Z';
const HEART='M0,12 C-22,-4 -12,-18 0,-7 C12,-18 22,-4 0,12Z';
const BITS={
  star:()=>`<path d="${STAR}" fill="#ffd93d" stroke="#ffb800" stroke-width="2" stroke-linejoin="round"/>`,
  heart:()=>`<path d="${HEART}" fill="${pick(['#ff6b8b','#ff8fc7'])}"/>`,
  confetti:()=>`<rect x="-7" y="-4" width="14" height="9" rx="2" fill="${pick(COLORS)}"/>`,
  bubble:()=>`<circle r="13" fill="#e8f9ff" fill-opacity=".7" stroke="#7fd4f5" stroke-width="2"/><circle cx="-4" cy="-5" r="3.5" fill="#fff"/>`,
  drop:()=>`<path d="M0,-10 C8,0 7,9 0,9 C-7,9 -8,0 0,-10Z" fill="#5cc8ff"/>`,
  puff:()=>'<circle r="15" fill="#fff" opacity=".75"/>',
  crumb:()=>`<circle r="5" fill="${pick(['#d99a4e','#f4d06f'])}"/>`,
  note:()=>`<path d="M-4,8 a6,5 0 1 1 -1,-3 V-14 L10,-10 V-3 L0,-7Z" fill="${pick(COLORS)}"/>`
};

/* ---------- things ---------- */
class Thing{
  constructor(html,x=0,y=0,s=1){this.g=G(html);Object.assign(this,{x,y,s,sx:1,sy:1,r:0,o:1})}
  hold(actor,hand,dx=0,dy=0){this.held={actor,hand,dx,dy};return this}
  draw(){if(this.held){const p=this.held.actor.hand(this.held.hand);this.x=p.x+this.held.dx;this.y=p.y+this.held.dy}
    this.g.setAttribute('transform',`translate(${this.x},${this.y}) rotate(${this.r}) scale(${this.s*this.sx},${this.s*this.sy})`);this.g.setAttribute('opacity',this.o)}
  q(sel){return this.g.querySelector(sel)}
}

/* ---------- characters: one puppet, many animals ---------- */
const SKINS={
  elly:{c:'#93abe0',d:'#7890cc',in:'#ffc2d1',ears:'elephant',cloth:'#ff9f43',b:'#ffd93d'},
  bunny:{dress:'#ff8fc7',c:'#fff3ea',d:'#ead7cb',in:'#ffc2d1',ears:'long',cloth:'#5cc8a8',b:'#fff'},
  bear:{dress:'#ffb703',c:'#b97f51',d:'#96623a',in:'#f2cfa3',ears:'round',cloth:'#ff6b6b',b:'#ffd93d',muzzle:'#f2cfa3'},
  cat:{dress:'#4ecdc4',c:'#ffb25b',d:'#e8923a',in:'#ffe0c2',ears:'tri',cloth:'#4ea8de',b:'#fff',muzzle:'#fff1e0',whisk:1},
  panda:{dress:'#ff8fc7',c:'#ffffff',d:'#4a4a5a',in:'#4a4a5a',ears:'round',cloth:'#7ac74f',b:'#ffd93d',limb:'#4a4a5a',patch:'#4a4a5a'},
  frog:{dress:'#ff9f43',c:'#7ed069',d:'#59ad48',in:'#d6f5c4',ears:'frog',cloth:'#ffcf3f',b:'#ff6b6b'},
  lion:{dress:'#5cc8ff',c:'#ffcf6b',d:'#eab04a',in:'#fff0cc',ears:'mane',cloth:'#a78bfa',b:'#ffd93d',muzzle:'#fff0cc'},
  fox:{dress:'#a78bfa',c:'#ff8552',d:'#e0683a',in:'#fff',ears:'tri',cloth:'#38b6a3',b:'#ffd93d',muzzle:'#ffffff'},
  monkey:{dress:'#ff7b93',c:'#a9745a',d:'#8a5a43',in:'#ffd9b8',ears:'side',cloth:'#ffd93d',b:'#ff6b6b',muzzle:'#ffd9b8'},
  chick:{dress:'#7ac74f',c:'#ffe066',d:'#f5c93c',in:'#ff9f43',ears:'tuft',cloth:'#ff8fc7',b:'#fff',beak:1}
};
const EARS={
  elephant:k=>['l','r'].map(s=>{const m=s==='l'?-1:1;return `<g class="ear${s}"><ellipse cx="${m*88}" cy="-6" rx="60" ry="70" fill="${k.d}"/><ellipse cx="${m*90}" cy="-2" rx="42" ry="52" fill="${k.in}"/></g>`}).join(''),
  long:k=>['l','r'].map(s=>{const m=s==='l'?-1:1;return `<g class="ear${s}"><g transform="rotate(${m*12} ${m*34} -60)"><ellipse cx="${m*34}" cy="-108" rx="22" ry="62" fill="${k.c}" stroke="${k.d}" stroke-width="3"/><ellipse cx="${m*34}" cy="-104" rx="11" ry="44" fill="${k.in}"/></g></g>`}).join(''),
  round:k=>[-1,1].map(m=>`<g class="ear${m<0?'l':'r'}"><circle cx="${m*58}" cy="-56" r="28" fill="${k.d}"/><circle cx="${m*58}" cy="-56" r="15" fill="${k.in}"/></g>`).join(''),
  tri:k=>[-1,1].map(m=>`<g class="ear${m<0?'l':'r'}"><path d="M${m*76},-22 L${m*70},-104 Q${m*66},-110 ${m*58},-104 L${m*14},-64Z" fill="${k.c}"/><path d="M${m*66},-44 L${m*63},-86 L${m*34},-62Z" fill="${k.in}"/></g>`).join(''),
  frog:k=>[-1,1].map(m=>`<circle cx="${m*38}" cy="-58" r="30" fill="${k.c}"/>`).join(''),
  mane:k=>Array.from({length:14},(_,i)=>`<circle cx="${Math.cos(i*.449)*76}" cy="${Math.sin(i*.449)*72}" r="28" fill="${i%2?'#e07b39':'#f08c42'}"/>`).join(''),
  side:k=>[-1,1].map(m=>`<g class="ear${m<0?'l':'r'}"><circle cx="${m*82}" cy="-4" r="28" fill="${k.c}"/><circle cx="${m*82}" cy="-4" r="17" fill="${k.in}"/></g>`).join(''),
  tuft:k=>`<path d="M-6,-70 Q-22,-108 -2,-98 Q0,-122 12,-98 Q30,-104 10,-70Z" fill="${k.in}"/>`
};
const REST={r:0,by:0,hd:0,ht:0,lx:-104,ly:-100,rx:104,ry:-100,flx:-42,fly:-12,frx:42,fry:-12,tx:22,ty:70,mood:1,open:0,eye:1,walk:0,sq:1,dance:0};
class Actor{
  constructor(skin='elly',x=0,y=0,s=.85,role=''){
    const mum=role==='mum',baby=role==='baby';this.role=role;this.talk=0;this.hs=mum?.96:baby?1.1:1;
    const k={...SKINS[skin]};if(mum)k.cloth=k.dress||'#b388ff';if(role&&k.ears==='mane')k.ears='round';this.k=k;this.skin=skin;Object.assign(this,REST,{x,y,s,o:1});this.ph=rnd(0,6);this.blink=rnd(1,4);
    const limb=k.limb||k.c, elly=skin==='elly', ey=k.ears==='frog'?-58:-10, ex=k.ears==='frog'?38:32;
    this.g=G(`<ellipse class="sh" cy="0" rx="92" ry="15" fill="#20304a" opacity=".16"/>
    <g class="all">
      <path class="ll" fill="none" stroke="${k.limb||k.d}" stroke-width="44" stroke-linecap="round"/><path class="rl" fill="none" stroke="${k.limb||k.d}" stroke-width="44" stroke-linecap="round"/>
      <g class="lf"><ellipse rx="35" ry="20" fill="${limb}"/><g class="shoe"></g></g><g class="rf"><ellipse rx="35" ry="20" fill="${limb}"/><g class="shoe"></g></g>
      <g class="body"><ellipse cy="-138" rx="82" ry="86" fill="${k.c}"/><ellipse cy="-160" rx="46" ry="44" fill="${k.in}" opacity=".55"/>
        ${mum?`<path d="M-50,-212 Q0,-186 50,-212 L66,-150 Q84,-100 104,-58 Q88,-44 70,-56 Q52,-42 35,-55 Q18,-42 0,-55 Q-18,-42 -35,-55 Q-52,-42 -70,-56 Q-88,-44 -104,-58 Q-84,-100 -66,-150Z" fill="${k.cloth}"/>${[[-52,-88],[-18,-110],[22,-84],[56,-104],[-30,-150],[26,-152]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="#fff" opacity=".6"/>`).join('')}<path d="M-68,-146 Q0,-122 68,-146" stroke="#fff" stroke-width="7" fill="none" opacity=".8"/>`:`<path d="M-81,-150 Q-88,-52 0,-52 Q88,-52 81,-150 Q40,-128 0,-128 Q-40,-128 -81,-150Z" fill="${k.cloth}"/>
        <path d="M-58,-138 L-46,-206 M58,-138 L46,-206" stroke="${k.cloth}" stroke-width="15" stroke-linecap="round"/>
        <circle cx="-56" cy="-138" r="8" fill="${k.b}"/><circle cx="56" cy="-138" r="8" fill="${k.b}"/>
        <path d="M-22,-104 h44 v16 q0,18 -22,18 q-22,0 -22,-18Z" fill="#fff" opacity=".35"/>`}</g>
      <g class="head">${EARS[k.ears](k)}
        <ellipse rx="84" ry="76" fill="${k.c}"/><ellipse cx="-24" cy="-46" rx="30" ry="13" fill="#fff" opacity=".22" transform="rotate(-20 -24 -46)"/>
        ${mum?[-1,1].map(m=>`<path d="M${m*(ex+13)},${ey-13} l${m*14},-9 M${m*(ex+17)},${ey-3} l${m*15},-2" stroke="#33304a" stroke-width="5" stroke-linecap="round"/>`).join('')+[-36,-20,0,20,36].map((x,i)=>`<circle cx="${x}" cy="${[70,79,82,79,70][i]}" r="8" fill="#fff" stroke="#e6d9f5" stroke-width="2"/>`).join(''):''}
        ${k.patch?`<ellipse cx="-34" cy="-8" rx="24" ry="28" fill="${k.patch}" transform="rotate(18 -34 -8)"/><ellipse cx="34" cy="-8" rx="24" ry="28" fill="${k.patch}" transform="rotate(-18 34 -8)"/>`:''}
        ${k.muzzle?`<ellipse cy="32" rx="44" ry="32" fill="${k.muzzle}"/>`:''}
        <circle cx="-56" cy="22" r="15" fill="#ff8fa3" opacity=".55"/><circle cx="56" cy="22" r="15" fill="#ff8fa3" opacity=".55"/>
        <g class="eyes">${[-1,1].map(m=>`<g transform="translate(${m*ex},${ey})"><g class="eo"><ellipse rx="17" ry="20" fill="#fff"/><g class="pu"><circle r="12.5" fill="#33304a"/><circle cx="4" cy="-5" r="4.6" fill="#fff"/><circle cx="-4" cy="5" r="2.4" fill="#fff"/></g></g><path class="ec" d="M-14,3 Q0,-13 14,3" fill="none" stroke="#33304a" stroke-width="6" stroke-linecap="round"/></g>`).join('')}</g>
        <path class="brow" fill="none" stroke="${k.d}" stroke-width="6" stroke-linecap="round"/>
        <path class="mo" fill="#b23a55" stroke="#5a3344" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><path class="tg" fill="#ff8fa3"/>
        <g class="mud"></g>
        ${elly?`<path class="t1" fill="none" stroke="${k.d}" stroke-width="42" stroke-linecap="round"/><path class="t2" fill="none" stroke="${k.c}" stroke-width="35" stroke-linecap="round"/><path class="t3" fill="none" stroke="${k.d}" stroke-width="35" stroke-dasharray="3 13" stroke-dashoffset="-22" opacity=".55"/>
          ${mum?'':`<g transform="translate(46,-66) rotate(18)">${[0,72,144,216,288].map(a=>`<circle cx="0" cy="-13" r="10" fill="#ff6b8b" transform="rotate(${a})"/>`).join('')}<circle r="8" fill="#ffd93d"/></g>`}`
        :k.beak?`<path class="bk" d="M-17,14 Q0,2 17,14 Q0,36 -17,14Z" fill="#ff9f43"/>`:`<ellipse cy="${k.ears==='frog'?0:14}" rx="${k.ears==='frog'?0:11}" ry="8" fill="#4a3344"/>`}
        ${mum?`<g transform="translate(${k.ears==='long'||k.ears==='frog'?0:44},${k.ears==='frog'?-66:-72}) rotate(${k.ears==='long'||k.ears==='frog'?0:22})"><path d="M0,0 Q-34,-28 -36,0 Q-34,28 0,0 Q34,28 36,0 Q34,-28 0,0Z" fill="#ff5f9e"/><circle r="9" fill="#ffd93d"/></g>`:''}
        ${k.whisk?'<path d="M-50,30 h-34 M-50,40 l-32,8 M50,30 h34 M50,40 l32,8" stroke="#c9772c" stroke-width="3" stroke-linecap="round"/>':''}
      </g>
      <path class="la" fill="none" stroke="${limb}" stroke-width="37" stroke-linecap="round"/><path class="ra" fill="none" stroke="${limb}" stroke-width="37" stroke-linecap="round"/>
      <circle class="lh" r="20" fill="${k.limb||k.d}"/><circle class="rh" r="20" fill="${k.limb||k.d}"/>
    </g>`);
    this.e={};for(const c of ['sh','all','ll','rl','lf','rf','body','head','mo','tg','brow','t1','t2','t3','la','ra','lh','rh','mud','earl','earr','bk'])this.e[c]=this.g.querySelector('.'+c);
    this.eo=[...this.g.querySelectorAll('.eo')];this.ec=[...this.g.querySelectorAll('.ec')];this.pu=[...this.g.querySelectorAll('.pu')];
    if(k.beak)this.e.mo.style.display='none';
  }
  hand(h){const L={x:this.lx,y:this.ly},R={x:this.rx,y:this.ry},p=h==='l'?L:h==='r'?R:h==='mouth'?{x:10,y:-205}:h==='head'?{x:0,y:-262}:{x:(L.x+R.x)/2,y:(L.y+R.y)/2};
    return{x:this.x+this.s*p.x,y:this.y+this.s*(p.y+this.by+(this.bob||0))}}
  shoes(on,c='#ff6b6b'){for(const g of this.g.querySelectorAll('.shoe'))g.innerHTML=on?`<path d="M-24,-26 h40 q22,8 24,26 q0,16 -16,20 h-48 q-14,0 -14,-16Z" fill="${c}" transform="translate(-4,2)"/><rect x="-42" y="14" width="80" height="9" rx="4.5" fill="#fff"/><path d="M-22,-24 h34" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`:''}
  mud(on){this.e.mud.innerHTML=on?[[-50,-30,15],[44,-42,12],[-60,24,13],[58,16,16],[-14,-54,10]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#8b5e3c"/><circle cx="${x+r}" cy="${y+4}" r="${r*.5}" fill="#8b5e3c"/>`).join(''):''}
  pose(p,ms=350,e='back'){return this.scene.to(this,p,ms,e)}
  rest(ms=350){const {walk,r,...p}=REST;return this.pose({...p,r},ms,'io')}
  async walkTo(x,ms=900,more={}){this.walk=1;await this.scene.to(this,{x,...more},ms,'io');this.walk=0}
  async hop(h=60,ms=420){const y=this.y;await this.pose({sq:.86},110,'out');this.scene.sfx('boing');this.scene.to(this,{sq:1.08},120,'out');await this.scene.to(this,{y:y-h},ms/2,'out');await this.scene.to(this,{y},ms/2,'in');await this.pose({sq:.9},80,'out');await this.pose({sq:1},200)}
  async cheer(n=2){for(let i=0;i<n;i++){this.pose({lx:-110,ly:-285,rx:110,ry:-285,tx:50,ty:-70,open:1,eye:0},180);await this.hop(55,360)}this.rest()}
  draw(dt=0){
    const t=now+this.ph,e=this.e,w=this.walk,wp=t*13,d=this.dance;
    if(w>.5){const c=Math.floor(wp/Math.PI);if(c!==this.lc){this.lc=c;this.scene?.sfx('step')}}
    this.blink-=dt;if(this.blink<-.13)this.blink=rnd(1.5,5);
    const br=Math.sin(t*2.2)*2, bob=this.bob=w*Math.abs(Math.sin(wp))*-10+d*Math.abs(Math.sin(t*7))*-22;
    const sway=w*Math.sin(wp)*4+d*Math.sin(t*7)*9;
    e.sh.setAttribute('transform',`translate(${this.x},${Math.max(this.y,this.y0??this.y)}) scale(${this.s})`);
    e.all.setAttribute('transform',`translate(${this.x},${this.y}) rotate(${this.r+sway}) scale(${this.s*(2-this.sq)},${this.s*this.sq})`);
    this.g.setAttribute('opacity',this.o);
    const by=this.by+bob, lfx=this.flx+w*Math.cos(wp)*22, lfy=this.fly-w*Math.max(0,Math.sin(wp))*30, rfx=this.frx-w*Math.cos(wp)*22, rfy=this.fry-w*Math.max(0,-Math.sin(wp))*30;
    e.ll.setAttribute('d',`M-36,${-88+by} Q${(-36+lfx)/2-6},${(-88+by+lfy)/2} ${lfx},${lfy-10}`);
    e.rl.setAttribute('d',`M36,${-88+by} Q${(36+rfx)/2+6},${(-88+by+rfy)/2} ${rfx},${rfy-10}`);
    e.lf.setAttribute('transform',`translate(${lfx},${lfy})`);e.rf.setAttribute('transform',`translate(${rfx},${rfy})`);
    e.body.setAttribute('transform',`translate(0,${by}) translate(0,-52) scale(${1+br*.004},${1-br*.004}) translate(0,52)`);
    e.head.setAttribute('transform',`translate(0,${-262+by+br+this.hd}) rotate(${this.ht+Math.sin(t*1.3)*1.5+d*Math.sin(t*7+1)*8+this.talk*Math.sin(t*5)*4}) scale(${this.hs})`);
    const fl=Math.max(0,Math.sin(t*1.7)-.7)*30+w*Math.sin(wp)*8+d*Math.sin(t*14)*12;
    e.earl?.setAttribute('transform',`rotate(${fl} -50 0)`);e.earr?.setAttribute('transform',`rotate(${-fl} 50 0)`);
    /* arms */
    const sy=-182+by, sw=w*Math.sin(wp)*26+d*Math.sin(t*7)*60, L=[this.lx-0,this.ly+by+sw+br],R=[this.rx,this.ry+by-sw+br];
    const arm=(sx,[hx,hy])=>{const mx=(sx+hx)/2,my=(sy+hy)/2,o=Math.sign(sx)*22;return `M${sx},${sy} Q${mx+o},${my+12} ${hx},${hy}`};
    e.la.setAttribute('d',arm(-62,L));e.ra.setAttribute('d',arm(62,R));
    e.lh.setAttribute('transform',`translate(${L})`);e.rh.setAttribute('transform',`translate(${R})`);
    /* face; eyes follow the finger */
    let px=0,py=0;
    if(now-finger.t<3){const b=e.head.getBoundingClientRect(),dx=finger.x-b.x-b.width/2,dy=finger.y-b.y-b.height/2,q=Math.hypot(dx,dy)||1;px=dx/q*5;py=dy/q*6}
    else{px=Math.sin(t*.6)*4}
    const open=this.blink>0&&this.eye>.5;
    for(const i of [0,1]){this.eo[i].style.display=open?'':'none';this.ec[i].style.display=open?'none':'';this.pu[i].setAttribute('transform',`translate(${px},${py})`)}
    const m=this.mood,o=this.talk?Math.max(this.open*.4,.15+.6*Math.abs(Math.sin(t*9)*Math.sin(t*5.3))):this.open,W=26,Y=k=>k;
    e.mo.setAttribute('d',o>.1?`M-${W},36 Q0,${30+m*4} ${W},36 Q${W-2},${40+o*34} 0,${42+o*34} Q-${W-2},${40+o*34} -${W},36Z`:`M-${W},${40-m*6} Q0,${40+m*16} ${W},${40-m*6}`);
    e.mo.setAttribute('fill',o>.1?'#b23a55':'none');
    e.tg.setAttribute('d',o>.3?`M-13,${38+o*28} Q0,${26+o*24} 13,${38+o*28} Q0,${46+o*32} -13,${38+o*28}Z`:'');
    e.bk?.setAttribute('transform',`translate(0,14) scale(1,${1+o*.9}) translate(0,-14)`);
    e.brow.setAttribute('d',m<0?'M-50,-34 L-20,-46 M50,-34 L20,-46':'');
    if(e.t1){const tx=this.tx+Math.sin(t*1.6)*5+w*Math.sin(wp)*8+d*Math.sin(t*7)*20,ty=this.ty,p=`M0,16 C0,${46} ${tx*.2-8},${Math.max(60,ty*.9)} ${tx},${ty}`;for(const c of ['t1','t2','t3'])e[c].setAttribute('d',p)}
  }
}

/* ---------- pictures of things ---------- */
const ART={
  teddy:'<g><circle cx="-22" cy="-88" r="13" fill="#c98a4b"/><circle cx="22" cy="-88" r="13" fill="#c98a4b"/><ellipse cx="-34" cy="-38" rx="12" ry="18" fill="#c98a4b" transform="rotate(30 -34 -38)"/><ellipse cx="34" cy="-38" rx="12" ry="18" fill="#c98a4b" transform="rotate(-30 34 -38)"/><ellipse cy="-30" rx="31" ry="30" fill="#d99a57"/><ellipse cy="-28" rx="18" ry="19" fill="#f6dcb5"/><circle cx="-20" cy="-6" r="14" fill="#c98a4b"/><circle cx="20" cy="-6" r="14" fill="#c98a4b"/><circle cy="-70" r="31" fill="#d99a57"/><ellipse cy="-61" rx="15" ry="11" fill="#f6dcb5"/><circle cx="-11" cy="-76" r="4" fill="#33304a"/><circle cx="11" cy="-76" r="4" fill="#33304a"/><ellipse cy="-66" rx="5" ry="4" fill="#33304a"/><path d="M-16,-42 L16,-34 L16,-46 L-16,-34Z" fill="#ff6b6b"/></g>',
  ball:'<circle r="34" fill="#ff6b6b"/><path d="M-34,0 A34,34 0 0 1 0,-34 Q-10,-10 -34,0Z" fill="#ffd93d"/><path d="M34,0 A34,34 0 0 1 0,34 Q10,10 34,0Z" fill="#5cc8ff"/><path d="M0,-34 A34,34 0 0 1 34,0 Q8,-8 0,-34Z" fill="#fff"/><path d="M0,34 A34,34 0 0 1 -34,0 Q-8,8 0,34Z" fill="#7ed069"/><circle r="8" fill="#fff"/><ellipse cx="-12" cy="-18" rx="8" ry="5" fill="#fff" opacity=".6" transform="rotate(-35 -12 -18)"/>',
  gift:'<rect x="-36" y="-52" width="72" height="52" rx="7" fill="#a78bfa"/><rect x="-7" y="-52" width="14" height="52" fill="#ffd93d"/><rect x="-42" y="-64" width="84" height="18" rx="6" fill="#8f6ff0"/><rect x="-7" y="-64" width="14" height="18" fill="#ffd93d"/><path d="M0,-64 C-34,-94 -38,-58 0,-64 C38,-58 34,-94 0,-64Z" fill="#ffd93d" stroke="#f0b400" stroke-width="3"/>',
  box:'<path d="M-85,-96 h170 l-8,96 q-1,6 -8,6 h-138 q-7,0 -8,-6Z" fill="#ff8fc7"/><circle cx="-42" cy="-50" r="12" fill="#fff" opacity=".65"/><circle cx="0" cy="-26" r="12" fill="#fff" opacity=".65"/><circle cx="42" cy="-50" r="12" fill="#fff" opacity=".65"/>',
  boxback:'<ellipse cy="-96" rx="85" ry="17" fill="#a83d74"/>',
  lid:'<rect x="-94" y="-24" width="188" height="28" rx="11" fill="#ff5fa8"/><circle cy="-32" r="12" fill="#ffd93d"/>',
  stool:'<path d="M-46,-60 L-58,4 M46,-60 L58,4 M-20,-60 L-22,4 M20,-60 L22,4" stroke="#b97f51" stroke-width="13" stroke-linecap="round"/><rect x="-72" y="-78" width="144" height="26" rx="13" fill="#ff6b6b"/><rect x="-60" y="-75" width="80" height="7" rx="3.5" fill="#fff" opacity=".4"/>',
  flag:'<ellipse cy="0" rx="34" ry="10" fill="#7a5a3a"/><rect x="-5" y="-190" width="10" height="190" rx="5" fill="#b97f51"/><path d="M5,-188 Q40,-206 60,-180 T112,-178 V-120 Q80,-116 60,-130 T5,-128Z" fill="#ff6b6b"/><path transform="translate(54,-156) scale(1.3)" d="'+STAR+'" fill="#ffd93d"/>',
  banana:'<path d="M-34,-14 Q-18,30 32,16 Q42,10 36,4 Q2,12 -20,-24 Q-30,-28 -34,-14Z" fill="#ffd93d" stroke="#e8b800" stroke-width="3"/><path d="M-32,-16 l-4,-12 l10,0 l4,8Z" fill="#8a6a2a"/>',
  glass:'<path d="M-24,-66 h48 l-6,64 q-1,5 -6,5 h-24 q-5,0 -6,-5Z" fill="#fff" opacity=".55"/><g class="w"><path d="M-22,-48 h44 l-4,44 q-1,4 -5,4 h-26 q-4,0 -5,-4Z" fill="#4db8f5"/></g><path d="M-24,-66 h48 l-6,64 q-1,5 -6,5 h-24 q-5,0 -6,-5Z" fill="none" stroke="#8cc9e8" stroke-width="4"/>',
  jug:'<path d="M38,-70 q42,0 34,34 q-6,22 -36,20" fill="none" stroke="#ff9f43" stroke-width="11"/><path d="M-52,-98 L-36,-86 H40 V-8 q0,10 -10,10 h-56 q-12,0 -12,-10 V-74Z" fill="#ff9f43"/><path d="M-26,-60 h54 v44 q0,8 -8,8 h-38 q-8,0 -8,-8Z" fill="#fff" opacity=".4"/>',
  boots:'<g transform="translate(-34,0)"><path d="M-20,-46 h34 v22 q24,4 24,20 q0,8 -8,8 h-50Z" fill="#ff7fa5"/><rect x="-22" y="0" width="62" height="8" rx="4" fill="#fff"/><path d="M-20,-44 h34" stroke="#fff" stroke-width="8"/></g><g transform="translate(34,0)"><path d="M-20,-46 h34 v22 q24,4 24,20 q0,8 -8,8 h-50Z" fill="#ff7fa5"/><rect x="-22" y="0" width="62" height="8" rx="4" fill="#fff"/><path d="M-20,-44 h34" stroke="#fff" stroke-width="8"/></g>',
  cookie:'<circle r="25" fill="#d99a4e"/><circle r="25" fill="none" stroke="#b97a35" stroke-width="4"/><circle cx="-9" cy="-8" r="5" fill="#5a3825"/><circle cx="10" cy="-4" r="5" fill="#5a3825"/><circle cx="-2" cy="11" r="5" fill="#5a3825"/><circle cx="7" cy="-15" r="3" fill="#5a3825"/>',
  plate:'<ellipse rx="62" ry="15" fill="#fff" stroke="#5cc8ff" stroke-width="5"/><ellipse rx="36" ry="7" fill="#e6f6ff"/>',
  jar:'<rect x="-46" y="-96" width="92" height="98" rx="20" fill="#dff4ff" opacity=".85" stroke="#8cc9e8" stroke-width="4"/>'+[[-20,-18],[18,-20],[0,-44],[-22,-62],[22,-60]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="18" fill="#d99a4e"/><circle cx="${x-5}" cy="${y-4}" r="3.5" fill="#5a3825"/><circle cx="${x+6}" cy="${y+3}" r="3.5" fill="#5a3825"/>`).join('')+'<rect x="-40" y="-114" width="80" height="22" rx="8" fill="#ff6b6b"/>',
  balloon:'<path d="M0,34 Q14,64 0,92 T0,140" fill="none" stroke="#7a6a8a" stroke-width="3"/><ellipse rx="37" ry="44" fill="#ff6b6b"/><path d="M-7,42 h14 l5,10 h-24Z" fill="#e04a4a"/><ellipse cx="-13" cy="-18" rx="8" ry="13" fill="#fff" opacity=".5" transform="rotate(25 -13 -18)"/>',
  tree:'<path d="M-18,4 Q-10,-70 -18,-160 h36 Q10,-70 20,4Z" fill="#a9714b"/><circle cx="-46" cy="-190" r="52" fill="#58b368"/><circle cx="46" cy="-190" r="52" fill="#58b368"/><circle cy="-235" r="60" fill="#6cc77a"/><circle cy="-180" r="50" fill="#6cc77a"/>',
  weight:'<rect x="-104" y="-9" width="208" height="18" rx="9" fill="#8a94a8"/>'+[-1,1].map(m=>`<rect x="${m*92-15}" y="-46" width="30" height="92" rx="13" fill="#a78bfa"/><rect x="${m*118-11}" y="-32" width="22" height="64" rx="10" fill="#ff8fc7"/>`).join(''),
  broccoli:'<path d="M-9,30 L-12,-4 h24 L9,30Z" fill="#a5d66f"/><circle cx="-18" cy="-10" r="18" fill="#4c9f45"/><circle cx="18" cy="-10" r="18" fill="#4c9f45"/><circle cy="-24" r="21" fill="#5bb552"/>',
  brush:'<rect x="-10" y="-8" width="112" height="16" rx="8" fill="#5cc8ff"/><rect x="-26" y="-8" width="44" height="13" rx="5" fill="#3aa9e0"/><rect x="-24" y="-24" width="38" height="17" rx="4" fill="#fff" stroke="#cfe8f5" stroke-width="2"/><path d="M-24,-25 q9,-13 19,-3 q9,-11 19,2Z" fill="#ff8fc7"/>',
  sponge:'<rect x="-38" y="-24" width="76" height="48" rx="14" fill="#ffd93d"/><circle cx="-16" cy="-6" r="6" fill="#f0b400"/><circle cx="12" cy="7" r="7" fill="#f0b400"/><circle cx="18" cy="-11" r="4" fill="#f0b400"/>',
  soap:'<rect x="-34" y="-20" width="68" height="40" rx="17" fill="#ff8fc7"/><rect x="-22" y="-12" width="44" height="18" rx="9" fill="#fff" opacity=".45"/>',
  towel:'<path d="M-48,-34 h96 v64 q-12,10 -24,0 t-24,0 t-24,0 t-24,0Z" fill="#5cc8a8"/><path d="M-48,-14 h96 M-48,12 h96" stroke="#fff" stroke-width="7" opacity=".7"/>',
  book:'<rect x="-40" y="-54" width="80" height="108" rx="7" fill="#4ea8de"/><rect x="-40" y="-54" width="14" height="108" rx="5" fill="#2f86bd"/><path transform="translate(8,-10) scale(1.6)" d="'+STAR+'" fill="#ffd93d"/>',
  openbook:'<path d="M0,-40 Q-44,-64 -92,-46 V40 Q-44,24 0,46 Q44,24 92,40 V-46 Q44,-64 0,-40Z" fill="#fff" stroke="#4ea8de" stroke-width="8" stroke-linejoin="round"/><path d="M0,-40 V44" stroke="#cfe0ec" stroke-width="4"/><circle cx="-46" cy="-6" r="19" fill="#ff9f43"/><path transform="translate(46,-4) scale(1.5)" d="'+STAR+'" fill="#ffd93d"/>',
  shelf:'<rect x="-84" y="-150" width="168" height="154" rx="10" fill="#c98a5b"/><rect x="-72" y="-138" width="144" height="128" rx="6" fill="#8f5d38"/>'+[['#ff6b6b',-68],['#ffd93d',-44],['#7ed069',30],['#a78bfa',52]].map(([c,x])=>`<rect x="${x}" y="-112" width="20" height="102" rx="4" fill="${c}"/>`).join(''),
  block:'<rect x="-28" y="-56" width="56" height="56" rx="9" fill="#5cc8ff"/><rect x="-20" y="-48" width="40" height="40" rx="6" fill="#fff" opacity=".55"/><path transform="translate(0,-28)" d="'+STAR+'" fill="#ff9f43"/>',
  mat:'<ellipse rx="88" ry="20" fill="#a78bfa"/><ellipse rx="62" ry="13" fill="#c9b8ff"/>',
  cloud:'<g fill="#8fa3bd"><circle cx="-40" r="30"/><circle cy="-16" r="40"/><circle cx="42" r="30"/><rect x="-60" y="-4" width="122" height="34" rx="17"/></g>',
  light:'<rect x="-6" y="-120" width="12" height="122" fill="#6b7280"/><rect x="-38" y="-262" width="76" height="150" rx="24" fill="#3b4252"/><circle class="red" cy="-222" r="28" fill="#5a3035"/><circle class="green" cy="-152" r="28" fill="#2c5038"/>',
  post:'<path d="M-6,6 V-60 M34,6 V-60 M-20,-44 H50 M-20,-20 H50" stroke="#fff" stroke-width="11" stroke-linecap="round"/>',
  room:'<rect x="-1500" y="-1500" width="3000" height="1512" fill="#ffd9a8"/><g stroke="#ffcb8c" stroke-width="26">'+Array.from({length:30},(_,i)=>`<path d="M${i*100-1500},-1500 V0"/>`).join('')+'</g><rect x="-1500" y="6" width="3000" height="900" fill="#c98a5b"/><rect x="-1500" y="0" width="3000" height="14" fill="#fff"/>',
  doorhole:'<rect x="-76" y="-300" width="152" height="304" rx="12" fill="#fff"/><rect x="-64" y="-288" width="128" height="292" fill="#8fdcff"/><circle cx="26" cy="-240" r="22" fill="#ffd93d"/><path d="M-64,-60 Q0,-110 64,-60 V4 H-64Z" fill="#7ed069"/>',
  door:'<rect x="0" y="-288" width="128" height="292" rx="6" fill="#ff6b6b"/><rect x="18" y="-268" width="92" height="104" rx="8" fill="#ff8f8f"/><rect x="18" y="-144" width="92" height="124" rx="8" fill="#ff8f8f"/><circle cx="106" cy="-150" r="9" fill="#ffd93d"/>',
  bed:'<rect x="-196" y="-168" width="26" height="172" rx="12" fill="#b97f51"/><rect x="176" y="-104" width="22" height="108" rx="10" fill="#b97f51"/><rect x="-182" y="-40" width="370" height="26" fill="#c98a5b"/><rect x="-180" y="-66" width="366" height="42" rx="16" fill="#fff"/><ellipse cx="-116" cy="-74" rx="62" ry="24" fill="#cfe6ff"/>',
  blanket:'<path d="M-46,-22 V-96 Q-38,-150 44,-140 Q130,-140 184,-88 V-22 Q60,-8 -46,-22Z" fill="#a78bfa"/><path d="M-46,-96 Q-38,-150 -4,-146 Q-22,-120 -22,-16 L-46,-22Z" fill="#fff" opacity=".85"/>'+[[30,-104],[90,-70],[36,-46],[140,-96],[150,-42]].map(([x,y])=>`<path transform="translate(${x},${y})" d="`+STAR+'" fill="#ffd93d"/>').join(''),
  windowday:'<rect x="-66" y="-66" width="132" height="132" rx="14" fill="#fff"/><rect x="-54" y="-54" width="108" height="108" rx="6" fill="#8fdcff"/><circle cx="6" cy="-4" r="27" fill="#ffd93d"/><path d="M0,-54 V54 M-54,0 H54" stroke="#fff" stroke-width="7"/>',
  windownight:'<rect x="-66" y="-66" width="132" height="132" rx="14" fill="#fff"/><rect x="-54" y="-54" width="108" height="108" rx="6" fill="#2f2f73"/><path d="M20,-34 a27,27 0 1 0 14,40 a22,22 0 0 1 -14,-40Z" fill="#fff3c4"/><circle cx="-32" cy="-30" r="4" fill="#fff6cf"/><circle cx="34" cy="34" r="4" fill="#fff6cf"/><path d="M0,-54 V54 M-54,0 H54" stroke="#fff" stroke-width="7"/>',
  dark:'<rect x="-1600" y="-1600" width="3200" height="2800" fill="#1d1b4d" pointer-events="none"/>',
  zzz:'<path d="M-14,-14 H12 L-14,14 H14" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>',
  hat:'<circle cy="-74" r="15" fill="#ff6b6b"/><path d="M-66,2 Q-66,-64 0,-68 Q66,-64 66,2Z" fill="#ffd93d"/><path d="M-30,-60 Q-40,-30 -38,0 M30,-60 Q40,-30 38,0 M0,-68 V0" stroke="#f0b400" stroke-width="5" fill="none"/><rect x="-76" y="-12" width="152" height="26" rx="13" fill="#ff9f43"/>',
  bowl:'<path d="M-62,-42 H62 Q58,4 0,4 Q-58,4 -62,-42Z" fill="#5cc8ff"/><path d="M-56,-22 H56" stroke="#fff" stroke-width="6" opacity=".7"/><ellipse cy="-42" rx="62" ry="14" fill="#fff"/><ellipse cy="-41" rx="52" ry="10" fill="#ff9f43"/><circle cx="-18" cy="-42" r="6" fill="#7ed069"/><circle cx="16" cy="-39" r="6" fill="#ff6b6b"/>',
  icecream:'<path d="M-24,-34 L0,30 L24,-34Z" fill="#e0a35a"/><path d="M-14,-10 L14,-24 M-8,8 L18,-20 M14,-8 L-16,-24" stroke="#b97a35" stroke-width="3"/><circle cy="-50" r="29" fill="#ffb3d1"/><path d="M-29,-46 q8,16 16,4 q8,14 16,1 q8,13 16,2 q6,6 10,-7Z" fill="#ffb3d1"/><circle cy="-82" r="9" fill="#ff4d6d"/><circle cx="-10" cy="-60" r="5" fill="#fff" opacity=".7"/>',
  bagback:'<path d="M-26,-128 q26,-44 52,0" fill="none" stroke="#c23f77" stroke-width="11"/><ellipse cy="-122" rx="66" ry="17" fill="#8f2c57"/>',
  bag:'<path d="M-68,-122 Q0,-96 68,-122 L74,-20 Q74,4 50,4 H-50 Q-74,4 -74,-20Z" fill="#ff5f9e"/><rect x="-46" y="-66" width="92" height="56" rx="16" fill="#ff8fc7"/><path d="M-46,-46 H46" stroke="#c23f77" stroke-width="5"/><path transform="translate(0,-26)" d="'+STAR+'" fill="#ffd93d"/>',
  lamp:'<ellipse rx="44" ry="11" fill="#7a5a8a"/><rect x="-6" y="-212" width="12" height="212" fill="#8f6ff0"/><path d="M-36,-304 H36 L64,-206 H-64Z" class="shade" fill="#8a86a8"/><path d="M34,-206 v40" stroke="#ffd93d" stroke-width="4"/><circle cx="34" cy="-160" r="8" fill="#ffd93d"/>',
  glow:'<circle r="230" fill="#fff2b0" opacity=".35"/><circle r="140" fill="#fff2b0" opacity=".45"/>',
  carback:'<path d="M-96,-90 V-150 Q-96,-168 -78,-168 H-62 V-80Z" fill="#a83232"/><path d="M52,-90 L78,-158" stroke="#dff4ff" stroke-width="12" stroke-linecap="round"/>',
  car:'<path d="M-150,-28 V-84 Q-150,-104 -128,-104 H60 Q124,-104 146,-66 Q152,-54 152,-28 Q152,-16 138,-16 H-136 Q-150,-16 -150,-28Z" fill="#ff6b6b"/><rect x="-128" y="-90" width="150" height="10" rx="5" fill="#fff" opacity=".45"/><circle cx="136" cy="-56" r="13" fill="#ffe79a"/><path transform="translate(-20,-52) scale(1.7)" d="'+STAR+'" fill="#ffd93d"/>'+[-86,86].map(x=>`<circle cx="${x}" cy="-14" r="33" fill="#33304a"/><circle cx="${x}" cy="-14" r="15" fill="#fff"/>`).join(''),
  house:'<rect x="-150" y="-306" width="300" height="310" fill="#ffe3b8"/><path d="M-196,-292 L0,-424 L196,-292Z" fill="#ff7b6b"/><rect x="-72" y="-262" width="144" height="266" rx="12" fill="#7a4b2c"/><rect x="92" y="-226" width="46" height="58" rx="8" fill="#8fdcff" stroke="#fff" stroke-width="6"/><rect x="-170" y="-4" width="340" height="16" rx="8" fill="#d9b48a"/>',
  handhint:'<g stroke="#33304a" stroke-width="5" stroke-linejoin="round" fill="#fff"><path d="M-9,4 q0,-12 9,-12 t9,12 v30 l22,5 q13,4 11,17 l-6,28 q-2,8 -10,8 h-24 q-7,0 -11,-6 l-22,-32 q-4,-8 4,-11 q6,-2 11,4 l7,7Z"/></g>',
  egg:'<ellipse cy="-90" rx="80" ry="102" fill="#fff6e0"/><path d="M-78,-112 l26,20 l26,-22 l26,22 l26,-22 l26,22 l26,-20 l-1,38 l-25,18 l-26,-20 l-26,20 l-26,-20 l-26,20 l-25,-18Z" fill="#ff8fc7"/><circle cx="-34" cy="-34" r="13" fill="#5cc8ff"/><circle cx="8" cy="-22" r="12" fill="#ffd93d"/><circle cx="42" cy="-40" r="12" fill="#7ed069"/><circle cx="-20" cy="-152" r="11" fill="#a78bfa"/><circle cx="24" cy="-150" r="11" fill="#ff9f43"/><g class="crack" fill="none" stroke="#7a5a4a" stroke-width="5" stroke-linejoin="round"></g>'
};
const thing=(name,x,y,s)=>new Thing(ART[name],x,y,s);

/* ---------- the world behind, which reacts to touch ---------- */
const THEMES=[
  {sky:['#7fd6ff','#e9fbff'],far:'#a9e2b0',mid:'#7fd08a',ground:'#63bf6d',front:'#52ab5e',sun:'#ffd93d',cloud:'#fff'},
  {sky:['#ff9e8f','#ffe6b0'],far:'#e8a6b8',mid:'#c98bb0',ground:'#8fbf6a',front:'#78a956',sun:'#ff8a4c',cloud:'#fff1ea'},
  {sky:['#2f2f73','#7f6fc4'],far:'#5a5aa8',mid:'#46508f',ground:'#3f7f77',front:'#336b64',sun:'#fff3c4',cloud:'#8e88d0',night:1},
  {sky:['#8be0e8','#fff6d8'],far:'#69cfd8',mid:'#4fc0cc',ground:'#ffe0a0',front:'#f5cf85',sun:'#ffcf3f',cloud:'#fff',beach:1}
];
function cloudArt(c){return `<g fill="${c}"><circle cx="-48" r="30"/><circle cx="-12" cy="-18" r="40"/><circle cx="34" cy="-8" r="33"/><rect x="-78" y="-4" width="146" height="34" rx="17"/></g>`}
function flowerArt(c){return `<path d="M0,0 Q4,-24 0,-46" stroke="#3f9a55" stroke-width="6" fill="none"/><path d="M0,-14 q18,-14 22,0 q-10,10 -22,0Z" fill="#3f9a55"/><g transform="translate(0,-50)">${[0,60,120,180,240,300].map(a=>`<ellipse cy="-14" rx="9" ry="13" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="10" fill="#ffd93d"/></g>`}
class World extends Scene{
  constructor(parent,ti){
    super(parent);const t=this.t=THEMES[ti%THEMES.length];
    this.layer.innerHTML=`<defs><linearGradient id="sky" x2="0" y2="1"><stop offset="0" stop-color="${t.sky[0]}"/><stop offset="1" stop-color="${t.sky[1]}"/></linearGradient></defs>
      <rect x="-1600" y="-1500" width="3200" height="1520" fill="url(#sky)"/>
      ${t.night?Array.from({length:46},()=>`<circle class="tw" style="animation-delay:-${rnd(0,3).toFixed(1)}s" cx="${rnd(-700,700)|0}" cy="${rnd(-760,-190)|0}" r="${rnd(2,5).toFixed(1)}" fill="#fff6cf"/>`).join(''):''}
      <g class="rainbow" fill="none" stroke-width="16" opacity="0">${['#ff6b6b','#ff9f43','#ffd93d','#7ed069','#5cc8ff','#a78bfa'].map((c,i)=>`<path d="M${-420+i*16},-40 A${420-i*16},${400-i*16} 0 0 1 ${420-i*16},-40" stroke="${c}"/>`).join('')}</g>
      <path class="hill1" d="M-1600,40 V-120 Q-1100,-260 -700,-120 T-140,-150 T330,-130 T860,-160 T1600,-110 V40Z" fill="${t.far}"/>
      <path d="M-1600,60 V-60 Q-1200,-150 -800,-70 T-250,-80 T240,-62 T700,-92 T1600,-50 V60Z" fill="${t.mid}"/>
      <path d="M-1600,-22 Q-600,-54 0,-34 T1600,-24 V900 H-1600Z" fill="${t.ground}"/>`;
    this.sun=this.add('sun',new Thing(`<g class="rays" ${t.night?'display="none"':''}>${Array.from({length:12},(_,i)=>`<path d="M-9,-60 L0,-86 L9,-60Z" fill="${t.sun}" transform="rotate(${i*30})" opacity=".8"/>`).join('')}</g><circle r="54" fill="${t.sun}"/><circle cx="-17" cy="-6" r="6" fill="#5a3b1a"/><circle cx="17" cy="-6" r="6" fill="#5a3b1a"/><path d="M-17,12 Q0,30 17,12" stroke="#5a3b1a" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="-31" cy="10" r="8" fill="#ff8a5c" opacity=".5"/><circle cx="31" cy="10" r="8" fill="#ff8a5c" opacity=".5"/>`,-285,-365,.85));
    this.clouds=[[-60,-405,.8],[215,-370,1],[480,-420,.7],[-520,-400,.9]].map(([x,y,s],i)=>{const c=this.add('cloud'+i,new Thing(cloudArt(t.cloud),x,y,s));c.v=rnd(4,10);return c});
    this.trees=[[-345,-46,.62],[350,-48,.7],[-560,-60,.75],[590,-60,.6]].map(([x,y,s],i)=>this.add('tree'+i,new Thing(t.beach?'<path d="M-10,4 Q-22,-90 14,-200" stroke="#b97f51" stroke-width="24" fill="none" stroke-linecap="round"/>'+[-150,-110,-60,-20,20].map(a=>`<path d="M14,-200 q50,-34 104,16 q-56,-14 -104,-16Z" fill="#4fae6a" transform="rotate(${a} 14 -200)"/>`).join('')+'<circle cx="10" cy="-190" r="12" fill="#8a5a43"/><circle cx="28" cy="-186" r="12" fill="#8a5a43"/>':ART.tree,x,y,s)));
    this.flowers=[[-300,40],[-235,78],[-365,86],[290,46],[232,84],[358,88],[-470,60],[470,62]].map(([x,y],i)=>this.add('flower'+i,new Thing(flowerArt(COLORS[i%COLORS.length]),x,y,rnd(.8,1.1))));
    this.birdT=4;
  }
  each(dt){
    for(const c of this.clouds){c.x+=c.v*dt;if(c.x>760)c.x=-760}
    this.sun.r=Math.sin(now*.8)*6;
    for(const [i,f] of this.flowers.entries())if(!f.busy)f.r=Math.sin(now*1.4+i)*5;
    this.birdT-=dt;if(this.birdT<0){this.birdT=rnd(7,13);this.visitor()}
  }
  /* something passes by now and then; catch it for sparkles */
  async visitor(){
    const n='v'+(this.vc=(this.vc||0)+1), kinds=this.t.night?['<circle r="26" fill="#ffef9a" opacity=".3"/><circle r="10" fill="#ffef9a"/>']:
      ['<g class="flap"><ellipse cx="-14" cy="-6" rx="15" ry="19" fill="#ff8fc7"/><ellipse cx="14" cy="-6" rx="15" ry="19" fill="#ff8fc7"/><circle cx="-14" cy="-8" r="5" fill="#fff"/><circle cx="14" cy="-8" r="5" fill="#fff"/></g><rect x="-3.5" y="-20" width="7" height="34" rx="3.5" fill="#5a3b5a"/>',
       '<g class="flap"><ellipse cx="0" cy="-16" rx="13" ry="16" fill="#cfeeff" opacity=".9"/></g><ellipse rx="24" ry="16" fill="#ffd93d"/><path d="M-6,-16 v32 M6,-15 v30" stroke="#4a3b2a" stroke-width="6"/><circle cx="15" cy="-3" r="3" fill="#33304a"/>'];
    const b=this.add(n,new Thing(pick(kinds),-560,rnd(-330,-160),1));b.g.dataset.visitor=1;
    const y=b.y,c={k:0,fn:()=>{if(b.caught)return;b.x=-560+1120*c.k;b.y=y+Math.sin(c.k*20)*42}};
    await this.to(c,{k:1},11000,'lin');b.g.remove();this.items.splice(this.items.indexOf(b),1)}
  async poke(name){
    const it=this.n[name];if(!it||it.busy)return;it.busy=true;
    if(name==='sun'){SFX.giggle();await this.to(it,{s:1.15},180,'back');this.burst('star',it.x,it.y,8);await this.to(it,{s:.85},400,'bounce')}
    else if(name.startsWith('cloud')){SFX.splash();this.to(it,{sx:1.2,sy:.75},150,'out').then(()=>this.to(it,{sx:1,sy:1},500,'bounce'));for(let i=0;i<5;i++){this.burst('drop',it.x+rnd(-40,40),it.y+30,2,.3);await this.wait(110)}
      const r=this.layer.querySelector('.rainbow');r.style.opacity=.75;SFX.chime();await this.wait(2600);r.style.opacity=0}
    else if(name.startsWith('flower')){const i=+name.slice(6);SFX.note(i);this.burst('note',it.x,it.y-60,2,.5);await this.to(it,{s:1.6},160,'back');await this.to(it,{s:1},500,'bounce')}
    else if(name.startsWith('tree')){SFX.boing();const f=new Actor(pick(['bunny','fox','frog','cat']),it.x+(it.x<0?20:-20),-30,.3);const p=this.add('peek'+name,f);this.layer.insertBefore(p.g,it.g);
      this.to(it,{r:7},90).then(()=>this.to(it,{r:0},600,'bounce'));const d=it.x<0?1:-1;f.pose({rx:110,ry:-270,open:1},200);await this.to(f,{x:it.x+d*74},350,'back');SFX.giggle();await this.wait(1000);await this.to(f,{x:it.x},300);f.g.remove();this.items.splice(this.items.indexOf(f),1)}
    else if(it.g.dataset.visitor){it.caught=true;SFX.chime();this.burst('star',it.x,it.y,14);await this.to(it,{s:0},250,'in');return}
    it.busy=false}
}
