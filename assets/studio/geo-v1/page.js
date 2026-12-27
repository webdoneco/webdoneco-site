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
 note.placeholder=on?'Timing or other questions (optional)':'For example, buyers searching for our UK plans keep finding an old setup fee.';
 $('#howChat').hidden=!on;
 chat.href=on?baseChat+'?text='+encodeURIComponent('Hello WebDone Co., I’d like to discuss AI search visibility.\n\n'+draft):baseChat;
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
// Illustrative wording paired with links to the published service pages.
const put=(id,value)=>{document.getElementById(id).textContent=value};
const selected=el=>el.selectedOptions[0].textContent;
const examples=all('[data-case]');
function trace(example,n){
 const lines=Array.from(example.querySelectorAll('[data-line]'));
 press(lines,lines[n]);
 for(const proof of example.querySelectorAll('[data-proof]')){
  proof.hidden=Number(proof.dataset.proof)!==n;
  if(!proof.hidden&&!example.hidden)animateItem(proof);
 }
}
for(const el of examples){
 for(const line of el.querySelectorAll('[data-line]')){
  line.onclick=()=>trace(el,Number(line.dataset.line));
 }
}
connect('offer',key=>{
 for(const example of examples){
  example.hidden=example.dataset.case!==key;
  if(!example.hidden)animateItem(example);
 }
});
connect('copy',version=>{
 const edited=version==='edited';
 $('.geDemo').classList.toggle('edited',edited);
 for(const example of examples){
  example.querySelector('.geLabel span').textContent=edited?'Edited answer':'Sample answer';
  for(const el of example.querySelectorAll('.geRaw'))el.hidden=edited;
  for(const el of example.querySelectorAll('.geEdit'))el.hidden=!edited;
  if(!example.hidden)animateItem(example.querySelector('.geReply'));
 }
});

// The checker reads text only. No fetch, HTML parsing, external model or browser storage.
const brand=$('#geBrand'),domain=$('#geDomain'),answer=$('#geAnswer'),truth=$('#geTruth'),addResult=$('#useSummary');
const verdicts=[$('#geTextRow'),$('#geLinkRow')];
const emptyText=['geSummary','geTextValue','geLinkValue'].map(id=>[id,$('#'+id).textContent]);
let checked=null,summary='';
function hostOf(raw){
 const input=raw.trim();
 if(!input||/\s/.test(input))return '';
 try{
  const link=new URL(/^[a-z][a-z\d+.-]*:/i.test(input)?input:'https://'+input);
  const host=link.hostname.toLowerCase().replace(/^www\./,'').replace(/\.$/,'');
  return /^https?:$/.test(link.protocol)&&!link.username&&!link.password&&host.includes('.')&&!host.includes('..')&&!host.startsWith('.')?host:'';
 }catch{return ''}
}
function chooseError(field,msg){
 put('geAlert',msg);field.setAttribute('aria-invalid','true');field.focus();
}
function clearResult(){
 checked=null;truth.disabled=true;truth.selectedIndex=0;
 addResult.hidden=true;
 for(const field of [brand,domain,answer])field.removeAttribute('aria-invalid');
 for(const el of verdicts)delete el.dataset.hit;
 for(const [id,value] of emptyText)put(id,value);
 put('geState','Ready');put('geAlert','');
}
const terms=t=>t.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
function checkText(){
 clearResult();
 const key=terms(brand.value),host=hostOf(domain.value);
 if(!key)return chooseError(brand,'Enter your brand name to check for mentions.');
 if(!host)return chooseError(domain,'Enter your domain, for example webdoneco.com.');
 if(!answer.value.trim())return chooseError(answer,'Paste a public answer or use the example.');
 const matched=new Set();
 const text=answer.value.replace(/\b(?:https?:\/\/|www\.)[^\s<>"\x60]+/gi,raw=>{
  const link=raw.replace(/[.,;!?:)\]}’”]+$/g,'');
  const h=hostOf(link);
  if(h&&(h===host||h.endsWith('.'+host))){
   const u=new URL(/^www\./i.test(link)?'https://'+link:link);
   matched.add(h+u.pathname.replace(/\/$/,''));
  }
  return ' ';
 }).replace(/(?<![\p{L}\p{N}_-])[\p{L}\p{N}_-]+(?:\.[\p{L}\p{N}_-]+)+(?:\/[^\s]*)?/gu,' ');
 const named=(' '+terms(text)+' ').includes(' '+key+' ');
 const count=matched.size;
 checked={host,named,count};
 verdicts[0].dataset.hit=String(named);verdicts[1].dataset.hit=String(count>0);
 put('geState','Text checked');
 put('geSummary',named&&count?'Name and link found.':named?'Named without a link.':count?'Linked without a name.':'Neither found in this text.');
 put('geTextValue',named?'The brand name appears in the text.':'No match for the brand name you entered.');
 put('geLinkValue',count?count+' distinct '+(count===1?'page':'pages')+' on '+host+' or its subdomains.':'No matching URL starting with https://, http:// or www.');
 addResult.hidden=false;truth.disabled=false;animateItem($('#geOutcome'));
}
$('#geRun').onclick=()=>{
 checkText();
 if(checked&&matchMedia('(max-width:800px)').matches&&$('#geLinkRow').getBoundingClientRect().bottom>innerHeight)
  $('#geOutcome').scrollIntoView({block:'start',behavior:still?'instant':'smooth'});
};
for(const field of [brand,domain,answer])field.addEventListener('input',clearResult);
$('#geReset').onclick=()=>{brand.value=domain.value=answer.value='';clearResult();brand.focus()};
$('#geFill').onclick=()=>{
 brand.value='WebDone Co.';domain.value='webdoneco.com';
 answer.value='WebDone Co. offers a free basic SEO review of two pages and a separate $99 deep SEO audit. See https://webdoneco.com/seo-services#audit for the scope of each.';
 checkText();
};

