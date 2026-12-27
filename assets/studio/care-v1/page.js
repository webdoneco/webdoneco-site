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

function press(options,active){
 options.forEach(el=>el.setAttribute('aria-pressed',String(el===active)));
}

// Only cycle while the visitor can see the steps. Honour both local and global pause.
const road=$('#delivery'),steps=all('[data-stage]'),stages=all('.roadText'),control=$('#roadControl');
let at=0,userPaused=false,timer=0;
const stepTime=7200;
function syncRoad(){
 clearTimeout(timer);
 const frozen=userPaused||still;
 control.textContent=still?'Motion off':userPaused?'Play steps':'Pause';
 control.disabled=still;
 const playing=!frozen&&!document.hidden&&road.classList.contains('running');
 const meter=$('#meter i');
 meter.classList.remove('timing');
 meter.style.width=((at+1)/steps.length)*100+'%';
 if(playing){
  void meter.offsetWidth;
  meter.classList.add('timing');
  timer=setTimeout(()=>stepTo((at+1)%steps.length),stepTime);
 }
}
function stepTo(n){
 at=n;press(steps,steps[n]);
 stages.forEach((el,i)=>el.hidden=i!==n);
 syncRoad();
}
steps.forEach((b,i)=>b.onclick=()=>stepTo(i));
control.onclick=()=>{userPaused=!userPaused;syncRoad()};
document.addEventListener('wd:motion',syncRoad);
document.addEventListener('visibilitychange',syncRoad);
const motionAreas=all('main>section');
if('IntersectionObserver' in window){
 const monitor=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  target.classList.toggle('running',isIntersecting);
  if(target===road)syncRoad();
 }),{rootMargin:'50px 0px'});
 motionAreas.forEach(el=>monitor.observe(el));
}else motionAreas.forEach(el=>el.classList.add('running'));
syncRoad();


function animateItem(el){
 if(!still&&el.animate)el.animate([{opacity:.55,translate:'0 7px'},{opacity:1,translate:'0 0'}],{duration:310,easing:'ease-out'});
}
function connect(key,select){
 const buttons=all('[data-'+key+']');
 buttons.forEach(b=>b.onclick=()=>{
  press(buttons,b);
  select(b.dataset[key]);
 });
}
function setPressed(key,val){press(all('[data-'+key+']'),$('[data-'+key+'="'+val+'"]'))}

function include(on){
 brief.hidden=!on;note.required=!on;note.setCustomValidity('');
 $('#messageTitle').textContent=on?'Anything else? (optional)':'What do you need?';
 $('#included').textContent=on?draft:'';
 note.placeholder=on?'Timing or other questions (optional)':'For example, our WooCommerce store needs regular updates and a checkout test before each promotion.';
 $('#howChat').hidden=!on;
 chat.href=on?baseChat+'?text='+encodeURIComponent('Hello WebDone Co., I’d like to discuss this project.\n\n'+draft):baseChat;
 chat.querySelector('span').textContent=on?'Review brief in WhatsApp':'Chat on WhatsApp';
 attach.firstChild.textContent=on?'Review my enquiry ':'Add brief to enquiry ';
 document.dispatchEvent(new Event('wd:plan'));
}





