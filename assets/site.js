{
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ORG='#fe6601';

/* ---------- content ---------- */
const boxes=[
 {id:'MR-YOGA',name:'Yoga, multi-view',ph:true,txt:'Asanas recorded from several angles at once, with keypoints and expert labels on how well each pose is held. Built for pose recognition, form correction and coaching apps.',chips:['Classes 01 · 02','RGB multi-view','3D skeleton','Form-quality labels'],st:'In production',vol:'30+ asanas planned',art:'yoga'},
 {id:'MR-GESTURE',name:'Traffic-police gestures',ph:true,txt:'Eight traffic-police hand signals from 100 Indian subjects, captured with LiDAR and RGB together. Evaluated on people the model never saw in training.',chips:['Classes 02 · 05','LiDAR','RGB','8 gestures','100 subjects'],st:'Research dataset',vol:'Licence to be confirmed',art:'gesture'},
 {id:'MR-MOTION',name:'Full-body performance',ph:true,txt:'Full-body performances from our motion capture stage, retargeted to 3D characters in real time. For robots that learn by watching people, and for animation and games.',chips:['Class 01','Optical mocap','Retargeting','3D characters'],st:'Capture on request',vol:'Volume to be confirmed',art:'motion'}
];
const steps=[
 ['Brief','You tell us the task, the people, the signals and the format your pipeline expects.'],
 ['Protocol','We design the session, recruit participants and set up consent that covers your use.'],
 ['Capture','Recording in our rooms, with every stream locked to one clock.'],
 ['Annotate','Labels, keypoints and quality checks by trained annotators and domain experts.'],
 ['Deliver','Cleaned, documented data in your format, with splits and a datasheet.']
];
const uses=[
 ['Robotics & embodied AI','Robot policies, humanoids and world models that learn from people doing the task, in sim and on hardware.','robot'],
 ['Virtual commerce','Novel-view synthesis and virtual try-on from real bodies and real clothes.','bag'],
 ['Digital humans & VFX','Digital humans, 3D human reconstruction and motion-capture animation for film and games.','film'],
 ['Industrial safety & ergonomics','Posture and movement studies from synchronized motion, video and body signals.','eye'],
 ['Healthcare & rehab','Motion tracking and EEG-based analysis of how the brain and body move together.','heart'],
 ['Neurological health','Signals that support research into early detection of conditions such as Parkinson\'s and Alzheimer\'s.','brain'],
 ['AR, VR & XR','Immersive capture and avatars that move like the person wearing them.','visor'],
 ['Safety & security','Detecting unusual behaviour and assessing threats from sound and video together.','eye']
];
const icons={
 robot:'<rect x="16" y="20" width="32" height="26" rx="4"/><circle cx="26" cy="32" r="3"/><circle cx="38" cy="32" r="3"/><path d="M32 20v-8M28 12h8M12 30v8M52 30v8M26 46v8M38 46v8"/>',
 bag:'<path d="M14 24h36l-3 28H17z"/><path d="M24 24v-4a8 8 0 0 1 16 0v4"/>',
 film:'<rect x="10" y="18" width="44" height="28" rx="3"/><path d="M10 26h44M10 38h44M20 18v28M44 18v28"/>',
 heart:'<path d="M8 34h12l4-10 6 20 6-16 4 6h16"/>',
 brain:'<path d="M32 14c-6-4-16 0-15 8-6 2-6 12 0 14-1 8 8 12 15 8 7 4 16 0 15-8 6-2 6-12 0-14 1-8-9-12-15-8zM32 14v38"/>',
 visor:'<path d="M8 26h48v12a6 6 0 0 1-6 6H40l-4-6h-8l-4 6H14a6 6 0 0 1-6-6z"/>',
 eye:'<path d="M6 32s10-14 26-14 26 14 26 14-10 14-26 14S6 32 6 32z"/><circle cx="32" cy="32" r="6"/>'
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
const ROOT=document.body.dataset.root||'';
if($('boxes'))$('boxes').innerHTML=boxes.map(b=>`<article class="box reveal"><div class="art"><span class="lbl">/ ${esc(b.id)}</span>${b.ph?'<span class="ph">placeholder</span>':''}<canvas data-art="${b.art}"></canvas></div><div class="bd"><h3>${esc(b.name)}</h3><p>${esc(b.txt)}</p><div class="chips">${b.chips.map(c=>`<span>${esc(c)}</span>`).join('')}</div><div class="st"><span><b>●</b> ${esc(b.st)}</span><span>${esc(b.vol)}</span></div><a class="btn" href="#contact" style="color:#0b57a2;border-color:#0b57a2">request a sample</a></div></article>`).join('');
if($('steps'))$('steps').innerHTML=steps.map(s=>`<div><h3>${s[0]}</h3><p>${s[1]}</p></div>`).join('');
if($('rail'))$('rail').innerHTML=uses.map(u=>`<article><svg viewBox="0 0 64 64" fill="none" stroke="${ORG}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons[u[2]]}</svg><h3>${u[0]}</h3><p>${u[1]}</p></article>`).join('');

/* ---------- menu, rail, reveal ---------- */
const menu=document.getElementById('menu'),links=document.getElementById('links');
menu.addEventListener('click',()=>{const o=links.classList.toggle('open');menu.setAttribute('aria-expanded',o)});
links.addEventListener('click',e=>{if(e.target.tagName==='A'){links.classList.remove('open');menu.setAttribute('aria-expanded','false');grps.forEach(g=>shut(g));e.target.blur()}});
const grps=[...document.querySelectorAll('.ng')];
const shut=g=>{g.classList.remove('open');g.querySelector('.gbtn').setAttribute('aria-expanded','false')};
grps.forEach(g=>{const b=g.querySelector('.gbtn');b.addEventListener('click',()=>{const o=!g.classList.contains('open');grps.forEach(shut);if(o){g.classList.add('open');b.setAttribute('aria-expanded','true')}});
 g.addEventListener('keydown',e=>{if(e.key==='Escape'){shut(g);b.focus()}});
 g.addEventListener('focusout',e=>{if(!g.contains(e.relatedTarget))shut(g)})});
document.addEventListener('click',e=>{if(!e.target.closest('.ng'))grps.forEach(shut)});
const rail=$('rail');
if(rail){
const step=d=>{const c=rail.querySelector('article');rail.scrollBy({left:d*(c.offsetWidth+18),behavior:RM?'auto':'smooth'})};
$('prev').addEventListener('click',()=>step(-1));
$('next').addEventListener('click',()=>step(1));
rail.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();step(1)}if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}});
}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

/* ---------- canvas helper ---------- */
function fit(cv){const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);const w=Math.max(1,r.width),h=Math.max(1,r.height);if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}const x=cv.getContext('2d');x.setTransform(d,0,0,d,0,0);return [x,w,h]}
const vis=new Map();
const vo=new IntersectionObserver(es=>es.forEach(e=>vis.set(e.target,e.isIntersecting)));
function loop(cv,draw){vo.observe(cv);let t0=performance.now();const f=now=>{if(vis.get(cv)!==false||RM){const [x,w,h]=fit(cv);draw(x,w,h,(now-t0)/1000)}if(!RM)requestAnimationFrame(f)};requestAnimationFrame(f);if(RM){const ro=new ResizeObserver(()=>{const [x,w,h]=fit(cv);draw(x,w,h,2.2)});ro.observe(cv)}}

