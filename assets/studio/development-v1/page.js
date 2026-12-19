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

$('#brandPause').setAttribute('aria-label','View all platforms');
$('#brandPause').onclick=e=>{
 const show=$('#techH').classList.toggle('wide5'),btn=e.currentTarget;
 btn.setAttribute('aria-pressed',String(show));
 btn.setAttribute('aria-label',show?'Resume platform carousel':'View all platforms');
 btn.querySelector('span').textContent=show?'Resume':'View all';
};

// Each concept is a self-contained preview. Never submit, collect or navigate from it.
const lab=$('.tryLab'),layouts=all('[data-layout]'),views=all('button[data-size]');
function press(options,active){
 options.forEach(el=>el.setAttribute('aria-pressed',String(el===active)));
}
function tellLayout(){
 const layout=$('[data-layout][aria-pressed=true]').textContent.trim();
 const device=$('button[data-size][aria-pressed=true]').getAttribute('aria-label');
 $('#labCaption').textContent=layout+' · '+device;
}
layouts.forEach(b=>b.onclick=()=>{
 press(layouts,b);
 all('[data-example]').forEach(example=>{
   example.hidden=example.dataset.example!==b.dataset.layout;
   example.querySelector('.tryMore').hidden=true;
   example.querySelector('.tryContent').hidden=false;
 });
 tellLayout();
});
views.forEach(b=>b.onclick=()=>{
 press(views,b);lab.dataset.size=b.dataset.size;tellLayout();
});
all('[data-demo],[data-back]').forEach(b=>b.onclick=()=>{
 const pane=b.closest('[data-example]'),show=b.hasAttribute('data-demo');
 pane.querySelector('.tryMore').hidden=!show;
 pane.querySelector('.tryContent').hidden=show;
 pane.querySelector(show?'[data-back]':'[data-demo]').focus({preventScroll:true});
});

// Let visitors pause the process. No timers when the section or tab is out of view.
const steps=all('[data-step]'),examples=all('.buildStep'),play=$('#playSteps'),walk=$('#delivery');
let cursor=0,paused=false,timer;
function schedule(){
 clearTimeout(timer);
 const moving=!paused&&!still;
 const active=moving && walk.classList.contains('running')&&!document.hidden;
 $('#buildDetail').setAttribute('aria-live',moving?'off':'polite');
 play.hidden=still;
 play.textContent=moving?'Ⅱ  Pause':'▶  Play';
 const bar=$('.buildProgress i');
 bar.getAnimations?.().forEach(a=>a.cancel());
 if(active){
   bar.animate?.([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:8500,fill:'forwards'});
   timer=setTimeout(()=>stage((cursor+1)%steps.length),8500);
 }
}
function stage(i){
 cursor=i;press(steps,steps[i]);
 examples.forEach((item,index)=>item.hidden=index!==i);
 schedule();
}
steps.forEach((b,i)=>b.onclick=()=>stage(i));
play.onclick=()=>{paused=!paused;schedule()};
document.addEventListener('wd:motion',schedule);
document.addEventListener('visibilitychange',schedule);
const areas=all('main>section,.tech');
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{
   for(const e of entries){
     e.target.classList.toggle('running',e.isIntersecting);
     if(e.target===walk)schedule();
   }
 });
 areas.forEach(area=>observer.observe(area));
}else areas.forEach(area=>area.classList.add('running'));
schedule();

// Read the price and time from the comparison so the planner stays in sync.
const choice=$('#platformSelect'),deadline=$('#launchSelect'),brief=$('.includeBrief'),note=$('#agencyMessage');
const chat=$('#openWhatsApp'),baseChat=chat.href,attach=$('#applyBrief');
const fit={enquiry:'wordpress',shop:'shopify',book:'wix',portal:'custom'};
const tasks={enquiry:'an enquiry form and clear service pages',shop:'product pages, stock and checkout',book:'service details and an appointment request',portal:'private sign-in, user roles and file access'};
const work={new:'Plan a new website with ',redesign:'Review existing pages and redesign the journey with ',migration:'Map old URLs and migrate the site with '};
let draft='';
function include(on){
 brief.hidden=!on;
 note.required=!on;
 note.setCustomValidity('');
 $('#messageTitle').textContent=on?'Anything else? (optional)':'What do you need?';
 $('#included').textContent=on?draft:'';
 chat.href=on?baseChat+'?text='+encodeURIComponent('Hi WebDone Co. Please review my website brief.\n\n'+draft):baseChat;
 $('#howChat').hidden=!on;
 chat.querySelector('span').textContent=on?'Review brief in WhatsApp':'Chat on WhatsApp';
 attach.firstChild.textContent=on?'Review my enquiry ':'Add brief to enquiry ';
 document.dispatchEvent(new Event('wd:plan'));
}
function refreshBrief(){
 const task=$('[name=goal]:checked'),build=$('[name=build]:checked');
 const proposed=choice.value==='auto', key=proposed?fit[task.value]:choice.value;
 const tile=$('.platform[data-key="'+key+'"]');
 const name=tile.querySelector('h3').textContent.trim(),amount=tile.querySelector('strong').textContent;
 const weeks=tile.querySelector('.pfCost span:last-child').textContent.trim();
 const scope=work[build.value]+tasks[task.value]+'.';
 $('#recLabel').textContent=proposed?'Suggested platform':'Your platform choice';
 $('#recHeading').textContent=name;
 const check=fit[task.value]!==key&&!proposed;
 $('#reason').textContent=check?'We’ll confirm whether '+name+' supports your chosen features and flag any extra work or fees.':tile.dataset.match;
 $('#startPrice').textContent=amount;
 $('#estimated').textContent=weeks;
 $('#scopeHint').textContent=scope;
 draft=[build.nextElementSibling.textContent.trim()+' · '+task.nextElementSibling.textContent.trim(),
   name+(proposed?' (open to advice)':' (preferred)')+' · Target launch — '+deadline.value,
   scope].join('\n');
 $('#manualCopy').hidden=true;
 $('#copyNote').textContent='';
 if(!brief.hidden)include(true);
}
function resetBrief(){
 include(false);
 all('.picks input').forEach(input=>input.checked=input.defaultChecked);
 choice.selectedIndex=deadline.selectedIndex=0;
 refreshBrief();
}
$('.briefInputs').addEventListener('change',refreshBrief);
all('[data-pf]').forEach(a=>a.onclick=()=>{
 choice.value=a.dataset.pf;
 const goal=Object.keys(fit).find(v=>fit[v]===choice.value);
 $('[name=goal][value='+goal+']').checked=true;
 refreshBrief();
});
all('[data-move]').forEach(a=>a.onclick=()=>{
 $('[name=build][value='+a.dataset.move+']').checked=true;
 refreshBrief();
});
$('.useLayout').onclick=()=>{
 const goal=$('[data-layout][aria-pressed=true]').dataset.layout;
 $('[name=goal][value='+goal+']').checked=true;
 choice.value='auto';refreshBrief();
};
$('#clearPlan').onclick=resetBrief;
$('#removeBrief').onclick=()=>{include(false);note.focus({preventScroll:true})};
attach.onclick=()=>include(true);
$('#copyBrief').onclick=async()=>{
 const msg=$('#copyNote');
 try{await navigator.clipboard.writeText(draft);msg.textContent='Website brief copied.'}
 catch{
   const area=$('#manualCopy');area.hidden=false;area.value=draft;area.select();
   msg.textContent='Select and copy your brief below.';
 }
};
refreshBrief();


