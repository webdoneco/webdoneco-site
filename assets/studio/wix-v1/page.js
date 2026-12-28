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


// The carousel runs only while the design concept is visible.
const sceneTabs=all('[data-scene]'),photos=all('.wxScene img'),auto=$('#wxAuto');
const art=[['Clay in','motion.','Explore classes'],['Inside the','studio.','Meet the makers'],['Earth &','fire.','Shop the collection']];
let scene=0,inView=true,stopped=false,tick=0;
function choose(nodes,item){
 for(const b of nodes)b.setAttribute('aria-pressed',String(b===item));
}
function displayScene(i){
 scene=i;
 photos.forEach((pic,j)=>pic.hidden=j!==i);
 choose(sceneTabs,sceneTabs[i]);
 $('#wxArtHead').replaceChildren(art[i][0],document.createElement('br'),art[i][1]);
 $('#wxArtLink').textContent=art[i][2]+' ↗';
}
function rotate(){
 clearInterval(tick);
 auto.hidden=still;
 auto.setAttribute('aria-label',stopped?'Play slideshow':'Pause slideshow');
 auto.querySelector('use').setAttribute('href','#wd5-'+(stopped?'play':'pause'));
 if(!stopped&&!still&&!document.hidden&&inView)tick=setInterval(()=>displayScene((scene+1)%art.length),6100);
}
for(const [i,b] of sceneTabs.entries())b.onclick=()=>{stopped=true;displayScene(i);rotate()};
auto.onclick=()=>{stopped=!stopped;rotate()};
if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{inView=e.isIntersecting;rotate()}).observe($('.wxScene'));
document.addEventListener('wd:motion',rotate);
document.addEventListener('visibilitychange',rotate);
rotate();

// Local-only style and layout demo. User text is never added to a URL or submitted.
const headline=$('#wxHeadline'),paper=$('.wxPaper'),picture=$('#wxPrintImg');
const covers={bowls:['Two ceramic bowls with blue glaze','View the pieces'],vases:['An arrangement of three vases','See the collection'],room:['A sunlit pottery studio','Explore the studio']};
headline.oninput=()=>$('#wxPrintHead').textContent=headline.value.trim()||'Your headline';
for(const key of ['photo','tone','size']){
 const buttons=all('[data-'+key+']');
 for(const b of buttons)b.onclick=()=>{
  choose(buttons,b);
  const val=b.dataset[key];
  if(key==='size')paper.dataset.mode=val;
  if(key==='tone')paper.dataset.style=val;
  if(key==='photo'){
   picture.src=b.querySelector('img').src;
   picture.alt=covers[val][0];
   $('#wxPrintLink').textContent=covers[val][1]+' ↗';
  }
 };
}
$('#wxReset').onclick=()=>{
 headline.value=headline.defaultValue;headline.oninput();
 for(const k of ['photo','tone','size'])$('[data-'+k+']').click();
};

