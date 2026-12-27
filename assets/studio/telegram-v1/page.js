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
 note.placeholder=on?'Timing or other questions (optional)':'For example, when a client asks for a quote, collect the service and deadline and alert our sales team.';
 $('#howChat').hidden=!on;
 chat.href=on?baseChat+'?text='+encodeURIComponent('Hello WebDone Co., I’d like to discuss this project.\n\n'+draft):baseChat;
 chat.querySelector('span').textContent=on?'Review brief in WhatsApp':'Chat on WhatsApp';
 attach.firstChild.textContent=on?'Review my enquiry ':'Add brief to enquiry ';
 document.dispatchEvent(new Event('wd:plan'));
}





// Local examples only. No Telegram client, token, network calls or customer data.
const put=(id,text)=>{$('#'+id).textContent=text};
const selected=el=>el.selectedOptions[0].textContent;
function element(tag,kind,text){
 const el=document.createElement(tag);
 if(kind)el.className=kind;
 el.textContent=text;
 return el;
}
const stories={
 lead:{
  name:'sales',entry:'I’d like a website quote.',intro:'A new website enquiry',
  why:'The bot needs a project type and a timeline before the team can scope the request.',
  question:'What are you planning?',options:['A business website','An online store','A redesign'],
  teams:['Web development','Ecommerce team','Design team'],
  ask:['When do you need the website?','When do you want to open the store?','When should the new design be ready?'],
  follow:['This month','Next quarter','I’m flexible'],
  request:'Project brief',review:'Check the brief',actions:['Confirm scope and availability','Discuss a launch window','Arrange a discovery call'],
  summary:'Sales receives the project type and timing. A person checks scope before giving a price.',
  final:'The team has your brief. They’ll confirm scope and timing before quoting.'
 },
 help:{
  name:'support',entry:'I need help with my site.',intro:'A support request',
  why:'The first reply identifies the problem. The second helps the team prioritise the request.',
  question:'What needs attention?',options:['Checkout error','Contact form','Slow pages'],
  teams:['Store support','Website support','Performance team'],
  ask:['Who is unable to pay?','Who is having trouble submitting?','How many visitors are affected?'],
  follow:['Everyone','A few people','I’m not sure'],
  request:'Support ticket',review:'Review the ticket',actions:['Prioritise a service check','Reproduce the issue','Confirm impact first'],
  summary:'Support receives the symptoms and reported impact. The bot leaves diagnosis and site changes to a person.',
  final:'Your issue is in the support queue. The team will check the impact and follow up.'
 },
 order:{
  name:'store',entry:'Where’s my order?',intro:'An order lookup',
  why:'In this example a shopper is already signed in. Choose a sample order to see what the bot can share.',
  question:'Which sample order would you like to check?',options:['Order #1042','Order #1043','Missing order'],
  teams:['Dispatch','Store team','Customer care'],
  ask:['#1042 has shipped. Would you like help with delivery?','#1043 is being packed. What would you like to do?','I couldn’t match that order. Would you like a person to check?'],
  follow:[['Ask about delivery','That’s all'],['Ask about a change','That’s all'],['Request help','Try another order']],
  request:'Store request',review:'Confirm the next step',actions:['Check delivery information','Review the change request','Verify order ownership'],
  summary:'A store specialist receives the question and a reference. The bot cannot change an order or issue a refund.',
  final:'I’ve passed your question to the store team for review.'
 }
};
let scene='lead',answers=[];
const dialogue=$('#dialogue'),replies=$('#replies'),back=$('#goBack');
function drawChat(keyboard=false){
 const s=stories[scene],order=scene==='order',n=answers.length,[a,b]=answers;
 const done=n===3,selfServe=order&&a<2&&b===1,team=n?s.teams[a]:'Not assigned';
 const follow=order&&n?s.follow[a]:s.follow;
 const action=n?(selfServe?'Close enquiry':s.actions[order?a:b??0]):'';
 const brief=n?s.options[a]+(n>1?' · '+follow[b]:''):'Waiting for a reply';
 const ask=selfServe?'Close this sample chat?':s.review+' and send it to '+team+'?';
 let messages=[s.entry,s.question];
 if(n)messages.push(s.options[a],s.ask[a]);
 if(n>1)messages.push(follow[b],ask);
 if(done)messages.push(selfServe?'Finish chat':'Confirm',selfServe?'Thanks. You can return here if you need help.':s.final);
 dialogue.replaceChildren(...messages.map((t,i)=>element('p',i%2?'fromBot':'fromUser',t)));
 dialogue.scrollTop=dialogue.scrollHeight;
 const buttons=n===0?s.options:n===1?follow:n===2?[selfServe?'Finish chat':'Confirm handoff','Change answers']:['Try another chat'];
 if(done){
  put('progressText',selfServe?'Resolved in chat':'Handed over');
  put('taskTitle',selfServe?'Answer delivered':s.request+' ready');
  put('taskDesc',selfServe?'The shopper got an answer. No support ticket or team alert was needed.':s.summary);
 }else{
  put('progressText','Step '+(n+1)+' of 3');
  put('taskTitle',n===0?s.intro:n===1?(order?'Check the order':'One more detail'):selfServe?'No ticket needed':'Ready for review');
  put('taskDesc',n===0?s.why:n===1?(order?'We only show a status after an ownership check. If the order can’t be matched, a person takes over.':'The first answer suggests a team. The next reply adds context before handoff.'):selfServe?'The shopper can finish here without asking a person to follow up.':'The customer can check the summary and change an answer before handing this to a person.');
 }
 put('requestValue',brief);
 put('ownerValue',selfServe?'No handoff':team);
 put('actionValue',done?(selfServe?'Chat closed':action):n===0?'Ask the first question':n===1?'Wait for a reply':'Wait for confirmation');
 put('choiceLabel',done?'Demo complete':'Choose your reply');
 $('#useConversation').firstChild.textContent='Plan a '+s.name+' bot ';
 back.disabled=!n;
 all('.tgProgress i').forEach((el,i)=>{el.className=i<n?'filled':i===n?'now':''});
 replies.replaceChildren(...buttons.map((text,index)=>{
  const button=element('button','',text);
  button.type='button';
  button.dataset.reply=String(index);
  button.onclick=e=>{
   if(done||n===2&&index===1)answers=[];
   else if(order&&n===1&&a===2&&index===1)answers.pop();
   else answers.push(index);
   drawChat(e.detail===0);
  };
  return button;
 }));
 if(keyboard)replies.firstElementChild.focus({preventScroll:true});
 animateItem(dialogue.lastElementChild);
}
connect('chat',key=>{scene=key;answers=[];drawChat()});
back.onclick=e=>{answers.pop();drawChat(e.detail===0)};
$('#resetChat').onclick=()=>{answers=[];drawChat()};
drawChat();

