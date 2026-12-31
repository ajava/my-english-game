'use strict';
/* The family: the same puppet controls as the animals, drawn as people. */
const HAIR='#211c27', SHINE='#4a4257';
const FAMILY_LOOK={
  girl:{skin:'#d9a07a',shade:'#c4875f',lift:0,head:1.12,face:[76,73],arm:25,sh:44,hip:20,lash:1,iris:'#3b2418',sleeve:0,leg:'#d9a07a',shoe:'#ff7fa5',brow:4.5},
  chetta:{skin:'#d49a70',shade:'#bb7f56',lift:34,head:.98,face:[74,77],arm:27,sh:50,hip:22,iris:'#35211a',sleeve:100,sl:'#2b2b33',leg:'#4d6fa3',shoe:'#f4f4f7',brow:8,grin:1},
  mamma:{skin:'#e0ac85',shade:'#c98f68',lift:66,head:.9,face:[70,79],arm:25,sh:48,hip:20,lash:1,iris:'#3b2418',sleeve:30,sl:'#8fd3d1',leg:'#2a2a35',shoe:'#e9a13b',brow:5.5,grin:1},
  pappa:{skin:'#d39a70',shade:'#b97f57',lift:86,head:.92,face:[72,82],arm:31,sh:60,hip:24,iris:'#4a3426',sleeve:100,sl:'#55555e',leg:'#3f5f93',shoe:'#6b4a34',brow:9}
};
const R=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const flower=(x,y,s=1)=>`<g transform="translate(${x},${y}) scale(${s})">${R(5,i=>`<circle cy="-4.2" r="3.4" fill="#f5b933" transform="rotate(${i*72})"/>`)}<circle r="2.4" fill="#fff3c9"/><path d="M4,5 q6,0 7,5" stroke="#8ab872" stroke-width="2" fill="none"/></g>`;
const CLOTHES={
  /* white dress with yellow flowers under a frilly denim waistcoat */
  girl:`<path d="M-38,-150 H38 L74,-52 Q56,-40 38,-50 Q18,-38 0,-50 Q-18,-38 -38,-50 Q-56,-40 -74,-52Z" fill="#fffdf6"/><path d="M-74,-52 Q-56,-40 -38,-50 Q-18,-38 0,-50 Q18,-38 38,-50 Q56,-40 74,-52" fill="none" stroke="#eadfc6" stroke-width="4"/>
    ${[[-52,-62],[-28,-70],[-4,-62],[22,-72],[48,-62],[-40,-86],[-14,-88],[12,-86],[38,-88]].map(([x,y])=>flower(x,y,.95)).join('')}
    <path d="M-43,-186 Q0,-196 43,-186 L50,-100 Q0,-88 -50,-100Z" fill="#4f83c9"/><path d="M-50,-108 Q0,-96 50,-108 L50,-98 Q0,-86 -50,-98Z" fill="#3b6cb0"/>
    <path d="M-46,-146 Q0,-138 46,-146" stroke="#8fb7ea" stroke-width="2.5" stroke-dasharray="6 5" fill="none"/><path d="M0,-186 V-94" stroke="#33609f" stroke-width="3"/><path d="M-26,-140 V-104 M26,-140 V-104" stroke="#8fb7ea" stroke-width="2.5" stroke-dasharray="6 5"/>
    <circle cx="8" cy="-128" r="4" fill="#f0d9a0"/><circle cx="8" cy="-109" r="4" fill="#f0d9a0"/><path d="M0,-184 L-30,-190 L-16,-164Z M0,-184 L30,-190 L16,-164Z" fill="#6b9bdc"/>`,
  chetta:`<path d="M-50,-184 Q0,-200 50,-184 L50,-88 Q0,-78 -50,-88Z" fill="#2b2b33"/>${R(7,i=>`<path d="M${-46+i*3},${-170+i*13} L${46},${-184+i*14}" stroke="#3c3c47" stroke-width="2"/>`)}<path d="M-22,-191 Q0,-168 22,-191" fill="none" stroke="#44444f" stroke-width="6"/><path d="M-50,-94 Q0,-83 50,-94" stroke="#44444f" stroke-width="4" fill="none"/>`,
  mamma:`<path d="M-46,-186 Q0,-200 46,-186 L46,-128 L70,-26 Q0,-8 -70,-26 L-46,-128Z" fill="#9adbd8"/>
    <g fill="#fff"><path d="M-40,-150 l12,-3 l-2,48 l-14,4Z"/><path d="M20,-176 l12,-2 l4,52 l-13,3Z"/><path d="M-36,-78 l15,-2 l-7,58 l-17,-2Z"/><path d="M30,-88 l13,0 l14,54 l-15,4Z"/></g>
    <g stroke="#2c4a9a" stroke-width="2.4" stroke-linecap="round" fill="none">${R(5,i=>`<path d="M${-22+i*4},${-178+i*2} l4,38"/><path d="M${8+i*4},${-112+i*2} l5,36"/><path d="M${-54+i*4},${-58+i} l-4,26"/><path d="M${-8+i*4},${-62+i*2} l2,34"/>`)}</g>
    <g fill="#1f2f6e"><path d="M34,-150 l8,2 l1,17 l-8,-1Z"/><path d="M-20,-96 q9,-4 12,5 q-5,8 -13,3Z"/><circle cx="48" cy="-46" r="4"/><circle cx="55" cy="-38" r="2.5"/><circle cx="-32" cy="-116" r="3"/><circle cx="-26" cy="-122" r="2"/></g>
    <path d="M0,-180 V-22" stroke="#6fbcb9" stroke-width="3"/>${R(5,i=>`<circle cy="${-160+i*30}" r="3.6" fill="#fff" stroke="#7fb9b7"/>`)}<path d="M0,-176 L-28,-192 L-20,-160Z M0,-176 L28,-192 L20,-160Z" fill="#c7efec" stroke="#6fbcb9" stroke-width="2" stroke-linejoin="round"/>`,
  pappa:`<path d="M-60,-184 Q0,-202 60,-184 L54,-84 Q0,-74 -54,-84Z" fill="#55555e"/><g clip-path="url(#pshirt)"><g stroke="#2c2c34" stroke-width="13" opacity=".8">${R(4,i=>`<path d="M${-45+i*30},-205 V-70"/>`)}</g><g stroke="#2c2c34" stroke-width="12" opacity=".6">${R(4,i=>`<path d="M-70,${-174+i*28} H70"/>`)}</g><g stroke="#c9c9d2" stroke-width="1.6" opacity=".7">${R(4,i=>`<path d="M${-34+i*30},-205 V-70 M-70,${-162+i*28} H70"/>`)}</g></g>
    <path d="M0,-184 V-78" stroke="#25252c" stroke-width="3"/>${R(4,i=>`<circle cy="${-160+i*22}" r="3.6" fill="#e8e4da"/>`)}<path d="M0,-172 L-32,-194 L-22,-156Z M0,-172 L32,-194 L22,-156Z" fill="#3c3c45" stroke="#25252c" stroke-width="2.5" stroke-linejoin="round"/><path d="M18,-146 h26 v22 q-13,8 -26,0Z" fill="#4a4a53" stroke="#2a2a31" stroke-width="2"/>`
};
/* hair in front of the face; the face is centred on 0,0 */
const HAIRDO={
  girl:`<path d="M-80,14 Q-96,-50 -58,-84 Q-28,-108 14,-104 Q66,-98 82,-50 Q90,-16 80,16 Q76,24 70,10 Q70,-10 60,-26 Q56,-18 50,-16 Q48,-26 40,-34 Q36,-22 26,-18 Q24,-26 18,-32 Q10,-20 -4,-17 Q-4,-24 -8,-30 Q-20,-18 -34,-16 Q-32,-22 -34,-28 Q-46,-16 -60,-12 Q-70,-6 -72,10 Q-76,24 -80,14Z" fill="${HAIR}"/>
    <path d="M-44,-78 Q-6,-98 36,-86 M-58,-60 Q-22,-84 18,-76 M30,-70 Q58,-60 66,-34" stroke="${SHINE}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>`,
  chetta:`<path d="M-76,4 Q-84,-34 -72,-58 L-58,-40 Q-68,-20 -68,4Z M76,4 Q84,-34 72,-58 L58,-40 Q68,-20 68,4Z" fill="${HAIR}" />
    <path d="M-76,-32 Q-88,-70 -56,-92 Q-46,-108 -26,-102 Q-8,-116 14,-105 Q38,-112 52,-94 Q88,-78 76,-32 Q70,-46 60,-52 Q58,-40 48,-34 Q46,-46 38,-52 Q32,-38 18,-32 Q20,-44 14,-52 Q2,-34 -16,-26 Q-12,-40 -16,-50 Q-28,-32 -46,-22 Q-42,-38 -46,-48 Q-62,-44 -76,-32Z" fill="${HAIR}"/>
    <path d="M-50,-80 Q-32,-94 -14,-78 M-12,-94 Q10,-100 22,-78 M26,-96 Q46,-92 52,-72" stroke="${SHINE}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>`,
  mamma:`<path d="M4,-96 Q-50,-104 -76,-58 Q-90,-20 -80,36 Q-90,70 -76,104 Q-66,86 -64,62 Q-60,34 -66,8 Q-62,-24 -40,-46 Q-16,-62 4,-80 Q20,-60 42,-44 Q62,-24 66,8 Q60,34 64,62 Q66,86 78,104 Q90,70 80,36 Q90,-20 76,-58 Q54,-104 4,-96Z" fill="${HAIR}"/>
    <path d="M-10,-84 Q-50,-78 -66,-38 M18,-84 Q54,-74 68,-36 M-76,30 Q-80,56 -74,80 M75,30 Q81,56 75,80" stroke="${SHINE}" stroke-width="4.5" fill="none" stroke-linecap="round" opacity=".8"/>
    <g fill="#ffd76a" stroke="#c99526" stroke-width="1.5"><circle cx="-65" cy="33" r="6.5"/><circle cx="65" cy="33" r="6.5"/></g>`,
  pappa:`<path d="M-73,14 Q-82,-30 -70,-62 L-56,-46 Q-64,-20 -65,14Z M73,14 Q82,-30 70,-62 L56,-46 Q64,-20 65,14Z" fill="${HAIR}" />
    <path d="M-74,-40 Q-84,-78 -58,-96 Q-56,-112 -34,-110 Q-20,-126 2,-114 Q22,-126 40,-110 Q66,-108 68,-84 Q82,-66 74,-38 Q66,-56 48,-60 Q30,-54 10,-62 Q-12,-54 -34,-60 Q-60,-58 -74,-40Z" fill="${HAIR}"/>
    <path d="M-54,-74 Q-46,-98 -26,-94 M-22,-76 Q-12,-104 10,-98 M14,-78 Q24,-104 44,-94 M46,-74 Q54,-88 64,-78" stroke="${SHINE}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>`
};
const BACKHAIR={mamma:`<path d="M-72,-40 Q-104,30 -92,92 Q-104,120 -78,134 Q-60,122 -50,136 Q-30,122 0,126 Q30,122 50,136 Q60,122 80,134 Q104,120 92,92 Q104,30 72,-40Z" fill="#17131c"/>`};
const BEARD=`<path d="M-73,2 Q-76,48 -52,73 Q-28,94 0,94 Q28,94 52,73 Q76,48 73,2 L65,6 Q66,34 54,46 Q46,50 41,44 Q32,30 14,30 Q0,26 -14,30 Q-32,30 -41,44 Q-46,50 -54,46 Q-66,34 -65,6Z" fill="#33272c"/><path d="M-44,68 Q0,93 44,68" stroke="#54434a" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>`;

