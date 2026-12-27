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
 note.placeholder=on?'Timing or other questions (optional)':'For example, our checkout stopped showing delivery options after a theme update yesterday.';
 $('#howChat').hidden=!on;
 chat.href=on?baseChat+'?text='+encodeURIComponent('Hello WebDone Co., I’d like help with a website issue.\n\n'+draft):baseChat;
 chat.querySelector('span').textContent=on?'Review brief in WhatsApp':'Chat on WhatsApp';
 attach.firstChild.textContent=on?'Review my enquiry ':'Add brief to enquiry ';
 document.dispatchEvent(new Event('wd:plan'));
}





function saveText(name,text){
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
 a.download='WebDone-Co-'+name+'.txt';document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(a.href),15000);
}
// The three samples run entirely inside this browser.
const put=(id,text)=>{document.getElementById(id).textContent=text};
const selected=el=>el.selectedOptions[0].textContent;
function showPanel(name,chosen){
 all('[data-'+name+']').forEach(el=>{
  el.hidden=el.getAttribute('data-'+name)!==chosen;
  if(!el.hidden)animateItem(el);
 });
}
connect('issue',k=>showPanel('issuebody',k));

const cases={
 store:{
  title:['Right colour, wrong order.','The colour now matches.'],
  details:['The image changes when you select a colour, but the bag still receives the default item.','Add the bottle in each colour. Compare the image and the item in the bag with your selection.'],
  checks:['The product picker updated the photo without sending the selected variant to the basket.','Each colour must keep its own product ID in the bag and at checkout.'],
  initial:['Your bag is empty','Choose a colour and add the bottle.']
 },
 links:{
  title:['A listing leads nowhere.','The saved link works.'],
  details:['A visitor opens a saved property link after the site moved. The address has changed.','The old link takes the visitor to the same property at its new address.'],
  checks:['The move left the original address pointing to a missing page.','We check that the old address opens the right listing and that its enquiry button works.'],
  initial:['Saved property link','Open the listing to test its destination.'],
  results:[['404 · Page not found','The old address has no destination.'],['200 · The hillside residence','The old link opened the right property.']]
 },
 form:{
  title:['“Sent” but never received.','The enquiry arrives.'],
  details:['The visitor gets a thank-you message. The sales team never sees the request.','A new test submission lands in the sales inbox, ready for someone to reply.'],
  checks:['The form was still routing its notifications to an old address.','We match the form entry to a single email and verify its reply address.'],
  initial:['Inbox waiting','Run a test to check the sales inbox.'],
  results:[['Entry saved · Inbox empty','The message went to an old address.'],['Entry saved · 1 email received','The sales inbox received the quote request.']]
 }
};
const lab=$('.fxLab'),cart=$('#fxCart'),bottle=$('#fxBottle'),statusBox=$('#testResult');
const colours={ember:'Ember',tide:'Tide',sand:'Sand'};
let example='store',after=0,colour='ember',tested=false;
function setBottle(el,key){
 const path='/assets/studio/shopify-v1/bottle-'+key+'.webp';
 if(el.getAttribute('src')!==path)el.src=path;
}
function result(){
 const c=cases[example];
 const isBottle=example==='store'&&tested;
 statusBox.dataset.result=tested?(after?'ok':'fault'):'idle';
 cart.hidden=!isBottle;
 $('#fxDot').hidden=isBottle;
 $('#fxDot use').setAttribute('href',tested?(after?'#wd5-ok':'#wd5-eye'):'#wd5-play');
 let [title,copy]=c.initial;
 if(isBottle){
  const got=after?colour:'sand';
  setBottle(cart,got);
  title='In your bag · '+colours[got];
  copy='You chose '+colours[colour]+(after?'. The item matches.':'. The item is wrong.');
 }else if(tested)[title,copy]=c.results[after];
 put('resultName',title);put('resultText',copy);
 animateItem(statusBox);
}
function version(value,runTest=true){
 after=Number(value==='after');tested=runTest;
 const c=cases[example];
 lab.dataset.versionShown=value;
 setPressed('version',value);
 put('fxStatusText',after?'After repair':'Before repair');
 put('caseName',c.title[after]);put('caseDetail',c.details[after]);
 put('caseLabel',after?'What we retest':'What we found');put('caseCheck',c.checks[after]);
 put('versionAction',after?'Show the fault':'Try the repair');
 animateItem($('#fxStory'));result();
}
function paint(key){
 colour=key;
 setPressed('color',key);
 $('.fxPoster').dataset.swatch=key;
 setBottle(bottle,key);bottle.alt=colours[key]+' water bottle';
 put('fxColour',colours[key]);animateItem(bottle);
}
function loadExample(key){
 example=key;
 showPanel('sample',key);
 if(key==='store')paint('ember');
 version('before',false);
}
connect('example',loadExample);
connect('version',key=>version(key));
connect('color',key=>{paint(key);tested=false;result()});
$('#resetDemo').onclick=()=>{setPressed('example','store');loadExample('store')};
$('#changeVersion').onclick=()=>{
 version(after?'before':'after');
 const shouldReveal=statusBox.getBoundingClientRect().top<bar.getBoundingClientRect().bottom;
 if(mobile.matches&&shouldReveal)statusBox.scrollIntoView({block:'center',behavior:still?'instant':'smooth'});
};
all('[data-test]').forEach(el=>el.onclick=()=>{tested=true;result()});
loadExample('store');

