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
const motionAreas=all('.devHero,.tech,#demo,#delivery,.partnerLine,#vitals,#platforms');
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
 $('#howChat').hidden=!on;
 chat.href=on?baseChat+'?text='+encodeURIComponent('Hello WebDone Co., I’d like to discuss this project.\n\n'+draft):baseChat;
 chat.querySelector('span').textContent=on?'Review brief in WhatsApp':'Chat on WhatsApp';
 attach.firstChild.textContent=on?'Review my enquiry ':'Add brief to enquiry ';
 document.dispatchEvent(new Event('wd:plan'));
}



// The comparison models only the time to transfer two known files. The full PNG is never requested.
const race=$('.race'),lanes=all('.lane'),start=$('#runRace'),sizes=[Number(race.dataset.original),Number(race.dataset.compressed)];
let mbps=6,finishers=[],demoRan=false,inPlay=false;
const seconds=()=>sizes.map(n=>8*n/(1e6*mbps));
function completeRace(done){
 finishers.forEach(t=>clearTimeout(t));finishers=[];
 inPlay=false;
 lanes.forEach(l=>l.classList.remove('loadingFile'));
 start.querySelector('span').textContent=demoRan?'Replay':'Run comparison';
 start.setAttribute('aria-label',demoRan?'Replay comparison':'Run comparison');
 $('#raceSummary').textContent=(done?'Complete · ':'Estimated transfer time at ')+mbps+' Mbps';
}
function runRace(){
 if(inPlay){completeRace(false);return}
 completeRace(false);
 demoRan=true;inPlay=true;
 start.querySelector('span').textContent='Show result';
 start.setAttribute('aria-label','Show result');
 $('#raceSummary').textContent='Simulating a '+mbps+' Mbps connection';
 const times=seconds();
 lanes.forEach((lane,i)=>{
   lane.style.setProperty('--duration',times[i]+'s');
   lane.classList.add('loadingFile');
   finishers.push(setTimeout(()=>lane.classList.remove('loadingFile'),times[i]*1000));
 });
 finishers.push(setTimeout(()=>completeRace(true),times[0]*1000+20));
}
function rate(n){
 mbps=Number(n);
 completeRace(false);
 const times=seconds();
 times.forEach((s,i)=>lanes[i].querySelector('output').textContent=s.toFixed(2)+' s');
 $('#savedTime').textContent=(times[0]-times[1]).toFixed(2)+' s saved';
 if(!still)runRace();
}
connect('rate',rate);
start.onclick=runRace;
document.addEventListener('wd:motion',()=>{if(still&&inPlay)completeRace(false)});
if('IntersectionObserver' in window){
 const runningDemo=new IntersectionObserver(entries=>{
  if(entries[0].isIntersecting){
   if(!still&&!demoRan&&!document.hidden)runRace();
   runningDemo.disconnect();
  }
 },{threshold:.42});
 runningDemo.observe($('.raceGrid'));
}
connect('platform',slug=>{
 all('.stackPanel').forEach(p=>{p.hidden=p.dataset.view!==slug;if(!p.hidden)animateItem(p)});
});

