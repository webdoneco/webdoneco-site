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
root.classList.add('ready');
// Motion controls and reveal on entry
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),pause=$('#motion');
let still=reduce.matches;
const sync=()=>{
  root.classList.toggle('still',still);
  root.classList.toggle('motion-ok',!still);
  pause.title=still?'Play animations':'Pause animations';
  pause.setAttribute('aria-label',pause.title);
  pause.hidden=false;
  pause.textContent=pause.title;
  if(still) document.getAnimations?.().filter(a=>a.id==='entry').forEach(a=>a.finish());
  document.dispatchEvent(new Event('wd:motion'));
};
pause.onclick=()=>{still=!still;sync()};
reduce.addEventListener('change',()=>{still=reduce.matches;sync()});
sync();
// Soften large, discrete mouse wheel ticks over the page, never zoom, gestures or nested scrolling.
function installWheel(){
 const fine=matchMedia('(any-hover:hover) and (any-pointer:fine)');
 const surface=$('main');
 let previous=0,continuous=0;
 function wheel(e){
   if(!e.cancelable||e.defaultPrevented||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey||e.deltaX||e.deltaMode===2||still)return;
   const raw=Math.abs(e.deltaY),lines=e.deltaMode===1;
   const now=e.timeStamp, rapid=previous>0&&now-previous<24;
   previous=now;
   // A small delta or a stream of differing deltas indicates a precision gesture.
   const notch=raw>=64 && [100,120,100/devicePixelRatio,120/devicePixelRatio].some(size=>
     Math.abs(raw-Math.round(raw/size)*size)<1);
   if(!lines&&(raw<64||(rapid&&!notch)||(!notch&&!Number.isInteger(raw))))continuous=now+180;
   if(!raw||now<continuous||(lines&&raw<3))return;
   if(e.target.closest('input,textarea,select,dialog,[contenteditable], [role="listbox"]'))return;
   for(let el=e.target;el&&el!==surface;el=el.parentElement){
     if(el.scrollHeight>el.clientHeight+1&&/auto|scroll/.test(getComputedStyle(el).overflowY))return;
   }
   const distance=Math.min(lines?raw*23:raw*.68,innerHeight*.22,145);
   e.preventDefault();
   window.scrollBy({top:Math.sign(e.deltaY)*Math.round(distance),behavior:'instant'});
 }
 function refresh(){
   surface.removeEventListener('wheel',wheel);
   if(fine.matches&&!still)surface.addEventListener('wheel',wheel,{passive:false});
 }
 fine.addEventListener('change',refresh);
 document.addEventListener('wd:motion',refresh);
 refresh();
}
installWheel();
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
 gate.observe($('.devHero'));
}


// Use native buttons with one selected view in each group.
// Without JS, the sections and direct contact link remain available.
const goal=$('#abGoal'),quote=$('#abQuote');
function setQuote(){
 const key=goal.value;
 quote.href=key?'/contact?brief='+key+'&timing=flex&mode='+(key==='agency'?'partner':'once')+'#quote':'/contact#quote';
}
goal.addEventListener('change',setQuote);
window.addEventListener('pageshow',setQuote);
setQuote();
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{
  for(const item of entries)item.target.classList.toggle('abRunning',item.isIntersecting);
 });
 observer.observe($('.abHero'));
}else $('.abHero').classList.add('abRunning');
function panels(selector,change){
 const block=$(selector),group=block.querySelector('[role="group"]');
 const buttons=Array.from(group.querySelectorAll('[data-pick]'));
 const views=Array.from(block.querySelectorAll('[data-panel]'));
 if(!buttons.length||buttons.length!==views.length)return;
 let active=0;
 function choose(index,focus=false){
  active=(index+buttons.length)%buttons.length;
  views.forEach((view,i)=>{view.hidden=i!==active});
  buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===active)));
  if(focus)buttons[active].focus({preventScroll:true});
  if(change)change(active);
 }
 buttons.forEach((btn,i)=>{
  btn.onclick=()=>choose(i);
  btn.onkeydown=e=>{
   let step=({ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1})[e.key];
   if(step||e.key==='Home'||e.key==='End'){
    e.preventDefault();
    choose(step?i+step:e.key==='Home'?0:buttons.length-1,true);
   }
  };
 });
 group.hidden=false;choose(0);
 return ()=>choose(active+1);
}
panels('#studio',index=>{$('#studio').classList.toggle('agencyMode',index===1)});
const nextBtn=$('#abNext');
const nextView=panels('#approach',index=>{
 nextBtn.firstChild.textContent=index===3?'Back to search ':'Next step ';
});
if(nextView){nextBtn.hidden=false;nextBtn.onclick=nextView}
panels('#work');
const checks=all('.abChecks input');
const meter=$('#abProgress'),total=$('#abCount'),feedback=$('#abCopied'),reset=$('#abReset'),manual=$('#abManual');
$('.abListBottom').hidden=total.hidden=meter.hidden=false;
function tally(){
 const done=checks.filter(box=>box.checked).length;
 meter.value=done;
 total.textContent=done+' of '+checks.length;
 feedback.textContent='';
 manual.hidden=true;
 reset.disabled=!done;
}
for(const box of checks)box.addEventListener('change',tally);
tally();
window.addEventListener('pageshow',tally);
reset.onclick=()=>{checks.forEach(box=>box.checked=false);tally();checks[0].focus({preventScroll:true})};
$('#abCopy').onclick=async()=>{
 const lines=checks.map(box=>{
  const label=box.closest('label'),title=label.querySelector('b');
  return (box.checked?'[x] ':'[ ] ')+title.textContent+' — '+title.nextSibling.textContent;
 });
 const copy=['Website launch checklist','',...lines].join('\n');
 try{
  await navigator.clipboard.writeText(copy);
  feedback.textContent='Copied';
 }catch{
  manual.hidden=false;manual.value=copy;manual.focus();manual.select();
  feedback.textContent='Select and copy below.';
 }
};


})();
