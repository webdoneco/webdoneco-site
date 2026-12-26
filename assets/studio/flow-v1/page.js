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
 note.placeholder=on?'Timing or other questions (optional)':'For example, we manually copy website enquiries into our CRM and assign a salesperson.';
 $('#howChat').hidden=!on;
 chat.href=on?baseChat+'?text='+encodeURIComponent('Hello WebDone Co., I’d like to discuss this project.\n\n'+draft):baseChat;
 chat.querySelector('span').textContent=on?'Review brief in WhatsApp':'Chat on WhatsApp';
 attach.firstChild.textContent=on?'Review my enquiry ':'Add brief to enquiry ';
 document.dispatchEvent(new Event('wd:plan'));
}




// Local simulations. All records and messages here are examples.
const put=(id,t)=>{$('#'+id).textContent=t};
const write=(ids,values)=>ids.split(' ').forEach((id,i)=>put(id,values[i]));
const runs={
 lead:{
  data:['Website enquiry','Website form','“We’re opening a second studio in Leeds. Can you add a location page and a booking form?”','ENQ-014','Sales team'],
  labels:['Form','AI summary','CRM check','Review','Follow-up'],
  stages:[
   ['A new brief comes in.','The form includes a contact address, a project description and the customer’s existing website.'],
   ['A salesperson gets the short version.','New Leeds location. The client needs a landing page with booking. Opening date and calendar provider are missing.'],
   ['There’s already a contact.','The email matches an existing client. Add a new project note to their record and keep the same account owner.'],
   ['Would you approve this reply?','“Thanks for the brief. When does the studio open, and which booking system should we connect?”'],
   ['A follow-up is ready.','The approved reply goes into the sample outbox. A reminder is assigned to the account owner.'],
   ['The reply stays on hold.','The account owner gets a task to review the project history and revise the draft. The outbox stays empty.']
  ],brief:['lead','Website form','CRM and sales inbox','Summarise enquiries, check for a matching client and prepare a reply.','outgoing']
 },
 order:{
  data:['Order update','Shopify order','“Please change the delivery address on my order. I’ve just moved.”','ORD-182','Fulfilment'],
  labels:['Order','Classify','Order check','Review','Outcome'],
  stages:[
   ['An address change arrives.','A customer asks to change the destination after placing an order. The system links the request to the order number.'],
   ['The request needs verification.','AI tags the message as an address change. The workflow keeps the original address and checks the fulfilment status.'],
   ['The parcel is ready to pack.','The label hasn’t been printed. The fulfilment team can still review a change after verifying the customer’s identity.'],
   ['Request verification first?','“Please open this order in your account and confirm the new address through the secure change form.”'],
   ['Verification comes first.','The request for verification enters the sample outbox. The delivery address stays unchanged until staff approve it.'],
   ['A specialist takes over.','An urgent task goes to fulfilment for manual verification. The workflow makes no change to the order.']
  ],brief:['order','Shopify order','Fulfilment queue','Route delivery changes for verification before updating the order.','changes']
 },
 support:{
  data:['Support request','Support inbox','“I reset my password twice and still can’t open the dashboard. Can you help?”','TKT-086','Customer care'],
  labels:['Inbox','Triage','Ticket check','Review','Outcome'],
  stages:[
   ['A customer reports a problem.','The email arrives with a reference to an existing support request. The full thread stays with that ticket.'],
   ['The first fix already failed.','The customer tried two resets. The assistant marks the request for account support instead of repeating the same instructions.'],
   ['One ticket, one owner.','The matching ticket is open. The new message and summary go to the specialist already handling it.'],
   ['Is the next question useful?','“I can see the resets didn’t help. What error text appears when you sign in? Please leave out passwords and codes.”'],
   ['The specialist gets context.','The approved question enters the sample outbox. The specialist can see both failed attempts and the latest reply.'],
   ['The specialist will reply.','The ticket goes to the account team for direct review. The draft stays private.']
  ],brief:['support','Support inbox','Ticketing system','Group repeat requests, check earlier fixes and prepare a reply for review.','outgoing']
 }
};
const rail=all('[data-stop]'),run=$('#wfRun'),next=$('#wfNext'),approve=$('#wfApprove'),hold=$('#wfHold');
let scenario='lead',index=0,tick=0,decision='';
function drawRun(){
 const example=runs[scenario],review=index===3,done=index===4;
 rail.forEach((el,i)=>{
  el.querySelector('b').textContent=example.labels[i];
  el.classList.toggle('done',i<index);
  el.disabled=i===4&&!decision;
 });
 press(rail,rail[index]);
 put('runPosition','Step '+(index+1)+' of 5');
 put('runState',done?(decision==='hold'?'Routed to team':'Draft approved'):review?'Your decision':tick?'Running demo':index?'In progress':'Ready to run');
 write('runHead runCopy',example.stages[done&&decision==='hold'?5:index]);
 run.hidden=review;next.hidden=done||review;approve.hidden=hold.hidden=!review;
 run.querySelector('span').textContent=done?'Run again':tick?'Pause':index?'Resume demo':'Run demo';
 run.classList.toggle('playing',!!tick);
 animateItem($('#wfCurrent'));
}
function stopRun(){clearTimeout(tick);tick=0}
function moveTo(n,auto=false){
 const focused=run.contains(document.activeElement)||next.contains(document.activeElement);
 stopRun();index=n;
 if(index<4)decision='';
 if(auto&&index<3)tick=setTimeout(()=>moveTo(index+1,true),3000);
 drawRun();
 if(index===3&&focused)approve.focus({preventScroll:true});
}
function pickRun(key){
 scenario=key;
 write('runTitle requestLabel requestText ticket owner',runs[key].data);
 moveTo(0);
}
connect('case',pickRun);
connect('stop',n=>moveTo(Number(n)));
run.onclick=()=>tick?moveTo(index):moveTo(still?3:index===4?0:index+1,true);
next.onclick=()=>moveTo(index+1);
$('#wfReset').onclick=()=>pickRun(scenario);
for(const el of [approve,hold])el.onclick=()=>{
 decision=el===approve?'approve':'hold';moveTo(4);run.focus({preventScroll:true});
};
function freeze(){if(tick)moveTo(index)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)freeze()});
document.addEventListener('wd:motion',()=>{if(still)freeze()});
if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{if(!e.isIntersecting)freeze()}).observe($('.wfBoard'));
pickRun('lead');
$('#useRun').onclick=()=>fillPlan(...runs[scenario].brief);
all('[data-use]').forEach(a=>a.onclick=()=>fillPlan(...runs[a.dataset.use].brief));

