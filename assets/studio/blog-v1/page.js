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


// A saved guide is an explicit, local preference. Reading history is not stored.
const toast=$('#gdToast'), fallback=$('#gdFallback');
let toastTimer;
function say(message,ms=2600) {
 clearTimeout(toastTimer);fallback.hidden=true;
 toast.textContent=message;
 toastTimer=setTimeout(()=>{toast.textContent='';fallback.hidden=true},ms);
}
async function copyText(text,message){
 try{await navigator.clipboard.writeText(text);say(message)}
 catch{
  say('Select and copy this text.',30000);
  fallback.value=text;fallback.hidden=false;fallback.focus({preventScroll:true});fallback.select();
 }
}
const storeName='wd.bookmarks.v1';
let temporary=false, favourites=new Set();
try{
 const data=JSON.parse(localStorage.getItem(storeName)||'[]');
 if(Array.isArray(data))favourites=new Set(data.filter(v=>typeof v==='string'));
}catch{temporary=true}
const marks=all('[data-bookmark]'), saved=$('#gdSaved'), search=$('#gdQuery'), cards=all('#gdIndex [data-entry]');
const active=b=>b.getAttribute('aria-pressed')==='true';
const press=(b,val)=>b.setAttribute('aria-pressed',String(val));
const words=text=>text.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().split(/\s+/).filter(Boolean);
function filterCards(){
 if(!search)return;
 const selected=active(saved),terms=words(search.value);
 let shown=0;
 for(const item of cards){
  const text=words(item.dataset.topics+' '+item.dataset.entry).join(' ');
  item.hidden=(selected&&!favourites.has(item.dataset.entry))||!terms.every(term=>text.includes(term));
  if(!item.hidden)shown++;
 }
 $('.gdEmpty').hidden=!!shown;
 $('#gdCount').textContent=shown+(shown===1?' guide':' guides')+' shown.';
 if(!shown){
  const noSaved=selected&&!cards.some(item=>favourites.has(item.dataset.entry));
  $('#gdEmptyTitle').textContent=noSaved?'No saved guides yet':'No matching guides';
  $('#gdEmptyText').textContent=noSaved?'Use the bookmark on a guide to save it here.':'Try another word or show the whole library.';
 }
}
function renderMarks(){
 for(const b of marks){
  const key=b.dataset.bookmark,yes=favourites.has(key);
  press(b,yes);
  if(!b.dataset.name)b.dataset.name=b.getAttribute('aria-label').slice(5);
  b.setAttribute('aria-label',yes?'Remove '+b.dataset.name+' from saved guides':'Save '+b.dataset.name);
  b.title=yes?'Remove from saved guides':'Save guide';
  if(b.querySelector('span'))b.querySelector('span').textContent=yes?'Saved':'Save guide';
  b.hidden=false;
 }
 if(!saved)return;
 saved.querySelector('b').textContent=cards.filter(c=>favourites.has(c.dataset.entry)).length;
 $('.gdStorage').hidden=false;
 if(temporary)$('.gdStorage').textContent='Saved guides are available only while this page is open.';
 filterCards();
}
for(const b of marks)b.onclick=()=>{
 const key=b.dataset.bookmark;
 if(favourites.has(key))favourites.delete(key);else favourites.add(key);
 try{localStorage.setItem(storeName,JSON.stringify([...favourites]))}catch{temporary=true}
 renderMarks();
 if(!b.getClientRects().length)saved?.focus({preventScroll:true});
 say(favourites.has(key)?(temporary?'Saved for this page only.':'Guide saved on this device.'):'Guide removed from saved.');
};
if(search){
 $('.gdControls').hidden=false;
 search.oninput=filterCards;
 saved.onclick=()=>{press(saved,!active(saved));filterCards()};
 $('#gdReset').onclick=()=>{search.value='';press(saved,false);filterCards();search.focus({preventScroll:true})};
}
function restoreMarks(){
 if(!temporary)try{const v=JSON.parse(localStorage.getItem(storeName)||'[]');if(Array.isArray(v))favourites=new Set(v)}catch{}
 renderMarks();
}
renderMarks();
window.addEventListener('pageshow',restoreMarks);
window.addEventListener('storage',event=>{if(event.key===storeName||event.key===null)restoreMarks()});
function keyStep(buttons){
 buttons.forEach((b,i)=>b.addEventListener('keydown',e=>{
  const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key];
  if(!step)return;
  e.preventDefault();
  const el=buttons[(i+step+buttons.length)%buttons.length];
  el.focus({preventScroll:true});el.click();
 }));
}
const scene=$('.gdShowroom');
if(scene){
 const pitches=all('.gdPitch'), books=all('.gdBook'), picks=all('[data-pick]'), play=$('#gdAuto'),count=picks.length;
 const prev=$('#gdPrev'),next=$('#gdNext'),shelf=$('.gdShelf');
 let index=0,timer,auto=!still,hover=false,focused=false,inView=true;
 function schedule(){
  clearTimeout(timer);scene.classList.remove('gdRun');
  play.setAttribute('aria-label',auto?'Pause featured guides':'Play featured guides');
  play.title=play.getAttribute('aria-label');
  play.querySelector('use').setAttribute('href',auto?'#wd5-pause':'#wd5-play');
  if(!auto||hover||focused||!inView||document.hidden||count<2)return;
  void scene.offsetHeight;
  scene.classList.add('gdRun');
  timer=setTimeout(()=>change(index+1,false),10000);
 }
 function change(n,manual=true){
  if(manual)auto=false;
  index=(n+count)%count;
  pitches.forEach((pitch,i)=>{
    const d=(i+count-index)%count;
    pitch.setAttribute('aria-hidden', String(d!==0));
    pitch.toggleAttribute('inert', d!==0);
    press(picks[i],!d);
    books[i].dataset.place=!d?'front':d===1?'right':d===count-1?'left':'back';
    books[i].tabIndex=d?-1:0;
    books[i].setAttribute('aria-hidden',String(d!==0));
  });
  $('.gdHero').dataset.colour=books[index].dataset.colour;
  $('.gdIndex b').textContent=String(index+1).padStart(2,'0');
  schedule();
 }
 picks.forEach((b,i)=>b.onclick=()=>change(i));
 keyStep(picks);
 prev.onclick=()=>change(index-1);
 next.onclick=()=>change(index+1);
 play.onclick=()=>{auto=!auto;hover=focused=false;schedule()};
 scene.addEventListener('focusin',()=>{focused=true;schedule()});
 scene.addEventListener('focusout',e=>{if(!scene.contains(e.relatedTarget)){focused=false;schedule()}});
 for(const el of [shelf,$('#gdPitches')].filter(Boolean)){
  el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=true;schedule()}});
  el.addEventListener('pointerleave',()=>{hover=false;schedule()});
 }
 let finger,block=0;
 shelf.addEventListener('touchstart',e=>{finger=e.touches.length===1?e.touches[0]:null},{passive:true});
 shelf.addEventListener('touchend',e=>{
  if(!finger)return;
  const dx=e.changedTouches[0].clientX-finger.clientX,dy=e.changedTouches[0].clientY-finger.clientY;
  if(Math.abs(dx)>Math.max(41,Math.abs(dy)*1.5)){change(index+(dx<0?1:-1));block=performance.now()+500}
  finger=null;
 },{passive:true});
 shelf.addEventListener('click',e=>{if(performance.now()<block)e.preventDefault()},true);
 document.addEventListener('wd:motion',()=>{auto=!still;schedule()});
 document.addEventListener('visibilitychange',schedule);
 if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{inView=e.isIntersecting;schedule()}).observe(scene);
 if(count>1){$('.gdRail').hidden=false;change(0,false)}
 const questions=all('.gdQuestion'),solutions=all('.gdSolution');
 questions.forEach((b,i)=>b.onclick=()=>{
  questions.forEach((q,j)=>{press(q,j===i);solutions[j].hidden=j!==i});
 });
 keyStep(questions);
 if(!questions.length)$('#next-step').hidden=true;
}

