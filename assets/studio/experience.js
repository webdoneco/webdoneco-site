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
const modes=all('.modes button[aria-controls]');
function setScene(n){
  modes.forEach((m,i)=>{
    m.setAttribute('aria-pressed',i===n);
    document.getElementById(m.getAttribute('aria-controls')).hidden=i!==n;
  });
}
modes.forEach((m,i)=>{
  m.onclick=()=>setScene(i);
  m.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    const n=(i+(e.key==='ArrowRight'?1:2))%3;
    modes[n].focus();setScene(n);
  });
});
if('IntersectionObserver' in window){
  const visuals=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('running',e.isIntersecting)));
  visuals.observe($('.features'));visuals.observe($('.cover'));
  const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{
    if(!e.isIntersecting)return;
    if(!still&&e.boundingClientRect.top>0)e.target.animate([{opacity:.35,transform:'translateY(22px)'},{opacity:1,transform:'translateY(0)'}],{id:'entry',duration:580,easing:'ease-out'});
    reveal.unobserve(e.target);
  }));
  all('.section-head,.gallery,.services,.demo,.features>a,.partner li,.faq,.close .wrap').forEach(el=>reveal.observe(el));
}
})();