// Inbound assistants and the staff handoff.
const agents={
 whatsapp:{
  title:'WhatsApp assistant',type:'Sample inbound chat',
  normal:['Can I book a call to discuss a store redesign?','Yes. Is this for Shopify or WooCommerce?','Shopify. We’d like to keep our current catalogue.','I’ll include that in your callback request. The team will confirm a time.','Sales team','A useful callback request.','The salesperson sees the platform, the requested change and the need to keep existing products.','Shopify redesign','Confirm a time','Sales owner'],
  exception:['Can you guarantee delivery by Friday?','What needs to be ready for Friday?','A new checkout for two stores.','A developer needs to check both stores before confirming a date. I’ll pass this on.','Delivery team','Check scope before promising a date.','The request includes two stores and a fixed deadline. A developer checks payment methods, access and testing time.','Checkout deadline','Review both stores','Project lead']
 },
 call:{
  title:'Voice assistant',type:'Illustrative call transcript',
  normal:['Hi, I’m calling about website maintenance.','I’m the virtual assistant. What platform are you using?','WordPress, and we have a shop too.','I’ll ask our care team to call back about WordPress and store maintenance.','Website care','The caller gets to the right team.','A concise note helps the care team ask about backups, payment checks and current maintenance arrangements.','Store care','Arrange callback','Care lead'],
  exception:['We’re locked out of the admin panel.','I’m the virtual assistant. Please keep passwords private. Can customers still reach the shop?','No. The shop is down too.','I’ll flag both issues for urgent review. A person will verify your account.','Support lead','An outage needs a person.','The incident goes to the support lead with the symptoms. Account access stays with authorised staff.','Store offline','Verify account','Support lead']
 },
 telegram:{
  title:'Telegram bot',type:'Sample internal chat',
  normal:['Which enquiries need attention today?','Do you want all open enquiries or only those without an owner?','Only unassigned leads.','Two sample leads need an owner. Open the sales queue to assign them.','Sales operations','A short, actionable update.','The bot checks team permissions and returns a filtered count with a link to the private CRM. Customer details stay in the CRM.','Unassigned leads','Assign owners','Sales manager'],
  exception:['Export all customer contacts to this chat.','I can route a request to the data owner. What do you need the export for?','I need to clean up duplicate records.','I’ll ask the data owner to review a duplicate check inside the CRM.','Data owner','Keep sensitive data in place.','The request becomes an internal review task. The team can investigate duplicates without posting customer details into a group.','Duplicate check','Review permissions','Data owner']
 }
};
let channel='whatsapp',situation='normal';
function showChat(){
 const a=agents[channel];
 write('agentTitle agentType msg1 msg2 msg3 msg4 agentLabel agentHead agentInfo agentRecord agentAction agentReview',[a.title,a.type,...a[situation]]);
 $('#planAgent span').textContent='Plan a '+a.title;
 animateItem($('#agentThread'));animateItem($('.wfHandoff'));
}
connect('agent',key=>{channel=key;showChat()});
connect('taskmode',key=>{situation=key;showChat()});
$('#planAgent').onclick=()=>{
 const a=agents[channel],values=a[situation];
 fillPlan('agent',a.title,values[4],values[6],channel==='telegram'?'internal':'outgoing');
};