// Article navigation, reading progress and the guide-specific action list.
if($('#guide')){
 const share=$('#gdShare'),body=$('.gdProse'),scale=$('.gdReadingTools'),smaller=$('#gdSmaller'),larger=$('#gdLarger');
 const meter=$('.gdReading i'),links=all('.gdOutline a'),targets=links.map(a=>document.getElementById(a.hash.slice(1)));
 let font=0,queued=false,measured=-2;
 const url=location.hostname.endsWith('.pages.dev')?location.origin+location.pathname:$('link[rel=canonical]').href;
 const outline=$('#gdOutline'),toggleGuide=$('#gdToggle'),compact=matchMedia('(max-width:820px)');
 function contents(open){
  toggleGuide.hidden=!compact.matches;
  toggleGuide.setAttribute('aria-expanded',String(open));
  outline.hidden=!open;
  $('.gdContents').classList.toggle('gdCollapsed',!open);
 }
 toggleGuide.onclick=()=>contents(outline.hidden);
 compact.addEventListener('change',()=>contents(!compact.matches));
 contents(!compact.matches);
 outline.addEventListener('click',event=>{
  if(compact.matches && event.target.closest('a'))contents(false);
 });
 share.hidden=false;share.onclick=()=>copyText(url,'Guide link copied.');
 scale.hidden=false;
 function update(){
  queued=false;
  const bounds=body.getBoundingClientRect(),top=$('#siteHeader').offsetHeight+45;
  const progress=Math.min(1,Math.max(0,(top-bounds.top)/Math.max(bounds.height-innerHeight*.64,1)));
  meter.style.transform='scaleX('+progress+')';
  let current=-1;
  targets.forEach((el,i)=>{if(el&&el.getBoundingClientRect().top<top+54)current=i});
  if(current!==measured){
   links.forEach((a,i)=>{if(i===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
   measured=current;
  }
 }
 function queue(){if(!queued){queued=true;requestAnimationFrame(update)}}
 function size(delta){
  font=Math.min(3,Math.max(-1,font+delta));
  body.style.setProperty('--size',font*2+'px');smaller.disabled=font<=-1;larger.disabled=font>=3;
  queue();
 }
 smaller.onclick=()=>size(-1);larger.onclick=()=>size(1);
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);queue();
 document.fonts?.ready.then(queue);
 const inputs=all('.gdChecklist input'),copy=$('#gdCopy'),clear=$('#gdClear');
 function progress(){
  const n=inputs.filter(c=>c.checked).length;
  $('#gdDone').textContent=n+' of '+inputs.length+' done';
  $('.gdChecklist progress').value=n;clear.disabled=!n;
 }
 if(inputs.length){
  copy.hidden=clear.hidden=false;
  for(const c of inputs)c.addEventListener('change',progress);
  copy.onclick=()=>{
   const lines=inputs.map(c=>(c.checked?'[x] ':'[ ] ')+c.nextElementSibling.textContent);
   copyText([$('#postH').textContent,url,'',...lines].join('\n'),'Checklist copied.');
  };
  clear.onclick=()=>{for(const c of inputs)c.checked=false;progress();inputs[0].focus({preventScroll:true})};
  progress();addEventListener('pageshow',progress);
 }
}

})();
