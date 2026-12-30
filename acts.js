'use strict';
/* One little scene per phrase: set() prepares it, touch says what Ema does, go() is what happens. Keep things within x -240..240, y -420..60. */
const E=.85, Y=30;
const elly=(s,x=0,o={})=>Object.assign(s.add('elly',new Actor('elly',x,Y,E)),o);
const pal=(s,skin,x,o={})=>Object.assign(s.add('pal',new Actor(skin,x,Y,.62)),o);
const put=(s,n,art,x,y,k=1)=>s.add(n,thing(art,x,y,k));
const yay=(s,x=0,y=-330)=>{s.sfx('chime');s.burst('confetti',x,y,14)};
const reach={lx:-70,ly:-190,rx:70,ry:-190};      // hands together in front
const present={lx:-36,ly:-150,rx:36,ry:-150};
const up={lx:-105,ly:-290,rx:105,ry:-290};

/* a box opening, shared by open, close */
function boxScene(s,open){
  put(s,'back','boxback',70,Y+20,1.1);const f=s.add('frog',new Actor(pick(['frog','chick','bunny']),70,open?-24:60,.44));
  f.e.sh.style.display='none';f.o=open?1:0;put(s,'box','box',70,Y+20,1.1);put(s,'lid','lid',open?170:70,open?Y+24:-80,1.05);if(open)s.n.lid.r=-12;
  const e=elly(s,-120);e.pose({rx:112,ry:-150},1);return e}