// Either contact works on its own. When both are supplied, keep both in the same enquiry.
const form=$('#partnerForm'),send=form.querySelector('[type="submit"]'),response=$('#formStatus');
const production=['webdoneco.com','www.webdoneco.com'].includes(location.hostname);
const email=form.elements.email,phone=form.elements.whatsapp;
const originalButton=send.innerHTML;
function report(state,text){
 response.dataset.state=state;
 response.textContent=text;
}
function dirty(e){
 if(e.target?.setCustomValidity)e.target.setCustomValidity('');
 if(e.target===phone||e.target===email)email.setCustomValidity('');
 if(response.dataset.state==='success'){
   send.disabled=false;send.innerHTML=originalButton;
   report('','');
 }else if(response.dataset.state==='demo'){
   report('demo','Preview only. This form won’t send a message.');
 }
}
form.addEventListener('input',dirty);
document.addEventListener('wd:plan',dirty);
function internationalNumber(raw){
 const value=raw.trim().replace(/[\s().-]/g,'').replace(/^00/,'+');
 return /^\+[1-9]\d{6,14}$/.test(value)?value:'';
}
form.addEventListener('submit',async e=>{
 e.preventDefault();
 if(send.disabled||form.elements.botcheck.checked)return;
 const name=form.elements.name, address=email.value.trim(), raw=phone.value.trim();
 const number=internationalNumber(raw);
 name.setCustomValidity(name.value.trim()?'':'Please enter your name.');
 email.setCustomValidity(address||raw?'':'Enter your email, WhatsApp number or both.');
 phone.setCustomValidity(raw&&!number?'Include the country code, for example +44 7700 900000.':'');
 note.setCustomValidity(!brief.hidden||note.value.trim()?'':'Please add a short question or project brief.');
 if(!form.reportValidity())return;
 const channels=[address&&'Email',number&&'WhatsApp'].filter(Boolean).join(' and ');
 const data=Object.fromEntries(new FormData(form));
 data.name=name.value.trim();
 if(address)data.email=address;
 else delete data.email;
 if(number)data.whatsapp=number;
 else delete data.whatsapp;
 data.preferred_reply=channels;
 data.subject='Web development | '+channels;
 const submittedDraft=$('#included').textContent;
 data.message=[brief.hidden?'':submittedDraft,note.value.trim()].filter(Boolean).join('\n\n');
 if(!production){
   report('demo','Preview only. '+channels+' '+(address&&number?'are':'is')+' included. Nothing was sent.');
   return;
 }
 send.disabled=true;
 form.setAttribute('aria-busy','true');
 for(const field of form.querySelectorAll('input,textarea'))field.readOnly=true;
 send.textContent='Sending…';
 report('pending','Sending your website enquiry…');
 const controller=new AbortController();
 const limit=setTimeout(()=>controller.abort(),18000);
 try{
   const result=await fetch(form.action,{
     method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
     body:JSON.stringify(data),signal:controller.signal
   });
   if(!result.ok||!(await result.json()).success)throw new Error('Unconfirmed enquiry');
   form.reset();
   if($('#included').textContent===submittedDraft)resetBrief();
   send.textContent='Enquiry sent';
   const reply=address&&number?'by email or WhatsApp':number?'on WhatsApp':'by email';
   report('success','Thank you. Your enquiry was sent. We’ll follow up '+reply+'.');
   document.dispatchEvent(new Event('wd:lead'));
 }catch{
   report('error','We couldn’t confirm delivery. Your draft is still here. Please try again or use the WhatsApp link.');
   send.innerHTML=originalButton;
   send.disabled=false;
 }finally{
   clearTimeout(limit);
   for(const field of form.querySelectorAll('input,textarea'))field.readOnly=false;
   form.removeAttribute('aria-busy');
 }
});
// Validate cross-field rules and native email/required constraints together on each attempt.
form.noValidate=true;
form.hidden=false;
if(!production)report('demo','Preview only. This form won’t send a message.');


})();
