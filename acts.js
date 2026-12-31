'use strict';
/* One little scene per phrase: set() prepares it, touch says what the child does, go() is what happens. Keep things within x -240..240, y -420..60. */
const E=.85, Y=30;
const elly=(s,x=0,o={})=>Object.assign(s.add('elly',new Person('girl',x,Y,E)),o);
const put=(s,n,art,x,y,k=1)=>s.add(n,thing(art,x,y,k));
/* where a hand must go, in the puppet's own numbers, to touch a point in the scene */
const reachTo=(p,h,x,y)=>({[h+'x']:(x-p.x)/p.s,[h+'y']:(y-p.y)/p.s+p.lift});
const yay=(s,x=0,y=-330)=>{s.sfx('chime');s.burst('confetti',x,y,14)};
const reach={lx:-70,ly:-190,rx:70,ry:-190};      // hands together in front
const present={lx:-36,ly:-150,rx:36,ry:-150};
const up={lx:-105,ly:-290,rx:105,ry:-290};

/* a box opening, shared by open, close */
function boxScene(s,open){
  put(s,'back','boxback',70,Y+20,1.1);const f=s.add('frog',new Actor(pick(['frog','chick','bunny']),70,open?-24:60,.44));
  f.e.sh.style.display='none';f.o=open?1:0;put(s,'box','box',70,Y+20,1.1);put(s,'lid','lid',open?170:70,open?Y+24:-80,1.05);if(open)s.n.lid.r=-12;
  const e=elly(s,-120);e.pose({rx:112,ry:-150},1);return e}

/* drinking from a glass held in one hand */
async function sip(s,e,g,h){await e.pose({[h+'x']:h==='l'?-14:14,[h+'y']:-176},320);for(let i=1;i<4;i++){s.sfx('splash');g.q('.w').setAttribute('transform',`scale(1,${1-i*.28})`);await e.pose({hd:i%2?-5:0},240,'io')}await e.pose({hd:0,[h+'x']:h==='l'?-90:90,[h+'y']:-140,eye:0,open:1},300);s.burst('heart',e.x,-290,12);s.sfx('chime');await s.wait(700)}

/* a room with a door on the right */
function indoors(s,open){put(s,'room','room',0,0);put(s,'hole','doorhole',140,0,1);const d=put(s,'door','door',76,0,1);if(open)d.sx=.08;s.layer.append(s.n.mum.g)}
/* she lies on the bed with her head on the pillow */
const BED={x:30,y:-84};
function bedroom(s,asleep){
  put(s,'room','room',0,0);put(s,'wnight','windownight',150,-262,1);const w=put(s,'wday','windowday',150,-262,1);w.o=asleep?0:1;put(s,'bed','bed',BED.x,Y);s.layer.append(s.n.mum.g);
  const e=elly(s,asleep?BED.x+101:-110);if(asleep){Object.assign(e,{y:BED.y,r:-90,eye:0,lx:-60,ly:-100,rx:60,ry:-100});e.e.sh.style.display='none'}
  const b=put(s,'blanket','blanket',asleep?BED.x:BED.x+95,Y);if(!asleep){b.sx=.5;s.layer.insertBefore(b.g,e.g)}
  put(s,'dark','dark',0,0).o=asleep?.42:0;
  for(const k of [0,1]){const z=put(s,'z'+k,'zzz',0,0,1);z.o=0}s.dream=asleep;
  s.each=()=>{for(const k of [0,1]){const z=s.n['z'+k],q=(now*.45+k*.5)%1;z.x=BED.x-90+q*60;z.y=-190-q*110;z.s=.6+q*.7;z.o=s.dream&&!s.awake?Math.min(1,q*5,(1-q)*3):0}}}
function lampRoom(s,on){put(s,'room','room',0,0);put(s,'glow','glow',160,-235,1);s.layer.append(s.n.mum.g);elly(s,-60);put(s,'dark','dark',0,0);put(s,'lamp','lamp',160,Y,1);light(s,on,1)}
function light(s,on,ms=350){s.n.lamp.q('.shade').setAttribute('fill',on?'#ffe066':'#8a86a8');const d={o:on?0:.5},g={o:on?1:0};if(ms===1){Object.assign(s.n.dark,d);Object.assign(s.n.glow,g)}else{s.to(s.n.dark,d,ms);s.to(s.n.glow,g,ms)}}
function carScene(s,inside){put(s,'back','carback',84,Y);const e=elly(s,inside?64:-140);if(inside){e.y=-8;Object.assign(e,{rx:86,ry:-150,lx:20,ly:-150});e.e.sh.style.display='none'}put(s,'car','car',84,Y);if(!inside)s.layer.append(e.g)}
/* mum and the child hand in hand; both arms follow one point */
function joined(s){const m=s.n.mum,e=s.n.elly,j=s.join={y:-92};s.each=()=>{if(s.joinOff)return;Object.assign(m,reachTo(m,'r',-256,j.y));Object.assign(e,reachTo(e,'l',-244,j.y))};s.each()}

