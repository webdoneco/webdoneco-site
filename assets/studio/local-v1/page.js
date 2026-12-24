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
 note.placeholder=on?'Public profile link or questions (optional)':'For example, we repair bikes in Bristol and want more workshop bookings.';
 $('#howChat').hidden=!on;
 chat.href=on?baseChat+'?text='+encodeURIComponent('Hello WebDone Co., I’d like to discuss this project.\n\n'+draft):baseChat;
 chat.querySelector('span').textContent=on?'Review brief in WhatsApp':'Chat on WhatsApp';
 attach.firstChild.textContent=on?'Review my enquiry ':'Add brief to enquiry ';
 document.dispatchEvent(new Event('wd:plan'));
}




// The example uses a fixed, fictional town. No location access or map requests.
const positions=[
 [12,8,6,9,13,8,3,2,3,7,6,2,1,2,6,9,3,2,3,5,14,9,5,4,8],
 [15,12,8,7,11,12,8,6,4,9,9,5,2,3,7,11,6,3,2,4,16,10,7,6,9],
 [10,7,9,11,16,6,3,4,10,12,4,2,3,7,11,3,1,4,6,9,5,2,5,8,13]
];
const towns=['West Park','Market Square','Riverside'];
const streets=['Hill Road','Station Lane','High Street','The Green','Mill Street'];
const guidance=[
 ['Check whether the listed hours, category and storefront match the shop. Test the directions link from this part of town.','Look at nearby results and confirm that customers can find the bakery’s opening hours and entrance. Distance may be a factor.','Check how far customers will realistically travel. A second profile for an area without a real shop could mislead them.'],
 ['Make lead times, sizes and collection options easy to find on the cake page. Test the order link on a phone.','Check which cake options the page names, whether it shows original examples and how quickly customers can request a quote.','Find out if customers can collect from this area. Only promote cake delivery here if the bakery offers it.'],
 ['Test whether a customer can see the delivery charge and choose a slot before placing an order.','Confirm the coverage, cut-off times and fees on the site. Check whether the delivery page is reachable from the menu.','Check that the bakery actually delivers this far before spending time on visibility. Explain any boundaries on the delivery page.']
];
let term=0,point=12;
const regionFor=i=>towns[i%5<2?0:i%5===2?1:2];
const rowName=i=>streets[Math.floor(i/5)]+[' west end',' west','',' east',' east end'][i%5];
const mapPoints=positions[0].map((_,i)=>{
 const el=document.createElement('button');
 el.type='button';
 el.addEventListener('click',()=>{point=i;renderMap()});
 $('.dotGrid').append(el);
 return el
});
function renderMap(){
 const set=positions[term],rank=set[point];
 mapPoints.forEach((el,i)=>{
  const n=set[i];
  el.textContent=n;
  el.dataset.tier=n<=3?'strong':n<=10?'near':'far';
  el.setAttribute('aria-label',regionFor(i)+', '+rowName(i)+', sample position '+n);
  el.setAttribute('aria-pressed',String(point===i))
 });
 $('#areaTitle').textContent=regionFor(point);
 $('#pointTitle').textContent=rowName(point);
 $('#position').textContent='#'+rank;
 $('#localCount').textContent=set.filter(n=>n<=3).length+'/25';
 $('#mapComment').textContent=guidance[term][rank<=3?0:rank<=10?1:2];
 $('#mapSegments').replaceChildren(...[...set].sort((a,b)=>a-b).map(n=>{
   const bar=document.createElement('i');bar.dataset.tier=n<=3?'strong':n<=10?'near':'far';return bar;
 }));
 animateItem($('.mapRead'))
}
connect('term',k=>{term=Number(k);renderMap();animateItem($('.dotGrid'))});
renderMap();
connect('kind',val=>{
 all('.kindShell').forEach((el,i)=>el.hidden=i!==Number(val));
 animateItem($('#kind'+val))
});
all('.profileWindow').forEach(panel=>{
 const buttons=[...panel.querySelectorAll('[data-show]')];
 buttons.forEach(b=>b.onclick=()=>{
  press(buttons,b);
  const before=b.dataset.show==='old';
  panel.querySelector('.past').hidden=!before;
  panel.querySelector('.fixed').hidden=before;
  panel.classList.toggle('old',before);
  animateItem(panel.querySelector('.compareArea'))
 })
});
const topicsByArea=[
 ['Order by 4 pm the day before','Choose a collection slot between 7 and 10 am, Tuesday to Saturday. We hold your order at the side counter.','The ordering deadline answers a question that could stop someone reserving a loaf.'],
 ['Enter from the market square','Use the blue door opposite the fountain for step-free access. The nearest short-stay parking is behind the market hall.','A landmark and clear access information help first-time visitors find the right entrance.'],
 ['Delivery on Friday mornings','Our van serves Riverside and West Park on Fridays. Orders close on Thursday at noon. Delivery costs £3 per order.','A delivery boundary and a clear fee help customers decide whether to order or collect.']
];
connect('area',n=>{
 const [h,p,r]=topicsByArea[+n];
 $('.studyCopy span').textContent=h;$('.studyCopy p').textContent=p;
 $('#reason').textContent=r;
 $('.studyCopy .icon use').setAttribute('href','#wd5-'+['clock','pin','truck'][n]);
 animateItem($('.studyCopy'))
});
// Reporting example. Do not infer visits or revenue from directions activity.
const paths=[
 [[['Call button taps',64],['Answered calls',48],['Qualified calls',29],['Booked jobs',17]],'Who picks up at lunch?','Check missed calls by hour and make sure the published opening hours match the times someone can answer. Match calls to jobs before attributing a booking.'],
 [[['Website clicks',120],['Enquiry forms',24],['Qualified enquiries',16],['Bookings',9]],'Which page earns the booking?','Compare the landing page for each branch with the enquiries in the booking system. Check for duplicate requests and test the form on mobile.'],
 [[['Direction requests',82],['Confirmed visits',null],['In-store sales',null]],'Did anyone arrive?','A request for directions cannot confirm a visit. Compare in-store records or agreed customer feedback before reporting visits or sales.']
];
function renderPath(n){
 const [rows,h,p]=paths[+n];
 $('.flows').replaceChildren(...rows.map(([label,count])=>{
  const line=document.createElement('div'),key=document.createElement('span'),val=document.createElement('b'),rail=document.createElement('div'),bar=document.createElement('i');
  key.textContent=label;
  val.textContent=count===null?'Unknown':String(count);
  line.className=count===null?'flowLine missing':'flowLine';
  rail.append(bar);line.append(key,val,rail);
  if(count!==null)bar.style.width=100*count/rows[0][1]+'%';
  return line;
 }));
 $('#reportH').textContent=h;
 $('#reportP').textContent=p;animateItem($('.reportNote'))
}
connect('path',renderPath);renderPath(0);
const reviewLink=$('#reviewLink');
function review(){
 const brand=$('#bizName').value.trim()||'us',channel=$('#channel').value;
 const raw=reviewLink.value.trim();
 let valid=!raw;
 if(raw){
  try{
   const url=new URL(raw);
   valid=/^https:\/\//i.test(raw)&&!/[\s\\]/.test(raw)&&!url.username&&!url.password&&url.hostname.includes('.');
  }catch{valid=false}
 }
 reviewLink.setAttribute('aria-invalid',String(!valid));
 $('#linkNotice').textContent=valid?'':'Paste the full public link starting with https:// or leave this field blank.';
 const link=raw&&valid?raw:'[Review link]';
 const versions={
  sms:'Thanks for choosing '+brand+'. How was your experience? You can leave an honest Google review here: '+link,
  msg:'Thanks for choosing '+brand+'. Would you share your experience in a Google review? Your feedback helps us improve.\n\n'+link,
  email:'Subject: How was your experience with '+brand+'?\n\nHello,\n\nThank you for choosing '+brand+'. If you have a moment, we’d love to hear what went well and what we could improve. Share your experience in a Google review here:\n\n'+link+'\n\nThank you for your time.'
 };
 $('#reviewText').textContent=versions[channel];
 $('#noteStatus').textContent='';$('#noteFallback').hidden=true
}
$('#bizName').oninput=review;
reviewLink.oninput=review;
$('#channel').onchange=review;
$('#resetNote').onclick=()=>{$('#channel').selectedIndex=0;$('#bizName').value=reviewLink.value=$('#noteFallback').value='';review()};
$('#copyNote').onclick=async()=>{
 if(reviewLink.getAttribute('aria-invalid')==='true'){reviewLink.focus();return}
 const text=$('#reviewText').textContent;
 try{
  await navigator.clipboard.writeText(text);
  if(text===$('#reviewText').textContent)$('#noteStatus').textContent=reviewLink.value.trim()?'Copied with your review link.':'Copied. Replace [Review link] before sending.'
 }catch{
  const area=$('#noteFallback');area.value=text;area.hidden=false;area.select();
  $('#noteStatus').textContent='Select and copy the text below.'
 }
};
review();

