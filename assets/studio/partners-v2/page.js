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
 gate.observe($('.partnerHero'));
}

$('#brandPause').setAttribute('aria-label','View all platforms');
$('#brandPause').onclick=e=>{
 const show=$('#techH').classList.toggle('wide5'),btn=e.currentTarget;
 btn.setAttribute('aria-pressed',String(show));
 btn.setAttribute('aria-label',show?'Resume platform carousel':'View all platforms');
 btn.querySelector('span').textContent=show?'Resume':'View all';
};

// Cycle only while the example is visible. User pause persists across scrolls.
const picks=all('.stagePick'), slides=all('.stageSlide'), track=$('.stageTabs');
const playback=$('#playSteps'), walk=$('#delivery'), panel=$('#stagePanel');
let step=0, halted=false, countdown;
function symbol(name){
 return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+
   (name==='pause'?'<path d="M8 5v14m8-14v14" stroke-width="3"/>':'<use href="#wd5-'+name+'"/>')+'</svg>';
}
function schedule(){
 clearTimeout(countdown);
 const play=!halted&&!still;
 panel.setAttribute('aria-live',play?'off':'polite');
 playback.hidden=still;
 playback.innerHTML=play?symbol('pause')+' Pause':symbol('play')+' Play';
 const running=play && walk.classList.contains('running') && !document.hidden;
 track.classList.toggle('playing',running);
 if(running)
   countdown=setTimeout(()=>select((step+1)%picks.length),8500);
}
function select(i){
 step=i;
 picks.forEach((b,j)=>{
   b.setAttribute('aria-pressed',String(j===i));
   slides[j].hidden=i!==j;

 });
 schedule();
}
picks.forEach((b,i)=>b.onclick=()=>select(i));
$('#prevStep').onclick=()=>select((step+picks.length-1)%picks.length);
$('#nextStep').onclick=()=>select((step+1)%picks.length);
playback.onclick=()=>{halted=!halted;schedule()};
document.addEventListener('wd:motion',schedule);
document.addEventListener('visibilitychange',schedule);
const moving=all('main>section,.tech');
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
     entry.target.classList.toggle('running',entry.isIntersecting);
     if(entry.target===walk)schedule();
   }
 });
 moving.forEach(s=>observer.observe(s));
}else moving.forEach(s=>s.classList.add('running'));
select(0);

// FAQ content remains available as native disclosures without JavaScript.
const filters=all('[data-topic]'),questions=all('.agencyFaq details');
for(const filter of filters) filter.onclick=()=>{
 const topic=filter.dataset.topic;
 filters.forEach(button=>button.setAttribute('aria-pressed',String(button===filter)));
 let first=true;
 for(const answer of questions){
   answer.hidden=topic!=='0'&&answer.dataset.group!==topic;
   answer.open=first&&!answer.hidden;
   if(!answer.hidden)first=false;
 }
};


// The service cards and planner edit one brief in the DOM, never in a URL.
const support=all('input[name="support"]'), frequency=all('input[name="frequency"]');
const chat=$('#openWhatsApp'),chatAddress=chat.href;
const add=all('[data-pick]'), nda=$('#nda'),timing=$('#timing'), brief=$('.includeBrief');
const note=$('#agencyMessage'),fallback=$('#manualDraft'),copyStatus=$('#copyStatus');
function updateDraft(changed=false){
 const chosen=support.filter(input=>input.checked).map(input=>input.value);
 const model=frequency.find(input=>input.checked).value;
 add.forEach((button,i)=>{
   const active=support[i].checked;
   button.setAttribute('aria-pressed',String(active));
   button.setAttribute('aria-label',(active?'Remove ':'Add ')+support[i].value+(active?' from brief':' to brief'));
   button.innerHTML=symbol(active?'ok':'add')+' <span>'+(active?'Added to brief':'Add to brief')+'</span>';
 });
 $('#pickNote').textContent=chosen.length?chosen.length+(chosen.length===1?' service':' services')+' in your brief.':'Start with the work you already have in mind.';
 const work=chosen.join(', ')||'Help me choose';
 $('#summaryWork').textContent=work;
 $('#summaryBasis').textContent=model;
 $('#summaryStart').textContent=timing.value;
 $('#ndaFlag').classList.toggle('requested',nda.checked);
 $('#ndaFlag').textContent=nda.checked?'NDA requested':'No NDA requested';
 $('#scopeLabel').textContent=chosen.length?chosen.length+(chosen.length===1?' service selected':' services selected'):'Choose a service or ask for advice';
 brief.hidden=!(chosen.length||nda.checked||timing.selectedIndex||!frequency[2].checked);
 const draft=['Work requested — '+work,'Partnership — '+model,'Timing — '+timing.value];
 if(nda.checked)draft.push('Please arrange an NDA before we share client details.');
 $('#included').textContent=draft.join('\n');
 // Only public planner options can go in this link. Never include typed form data.
 chat.href=brief.hidden?chatAddress:chatAddress+'?text='+encodeURIComponent('Hello WebDone Co., I’d like to discuss a white-label partnership.\n\n'+$('#included').textContent);
 chat.querySelector('span').textContent=brief.hidden?'Chat on WhatsApp':'Open brief in WhatsApp';
 $('#howChat').hidden=brief.hidden;
 note.setCustomValidity('');note.required=brief.hidden;
 note.placeholder=brief.hidden?'Tell us about the work, deadline or any questions you have.':'Add project details, a time zone or any questions (optional).';
 $('#messageLabel').firstChild.nodeValue=brief.hidden?'What do you need?':'Anything else? (optional)';
 fallback.hidden=true;
 copyStatus.textContent='';
 if(changed)document.dispatchEvent(new Event('wd:plan'));
}
function resetBrief(){
 support.forEach(input=>input.checked=false);
 frequency[2].checked=true;
 nda.checked=false;timing.selectedIndex=0;
 updateDraft();
}
add.forEach((button,i)=>button.onclick=()=>{
 support[i].checked=!support[i].checked;
 updateDraft(true);
});
$('.questions').addEventListener('change',()=>updateDraft(true));
all('[data-model]').forEach(a=>a.onclick=()=>{
 frequency[Number(a.dataset.model)].checked=true;
 updateDraft(true);
});
$('[data-nda]').onclick=()=>{nda.checked=true;updateDraft(true)};
$('#clearBrief').onclick=resetBrief;
$('#downloadDraft').onclick=()=>{
 const text='White-label partnership enquiry\nWebDone Co. · webdoneco.com\n\n'+$('#included').textContent+'\n';
 const link=document.createElement('a');
 const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
 link.href=url;link.download='WebDone-Co-partnership-brief.txt';
 document.body.appendChild(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),12000);
};
$('#copyDraft').onclick=async()=>{
 const text='White-label partnership enquiry\n'+$('#included').textContent;
 try{
   await navigator.clipboard.writeText(text);
   copyStatus.textContent='Brief copied. You can paste it into an email or project board.';
 }catch{
   fallback.hidden=false;
   fallback.value=text;
   fallback.focus();fallback.select();
   copyStatus.textContent='Select and copy the text below.';
 }
};
updateDraft();
window.addEventListener('pageshow',()=>updateDraft());