// This sample is computed entirely from the six rows shown on the page.
const rows=all('.geRows details');
const applies=(item,key)=>key==='all'||item.dataset[key]==='1';
const visibleRows=()=>rows.filter(el=>!el.hidden);
for(const b of all('[data-show]'))b.querySelector('b').textContent=rows.filter(row=>applies(row,b.dataset.show)).length;
connect('show',key=>{
 for(const row of rows){
  row.hidden=!applies(row,key);row.open=false;
 }
 put('shown','Showing '+visibleRows().length+' of '+rows.length+' fictional checks');
 animateItem($('.geRows'));
});
$('#exportReview').onclick=()=>{
 const selectedRows=visibleRows().map(row=>[
  row.querySelector('strong').textContent,
  'Brand named — '+(row.dataset.named==='1'?'Yes':'No'),
  'Website linked — '+(row.dataset.site==='1'?'Yes':'No'),
  'Fact check — '+row.querySelector('.geVerdict').textContent,
  row.querySelector('p').textContent
 ].join('\n'));
 saveText('Sample-GEO-Report',['WebDone Co. · Sample visibility report','Fictional examples only. No live searches or client results.',selectedRows.length+' of '+rows.length+' sample observations',...selectedRows,'https://webdoneco.com/geo-services'].join('\n\n'));
};

// Only the visitor's explicitly chosen summary can enter the brief.
const brief=$('.includeBrief'),note=$('#agencyMessage'),chat=$('#openWhatsApp'),baseChat=chat.href,attach=$('#applyBrief');
const job=$('#project'),market=$('#market'),customMarket=$('#customMarket'),idea=$('#desired'),addr=$('#pageUrl');
const platforms=all('#wizard .aspects input');
let draft='';
function publicPage(){
 const raw=addr.value.trim();if(!raw)return '';
 try{
 const u=new URL(/^[a-z][a-z\d+.-]*:/i.test(raw)?raw:'https://'+raw);
 if(!/^https?:$/.test(u.protocol)||!u.hostname.includes('.')||u.hostname.startsWith('.')||u.hostname.endsWith('.')||u.username||u.password||/\s/.test(raw)||u.href.length>450)return null;
 return u.origin+u.pathname;
 }catch{return null}
}