const ACTS={
  come:{set(s){const e=elly(s,200);e.y=-40;e.s=.34},touch:{tap:'elly'},
    async go(s){const e=s.n.elly,m=s.n.mum;e.pose({rx:80,ry:-270,open:1},200);await s.wait(250);m.pose({lx:-120,ly:-170,rx:120,ry:-170,open:1},300);await e.walkTo(m.x+108,1700,{y:Y+8,s:E});s.sfx('chime');s.burst('heart',m.x+50,-300,14);m.pose({rx:70,ry:-110,eye:0,ht:9},280);await e.pose({lx:-88,ly:-160,ht:-10,eye:0,open:1},280);await s.wait(900)}},
  go:{set(s){const f=put(s,'flag','flag',165,-26,.8);elly(s,-130)},touch:{tap:'flag'},
    async go(s){const e=s.n.elly;await e.pose({rx:140,ry:-200},200);e.pose({rx:104,ry:-100},300);await e.walkTo(108,1400,{y:-8,s:.62});yay(s,165,-190);s.to(s.n.flag,{r:12},120).then(()=>s.to(s.n.flag,{r:0},700,'bounce'));await e.cheer(1)}},
  sit:{set(s){put(s,'stool','stool',60,Y,1);elly(s,-125)},touch:{tap:'stool'},
    async go(s){const e=s.n.elly;await s.arc(e,60,-32,70,520);s.sfx('boing');s.to(s.n.stool,{sy:.86},90).then(()=>s.to(s.n.stool,{sy:1},500,'bounce'));
      await e.pose({by:28,flx:-58,fly:10,frx:58,fry:10,lx:-58,ly:-72,rx:58,ry:-72,sq:.94},260);s.burst('star',60,-300,8);await e.pose({ht:8,sq:1},300);await e.pose({ht:-8},300);e.pose({ht:0})}},
  stand:{set(s){put(s,'stool','stool',0,Y,1);const e=elly(s,0);e.y=-32;Object.assign(e,{by:28,flx:-58,fly:10,frx:58,fry:10,lx:-58,ly:-72,rx:58,ry:-72})},touch:{tap:'elly'},
    async go(s){const e=s.n.elly;await e.pose({sq:.85},180,'out');s.sfx('boing');e.pose({by:0,flx:-42,fly:-12,frx:42,fry:-12,sq:1.06},220);s.to(s.n.stool,{y:-30,s:.7,x:-150},600);await s.arc(e,60,Y,80,560);await e.pose({...up,sq:1,open:1,tx:50,ty:-70},260);s.burst('star',60,-330,12);s.sfx('chime')}},
  stop:{set(s){road(s,1);const l=put(s,'light','light',170,Y,.9);l.q('.red').setAttribute('fill','#ff4d4d')},touch:{tap:'light'},
    async go(s){const e=s.n.elly;s.sfx('skid');s.to(s,{speed:0},260,'out');e.walk=0;await e.pose({r:-13,rx:118,ry:-230,lx:-118,ly:-230,open:1},180);s.burst('crumb',-20,Y,8,.6);await e.pose({r:0},420,'bounce');s.burst('star',170,-170,8);await s.wait(300)}},
  walk:{set(s){road(s,0);const l=put(s,'light','light',170,Y,.9);l.q('.green').setAttribute('fill','#4be07a')},touch:{tap:'light'},
    async go(s){const e=s.n.elly;s.sfx('whoosh');s.burst('crumb',-60,Y,8,.6);e.walk=1;e.pose({r:9,open:1,tx:60,ty:-30},200);s.to(s,{speed:1},300);s.to(s.n.light,{x:-1100},1700,'in');await s.wait(1500);yay(s,40)}},
  give:{set(s){const e=elly(s,-10,present),g=put(s,'gift','gift',-10,-84,.8);g.hold(e,'m',0,18);s.n.mum.pose({lx:40,ly:-120,rx:120,ry:-110},1)},touch:{drag:'gift',to:'mum'},
    async go(s){const e=s.n.elly,g=s.n.gift,m=s.n.mum,h=m.hand('m');g.held=null;s.sfx('whoosh');e.pose({lx:-110,ly:-170,rx:60,ry:-110},300);await s.to(g,{x:h.x,y:h.y+18},450);g.hold(m,'m',0,18);m.pose({...present,open:1,eye:0},260);s.burst('heart',m.x+30,-330,12);s.sfx('chime');await e.cheer(1);await s.wait(300)}},
  take:{set(s){elly(s,10,{lx:-90,ly:-180,rx:20,ry:-170});const g=put(s,'gift','gift',0,0,.9);s.n.mum.pose({lx:50,ly:-110,rx:130,ry:-110},1);g.hold(s.n.mum,'m',14,22)},touch:{tap:'gift'},
    async go(s){const e=s.n.elly,g=s.n.gift;g.held=null;s.sfx('whoosh');s.to(g,{r:360},620);e.pose({...present},400);await s.arc(g,10,-80,90,620);g.r=0;g.hold(e,'m',0,18);s.burst('star',10,-130,16);s.sfx('chime');s.n.mum.rest();await e.pose({eye:0,open:1},150);await e.hop(60);await s.wait(300)}},
  open:{set(s){boxScene(s,false)},touch:{tap:'box,lid'},
    async go(s){const n=s.n;s.sfx('whoosh');s.to(n.lid,{r:130},600);s.arc(n.lid,170,Y+24,110,600).then(()=>{n.lid.r=-12});await s.wait(180);n.frog.o=1;s.sfx('boing');n.frog.pose({...up,open:1},300);await s.to(n.frog,{y:-46},420,'back');s.burst('star',70,-200,14);n.elly.pose({...up,open:1,tx:50,ty:-60},260);await s.wait(800)}},
  close:{set(s){boxScene(s,true);s.n.frog.dance=.4},touch:{tap:'lid,box'},
    async go(s){const n=s.n;n.frog.dance=0;n.frog.pose({rx:110,ry:-240},150);await s.wait(250);s.sfx('whoosh');s.to(n.lid,{r:0},420);s.arc(n.lid,70,-80,130,480);await s.wait(200);await s.to(n.frog,{y:60},240,'in');n.frog.o=0;await s.wait(60);s.sfx('thump');s.to(n.box,{sy:.9},80).then(()=>s.to(n.box,{sy:1},400,'bounce'));await n.elly.pose({...present,eye:0},250);s.burst('star',70,-110,8);await s.wait(400)}},
  pick:{set(s){elly(s,-60);put(s,'teddy','teddy',125,Y+22,1)},touch:{drag:'teddy',to:'elly'},
    async go(s){const e=s.n.elly,t=s.n.teddy;if(Math.abs(t.x-e.x)>120)await e.walkTo(45,450);await e.pose({by:18,ht:8,lx:20,ly:-60,rx:90,ry:-60},260);t.hold(e,'m',10,44);await s.wait(120);s.sfx('whoosh');await e.pose({by:0,ht:0,...up,lx:-72,rx:72,ly:-345,ry:-345,open:1},420);s.burst('heart',e.x,-360,8);s.sfx('chime');await s.wait(600)}},
  put:{set(s){const e=elly(s,-80,{lx:-72,rx:72,ly:-345,ry:-345});put(s,'mat','mat',135,Y+22,.9);put(s,'teddy','teddy',-80,-220,1)},touch:{drag:'teddy',to:'mat'},
    async go(s){const e=s.n.elly,t=s.n.teddy;e.pose({lx:-60,ly:-110,rx:120,ry:-110,ht:8},400);await s.to(t,{x:135,y:Y+20},520,'in');s.sfx('thump');s.to(t,{sy:.8},80).then(()=>s.to(t,{sy:1},500,'bounce'));s.burst('star',135,-20,10);await e.rest();await e.pose({eye:0,open:1},200);await s.wait(400)}},
  throw:{set(s){elly(s,-130,{rx:96,ry:-250});put(s,'ball','ball',-46,-208,.9)},touch:{tap:'ball,elly'},
    async go(s){const e=s.n.elly,b=s.n.ball;b.hold(e,'r',0,-20);await e.pose({r:-14,rx:-10,ry:-330},260,'out');e.pose({r:10,rx:150,ry:-190,open:1},140);await s.wait(70);s.sfx('whoosh');s.to(b,{r:720},1500,'lin');await s.arc(b,110,Y-10,190,650);s.sfx('boing');await s.arc(b,185,Y-10,70,380);s.sfx('boing');e.pose({r:0});await s.arc(b,215,Y-10,24,240);s.burst('star',200,-20,8);await e.cheer(1)}},
  catch:{set(s){elly(s,-10,{lx:-90,ly:-240,rx:90,ry:-240});const b=put(s,'ball','ball',150,-360,.9);s.each=()=>{if(!s.got){b.y=-330+Math.sin(now*3)*24;b.r+=2;b.x=Math.sin(now*1.3)*150}}},touch:{tap:'ball'},
    async go(s){s.got=true;const e=s.n.elly,b=s.n.ball;s.sfx('whoosh');e.pose({lx:-34,ly:-190,rx:34,ry:-190},420);await s.arc(b,e.x,-140,30,460);b.hold(e,'m',0,8);s.sfx('pop');e.pose({sq:.88},90).then(()=>e.pose({sq:1},300));s.burst('star',e.x,-160,14);await s.wait(250);await e.pose({ht:10,eye:0,open:1},220);s.sfx('chime');await s.wait(500)}},
  eat:{set(s){elly(s,-60);put(s,'plate','plate',135,Y+16,1);put(s,'banana','banana',135,Y-8,1.2)},touch:{drag:'banana',to:'elly'},
    async go(s){const e=s.n.elly,b=s.n.banana;e.pose({open:1,tx:90,ty:0},250);await s.to(b,{x:e.x+14,y:-146,r:-20},480);s.to(b,{s:0},700,'lin');for(let i=0;i<3;i++){s.sfx('crunch');s.burst('crumb',e.x,-140,5,.5);await e.pose({open:0},110,'out');await e.pose({open:1},110,'out')}await e.pose({open:0,eye:0,tx:22,ty:70,rx:50,ry:-130},260);s.burst('heart',e.x,-280,6);await s.wait(600)}},
  drink:{set(s){elly(s,-60);put(s,'glass','glass',135,Y+16,1.2)},touch:{drag:'glass',to:'elly'},
    async go(s){const e=s.n.elly,g=s.n.glass;e.pose({rx:92,ry:-120},300);await s.to(g,{x:e.x+78,y:-38},420);g.hold(e,'r',0,34);await sip(s,e,g,'r')}},
  wash:{set(s){const e=elly(s,0,present);put(s,'soap','soap',140,-20,1);s.m=[[-30,-104],[28,-98]].map(([x,y],i)=>s.add('d'+i,new Thing('<circle r="12" fill="#8b5e3c"/><circle cx="10" cy="6" r="6" fill="#8b5e3c"/>',x,y)))},touch:{rub:'hands',at:[0,-100],fx:'bubble',tool:'soap'},
    async go(s){const e=s.n.elly;s.to(s.n.soap,{x:0,y:-104},300);for(let i=0;i<5;i++){s.sfx(i%2?'pop':'splash');s.burst('bubble',0,-110,6);await e.pose({lx:-36+(i%2?26:-4),rx:36+(i%2?4:-26)},170,'io');for(const m of s.m)m.o=Math.max(0,1-i/3)}
      s.to(s.n.soap,{x:140,y:-20},300);await e.pose({lx:-120,ly:-230,rx:120,ry:-230,open:1},280);s.sfx('chime');s.burst('star',-100,-170,6);s.burst('star',100,-170,6);await s.wait(700)}},
  wipe:{set(s){elly(s,0,present);put(s,'towel','towel',150,-20,1);s.each=()=>{if(!s.dry&&Math.random()<.09)s.burst('drop',rnd(-40,40),-95,1,.15)}},touch:{rub:'hands',at:[0,-100],fx:'drop',tool:'towel'},
    async go(s){const e=s.n.elly,t=s.n.towel;await s.to(t,{x:0,y:-100},300);for(let i=0;i<5;i++){s.sfx('whoosh');s.to(t,{x:i%2?26:-26,r:i%2?10:-10},150);await e.pose({ht:i%2?5:-5},160,'io')}s.dry=true;s.to(t,{x:150,y:-20,r:0},350);await e.pose({ht:0,lx:-120,ly:-230,rx:120,ry:-230,open:1},280);s.sfx('chime');s.burst('star',0,-190,14);await s.wait(700)}},
  shoeon:{set(s){elly(s,-60).shoes(false);put(s,'boots','boots',145,Y+20,.85)},touch:{drag:'boots',to:'elly'},
    async go(s){const e=s.n.elly,b=s.n.boots;e.pose({by:10,ht:6},200);await s.to(b,{x:e.x,y:Y+4},420);b.o=0;e.shoes(true);s.sfx('pop');s.burst('star',e.x,0,10);await e.rest(200);for(let i=0;i<4;i++){s.sfx('thump');await e.pose(i%2?{fly:-50,ht:-6}:{fry:-50,ht:6},130,'out');await e.pose({fly:-12,fry:-12},130,'in')}await e.cheer(1)}},
  shoeoff:{set(s){elly(s,-20).shoes(true);put(s,'mat','mat',165,Y+22,.7)},touch:{tap:'elly'},
    async go(s){const e=s.n.elly;await e.pose({by:14,lx:-70,ly:-40,rx:70,ry:-40},260);await e.pose({by:0,ly:-150,ry:-150},120,'out');e.shoes(false);const b=put(s,'boots','boots',e.x,Y,.85);s.sfx('pop');s.to(b,{r:360},620);await s.arc(b,165,Y+14,150,620);b.r=0;s.sfx('thump');e.rest(200);for(let i=0;i<4;i++)await e.pose({frx:i%2?42:62,flx:i%2?-42:-62},140,'io');s.burst('heart',e.x,-250,6);s.sfx('giggle');await s.wait(400)}},
  more:{set(s){elly(s,-80,{rx:80,ry:-130,lx:-60,ly:-130,mood:.2});put(s,'plate','plate',-70,-78,.9);put(s,'jar','jar',150,Y+14,1.05)},touch:{tap:'jar'},
    async go(s){const e=s.n.elly;for(let i=0;i<4;i++){s.to(s.n.jar,{r:-14},90).then(()=>s.to(s.n.jar,{r:0},260,'bounce'));s.sfx('pop');const c=put(s,'c'+i+now,'cookie',140,-80,.8);s.to(c,{r:360},420);await s.arc(c,-92+(i%2)*40,-92-Math.floor(i/2)*30,110,430);s.sfx('note',i);e.pose({mood:1,open:1},120)}await e.pose({eye:0,ht:8},200);s.burst('heart',-80,-280,8);await s.wait(600)}},
  done:{set(s){elly(s,-60,{lx:-40,ly:-120,rx:40,ry:-120});put(s,'plate','plate',130,Y+10,1);[[108,Y],[146,Y+4],[128,Y-6]].forEach(([x,y],i)=>s.add('k'+i,new Thing(BITS.crumb(),x,y,1.3)))},touch:{tap:'plate'},
    async go(s){const e=s.n.elly;for(let i=0;i<2;i++){s.sfx('thump');await e.pose({lx:-20,rx:60,sq:.96,eye:0},170,'io');await e.pose({lx:-60,rx:20,sq:1},170,'io')}for(let i=0;i<3;i++)s.to(s.n['k'+i],{s:0},200);s.sfx('whoosh');s.to(s.n.plate,{r:360},700,'lin');await s.arc(s.n.plate,320,-60,170,700);await e.pose({lx:-150,ly:-170,rx:150,ry:-170,open:1},250);yay(s,-60);await s.wait(600)}},
  help:{set(s){put(s,'tree','tree',130,Y-10,1.05);elly(s,-95,{mood:-.6,rx:104,ry:-300,lx:-90,ly:-270});put(s,'balloon','balloon',100,-300,.85);s.n.balloon.r=8},touch:{drag:'balloon',to:'elly'},
    async go(s){const e=s.n.elly,b=s.n.balloon;s.sfx('whoosh');s.to(b,{r:0},400);e.pose({rx:112,ry:-190},500);await s.to(b,{x:0,y:-256},600);b.hold(e,'r',0,-118);s.burst('star',0,-256,12);s.sfx('chime');await e.pose({mood:1,open:1,lx:-120,ly:-230},220);await e.hop(60);await s.wait(300)}},
  can:{set(s){elly(s,0,{by:14,lx:-80,ly:-40,rx:80,ry:-40});put(s,'weight','weight',0,Y-14,.95)},touch:{tap:'weight,elly'},
    async go(s){const e=s.n.elly,w=s.n.weight;w.hold(e,'m',0,0);for(let i=0;i<3;i++){await e.pose({r:3},70,'out');await e.pose({r:-3},70,'out')}await e.pose({r:0,by:0,ly:-190,ry:-190,eye:0},400,'io');s.sfx('whoosh');await e.pose({ly:-385,ry:-385,lx:-112,rx:112,eye:1,open:1},420);s.sfx('win');s.burst('star',0,-370,18);for(let i=0;i<3;i++)await e.pose({r:i%2?4:-4},200,'io');await e.pose({r:0},150)}},
  happy:{set(s){elly(s,0)},touch:{tap:'elly'},
    async go(s){const e=s.n.elly;e.pose({lx:-120,ly:-250,rx:120,ry:-250,tx:60,ty:-60,open:1,eye:0},250);e.dance=1;s.n.mum.dance=.8;for(let i=0;i<6;i++){s.sfx('note',[0,2,4,2,5,7][i]);s.burst(i%2?'heart':'note',rnd(-130,130),rnd(-330,-200),4,.7);await s.wait(280)}e.dance=s.n.mum.dance=0;await e.pose({ht:0},100)}},
  sad:{set(s){elly(s,0,{mood:-1,ht:9,hd:12,lx:-78,ly:-80,rx:78,ry:-80,tx:4,ty:84});put(s,'cloud','cloud',0,-372,1);s.each=()=>{if(!s.sun&&Math.random()<.16)s.burst('drop',rnd(-60,60),-340,1,.1)}},touch:{tap:'elly',hug:1},
    async go(s,byHer){const e=s.n.elly;for(let i=0;i<2;i++){await e.pose({ht:-7},420,'io');s.burst('drop',e.x+(i?28:-28),-190,3,.3);await e.pose({ht:9},420,'io')}
      if(byHer){await s.n.mum.walkTo(-118,750);s.n.mum.pose({rx:104,ry:-112,ht:8,eye:0},300);s.sun=1;s.sfx('chime');s.to(s.n.cloud,{x:340,o:0},800);s.burst('heart',0,-240,14);await e.pose({mood:1,ht:0,hd:0,lx:-34,ly:-160,rx:34,ry:-160,eye:0},420);await s.wait(700)}}},
  yes:{set(s){elly(s,-20);const c=put(s,'cookie','cookie',0,0,1.2);s.n.mum.pose({rx:140,ry:-112},1);c.hold(s.n.mum,'r',12,-14)},touch:{tap:'cookie'},
    async go(s){const e=s.n.elly,c=s.n.cookie;for(let i=0;i<3;i++){await e.pose({hd:16},130,'io');await e.pose({hd:-4},130,'io')}e.pose({hd:0,lx:-78,ly:-180},300);c.held=null;s.sfx('whoosh');await s.arc(c,-86,-126,40,420);c.hold(e,'l',0,-8);s.n.mum.rest();s.burst('heart',-40,-260,10);for(let i=0;i<3;i++){await e.pose({lx:-20,ly:-196,open:1},150,'io');s.sfx('crunch');s.burst('crumb',-30,-140,4,.4);c.s*=.7;await e.pose({lx:-46,ly:-180,open:0},150,'io')}c.o=0;await e.pose({eye:0,open:1},200);await s.wait(500)}},
  no:{set(s){elly(s,-20);const b=put(s,'broc','broccoli',0,0,1.3);s.n.mum.pose({rx:140,ry:-112},1);b.hold(s.n.mum,'r',10,-24)},touch:{tap:'broc'},
    async go(s){const e=s.n.elly,m=s.n.mum;e.pose({lx:-92,ly:-200,mood:.4},220);for(let i=0;i<4;i++){s.sfx('note',i%2?2:0);await e.pose({ht:i%2?12:-12,lx:i%2?-74:-108},210,'io')}e.pose({ht:0,mood:1,lx:-60,ly:-120},220);await m.pose({rx:78,ry:-92,ht:7},350);await m.pose({ht:0},250);await s.wait(400)}},
  brush:{set(s){elly(s,0,{open:.8,tx:86,ty:-20});put(s,'brushy','brush',140,-60,.9)},touch:{rub:'mouth',at:[0,-145],fx:'bubble',tool:'brushy'},
    async go(s){const e=s.n.elly,b=s.n.brushy;await s.to(b,{x:20,y:-136},300);for(let i=0;i<6;i++){s.sfx(i%2?'pop':'whoosh');s.burst('bubble',0,-142,4,.6);await s.to(b,{x:i%2?26:-6},140)}await s.to(b,{x:140,y:-60},300);await e.pose({open:1,eye:0,tx:70,ty:-60},220);s.sfx('chime');s.burst('star',0,-160,12);await s.wait(600)}},
  face:{set(s){elly(s,0).mud(true);put(s,'sponge','sponge',150,-30,1)},touch:{rub:'face',at:[0,-200],fx:'drop',tool:'sponge'},
    async go(s){const e=s.n.elly,p=s.n.sponge;await s.to(p,{x:-50,y:-230},300);for(let i=0;i<5;i++){s.sfx('splash');s.burst('drop',p.x,p.y,5,.6);s.burst('bubble',p.x,p.y,3,.6);await s.to(p,{x:i%2?-46:46,y:-230+i*20},190);e.e.mud.firstChild?.remove();e.e.mud.firstChild?.remove()}e.mud(false);s.to(p,{x:150,y:-30},300);await e.pose({open:1,eye:0,tx:60,ty:-60},220);s.sfx('chime');s.burst('star',0,-240,14);await s.wait(600)}},
  toys:{set(s){elly(s,-140);put(s,'back','boxback',120,Y+22,1.05);put(s,'teddy','teddy',10,Y+34,.75);put(s,'ball2','ball',-60,Y+22,.7);put(s,'box','box',120,Y+22,1.05)},touch:{drag:'teddy',to:'box'},
    async go(s){const n=s.n,l=s.layer;s.sfx('whoosh');n.elly.pose({rx:140,ry:-170},200);l.insertBefore(n.teddy.g,n.box.g);await s.arc(n.teddy,96,-20,60,480);s.sfx('pop');s.to(n.box,{sy:.92},80).then(()=>s.to(n.box,{sy:1},400,'bounce'));l.insertBefore(n.ball2.g,n.box.g);await s.arc(n.ball2,146,-72,120,560);s.sfx('pop');s.burst('star',120,-120,14);await n.elly.cheer(1)}},
  book:{set(s){elly(s,-120);put(s,'shelf','shelf',120,Y,1);put(s,'book','book',116,-62,.78)},touch:{tap:'book,shelf'},
    async go(s){const e=s.n.elly,b=s.n.book;e.pose({rx:140,ry:-140},250);s.sfx('whoosh');await s.to(b,{x:60,y:-110,s:1.1},380,'back');e.pose({lx:-20,ly:-130,rx:96,ry:-130},300);await s.to(b,{x:-84,y:-84,sx:.1},380);b.o=0;const o=put(s,'ob','openbook',-84,-84,.95);o.sx=.1;s.sfx('pop');await s.to(o,{sx:1},300,'back');s.burst('star',-84,-110,12);s.burst('note',-84,-110,6);s.sfx('chime');await e.pose({ht:6,hd:12,eye:0},250);await s.wait(600)}},
  water:{set(s){elly(s,10,{lx:-116,ly:-130});const g=put(s,'glass','glass',-90,-46,1.1);g.q('.w').setAttribute('transform','scale(1,.02)');const j=put(s,'jug','jug',0,0,.9);j.sx=-1;s.n.mum.pose({rx:112,ry:-86},1);j.hold(s.n.mum,'r',36,40)},touch:{tap:'jug'},
    async go(s){const j=s.n.jug,g=s.n.glass,w=g.q('.w'),m=s.n.mum;j.held=null;m.pose(reachTo(m,'r',-232,-150),450);await s.to(j,{x:-182,y:-124,r:40},480);const l={k:.02,fn:()=>w.setAttribute('transform',`scale(1,${l.k})`)};const p=s.to(l,{k:1},1000,'lin');for(let i=0;i<7;i++){s.burst('drop',-96,-126,2,.12);if(i%2)s.sfx('splash');await s.wait(130)}await p;m.pose({rx:112,ry:-86},450);s.to(j,{x:-240,y:-79,r:0},450);s.sfx('chime');s.burst('star',-90,-90,10);await s.n.elly.pose({open:1,eye:0},220);await s.wait(600)}},
  here:{set(s){elly(s,20,{lx:-100,ly:-160});const g=put(s,'glass','glass',0,0,1.15);s.n.mum.pose({rx:134,ry:-100},1);g.hold(s.n.mum,'r',4,34)},touch:{drag:'glass',to:'elly'},
    async go(s){const g=s.n.glass,e=s.n.elly;g.held=null;s.sfx('whoosh');await s.to(g,{x:-65,y:-72},420);s.n.mum.rest();g.hold(e,'l',0,34);await sip(s,e,g,'l')}},
  hand:{set(s){elly(s,140);s.n.mum.pose({rx:128,ry:-52},1)},touch:{drag:'elly',to:'mum'},
    async go(s){const e=s.n.elly,m=s.n.mum;await e.walkTo(-160,600,{y:Y});const j={y:-92,fn(){Object.assign(m,reachTo(m,'r',-256,j.y));Object.assign(e,reachTo(e,'l',-244,j.y))}};j.fn();s.sfx('pop');s.burst('heart',-250,-120,12);s.sfx('chime');for(let i=0;i<6;i++){m.pose({r:i%2?-3:3},270,'io');e.pose({r:i%2?3:-3},270,'io');await s.to(j,{y:i%2?-78:-138},270,'io')}m.r=e.r=0}},
  comein:{set(s){indoors(s,true);const e=elly(s,140);e.y=-6;e.s=.55;s.layer.append(s.n.door.g)},touch:{tap:'elly,hole'},
    async go(s){const e=s.n.elly,m=s.n.mum;e.pose({lx:-112,ly:-250,open:1},200);m.pose({lx:-120,ly:-190,rx:130,ry:-190,open:1},300);s.layer.append(e.g);await e.walkTo(-70,1300,{y:Y,s:E});s.sfx('whoosh');await s.to(s.n.door,{sx:1},420);s.sfx('thump');s.burst('heart',-120,-280,12);s.sfx('chime');await e.cheer(1)}},
  goout:{set(s){indoors(s,true);elly(s,-110)},touch:{tap:'hole,door'},
    async go(s){const e=s.n.elly;await e.pose({rx:140,ry:-200},200);await e.walkTo(140,1200,{y:-6,s:.55});s.burst('star',140,-150,12);s.sfx('chime');for(let i=0;i<3;i++){await e.pose({rx:120,ry:-260,open:1},180,'io');await e.pose({rx:80,ry:-285},180,'io')}await s.wait(400)}},
  inside:{set(s){s.layer.prepend(put(s,'house','house',-345,Y-4,1).g);put(s,'cloud','cloud',130,-352,1);elly(s,130,{mood:-.4,lx:-60,ly:-280,rx:60,ry:-280});s.each=()=>{if(!s.dry&&Math.random()<.25)s.burst('drop',130+rnd(-70,70),-318,1,.1)}},touch:{tap:'elly'},
    async go(s){const e=s.n.elly,m=s.n.mum;m.pose({rx:140,ry:-190,open:1},250);for(let i=0;i<3;i++)s.wait(i*300).then(()=>s.sfx('splash'));e.pose({mood:1,open:1},200);await e.walkTo(-268,1300,{y:Y+6});s.dry=true;m.pose({rx:72,ry:-110,eye:0,ht:9},260);await e.pose({lx:-88,ly:-160,ht:-10,eye:0},260);s.burst('heart',-320,-300,14);s.sfx('chime');s.to(s.n.cloud,{x:420,o:0},900);await s.wait(900)}},
  wake:{set(s){bedroom(s,true)},touch:{tap:'elly,blanket'},
    async go(s){const e=s.n.elly;s.awake=true;s.to(s.n.dark,{o:0},700);s.to(s.n.wday,{o:1},700);s.sfx('chime');for(const k of [0,1])s.n['z'+k].o=0;await e.pose({eye:1,open:1},250);await s.wait(250);s.sfx('whoosh');s.to(s.n.blanket,{x:120,sx:.5},450);s.layer.append(e.g);s.to(e,{r:0},560);await s.arc(e,-30,Y+16,90,620);s.sfx('boing');await e.pose({lx:-95,ly:-300,rx:95,ry:-300,eye:0,open:1},350);await s.wait(400);await e.pose({eye:1,...up},200);s.burst('star',-30,-330,14);await s.wait(500);await e.rest()}},
  sleep:{set(s){bedroom(s,false)},touch:{tap:'bed,blanket'},
    async go(s){const e=s.n.elly;await e.pose({eye:0,open:1,lx:-30,ly:-200},350);await s.wait(300);s.sfx('whoosh');s.to(e,{r:-90},560);await s.arc(e,BED.x+101,BED.y,110,640);s.layer.append(s.n.blanket.g,s.n.dark.g,s.n.z0.g,s.n.z1.g);s.to(s.n.blanket,{x:BED.x,sx:1},420);e.pose({open:0,eye:0,lx:-60,ly:-100,rx:60,ry:-100},300);s.to(s.n.dark,{o:.42},900);s.to(s.n.wday,{o:0},900);[0,2,1,0].forEach((n,i)=>s.wait(i*380).then(()=>s.sfx('note',[4,2,1,0][i])));s.dream=true;await s.wait(1900)}},
  puton:{set(s){elly(s,-50);put(s,'hat','hat',145,Y+4,1)},touch:{drag:'hat',to:'elly'},
    async go(s){const e=s.n.elly,h=s.n.hat;s.sfx('whoosh');await e.pose({lx:-80,ly:-270,rx:80,ry:-270},250);const p=e.hand('head');await s.to(h,{x:p.x,y:p.y,r:0},420);h.hold(e,'head');s.sfx('pop');e.pose({sq:.92},90).then(()=>e.pose({sq:1},400,'bounce'));s.burst('star',e.x,-330,14);s.sfx('chime');await e.pose({ht:7,open:1},250);await e.pose({ht:-7,rx:120,ry:-200},300);await e.pose({ht:0},250);await s.wait(300)}},
  takeoff:{set(s){elly(s,-30);put(s,'mat','mat',160,Y+22,.8);put(s,'hat','hat').hold(s.n.elly,'head')},touch:{tap:'hat'},
    async go(s){const e=s.n.elly,h=s.n.hat;await e.pose({lx:-76,ly:-300,rx:76,ry:-300},250);s.sfx('pop');h.held=null;s.to(h,{r:360},700);e.pose({rx:140,ry:-220,open:1},300);await s.arc(h,160,Y+12,130,700);h.r=0;s.sfx('thump');s.burst('star',160,-20,10);await e.rest();for(let i=0;i<4;i++)await e.pose({ht:i%2?-9:9},130,'io');s.sfx('giggle');await e.pose({ht:0,eye:0,open:1},200);await s.wait(400)}},
  hot:{set(s){put(s,'stool','stool',130,Y,1);put(s,'bowl','bowl',130,Y-72,1);elly(s,-70);s.each=()=>{if(!s.cool&&Math.random()<.13)s.burst('puff',130+rnd(-30,30),-95,1,.22)}},touch:{tap:'bowl'},
    async go(s){const e=s.n.elly;await e.pose({...reachTo(e,'r',88,-96),open:0},350);s.sfx('skid');s.burst('puff',120,-100,8,.7);await e.pose({rx:96,ry:-215,lx:-96,ly:-215,open:1,mood:-.3},130);for(let i=0;i<5;i++)await e.pose({rx:i%2?80:116,ry:-230},110,'io');for(let i=0;i<3;i++){s.sfx('whoosh');s.n.mum.pose({ht:6,open:.5},200);await e.pose({ht:8,open:.35,mood:0},260);s.burst('puff',130,-110,4,.9);await e.pose({ht:0},200)}s.cool=true;s.n.mum.pose({ht:0,open:0});await e.pose({mood:1,eye:0,rx:74,ry:-92},250);s.burst('heart',e.x,-280,8);await s.wait(400)}},
  cold:{set(s){elly(s,-30,{rx:104,ry:-150});put(s,'ice','icecream',0,0,1.15).hold(s.n.elly,'r',0,-12)},touch:{tap:'ice'},
    async go(s){const e=s.n.elly;await e.pose({rx:52,ry:-172,open:1},300);s.sfx('pop');await e.pose({open:.3},200);await e.pose({rx:104,ry:-150,eye:0,open:.8,lx:-40,ly:-150},180);for(let i=0;i<10;i++){if(i%3===0)s.sfx('note',7);await e.pose({r:i%2?3:-3,ht:i%2?-4:4},60,'io')}s.burst('bubble',e.x,-230,10,.7);await e.pose({r:0,ht:0,eye:1,open:1},200);s.sfx('giggle');s.burst('heart',e.x,-300,8);await s.wait(500)}},
  putin:{set(s){elly(s,-90);put(s,'back','bagback',140,Y+14,1.1);put(s,'book','book',10,Y-20,.7);put(s,'bag','bag',140,Y+14,1.1)},touch:{drag:'book',to:'bag'},
    async go(s){const n=s.n;n.elly.pose({rx:140,ry:-190},250);s.layer.insertBefore(n.book.g,n.bag.g);s.sfx('whoosh');await s.arc(n.book,140,-130,60,480);await s.to(n.book,{y:-40},260,'in');s.sfx('thump');s.to(n.bag,{sy:.9},80).then(()=>s.to(n.bag,{sy:1},420,'bounce'));s.burst('star',140,-130,12);await n.elly.cheer(1)}},
  takeout:{set(s){elly(s,-90);put(s,'back','bagback',140,Y+14,1.1);put(s,'teddy','teddy',140,-10,.75);put(s,'bag','bag',140,Y+14,1.1)},touch:{tap:'bag,teddy'},
    async go(s){const n=s.n,e=n.elly,t=n.teddy;e.pose({rx:140,ry:-170},250);s.sfx('whoosh');await s.to(t,{y:-150},420,'back');s.layer.append(t.g);e.pose({lx:-34,ly:-150,rx:34,ry:-150},420);await s.arc(t,e.x,-60,70,520);t.hold(e,'m',0,44);s.sfx('chime');s.burst('heart',e.x,-300,14);await e.pose({eye:0,open:1,ht:8},220);await e.hop(50);await s.wait(300)}},
  turnon:{set(s){lampRoom(s,false)},touch:{tap:'lamp'},
    async go(s){const e=s.n.elly;await e.pose(reachTo(e,'r',132,-128),350);s.sfx('pop');light(s,true);s.sfx('chime');s.burst('star',140,-240,14);await e.pose({...up,open:1},260);await s.wait(700)}},
  turnoff:{set(s){lampRoom(s,true)},touch:{tap:'lamp'},
    async go(s){const e=s.n.elly;await e.pose(reachTo(e,'r',132,-128),350);s.sfx('pop');light(s,false);await e.rest();for(let i=0;i<3;i++){s.sfx('note',[4,2,0][i]);await s.wait(260)}await e.pose({eye:0,open:1},220);await s.wait(400)}},
  getin:{set(s){carScene(s,false)},touch:{tap:'car'},
    async go(s){const n=s.n,e=n.elly;s.layer.insertBefore(e.g,n.car.g);s.sfx('boing');await s.arc(e,64,-8,120,640);s.sfx('thump');s.to(n.car,{sy:.92},80).then(()=>s.to(n.car,{sy:1},400,'bounce'));await e.pose({rx:86,ry:-150,lx:20,ly:-150,open:1},200);s.sfx('trumpet');await s.wait(450);for(let i=0;i<8;i++){const d=i%2?-5:5;for(const k of [n.car,n.back])s.to(k,{y:Y+d},110);s.to(e,{y:-8+d,x:64+i*3},110);s.to(n.car,{x:84+i*3},110);s.to(n.back,{x:84+i*3},110);if(i%2)s.burst('puff',-70,0,2,.5);await s.wait(125)}s.sfx('chime');s.burst('star',100,-280,12);await s.wait(400)}},
  getout:{set(s){carScene(s,true)},touch:{tap:'elly,car'},
    async go(s){const n=s.n,e=n.elly;await e.pose({...up,open:1},200);s.layer.append(e.g);s.sfx('boing');await s.arc(e,-110,Y+8,130,700);s.sfx('thump');s.to(n.car,{sy:1.06},90).then(()=>s.to(n.car,{sy:1},400,'bounce'));s.burst('star',-110,10,12);await e.cheer(1)}},
  letgo:{set(s){elly(s,-160);joined(s)},touch:{tap:'elly'},
    async go(s){const e=s.n.elly,m=s.n.mum;for(let i=0;i<3;i++)await s.to(s.join,{y:i%2?-138:-78},260,'io');s.joinOff=true;s.sfx('pop');s.burst('star',-250,-110,12);m.rest();e.pose({lx:-120,ly:-240,rx:120,ry:-240,open:1},220);await e.walkTo(110,1000);s.sfx('whoosh');await s.to(e,{r:360},600);e.r=0;s.sfx('chime');s.burst('confetti',110,-300,14);m.pose({rx:110,ry:-260,open:1},220);await e.cheer(1)}},
  outside:{set(s){put(s,'room','room',0,0);put(s,'hole','doorhole',95,0,1);const d=put(s,'door','door',31,0,1);s.layer.append(s.n.mum.g);elly(s,-130)},touch:{tap:'door,hole'},
    async go(s){const e=s.n.elly;s.sfx('whoosh');await s.to(s.n.door,{sx:.08},600);s.burst('star',95,-150,12);await e.walkTo(95,900,{s:.55,y:-6});s.sfx('chime');s.to(s.n.door,{o:0},500);s.to(s.n.hole,{o:0},500);s.to(e,{s:E,y:Y,x:0},700);await s.to(s.n.room,{o:0},700);await Promise.all([e.cheer(1),s.n.mum.cheer(1)]);s.burst('confetti',0,-330,16)}}
};
/* running along a fence, for stop and go */
function road(s,speed){s.speed=speed;const f=Array.from({length:15},(_,i)=>put(s,'post'+i,'post',-750+i*100,-34,.9));s.layer.append(s.n.mum.g);elly(s,-50).walk=speed;
  const m=s.n.mum;m.walk=speed;
  if(speed)Object.assign(s.n.elly,{r:7});
  s.each=dt=>{for(const p of f){p.x-=s.speed*330*dt;if(p.x<-800)p.x+=1500}s.n.mum.walk=s.speed>.3?1:0}}

