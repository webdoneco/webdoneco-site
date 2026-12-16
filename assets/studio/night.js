'use strict';
(() => {
const $ = s => document.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));
const root=document.documentElement;
const mobile=matchMedia('(max-width:900px)');
const dropdown=$('.has-dd'), toggle=$('#hamburger'), bar=$('#siteHeader'), service=$('.has-dd button');
const expanded=b=>b.getAttribute('aria-expanded')==='true';
let leaveTimer;
function closeServices(){
  clearTimeout(leaveTimer);
  service.setAttribute('aria-expanded','false');
}
function menu(open){
  toggle.classList.toggle('open',open);
  $('#mobileMenu').classList.toggle('open',open);
  $('#mobileMenu').setAttribute('aria-hidden',String(!open));
  toggle.setAttribute('aria-expanded',open);
  if(!open)closeServices();
}
function scrollHeader(){bar.classList.toggle('scrolled',scrollY>20)}
addEventListener('scroll',scrollHeader,{passive:true});
scrollHeader();
toggle.onclick=()=>menu(!expanded(toggle));
service.onclick=e=>{
  clearTimeout(leaveTimer);
  const pointerHover=!mobile.matches && e.detail>0 && matchMedia('(hover:hover)').matches;
  service.setAttribute('aria-expanded',String(!expanded(service)||pointerHover));
};
dropdown.addEventListener('pointerenter',e=>{
  clearTimeout(leaveTimer);
  if(e.pointerType==='mouse'&&!mobile.matches) service.setAttribute('aria-expanded','true');
});
dropdown.addEventListener('pointerleave',()=>{
  if(!mobile.matches)leaveTimer=setTimeout(()=>{
    if(!dropdown.matches(':hover')&&!dropdown.querySelector('a:focus-visible'))closeServices();
  },280);
});
document.addEventListener('focusin',e=>{
  if(!bar.contains(e.target))menu(false);
  if(!dropdown.contains(e.target))service.setAttribute('aria-expanded','false');
});
document.addEventListener('click',e=>{
  if(!bar.contains(e.target)||e.target.closest('a'))menu(false);
  else if(!dropdown.contains(e.target)) service.setAttribute('aria-expanded','false');
});
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  if(expanded(service)){service.setAttribute('aria-expanded','false');service.focus()}
  else if(expanded(toggle)){menu(false);toggle.focus()}
});
mobile.addEventListener('change',()=>menu(false));
$('#year').textContent=new Date().getFullYear();
// Services, including direct links into the accordion
const groups=all('.group'), tabs=all('.tabs button');
function showGroup(n,target) {
  groups.forEach((g,i)=>{
    g.hidden=n!==i;
    tabs[i].setAttribute('aria-pressed',i===n);
    if(i===n){
      const pick=target||g.querySelector('details');
      g.querySelectorAll('details').forEach(d=>d.open=d===pick);
    }
  });
}
tabs.forEach((b,i)=>b.onclick=()=>showGroup(i));
all('.group details').forEach(d=>d.addEventListener('toggle',()=>{
  if(d.open)d.parentElement.querySelectorAll('details[open]').forEach(o=>{if(o!==d)o.open=false});
}));
function openService(hash){
  const target=document.getElementById(hash.slice(1));
  if(!target?.closest('.group'))return;
  showGroup(groups.indexOf(target.closest('.group')),target);
  return target;
}
showGroup(0);
document.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#"]');
  if(!link||e.ctrlKey||e.metaKey||e.shiftKey)return;
  if(openService(link.hash)) {
    e.preventDefault();
    if(location.hash!==link.hash) history.pushState(null,'',link.hash);
    const target=document.getElementById(link.hash.slice(1));
    target.querySelector('summary').focus({preventScroll:true});
    target.scrollIntoView({block:'center'});
  }
});
function fromHash(){
  const target=openService(location.hash);
  if(target)requestAnimationFrame(()=>target.scrollIntoView({block:'center'}));
}
addEventListener('hashchange',fromHash);
addEventListener('pageshow',fromHash);
const cases=all('.case'), dots=all('.dots button');
let active=0;
function slide(n){
  active=(n+cases.length)%cases.length;
  cases.forEach((c,i)=>{c.hidden=i!==active;dots[i].setAttribute('aria-pressed',i===active)});
}
slide(0);
$('.prev').onclick=()=>slide(active-1);
$('.next').onclick=()=>slide(active+1);
dots.forEach((dot,i)=>dot.onclick=()=>slide(i));
$('.gallery').addEventListener('keydown',e=>{
  if(['ArrowLeft','ArrowRight'].includes(e.key)){slide(active+(e.key==='ArrowRight'?1:-1));dots[active].focus()}
});
let start;
$('.gallery').addEventListener('touchstart',e=>start=e.touches[0],{passive:true});
$('.gallery').addEventListener('touchend',e=>{
  if(!start)return;
  const t=e.changedTouches[0],dx=t.clientX-start.clientX;
  if(Math.abs(dx)>Math.max(50,Math.abs(t.clientY-start.clientY)*1.4))slide(active+(dx<0?1:-1));
  start=null;
},{passive:true});
// Local example. The quote link opens the existing contact form.
const screens=all('.screen');
function step(n,focus){
  screens.forEach((p,i)=>p.hidden=i!==n);
  all('.steps button').forEach((b,i)=>b.setAttribute('aria-pressed',n===i));
  if(focus)screens[n].querySelector('button').focus({preventScroll:true});
}
all('[data-step]').forEach(b=>b.onclick=()=>step(+b.dataset.step,b.closest('.screen')));
all('.times button').forEach(b=>b.onclick=()=>{$('#slot').textContent=b.textContent;step(2,true)});
root.classList.add('ready');
// Motion controls and reveal on entry
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),pause=$('#motion');
let still=reduce.matches;
const sync=()=>{
  root.classList.toggle('still',still);
  root.classList.toggle('motion-ok',!still);
  pause.title=still?'Play animations':'Pause animations';
  pause.setAttribute('aria-label',pause.title);
  document.getAnimations().filter(a=>a.id==='entry').forEach(a=>{if(still)a.finish()});
};
pause.onclick=()=>{still=!still;sync()};
reduce.addEventListener('change',()=>{still=reduce.matches;sync()});
sync();
// Natural Earth land mask, sampled into bands at near-uniform surface density.
function globe(){
 const canvas=$('#earth'),ctx=canvas.getContext('2d'),orb=$('.orb');
 if(!ctx)return;
 const tau=Math.PI*2, land=atob('////////9///P////3/wn////+B/8///P+j/2P///wf+P+T///8fkP8H+P///3+A/3+A/////z8A4PkH4P////8PABj8B+D/////fwAAAAAB4P//////BwAAABwA5P9/////AwAAAGAAAAD+7///PwAAAAAgAAAA4D/+/38AAAAAAAAAAADAH/z/HwAAAAAAAAAAAAAwAH7TAwIAAAAAAAAAAAAAAAAAAAAAAAAAAIABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwABAAAAAAAAAAAAAAAAAAAAAAAAgAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAgAAAAAAAAAAAAAAAAAAAAAAAAAAAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADwAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB4AAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAeAAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAAPgAAAAAAAAAAAAAAAAAAAAAAGAAAAAAAAAAA+AEAAAAAAAAAAAAAAAAAAAACAAMAAAAAAAAAAD4AAAAAAAAAAAAAAAAAAAAADgAcAAAAAAAAAAD4AwAAAAAAAAAAAAAAAAAAAAAAAAIAAAAAAAAAAP4DAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAA+D8AAAAAAAAAAAAAAAAAAAAAPwCAAQAAAAAAAAAA/B8AAAAAAAAAAAAAAAAAAAAAfgAAAQAAAAAAAAAA8D8AAAAAAAAAAAAAAAAAAAAA8A8ACAAAAAAAAAAAAPjvAAAAAAAADAAAAAAAAABwAPwfAAAAAAAAAAAAAADw/wEAAAAAAPgDAAAAAAAAgB/w/wAAAAAAAAAAAAAAAP5/AAAAAAAA/gEAAAAAAADAf/7/AAAAAAAAAAAAAAAA/n8AAAAAAAD+AwAAAAAAAMD///8DAAAAAAAAAAAAAADw/w8AAAAAAPB/AAAAAAAAAPj//38AAAAAAAAAAAAAAAD8/wMAAAAAAPw/AAAAAAAAAPz//38AAAAAAAAAAAAAAADw/w8AAAAAAPj/AAAAAAAAAPD///8BAAAAAAAAAAAAAACA//8AAAAAAID/DwAAAAAAAAD+//9/AAAAAAAAAAAAAAAAgP//AAAAAACA/3/gAAAAAAAA/P///wAAAAAAAAAAAAAAAAD//w8AAAAAAP7/gQMAAAAAAOD///8BAAAAAAAAAAAAAAAA8P//AwAAAADA/z/wAAAAAAAA+P//PwAAAAAAAAAAAAAAAAD4//8BAAAAAPj/D3gAAAAAAADw//8fAAAAAAAAAAAAAAAAAPD//wcAAAAA4P8/4AEAAAAAAAD+/z8AAAAAAAAAAAAAAAAA4P//PwAAAACA//8BDwAAAAAAAOD//wEABAAAAAAAAAAAAAAA/P//DwAAAADw///hAwAAAAAAAPj/OQAAAAAAAAAAAAAAAADA////AwAAAAD4///hAQAAAAAAAOB/HACAAAAAAAAAAAAAAADg////BwAAAADg//8PBgAAAAAAAID7cAAAAAAAAAAAAAAAAACA////HwAAAACA//8fEAAAAAAAAADAgwAAAAAAAAAAAAAAAAAA+P///wMAAAAA8P//AwAAAAAAAAAA+CAAAAAAAAAAAAAAAAAAgP////8AAAAAAP7/fwAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAOD///9/AAAAAAD//z8AAAAAAAAAAAQAgAACAAAAAAAAAAAAAAD4////fwAAAACA//8PAAAAAAAAAJgIADMAAAAAAAAAAAAAAAAA+P////8AAAAAAP//PwAAAAAAAMAHAIBvQAAAAAAAAAAAAAAAAPD/////AQAAAAD//38AAAAAAADgAgAA/gAAAAAAAAAAAAAAAADA/////w8AAAAA+P//AQAAAAAAgAEQAPhDAAAAAAAAAAAAAAAAAP////8PAAAAAOD//w8AAAAAAAAOgAPwDwYAAAAAAAAAAAAAAADg////CwAAAAAA////AQAAAAAA8OoZ4B4AAAAAAAAAAAAAAAAAgP///z8AAAAAAPj//z8AAAAAAKCDj4k2AAAAAAAAAAAAAAAAAAjw////AAAAAACA////AwAAAAAAOPgBZgEAAAAAAAAAAAAAAAAAAP///wEAAAAAAPj//38AAAAAAPDAnycAAAAAAAAAEAAAAAAAAADA//8/AAAAAACA////HwAAAAAALPADAAAAAAAAAAAAAAAAAAAAAPz//wAAAAAAAPj///8DAAAAADAJHgAAAAAAAAAAAAAAAAAAAACA//8PAAAAAADA////fwAAAACAHcABAAAAAAAAAAAAAAAAAAAAAP7/PwAAAAD8wf////8DAAAAAGMAHgAAAAAAAAAAAAAAAAAAAADw/w8AAAAA+P//////HwAAgACAASAIAAAAAAAAAAAAAAAAAAAA5P8fAAAAAPj//////38AAIABgAAANAAAAAAAAAAAAAAAAAAAACb3DwAAAAD4////////AABgAYAhAAAAAAAAAAAAAAAAAAAAAAAB+woAAAAA/P//////fwAAcABAGAAEAAAAAAAAAAAAAAAAAADAABsAAAAAgP///////zAAADgAID4ABwAAAAAAAAAAAAAAAAAAPAAAAAAAAPD//////y8AAIAHAPQHAAAAAAAAAAAAAAAAAAAA4AcAAAAAAAD+//////8PAAB8AOA/AAQAAAAAAAAAAAAAAAAA4A8AAAAAAAD8///////8AQDwAID/AAIAAAAAAAAAAAAAAAAA2AcAAAAAAADw///////xBwDwA6D/AAQAAAAAAAAAAAAAAAAA/wMAAAAAAAD4/////3/8DwD8A/gfAAEAAAAAAAAAAAAAAAD44wBwAAAAAAD+/////8f/A4D/gP8ZAAAAAAAAAABAAAAAAOAPBsIBAAAAAPj/////H/8fAP4H/kcAAAAAAAAAAAAAAAAAAD84MAAAAAAA8P////8//38A/R/+HwAAAAAAAAAAAAAAAACAD4AmAAAAAAD4/////8//P+D/v///AAAAAAAAAAAAAAAAAPADAAAAAAAAAP7//////P8D/v///z8CAAAAAAAAAAAAAADkHwAAAAAAAAD4//////k/Af7/////BQAAAAAAAAAAAAAA9D8AAgAAAAAA8P/////8D/3//////wAAAAAAAAAAAAAAQP4DYAAAAAAAAP/////vf/z//////w8AAAAAAAAAAAAAAPofAAEAAAAAAPD///////z//////z8AAAAAAAAAAAAAgP8/wAAAAAAAAPj/////n////////wcAAAAAAAAAAAAAyP//DwAAAAAAgP//5///////////PwAAAAAAAAAAAADw//8fAAAAAAAA///hgP////////8fCAAAAAAAAAAAAPz//x8AAAAAAID/DwDg/////////4EDAAAAAAAAAADw////AAAAAAAA/B8AwP////////8BDwAAAAAAAAAA+P///wEAAAAAAPYPIOj///////8/mB8AAAAAAAAAwP///x8AAAAAADh8Amz/+///////MTgAAAAAAAAAgP///x8AAABAAH6AMf9/+P////9fDAgAAAAAAAAA/v///wEAAAAA+IGQ/f/x/////38IEAAAAAAAAAD8////AwAAAAD4QXj9//z/////vwcEAAAAAAAAwP///z8AAAAAwB8wv+fD//////8PAAAAAAAAAID///9/AAAAAOAfzA/w+P//////DwYAAAAAAAD4////BwAAAADgk3/g8///////fxgAAAAAAAD4////vwEAAADw/z//+P//////HwAAAAAAAID/////BwAAAOD///Pj//////8/AAAAAAAAwP///38AAAAA+P///////////xMAAAAAAID+//+/MQAAAPj///////////8FAAAAAADQ////TwIAAAD+//////////8vAAAAAADw///f/wEAAMD+//////////8FAAACAID+///9PwAAQOf//////////w8MAAAAgP//f/8PAAD4/P////////9/YAAAAgD////9DwAAsAD8////////A3AAgADg//+HfwAAAIfg////////D/AAABTQ//+APwAAgMHh////////AQ4AIMD//wF/AAAAoOH///////8AAQA++P8/4AUAAAA+////////hwQAfv//H3AAAgDA9////////8cD+P///8AADgDA5/////////8B/P//HxLwAAC8/////////wf8//9fHDxgAN77//////+/+f//Pxx84ADu/P//////P/7//4/nDwD43///////h/9/6jX8AIB//f3///8H/741OfwDgA9Q////b/AAnj74AwAG4P3/fyAAwNOH/wAAiPf/PgAAyCPwDwCAyP8DAAAgLPAfAEDgTwQAAP7hHwBA4AcBAOAK/wEABA4AAFDkPxAAEAAAgO4fCAABAADWHwIgAADA/QBAAADwBwAAAAABAAAAAAAAAAAAAAAA');
 const bands=[],stars=[],colors=['#273048','#3b4359','#744034','#ae4a27','#ec6226','#ff7930','#ff9b45','#ffd585'];
 let index=0;
 for(let k=0;k<150;k++){
   const lat=(k+.5-75)*Math.PI/150,y=Math.sin(lat),r=Math.cos(lat),n=Math.round(300*r),row=[];
   for(let i=0;i<n;i++){
     const angle=((i+(k%2)*.5)/n-.5)*tau;
     const bit=(land.charCodeAt(index>>3)>>(index%8))&1;index++;
     row.push([r*Math.sin(angle),r*Math.cos(angle),bit,Math.random()]);
   }
   bands.push({y,row});
 }
 for(let i=0;i<430;i++)stars.push([Math.random()*900-450,Math.random()*800-400,Math.random()]);
 const R=289,tilt=.32,st=Math.sin(tilt),ct=Math.cos(tilt);
 let size=0,frame=0,last=0,time=0,active=false;
 const paths=[]; paths.length=colors.length;
 const cities=[[-.7,-.32],[-.16,-.54],[.49,-.24],[.12,.12],[-.45,.55],[.81,.17],[.37,-.77]];
 const routes=[[0,1,130],[1,2,121],[1,3,82],[0,4,109],[2,5,85],[4,3,71],[3,5,113],[1,6,44],[0,2,235]];
 const dot=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()};
 function light(x,y,r){
   const g=ctx.createRadialGradient(x,y,0,x,y,r*6);
   g.addColorStop(0,'#fff9d7');g.addColorStop(.2,'#ff873e');g.addColorStop(.44,'#ff551653');g.addColorStop(1,'#ff511000');
   dot(x,y,6*r,g);dot(x,y,r*.82,'#fffbe4');
 }
 function draw(){
   const w=Math.round(Math.min(1485,canvas.clientWidth*Math.min(2,devicePixelRatio||1))/9)*9;
   if(!w)return;
   if(w!==size){size=w;canvas.width=w;canvas.height=w*8/9}
   const scale=w/900;
   ctx.setTransform(scale,0,0,scale,450*scale,400*scale);
   ctx.clearRect(-450,-400,900,800);
   const t=time/1000,a=-.27-1.4*Math.sin(t*.043),sa=Math.sin(a),ca=Math.cos(a);
   for(const [x,y,v] of stars){
     ctx.globalAlpha=.47+.34*Math.sin(v*58+t*.8);
     dot(x,y,v*1.58,v>.66?'#ff9a59':'#a9bdf7');
   }
   ctx.globalAlpha=1;
   function ring(angle,rx,ry,speed,back){
     ctx.save();ctx.rotate(angle);
     const u=t*speed+angle*5;
     ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,back?Math.PI:0,back?tau:Math.PI);
     ctx.strokeStyle=back?'#ff884850':'#ff87448a';ctx.lineWidth=1.15;ctx.stroke();
     const pos=u%tau+tau,top=Math.sin(pos)<0;
     if(top===back){
       light(rx*Math.cos(pos),ry*Math.sin(pos),3.8);
       for(let k=1;k<32;k++){
         const z=pos-.009*k;
         if((Math.sin(z)<0)===back)dot(rx*Math.cos(z),ry*Math.sin(z),2-k*.05,'rgba(255,133,60,'+(1-k/32)+')');
       }
     }
     ctx.restore();
   }
   function rings(b){ring(-.31,430,112,.63,b);ring(.53,393,126,.45,b)}
   rings(true);
   const g=ctx.createRadialGradient(-62,-96,10,0,0,R);
   g.addColorStop(0,'#24263a');g.addColorStop(.52,'#11172b');g.addColorStop(.85,'#10111f');g.addColorStop(.955,'#422130');g.addColorStop(.992,'#a44522');g.addColorStop(1,'#ffc878');
   dot(0,0,R,g);
   ctx.save();ctx.rotate(-.135);
   for(let j=0;j<paths.length;j++)paths[j]=new Path2D();
   for(const {row,y} of bands){
     const yc=y*ct,ys=y*st;
     for(const [xx,zz,l,rnd] of row){
       const z=zz*ca-xx*sa,d=z*ct+ys;
       if(d<.01)continue;
       const x=(xx*ca+zz*sa)*R,v=(z*st-yc)*R;
       const rr=(.42+.58*Math.sqrt(d))*(l?1.83+rnd*.52:1.03);
       const j=l?Math.min(7,3+Math.floor(2.6*rnd+1.55*(1-d)+Math.max(0,-v/R))):+(rnd>.65);
       paths[j].moveTo(x+rr,v);paths[j].arc(x,v,rr,0,tau);
     }
   }
   paths.forEach((p,i)=>{ctx.fillStyle=colors[i];ctx.fill(p)});
   ctx.restore();
   routes.forEach(([s,e,height],i)=>{
     const x=cities[s][0]*R,y=cities[s][1]*R,X=cities[e][0]*R,Y=cities[e][1]*R,
     mx=(x+X)*.5+(Math.abs(X-x)<115?(x>0?1:-1)*height:0),my=(y+Y)*.5-height;
     ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(mx,my,X,Y);
     ctx.lineWidth=1.8;ctx.strokeStyle='#ffb870c7';ctx.stroke();
     const q=(t*.26+i*.383)%1,m=1-q;
     light(x*m*m+2*mx*m*q+X*q*q,y*m*m+2*my*m*q+Y*q*q,2.8);
   });
   cities.forEach(([x,y],i)=>{
     const phase=(t*.46+i*.42)%1;
     ctx.beginPath();ctx.arc(x*R,y*R,6+phase*20,0,tau);ctx.strokeStyle='rgba(255,179,85,'+(1-phase)+')';ctx.stroke();
     light(x*R,y*R,5.5);
   });
   rings(false);
 }
 function tick(now){
   if(now-last>=(innerWidth<800?50:33)){
     time+=Math.min(60,now-last);last=now;draw();
   }
   frame=requestAnimationFrame(tick);
 }
 function resume(){
   cancelAnimationFrame(frame);
   if(active&&!still&&!document.hidden){last=performance.now();frame=requestAnimationFrame(tick)}
   else draw();
 }
 if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{active=e.isIntersecting;resume()}).observe(orb);
 else active=true;
 orb.onpointermove=e=>{
   if(still||e.pointerType!=='mouse')return;
   const b=orb.getBoundingClientRect();
   orb.style.setProperty('--mx',((e.clientX-b.left)/b.width-.5)*14+'deg');
   orb.style.setProperty('--my',(.5-(e.clientY-b.top)/b.height)*14+'deg');
 };
 orb.onpointerleave=()=>{orb.style.removeProperty('--mx');orb.style.removeProperty('--my')};
 addEventListener('resize',draw,{passive:true});
 document.addEventListener('visibilitychange',resume);
 pause.addEventListener('click',resume);
 reduce.addEventListener('change',resume);
 draw();resume();
}
globe();

