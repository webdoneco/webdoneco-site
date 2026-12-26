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
 note.placeholder=on?'Timing or other questions (optional)':'For example, we quote jobs by area and material, with a minimum charge for small orders.';
 $('#howChat').hidden=!on;
 chat.href=on?baseChat+'?text='+encodeURIComponent('Hello WebDone Co., I’d like to discuss this project.\n\n'+draft):baseChat;
 chat.querySelector('span').textContent=on?'Review brief in WhatsApp':'Chat on WhatsApp';
 attach.firstChild.textContent=on?'Review my enquiry ':'Add brief to enquiry ';
 document.dispatchEvent(new Event('wd:plan'));
}





// Three local demos. Only choices from the separate project planner enter a brief.
const put=(id,value)=>{$('#'+id).textContent=value};
const selected=el=>el.selectedOptions[0].textContent;
const usd=cents=>'$'+(cents/100).toFixed(2);
function download(name,lines){
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));
 a.download='WebDone-Co-'+name+'.txt';
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),15000);
}
const mark=$('#markName'), second=$('#bothSides'), rush=$('#express');
const rates={25:700,50:600,100:525,250:450};
let qty=50,ink='Navy',sample=[];
function showInk(){
 const text=mark.value.trim();
 const imprint=$('#inkName');
 imprint.textContent=text;
 imprint.style.fontSize=Math.min(6.2,52/Math.max(1,Array.from(text).length))+'cqw';
}
function printQuote(){
 const base=qty*rates[qty],back=second.checked?100*qty:0,fee=rush.checked?4000:0;
 const total=base+fee+back;
 put('printLine',qty+' × '+usd(rates[qty]));
 put('printBase',usd(base));put('printBack',usd(back));put('printFee',usd(fee));
 put('printTotal',usd(total));put('avgCost',usd(total/qty)+' per bag');
 sample=['WebDone Co. / Canvas tote demo','Example only. No order or payment.','Ink — '+ink,'Print — '+(mark.value.trim()||'Globe only'),qty+' × '+usd(rates[qty])+' = '+usd(base),'Second side — '+usd(back),'Rush fee — '+usd(fee),'Estimate — '+usd(total)+' USD','Shipping and taxes excluded.'];
}
function tint(name){
 ink=name;put('inkLabel',ink);
 $('#toteInk').style.color=$('[data-ink="'+ink+'"]').style.getPropertyValue('--ink');
}
connect('ink',name=>{tint(name);printQuote()});
connect('qty',k=>{qty=Number(k);printQuote();animateItem($('#printTotal'))});
for(const el of [second,rush])el.onchange=()=>{printQuote();animateItem($('#printTotal'))};
mark.oninput=()=>{showInk();printQuote()};
$('#resetPrint').onclick=()=>{
 qty=50;setPressed('qty','50');tint('Navy');setPressed('ink','Navy');
 second.checked=rush.checked=false;mark.value=mark.defaultValue;showInk();printQuote();
};
$('#savePrint').onclick=()=>download('Print-Example',sample);
tint(ink);showInk();printQuote();