// Simulated checks. No site is contacted and no payment or email is created.
const put=(key,text)=>{$('#'+key).textContent=text};
const selected=el=>el.selectedOptions[0].textContent;
const tests={
 store:{
  mock:['Your order','Delivery','Standard','Try checkout','Order accepted','Confirmation received'],
  run:[
   ['Can a shopper pay?','The basket loads. Try placing a sample order to check whether delivery and payment still work together.','Page loaded. No test order yet.'],
   ['Delivery is missing','An updated shipping rule excluded the test address. A shopper can add the bag but cannot place the order.','No delivery method available.'],
   ['Delivery rule restored','We restored the missing delivery zone in the test store. Repeat the same order to check the total and the confirmation.','Standard delivery available. Retest needed.'],
   ['Order confirmed','The sample order appears in the store and the test inbox has the receipt. We can now record the result and review the release.','Test receipt received.']
  ],failure:1
 },
 form:{
  mock:['Contact us','Send to','Sales team','Test enquiry','Entry saved','Inbox receives email'],
  run:[
   ['Does sales get the lead?','A visitor can see the form. Submit a sample enquiry and check the saved entry and the notification.','Contact form loaded.'],
   ['The inbox is empty','The form showed a thank-you message and saved an entry. The notification still points to an old inbox.','Message saved. Email missing.'],
   ['Recipient updated','We corrected the address on the test form. Send the sample again to confirm it reaches the sales inbox.','Sales inbox selected. Retest needed.'],
   ['Enquiry delivered','We matched the new form entry with the message in the sales inbox. The team has the details it needs to reply.','Test email received.']
  ],failure:2
 },
 book:{
  mock:['Book a time','Calendar','Consultations','Test booking','Slot reserved','Calendar matches'],
  run:[
   ['Is the slot reserved?','Try a sample booking and check whether the calendar shows the same appointment time as the booking page.','Available times loaded.'],
   ['Two different times','The booking screen showed 10 am, but the calendar recorded 11 am. The calendar connection used a different time zone.','Calendar shows 11 am, not 10 am.'],
   ['Time zones matched','We aligned the time zone settings in the test calendar. Repeat the booking to compare both records.','Time zone updated. Retest needed.'],
   ['Same time on both sides','The sample booking and calendar both show Friday at 10 am. The slot is reserved and no longer available to another visitor.','Test appointment confirmed for 10 am.']
  ],failure:2
 }
};
let scene='store',step=0;
const testPanel=$('.maRun'),run=$('#runTest');
function drawCheck(){
 const t=tests[scene];
 ['mockHeading','mockField','mockValue','mockStep','checkAction','checkFinish'].forEach((id,i)=>put(id,t.mock[i]));
 all('[data-mock]').forEach(el=>el.hidden=el.dataset.mock!==scene);
 ['testTitle','testDesc','mockResult'].forEach((id,i)=>put(id,t.run[step][i]));
 put('runState',['Ready','Issue found','In testing','Passed'][step]);
 $('.maLab').dataset.state=testPanel.dataset.state=String(step);
 all('.maTicks li').forEach((li,i)=>{
  const state=i===0||step===3||step===1&&i<t.failure?'Passed':step===1&&i===t.failure?'Failed':'Pending';
  li.dataset.check=state;li.setAttribute('aria-label',li.textContent+' — '+state);
 });
 run.querySelector('span').textContent=['Run sample test','Try the fix','Run test again','Restart test'][step];
 if(step)put('mockStep',run.querySelector('span').textContent);
 animateItem($('.maOutcome'));animateItem($('#testTitle'));
}
function resetCheck(){step=0;drawCheck()}
connect('scene',key=>{scene=key;resetCheck()});
$('.maPreviewAction').onclick=run.onclick=()=>{step=(step+1)%4;drawCheck()};
$('#resetCheck').onclick=resetCheck;
drawCheck();

let platform='wp';
function system(key){
 platform=key;
 const current=$('[data-system="'+key+'"]');
 all('[data-system]').forEach(el=>el.hidden=el!==current);
 $('#chooseSystem').firstChild.textContent='Plan '+(key==='custom'?'custom site':$('[data-platform="'+key+'"]').textContent.trim())+' care ';
 animateItem(current);
}
connect('platform',system);
system(platform);
const reports=all('#reportBody article');
connect('day',key=>{
 reports.forEach((el,i)=>el.hidden=i!==Number(key));
 animateItem(reports[Number(key)]);
});
function saveText(name,text){
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
 a.download='WebDone-Co-'+name+'.txt';document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(a.href),15000);
}
$('#saveReport').onclick=()=>saveText('Sample-Care-Report',['WebDone Co. · Sample care report','Illustrative example only. No client site was checked.',...reports.map(el=>['small','h3','p'].map(s=>el.querySelector(s).textContent).join('\n')),'https://webdoneco.com/website-maintenance'].join('\n\n'));

const brief=$('.includeBrief'),note=$('#agencyMessage'),chat=$('#openWhatsApp'),baseChat=chat.href,attach=$('#applyBrief');
const site=$('#platform'),job=$('#journey'),level=$('#level'),choice=$('#package'),idea=$('#desired'),addr=$('#pageUrl');
const choices=all('#wizard .aspects input');
const levels=['essential','business','pro'];
const packages=Object.fromEntries(levels.map(key=>[key,{name:$('#'+key+' h3').textContent,price:$('#'+key+' .maPrice strong').textContent}]));
let draft='';
function publicPage(){
 const raw=addr.value.trim();if(!raw)return '';
 try{
 const u=new URL(/^[a-z][a-z\d+.-]*:/i.test(raw)?raw:'https://'+raw);
 if(!/^https?:$/.test(u.protocol)||!u.hostname.includes('.')||u.hostname.startsWith('.')||u.hostname.endsWith('.')||u.username||u.password||/\s/.test(raw)||u.href.length>450)return null;
 return u.origin+u.pathname;
 }catch{return null}
}