/* ---------- body point cloud (tree pose) ---------- */
function rnd(seed){let s=seed;return()=>((s=Math.imul(s^s>>>15,1|s)+0x6d2b79f5|0,((s^s>>>14)>>>0)/4294967296))}
function body(n,pose){
 const R=rnd(7);const J=pose;const P=[];
 const seg=(a,b,r,k)=>{for(let i=0;i<k;i++){const t=R(),th=R()*6.283,rr=r*(.75+R()*.3);const x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,z=a[2]+(b[2]-a[2])*t;P.push([x+Math.cos(th)*rr,y+(R()-.5)*r*.4,z+Math.sin(th)*rr])}};
 const ell=(c,rx,ry,rz,k)=>{for(let i=0;i<k;i++){const u=R()*6.283,v=Math.acos(2*R()-1);P.push([c[0]+rx*Math.sin(v)*Math.cos(u),c[1]+ry*Math.cos(v),c[2]+rz*Math.sin(v)*Math.sin(u)])}};
 const s=n/1000;
 ell(J.chest,.17,.2,.1,170*s);ell(J.pelvis,.15,.1,.1,80*s);ell(J.head,.095,.115,.1,110*s);seg(J.neck,J.chest,.05,20*s);
 for(const L of J.limbs)seg(J[L[0]],J[L[1]],L[2],L[3]*s);
 return P;
}
const tree={pelvis:[0,1.0,0],chest:[0,1.33,0],neck:[0,1.53,0],head:[0,1.68,0],
 hipL:[-.09,.96,0],kneeL:[-.09,.52,.02],ankL:[-.09,.08,0],toeL:[-.09,.03,.13],
 hipR:[.09,.96,0],kneeR:[.43,.72,.08],ankR:[.0,.66,.05],toeR:[-.05,.6,.0],
 shL:[-.2,1.47,0],elL:[-.25,1.77,.02],wrL:[-.05,2.0,.02],shR:[.2,1.47,0],elR:[.25,1.77,.02],wrR:[.05,2.0,.02],hand:[0,2.06,.02],
 limbs:[['hipL','kneeL',.07,70],['kneeL','ankL',.05,60],['ankL','toeL',.035,14],['hipR','kneeR',.07,70],['kneeR','ankR',.05,55],['ankR','toeR',.035,12],['shL','elL',.045,40],['elL','wrL',.038,36],['shR','elR',.045,40],['elR','wrR',.038,36],['wrL','hand',.03,8],['wrR','hand',.03,8],['shL','shR',.05,30]]};
const figure=body(1500,tree);

/* hero rig */
if($('rig')){
 const cv=document.getElementById('rig'),tc=document.getElementById('tc');
 const YC=1.05,B=1.42,A=1.08;
 const er=t=>A*Math.sqrt(Math.max(0,1-t*t))*(1-.13*t);
 const cams=[];for(let r=0;r<2;r++)for(let i=0;i<8;i++){const t=r?.38:-.28,a=i/8*6.283+(r?.39:0);cams.push([Math.cos(a)*er(t),YC+t*B,Math.sin(a)*er(t)])}
 let mx=0;addEventListener('pointermove',e=>{mx=(e.clientX/innerWidth-.5)});
 loop(cv,(x,w,h,t)=>{
  x.clearRect(0,0,w,h);
  const ang=t*.22+mx*.6,tilt=.13,ca=Math.cos(ang),sa=Math.sin(ang),ct=Math.cos(tilt),st=Math.sin(tilt);
  const S=Math.min(h/3.25,w/2.5),cx=w/2,cy=h/2+S*.05,D=5.2;
  const pr=p=>{let X=p[0]*ca-p[2]*sa,Z=p[0]*sa+p[2]*ca,Y=p[1]-YC;const Y2=Y*ct-Z*st,Z2=Y*st+Z*ct;const k=D/(D+Z2);return [cx+X*S*k,cy-Y2*S*k,Z2,k]};
  // rig ribs
  x.lineWidth=1;
  for(let m=0;m<8;m++){const a=m/8*Math.PI;x.beginPath();for(let i=0;i<=64;i++){const th=i/64*6.283,tt=Math.cos(th),r=er(tt)*(Math.sin(th)<0?-1:1);const q=pr([Math.cos(a)*r,YC+tt*B,Math.sin(a)*r]);i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])}x.strokeStyle='rgba(150,185,230,.16)';x.stroke()}
  for(const tt of [-.75,-.28,.1,.38,.72]){x.beginPath();for(let i=0;i<=64;i++){const a=i/64*6.283,q=pr([Math.cos(a)*er(tt),YC+tt*B,Math.sin(a)*er(tt)]);i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])}x.strokeStyle=tt===-.28||tt===.38?'rgba(150,185,230,.32)':'rgba(150,185,230,.12)';x.stroke()}
  // floor grid
  x.strokeStyle='rgba(11,87,162,.35)';for(let g=-3;g<=3;g++){let a=pr([g*.4,0,-1.3]),b=pr([g*.4,0,1.3]);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke();a=pr([-1.3,0,g*.4]);b=pr([1.3,0,g*.4]);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()}
  // camera triggers
  const fire=Math.floor(t*9)%16,ph=(t*9)%1;const chest=pr([0,1.25,0]);
  cams.forEach((c,i)=>{const q=pr(c),hot=i===fire||i===(fire+8)%16;
   if(hot){x.strokeStyle=`rgba(254,102,1,${.7*(1-ph)})`;x.lineWidth=1.2;x.beginPath();x.moveTo(q[0],q[1]);x.lineTo(chest[0],chest[1]);x.stroke();x.lineWidth=1}
   const s=5*q[3];x.fillStyle=hot?ORG:(q[2]>0?'rgba(200,220,245,.35)':'rgba(220,235,255,.85)');x.fillRect(q[0]-s,q[1]-s*.7,s*2,s*1.4)});
  // scan plane
  const sy=.05+(Math.sin(t*.7)*.5+.5)*2.0;
  const pts=figure.map(p=>pr(p));
  const order=pts.map((q,i)=>i).sort((a,b)=>pts[b][2]-pts[a][2]);
  for(const i of order){const q=pts[i],p=figure[i],d=Math.abs(p[1]-sy),hit=d<.05;
   const r=(hit?1.9:1.25)*q[3];x.fillStyle=hit?ORG:`rgba(${200+q[2]*30|0},${222},${255},${.55+.35*(1-q[2])})`;x.fillRect(q[0]-r,q[1]-r,r*2,r*2)}
  const a=pr([-.85,sy,0]),b=pr([.85,sy,0]);x.strokeStyle='rgba(254,102,1,.35)';x.setLineDash([3,5]);x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke();x.setLineDash([]);
  const fr=Math.floor(t*25),pad=n=>String(n).padStart(2,'0');tc.textContent=`00:${pad(Math.floor(fr/1500)%60)}:${pad(Math.floor(fr/25)%60)}:${pad(fr%25)}`;
 });
}