// The two mock viewports deliberately have a fixed preview width.
const entryTitle=$('#snippetTitle'),entryDesc=$('#snippetDesc');
const titleOut=$('#resultHeading'),descOut=$('#resultCopy'),result=$('#btResult');
function measure(){
 const cut=[titleOut,descOut].filter(el=>el.scrollHeight>el.clientHeight+1 || el.scrollWidth>el.clientWidth+1);
 const missing=!entryTitle.value.trim()||!entryDesc.value.trim();
 put('fitHint',missing?'Add both fields to see your listing.':cut.length?'Some text is cut off in this preview. Try shorter wording.':'Both fields fit this preview.');
}
function updateSnippet(){
 for(const [input,output,id,empty] of [[entryTitle,titleOut,'lenTitle','Your page title'],[entryDesc,descOut,'lenDesc','Your page description']]){
  const count=Array.from(input.value).length;
  put(id,count+' character'+(count===1?'':'s'));output.textContent=input.value.trim()||empty;
 }
 measure();
}
entryTitle.oninput=entryDesc.oninput=updateSnippet;
function resizeResult(mode){
 result.classList.toggle('narrow',mode==='small');
 result.parentElement.scrollLeft=0;measure();
}
connect('device',key=>{resizeResult(key);animateItem(result)});
function setDeviceDefault(){
 const mode=matchMedia('(max-width:625px)').matches?'small':'wide';
 setPressed('device',mode);resizeResult(mode);
}
$('#clearSnip').onclick=()=>{
 entryTitle.value=entryTitle.defaultValue;entryDesc.value=entryDesc.defaultValue;setDeviceDefault();updateSnippet();
};
$('#saveSnip').onclick=()=>download('Page-Text',['Page title',entryTitle.value.trim(),'','Meta description',entryDesc.value.trim()]);
if('ResizeObserver'in window)new ResizeObserver(measure).observe(result);
setDeviceDefault();updateSnippet();document.fonts?.ready.then(measure);

const stockInputs=[$('#shelf'),$('#incoming'),$('#target')];
function updateStock(){
 const [now,expected,target]=stockInputs.map(el=>Number(el.value));
 const gap=target-now-expected,scale=Math.max(target,now+expected,1);
 put('orderQty',Math.max(0,gap)+(gap===1?' unit':' units'));
 put('stockExplanation',(now+expected)+' projected · '+(gap>0?gap+' below target':gap<0?(-gap)+' above target':'at target'));
 $('#shelfFill').style.width=100*now/scale+'%';
 $('#incomingFill').style.width=100*expected/scale+'%';
 $('#stockTarget').style.left=100*target/scale+'%';
 stockInputs.forEach(el=>{
  el.previousElementSibling.value=el.value;
  el.style.setProperty('--pct',100*(el.valueAsNumber-Number(el.min))/(Number(el.max)-Number(el.min))+'%');
 });
}
for(const el of stockInputs)el.oninput=updateStock;
$('#resetStock').onclick=()=>{for(const el of stockInputs)el.value=el.defaultValue;updateStock()};
updateStock();
const routes={
 page:['desktop','Show the answer immediately','Give the visitor a breakdown while they compare options. A simple calculation can run locally without asking for an email address.'],
 email:['mail','Give them a copy to keep','Offer a summary by email or prepare a WhatsApp draft. Let the visitor check the details and choose whether to share them.'],
 crm:['people','Pass the enquiry to sales','After a visitor submits, match the enquiry to a contact and attach their choices. Flag failed deliveries for review before retrying.'],
 ops:['layers','Queue a decision for your team','Put exceptions in a review list. A buyer can check the suggested quantity, agree on changes and record who approved the order.']
};
let destination='page';
connect('to',key=>{
 destination=key;
 const [icon,heading,body]=routes[key];
 $('#routeIcon').setAttribute('href','#wd5-'+icon);
 put('routeTitle',heading);put('routeText',body);animateItem($('#btRoute'));
});