class Person extends Actor{
  constructor(who,x=0,y=0,s=1){
    super('bunny',x,y,s,'');
    const k=this.k=FAMILY_LOOK[who],[fx,fy]=k.face;this.who=who;this.lift=k.lift;this.hs=k.head;this.skin=who;
    const girl=k.lash,eyeX=who==='pappa'?29:31,eyeY=who==='girl'?6:0,er=who==='girl'?[18.5,21]:who==='pappa'?[14.5,15]:[16.5,18],ir=who==='girl'?13.5:who==='pappa'?10:11.5;
    this.g.innerHTML=`<ellipse class="sh" cy="0" rx="74" ry="14" fill="#20304a" opacity=".16"/>
    <g class="all">
      <g class="hb">${BACKHAIR[who]||''}</g>
      <path class="ll" fill="none" stroke="${k.leg}" stroke-width="${who==='girl'?27:32}" stroke-linecap="round"/><path class="rl" fill="none" stroke="${k.leg}" stroke-width="${who==='girl'?27:32}" stroke-linecap="round"/>
      ${['lf','rf'].map((c,i)=>`<g class="${c}"><path d="M-21,7 Q-25,-19 -2,-19 Q24,-19 27,7Z" fill="${k.shoe}" transform="scale(${i?1:-1},1)"/><rect x="-27" y="4" width="54" height="8" rx="4" fill="${who==='chetta'?'#d14b4b':'#fff'}" opacity="${who==='pappa'?.35:1}"/><g class="shoe"></g></g>`).join('')}
      <g class="body"><defs><clipPath id="pshirt"><path d="M-60,-184 Q0,-202 60,-184 L54,-84 Q0,-74 -54,-84Z"/></clipPath></defs>
        <rect x="-17" y="-214" width="34" height="38" rx="14" fill="${k.shade}"/><path d="M-19,-190 Q0,-166 19,-190Z" fill="${k.skin}"/>${CLOTHES[who]}</g>
      <path class="la" fill="none" stroke="${k.skin}" stroke-width="${k.arm}" stroke-linecap="round"/><path class="ra" fill="none" stroke="${k.skin}" stroke-width="${k.arm}" stroke-linecap="round"/>
      <path class="ls" pathLength="100" fill="none" stroke="${k.sl||'none'}" stroke-width="${k.arm+7}" stroke-dasharray="${k.sleeve===100?88:k.sleeve} 200"/><path class="rs" pathLength="100" fill="none" stroke="${k.sl||'none'}" stroke-width="${k.arm+7}" stroke-dasharray="${k.sleeve===100?88:k.sleeve} 200"/>
      <circle class="ld" r="${(k.arm+7)/2}" fill="${k.sl||'none'}"/><circle class="rd" r="${(k.arm+7)/2}" fill="${k.sl||'none'}"/>
      ${who==='girl'?['l','r'].map((c,i)=>`<g transform="translate(${i?44:-44},-176) scale(${i?1:-1},1)" class="frill"><path d="M-10,-14 Q6,-24 16,-12 Q28,-10 24,2 Q30,14 18,18 Q10,28 0,20 Q-10,18 -10,-14Z" fill="#6b9bdc"/><path d="M-6,-8 Q8,-14 14,-4 Q20,6 10,14" stroke="#3f70b5" stroke-width="2.5" fill="none"/></g>`).join(''):''}
      <g class="lh"><circle r="${k.arm*.58}" fill="${k.skin}"/><circle cx="9" cy="-7" r="5.5" fill="${k.skin}"/></g><g class="rh">${who==='mamma'?'':''}<circle r="${k.arm*.58}" fill="${k.skin}"/><circle cx="-9" cy="-7" r="5.5" fill="${k.skin}"/></g>
      ${who==='mamma'?'<g class="watch"><rect x="-9" y="-15" width="18" height="30" rx="5" fill="#7f97a3"/><rect x="-10" y="-9" width="20" height="18" rx="5" fill="#22252e" stroke="#dfe5ea" stroke-width="2"/></g>':''}
      <g class="head">
        <g><ellipse cx="${-fx+1}" cy="12" rx="13" ry="18" fill="${k.skin}"/><ellipse cx="${fx-1}" cy="12" rx="13" ry="18" fill="${k.skin}"/><path d="M${-fx-3},6 q-6,7 1,15 M${fx+3},6 q6,7 -1,15" stroke="${k.shade}" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>
        ${who==='pappa'||who==='chetta'?`<path d="M${-fx-6},6 Q${-fx-12},${-fy-14} 0,${-fy-18} Q${fx+12},${-fy-14} ${fx+6},6Z" fill="${HAIR}"/>`:''}<path d="M0,${-fy-8} C${fx+10},${-fy-8} ${fx+4},${fy*.35} ${fx*.72},${fy*.74} C${fx*.42},${fy*1.13} ${-fx*.42},${fy*1.13} ${-fx*.72},${fy*.74} C${-fx-4},${fy*.35} ${-fx-10},${-fy-8} 0,${-fy-8}Z" fill="${k.skin}"/>
        ${who==='pappa'?BEARD:''}
        <circle cx="-48" cy="${who==='pappa'?22:33}" r="${who==='girl'?14:11}" fill="#ff7d6b" opacity="${who==='pappa'?.22:.36}"/><circle cx="48" cy="${who==='pappa'?22:33}" r="${who==='girl'?14:11}" fill="#ff7d6b" opacity="${who==='pappa'?.22:.36}"/>
        <g class="eyes">${[-1,1].map(m=>`<g transform="translate(${m*eyeX},${eyeY})"><g class="eo"><ellipse rx="${er[0]}" ry="${er[1]}" fill="#fff"/><g class="pu"><circle r="${ir}" fill="${k.iris}"/><circle r="${ir*.62}" fill="#17100d"/><circle cx="4" cy="-4.5" r="${ir*.34}" fill="#fff"/><circle cx="-4" cy="5" r="${ir*.17}" fill="#fff"/></g><path d="M${-er[0]},-3 Q0,${-er[1]*1.42} ${er[0]},-3" fill="none" stroke="#1d1418" stroke-width="${girl?5.5:4.5}" stroke-linecap="round"/>${girl?`<path d="M${m*er[0]},-4 l${m*8},-6 M${m*(er[0]-3)},-11 l${m*6},-7" stroke="#1d1418" stroke-width="4" stroke-linecap="round"/>`:''}</g><path class="ec" d="M-14,4 Q0,-13 14,4" fill="none" stroke="#1d1418" stroke-width="5.5" stroke-linecap="round"/></g>`).join('')}</g>
        <path d="${who==='pappa'?'M-4,-2 Q-12,16 -9,19 Q0,26 9,19':'M-7,22 Q0,28 7,22'}" fill="none" stroke="${k.shade}" stroke-width="4.5" stroke-linecap="round" ${who==='girl'?'transform="translate(0,4)"':''}/>
        ${who==='pappa'?'<path d="M-38,48 Q-28,28 0,32 Q28,28 38,48 Q18,39 0,42 Q-18,39 -38,48Z" fill="#2a2024"/>':''}
        <path class="mo" stroke="${who==='pappa'?'#e39a86':'#7c3b35'}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><path class="te" fill="#fff"/><path class="tg" fill="#ff8f8f"/>
        <path class="brow" fill="none"/><g class="mud"></g>
        <g class="hair">${HAIRDO[who]}</g><g class="brows"><path class="bl" fill="none" stroke="${who==='girl'?'#4a3a3a':HAIR}" stroke-width="${k.brow}" stroke-linecap="round"/><path class="br" fill="none" stroke="${who==='girl'?'#4a3a3a':HAIR}" stroke-width="${k.brow}" stroke-linecap="round"/></g>
      </g>
    </g>`;
    this.e={};for(const c of ['sh','all','hb','ll','rl','lf','rf','body','head','mo','te','tg','la','ra','ls','rs','ld','rd','lh','rh','mud','bl','br','watch'])this.e[c]=this.g.querySelector('.'+c);
    for(const c of ['eo','ec','pu','frill'])this[c]=[...this.g.querySelectorAll('.'+c)];
    this.lx=-74;this.ly=-92;this.rx=74;this.ry=-92;this.flx=-25;this.frx=25;
  }
  shoes(on){for(const f of [this.e.lf,this.e.rf]){f.querySelector('path').style.display=f.querySelector('rect').style.display=on?'':'none';f.querySelector('.shoe').innerHTML=on?'':`<ellipse cx="0" cy="0" rx="24" ry="13" fill="${this.k.skin}"/>`}}
  mud(on){this.e.mud.innerHTML=on?[[-46,30,13],[42,34,14],[-14,62,9],[30,4,9],[-34,2,8]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#8b5e3c"/><circle cx="${x+r}" cy="${y+4}" r="${r*.5}" fill="#8b5e3c"/>`).join(''):''}
  hand(h){if(h==='head')return{x:this.x+this.s*this.ht*1.1,y:this.y+this.s*(-298-this.lift+this.by+(this.bob||0)+this.hd)};const p=super.hand(h);p.y-=this.s*this.lift;return p}
  rest(ms=350){const {walk,r,...p}=REST;return this.pose({...p,r,lx:-74,ly:-92,rx:74,ry:-92,flx:-25,frx:25},ms,'io')}
  draw(dt=0){
    const t=now+this.ph,e=this.e,k=this.k,w=this.walk,wp=t*12,d=this.dance,U=-this.lift;
    this.blink-=dt;if(this.blink<-.13)this.blink=rnd(1.8,5);
    const br=Math.sin(t*2.1)*2,bob=this.bob=w*Math.abs(Math.sin(wp))*-9+d*Math.abs(Math.sin(t*7))*-20,sway=w*Math.sin(wp)*3+d*Math.sin(t*7)*7;
    e.sh.setAttribute('transform',`translate(${this.x},${Math.max(this.y,this.y0??this.y)}) scale(${this.s})`);
    e.all.setAttribute('transform',`translate(${this.x},${this.y}) rotate(${this.r+sway}) scale(${this.s*(2-this.sq)},${this.s*this.sq})`);
    this.g.setAttribute('opacity',this.o);
    const by=this.by+bob+U,c=Math.cos(wp)*20*w,L=[this.flx+c,this.fly-w*Math.max(0,Math.sin(wp))*28],Rr=[this.frx-c,this.fry-w*Math.max(0,-Math.sin(wp))*28],hy=-82+by;
    e.ll.setAttribute('d',`M${-k.hip},${hy} Q${(-k.hip+L[0])/2-4},${(hy+L[1])/2} ${L[0]},${L[1]-14}`);e.rl.setAttribute('d',`M${k.hip},${hy} Q${(k.hip+Rr[0])/2+4},${(hy+Rr[1])/2} ${Rr[0]},${Rr[1]-14}`);
    e.lf.setAttribute('transform',`translate(${L})`);e.rf.setAttribute('transform',`translate(${Rr})`);
    e.body.setAttribute('transform',`translate(0,${by})`);
    const tilt=this.ht+Math.sin(t*1.3)*1.4+d*Math.sin(t*7+1)*7+this.talk*Math.sin(t*5)*3,H=`translate(0,${-254+by+br+this.hd}) rotate(${tilt}) scale(${this.hs})`;
    e.head.setAttribute('transform',H);e.hb.setAttribute('transform',`translate(0,${-254+by+br+this.hd}) rotate(${tilt*.5}) scale(${this.hs})`);
    this.frill.forEach((f,i)=>f.setAttribute('transform',`translate(${i?44:-44},${-174+by}) scale(${i?1:-1},1)`));
    const sy=-172+by,sw=w*Math.sin(wp)*26+d*Math.sin(t*7)*55,A=[this.lx,this.ly+by+sw+br],B=[this.rx,this.ry+by-sw+br];
    const arm=(sx,[x,y])=>`M${sx},${sy} Q${(sx+x)/2+Math.sign(sx)*17},${(sy+y)/2+9} ${x},${y}`,a=arm(-k.sh,A),b=arm(k.sh,B);
    e.la.setAttribute('d',a);e.ls.setAttribute('d',a);e.ra.setAttribute('d',b);e.rs.setAttribute('d',b);
    e.ld.setAttribute('transform',`translate(${-k.sh},${sy})`);e.rd.setAttribute('transform',`translate(${k.sh},${sy})`);
    e.lh.setAttribute('transform',`translate(${A})`);e.rh.setAttribute('transform',`translate(${B})`);
    if(e.watch){const p=e.la.getPointAtLength(e.la.getTotalLength()*.8),q=e.la.getPointAtLength(e.la.getTotalLength()*.9);e.watch.setAttribute('transform',`translate(${p.x},${p.y}) rotate(${Math.atan2(q.y-p.y,q.x-p.x)*57.3})`)}
    let px=Math.sin(t*.6)*3,py=0;if(now-finger.t<3){const q=e.head.getBoundingClientRect(),dx=finger.x-q.x-q.width/2,dy=finger.y-q.y-q.height/2,n=Math.hypot(dx,dy)||1;px=dx/n*4;py=dy/n*4}
    const open=this.blink>0&&this.eye>.5;for(const i of [0,1]){this.eo[i].style.display=open?'':'none';this.ec[i].style.display=open?'none':'';this.pu[i].setAttribute('transform',`translate(${px},${py})`)}
    const m=this.mood,o=this.talk?.12+.55*Math.abs(Math.sin(t*9)*Math.sin(t*5.3)):this.open||(k.grin&&m>.5?.3:0),my=this.who==='pappa'?51:this.who==='girl'?46:42,W=this.who==='pappa'?20:k.grin?25:18;
    if(o>.1){e.mo.setAttribute('d',`M${-W},${my} Q0,${my+5+m*3} ${W},${my} Q${W-3},${my+7+o*27} 0,${my+9+o*29} Q${-W+3},${my+7+o*27} ${-W},${my}Z`);e.mo.setAttribute('fill','#8c2f39');
      e.te.setAttribute('d',`M${-W+3},${my+2} Q0,${my+7+m*3} ${W-3},${my+2} Q${W-5},${my+8+o*5} 0,${my+13+o*6} Q${-W+5},${my+8+o*5} ${-W+3},${my+2}Z`);
      e.tg.setAttribute('d',o>.5?`M${-W*.5},${my+7+o*22} Q0,${my+o*21} ${W*.5},${my+7+o*22} Q0,${my+8+o*30} ${-W*.5},${my+7+o*22}Z`:'')}
    else{e.mo.setAttribute('d',`M${-W},${my+4-m*3} Q0,${my+4+m*12} ${W},${my+4-m*3}`);e.mo.setAttribute('fill','none');e.te.setAttribute('d','');e.tg.setAttribute('d','')}
    const ex=this.who==='pappa'?29:31,ey=this.who==='girl'?-25:this.who==='pappa'?-23:-27,up=o>.5?-5:0,sd=m<0?1:0;
    e.bl.setAttribute('d',`M${-ex-17},${ey+up+3+sd*3} Q${-ex},${ey+up-7} ${-ex+15},${ey+up+1-sd*9}`);e.br.setAttribute('d',`M${ex+17},${ey+up+3+sd*3} Q${ex},${ey+up-7} ${ex-15},${ey+up+1-sd*9}`);
  }
}