// Core Web Vitals are separate from the lab test. Only read numeric metrics, never render report HTML.
const fields=all('.scoreFields input'),file=$('#lFile'),readTitle=$('#readTitle'), readAction=$('#readAction'),addData=$('#useData');
const definitions=[
 {name:'LCP',unit:' s',target:2.5,limit:4,issue:'images',fix:'Find the largest image or block of text in the initial view. Check the server wait and how soon the browser starts loading that content.'},
 {name:'INP',unit:' ms',target:200,limit:500,issue:'taps',fix:'Try the slow menu or cart action on a phone. Look for long scripts and expensive work before the screen can update.'},
 {name:'CLS',unit:'',target:.1,limit:.25,issue:'shift',fix:'Watch for moving buttons. Check image dimensions, font changes and late banners, especially above the first action.'}
];
let device='mobile',reading=null,attached=null,readingMode='field',fileRun=0;
function freshInput(){
 fileRun++;
 fields.forEach(x=>x.value='');
 file.value='';readingMode='field';
 $('#kindLabel').textContent='Real user data';
}
function viewReading(state,title,copy){
 $('#readState').textContent=state;
 readTitle.textContent=title;readAction.textContent=copy;
 addData.hidden=!reading;
}
function markFields(){
 fields.forEach(x=>x.setAttribute('aria-invalid',String(!x.validity.valid||x.valueAsNumber>1000000)));
}
function describe(raw,kind){
 if(attached){detachResults();updatePlan()}
 reading=null;
 const flags=$('#metricFlags');flags.replaceChildren();
 if(kind==='field'&&fields.some(f=>f.getAttribute('aria-invalid')==='true')){
  viewReading('Please check your figures','Enter a valid number.','Use a value between 0 and 1,000,000. Leave any missing values blank.');return;
 }
 const records=[];
 for(let i=0;i<raw.length;i++){
  const value=raw[i],d=definitions[i];if(!Number.isFinite(value)||value<0)continue;
  const level=value<=d.target?0:value<=d.limit?1:2;
  const text=d.name+' '+Number(value.toFixed(5))+d.unit;
  const elem=document.createElement('span');
  elem.textContent=text+' · '+['Good','Improve','Poor'][level];elem.className='grade'+level;flags.append(elem);
  records.push({d,text,level});
 }
 if(!records.length){
  viewReading('Ready to check','Start with any one value.','You’ll get a suggested first check for the figures you enter here.');return;
 }
 const lab=kind==='lab',sample=kind==='sample';
 const top=records.slice().sort((a,b)=>b.level-a.level)[0];
 const screen=device==='mobile'?'Mobile':device==='desktop'?'Desktop':'Device unspecified';
 const label=sample?'Example only':lab?'Lighthouse lab test':'Entered field data';
 if(!sample)reading={device,issue:top.level?top.d.issue:'',summary:[label,screen,records.map(r=>r.text).join(', ')].join(' · ')};
 const state=label+' · '+screen;
 const hint=lab?' Lab values are a guide only. This file does not measure real user INP.':records.length<3?' Only the entered metrics are shown.':'';
 if(top.level){
  viewReading(state,'Check '+top.d.name+' first.',top.d.fix+hint);
 }else{
  viewReading(state,records.length===1?'Within the target.':'Within the targets shown.','Check your busiest customer journey on the other device type as well.'+hint);
 }
}
function userFigures(){
 markFields();
 describe(fields.map(x=>x.valueAsNumber),readingMode);
}
function clearReading(){
 freshInput();userFigures();
}
function switchTo(mode){
 device=mode;setPressed('device',mode);clearReading()
}
connect('device',mode=>{if(device!==mode||readingMode!=='field')switchTo(mode)});
$('#clearData').onclick=()=>switchTo(device||'mobile');
$('#exampleData').onclick=()=>{
 switchTo('mobile');readingMode='sample';$('#kindLabel').textContent='Sample figures';
 fields.forEach((f,i)=>f.value=[3.2,180,.06][i]);userFigures();
};
fields.forEach(f=>{
 f.addEventListener('beforeinput',()=>{
   if(readingMode==='sample'){fields.forEach(x=>{if(x!==f)x.value=''});readingMode='field';}
 });
 f.oninput=()=>{
  if(readingMode==='sample')fields.forEach(x=>{if(x!==f)x.value=''});
  fileRun++;readingMode='field';$('#kindLabel').textContent='Real user data';file.value='';
  if(!device){device='mobile';setPressed('device',device)}
  userFigures();
 };
});
$('label[for="lFile"]').onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();file.click()}};
file.onchange=async()=>{
 const item=file.files?.[0];if(!item)return;
 clearReading();const id=fileRun;
 function bad(copy){viewReading('File not read','Try another report.',copy)}
 if(item.size>12*1024*1024){bad('Choose a JSON file under 12 MB or enter the field values above.');return}
 try{
  const json=JSON.parse(await item.text());
  if(fileRun!==id)return;
  const lab=json?.lighthouseResult||json, audits=lab?.audits;
  const lcp=audits?.['largest-contentful-paint']?.numericValue, cls=audits?.['cumulative-layout-shift']?.numericValue;
  const ok=n=>Number.isFinite(n)&&n>=0&&n<=1000000;
  if(!lab?.lighthouseVersion||!audits||(!ok(lcp)&&!ok(cls)))throw Error('missing measurements');
  readingMode='lab';
  device=[lab.configSettings?.formFactor,lab.configSettings?.emulatedFormFactor].find(x=>['mobile','desktop'].includes(x))||'';
  setPressed('device',device);$('#kindLabel').textContent='Lighthouse lab';
  describe([ok(lcp)?lcp/1000:null,null,ok(cls)?cls:null],'lab');
 }catch{
  if(fileRun===id)bad('Open a Lighthouse performance report saved as JSON, or enter the real user figures above.');
 }
};