/* signal tracks */
if($('sig')){
 const cv=document.getElementById('sig');
 const T=[['RGB ×16','rgb'],['Audio','aud'],['Mocap','moc'],['LiDAR','lid'],['EMG','emg'],['EDA','eda'],['EEG','eeg']];
 const N=(a)=>Math.sin(a)*.5+Math.sin(a*2.3+1)*.3+Math.sin(a*5.1+2)*.2;
 loop(cv,(x,w,h,t)=>{
  x.clearRect(0,0,w,h);const L=w<560?62:92,th=h/T.length,ph=L+(w-L)*.72,sp=60;
  x.font='500 12px "JetBrains Mono",monospace';x.textBaseline='middle';
  T.forEach((tr,k)=>{const y0=k*th,cy=y0+th/2,amp=th*.36;
   x.fillStyle='#93a8c4';x.fillText(tr[0],4,cy);
   x.strokeStyle='rgba(160,190,230,.12)';x.beginPath();x.moveTo(L,y0+th);x.lineTo(w,y0+th);x.stroke();
   const at=px=>t*sp/40+(px-L)/40;
   x.strokeStyle=k%2?'#7fb2ea':'#cfe0f5';x.fillStyle=x.strokeStyle;x.lineWidth=1.2;
   if(tr[1]==='rgb'){const fw=26,off=(t*sp)%fw;for(let px=L-off;px<w;px+=fw){if(px<L)continue;x.globalAlpha=.25+.25*((Math.floor((px+t*sp)/fw))%3===0);x.fillRect(px+1,cy-amp*.8,fw-4,amp*1.6);x.globalAlpha=1}}
   else if(tr[1]==='lid'){const R=rnd(3);for(let i=0;i<260;i++){const u=R(),v=R();const px=L+((u*(w-L)-t*sp)%(w-L)+(w-L))%(w-L);x.globalAlpha=.3+.5*v;x.fillRect(px,cy+(v-.5)*amp*2*(.4+.6*Math.abs(Math.sin(u*40))),1.6,1.6)}x.globalAlpha=1}
   else if(tr[1]==='eeg'){for(let c=0;c<5;c++){x.globalAlpha=.35+c*.1;x.beginPath();for(let px=L;px<w;px+=2){const a=at(px);const v=N(a*3+c*1.7)*.35+N(a*9+c)*.15;const yy=y0+th*(.18+c*.16)+v*th*.12;px===L?x.moveTo(px,yy):x.lineTo(px,yy)}x.stroke()}x.globalAlpha=1}
   else{x.beginPath();for(let px=L;px<w;px+=1.5){const a=at(px);let v;
     if(tr[1]==='aud'){v=Math.sin(a*30)*(.25+.75*Math.max(0,N(a*.6)))}
     else if(tr[1]==='moc'){v=N(a*.8)}
     else if(tr[1]==='emg'){const burst=Math.max(0,Math.sin(a*.9))**6;v=(Math.sin(a*97)*Math.sin(a*53))*(.08+.92*burst)}
     else{v=N(a*.25)*.8}
     const yy=cy-v*amp;px===L?x.moveTo(px,yy):x.lineTo(px,yy)}x.stroke();
    if(tr[1]==='moc'){x.globalAlpha=.4;x.beginPath();for(let px=L;px<w;px+=2){const a=at(px);const yy=cy-N(a*.8+2)*amp*.8;px===L?x.moveTo(px,yy):x.lineTo(px,yy)}x.stroke();x.globalAlpha=1}}
  });
  x.strokeStyle=ORG;x.lineWidth=1.5;x.beginPath();x.moveTo(ph,0);x.lineTo(ph,h);x.stroke();
  x.fillStyle=ORG;for(let k=0;k<T.length;k++){x.beginPath();x.arc(ph,k*th+th/2,3.2,0,6.283);x.fill()}
 });
}

/* dataset card art */
document.querySelectorAll('[data-art]').forEach(cv=>{
 const kind=cv.dataset.art;
 const P=kind==='yoga'?figure:body(900,{...tree,kneeR:[.12,.52,.06],ankR:[.12,.08,0],toeR:[.12,.03,.13],elL:[-.48,1.5,.05],wrL:[-.72,1.55,.08],hand:[-.74,1.56,.08],elR:[.33,1.72,.05],wrR:[.32,1.98,.1],limbs:tree.limbs.filter(l=>!(l[0]==='wrR'&&l[1]==='hand'))});
 loop(cv,(x,w,h,t)=>{
  x.clearRect(0,0,w,h);const S=h/2.55,cy=h*.93;
  if(kind==='yoga'){[-.9,0,.9].forEach((o,k)=>{const ang=t*.3+k*2.094,ca=Math.cos(ang),sa=Math.sin(ang),cx=w/2+o*w*.32;for(const p of P){if((p[0]*31+p[1]*17)%1>.55)continue;const X=p[0]*ca-p[2]*sa;x.fillStyle=k===1?'#e7f0fb':'rgba(150,185,230,.6)';x.fillRect(cx+X*S*.82,cy-p[1]*S*.82,1.4,1.4)}});
   x.strokeStyle='rgba(254,102,1,.8)';x.beginPath();x.arc(w/2+.0*S,cy-1.68*S*.82,7,0,6.283);x.stroke()}
  else if(kind==='gesture'){const ang=Math.sin(t*.6)*.6,ca=Math.cos(ang),sa=Math.sin(ang),cx=w/2;
   for(let i=0;i<70;i++){const yy=h*(i/70);x.fillStyle=`rgba(11,87,162,${.25+.2*Math.sin(i+t*3)})`;x.fillRect(0,yy,w,1)}
   for(const p of P){const X=p[0]*ca-p[2]*sa,Z=p[0]*sa+p[2]*ca;x.fillStyle=`rgba(${Z>0?254:230},${Z>0?140:240},${Z>0?60:255},.8)`;x.fillRect(cx+X*S,cy-p[1]*S,1.5,1.5)}}
  else{const cx=w*.3;const sk=[[0,1.0],[0,1.33],[0,1.53],[0,1.68]];
   for(const p of P){if((p[0]*53+p[1]*29)%1>.5)continue;x.fillStyle='rgba(150,185,230,.55)';x.fillRect(cx+p[0]*S,cy-p[1]*S,1.3,1.3)}
   const sw=Math.sin(t*1.6);const J=[[0,1.0],[0,1.5],[-.2,1.45],[-.3+.1*sw,1.15],[.2,1.45],[.32-.1*sw,1.2],[-.09,.96],[-.12-.1*sw,.52],[-.1-.15*sw,.08],[.09,.96],[.12+.1*sw,.52],[.1+.15*sw,.08],[0,1.68]];
   const E=[[0,1],[1,2],[2,3],[1,4],[4,5],[0,6],[6,7],[7,8],[0,9],[9,10],[10,11],[1,12]];
   const ox=w*.68;x.strokeStyle=ORG;x.lineWidth=2;E.forEach(e=>{x.beginPath();x.moveTo(ox+J[e[0]][0]*S,cy-J[e[0]][1]*S);x.lineTo(ox+J[e[1]][0]*S,cy-J[e[1]][1]*S);x.stroke()});
   x.fillStyle='#fff';J.forEach(j=>{x.beginPath();x.arc(ox+j[0]*S,cy-j[1]*S,2.6,0,6.283);x.fill()});
   x.strokeStyle='rgba(150,185,230,.4)';x.setLineDash([3,4]);x.beginPath();x.moveTo(w*.42,h*.55);x.lineTo(w*.56,h*.55);x.stroke();x.setLineDash([])}
 });
});

