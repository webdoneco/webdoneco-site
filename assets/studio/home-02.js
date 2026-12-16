'use strict';
(() => {
const $ = s => document.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));
const root=document.documentElement;
const mobile=matchMedia('(max-width:1050px)');
const dropdown=$('.dropdown'), toggle=$('.toggle'), bar=$('.bar'), service=$('#servicesButton');
const expanded=b=>b.getAttribute('aria-expanded')==='true';
let leaveTimer;
function closeServices(){
  clearTimeout(leaveTimer);
  service.setAttribute('aria-expanded','false');
}
function menu(open){
  bar.classList.toggle('open',open);
  toggle.setAttribute('aria-expanded',open);
  if(!open)closeServices();
}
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
const hero=$('.hero'),art=$('.art'),canvas=$('#sky'),ctx=canvas.getContext('2d');
let still=reduce.matches, frame=0, visible=true, clock=0, last=0, W,H,x,y,R,mx=0,my=0;
const rng=(()=>{let seed=211;return ()=>((seed=seed*16807%2147483647)/2147483647)})();
const sparks=Array.from({length:245},()=>[rng()-.5,rng()-.5,rng(),rng(),rng()]);
function size(){
  const bounds=hero.getBoundingClientRect(), mark=art.getBoundingClientRect();
  W=bounds.width;H=bounds.height;
  x=mark.left-bounds.left+mark.width*.5;y=mark.top-bounds.top+mark.height*.5;R=mark.width;
  const ratio=Math.min(devicePixelRatio,1.65);
  canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);
  draw(clock);
}
function draw(t) {
  ctx.clearRect(0,0,W,H);
  ctx.save();
  ctx.translate(x+mx*4,y+my*5);
  ctx.scale(R/660,R/660);
  ctx.globalCompositeOperation='lighter';
  // Light field and orbiting dust
  for(const [a,b,c,d,f] of sparks){
    const sx=a*1040,sy=b*662+7*Math.sin(t*.38+f*6),fade=Math.min(1,Math.max(0,(sx+375)/185));
    ctx.fillStyle=d>.36?'#fa7a40':'#ffdbc9';ctx.globalAlpha=fade*(.44+.34*Math.sin(c*7+t*f*2));
    const r=.6+c*c*1.9;
    ctx.fillRect(sx,sy,r,r);
    if(c>.95){ctx.globalAlpha*=.42;ctx.fillRect(sx-3,sy+1,9,.8);ctx.fillRect(sx+1,sy-3,.8,9)}
  }
  ctx.globalAlpha=1;
  ctx.save();
  ctx.rotate(-.31);
  for(let i=0;i<4;i++){
    const rx=330+i*22,ry=139+i*24;
    const g=ctx.createLinearGradient(-rx,0,rx,0);
    g.addColorStop(0,'#ff6e3630');g.addColorStop(.2,'#ffa17885');g.addColorStop(.52,'#ff6d3621');g.addColorStop(.92,'#ff712c90');g.addColorStop(1,'#ff845328');
    ctx.strokeStyle=g;ctx.lineWidth=i===1?1.15:.72;
    ctx.beginPath();ctx.ellipse(0,0,rx,ry,0,0,Math.PI*2);ctx.stroke();
    const a=t*(i%2?-.14:.2)+i*2.1+.25;
    const px=rx*Math.cos(a),py=ry*Math.sin(a);
    const flare=ctx.createRadialGradient(px,py,0,px,py,15);
    flare.addColorStop(0,'#ffddba');flare.addColorStop(.16,'#ff5719');flare.addColorStop(1,'#ff480000');
    ctx.fillStyle=flare;ctx.fillRect(px-15,py-15,30,30);
  }
  ctx.restore();
  // Fine curved filaments underneath the sculpture
  const gradient=ctx.createLinearGradient(-760,0,490,0);
  gradient.addColorStop(0,'#fc5a1c00');gradient.addColorStop(.35,'#ff65252e');gradient.addColorStop(.72,'#f655125c');gradient.addColorStop(1,'#ff723925');
  ctx.strokeStyle=gradient;
  for(let i=0;i<29;i++){
    const q=i/28,wave=Math.sin(t*.47+q*3)*18;
    ctx.lineWidth=i===8?1.65:.56;
    ctx.beginPath();ctx.moveTo(-810,340+q*140);
    ctx.bezierCurveTo(-380,30+q*228+wave,-165,520-q*154,145,182+q*65+wave);
    ctx.bezierCurveTo(330,4+q*72,344,159+wave,725,-172+q*210);
    ctx.stroke();
  }
  ctx.restore();
}
function tick(now){
  if(!last||now-last>31){clock+=Math.min((now-last)/1000,.07);last=now;draw(clock)}
  frame=requestAnimationFrame(tick);
}
function sync(){
  cancelAnimationFrame(frame);
  root.classList.toggle('still',still);
  root.classList.toggle('motion-ok',!still);
  pause.title=still?'Play animations':'Pause animations';pause.setAttribute('aria-label',pause.title);
  if(visible&&!still&&!document.hidden)frame=requestAnimationFrame(tick);
}
pause.onclick=()=>{still=!still;sync()};
reduce.addEventListener('change',()=>{still=reduce.matches;sync()});
hero.addEventListener('pointermove',e=>{
  if(still||e.pointerType!=='mouse'||W<801)return;
  mx=e.clientX/W-.5;my=e.clientY/H-.5;
  art.style.setProperty('--mx',mx*24+'px');art.style.setProperty('--my',my*15+'px');
});
new ResizeObserver(size).observe(hero);
new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(hero);
document.addEventListener('visibilitychange',sync);
size();sync();
new IntersectionObserver(([e])=>e.target.classList.toggle('running',e.isIntersecting)).observe($('.features'));
const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(e.isIntersecting){
    if(!still&&e.boundingClientRect.top>0)e.target.animate([{opacity:.35,transform:'translateY(20px)'},{opacity:1,transform:'translateY(0)'}],{duration:550,easing:'ease-out'});
    reveal.unobserve(e.target);
  }
}));
all('.section-head,.gallery,.services,.demo,.partner ol,.faq,.close .wrap').forEach(el=>reveal.observe(el));
})();