// The proposed workflow changes with all three selections.
const source=$('#wfIn'),store=$('#wfStore'),notify=$('#wfNotify');
const selected=el=>el.selectedOptions[0].textContent;
const triggers={
 form:['lead','Read the name, email and request from the form.','Validate required fields and check for an existing contact.'],
 whatsapp:['agent','Capture the inbound request and conversation reference.','Check permissions and match the conversation to a contact.'],
 email:['support','Read the sender, subject and conversation reference.','Group replies with the right thread and flag urgent issues.'],
 shop:['order','Read the order reference and fulfilment status.','Check the event ID and skip orders already processed.'],
 woo:['order','Receive the order number and payment status.','Check for duplicate updates and flag orders needing attention.'],
 call:['agent','Capture the caller’s request and preferred callback time.','Check callback details and route the request by topic.']
};
function showStack(){
 const [type,input,step]=triggers[source.value];
 const record=type==='order'?'order':type==='support'?'case':'contact';
 const target=store.value==='Google Sheets'?'Find the matching '+record+' row or add one with a unique reference.':'Update the matching '+record+' record or prepare a new one.';
 write('wfSource wfSourceInfo wfActionInfo wfTarget wfTargetInfo wfNotice wfNoticeInfo',[selected(source),input,step,store.value,target,notify.value,'Notify the owner by '+notify.value+' with a reference and a link to the record.']);
 animateItem($('#routeSteps'));
}
for(const el of [source,store,notify])el.onchange=showStack;
$('#useStack').onclick=()=>fillPlan(triggers[source.value][0],selected(source),store.value+' + '+notify.value,triggers[source.value][2]+' Alert the owner via '+notify.value+'.','internal');
showStack();