/* closing dots */
if($('dots')){
 const cv=document.getElementById('dots');
 loop(cv,(x,w,h,t)=>{x.clearRect(0,0,w,h);const g=26;for(let yy=g/2;yy<h;yy+=g)for(let xx=g/2;xx<w;xx+=g){const d=Math.hypot(xx-w*.78,yy-h*.5)/g;const v=Math.sin(d*.55-t*1.4)*.5+.5;x.fillStyle=v>.93?ORG:`rgba(255,255,255,${.12+.35*v})`;const r=1+1.4*v;x.fillRect(xx-r/2,yy-r/2,r,r)}});
}
// style comparison: one video holds every style in a grid, drawn twice into one canvas, so both sides stay frame-locked
{
  const STY=[['Skeleton',0,0],['Realistic',1,0],['Anime',2,0],['3D animated',0,1],['Stylised',1,1]];
  const box=document.getElementById('cmp'),cv=document.getElementById('cmpCanvas'),vd=document.getElementById('cmpVideo'),bar=document.getElementById('cmpBar'),sl=document.getElementById('cmpL'),sr=document.getElementById('cmpR');
  if(box&&cv&&vd){
    const opts=STY.map((t,i)=>`<option value="${i}">${t[0]}</option>`).join('');
    sl.innerHTML=opts;sr.innerHTML=opts;sl.value='0';sr.value='1';
    let split=.5;const g=cv.getContext('2d');
    const size=()=>{const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);cv.width=Math.round(r.width*d);cv.height=Math.round(r.height*d);draw()};
    const cell=(i)=>{const vw=vd.videoWidth/3,vh=vd.videoHeight/2;return[STY[i][1]*vw,STY[i][2]*vh,vw,vh]};
    function draw(){
      if(!vd.videoWidth){return}
      const W=cv.width,H=cv.height,x=Math.round(W*split),a=cell(+sl.value),b=cell(+sr.value);
      g.drawImage(vd,a[0],a[1],a[2],a[3],0,0,W,H);
      g.save();g.beginPath();g.rect(x,0,W-x,H);g.clip();g.drawImage(vd,b[0],b[1],b[2],b[3],0,0,W,H);g.restore();
    }
    const set=v=>{split=Math.min(Math.max(v,0),1);bar.style.left=(split*100)+'%';bar.setAttribute('aria-valuenow',Math.round(split*100));draw()};
    const loop=()=>{draw();vd.requestVideoFrameCallback?vd.requestVideoFrameCallback(loop):requestAnimationFrame(loop)};
    vd.addEventListener('loadeddata',()=>{size();loop()},{once:true});
    new ResizeObserver(size).observe(cv);
    let drag=false;
    const at=e=>{const r=cv.getBoundingClientRect();set((e.clientX-r.left)/r.width)};
    box.addEventListener('pointerdown',e=>{if(e.target.closest('select'))return;drag=true;box.setPointerCapture(e.pointerId);at(e)});
    box.addEventListener('pointermove',e=>{if(drag)at(e)});
    box.addEventListener('pointerup',()=>{drag=false});box.addEventListener('pointercancel',()=>{drag=false});
    bar.addEventListener('keydown',e=>{const k={ArrowLeft:-.05,ArrowRight:.05,Home:-1,End:1}[e.key];if(k!==undefined){e.preventDefault();set(split+k)}});
    sl.addEventListener('change',draw);sr.addEventListener('change',draw);
    const RMc=matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(RMc){vd.addEventListener('loadeddata',draw)}else new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const p=vd.play();if(p)p.catch(()=>{})}else vd.pause()}),{threshold:.2}).observe(box);
  }
}

// sample reel: play on screen, pause off screen, no autoplay if reduced motion
document.querySelectorAll('.clip video:not(#cmpVideo)').forEach(v=>{
  if(RM){v.controls=true;return}
  new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const p=v.play();if(p)p.catch(()=>{v.controls=true})}else v.pause()}),{threshold:.25}).observe(v);
});

/* ---------- eight data streams ---------- */
if($('sttabs')){
const COLS=['RGB / RGB-D video','Wrist or head camera','Robot joint state','Actions & commands','Force / torque','Tactile','IMU','Foot contact','LiDAR','Motion capture & hand tracking','Odometry & position','Language & audio'];
const ST=[
{k:'grip',name:'Hand-object and bimanual manipulation',lede:'Hands on objects, one or two at a time: how a robot reaches, closes, lifts, hands over and lets go.',collect:['Pick, place, grasp, lift and release','Sorting and stacking objects','Opening doors, drawers and containers','Using tools and assembling parts','Two-handed coordination'],sensors:['RGB','RGB-D','Wrist camera','Joint positions','Joint velocities','Gripper state','End-effector pose','Force / torque'],forw:'Humanoid companies, warehouse automation, industrial robotics and general-purpose robot developers.',m:[0,1,2,4]},
{k:'tele',name:'Teleoperation and human demonstration',lede:'An expert operator drives the robot, and every command is recorded beside the robot’s response.',collect:['Robot demonstrations driven by a human operator','Hand and arm movement','Whole-body task execution','Operator commands and robot responses','Successful and unsuccessful demonstrations'],sensors:['RGB cameras','Robot joint states','Action commands','End-effector pose','Controller inputs','Timestamps'],forw:'Vision-language-action model developers, humanoid manufacturers and Physical AI startups.',m:[0,2,3]},
{k:'force',name:'Force, torque and tactile interaction',lede:'What contact actually feels like, not just how it looks.',collect:['Grasping force','Contact and slip detection','Pushing, pulling and pressing','Deforming and handling objects','Safe physical contact between people and robots'],sensors:['Six-axis force / torque','Tactile sensors','Joint torque','RGB-D'],forw:'Dexterous manipulation, industrial robotics, humanoid hands and precision automation.',rare:1,m:[0,2,4,5]},
{k:'walk',name:'Locomotion and whole-body movement',lede:'Walking, turning, climbing and catching balance, with motion-capture ground truth.',collect:['Walking forward, backward and sideways','Turning and changing direction','Climbing and descending stairs','Walking on uneven ground','Keeping and recovering balance','Walking while carrying objects'],sensors:['IMU','Joint states','Foot pressure and contact','RGB-D','LiDAR','Motion-capture ground truth'],forw:'Humanoid robot manufacturers, mobile robotics and legged robotics.',m:[0,2,6,7,8,9]},
{k:'nav',name:'Navigation and spatial understanding',lede:'Finding a way through rooms, corridors and crowds without touching anything.',collect:['Indoor and outdoor navigation','Avoiding obstacles','Avoiding people and moving objects','Spatial mapping and localisation','Moving through crowded spaces'],sensors:['RGB','RGB-D','LiDAR','IMU','Odometry','Ground-truth position'],forw:'Autonomous mobile robots, warehouse robotics, service robots and mobile manipulation.',m:[0,6,8,10]},
{k:'ego',name:'Egocentric human activity and motion',lede:'Everyday tasks seen through the performer’s own eyes, with every finger tracked.',collect:['First-person video of daily activity','Hand-object interaction','Human demonstrations of daily tasks','Body and hand skeletal movement','Retargeting human motion onto robots'],sensors:['Head-mounted RGB','Motion capture','Hand tracking','Wearable motion sensors'],forw:'Humanoid robotics, imitation learning, household robots and human-robot interaction.',rare:1,link:1,m:[1,6,9]},
{k:'vla',name:'Vision-language-action',lede:'A spoken instruction, what the robot saw, and what it did next, tied together step by step.',collect:['Natural-language commands','The matching visual observations','The robot action for each instruction','Multi-step task demonstrations','Decisions that depend on context'],sensors:['RGB / RGB-D','Language and audio','Robot state','Action trajectories'],forw:'Foundation-model companies, Physical AI developers and general-purpose humanoid platforms.',say:1,m:[0,2,3,11]},
{k:'fail',name:'Failure, recovery and long-horizon tasks',lede:'The dropped object and the second try, kept and labelled instead of cut.',collect:['Failed grasps and dropped objects','Collisions and blocked paths','Recovery actions','Repeated attempts and replanning','Long sequences of many subtasks'],sensors:['Every observation stream','Actions','Robot state','Contact','Failure and recovery labels'],forw:'Reliable autonomous robots, industrial deployment and safety-critical Physical AI.',rare:1,m:[0,2,3,4,5]}
];
const two=i=>String(i+1).padStart(2,'0');
const tabs=document.getElementById('sttabs'),info=document.getElementById('stinfo'),tag=document.getElementById('sttag'),rare=document.getElementById('strare'),mx=document.getElementById('stmx');
tabs.innerHTML=ST.map((d,i)=>`<button role="tab" id="sttab${i}" aria-controls="stpanel" aria-selected="false" tabindex="-1" data-i="${i}"><span class="no">${two(i)}</span><span>${esc(d.name)}</span><span class="pg"></span></button>`).join('');
mx.innerHTML='<caption class="lbl" style="caption-side:bottom;text-align:left;padding-top:8px">Sensors grouped by kind. Failure and recovery data also carries explicit failure and recovery labels.</caption><thead><tr><th scope="col"><span>stream</span></th>'+COLS.map(c=>`<th scope="col"><span>${esc(c)}</span></th>`).join('')+'</tr></thead><tbody>'+ST.map((d,i)=>`<tr data-i="${i}"><th scope="row"><button data-i="${i}"><span class="no">${two(i)}</span>${esc(d.name)}</button></th>`+COLS.map((c,j)=>d.m.includes(j)?`<td><i title="${esc(c)}"></i><span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">recorded</span></td>`:'<td class="no-s"></td>').join('')+'</tr>').join('')+'</tbody>';
let cur=-1,auto=!RM,since=0;
function show(i,user){
 if(user)auto=false;
 cur=i;since=performance.now();const d=ST[i];
 tabs.querySelectorAll('button').forEach((b,j)=>{b.setAttribute('aria-selected',j===i);b.tabIndex=j===i?0:-1;b.querySelector('.pg').style.width='0'});
 document.getElementById('stpanel').setAttribute('aria-labelledby','sttab'+i);
 mx.querySelectorAll('tbody tr').forEach((r,j)=>r.classList.toggle('on',j===i));
 tag.innerHTML=`/ task type <b>${two(i)}</b> of 08`;
 rare.hidden=!d.rare;
 info.innerHTML=`<div><h3>${esc(d.name)}</h3><p class="lede">${esc(d.lede)}</p></div>`+
  (d.say?`<div class="say"><span class="hi" lang="hi">लाल बोतल उठाकर उसे मेज़ पर रख दो।</span><span class="en">“Pick up the red bottle and put it on the table.” · example instruction in Hindi</span></div>`:'')+
  `<div class="cols"><div><h4>What we capture</h4><ul>${d.collect.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>${d.link?'<p style="margin-top:14px"><a class="link" href="#sample">see retargeting in the sample reel ↑</a></p>':''}</div><div><h4>Signals recorded</h4><div class="chips">${d.sensors.map(c=>`<span>${esc(c)}</span>`).join('')}</div><p class="for"><b>Built for</b> ${esc(d.forw)}</p></div></div>`;
}
tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(+b.dataset.i,true)});
tabs.addEventListener('keydown',e=>{const k=e.key;let n=null;if(k==='ArrowDown'||k==='ArrowRight')n=(cur+1)%8;if(k==='ArrowUp'||k==='ArrowLeft')n=(cur+7)%8;if(k==='Home')n=0;if(k==='End')n=7;if(n!==null){e.preventDefault();show(n,true);tabs.children[n].focus()}});
mx.addEventListener('click',e=>{const b=e.target.closest('button');if(b){show(+b.dataset.i,true);document.getElementById('stpanel').scrollIntoView({behavior:RM?'auto':'smooth',block:'center'})}});
show(0);