// Simulated role checks. The demo has no authority to act on a live project.
let role='viewer',decision='',version=2;
function approval(){
 put('version','V'+version);
 const approved=decision==='approve';
 const heading=decision?(approved?'Ready for client review':'Changes requested'):'Awaiting the project lead';
 const copy=decision?'Project lead · V'+version+' · '+(approved?'Hand back to the account manager. No client message was sent.':'Return to design and request a new version.'):(role==='viewer'?'Only a project lead can approve this version.':'Review the design, then choose one action for this version.');
 put('decisionHeading',heading);put('decisionCopy',copy);
 $('.decisionReport').dataset.state=decision;
 all('[data-decision]').forEach(el=>el.disabled=!!decision);
 $('#newVersion').hidden=decision!=='revise'||role!=='lead';
}
connect('role',key=>{role=key;approval()});
for(const button of all('[data-decision]'))button.onclick=()=>{
 if(decision)return;
 if(role!=='lead'){
  put('decisionHeading','Viewer access only');
  put('decisionCopy','The request stays pending. Switch to Project lead to decide.');
 }else{
  decision=button.dataset.decision;approval();
 }
 animateItem($('.decisionReport'));
};
$('#newVersion').onclick=()=>{
 if(decision!=='revise'||role!=='lead')return;
 version++;decision='';approval();$('[data-decision]').focus({preventScroll:true});
};
$('#resetApproval').onclick=()=>{role='viewer';version=2;decision='';setPressed('role',role);approval()};
approval();

// Map only relevant destinations to each incoming task.
const tasks={
 lead:{options:['CRM','Sales group','Email inbox','Google Sheets'],flow:['Start chat','Collect details','Confirm','Assign'],note:'Ask for the service and timing. Check for a matching enquiry before assigning a follow-up.',question:'What information makes the enquiry ready for sales?'},
 help:{options:['Help desk','Support group','CRM','Email inbox'],flow:['Question','Identify issue','Reply or escalate'],note:'Check the help content first. If the answer is missing, send the issue and priority to a person.',question:'Which questions always need a person?'},
 order:{options:['Shopify','WooCommerce','Custom store'],flow:['Identify order','Verify','Check status','Reply'],note:'Verify that the account owns the order. Return the allowed status or ask the store team for help.',question:'How can a customer prove they own the order?'},
 alert:{options:['Telegram group','Telegram channel','Assigned reviewer'],flow:['Event','Check source','Filter','Notify'],note:'Validate the form and remove private details. Send one alert with a reference and a link to the record.',question:'Which events should trigger a notification?'},
 review:{options:['Review group','Assigned reviewer','Project board'],flow:['Submit','Check role','Decide','Log'],note:'Send a review request. Check the role and version before saving one decision against the original record.',question:'Who can approve a request or return it for changes?'},
 booking:{options:['Calendar','Booking team','CRM'],flow:['Service','Preferred time','Check','Confirm'],question:'Which system confirms availability?'},
 other:{options:['Help me decide','Team group','Existing app','Email inbox'],flow:['Trigger','Check','Action'],question:'What is an example of the ideal reply?'}
};
const source=$('#sourceSelect'),logic=$('#logicSelect'),dest=$('#destSelect');
function destinations(el,key,defaultValue){
 el.replaceChildren(...tasks[key].options.map(option=>new Option(option,option)));
 if(defaultValue&&tasks[key].options.includes(defaultValue))el.value=defaultValue;
}
function showRoute(){
 put('routeTitle',selected(source)+' → '+selected(dest));
 put('routeSummary',tasks[source.value].note+' '+(logic.value==='api'?'Your backend handles access and error checks.':'An n8n workflow connects the steps.'));
 animateItem($('.tgMapResult'));
}
source.onchange=()=>{destinations(dest,source.value);showRoute()};
logic.onchange=dest.onchange=showRoute;source.onchange();