// One reply route per enquiry. A disabled contact field is never included in FormData.
const form=$('#partnerForm'),send=form.querySelector('[type="submit"]'),response=$('#formStatus');
const production=['webdoneco.com','www.webdoneco.com'].includes(location.hostname);
const methods=all('[name="preferred_reply"]'),email=form.elements.email,phone=form.elements.whatsapp;
const originalButton=send.innerHTML;
function report(state,text){
 response.dataset.state=state;
 response.textContent=text;
}
function syncReply(){
 const whatsapp=methods[1].checked;
 $('#emailWrap').hidden=email.disabled=whatsapp;
 $('#waWrap').hidden=phone.disabled=!whatsapp;
 email.required=!whatsapp;
 phone.required=whatsapp;
 phone.setCustomValidity('');
}
methods.forEach(input=>input.addEventListener('change',syncReply));
syncReply();
window.addEventListener('pageshow',syncReply);

function dirty(e){
 if(e.target?.setCustomValidity)e.target.setCustomValidity('');
 if(response.dataset.state==='success'){
   send.disabled=false;send.innerHTML=originalButton;
   report('','');
 }
}
form.addEventListener('input',dirty);
document.addEventListener('wd:plan',dirty);

function internationalNumber(raw){
 // Accept common display separators and the 00 international prefix.
 const value=raw.trim().replace(/^00/,'+').replace(/[\s().-]/g,'');
 return /^\+[1-9]\d{6,14}$/.test(value)?value:'';
}
form.addEventListener('submit',async e=>{
 e.preventDefault();
 if(send.disabled||form.elements.botcheck.checked)return;
 const name=form.elements.name,whatsapp=methods[1].checked;
 const number=whatsapp?internationalNumber(phone.value):'';
 name.setCustomValidity(name.value.trim()?'':'Please enter your name.');
 phone.setCustomValidity(whatsapp&&!number?'Include the country code, for example +44 7700 900000.':'');
 note.setCustomValidity(!brief.hidden||note.value.trim()?'':'Please add a short question or project brief.');
 if(!form.reportValidity())return;
 if(!production){
   report('demo','Preview only. Your '+(whatsapp?'WhatsApp':'email')+' reply preference is ready. Nothing was sent.');
   return;
 }
 const data=Object.fromEntries(new FormData(form));
 data.name=data.name.trim();
 if(whatsapp){
   data.whatsapp=number;
   data.subject='White-label partnership | WhatsApp reply requested';
 }else data.email=data.email.trim();
 data.message=[brief.hidden?'':$('#included').textContent,data.message.trim()].filter(Boolean).join('\n\n');
 const submittedDraft=$('#included').textContent;
 send.disabled=true;
 form.setAttribute('aria-busy','true');
 for(const field of form.querySelectorAll('input,textarea'))field.readOnly=true;
 methods.forEach(input=>input.disabled=true);
 send.textContent='Sending…';
 report('pending','Sending your partnership enquiry…');
 const controller=new AbortController();
 const limit=setTimeout(()=>controller.abort(),18000);
 try{
   const result=await fetch(form.action,{
     method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
     body:JSON.stringify(data),signal:controller.signal
   });
   if(!result.ok||!(await result.json()).success)throw new Error('Unconfirmed enquiry');
   form.reset();syncReply();
   if($('#included').textContent===submittedDraft)resetBrief();
   send.textContent='Enquiry sent';
   report('success','Thank you. Your enquiry was sent. We’ll reply '+(whatsapp?'on WhatsApp.':'to your work email.'));
   document.dispatchEvent(new Event('wd:lead'));
 }catch{
   report('error','We couldn’t confirm delivery. Your draft is still here. Please try again or use the WhatsApp link.');
   send.innerHTML=originalButton;
   send.disabled=false;
 }finally{
   clearTimeout(limit);
   methods.forEach(input=>input.disabled=false);
   for(const field of form.querySelectorAll('input,textarea'))field.readOnly=false;
   form.removeAttribute('aria-busy');
 }
});
form.hidden=false;
if(!production)report('demo','Preview only. This form won’t send a message.');
})();
