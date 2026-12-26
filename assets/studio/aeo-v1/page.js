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
 note.placeholder=on?'Timing or other questions (optional)':'For example, buyers often ask which orders qualify for free delivery.';
 $('#howChat').hidden=!on;
 chat.href=on?baseChat+'?text='+encodeURIComponent('Hello WebDone Co., I’d like to discuss this project.\n\n'+draft):baseChat;
 chat.querySelector('span').textContent=on?'Review brief in WhatsApp':'Chat on WhatsApp';
 attach.firstChild.textContent=on?'Review my enquiry ':'Add brief to enquiry ';
 document.dispatchEvent(new Event('wd:plan'));
}




// Rewrite examples are fictional and do not call a search platform.
const put=(id,t)=>{$('#'+id).textContent=t};
const examples={
 shop:{
  question:'Can I return a sale item?',why:'A shopper wants to check the risk before choosing a size.',where:'Product page',
  before:'We offer flexible returns for a shopping experience you can trust.',problem:'“Flexible” doesn’t say whether sale items qualify or how long the shopper has.',
  yes:'Yes. You can return a sale item within 14 days of delivery.',when:'Keep the tags on. Items marked “final sale” are excluded.',action:'Start a return',
  source:'Check the returns policy',rule:'The example policy allows 14 days from delivery for tagged sale items and excludes final sale items.',result:'The answer gives the deadline, the condition and a route to start a return.'
 },
 trade:{
  question:'Can I get a quote without a site visit?',why:'A homeowner wants a rough cost before taking time off for an appointment.',where:'Service page',
  before:'Our experienced team will be happy to provide a personalised estimate.',problem:'The customer still has to call to find out what happens first.',
  yes:'Yes. We can give you an estimate from photos and room measurements.',when:'We confirm the fixed price after an on-site check.',action:'Send room details',
  source:'Check the quoting process',rule:'The example firm accepts photographs and measurements for a preliminary estimate. A visit is required for a fixed quote.',result:'An estimate and a fixed quote are different commitments. The wording explains when each one is available.'
 },
 app:{
  question:'Do I need a card to start the trial?',why:'A team wants to try the product without asking finance for a card.',where:'Pricing page',
  before:'Explore our powerful features with a risk-free trial today.',problem:'“Risk-free” leaves the billing terms unclear.',
  yes:'No. You can try the full workspace for 14 days without a card.',when:'After that it becomes read-only until you choose a paid plan.',action:'Start a free trial',
  source:'Check the trial terms',rule:'The sample signup requires an email address only. After 14 days a workspace with no paid plan switches to read-only access.',result:'The answer states the card requirement, trial length and what happens when time runs out.'
 },
 agency:{
  question:'Will my client see your branding?',why:'An agency needs a development partner who can deliver work in the agency’s name.',where:'Partnership page',
  before:'Our agency support fits seamlessly into your existing workflow.',problem:'The sentence says nothing about whose name or logo the client will see.',
  yes:'No. We prepare the handover in your agency’s name.',when:'Your team reviews the staging site and approves the files before sharing them.',action:'Review the handover process',
  source:'Check the partner agreement',rule:'In this example the agency supplies the template and controls client contact. The delivery team sends drafts only to the agency.',result:'The answer identifies who approves the work and who shares it with the client.'
 }
};
let selectedCase='shop',after=true;
function showRewrite(){
 const row=examples[selectedCase];
 put('buyerQuestion',row.question);put('buyerReason',row.why);put('pageType',row.where);
 put('opening',after?row.yes:row.before);put('extra',after?row.when:'');
 put('nextCopy',after?row.action:'Learn more');
 put('takeaway',after?row.result:row.problem);put('noteLine',row.source);put('ground',row.rule);
 $('.fromBrand').classList.toggle('weaker',!after);
 animateItem($('#liveRewrite'));
}
function pickExample(key){
 selectedCase=key;
 $('#sourceNote').open=false;
 showRewrite();animateItem($('#buyerQuestion'));
}
connect('case',pickExample);
connect('version',key=>{after=key==='1';showRewrite()});
$('#nextBuyer').onclick=()=>{
 const keys=Object.keys(examples);
 const next=keys[(keys.indexOf(selectedCase)+1)%keys.length];
 setPressed('case',next);pickExample(next);
};

