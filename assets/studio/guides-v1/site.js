'use strict';
(() => {
const $ = s => document.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));
const root=document.documentElement;
const mobile=matchMedia('(max-width:900px)');
const expanded=b=>b.getAttribute('aria-expanded')==='true';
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




// Pass only predefined choices to an editable, unsent project brief.
document.addEventListener('click',e=>{
 const a=e.target.closest('a[data-draft]');
 if(!a||!a.dataset.draft||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 try{
  const key='wdc-plan-'+new URL(a.href).searchParams.get('from');
  sessionStorage.setItem(key,JSON.stringify({when:Date.now(),draft:a.dataset.draft,topic:a.dataset.topic}));
 }catch{}
 document.dispatchEvent(new Event('wd:plan'));
});
for(const g of all('[data-switch]')){
 const keys=Array.from(g.querySelectorAll('button[data-view]'));
 const items=all('[data-pane="'+g.dataset.switch+'"]');
 function set(key){
  keys.forEach(k=>k.setAttribute('aria-pressed',String(k.dataset.view===key)));
  items.forEach(a=>a.hidden=a.dataset.key!==key);
 }
 for(const k of keys)k.addEventListener('click',()=>set(k.dataset.view));
 set(keys[0].dataset.view);
 g.hidden=false;
}
if('IntersectionObserver'in window){
 const io=new IntersectionObserver(rows=>rows.forEach(r=>r.target.classList.toggle('hxVisible',r.isIntersecting)));
 all('.hxArt,.hxAnimate').forEach(node=>io.observe(node));
}
const printButton=$('#hxPrint');
if(printButton){printButton.hidden=false;printButton.onclick=()=>window.print()}
})();