/* ---------- the stories: who speaks, how the other one answers ---------- */
const BABY_SAYS=new Set(['more','done','help','can','happy','sad','yes','no','water','hot','cold']);
/* first answer comes while it happens, second when it is finished */
const ANSWERS={comein:['coming2','hug'],goout:['okay2','yay'],inside:['coming2','hug'],wake:['okay2','yay'],sleep:['okay2',''],puton:['okay2','did2'],takeoff:['okay2','did2'],hot:['mwait',''],cold:['mcold','yummy'],putin:['okay2','did2'],takeout:['okay2','wow'],turnon:['okay2','wow'],turnoff:['okay2','did2'],getin:['okay2','yay'],getout:['okay2','did2'],letgo:['okay2','yay'],
  come:['coming2','hug'],go:['okay2','did2'],sit:['okay2','did2'],stand:['okay2','did2'],stop:['okay2','well'],walk:['okay2','yay'],give:['gave2','thanksb'],take:['thanks2',''],open:['okay2','wow'],close:['okay2','did2'],pick:['okay2','did2'],put:['okay2','well'],throw:['okay2','yay'],catch:['okay2','did2'],eat:['okay2','yummy'],drink:['okay2','yummy'],wash:['okay2','did2'],wipe:['okay2','did2'],shoeon:['okay2','did2'],shoeoff:['okay2','did2'],
  more:['mhere','thanks2'],done:['well',''],help:['mhelp2','thanks2'],can:['mcan','did2'],happy:['mhappy','yay'],sad:['hug','thanks2'],yes:['mhere','yummy'],no:['mok',''],brush:['okay2','did2'],face:['okay2','did2'],toys:['okay2','did2'],book:['okay2','wow'],water:['mhere','thanks2'],here:['thanks2','yummy'],hand:['okay2','yay'],outside:['yay','']};