const mapPages=[
 ['web-development','Main service page','Start with the customer’s task.','If you need quote requests, start with a service website. If you need to take payments and ship products, compare online store options.','Include examples of both journeys and a link to each service.','Explore web development'],
 ['shopify-development','Store comparison','How will you run the shop?','Shopify includes hosting. With WooCommerce you choose hosting and manage a WordPress installation. Compare the features, fees and support you’ll need for your catalogue.','Compare the same product range, payment needs and shipping options.','Explore Shopify stores'],
 ['web-development','Pricing section','What goes into the estimate?','An eight-page brochure site and an eight-page booking portal involve different work. Integrations, content migration and custom features all change the estimate.','List the features included and separate one-off costs from ongoing fees.','Compare website options'],
 ['website-maintenance','Website care page','Agree who checks each update.','Assign a person to back up the site, test changes and confirm key actions still work. A maintenance plan should say who handles urgent issues.','Include the update checklist, exclusions and support contact.','Explore website care']
];
connect('query',n=>{
 const [slug,label,h,body,proof,link]=mapPages[n];
 put('mapAddress','webdoneco.com/'+slug);put('mapType',label);put('mapTitle',h);
 put('mapText',body);put('mapProof',proof);put('mapPosition','0'+(+n+1)+' / 04');
 const a=$('#mapLink');a.setAttribute('href','/'+slug);a.querySelector('span').textContent=link;
 animateItem($('.targetCopy'));
});

// The writing tool runs locally. Only an explicitly selected question can enter the brief.
const fields=['qInput','aInput','condInput','srcInput','actInput'].map(id=>$('#'+id));
const preview=['draftQ','draftA','draftC','draftS','draftN'].map(id=>$('#'+id));
const hint=preview.map(n=>n.textContent);
let answerToCopy='';
function renderAnswer(){
 const [q,a,c,s,n]=fields.map(i=>i.value.trim());
 const parts=[q,a,c,s,n];
 const empty=!parts.some(Boolean);
 preview.forEach((el,i)=>{
  el.textContent=parts[i]||(empty||i<2?hint[i]:'');
  el.classList.toggle('draftHint',!parts[i]);
  if(i>2)el.parentElement.hidden=!empty&&!parts[i];
 });
 put('pieceCount',parts.filter(Boolean).length+' / 5 fields');
 put('writeHint',!q||!a?'Add a question and a direct answer to copy your draft.':!s?'Check the wording against your policy or another reliable source.':!c?'Check if any restrictions apply before publishing.':!n?'What should the reader do next?':'Review the facts with your team before publishing.');
 answerToCopy=[q,[a,c].filter(Boolean).join(' '),s?'Source — '+s:'',n].filter(Boolean).join('\n\n');
 $('#copyAnswer').disabled=!q||!a;$('#takeQuestion').hidden=!q;
 $('#manualAnswer').hidden=true;put('studioStatus','');
 $('#fillExample').disabled=!empty;
}
for(const el of fields)el.oninput=renderAnswer;
$('#fillExample').onclick=()=>{
 if(fields.some(el=>el.value.trim()))return;
 fields.forEach((el,i)=>el.value=el.placeholder);
 renderAnswer();fields[0].focus({preventScroll:true});
};
$('#emptyStudio').onclick=()=>{fields.forEach(i=>i.value='');renderAnswer();fields[0].focus({preventScroll:true})};
$('#copyAnswer').onclick=async()=>{
 const value=answerToCopy;
 try{
  await navigator.clipboard.writeText(value);
  if(answerToCopy===value)put('studioStatus','Answer copied.');
 }catch{
  if(value!==answerToCopy)return;
  const el=$('#manualAnswer');el.value=value;el.hidden=false;el.select();
  put('studioStatus','Select and copy the answer below.');
 }
};
renderAnswer();