// Estimate time, never promise a saving. Only transfer a snapshot on request.
const numbers=[$('#runsWeek'),$('#nowMin'),$('#thenMin')],offer=$('#offerTime');
const fmt=n=>n.toLocaleString('en-US',{maximumFractionDigits:2});
const duration=n=>fmt(n)+(n===1?' hour':' hours');
let period='week',estimate='',snapshot='';
function estimateTime(){
 const [count,now,after]=numbers.map(el=>el.valueAsNumber);
 const errors=['Use a whole number from 1 to 100,000.','Use 0.5 to 1,440 minutes in half-minute steps.','Use 0 to 1,440 minutes in half-minute steps.'];
 let error='';
 numbers.forEach((el,i)=>{
  const invalid=!el.value||!el.validity.valid;
  if(invalid&&!error)error=errors[i];
  el.setAttribute('aria-invalid',String(invalid));
 });
 if(!error&&after>now){
  error='This takes longer than today. Reduce review time or try a different task.';
  numbers[2].setAttribute('aria-invalid','true');
 }
 put('wfIssue',error);offer.hidden=$('#resultBlock').hidden=!!error;
 $('#wfInvalid').hidden=!error;
 if(error){estimate='';return}
 const multiplier=count/60*(period==='week'?1:52/12);
 const saving=(now-after)*multiplier;
 put('wfHours',fmt(saving));put('wfUnit',(Math.abs(saving-1)<1e-8?'hour':'hours')+' a '+period);
 put('mathBefore',duration(now*multiplier));put('mathAfter',duration(after*multiplier));
 $('#barAfter').style.width=after/now*100+'%';
 put('mathNote',saving?'Illustrative estimate. Actual savings depend on how often people need to step in.':'The time per task is unchanged. Check whether fewer errors would still justify the work.');
 estimate=fmt(count)+' tasks a week, '+fmt(now)+' min each now, '+fmt(after)+' min with review. Estimated saving of '+duration(saving)+' per '+period+'.';
}
numbers.forEach(el=>el.oninput=estimateTime);
connect('period',key=>{period=key;estimateTime()});
$('#mathReset').onclick=()=>{numbers.forEach(el=>el.value=el.defaultValue);period='week';setPressed('period',period);estimateTime()};
estimateTime();
offer.onclick=()=>{snapshot=estimate;recalc()};
$('#removeTime').onclick=()=>{snapshot='';recalc();$('#bizType').focus()};

const faults={
 duplicate:['One lead, two form submissions.','The second request has the same submission ID. Creating a new deal could trigger a second follow-up.','Look up the saved event and its CRM record before doing any more work.','Duplicate skipped','Keep the original deal and log the repeated event. The customer gets one follow-up.'],
 offline:['The CRM isn’t responding.','The connection timed out while creating a contact. The workflow has no confirmation that the record was saved.','Check for a record with the same reference before retrying. Limit retries and alert the owner if the service stays down.','Record found','The original contact appears when the CRM recovers. Resume at the alert step without creating a second contact.'],
 gap:['The form has no reply address.','A sales request contains a project description but no usable email address or number.','Keep the request in the exceptions queue. Don’t guess a contact address or send the request to another client.','Assigned to sales','A salesperson checks the original form record and flags the field for repair. The missing address still blocks any reply.'],
 risk:['A refund needs authorisation.','A customer requests a refund after a parcel goes missing. The support assistant can summarise the issue but can’t issue credit.','Check the order status and attach the customer’s request to a private review task.','Escalated','The support manager receives the order reference and decides what to do. No refund has been issued.']
};
let fault='duplicate';
const resolve=$('#resolveDemo'),answer=$('#problemAnswer');
function recovery(show){
 const f=faults[fault];
 write('problemTitle problemBody problemGuard',f);
 put('incidentTag',show?f[3]:'Held for review');put('problemResult',show?f[4]:'');
 answer.hidden=!show;resolve.setAttribute('aria-expanded',String(show));
 resolve.querySelector('span').textContent=show?'Restart example':'Show the recovery';
 animateItem(show?answer:$('#wfLog'));
}
connect('fault',key=>{fault=key;recovery(false)});
resolve.onclick=()=>recovery(answer.hidden);