// Quote planner. Package prices and inclusions are based on the visible cards.
const plans=all('[data-plan]').map(a=>[a.dataset.plan,a.closest('article').querySelector('.wxCost strong').textContent]);
plans.push(['Custom quote','By scope']);
const buildBtns=all('[data-build]'),count=$('#wxCount'),goal=$('#wxGoal');
const form=$('#wxForm'),pkg=$('#wxPackage'),send=$('#wxSend'),status=$('#wxStatus'),summary=$('#wxSummary');
let build='New website',suggestion=0,scopeDraft='',platform='',busy=false;
const original=send.innerHTML;
const production=['webdoneco.com','www.webdoneco.com'].includes(location.hostname);
const preview='Preview only. This form won’t send a message.';
function pageCount(){return count.value==='13'?'13+':count.value}
function recalc(manual=false){
 if(manual)document.dispatchEvent(new Event('wd:estimate'));
 const n=Number(count.value);
 suggestion=Math.max(n>12?3:n>8?2:n>4?1:0,[0,1,2,2,3][goal.selectedIndex]);
 $('#wxCountLabel').textContent=pageCount();
 count.setAttribute('aria-valuetext',n>12?'13 or more pages':n+(n===1?' page':' pages'));
 $('#wxPick').textContent=plans[suggestion][0];
 $('#wxPrice').textContent=(suggestion===3?'':'From ')+plans[suggestion][1];
 $('#wxWhy').textContent=[
  'Up to four pages and a simple contact form.',
  'Up to eight pages with a detailed lead form.',
  'Up to twelve pages with booking or quote requests and follow-up.',
  goal.value==='shop'?'We’ll review your products, payments or account features first.':'We’ll map the pages and templates before we quote.'
 ][suggestion]+(build==='Redesign'?' We’ll also review your existing URLs.':'');
}
for(const b of buildBtns)b.onclick=()=>{build=b.dataset.build;choose(buildBtns,b);recalc(true)};
count.oninput=recalc;goal.onchange=recalc;recalc();
function notes(){return [platform&&'Editor preference – '+platform,scopeDraft].filter(Boolean).join('\n')}
function syncDraft(){
 summary.textContent=notes();summary.hidden=!summary.textContent;
}
function prepare(selected,scope='',editor=''){
 if(busy)return;
 document.dispatchEvent(new Event('wd:plan'));
 pkg.value=selected;scopeDraft=scope;platform=editor;syncDraft();dirty();
}
$('#wxTake').onclick=()=>prepare(plans[suggestion][0],build+' · '+pageCount()+(count.value==='1'?' page':' pages')+' · '+goal.selectedOptions[0].textContent);
for(const a of all('[data-plan]'))a.onclick=()=>prepare(a.dataset.plan);
for(const a of all('[data-platform]'))a.onclick=()=>prepare('Help me choose','',a.dataset.platform);
pkg.onchange=()=>{scopeDraft='';syncDraft()};
function dirty(){
 if(busy)return;
 for(const f of form.querySelectorAll('input,textarea'))f.setCustomValidity('');
 send.innerHTML=original;send.disabled=false;
 status.textContent=production?'':preview;
 status.dataset.state='';
}
function lock(value){
 busy=value;
 for(const f of form.querySelectorAll('input:not([type=hidden]),textarea,select'))f.disabled=value;
}


form.addEventListener('input',dirty);
form.onsubmit=async ev=>{
 ev.preventDefault();
 if(send.disabled||busy||form.elements.botcheck.checked)return;
 const fields=form.elements;
 const name=fields.name.value.trim(),email=fields.email.value.trim();
 const raw=fields.whatsapp.value.trim();
 const phone=raw.replace(/[\s().-]/g,'').replace(/^00/,'+');
 const message=fields.message.value.trim();
 fields.name.setCustomValidity(name?'':'Please enter your name.');
 fields.email.setCustomValidity(email||raw?'':'Enter your email, WhatsApp number or both.');
 fields.whatsapp.setCustomValidity(!raw||/^\+[1-9]\d{6,14}$/.test(phone)?'':'Include your country code, e.g. +44 7700 900000.');
 fields.message.setCustomValidity(message?'':'Tell us a little about your Wix project.');
 if(!form.reportValidity())return;
 const channels=[email&&'Email',phone&&'WhatsApp'].filter(Boolean).join(' and ');

 const data=Object.fromEntries(new FormData(form));
 data.name=name;
 if(email)data.email=email;else delete data.email;
 if(phone)data.whatsapp=phone;else delete data.whatsapp;
 data.preferred_reply=channels;
 data.message=[notes(),message].filter(Boolean).join('\n\n');
 if(!production){
  status.textContent='Preview only. '+channels+' included. Nothing was sent.';
  return;
 }
 lock(true);send.disabled=true;send.textContent='Sending…';
 status.textContent='Sending your project enquiry…';
 const controller=new AbortController(),limit=setTimeout(()=>controller.abort(),18000);
 try{
  const reply=await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data),signal:controller.signal});
  if(!reply.ok||!(await reply.json()).success)throw new Error('No confirmation');
  form.reset();scopeDraft="";platform="";syncDraft();
  send.textContent='Enquiry sent';
  status.dataset.state='success';
  status.textContent='Thank you. Your enquiry was sent. We’ll follow up '+(email&&phone?'by email or WhatsApp':phone?'on WhatsApp':'by email')+'.';
  document.dispatchEvent(new Event('wd:lead'));
 }catch{
  status.dataset.state='error';
  status.textContent='We couldn’t confirm delivery. Your draft is still here. Please try again or use the WhatsApp link.';
  send.innerHTML=original;send.disabled=false;
 }finally{
  clearTimeout(limit);lock(false);
 }
};
form.noValidate=true;form.hidden=false;dirty();


})();