// Three short exercises about scope, limits and timing.
const facts=[
 ['Delivery terms','Orders placed before noon Monday to Friday leave our warehouse that day. Transit takes two working days.','When will my order arrive?','Order before noon for same-day delivery.','Order before noon on a weekday for same-day dispatch. Allow two working days in transit.',1,'The cutoff sets the dispatch time. The carrier still needs two working days.'],
 ['Plan limits','The starter plan gives up to five people editing rights. There is no limit on read-only guests.','Can six people edit on Starter?','No. Starter includes five editors. Extra guests can view only.','Yes. Our Starter plan has unlimited guests.',0,'Read-only access does not include editing. The limit applies to editors.'],
 ['Installation policy','The quoted project fee includes fitting within the city. We estimate travel outside the city separately.','Does the price include installation?','Installation and travel are included everywhere.','City installations include fitting. Outside the city, we quote for travel separately.',1,'The fitting price depends on the location. Keep the travel exception next to the price.']
];
let fact=0;
const choices=all('[data-check]');
connect('check',value=>{
 const right=facts[fact][5],pass=Number(value)===right;
 choices.forEach((el,i)=>{el.classList.toggle('correct',i===right);el.classList.toggle('incorrect',!pass&&i===Number(value))});
 put('explain',(pass?'Correct. ':'Choose '+(right?'B':'A')+'. ')+facts[fact][6]);
 $('#nextFact').hidden=false;
});
$('#nextFact').onclick=()=>{
 fact=(fact+1)%facts.length;
 const [label,statement,q,a,b]=facts[fact];
 put('checkPlace','0'+(fact+1)+' / 03');put('evidenceName',label);put('evidenceText',statement);put('factQuestion',q);
 choices.forEach((button,i)=>{button.querySelector('span').textContent=i?b:a;button.classList.remove('correct','incorrect')});
 press(choices,null);
 put('explain','Choose the answer the terms support.');
 $('#nextFact span').textContent=fact===facts.length-1?'Try again':'Next example';
 $('#nextFact').hidden=true;animateItem($('.evidence'));choices[0].focus({preventScroll:true});
};

// Keep plotted values and the accompanying text in sync.
const metrics={
 cites:[[3,4,3,5],12,'Checks citing the page','Manual answer checks','Which answers linked to your page?','In week four, five of twelve sample answers linked to the page. We’d check each link for context and accuracy before drawing a conclusion.','Repeat the same questions in the same market. Save the answers and URLs.','#ff8d54'],
 clicks:[[91,108,79,84],125,'Organic clicks','Search Console example','Citations rose. Clicks fell.','This page received seven fewer organic clicks in week four than in week one. We’d check which searches lost clicks and where the page appeared.','Compare similar periods, devices and markets before changing the copy.','#87caff'],
 leads:[[4,6,3,6],8,'Qualified enquiries','CRM example','Which enquiries were a good fit?','Six enquiries met the agreed criteria in week four. We’d check where those buyers arrived and whether the team followed up.','Match enquiries to landing pages where possible. Keep unattributed enquiries separate.','#72e1ca']
};
function showTrend(key){
 const [nums,scale,label,source,h,body,follow,tint]=metrics[key];
 put('metricLabel',label);put('metricValue',String(nums[3]));
 const unit=document.createElement('span');
 unit.textContent=key==='cites'?' of 12 · week 4':' in week 4';
 $('#metricValue').append(unit);
 const diff=nums[3]-nums[0];
 put('weekChange',(diff>0?'Up ':'Down ')+Math.abs(diff)+' vs week 1');
 put('reportSource',source);put('chartHead',h);put('chartText',body);put('compareNote',follow);
 $('.reportPanel').style.setProperty('--chart',tint);
 let d='';
 const dots=all('.dotRow i'),labels=all('.plotData b');
 nums.forEach((n,i)=>{
  const y=150-(140*n/scale);
  d+=(i?' L':'M')+200*i+' '+y.toFixed(2);
  dots[i].style.top=(100*y/156)+'%';labels[i].textContent=n;
 });
 $('#trendArea').setAttribute('d',d+' V156H0Z');$('#trendLine').setAttribute('d',d);
 if(!still&&$('#trendLine').animate)$('#trendLine').animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:580,easing:'ease-out'});
 animateItem($('.chartNote'));
}
connect('metric',showTrend);showTrend('cites');