const INK='#eef3fa',SKY='#6fa8e8',DIM='rgba(160,190,230,.22)',RED='#ff4d3d';
const lerp=(a,b,t)=>a+(b-a)*t,cl=v=>Math.max(0,Math.min(1,v)),ez=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
function floor(x,w,y){x.strokeStyle=DIM;x.lineWidth=1;x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke();for(let i=0;i<w;i+=28){x.beginPath();x.moveTo(i,y);x.lineTo(i-14,y+10);x.stroke()}}
function arm(x,bx,by,ex,ey,L,open){const dx=ex-bx,dy=ey-by,d=Math.min(Math.hypot(dx,dy),2*L-1),a=Math.atan2(dy,dx),b=Math.acos(cl(d/(2*L))),a1=a-b;const jx=bx+Math.cos(a1)*L,jy=by+Math.sin(a1)*L;
 x.strokeStyle=INK;x.lineWidth=7;x.lineCap='round';x.beginPath();x.moveTo(bx,by);x.lineTo(jx,jy);x.lineTo(ex,ey);x.stroke();
 x.fillStyle=ORG;[[bx,by],[jx,jy],[ex,ey]].forEach(([px,py])=>{x.beginPath();x.arc(px,py,5,0,7);x.fill()});
 const g=open?12:6;x.lineWidth=4;x.strokeStyle=INK;x.beginPath();x.moveTo(ex-g,ey);x.lineTo(ex-g,ey+16);x.moveTo(ex+g,ey);x.lineTo(ex+g,ey+16);x.moveTo(ex-g,ey);x.lineTo(ex+g,ey);x.stroke()}