function recalc(){
 const url=publicPage(),features=choices.filter(el=>el.checked);
 const has=k=>features.some(el=>el.value===k);
 const regular=level.value==='managed'||has('content');
 const business=job.value!=='browse'||level.value==='priority'||has('sales');
 const suggested=regular?'pro':business?'business':'essential';
 const preferred=choice.value==='auto'?suggested:choice.value;
 const offer=packages[preferred],price=offer.price+' USD / month';
 const noteText=preferred!==suggested?'Also compare '+packages[suggested].name+' for your priorities. ':''; 
 const why=regular?'You’ve asked for ongoing content or release work.':business?'You’ve selected a customer action or priority support.':'You’ve selected routine site care.';
 const display=[selected(site)+' · '+selected(job),'Support — '+selected(level),
 features.length?'Priorities — '+features.map(el=>el.parentElement.textContent.trim()).join(', '):'',
 idea.value.trim()?'Check — '+idea.value.trim():'',url?'Website — '+url:'',noteText+why].filter(Boolean);
 const checks=[
  site.value==='shop'?'Which theme changes and app data can we recover?':site.value==='custom'?'How are changes tested and released?':'Which backups can we restore and how frequently?',
  {store:'Which shipping and payment options should we test?',form:'Where should a test enquiry arrive?',book:'Which calendars and time zones must agree?',account:'Which account roles do we need to test?',browse:'Which pages matter most for visitors?'}[job.value],
  has('agency')?'Who approves the report before it reaches your client?':regular?'Which edits need approval before release?':'Who should we contact when a check fails?'];
 addr.setAttribute('aria-invalid',String(url===null));
 put('urlAlert',url===null?'Use a public website such as example.com or leave this blank.':url&&/[?#]/.test(addr.value)?'Only the public page address is included.':'');
 put('planTitle',offer.name);put('carePrice',price);put('planSummary',display.join('\n'));
 $('#prepItems').replaceChildren(...checks.map(text=>{const li=document.createElement('li');li.textContent=text;return li}));
 draft=['Website care · '+(choice.value==='auto'?'Suggested plan':'Preferred plan')+' — '+offer.name,price,...display,'','To confirm',...checks.map(t=>'• '+t)].join('\n');
 $('#manualCopy').hidden=true;put('copyStatus','');
 if(!brief.hidden)include(url!==null);
 document.dispatchEvent(new Event('wd:plan'));
}
for(const el of all('#wizard input,#wizard select'))el.addEventListener(el.type==='text'?'input':'change',recalc);
for(const a of all('[data-pack]'))a.onclick=()=>{choice.value=a.dataset.pack;recalc()};
$('#chooseSystem').onclick=()=>{
 site.value=platform;
 if(job.value==='browse'&&['woo','shop'].includes(platform))job.value='store';
 recalc();
};
$('#keepTest').onclick=()=>{job.value=scene;recalc()};
for(const el of [attach,$('#copyPlan'),$('#savePlan')])el.addEventListener('click',e=>{
 if(publicPage()!==null)return;
 e.preventDefault();e.stopImmediatePropagation();addr.focus();
},true);
function resetBrief(){
 job.selectedIndex=site.selectedIndex=level.selectedIndex=choice.selectedIndex=0;
 idea.value=addr.value='';choices.forEach(el=>el.checked=false);include(false);recalc();
}
$('#savePlan').onclick=()=>saveText('Website-Care-Brief',['WebDone Co.',draft,'https://webdoneco.com/website-maintenance','hello@webdoneco.com'].join('\n\n'));

$('#resetPlan').onclick=resetBrief;
$('#removeBrief').onclick=()=>{include(false);note.focus({preventScroll:true})};
attach.onclick=()=>include(true);
$('#copyPlan').onclick=async()=>{
 const status=$('#copyStatus'),text=draft;
 try{
  await navigator.clipboard.writeText(text);
  if(draft===text)status.textContent='Brief copied.';
 }catch{
  const area=$('#manualCopy');area.hidden=false;area.value=draft;area.select();
  status.textContent='Select and copy the brief below.';
 }
};
recalc();


// FAQs remain native disclosure elements without scripts.
const topics=all('.faqTopics button'),lookup=$('#faqSearch'),clearLookup=$('#clearSearch'),results=$('#searchStatus');
const qs=all('.questionsList details');
function filterQuestions(topic){
 const term=lookup.value.trim().toLowerCase();
 press(topics,topic);
 let count=0;
 qs.forEach(answer=>{
   answer.hidden=(topic.dataset.topic!=='all'&&topic.dataset.topic!==answer.dataset.category)||!answer.textContent.toLowerCase().includes(term);
   if(!answer.hidden)count++;
   answer.open=!answer.hidden&&count===1;
 });
 clearLookup.hidden=!term;
 results.textContent=!term?'':!count?'No matching questions. Try “backup”, “Shopify” or “cost”.':count+(count===1?' answer':' answers')+' found';
}
lookup.oninput=()=>filterQuestions(topics[0]);
clearLookup.onclick=()=>{lookup.value='';filterQuestions(topics[0]);lookup.focus()};
topics.forEach(button=>button.onclick=()=>{lookup.value='';filterQuestions(button)});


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
 data.subject='Website maintenance | '+channels;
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
 report('pending','Sending your project enquiry…');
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