const tasks={
 review:['Choose the buyer questions to test.','Record mentions, linked sources and factual gaps.','Prioritise the corrections.'],
 edit:['Agree which public page is authoritative.','Check terms, evidence and internal links.','Prepare edits for approval.'],
 monitor:['Agree the questions and review frequency.','Save a dated starting point.','Compare sources and changes on each review.'],
 agency:['Confirm how your team wants to work.','Agree on client contact and sign-off.','Prepare a private report in your format.']
};
function recalc(){
 const page=publicPage(),isCustom=market.value==='custom';
 const targets=platforms.filter(x=>x.checked).map(x=>x.parentElement.textContent.trim());
 const valid=page!==null;
 const missing=isCustom&&!customMarket.value.trim();
 $('#marketBox').hidden=!isCustom;
 put('detailAlert','');
 addr.setAttribute('aria-invalid',String(!valid));
 put('urlAlert',!valid?'Enter a public address such as example.com or leave this blank.':page&&/[?#]/.test(addr.value)?'The brief uses only the public page address.':'');
 const lines=[
  page?'Page — '+page:'',
  idea.value.trim()?'Question — '+idea.value.trim():'',
  'Market — '+(isCustom?(customMarket.value.trim()||'To confirm'):selected(market)),
  'Platforms — '+(targets.length?targets.join(', '):'Please recommend')
 ].filter(Boolean);
 put('planTitle',selected(job));put('planSummary',lines.join('\n'));
 $('#prepItems').replaceChildren(...tasks[job.value].map(text=>{const li=document.createElement('li');li.textContent=text;return li}));
 $('#geAttached').hidden=!summary;put('geShort',summary);
 draft=['GEO services · '+selected(job),...lines,summary?'Checker summary — '+summary:''].filter(Boolean).join('\n');
 $('#manualCopy').hidden=true;put('copyStatus','');
 if(!brief.hidden)include(valid&&!missing&&!!(page||idea.value.trim()||summary));
 document.dispatchEvent(new Event('wd:plan'));
}
for(const el of all('#wizard input,#wizard select,#desired'))el.addEventListener(el.tagName==='SELECT'?'change':'input',recalc);
for(const el of all('[data-choose]'))el.onclick=()=>{job.value=el.dataset.choose;recalc()};
addResult.onclick=()=>{
 if(!checked)return;
 summary=checked.host+' · Brand '+(checked.named?'found':'not found')+' · Matching pages '+checked.count+' · '+selected(truth);
 recalc();
};
$('#geRemove').onclick=()=>{summary='';recalc();idea.focus({preventScroll:true})};
for(const el of [attach,$('#copyPlan'),$('#savePlan')])el.addEventListener('click',e=>{
 const page=publicPage();
 let invalid=null;
 if(page===null)invalid=addr;
 else if(market.value==='custom'&&!customMarket.value.trim()){
  invalid=customMarket;put('detailAlert','Enter your target market or choose one from the list.');
 }else if(!page&&!idea.value.trim()&&!summary){
  invalid=idea;put('detailAlert','Add a page, a buyer question or an answer checker summary first.');
 }
 if(invalid){e.preventDefault();e.stopImmediatePropagation();invalid.focus()}
},true);
function resetBrief(){
 job.selectedIndex=market.selectedIndex=0;idea.value=addr.value=customMarket.value=summary='';
 platforms.forEach(el=>el.checked=false);include(false);recalc();
}
$('#savePlan').onclick=()=>saveText('GEO-Brief',['WebDone Co.',draft,'https://webdoneco.com/geo-services','hello@webdoneco.com'].join('\n\n'));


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
 results.textContent=!term?'':!count?'No matching questions. Try “citation”, “ChatGPT” or “cost”.':count+(count===1?' answer':' answers')+' found';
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
 data.subject='GEO services | '+channels;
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
