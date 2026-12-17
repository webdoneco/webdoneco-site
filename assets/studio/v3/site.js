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
  if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();slide(active+(e.key==='ArrowRight'?1:-1));dots[active].focus()}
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
// Globe motion is isolated from the main thread, including the animation timer.
function globe(){
 const canvas=$('#earth'),orb=$('.orb'),url='/assets/studio/v3/world.js';
 let renderer,intersect=false,resumeTimer=0,scrolling=false,lastMessage='',pending=false,done=false;
 function fallback(){
   if(done)return;
   done=true;
   renderer?.terminate();
   const fresh=canvas.cloneNode(false);
   canvas.replaceWith(fresh);
   const script=document.createElement('script');
   script.src=url;
   document.head.append(script);
 }
 if(!canvas.transferControlToOffscreen || !window.Worker){fallback();return}
 function refresh(){
   if(done)return;
   const narrow=matchMedia('(max-width:800px)').matches;
   const run=intersect&&!document.hidden&&!still&&!scrolling&&!document.querySelector('dialog[open]');
   const data={run,size:narrow?540:810,delay:narrow?72:48};
   const key=JSON.stringify(data);
   if(lastMessage===key)return;
   lastMessage=key;
   try{
     if(!renderer){
       renderer=new Worker(url);
       renderer.onerror=fallback;
       const surface=canvas.transferControlToOffscreen();
       renderer.postMessage({...data,canvas:surface},[surface]);
     }else renderer.postMessage(data);
   }catch{fallback()}
 }
 if('IntersectionObserver' in window){
   new IntersectionObserver(([entry])=>{intersect=entry.isIntersecting;refresh()}).observe(orb);
 }else intersect=true;
 addEventListener('scroll',()=>{
   if(!intersect)return;
   if(!scrolling){scrolling=true;refresh()}
   clearTimeout(resumeTimer);
   resumeTimer=setTimeout(()=>{scrolling=false;refresh()},170);
 },{passive:true});
 orb.onpointermove=e=>{
   if(still||e.pointerType!=='mouse'||pending)return;
   pending=true;
   requestAnimationFrame(()=>{
     pending=false;
     const b=orb.getBoundingClientRect();
     if(!orb.matches(':hover'))return;
     orb.style.setProperty('--mx',((e.clientX-b.left)/b.width-.5)*14+'deg');
     orb.style.setProperty('--my',(.5-(e.clientY-b.top)/b.height)*14+'deg');
   });
 };
 orb.onpointerleave=()=>{orb.style.removeProperty('--mx');orb.style.removeProperty('--my')};
 matchMedia('(max-width:800px)').addEventListener('change',refresh);
 document.addEventListener('visibilitychange',refresh);
 document.addEventListener('viewerchange',refresh);
 pause.addEventListener('click',refresh);
 reduce.addEventListener('change',refresh);
 refresh();
}
globe();


// Estimate enquiries locally. No form submission, storage or tracking.
const visits=$('#traffic'),current=$('#current'),target=$('#target');
const format=new Intl.NumberFormat('en-US');
function calculate(){
  const input=visits.valueAsNumber;
  const rates=[current,target].map(el=>el.valueAsNumber);
  const outcomes=rates.map(rate=>Math.round(input*Math.round(rate*10)/1000));
  const difference=outcomes[1]-outcomes[0], max=Math.max(...outcomes,1);
  const valid=visits.validity.valid;
  $('#rateNow').textContent=current.value+'%';
  $('#rateGoal').textContent=target.value+'%';
  $('#delta').textContent=valid?((difference>0?'+':'')+format.format(difference)):'—';
  $('#delta').nextElementSibling.textContent=valid?(Math.abs(difference)===1?'enquiry':'enquiries'):'Enter 1 to 10,000,000 visits';
  $('#existing').textContent=valid?format.format(outcomes[0]):'—';
  $('#potential').textContent=valid?format.format(outcomes[1]):'—';
  $('#barNow').style.transform='scaleX('+(valid?outcomes[0]/max:0)+')';
  $('#barGoal').style.transform='scaleX('+(valid?outcomes[1]/max:0)+')';
}
[visits,current,target].forEach(el=>el.oninput=calculate);
addEventListener('pageshow',calculate);
const jump=$('.jump'),sections=$('.sections'),list=$('#jumpList');
function jumpOpen(show){
  sections.setAttribute('aria-expanded',String(show));list.hidden=!show;
}
sections.onclick=()=>jumpOpen(list.hidden);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!list.hidden){jumpOpen(false);sections.focus({preventScroll:true})}
});
document.addEventListener('click',e=>{
 if(e.target.closest('a')||!jump.contains(e.target))jumpOpen(false);
});
jump.addEventListener('focusout',e=>{if(!jump.contains(e.relatedTarget)&&e.relatedTarget)jumpOpen(false)});
if('IntersectionObserver' in window){
 const gate=new IntersectionObserver(([e])=>{
   jump.hidden=e.isIntersecting;
   if(jump.hidden)jumpOpen(false);
 });
 gate.observe($('.sky'));
 const art=new IntersectionObserver(rows=>rows.forEach(({target,isIntersecting})=>{
   if(isIntersecting){target.classList.add('paint');art.unobserve(target)}
 }),{rootMargin:'450px'});
 all('.studio,.demo').forEach(el=>art.observe(el));
}else all('.studio,.demo').forEach(el=>el.classList.add('paint'));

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