function box(x,cx,by,s,fill){x.lineWidth=2;x.strokeStyle=ORG;x.fillStyle=fill?'rgba(254,102,1,.35)':'rgba(254,102,1,.12)';x.fillRect(cx-s/2,by-s,s,s);x.strokeRect(cx-s/2,by-s,s,s)}
function lab(x,s,px,py,c){x.font='500 11px "JetBrains Mono",monospace';x.fillStyle=c||'rgba(201,214,232,.7)';x.fillText(s,px,py)}
const hist=[];
const ART={
grip(x,w,h,t){const fy=h*.86;floor(x,w,fy);const P=4,cyc=Math.floor(t/P),p=(t%P)/P,dir=cyc%2;const A=w*(dir?.72:.28),B=w*(dir?.28:.72),s=Math.min(42,h*.14),top=fy-s,hx=w*.5,hy=h*.3;
 let ex,ey,held=false,bx=A;
 if(p<.22){const e=ez(p/.22);ex=lerp(hx,A,e);ey=lerp(hy,top-16,e)}else if(p<.3){ex=A;ey=top-16}else if(p<.72){const q=ez((p-.3)/.42);ex=lerp(A,B,q);ey=top-16-Math.sin(q*Math.PI)*h*.28;held=true}else if(p<.8){ex=B;ey=top-16}else{const e=ez((p-.8)/.2);ex=lerp(B,hx,e);ey=lerp(top-16,hy,e)}
 if(p>=.72)bx=B;box(x,held?ex:bx,held?ey+16+s:fy,s,held);arm(x,w*.5,fy,ex,ey,h*.42,!(p>=.26&&p<.76));
 lab(x,held?'gripper: closed · holding':'gripper: open',w*.5-90,h*.96)},
tele(x,w,h,t){x.strokeStyle=DIM;x.setLineDash([4,6]);x.beginPath();x.moveTo(w/2,h*.14);x.lineTo(w/2,h*.94);x.stroke();x.setLineDash([]);
 const path=(tt,ox)=>[ox+Math.sin(tt*1.3)*w*.14,h*.55+Math.sin(tt*2.6+1)*h*.22];
 for(const [ox,lag,c,name] of [[w*.25,0,SKY,'operator'],[w*.75,.35,ORG,'robot']]){x.strokeStyle=c;x.lineWidth=2;x.globalAlpha=.5;x.beginPath();for(let i=0;i<60;i++){const [px,py]=path(t-lag-i*.03,ox);i?x.lineTo(px,py):x.moveTo(px,py)}x.stroke();x.globalAlpha=1;const [px,py]=path(t-lag,ox);x.fillStyle=c;x.beginPath();x.arc(px,py,8,0,7);x.fill();lab(x,name,ox-28,h*.92)}
 const [a,b]=path(t,w*.25),[c,d]=path(t-.35,w*.75);x.strokeStyle='rgba(254,102,1,.45)';x.setLineDash([2,5]);x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke();x.setLineDash([]);lab(x,'operator command → robot response',w/2-100,h*.2,'rgba(254,102,1,.85)')},
force(x,w,h,t){const pr=Math.pow(Math.max(0,Math.sin(t*1.7)),1.4);hist.push(pr);if(hist.length>220)hist.shift();
 const cx=w*.3,py=h*.72,pw=Math.min(w*.32,260);x.fillStyle='rgba(111,168,232,.18)';x.strokeStyle=SKY;x.lineWidth=2;x.beginPath();x.moveTo(cx-pw/2,py);for(let i=0;i<=40;i++){const u=i/40,xx=cx-pw/2+u*pw,dd=Math.exp(-Math.pow((u-.5)*6,2))*pr*h*.08;x.lineTo(xx,py+dd)}x.lineTo(cx+pw/2,py+h*.16);x.lineTo(cx-pw/2,py+h*.16);x.closePath();x.fill();x.stroke();
 const fy=py-h*.2+pr*h*.2;x.fillStyle=INK;x.beginPath();x.arc(cx,fy-14,16,0,7);x.fill();x.fillRect(cx-9,fy-70,18,56);
 x.strokeStyle=ORG;x.lineWidth=3;x.beginPath();x.moveTo(cx+34,fy-40);x.lineTo(cx+34,fy-40+pr*50+8);x.stroke();x.fillStyle=ORG;x.beginPath();x.moveTo(cx+28,fy-34+pr*50+8);x.lineTo(cx+40,fy-34+pr*50+8);x.lineTo(cx+34,fy-24+pr*50+8);x.fill();
 const gx=w*.56,gw=w*.4,gy=h*.25,gh=h*.5;x.strokeStyle=DIM;x.lineWidth=1;x.strokeRect(gx,gy,gw,gh);x.strokeStyle=ORG;x.lineWidth=2;x.beginPath();hist.forEach((v,i)=>{const xx=gx+gw*(i/219),yy=gy+gh-v*gh*.9;i?x.lineTo(xx,yy):x.moveTo(xx,yy)});x.stroke();
 lab(x,'contact force over time',gx,gy-8);lab(x,pr>.85?'contact · slip check':'contact',cx-30,h*.97)},
walk(x,w,h,t){const gy=h*.86,cx=w*.42,sp=t*3.2;x.strokeStyle=DIM;x.beginPath();x.moveTo(0,gy);x.lineTo(w,gy);x.stroke();const off=(t*70)%40;for(let i=-1;i<w/40+1;i++){x.beginPath();x.moveTo(i*40-off,gy);x.lineTo(i*40-off-10,gy+8);x.stroke()}
 const L=h*.19,hip=[cx,gy-2*L-6+Math.abs(Math.sin(sp))*4];const leg=ph=>{const a=Math.sin(ph)*.55,k=Math.max(0,Math.sin(ph+1.4))*.75;const kx=hip[0]+Math.sin(a)*L,ky=hip[1]+Math.cos(a)*L;const fx=kx+Math.sin(a-k)*L,fy=Math.min(gy,ky+Math.cos(a-k)*L);return [kx,ky,fx,fy]};
 const sh=[cx,hip[1]-L*1.25];x.lineCap='round';
 for(const [ph,c] of [[sp+Math.PI,'rgba(238,243,250,.45)'],[sp,INK]]){const [kx,ky,fx,fy]=leg(ph);x.strokeStyle=c;x.lineWidth=6;x.beginPath();x.moveTo(hip[0],hip[1]);x.lineTo(kx,ky);x.lineTo(fx,fy);x.stroke();if(gy-fy<2){x.fillStyle=ORG;x.beginPath();x.arc(fx,gy,5,0,7);x.fill()}
  const a=-Math.sin(ph)*.5;x.beginPath();x.moveTo(sh[0],sh[1]);x.lineTo(sh[0]+Math.sin(a)*L*.8,sh[1]+Math.cos(a)*L*.8);x.stroke()}
 x.strokeStyle=INK;x.lineWidth=7;x.beginPath();x.moveTo(hip[0],hip[1]);x.lineTo(sh[0],sh[1]);x.stroke();x.fillStyle=INK;x.beginPath();x.arc(sh[0],sh[1]-L*.32,L*.2,0,7);x.fill();
 x.fillStyle=ORG;x.fillRect(sh[0]-6,sh[1]+L*.3,12,10);
 const gx=w*.64,gw=w*.32;lab(x,'IMU · pitch',gx,h*.24);x.strokeStyle=SKY;x.lineWidth=2;x.beginPath();for(let i=0;i<=80;i++){const tt=t-(80-i)*.03;const yy=h*.36+Math.sin(tt*6.4)*h*.05+Math.sin(tt*1.3)*h*.02;i?x.lineTo(gx+gw*i/80,yy):x.moveTo(gx,yy)}x.stroke();
 lab(x,'foot contact',gx,h*.56);for(let i=0;i<=40;i++){const tt=t-(40-i)*.06;const on=Math.sin(tt*3.2)>0;x.fillStyle=on?ORG:DIM;x.fillRect(gx+gw*i/41,h*.6,gw/45,8);x.fillStyle=!on?SKY:DIM;x.fillRect(gx+gw*i/41,h*.6+12,gw/45,8)}},
nav(x,w,h,t){const ob=[[.18,.22,.14,.18],[.48,.12,.1,.3],[.7,.55,.18,.14],[.25,.62,.12,.2],[.82,.18,.08,.16]];x.fillStyle='rgba(111,168,232,.14)';x.strokeStyle='rgba(111,168,232,.5)';x.lineWidth=1;ob.forEach(([a,b,c,d])=>{x.fillRect(a*w,b*h,c*w,d*h);x.strokeRect(a*w,b*h,c*w,d*h)});
 const path=u=>{u=u%1;const a=u*6.283;return [w*(.5+Math.cos(a)*.36),h*(.52+Math.sin(2*a)*.3)]};x.strokeStyle='rgba(254,102,1,.35)';x.setLineDash([3,6]);x.beginPath();for(let i=0;i<=120;i++){const [px,py]=path(i/120);i?x.lineTo(px,py):x.moveTo(px,py)}x.stroke();x.setLineDash([]);
 const u=t*.06,[rx,ry]=path(u),[nx,ny]=path(u+.005),hd=Math.atan2(ny-ry,nx-rx);
 const sw=t*3.4;const g=x.createRadialGradient(rx,ry,0,rx,ry,h*.45);g.addColorStop(0,'rgba(254,102,1,.35)');g.addColorStop(1,'rgba(254,102,1,0)');x.fillStyle=g;x.beginPath();x.moveTo(rx,ry);x.arc(rx,ry,h*.45,sw,sw+.7);x.closePath();x.fill();
 const px=w*(.1+((t*.05)%1)*.8),py=h*.88;x.fillStyle=SKY;x.beginPath();x.arc(px,py,7,0,7);x.fill();lab(x,'person',px-22,py-12);
 x.save();x.translate(rx,ry);x.rotate(hd);x.fillStyle=INK;x.beginPath();x.moveTo(12,0);x.lineTo(-9,8);x.lineTo(-5,0);x.lineTo(-9,-8);x.closePath();x.fill();x.restore();lab(x,'LiDAR sweep · odometry',16,h*.96)},
ego(x,w,h,t){x.fillStyle='rgba(111,168,232,.12)';x.beginPath();x.moveTo(w*.08,h);x.lineTo(w*.3,h*.55);x.lineTo(w*.7,h*.55);x.lineTo(w*.92,h);x.closePath();x.fill();
 const cx=w*.56,cy=h*.6;x.strokeStyle=INK;x.lineWidth=2;x.fillStyle='rgba(238,243,250,.12)';x.fillRect(cx-22,cy-50,44,50);x.strokeRect(cx-22,cy-50,44,50);x.beginPath();x.arc(cx+22,cy-25,12,-1.4,1.4);x.stroke();
 const p=(Math.sin(t*1.1)+1)/2;
 for(const side of [-1,1]){const reach=side>0?p:p*.4;const wx=lerp(w*(.5+side*.42),side>0?cx+40:w*.36,ez(reach)),wy=lerp(h*1.05,side>0?cy-20:h*.75,ez(reach));
  const pts=[[wx,wy]];x.strokeStyle='rgba(238,243,250,.75)';x.lineWidth=3;x.lineCap='round';
  for(let f=0;f<5;f++){const a=-Math.PI/2+side*(-.9+f*.38)*-1-(side>0?.6:-.6),l=(f===0?20:28)*(1-.25*reach*(side>0));let px=wx,py=wy;x.beginPath();x.moveTo(px,py);for(let s=0;s<3;s++){const ang=a+s*.35*reach*side*-1;px+=Math.cos(ang)*l/2.2;py+=Math.sin(ang)*l/2.2;x.lineTo(px,py);pts.push([px,py])}x.stroke()}
  x.fillStyle=ORG;pts.forEach(([a,b])=>{x.beginPath();x.arc(a,b,2.6,0,7);x.fill()});x.fillStyle='rgba(238,243,250,.85)';x.beginPath();x.arc(wx,wy,11,0,7);x.fill()}
 x.strokeStyle='rgba(254,102,1,.7)';x.lineWidth=2;const m=16,c=22;[[m,m,1,1],[w-m,m,-1,1],[m,h-m,1,-1],[w-m,h-m,-1,-1]].forEach(([a,b,sx,sy])=>{x.beginPath();x.moveTo(a,b+sy*c);x.lineTo(a,b);x.lineTo(a+sx*c,b);x.stroke()});lab(x,'head cam · hand tracking',m+8,h-m-8)},
vla(x,w,h,t){const W=['लाल','बोतल','उठाकर','उसे','मेज़','पर','रख','दो'],P=7,p=(t%P)/P;x.font='700 '+Math.round(Math.min(24,h*.08))+'px "Noto Sans Devanagari",sans-serif';let px=w*.06;const ty=h*.28;W.forEach((s,i)=>{const on=p>i*.07;x.fillStyle=on?(i<3?ORG:INK):'rgba(238,243,250,.2)';x.fillText(s,px,ty);px+=x.measureText(s).width+10});
 const fy=h*.88;floor(x,w,fy);const tx=w*.66,tw=w*.24,tt=fy-h*.22;x.strokeStyle=SKY;x.lineWidth=3;x.beginPath();x.moveTo(tx,tt);x.lineTo(tx+tw,tt);x.moveTo(tx+10,tt);x.lineTo(tx+10,fy);x.moveTo(tx+tw-10,tt);x.lineTo(tx+tw-10,fy);x.stroke();lab(x,'मेज़ · table',tx,tt+18,'rgba(111,168,232,.9)');
 const q=ez(cl((p-.55)/.35)),bx0=w*.2,bxx=lerp(bx0,tx+tw/2,q),byy=lerp(fy,tt,q)-Math.sin(q*Math.PI)*h*.18;
 x.strokeStyle='rgba(254,102,1,.4)';x.setLineDash([3,5]);x.beginPath();for(let i=0;i<=30;i++){const u=i/30;const a=lerp(bx0,tx+tw/2,u),b=lerp(fy,tt,u)-Math.sin(u*Math.PI)*h*.18;i?x.lineTo(a,b):x.moveTo(a,b)}x.stroke();x.setLineDash([]);
 const bw=18,bh=46;x.fillStyle=RED;x.fillRect(bxx-bw/2,byy-bh,bw,bh);x.fillRect(bxx-5,byy-bh-10,10,10);lab(x,p<.55?'observe → locate the red bottle':p<.9?'act → lift and carry':'done → placed',w*.06,h*.42,'rgba(201,214,232,.8)')},
fail(x,w,h,t){const P=7,p=(t%P)/P,fy=h*.74;floor(x,w,fy);const s=Math.min(40,h*.13),A=w*.3,B=w*.7;let ex=A,ey=h*.2,held=false,bx=A,by=fy,open=true,mark=null;
 if(p<.1){ey=lerp(h*.2,fy-s-16,ez(p/.1))}else if(p<.22){held=true;open=false;ey=lerp(fy-s-16,h*.3,ez((p-.1)/.12))}else if(p<.34){open=false;ey=h*.3;const q=(p-.22)/.12;by=lerp(h*.3+16+s,fy,q*q);bx=A+q*14;mark='x'}else if(p<.48){ey=lerp(h*.3,h*.2,(p-.34)/.14);bx=A+14;mark='x'}else if(p<.58){ex=A+14;ey=lerp(h*.2,fy-s-16,ez((p-.48)/.1));bx=A+14}else if(p<.85){held=true;open=false;const q=ez((p-.58)/.27);ex=lerp(A+14,B,q);ey=fy-s-16-Math.sin(q*Math.PI)*h*.3}else{ex=B;ey=fy-s-16;bx=B;mark='ok'}
 if(p>=.48&&p<.58)ex=A+14;
 if(held){bx=ex;by=ey+16+s}box(x,bx,by,s,held);arm(x,w*.5,fy,ex,ey,h*.4,open);
 if(mark==='x'){x.strokeStyle=RED;x.lineWidth=3;x.beginPath();x.moveTo(A-30,h*.2);x.lineTo(A-16,h*.2+14);x.moveTo(A-16,h*.2);x.lineTo(A-30,h*.2+14);x.stroke();lab(x,'grasp failed · object dropped',A-30,h*.15,RED)}
 if(mark==='ok'){x.strokeStyle=ORG;x.lineWidth=3;x.beginPath();x.moveTo(B+26,h*.22);x.lineTo(B+32,h*.28);x.lineTo(B+44,h*.16);x.stroke();lab(x,'recovered · placed',B-20,h*.13,ORG)}
 const segs=[[0,.22,SKY,'attempt 1'],[.22,.34,RED,'failure'],[.34,.58,'#a9b9cf','replan'],[.58,1,ORG,'attempt 2']],ty=h*.86,tw=w*.88,tx=w*.06;segs.forEach(([a,b,c,n])=>{x.fillStyle=c;x.globalAlpha=.75;x.fillRect(tx+a*tw,ty,(b-a)*tw-3,7);x.globalAlpha=1;lab(x,n,tx+a*tw,ty+22)});x.fillStyle=INK;x.fillRect(tx+p*tw-1,ty-6,2,19)}
};
loop(document.getElementById('stviz'),(x,w,h,t)=>{x.clearRect(0,0,w,h);ART[ST[cur].k](x,w,h,t);
 if(auto){const el=performance.now()-since,D=8000;const pg=tabs.children[cur]&&tabs.children[cur].querySelector('.pg');if(pg)pg.style.width=Math.min(100,el/D*100)+'%';if(el>D)show((cur+1)%8)}});
