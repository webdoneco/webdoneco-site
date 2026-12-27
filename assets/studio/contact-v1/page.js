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


// The same header and keyboard behaviour as our service pages.
const hero=$('.devHero');
if('IntersectionObserver' in window){
 new IntersectionObserver(([entry])=>hero.classList.toggle('running',entry.isIntersecting)).observe(hero);
}else hero.classList.add('running');

const form=$('#quoteForm'),fields=$('#ctEdit'),send=$('#ctSubmitBtn'),status=$('#ctFormMsg');
const message=$('#ctMessage'),email=$('#ctEmail'),phone=$('#ctPhone'),topic=$('#ctServiceArea');
const timeline=$('#ctTimeline'),more=$('#ctMore'),panels=all('[data-service-panel]');
const side=$('.ctAside'),dialog=$('#ctDialog'),draft=$('#ctDraft'),copy=$('#ctCopy');
const preference=$('#ctPreferred'),use=$('#ctUse'),sample=$('#ctSample'),feedback=$('#ctSampleStatus');
const samples={
 'web-development':sample.textContent,
 'seo-services':'I’d like more enquiries from search. Could you review my website and suggest which service pages or technical issues to focus on first?',
 fix:'Something on my website has stopped working. Can you check the affected page and let me know what a repair would involve?',
 'white-label':'We need a delivery partner for an agency project. Can we discuss the scope, private reviews and a handover under our brand?'
};
let example='web-development',beforePlatform=null;
function updateSampleAction(){
 const existing=message.value.trim();
 const append=existing&&!existing.includes(sample.textContent);
 const long=append&&message.value.length+2+sample.textContent.length>message.maxLength;
 use.querySelector('span').textContent=long||existing&&!append?'Return to form':append?'Add to draft':'Use in form';
 use.disabled=fields.disabled;
 feedback.textContent=long?'Your draft is close to the limit. Shorten it before adding more.':'';
}
function chooseExample(key){
 example=key;
 sample.textContent=samples[key];
 for(const btn of all('[data-example]'))btn.setAttribute('aria-pressed',String(btn.dataset.example===key));
 $('#ctExampleCopy span').textContent='Copy text';
 updateSampleAction();
}
const production=['webdoneco.com','www.webdoneco.com'].includes(location.hostname);
const labels={
 'web-development':['Who is the site for?','What should a visitor be able to do?'],
 'seo-services':['Which page matters most?','What do buyers search for, and where?'],
 'crm-solutions':['Where do new leads come from?','What happens after someone gets in touch?'],
 'online-tools':['Who will use the product?','What is the first task they need to finish?'],
 'pos-software':['How many locations need the system?','What do you sell and how do you record sales?'],
 'paid-ads':['What are you promoting and where?','What counts as a useful result?'],
 automation:['What do you repeat by hand?','Which tools should share information?'],
 speed:['Which page feels slow?','Is it worse on a particular device?'],
 care:['What platform is your site on?','What do you need us to look after?'],
 'white-label':['What should we deliver for your team?','When is the first client review?'],
 'not-sure':['What are you hoping to achieve?','What is making that difficult today?'],
 geo:['Which brand or product should we check?','What did the AI answer get wrong?'],
 aeo:['What question do your buyers ask?','Which page has the current answer?'],
 local:['Which places do you serve?','Which local services matter most?'],
 fix:['What went wrong and on which page?','When did you first notice it?'],
 bot:['Who should the bot reply to?','Which task or alert should it handle?']
};
const groupFor={wordpress:'web-development',shopify:'web-development',wix:'web-development',custom:'web-development',local:'seo-services',aeo:'seo-services',geo:'seo-services',bot:'automation',fix:'care'};
const platformFor={wordpress:'WordPress',shopify:'Shopify',wix:'Wix',custom:'Custom coded website'};
const title=()=>topic.value?topic.selectedOptions[0].textContent:'Let’s decide together';
const current=()=>groupFor[topic.value]||topic.value||'not-sure';
const projectNames={saas:'online-tools',seo:'seo-services',speed:'speed',shop:'web-development',site:'web-development',care:'care',agency:'white-label',bot:'bot',ads:'paid-ads',ai:'automation'};
// The homepage script restores full projects. Short, predefined links can also select just a service.
const initial=new URLSearchParams(location.search).get('brief');
if(!topic.value&&Object.hasOwn(projectNames,initial))topic.value=projectNames[initial];
function showProject(){
 const choice=topic.value,area=current();
 for(const panel of panels){
  panel.hidden=panel.dataset.servicePanel!==area;
  for(const input of panel.querySelectorAll('input,select,textarea'))input.disabled=panel.hidden;
 }
 const platform=$('#ctWebPlatform');
 if(platformFor[choice]){
  if(beforePlatform===null)beforePlatform=platform.value;
  platform.value=platformFor[choice];
 }else if(beforePlatform!==null){platform.value=beforePlatform;beforePlatform=null}
 if(Object.hasOwn(samples,choice)||Object.hasOwn(samples,area))chooseExample(Object.hasOwn(samples,choice)?choice:area);
 platform.disabled=area!=='web-development'||!!platformFor[choice];
 if(!$('#ctBrief').hidden&&topic.value!==imported)$('#ctBrief').hidden=true;
 const hints=labels[choice]||labels[area];
 $('#ctTips').replaceChildren(...hints.map(s=>{const li=document.createElement('li');li.textContent=s;return li}));
 $('#ctServiceTitle').textContent=title();
 message.placeholder=hints.join(' ');
}
const imported=topic.value;
function channel(){
 return [email.value.trim()&&'Email',phone.value.trim()&&'WhatsApp'].filter(Boolean).join(' and ');
}
function report(kind,text){status.dataset.state=kind;status.textContent=text}
const firstNote=$('#ctCopyNote').textContent;
function preview(){
 const brief=message.value.trim(),written=!!brief;
 $('#ctTipBox').hidden=written;
 $('#ctWritten').hidden=!written;
 $('#ctExtract').textContent=brief.slice(0,185)+(brief.length>185?'…':'');
 $('#ctWhen').textContent=timeline.value||'Open';
 const both=!!email.value.trim()&&!!phone.value.trim();
 $('#ctFirst').hidden=!both;
 preference.disabled=!both;
 if(!both)preference.value='';
 $('#ctHow').textContent=preference.value?preference.value+' first':channel()||'Your choice';
 updateSampleAction();
 $('#ctCopyNote').textContent=firstNote;
 copy.disabled=!written||fields.disabled;
 if(!brief){
  $('#ctBrief').hidden=true;
  message.classList.remove('wd-filled');
 }
 $('#ctIntro').hidden=false;
}
function change(e){
 if(fields.disabled)return;
 if(e.target===topic)showProject();
 if(e.target===email||e.target===phone){phone.setCustomValidity('');email.setCustomValidity('')}
 else if(e.target.setCustomValidity)e.target.setCustomValidity('');
 if(status.dataset.state==='success'){
  send.disabled=false;$('#ctBtnText').textContent='Send enquiry';
  $('#ctState').textContent='Draft';
 }
 report(production?'':'demo',production?'':'Preview only. This form won’t send a message.');
 preview();
 document.dispatchEvent(new Event('wd:plan'));
}
form.addEventListener('input',change);
form.addEventListener('change',e=>{if(e.target.tagName==='SELECT')change(e)});
function textSummary(){
 const list=[topic.value?title():'Project enquiry',message.value.trim()];
 // Only include project choices. No contact fields, routing data or tracking parameters.
 for(const input of more.querySelectorAll('input,select,textarea')){
  if(input.disabled||!input.value.trim()||['ctHearAbout','ctCompany'].includes(input.id))continue;
  list.push(input.closest('label').firstChild.textContent.trim()+' — '+input.value.trim());
 }
 return list.join('\n\n');
}
function closeDialog(){
 if(dialog.open)dialog.close();
 draft.value='';
}
function review(){
 draft.value=textSummary();
 $('#ctCopyFeedback').textContent='';
 if(!dialog.open)dialog.showModal();
}
$('#ctReview').onclick=review;
$('#ctClose').onclick=closeDialog;
dialog.addEventListener('close',()=>{draft.value=''});
async function copyText(text,el,fallback){
 try{
  await navigator.clipboard.writeText(text);
  el.textContent='Copied';
 }catch{fallback()}
}
copy.onclick=()=>copyText(textSummary(),$('#ctCopyNote'),()=>{review();draft.focus();draft.select();$('#ctCopyFeedback').textContent='Select and copy the text.'});
$('#ctCopyFull').onclick=()=>copyText(draft.value,$('#ctCopyFeedback'),()=>{draft.focus();draft.select();$('#ctCopyFeedback').textContent='Select and copy the text.'});
for(const btn of all('[data-copy-email]')){
 btn.hidden=false;
 btn.onclick=()=>copyText('hello@webdoneco.com',btn.nextElementSibling,()=>{
  const range=document.createRange(),selection=getSelection();
  range.selectNodeContents(btn.previousElementSibling);
  selection.removeAllRanges();selection.addRange(range);
  btn.nextElementSibling.textContent='Select and copy';
 });
}
for(const btn of all('[data-example]'))btn.onclick=()=>chooseExample(btn.dataset.example);
$('.ctSwitch').hidden=false;
$('.ctExampleActions').hidden=false;
$('#ctExampleCopy').onclick=()=>copyText(sample.textContent,$('#ctExampleCopy span'),()=>{
 const selection=getSelection(),range=document.createRange();
 range.selectNodeContents(sample);selection.removeAllRanges();selection.addRange(range);
 feedback.textContent='Select and copy the message.';
});
use.onclick=()=>{
 if(fields.disabled)return;
 const prior=message.value,addition=sample.textContent;
 const merged=prior.trim()?prior+'\n\n'+addition:addition;
 // Preserve an existing service selection and any work already typed or imported.
 if(!prior.includes(addition)&&merged.length<=message.maxLength){
  if(!topic.value){
   topic.value=example;
   topic.dispatchEvent(new Event('change',{bubbles:true}));
  }
  message.value=merged;
  message.dispatchEvent(new Event('input',{bubbles:true}));
 }
 message.focus({preventScroll:true});
 message.setSelectionRange(message.value.length,message.value.length);
 message.scrollIntoView({block:'center',behavior:'instant'});
};
function international(raw){
 const s=raw.trim().replace(/[\s().-]/g,'').replace(/^00/,'+');
 return /^\+[1-9]\d{6,14}$/.test(s)?s:'';
}
function isValid(){
 const name=$('#ctName'),address=email.value.trim(),number=phone.value.trim();
 name.setCustomValidity(name.value.trim()?'':'Please enter your name.');
 message.setCustomValidity(message.value.trim()?'':'Please add a question or a short description of the work.');
 email.setCustomValidity(address||number?'':'Enter an email, a WhatsApp number or both.');
 phone.setCustomValidity(number&&!international(number)?'Include the country code, for example +44 7700 900000.':'');
 if(more.querySelector(':invalid'))more.open=true;
 return form.reportValidity();
}
function payload(){
 const p=Object.fromEntries(new FormData(form));
 for(const key of Object.keys(p)){
  p[key]=p[key].trim();
  if(!p[key])delete p[key];
 }
 if(phone.value.trim()){
  p.phone=international(phone.value);p.whatsapp=p.phone;
 }
 if(platformFor[topic.value])p.web_platform=platformFor[topic.value];
 p.service_area=topic.value||'not-sure';
 p.service_requested=topic.value?title():'Help me decide';
 p.preferred_reply=channel();
 p.subject='WebDone Co. enquiry | '+p.service_requested+' | '+p.preferred_reply;
 return p;
}
form.addEventListener('submit',async e=>{
 e.preventDefault();
 if(fields.disabled||send.disabled||form.elements.botcheck.checked||!isValid())return;
 const data=payload();
 if(!production){
  report('demo','Preview only. '+data.preferred_reply+' '+(data.email&&data.phone?'are':'is')+' included. Nothing was sent.');
  return;
 }
 const caption=$('#ctBtnText');
 fields.disabled=true;copy.disabled=true;use.disabled=true;
 form.setAttribute('aria-busy','true');
 caption.textContent='Sending…';report('pending','Sending your enquiry…');
 const ctl=new AbortController(),limit=setTimeout(()=>ctl.abort(),18000);
 try{
  const result=await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data),signal:ctl.signal});
  if(!result.ok||!(await result.json()).success)throw new Error('Unconfirmed delivery');
  form.reset();more.open=false;closeDialog();
  showProject();preview();
  send.disabled=true;
  caption.textContent='Enquiry sent';$('#ctState').textContent='Sent';
  report('success','Thank you. We received your enquiry and will reply '+(data.reply_first?'by '+data.reply_first+' first':data.email&&data.phone?'by email or WhatsApp':data.email?'by email':'on WhatsApp')+'.');
  document.dispatchEvent(new Event('wd:lead'));
 }catch{
  caption.textContent='Send enquiry';
  report('error','We couldn’t confirm delivery. Your draft is still here. Please retry or use email or WhatsApp below.');
 }finally{
  clearTimeout(limit);
  fields.disabled=false;use.disabled=false;copy.disabled=!message.value.trim();
  form.removeAttribute('aria-busy');
 }
});
form.addEventListener('reset',()=>{beforePlatform=null;chooseExample('web-development')});
form.noValidate=true;
showProject();preview();
form.hidden=false;side.hidden=false;
if(!production)report('demo','Preview only. This form won’t send a message.');
window.addEventListener('pageshow',()=>{showProject();preview()});

})();