// The service planner feeds the site's existing enquiry and WhatsApp flow.
const brief=$('.includeBrief'),note=$('#agencyMessage'),chat=$('#openWhatsApp'),baseChat=chat.href,attach=$('#applyBrief');
const model=$('#bizType'),scope=$('#workType'),goal=$('#goal'),addr=$('#pageUrl'),area=$('#area'),buyer=$('#buyerAsk'),tasks=all('.aspects input');
const setup={
 service:'Gather questions from sales calls and check service limits.',
 shop:'Compare product details with shipping and returns policies.',
 app:'Check the limits, prices and upgrade rules for each plan.',
 help:'Match common support requests to existing articles.',
 agency:'Agree on client contact, branding and the approval process.',
 unsure:'Choose a page tied to a real customer decision.'
};
const objectives={
 leads:'Define which enquiries are a good fit and check the contact route.',
 orders:'Check which questions hold up a purchase.',
 calls:'Identify routine requests the support team answers repeatedly.',
 ai:'Agree on questions and platforms for a dated visibility check.'
};
const actionsByType={
 review:'Prepare a list of missing or inconsistent details.',
 rewrite:'Draft updated copy for approval with links to supporting details.',
 monthly:'Agree on the questions to revisit and the reporting schedule.',
 unsure:'Confirm the smallest useful scope with your team.'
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
 const market=area.value.trim(),question=buyer.value.trim(),site=publicPage(),list=tasks.filter(el=>el.checked);
 const headline=model.selectedOptions[0].textContent+(market?' · '+market:'');
 const items=['Goal — '+goal.selectedOptions[0].textContent,'Support — '+scope.selectedOptions[0].textContent,question?'Question — '+question:'',site?'Page — '+site:'',list.length?'Focus — '+list.map(t=>t.parentElement.textContent.trim()).join(', '):''].filter(Boolean);
 const steps=[setup[model.value],objectives[goal.value],actionsByType[scope.value]];
 addr.setAttribute('aria-invalid',String(site===null));
 put('urlAlert',site===null?'Use a public website such as example.com or leave this blank.':site&&/[?#]/.test(addr.value)?'Only the public page address is included.':'');
 put('planTitle',headline);put('planSummary',items.join('\n'));
 $('#prepItems').replaceChildren(...steps.map(t=>{const li=document.createElement('li');li.textContent=t;return li}));
 draft=['AEO · '+headline,...items,'','Suggested first steps',...steps.map(t=>'• '+t)].join('\n');
 $('#manualCopy').hidden=true;put('copyStatus','');
 if(!brief.hidden)include(site!==null);
 document.dispatchEvent(new Event('wd:plan'));
}
for(const el of all('#wizard input,#wizard select'))el.addEventListener(el.type==='text'?'input':'change',recalc);
for(const a of all('[data-task],[data-work]'))a.onclick=()=>{
 if(a.dataset.work)scope.value=a.dataset.work;
 if(a.dataset.task)tasks.find(t=>t.value===a.dataset.task).checked=true;
 recalc();
};
$('#takeQuestion').onclick=()=>{
 buyer.value=fields[0].value.trim();recalc();
};
for(const el of [attach,$('#copyPlan'),$('#savePlan')])el.addEventListener('click',e=>{
 if(publicPage()!==null)return;
 e.preventDefault();e.stopImmediatePropagation();addr.focus();
},true);
function resetBrief(){
 model.selectedIndex=scope.selectedIndex=goal.selectedIndex=0;area.value=buyer.value=addr.value='';
 tasks.forEach(el=>el.checked=false);include(false);recalc();
}
$('#savePlan').onclick=()=>{
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([['WebDone Co.',draft,'https://webdoneco.com/aeo-services','hello@webdoneco.com'].join('\n\n')],{type:'text/plain;charset=utf-8'}));
 a.download='WebDone-Co-AEO-Brief.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),15000);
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
 results.textContent=!term?'':!count?'No matching questions. Try “SEO”, “sources” or “cost”.':count+(count===1?' answer':' answers')+' found';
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
 data.subject='Answer engine optimization | '+channels;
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