tabs.addEventListener('pointerenter',()=>{},{once:true});
document.getElementById('streams').addEventListener('focusin',()=>{auto=false});
}

/* ---------- order form ---------- */
{
const f=document.getElementById('orderform');
if(f){
const err=document.getElementById('ordererr'),out=document.getElementById('orderout'),send=document.getElementById('ordersend');
const MAIL='mira@ihubiitmandi.in,gagan@ihubiitmandi.in';
const NAMES={grip:'Hand-object and bimanual manipulation',tele:'Teleoperation and human demonstration',force:'Force, torque and tactile interaction',walk:'Locomotion and whole-body movement',nav:'Navigation and spatial understanding',ego:'Egocentric human activity and motion',vla:'Vision-language-action',fail:'Failure, recovery and long-horizon tasks'};
const read=()=>{const d=new FormData(f),o={};for(const k of ['name','email','organisation','use','motions','performers','styles','volume','needed_by','notes','website'])o[k]=(d.get(k)||'').toString().trim();o.deliverables=d.getAll('deliverables');o.streams=d.getAll('streams');return o};
const summary=r=>{const L=[['Name',r.name],['Email',r.email],['Organisation',r.organisation],['Use',r.use],['Performers',r.performers],['Deliverables',r.deliverables.join('; ')],['Robot-ready task types',r.streams.map(k=>NAMES[k]||k).join('; ')],['Volume',r.volume],['Needed by',r.needed_by],['Sent from','website form']].filter(x=>x[1]).map(x=>x[0]+': '+x[1]);return ['MI-RA:Datasets custom capture request','',...L,'','Motions to capture:',r.motions].concat(r.styles?['','Styles or characters the motion will drive:',r.styles]:[]).concat(r.notes?['','Notes:',r.notes]:[]).join('\n')};
const subject=r=>('MI-RA:Datasets capture request: '+(r.organisation||r.name)+(r.use?' ('+r.use+')':'')).slice(0,160);
const show=html=>{out.innerHTML=html;out.classList.add('on')};
f.addEventListener('submit',async e=>{
  e.preventDefault();err.textContent='';out.classList.remove('on');
  const r=read();const miss=[];
  if(!r.name)miss.push('your name');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email))miss.push('a valid email');
  if(!r.motions)miss.push('the motions to capture');
  if(miss.length){err.textContent='Please add '+miss.join(', ')+'.';return}
  if(r.website)return;
  send.disabled=true;send.textContent='sending…';
  let ok=false;
  try{const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);const res=await fetch(ROOT+'api/request',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(r),signal:c.signal});clearTimeout(t);ok=res.ok}catch(_){ok=false}
  send.disabled=false;send.textContent='send the request';
  if(ok){f.querySelectorAll('input:not([type=checkbox]),textarea').forEach(x=>x.value='');f.querySelectorAll('input[type=checkbox]').forEach(x=>x.checked=false);show('<p><b>Thanks, your request is with the MI-RA Lab team.</b> They will reply to '+esc(r.email)+' by email.</p>');return}
  const body=summary(r),href='mailto:'+MAIL+'?subject='+encodeURIComponent(subject(r))+'&body='+encodeURIComponent(body);
  show('<p>The form could not send this directly, so please email it to us. Your email app should open with the request filled in. If it does not, copy the text below to '+MAIL.split(',').join(' and ')+'.</p><a class="btn w" href="'+esc(href)+'">open it in my email</a><textarea readonly aria-label="Your request, ready to copy">'+esc(body)+'</textarea>');
  try{location.href=href}catch(_){}
});
}
}