// Planner, local export and optional transfer to the enquiry form.
const brief=$('.includeBrief'),note=$('#agencyMessage'),chat=$('#openWhatsApp'),baseChat=chat.href,attach=$('#applyBrief');
const model=$('#bizType'),scope=$('#workType'),start=$('#startApp'),end=$('#endApp'),task=$('#desired'),addr=$('#pageUrl');
const prep={
 lead:'Map the required fields and check how the CRM handles duplicate contacts.',
 order:'Trace one order from receipt to fulfilment and list any changes that need approval.',
 support:'Identify repeat questions and define the handoff for sensitive requests.',
 agent:'Select approved information and test a question the agent cannot answer.',
 reports:'Agree on reporting fields, the delivery schedule and who can see the data.',
 agency:'Agree on client access, review milestones and white-label handover.',
 other:'Walk through one real task using anonymised example data.'
};
const nextWork={repair:'Reproduce the failure with a test record and verify the fix.',pilot:'Run a pilot with sample records before enabling live actions.',monthly:'Review alerts, ownership and the monitoring schedule.',unsure:'Compare a small pilot with fixing or extending the current setup.'};
const reviewRules={outgoing:'Route outgoing replies to a person for approval.',changes:'Require sign-off before changing a record.',internal:'Keep customer-facing actions switched off.',unsure:'List decisions that need review and choose an owner.'};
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
 const site=publicPage(),review=$('#wizard input[name=review]:checked'),title=selected(model);
 const lines=['Support — '+selected(scope),start.value.trim()&&'From — '+start.value.trim(),end.value.trim()&&'To — '+end.value.trim(),task.value.trim()&&'Goal — '+task.value.trim(),site&&'Website — '+site,'Review — '+review.parentNode.textContent.trim(),snapshot].filter(Boolean);
 const items=[prep[model.value],reviewRules[review.value],nextWork[scope.value]];
 addr.setAttribute('aria-invalid',String(site===null));
 put('urlAlert',site===null?'Use a public website such as example.com or leave this blank.':site&&/[?#]/.test(addr.value)?'Only the public page address is included.':'');
 put('planTitle',title);put('planSummary',lines.join('\n'));
 put('timeDigest',snapshot);$('#timeAdded').hidden=!snapshot;
 $('#prepItems').replaceChildren(...items.map(t=>{const li=document.createElement('li');li.textContent=t;return li}));
 draft=['AI workflow automation · '+title,...lines,'','Suggested first steps',...items.map(t=>'• '+t)].join('\n');
 $('#manualCopy').hidden=true;put('copyStatus','');
 if(!brief.hidden)include(site!==null);
 document.dispatchEvent(new Event('wd:plan'));
}
function fillPlan(kind,from,to,goal,review){
 model.value=kind;start.value=from;end.value=to;task.value=goal;
 $('#wizard input[value="'+review+'"]').checked=true;recalc();
}
for(const el of all('#wizard input,#wizard select'))el.addEventListener(el.type==='text'?'input':'change',recalc);
for(const a of all('[data-work]'))a.onclick=()=>{scope.value=a.dataset.work;recalc()};
for(const el of [attach,$('#copyPlan'),$('#savePlan')])el.addEventListener('click',e=>{
 if(publicPage()!==null)return;
 e.preventDefault();e.stopImmediatePropagation();addr.focus();
},true);
function resetBrief(){
 model.selectedIndex=scope.selectedIndex=0;snapshot=start.value=end.value=task.value=addr.value='';
 $('#wizard input[name=review]').checked=true;include(false);recalc();
}
$('#savePlan').onclick=()=>{
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([['WebDone Co.',draft,'https://webdoneco.com/ai-workflow-automation','hello@webdoneco.com'].join('\n\n')],{type:'text/plain;charset=utf-8'}));
 a.download='WebDone-Co-Workflow-Brief.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),15000);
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
 results.textContent=!term?'':!count?'No matching questions. Try “CRM”, “WhatsApp” or “cost”.':count+(count===1?' answer':' answers')+' found';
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
 data.subject='AI workflow automation | '+channels;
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