const brief=$('.includeBrief'),note=$('#agencyMessage'),chat=$('#openWhatsApp'),baseChat=chat.href,attach=$('#applyBrief');
const task=$('#botTask'),scope=$('#buildType'),output=$('#destination'),engine=$('#engine'),idea=$('#desired'),addr=$('#pageUrl');
const choices=all('#wizard .aspects input');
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
 const site=publicPage(),title=selected(task),item=tasks[task.value];
 const features=choices.filter(el=>el.checked);
 const has=k=>features.some(el=>el.value===k);
 const needTeam=has('approve')||task.value==='review';
 const recommendation=needTeam?'Team workflow':task.value==='order'||engine.value!=='advice'||['CRM','Google Sheets','Help desk','Calendar','Existing app'].includes(output.value)?'Connected bot':'Guided chat';
 const lines=['Destination — '+selected(output),'Engine — '+selected(engine),
 (scope.value==='advice'?'Suggested build — '+recommendation:'Preferred build — '+selected(scope)),
 scope.value!=='advice'&&selected(scope)!==recommendation?'Also discuss — '+recommendation+' for this setup.':'',
 features.length?'Features — '+features.map(el=>el.parentElement.textContent.trim()).join(', '):'',
 idea.value.trim()?'Example — '+idea.value.trim():'',site?'Website — '+site:''].filter(Boolean);
 const first=[item.question,has('ai')?'Which approved sources can the AI use?':has('language')?'Which languages need approved replies?':'What should happen if '+selected(output)+' is unavailable?',has('agency')?'Who will own the bot after handover?':has('human')?'Which person should take over the chat?':'Which details should stay out of the chat?'];
 addr.setAttribute('aria-invalid',String(site===null));
 put('urlAlert',site===null?'Use a public website such as example.com or leave this blank.':site&&/[?#]/.test(addr.value)?'Only the public page address is included.':'');
 put('planTitle',title);put('planSummary',lines.join('\n'));
 $('#stageList').replaceChildren(...item.flow.map(t=>element('li','',t)));
 $('#prepItems').replaceChildren(...first.map(t=>element('li','',t)));
 draft=['Telegram bot · '+title,...lines,'','Example flow',item.flow.join(' → '),'','Questions for launch',...first.map(t=>'• '+t)].join('\n');
 $('#manualCopy').hidden=true;put('copyStatus','');
 if(!brief.hidden)include(site!==null);
 document.dispatchEvent(new Event('wd:plan'));
}
function pickTask(key,to){
 task.value=key;destinations(output,key,to);
}
task.onchange=()=>{pickTask(task.value);recalc()};
pickTask('lead');
for(const el of all('#wizard input,#wizard select:not(#botTask)'))el.addEventListener(el.type==='text'?'input':'change',recalc);
for(const a of all('[data-pack]'))a.onclick=()=>{scope.value=a.dataset.pack;recalc()};
for(const a of all('[data-use]'))a.onclick=()=>{pickTask(a.dataset.use);recalc()};
$('#useConversation').onclick=()=>{pickTask(scene);recalc()};
$('#useRoute').onclick=()=>{pickTask(source.value,dest.value);engine.value=logic.value;recalc()};
for(const el of [attach,$('#copyPlan'),$('#savePlan')])el.addEventListener('click',e=>{
 if(publicPage()!==null)return;
 e.preventDefault();e.stopImmediatePropagation();addr.focus();
},true);
function resetBrief(){
 pickTask('lead');engine.selectedIndex=scope.selectedIndex=0;
 idea.value=addr.value='';choices.forEach(el=>el.checked=false);include(false);recalc();
}
$('#savePlan').onclick=()=>{
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([['WebDone Co.',draft,'https://webdoneco.com/telegram-bots','hello@webdoneco.com'].join('\n\n')],{type:'text/plain;charset=utf-8'}));
 a.download='WebDone-Co-Telegram-Brief.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),15000);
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
 results.textContent=!term?'':!count?'No matching questions. Try “CRM”, “group” or “cost”.':count+(count===1?' answer':' answers')+' found';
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
 data.subject='Telegram bot development | '+channels;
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