/* ---------- planned synthetic set handed over from the synthetic page ---------- */
{
const of=$('orderform');let d=null;
try{d=JSON.parse(sessionStorage.getItem('dbx-synth')||'null');sessionStorage.removeItem('dbx-synth')}catch(_){}
if(of&&d&&d.txt){
  const m=of.elements.motions;m.value=m.value.trim()?m.value.trim()+'\n\n'+d.txt:d.txt;
  of.elements.use.value='Robotics and Physical AI';
  const tick=v=>{const b=of.querySelector(`[name="deliverables"][value="${v}"]`);if(b)b.checked=true};
  tick('Synthetic variations generated from the capture');tick('Simulated twin paired with the real capture');
  if(d.ann)tick('Annotations');
  const f=d.fmt||[];
  if(f.some(x=>['LeRobot','RLDS','MCAP','HDF5'].includes(x)))tick('Robot learning formats (LeRobot, RLDS, MCAP or HDF5)');
  if(f.some(x=>['OpenUSD','MJCF / URDF'].includes(x)))tick('Simulation assets (OpenUSD, MJCF or URDF)');
}
}

/* ---------- synthetic set builder ---------- */
{
const gf=document.getElementById('genform'),out=document.getElementById('genout'),of=document.getElementById('orderform');
if(gf&&out){
 const vals=n=>[...gf.querySelectorAll(`[name="${n}"]:checked`)].map(i=>i.value);
 const spec=()=>{const src=(gf.querySelector('[name="src"]:checked')||{}).value||'';const v=vals('vary'),a=vals('ann'),f=vals('fmt'),n=gf.elements.n.value,c=gf.elements.chk.checked;
  return [['Start from',src],['Vary',v.join(', ')||'Nothing yet'],['Variations for each real episode',n],['Physics and logic check',c?'Keep only variations that pass':'Keep every variation'],['Annotations',a.join(', ')||'None'],['Export',f.join(', ')||'Not chosen']]};
 const draw=()=>{out.innerHTML=spec().map(r=>`<li><b>${esc(r[0])}</b>${esc(r[1])}</li>`).join('')};
 gf.addEventListener('change',draw);draw();
 gf.addEventListener('submit',e=>{e.preventDefault();
  const txt='Synthetic set\n'+spec().map(r=>r[0]+': '+r[1]).join('\n');
  if(!of){try{sessionStorage.setItem('dbx-synth',JSON.stringify({txt,ann:vals('ann').length>0,fmt:vals('fmt')}))}catch(_){}location.href=ROOT+'order/#order';return}
  const m=of.elements.motions;m.value=m.value.trim()?m.value.trim()+'\n\n'+txt:txt;
  of.elements.use.value='Robotics and Physical AI';
  const tick=v=>{const b=of.querySelector(`[name="deliverables"][value="${v}"]`);if(b)b.checked=true};
  tick('Synthetic variations generated from the capture');tick('Simulated twin paired with the real capture');
  const f=vals('fmt');if(vals('ann').length)tick('Annotations');
  if(f.some(x=>['LeRobot','RLDS','MCAP','HDF5'].includes(x)))tick('Robot learning formats (LeRobot, RLDS, MCAP or HDF5)');
  if(f.some(x=>['OpenUSD','MJCF / URDF'].includes(x)))tick('Simulation assets (OpenUSD, MJCF or URDF)');
  document.getElementById('order').scrollIntoView({behavior:RM?'auto':'smooth'});setTimeout(()=>of.elements.name.focus({preventScroll:true}),RM?0:600);
 });
}
}
}

/* ---------- copy the email address (for visitors whose computer has no mail app set up) ---------- */
document.querySelectorAll('[data-copy]').forEach(b=>{
  const lab=b.querySelector('i');
  b.addEventListener('click',async()=>{
    const t=b.dataset.copy;let ok=false;
    try{await navigator.clipboard.writeText(t);ok=true}catch(_){
      try{const a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();ok=document.execCommand('copy');a.remove()}catch(__){}
    }
    if(lab){lab.textContent=ok?'copied':'select to copy';setTimeout(()=>{lab.textContent='copy'},2200)}
  });
});