// Build a local plan. The public URL and selected figures go into a draft only after an explicit click.
const brief=$('.includeBrief'),note=$('#agencyMessage'),chat=$('#openWhatsApp'),baseChat=chat.href,attach=$('#applyBrief');
const pageUrl=$('#pageUrl'),siteType=$('#siteType'),deviceType=$('#deviceType'),jobs=$('#jobType'),symptoms=all('[name=symptom]');
let draft='',tasks=[];
const checks={
 images:'Check the size and priority of the first screen’s main image and fonts.',
 taps:'Trace the slow tap and the scripts that delay the next screen update.',
 shift:'Check reserved space for banners, fonts and product images.',
 checkout:'Test the journey from selecting an item to reaching checkout.',
 server:'Separate the initial server wait from browser download time.'
};
const siteChecks={
 wp:'Review theme assets, page builder styles, plugins and form delivery.',
 woo:'Check product and cart requests, cache exclusions and basket updates.',
 shopify:'Check theme sections, app embeds and the first product photo.',
 custom:'Inspect route scripts, repeated API requests and rendering work.',
 other:'Identify the platform, hosting limits and third-party scripts.'
};
function address(value){
 const t=value.trim();
 if(!t)return '';
 if(/[\s\\]/.test(t)||(/^[\w.+-]+:/.test(t)&&!/^https?:\/\//i.test(t)))return null;
 try{
  const u=new URL(/^https?:\/\//i.test(t)?t:'https://'+t);
  if(!u.hostname.includes('.')||u.username||u.password||!['https:','http:'].includes(u.protocol)||!/^([a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z][a-z0-9-]+$/i.test(u.hostname)||/\.(?:internal|localhost|local|invalid)$/i.test(u.hostname))return null;
  return u.origin+u.pathname;
 }catch{return null}
}
function recalc(){
 const url=address(pageUrl.value);
 const bad=url===null;
 $('#urlInfo').textContent=bad?'Enter a public web address such as example.com or leave this blank.':'Only the public address and path will appear. Query strings and fragments are removed.';
 pageUrl.setAttribute('aria-invalid',String(bad));
 for(const el of [$('#savePlan'),$('#copyPlan')])el.disabled=bad;
 attach.setAttribute('aria-disabled',String(bad));
 if(bad&& !brief.hidden)include(false);
 const picked=symptoms.filter(el=>el.checked);
 const fixes=picked.map(el=>el.value).filter(x=>x!=='unsure');
 const what=picked.map(el=>el.nextElementSibling.textContent.trim()).join(', ')||'Not sure yet';
 const suggestion=jobs.value==='unsure'?(fixes.length?'fix':'audit'):jobs.value;
 const kind={audit:'Speed audit',fix:'Hands-on fixes',care:'Ongoing care'}[suggestion];
 const site=siteType.selectedOptions[0].textContent,screen=deviceType.value==='both'?'Mobile and desktop':deviceType.selectedOptions[0].textContent;
 const last={audit:'Prioritize the findings and document how to retest each change.',fix:'Retest the chosen action after changes on a staging copy.',care:'Agree a check after key updates and a review schedule.'}[suggestion];
 tasks=[...fixes.map(x=>checks[x]),siteChecks[siteType.value],last];
 if(!fixes.length)tasks.unshift('Record a baseline and identify which part of the page takes longest.');
 const details=[site,screen,what].join(' · ');
 $('#planTitle').textContent=kind;
 $('#planSummary').textContent=[details,url].filter(Boolean).join('\n');
 $('#prepItems').replaceChildren(...tasks.map(t=>{
  const li=document.createElement('li');li.textContent=t;return li;
 }));
 $('.attachedResult').hidden=!attached;
 $('#metricNote').textContent=attached?.summary||'';
 draft=['Website speed optimization',url,'Platform — '+site,'Devices — '+screen,'Issue — '+what,(jobs.value==='unsure'?'Suggested scope — ':'Requested scope — ')+kind,attached?.summary,'','Checks to discuss',...tasks.map(t=>'• '+t)].filter(Boolean).join('\n');
 $('#copyStatus').textContent='';$('#manualCopy').hidden=true;
 if(!brief.hidden)include(true);
}
function updatePlan(){recalc();document.dispatchEvent(new Event('wd:plan'))}
function chooseIssue(k){
 symptoms.forEach(el=>el.checked=el.value===k)
}
symptoms.forEach(el=>el.onchange=()=>{
 if(el.checked){
  if(el.value==='unsure')chooseIssue('unsure');
  else $('[value="unsure"][name="symptom"]').checked=false;
 }
 updatePlan();
});
for(const el of [siteType,deviceType,jobs])el.onchange=updatePlan;
pageUrl.oninput=updatePlan;
pageUrl.onblur=()=>{const safe=address(pageUrl.value);if(safe)pageUrl.value=safe};
all('[data-site],[data-help],[data-issue]').forEach(a=>a.onclick=e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
 if(a.dataset.site)siteType.value=a.dataset.site;
 if(a.dataset.issue)chooseIssue(a.dataset.issue);
 if(a.dataset.help)jobs.value=a.dataset.help;
 updatePlan();
});
addData.onclick=()=>{
 if(!reading)return;
 attached={...reading};
 if(attached.device)deviceType.value=attached.device;
 if(attached.issue){
  $('[value="unsure"][name="symptom"]').checked=false;
  $('[name="symptom"][value="'+attached.issue+'"]').checked=true;
 }
 updatePlan();addData.textContent='Results added · View plan';
};
function detachResults(){
 attached=null;addData.textContent='Add results to my plan';
}
$('#unlinkData').onclick=()=>{detachResults();updatePlan()};
function resetBrief(){
 siteType.selectedIndex=deviceType.selectedIndex=jobs.selectedIndex=0;
 pageUrl.value='';chooseIssue('');detachResults();include(false);recalc();
}
$('#savePlan').onclick=()=>{
 const fileUrl=URL.createObjectURL(new Blob([['WebDone Co.',draft,'https://webdoneco.com/speed-optimization','hello@webdoneco.com'].join('\n\n')],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');a.href=fileUrl;a.download='WebDone-Co-Speed-Brief.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(fileUrl),15000);
};
attach.addEventListener('click',e=>{if(address(pageUrl.value)===null){e.stopImmediatePropagation();e.preventDefault();pageUrl.focus()}},true);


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
 results.textContent=!term?'':!count?'No matching questions. Try “cost”, “mobile” or “checkout”.':count+(count===1?' answer':' answers')+' found';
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
 data.subject='Website speed optimization | '+channels;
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