const ACTS={
  come:{set(s){const e=elly(s,150);e.y=-40;e.s=.32},touch:{tap:'elly'},
    async go(s){const e=s.n.elly;e.pose({ry:-280,open:1},200);await s.wait(250);await e.walkTo(0,1500,{y:Y+14,s:1.02});s.sfx('trumpet');s.burst('heart',0,-250,8);await e.pose({lx:-150,ly:-190,rx:150,ry:-190,tx:60,ty:-60,open:1,eye:0},260);await s.wait(700)}},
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
    async go(s){const e=s.n.elly;s.sfx('whoosh');s.burst('crumb',-60,Y,8,.6);e.walk=1;e.pose({r:9,open:1,tx:60,ty:-30},200);s.to(s,{speed:1},300);s.to(s.n.light,{x:-360},900,'in');await s.wait(1500);yay(s,40)}},
  give:{set(s){const p=pal(s,'bunny',-150,present);elly(s,95,{lx:-116,ly:-170,rx:20,ry:-170});put(s,'gift','gift',-150,-70,.8);s.n.gift.x=-150},touch:{drag:'gift',to:'elly'},
    async go(s){const e=s.n.elly,g=s.n.gift;s.sfx('whoosh');s.n.pal.rest();await s.to(g,{x:72,y:-112},420);s.burst('heart',80,-260,10);s.sfx('chime');e.pose({...present,open:1,eye:0},250);g.x=95;g.hold(e,'m',0,16);await e.hop(45);await s.wait(300)}},
  take:{set(s){elly(s,-70,{lx:-30,ly:-160,rx:80,ry:-160});put(s,'gift','gift',-48,-84,.8)},touch:{tap:'gift'},
    async go(s){const g=s.n.gift;s.sfx('whoosh');s.to(g,{r:360},700);s.n.elly.pose({rx:140,ry:-190,open:1},250);await s.to(g,{x:90,y:10,s:2},700,'back');s.burst('star',90,-80,16);s.sfx('win');await s.to(g,{sy:.85},120);await s.to(g,{sy:1},500,'bounce')}},
  open:{set(s){boxScene(s,false)},touch:{tap:'box,lid'},
    async go(s){const n=s.n;s.sfx('whoosh');s.to(n.lid,{r:130},600);s.arc(n.lid,170,Y+24,110,600).then(()=>{n.lid.r=-12});await s.wait(180);n.frog.o=1;s.sfx('boing');n.frog.pose({...up,open:1},300);await s.to(n.frog,{y:-46},420,'back');s.burst('star',70,-200,14);n.elly.pose({...up,open:1,tx:50,ty:-60},260);await s.wait(800)}},
  close:{set(s){boxScene(s,true);s.n.frog.dance=.4},touch:{tap:'lid,box'},
    async go(s){const n=s.n;n.frog.dance=0;n.frog.pose({rx:110,ry:-240},150);await s.wait(250);s.sfx('whoosh');s.to(n.lid,{r:0},420);s.arc(n.lid,70,-80,130,480);await s.wait(200);await s.to(n.frog,{y:60},240,'in');n.frog.o=0;await s.wait(60);s.sfx('thump');s.to(n.box,{sy:.9},80).then(()=>s.to(n.box,{sy:1},400,'bounce'));await n.elly.pose({...present,eye:0},250);s.burst('star',70,-110,8);await s.wait(400)}},
  pick:{set(s){elly(s,-60);put(s,'teddy','teddy',125,Y+22,1)},touch:{drag:'teddy',to:'elly'},
    async go(s){const e=s.n.elly,t=s.n.teddy;if(Math.abs(t.x-e.x)>120)await e.walkTo(45,450);await e.pose({by:18,ht:8,lx:20,ly:-60,rx:90,ry:-60},260);t.hold(e,'m',10,44);await s.wait(120);s.sfx('whoosh');await e.pose({by:0,ht:0,...up,lx:-46,rx:46,ly:-345,ry:-345,open:1},420);s.burst('heart',e.x,-360,8);s.sfx('chime');await s.wait(600)}},
  put:{set(s){const e=elly(s,-80,{lx:-46,rx:46,ly:-345,ry:-345});put(s,'mat','mat',135,Y+22,.9);put(s,'teddy','teddy',-80,-220,1)},touch:{drag:'teddy',to:'mat'},
    async go(s){const e=s.n.elly,t=s.n.teddy;e.pose({lx:-60,ly:-110,rx:120,ry:-110,ht:8},400);await s.to(t,{x:135,y:Y+20},520,'in');s.sfx('thump');s.to(t,{sy:.8},80).then(()=>s.to(t,{sy:1},500,'bounce'));s.burst('star',135,-20,10);await e.rest();await e.pose({eye:0,open:1},200);await s.wait(400)}},
  throw:{set(s){elly(s,-130,{rx:96,ry:-250});put(s,'ball','ball',-46,-208,.9)},touch:{tap:'ball,elly'},
    async go(s){const e=s.n.elly,b=s.n.ball;b.hold(e,'r',0,-20);await e.pose({r:-14,rx:-10,ry:-330},260,'out');e.pose({r:10,rx:150,ry:-190,open:1},140);await s.wait(70);s.sfx('whoosh');s.to(b,{r:720},1500,'lin');await s.arc(b,110,Y-10,190,650);s.sfx('boing');await s.arc(b,185,Y-10,70,380);s.sfx('boing');e.pose({r:0});await s.arc(b,215,Y-10,24,240);s.burst('star',200,-20,8);await e.cheer(1)}},
  catch:{set(s){elly(s,-10,{lx:-90,ly:-240,rx:90,ry:-240});const b=put(s,'ball','ball',150,-360,.9);s.each=()=>{if(!s.got){b.y=-330+Math.sin(now*3)*24;b.r+=2;b.x=Math.sin(now*1.3)*150}}},touch:{tap:'ball'},
    async go(s){s.got=true;const e=s.n.elly,b=s.n.ball;s.sfx('whoosh');e.pose({lx:-34,ly:-190,rx:34,ry:-190},420);await s.arc(b,e.x,-140,30,460);b.hold(e,'m',0,8);s.sfx('pop');e.pose({sq:.88},90).then(()=>e.pose({sq:1},300));s.burst('star',e.x,-160,14);await s.wait(250);await e.pose({ht:10,eye:0,open:1},220);s.sfx('chime');await s.wait(500)}},
  eat:{set(s){elly(s,-60);put(s,'plate','plate',135,Y+16,1);put(s,'banana','banana',135,Y-8,1.2)},touch:{drag:'banana',to:'elly'},
    async go(s){const e=s.n.elly,b=s.n.banana;e.pose({open:1,tx:90,ty:0},250);await s.to(b,{x:e.x+14,y:-172,r:-20},480);s.to(b,{s:0},700,'lin');for(let i=0;i<3;i++){s.sfx('crunch');s.burst('crumb',e.x,-165,5,.5);await e.pose({open:0},110,'out');await e.pose({open:1},110,'out')}await e.pose({open:0,eye:0,tx:22,ty:70,rx:50,ry:-130},260);s.burst('heart',e.x,-280,6);await s.wait(600)}},
  drink:{set(s){elly(s,-60);put(s,'glass','glass',135,Y+16,1.3)},touch:{drag:'glass',to:'elly'},
    async go(s){const e=s.n.elly,g=s.n.glass,w=g.q('.w');e.pose({tx:92,ty:60,rx:104,ry:-70},350);await s.to(g,{x:e.x+92,y:-66},420);const l={k:1,fn:()=>w.setAttribute('transform',`scale(1,${Math.max(.02,l.k)})`)};
      const d=s.to(l,{k:.02},1300,'lin');for(let i=0;i<4;i++){s.sfx('splash');await e.pose({sq:i%2?1:.95},300,'out')}await d;await e.pose({tx:60,ty:-70,open:1,eye:0},250);s.sfx('trumpet');s.burst('drop',e.x+50,-290,16);await s.wait(700)}},
  wash:{set(s){const e=elly(s,0,present);put(s,'soap','soap',140,-20,1);s.m=[[-30,-104],[28,-98]].map(([x,y],i)=>s.add('d'+i,new Thing('<circle r="12" fill="#8b5e3c"/><circle cx="10" cy="6" r="6" fill="#8b5e3c"/>',x,y)))},touch:{rub:'hands',at:[0,-100],fx:'bubble',tool:'soap'},
    async go(s){const e=s.n.elly;s.to(s.n.soap,{x:0,y:-104},300);for(let i=0;i<5;i++){s.sfx(i%2?'pop':'splash');s.burst('bubble',0,-110,6);await e.pose({lx:-36+(i%2?26:-4),rx:36+(i%2?4:-26)},170,'io');for(const m of s.m)m.o=Math.max(0,1-i/3)}
      s.to(s.n.soap,{x:140,y:-20},300);await e.pose({lx:-120,ly:-230,rx:120,ry:-230,open:1},280);s.sfx('chime');s.burst('star',-100,-170,6);s.burst('star',100,-170,6);await s.wait(700)}},
  wipe:{set(s){elly(s,0,present);put(s,'towel','towel',150,-20,1);s.each=()=>{if(!s.dry&&Math.random()<.09)s.burst('drop',rnd(-40,40),-95,1,.15)}},touch:{rub:'hands',at:[0,-100],fx:'drop',tool:'towel'},
    async go(s){const e=s.n.elly,t=s.n.towel;await s.to(t,{x:0,y:-100},300);for(let i=0;i<5;i++){s.sfx('whoosh');s.to(t,{x:i%2?26:-26,r:i%2?10:-10},150);await e.pose({ht:i%2?5:-5},160,'io')}s.dry=true;s.to(t,{x:150,y:-20,r:0},350);await e.pose({ht:0,lx:-120,ly:-230,rx:120,ry:-230,open:1},280);s.sfx('chime');s.burst('star',0,-190,14);await s.wait(700)}},
  shoeon:{set(s){elly(s,-60);put(s,'boots','boots',145,Y+20,.85)},touch:{drag:'boots',to:'elly'},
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
    async go(s){const e=s.n.elly,w=s.n.weight;w.hold(e,'m',0,0);for(let i=0;i<3;i++){await e.pose({r:3},70,'out');await e.pose({r:-3},70,'out')}await e.pose({r:0,by:0,ly:-190,ry:-190,eye:0},400,'io');s.sfx('whoosh');await e.pose({ly:-390,ry:-390,lx:-90,rx:90,eye:1,open:1},420);s.sfx('win');s.burst('star',0,-370,18);for(let i=0;i<3;i++)await e.pose({r:i%2?4:-4},200,'io');await e.pose({r:0},150)}},
  happy:{set(s){elly(s,0)},touch:{tap:'elly'},
    async go(s){const e=s.n.elly;e.pose({lx:-120,ly:-250,rx:120,ry:-250,tx:60,ty:-60,open:1,eye:0},250);e.dance=1;for(let i=0;i<6;i++){s.sfx('note',[0,2,4,2,5,7][i]);s.burst(i%2?'heart':'note',rnd(-130,130),rnd(-330,-200),4,.7);await s.wait(280)}e.dance=0;await e.pose({ht:0},100)}},
  sad:{set(s){elly(s,0,{mood:-1,ht:9,hd:12,lx:-78,ly:-80,rx:78,ry:-80,tx:4,ty:84});put(s,'cloud','cloud',0,-372,1);s.each=()=>{if(!s.sun&&Math.random()<.16)s.burst('drop',rnd(-60,60),-340,1,.1)}},touch:{tap:'elly',hug:1},
    async go(s,byHer){const e=s.n.elly;for(let i=0;i<2;i++){await e.pose({ht:-7},420,'io');s.burst('drop',e.x+(i?28:-28),-190,3,.3);await e.pose({ht:9},420,'io')}
      if(byHer){s.sun=1;s.sfx('chime');s.to(s.n.cloud,{x:340,o:0},800);s.burst('heart',0,-240,14);await e.pose({mood:1,ht:0,hd:0,lx:-34,ly:-160,rx:34,ry:-160,eye:0},420);await s.wait(700)}}},
  yes:{set(s){pal(s,'cat',150,{lx:-110,ly:-170});put(s,'cookie','cookie',82,-90,1.1);elly(s,-85)},touch:{tap:'cookie'},
    async go(s){const e=s.n.elly,c=s.n.cookie;for(let i=0;i<3;i++){await e.pose({hd:20},130,'io');await e.pose({hd:-4},130,'io')}e.pose({hd:0,rx:110,ry:-165},250);s.sfx('chime');await s.to(c,{x:8,y:-112},380);c.hold(e,'r',0,-10);s.burst('heart',35,-210,10);await e.pose({eye:0,open:1},200);await s.wait(700)}},
  no:{set(s){pal(s,'bear',150,{lx:-110,ly:-170});put(s,'broc','broccoli',82,-96,1.15);elly(s,-85)},touch:{tap:'broc'},
    async go(s){const e=s.n.elly;e.pose({rx:96,ry:-215,lx:-60,ly:-140,mood:.4},220);for(let i=0;i<4;i++){s.sfx('note',i%2?2:0);await e.pose({ht:i%2?12:-12,rx:i%2?76:112},210,'io')}e.pose({ht:0,mood:1,rx:50,ry:-150},220);s.n.pal.pose({lx:-50,ly:-150},300);s.to(s.n.broc,{x:112},300);s.n.pal.hop(30);await s.wait(700)}},
  brush:{set(s){elly(s,0,{open:.8,tx:86,ty:-20});put(s,'brushy','brush',140,-60,.9)},touch:{rub:'mouth',at:[0,-160],fx:'bubble',tool:'brushy'},
    async go(s){const e=s.n.elly,b=s.n.brushy;await s.to(b,{x:20,y:-148},300);for(let i=0;i<6;i++){s.sfx(i%2?'pop':'whoosh');s.burst('bubble',0,-152,4,.6);await s.to(b,{x:i%2?26:-6},140)}await s.to(b,{x:140,y:-60},300);await e.pose({open:1,eye:0,tx:70,ty:-60},220);s.sfx('chime');s.burst('star',0,-160,12);await s.wait(600)}},
  face:{set(s){elly(s,0).mud(true);put(s,'sponge','sponge',150,-30,1)},touch:{rub:'face',at:[0,-200],fx:'drop',tool:'sponge'},
    async go(s){const e=s.n.elly,p=s.n.sponge;await s.to(p,{x:-50,y:-230},300);for(let i=0;i<5;i++){s.sfx('splash');s.burst('drop',p.x,p.y,5,.6);s.burst('bubble',p.x,p.y,3,.6);await s.to(p,{x:i%2?-46:46,y:-230+i*20},190);e.e.mud.firstChild?.remove();e.e.mud.firstChild?.remove()}e.mud(false);s.to(p,{x:150,y:-30},300);await e.pose({open:1,eye:0,tx:60,ty:-60},220);s.sfx('chime');s.burst('star',0,-240,14);await s.wait(600)}},
  toys:{set(s){elly(s,-140);put(s,'back','boxback',120,Y+22,1.05);put(s,'teddy','teddy',10,Y+34,.75);put(s,'ball2','ball',-60,Y+22,.7);put(s,'box','box',120,Y+22,1.05)},touch:{drag:'teddy',to:'box'},
    async go(s){const n=s.n,l=s.layer;s.sfx('whoosh');n.elly.pose({rx:140,ry:-170},200);l.insertBefore(n.teddy.g,n.box.g);await s.arc(n.teddy,96,-20,60,480);s.sfx('pop');s.to(n.box,{sy:.92},80).then(()=>s.to(n.box,{sy:1},400,'bounce'));l.insertBefore(n.ball2.g,n.box.g);await s.arc(n.ball2,146,-72,120,560);s.sfx('pop');s.burst('star',120,-120,14);await n.elly.cheer(1)}},
  book:{set(s){elly(s,-120);put(s,'shelf','shelf',120,Y,1);put(s,'book','book',116,-62,.78)},touch:{tap:'book,shelf'},
    async go(s){const e=s.n.elly,b=s.n.book;e.pose({rx:140,ry:-140},250);s.sfx('whoosh');await s.to(b,{x:60,y:-110,s:1.1},380,'back');e.pose({lx:-20,ly:-130,rx:96,ry:-130},300);await s.to(b,{x:-84,y:-84,sx:.1},380);b.o=0;const o=put(s,'ob','openbook',-84,-84,.95);o.sx=.1;s.sfx('pop');await s.to(o,{sx:1},300,'back');s.burst('star',-84,-110,12);s.burst('note',-84,-110,6);s.sfx('chime');await e.pose({ht:6,hd:12,eye:0},250);await s.wait(600)}},
  water:{set(s){elly(s,-95,{rx:104,ry:-120});const g=put(s,'glass','glass',-2,-30,1.1);g.q('.w').setAttribute('transform','scale(1,.02)');put(s,'jug','jug',150,Y+14,1)},touch:{tap:'jug'},
    async go(s){const j=s.n.jug,g=s.n.glass,w=g.q('.w');await s.to(j,{x:78,y:-120,r:-42},480);const l={k:.02,fn:()=>w.setAttribute('transform',`scale(1,${l.k})`)};const p=s.to(l,{k:1},1000,'lin');for(let i=0;i<7;i++){s.burst('drop',4,-118,2,.15);if(i%2)s.sfx('splash');await s.wait(130)}await p;s.to(j,{x:150,y:Y+14,r:0},450);s.sfx('chime');s.burst('star',0,-80,10);await s.n.elly.pose({open:1,eye:0},220);await s.wait(600)}},
  here:{set(s){pal(s,'panda',150);elly(s,-100,{rx:100,ry:-140});put(s,'glass','glass',-14,-48,1.05)},touch:{drag:'glass',to:'pal'},
    async go(s){const g=s.n.glass,p=s.n.pal;s.n.elly.pose({rx:160,ry:-150},300);p.pose({lx:-90,ly:-170},300);s.sfx('whoosh');await s.to(g,{x:94,y:-40},450);g.hold(p,'l',0,36);await s.wait(150);await p.pose({lx:-10,ly:-215},300);s.sfx('splash');g.q('.w').setAttribute('transform','scale(1,.35)');await p.pose({lx:-90,ly:-170,eye:0,open:1},300);s.burst('heart',60,-220,12);s.sfx('chime');await s.wait(700)}},
  hand:{set(s){pal(s,'monkey',150);elly(s,-110)},touch:{drag:'pal',to:'elly'},
    async go(s){const e=s.n.elly,p=s.n.pal;await p.walkTo(78,450,{y:Y});e.pose({rx:122,ry:-118},250);await p.pose({lx:-96,ly:-150},250);s.sfx('pop');s.burst('heart',2,-90,10);s.sfx('chime');for(let i=0;i<5;i++){const u=i%2;e.pose({ry:u?-70:-150,r:u?-3:3},260,'io');await p.pose({ly:u?-84:-190,r:u?3:-3},260,'io')}e.r=p.r=0}},
  outside:{set(s){put(s,'room','room',0,0);put(s,'hole','doorhole',95,0,1);const d=put(s,'door','door',31,0,1);elly(s,-130)},touch:{tap:'door,hole'},
    async go(s){const e=s.n.elly;s.sfx('whoosh');await s.to(s.n.door,{sx:.08},600);s.burst('star',95,-150,12);await e.walkTo(95,900,{s:.55,y:-6});s.sfx('chime');s.to(s.n.door,{o:0},500);s.to(s.n.hole,{o:0},500);s.to(e,{s:E,y:Y,x:0},700);await s.to(s.n.room,{o:0},700);await e.cheer(1);s.burst('confetti',0,-330,16)}}
};
/* running along a fence, for stop and go */
function road(s,speed){s.speed=speed;const f=[0,1,2,3,4,5,6].map(i=>put(s,'post'+i,'post',-300+i*100,-34,.9));elly(s,-50).walk=speed;
  if(speed)Object.assign(s.n.elly,{r:7});
  s.each=dt=>{for(const p of f){p.x-=s.speed*330*dt;if(p.x<-400)p.x+=700}}}