setTimeout(()=>root.classList.add("entered"),1800);
// Each interactive example is independent, including the channel and industry switchers.
all('.switch').forEach(section=>{
 const choices=[...section.querySelectorAll('.choices button')],panels=[...section.querySelectorAll('.option')];
 function choose(n){
   section.dataset.choice=n;
   choices.forEach((b,i)=>b.setAttribute('aria-pressed',n===i));
   panels.forEach((p,i)=>p.hidden=n!==i);
 }
 choices.forEach((b,i)=>{
   b.onclick=()=>choose(i);
   b.onkeydown=e=>{
     if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
     const n=(i+choices.length+(e.key==='ArrowRight'?1:-1))%choices.length;
     e.preventDefault();choose(n);choices[n].focus();
   };
 });
 choose(0);
});
if('IntersectionObserver' in window){
 const loop=new IntersectionObserver(rows=>rows.forEach(({target,isIntersecting})=>target.classList.toggle('running',isIntersecting)));
 all('.sky,.tech,.engine,.studio,.features,.careBox,.adArt,.closing-sky').forEach(el=>loop.observe(el));
 const reveal=new IntersectionObserver(rows=>rows.forEach(({target,isIntersecting,boundingClientRect})=>{
   if(!isIntersecting)return;
   if(!still&&boundingClientRect.top>0&&target.animate){
     const i=target.matches('article,.features>a,.partner li')?[...target.parentElement.children].indexOf(target):0;
     target.animate([{opacity:.2,transform:'translateY(35px)'},{opacity:1,transform:'translateY(0)'}],{id:'entry',duration:710,delay:i*95,fill:'backwards',easing:'cubic-bezier(.22,.61,.36,1)'});
   }
   reveal.unobserve(target);
 }),{rootMargin:'0px 0px -5% 0px'});
 all('.center,.section-head,.console,.gallery,.services,.split>div,.features>a,.partner li,.plans article,.sector,.closing-sky .wrap').forEach(el=>reveal.observe(el));
 const timeline=new IntersectionObserver(rows=>rows.forEach(r=>r.target.classList.toggle('lit',r.isIntersecting)),{rootMargin:'-8% 0px -24% 0px'});
 all('.process li').forEach(el=>timeline.observe(el));
}else all('.sky,.tech,.engine,.studio,.features,.careBox,.adArt,.closing-sky').forEach(el=>el.classList.add('running'));
})();