// The planner keeps all edits local until the visitor chooses a contact method.
const brief=$('.includeBrief'),note=$('#agencyMessage'),chat=$('#openWhatsApp'),baseChat=chat.href,attach=$('#applyBrief');
const model=$('#bizType'),scope=$('#workType'),addr=$('#pageUrl'),area=$('#area'),job=$('#job'),tasks=all('.aspects input');
const setup={
 store:'Confirm the public entrance, opening hours and the best way to book or visit.',
 travel:'Check service boundaries and whether the business address should be hidden.',
 both:'Match customer-facing hours with the coverage and availability for visits.',
 multi:'Confirm the branch list and check which page, hours and phone serve each one.',
 agency:'Agree on brand, access, reporting and who handles communication with the client.',
 unsure:'Confirm whether customers visit, receive a service in person or only buy online.'
};
const priorities={
 profile:'Check eligibility, ownership, category and service details on the listing.',
 queries:'Compare important local searches with the pages that answer them.',
 pages:'Review one priority page and its call, directions or booking link.',
 listings:'Find outdated contact details and duplicate business listings.',
 reviews:'Prepare a neutral request and agree on a response process.',
 tech:'Check indexing, internal links and local structured data.'
};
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
 const town=area.value.trim(),service=job.value.trim(),site=publicPage();
 const list=tasks.filter(el=>el.checked);
 const headline=model.selectedOptions[0].textContent+(town?' · '+town:'');
 const items=[scope.selectedOptions[0].textContent,service?'Service — '+service:'',site?'Website — '+site:'',list.length?'Focus — '+list.map(t=>t.parentElement.textContent.trim()).join(', '):'Focus — Recommend a starting point'].filter(Boolean);
 const steps=[setup[model.value],...list.map(t=>priorities[t.value])];
 if(!list.length)steps.push('Choose one target service and review how a nearby customer can contact the team.');
 if(scope.value==='monthly')steps.push('Agree a monthly reporting schedule and a baseline by location.');
 addr.setAttribute('aria-invalid',String(site===null));
 $('#urlAlert').textContent=site===null?'Use a public website such as example.com or leave this blank.':site&&/[?#]/.test(addr.value)?'Only the public page address is included.':'';
 $('#planTitle').textContent=headline;
 $('#planSummary').textContent=items.join('\n');
 $('#prepItems').replaceChildren(...steps.map(t=>{const li=document.createElement('li');li.textContent=t;return li}));
 draft=['Local SEO · '+headline,...items,'','Suggested first steps',...steps.map(t=>'• '+t)].join('\n');
 $('#manualCopy').hidden=true;$('#copyStatus').textContent='';
 if(!brief.hidden)include(site!==null);
 document.dispatchEvent(new Event('wd:plan'))
}
for(const el of all('#wizard input,#wizard select'))el.addEventListener(el.type==='text'?'input':'change',recalc);
for(const a of all('[data-plan],[data-type],[data-work]'))a.onclick=()=>{
 if(a.dataset.type)model.value=a.dataset.type;
 if(a.dataset.work)scope.value=a.dataset.work;
 if(a.dataset.plan)tasks.find(t=>t.value===a.dataset.plan).checked=true;
 recalc()
};
for(const el of [attach,$('#copyPlan'),$('#savePlan')])el.addEventListener('click',e=>{
 if(publicPage()!==null)return;
 e.preventDefault();e.stopImmediatePropagation();addr.focus()
},true);
function resetBrief(){
 model.selectedIndex=scope.selectedIndex=0;area.value=job.value=addr.value='';
 tasks.forEach(el=>el.checked=false);include(false);recalc()
}
$('#savePlan').onclick=()=>{
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([['WebDone Co.',draft,'https://webdoneco.com/local-seo','hello@webdoneco.com'].join('\n\n')],{type:'text/plain;charset=utf-8'}));
 a.download='WebDone-Co-Local-SEO-Brief.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),15000)
};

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
 results.textContent=!term?'':!count?'No matching questions. Try “profile”, “reviews” or “cost”.':count+(count===1?' answer':' answers')+' found';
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
 data.subject='Local SEO services | '+channels;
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