const TALK_BABY=new Set(['okay2','coming2','did2','gave2','thanks2','yummy','wow','yay','hibaby']);
const MX=-385;
function stageScene(s,id){
  s.add('mum',new Person('mamma',MX,Y,.98));ACTS[id].set(s)}
/* Pappa or Chetta runs in to cheer */
let turn=0;
async function visitor(s){const k=turn++%2?'pappa':'chetta',v=s.add('guest',new Person(k,470,Y+26,k==='pappa'?.86:.84));await v.walkTo(186,750);await v.cheer(2)}
function frame(s,W,cx=0,max=1){const k=Math.min(max,W/735);s.g.setAttribute('transform',`translate(${cx+107*k},${14}) scale(${k})`)}
/* mum shows what she means with her hands while she talks */
async function gesture(m,id){
  if(['give','take','yes','no','water','here','hand','letgo'].includes(id)||m.walk)return;
  if(id==='come'||id==='comein'||id==='inside'){for(let i=0;i<3;i++){await m.pose({rx:150,ry:-230},240,'io');await m.pose({rx:84,ry:-190},240,'io')}}
  else if(id==='go'||id==='goout'||id==='outside'){await m.pose({rx:178,ry:-205},300);await m.scene.wait(900)}
  else{for(let i=0;i<2;i++){await m.pose({rx:130,ry:-215,ht:5},260,'io');await m.pose({rx:116,ry:-180,ht:0},260,'io')}}
  m.rest()}