// Planner. A preference remains visible even when selected features need more work.
const brief=$('.includeBrief'),note=$('#agencyMessage'),chat=$('#openWhatsApp'),baseChat=chat.href,attach=$('#applyBrief');
const kind=$('#toolKind'),audience=$('#audience'),system=$('#platform'),scope=$('#workType'),task=$('#desired'),addr=$('#pageUrl');
const choices=all('#wizard .aspects input');
const blueprint={
 quote:['Quantity','Options','Estimate','Request quote'],
 match:['Needs','Filters','Matches','Selection'],
 booking:['Service','Time','Request','Confirmation'],
 seo:['Inputs','Checks','Preview','Report'],
 stock:['Stock','Target','Shortfall','Review'],
 import:['File','Validation','Issues','Correction'],
 other:['Inputs','Rules','Result']
};
const questions={
 quote:'Which price changes at the first quantity break?',
 match:'What should happen if nothing matches?',
 booking:'Who confirms the appointment if a slot is taken?',
 seo:'Which checks should appear in a report?',
 stock:'How should we account for deliveries in transit?',
 import:'What should happen to invalid or repeated rows?',
 other:'What is one example of a correct answer?'
};
const fees={'launch':499,'workflow':999,'platform-tool':1999};
function packageName(k){return scope.querySelector('[value="'+k+'"]').textContent+' (from $'+fees[k].toLocaleString('en-US')+' USD)'}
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
 const site=publicPage(),title=selected(kind),route=blueprint[kind.value],features=choices.filter(el=>el.checked);
 const has=flag=>features.some(el=>el.value===flag);
 const needsPlatform=has('ops')||has('crm')||audience.value==='clients'||kind.value==='stock';
 const recommended=needsPlatform?'platform-tool':has('email')||has('branch')||has('export')||['match','import'].includes(kind.value)?'workflow':'launch';
 const chosen=scope.value==='advice'?recommended:scope.value;
 const under=fees[chosen]<fees[recommended];
 const lines=['For — '+selected(audience),'Platform — '+selected(system),features.length?'Features — '+features.map(el=>el.parentElement.textContent.trim()).join(', '):'',
 (scope.value==='advice'?'Suggested package':'Preferred package')+' — '+packageName(chosen),
 under?'Allow for a wider scope. Review '+packageName(recommended)+' for these features.':'',task.value.trim()?'Rule — '+task.value.trim():'',site?'Website — '+site:''].filter(Boolean);
 const steps=[questions[kind.value],needsPlatform?'Who should see and edit the saved data?':'Which details can a visitor leave blank?',has('crm')?'Which CRM should receive the result?':has('email')?'Which channel should deliver the summary?':'Who will update the rules after launch?'];
 addr.setAttribute('aria-invalid',String(site===null));
 put('urlAlert',site===null?'Use a public website such as example.com or leave this blank.':site&&/[?#]/.test(addr.value)?'Only the public page address is included.':'');
 put('planTitle',title);put('planSummary',lines.join('\n'));
 const list=(selector,items)=>$(selector).replaceChildren(...items.map(text=>{const el=document.createElement('li');el.textContent=text;return el}));
 list('#stageList',route);list('#prepItems',steps);
 draft=['Custom tool · '+title,...lines,'','Example flow',route.join(' → '),'','Things to confirm',...steps.map(t=>'• '+t)].join('\n');
 $('#manualCopy').hidden=true;put('copyStatus','');
 if(!brief.hidden)include(site!==null);
 document.dispatchEvent(new Event('wd:plan'));
}
for(const el of all('#wizard input,#wizard select'))el.addEventListener(el.type==='text'?'input':'change',recalc);
for(const a of all('[data-pack]'))a.onclick=()=>{scope.value=a.dataset.pack;recalc()};
for(const a of all('[data-tool]'))a.onclick=()=>{
 kind.value=a.dataset.tool;
 audience.value=['stock','import'].includes(kind.value)?'team':'visitors';
 recalc();
};
$('#useDestination').onclick=()=>{choices.find(el=>el.value===destination).checked=true;recalc()};
for(const el of [attach,$('#copyPlan'),$('#savePlan')])el.addEventListener('click',e=>{
 if(publicPage()!==null)return;
 e.preventDefault();e.stopImmediatePropagation();addr.focus();
},true);
function resetBrief(){
 kind.selectedIndex=audience.selectedIndex=scope.selectedIndex=system.selectedIndex=0;
 task.value=addr.value='';choices.forEach(el=>el.checked=false);include(false);recalc();
}
$('#savePlan').onclick=()=>download('Tool-Brief',['WebDone Co.','',draft,'','https://webdoneco.com/online-tools','hello@webdoneco.com']);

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
 results.textContent=!term?'':!count?'No matching questions. Try “calculator”, “CRM” or “cost”.':count+(count===1?' answer':' answers')+' found';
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
 data.subject='Custom business tools | '+channels;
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