let record='store';
connect('record',key=>{record=key;showPanel('note',key)});
$('#saveRecord').onclick=()=>{
 const el=$('[data-note="'+record+'"]');
 const messages=Array.from(el.querySelectorAll('dl>div'),row=>row.querySelector('dt').textContent+'\n'+row.querySelector('dd').textContent);
 saveText('Sample-Repair-'+record,['WebDone Co. · Illustrative repair notes','Sample only. No customer site was tested.',el.querySelector('h3').textContent,...messages,'https://webdoneco.com/website-fixes'].join('\n\n'));
};

const brief=$('.includeBrief'),note=$('#agencyMessage'),chat=$('#openWhatsApp'),baseChat=chat.href,attach=$('#applyBrief');
const site=$('#platform'),job=$('#issue'),impact=$('#impact'),since=$('#since'),idea=$('#desired'),addr=$('#pageUrl');
let draft='';
function publicPage(){
 const raw=addr.value.trim();if(!raw)return '';
 try{
 const u=new URL(/^[a-z][a-z\d+.-]*:/i.test(raw)?raw:'https://'+raw);
 if(!/^https?:$/.test(u.protocol)||!u.hostname.includes('.')||u.hostname.startsWith('.')||u.hostname.endsWith('.')||u.username||u.password||/\s/.test(raw)||u.href.length>450)return null;
 return u.origin+u.pathname;
 }catch{return null}
}






function needsDetail(){return (!job.value||job.value==='other')&&!idea.value.trim()}
function recalc(){
 put('detailAlert','');
 put('desireHint',job.value==='other'?'(required for other issues)':'(optional)');
 const url=publicPage();
 const valid=url!==null;
 addr.setAttribute('aria-invalid',String(!valid));
 put('urlAlert',!valid?'Use a public website such as example.com or leave this blank.':url&&/[?#]/.test(addr.value)?'Only the public page address will be included.':'');
 const summary=['Platform — '+selected(site),'Impact — '+selected(impact),'First noticed — '+selected(since),url?'Page — '+url:'',idea.value.trim()?'Details — '+idea.value.trim():''].filter(Boolean);
 const questions=[
  job.selectedOptions[0].dataset.tip||'What did you expect to happen instead?',
  impact.value==='sales'?'Is there another way for customers to order or get in touch?':job.value==='security'?'Has your hosting provider already contacted you?':impact.value==='everyone'?'Which hosting provider manages the site?':'What steps can we repeat to see the problem?',
  since.value==='repeat'?'What was different the last time it worked?':site.value==='wp'||site.value==='woo'?'Did a plugin, theme or hosting change recently?':site.value==='shop'?'Was a theme or app changed recently?':'When did it last work as expected?'
 ];
 const subject=!job.value&&!idea.value.trim()?'Your repair brief':!job.value||job.value==='other'?'Other website issue':selected(job);
 put('planTitle',subject);
 put('planSummary',needsDetail()?'Choose a problem above or describe what your visitors see. We’ll build the request here.':summary.join('\n'));
 $('#prepItems').replaceChildren(...questions.map(text=>{const li=document.createElement('li');li.textContent=text;return li}));
 draft=['Website repair · '+subject,...summary].join('\n');
 $('#manualCopy').hidden=true;put('copyStatus','');
 if(!brief.hidden)include(valid&&!needsDetail());
 document.dispatchEvent(new Event('wd:plan'));
}
for(const el of all('#wizard input,#wizard select,#desired'))el.addEventListener(el.tagName==='SELECT'?'change':'input',recalc);
function useIssue(key){
 job.value=key;
 if(key==='wp'&&site.value==='unsure')site.value='wp';
 recalc();animateItem($('.outlinePlan'));
}
for(const el of all('[data-pick]'))el.onclick=()=>useIssue(el.dataset.pick);
$('#sameIssue').onclick=()=>useIssue(example);
for(const el of [attach,$('#copyPlan'),$('#savePlan')])el.addEventListener('click',e=>{
 const valid=publicPage()!==null;
 if(valid&&!needsDetail())return;
 e.preventDefault();e.stopImmediatePropagation();
 if(!valid){addr.focus();return}
 put('detailAlert',job.value==='other'?'Please describe the issue in a few words.':'Choose an issue or add a short description first.');
 (job.value==='other'?idea:job).focus();
},true);
function resetBrief(){
 job.selectedIndex=site.selectedIndex=impact.selectedIndex=since.selectedIndex=0;
 idea.value=addr.value='';include(false);recalc();
}
$('#savePlan').onclick=()=>saveText('Repair-Brief',['WebDone Co.',draft,'https://webdoneco.com/website-fixes','hello@webdoneco.com'].join('\n\n'));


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
 results.textContent=!term?'':!count?'No matching questions. Try “checkout”, “WordPress” or “cost”.':count+(count===1?' answer':' answers')+' found';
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
 data.subject='Website repair | '+channels;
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
