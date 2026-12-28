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



// Each sample is fictional. No visitor site is contacted or scored.
const modes=all('[data-audit]'),tabs=all('[data-tab]'),reports=all('[data-result]');
const plans={
 basic:{name:'Basic SEO audit',cost:'Free',button:'Request free audit',scope:'Your homepage, one priority page and a short list of next steps.'},
 deep:{name:'Deep SEO audit',cost:'$99 USD',button:'Request $99 audit',scope:'Technical checks, keyword and competitor research and a 30-day plan. One payment after scope confirmation.'}
};
const pickReport=$('#auReportPick');
function showReport(idx){
 const mode=idx<3?'basic':'deep';
 modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.audit===mode)));
 tabs.forEach((b,i)=>{
   b.hidden=(i<3)!==(idx<3);
   b.setAttribute('aria-pressed',String(i===idx));
   reports[i].hidden=i!==idx;
   reports[i].toggleAttribute('data-print',!b.hidden);
 });
 $('#auIndex').textContent='0'+(idx%3+1)+' / 03';
 $('.auPageNo i').style.width=((idx%3+1)*100/3)+'%';
 $('#auRailTitle').textContent=mode==='basic'?'Free audit findings':'Deep audit findings';
 pickReport.dataset.pick=mode;
 pickReport.querySelector('span').textContent=plans[mode].button;
}
modes.forEach(b=>b.onclick=()=>showReport(b.dataset.audit==='basic'?0:3));
tabs.forEach((b,i)=>b.onclick=()=>showReport(i));
for(const el of all('.auMode,#auTabs,#auPrint,.auTypes,#auStart'))el.hidden=false;
showReport(0);
$('#auPrint').onclick=()=>window.print();

const types=all('[data-kind]'),routes=all('[data-route]'),focus=$('#auFocus');
function suggest(i){
 types.forEach((t,j)=>{t.setAttribute('aria-pressed',String(i===j));routes[j].hidden=i!==j});
 const destination=$('#auDestination');
 destination.replaceChildren(types[i].querySelector('svg').cloneNode(true),' '+focus.options[i+1].dataset.label);
}
types.forEach((t,i)=>t.onclick=()=>suggest(i));
const form=$('#auForm'),send=$('#auSend'),status=$('#auStatus'),site=$('#auSite'),entry=$('#auEntry');
const production=['webdoneco.com','www.webdoneco.com'].includes(location.hostname);
const preview='Preview only. This form won’t send a message.';
const invalid='Enter a public website such as example.com or example.com/services.';
const sendIcon=send.querySelector('svg').cloneNode(true);
let busy=false;

function publicPage(value){
 const raw=value.trim();
 if(!raw||raw.length>450||/[\s\\<>]/.test(raw)||(/^[a-z][a-z0-9+.-]*:/i.test(raw)&&!/^https?:\/\//i.test(raw)))return '';
 try{
   const u=new URL(/^https?:\/\//i.test(raw)?raw:'https://'+raw);
   const host=u.hostname,labels=host.split('.');
   if(!/^https?:$/.test(u.protocol)||u.username||u.password||u.port||u.href.length>600||host.length>253||labels.length<2||labels.some(l=>!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(l))||!/^(?:[a-z]{2,63}|xn--[a-z0-9-]+)$/i.test(labels.at(-1))||/\.(local|lan|localhost|internal|invalid|test|example|home|onion)$/i.test(host))return '';
   return u.origin+u.pathname;
 }catch{return ''}
}
function siteSummary(){
 const url=publicPage(site.value);
 $('#auSelectedURL').textContent=url?url.replace(/^https?:\/\//,''):'';
 $('#auReviewSites').hidden=!url;
}
function renderPlan(){
 const plan=plans[form.elements.audit.value];
 $('#auSelection').textContent=plan.name;
 $('#auAmount').textContent=plan.cost;
 $('#auSummary').textContent=plan.scope;
 send.replaceChildren(plan.button+' ',sendIcon.cloneNode(true));
 siteSummary();
}
function dirty(){
 if(busy)return;
 for(const field of form.querySelectorAll('input,textarea,select'))field.setCustomValidity('');
 send.disabled=false;
 status.textContent=production?'':preview;status.dataset.state='';
 renderPlan();
}
function choose(type){
 if(busy)return;
 form.elements.audit.value=type;dirty();
 document.dispatchEvent(new Event('wd:plan'));
}
const stacked=matchMedia('(max-width:960px)');
function openRequest(fromURL=false){
 if(location.hash!=='#enquire')history.pushState(null,'','#enquire');
 const compact=stacked.matches;
 (compact?form:$('#enquire')).scrollIntoView({behavior:still?'instant':'smooth',block:'start'});
 (fromURL&&!compact?form.elements.name:form).focus({preventScroll:true});
}
for(const a of all('a[data-pick],#auUse'))a.addEventListener('click',e=>{
 if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
 if(a.dataset.pick)choose(a.dataset.pick);
 if(stacked.matches){e.preventDefault();openRequest()}
});
$('#auUse').onclick=()=>{
 if(busy)return;
 focus.selectedIndex=types.findIndex(b=>b.getAttribute('aria-pressed')==='true')+1;
 dirty();
};
focus.onchange=()=>{if(focus.selectedIndex>0)suggest(focus.selectedIndex-1)};
entry.oninput=()=>{$('#auError').textContent='';entry.removeAttribute('aria-invalid')};
$('#auStart').onsubmit=e=>{
 e.preventDefault();
 if(busy)return;
 const url=publicPage(entry.value);
 if(!url){
   entry.setAttribute('aria-invalid','true');entry.focus();$('#auError').textContent=invalid;
   return;
 }
 entry.value=site.value=url;
 choose('basic');
 openRequest(true);
};
function lock(value){
 busy=value;
 for(const f of form.querySelectorAll('input:not([type=hidden]),textarea,select'))f.disabled=value;
 for(const f of $('#auStart').elements)f.disabled=value;
}
form.addEventListener('input',dirty);
form.onsubmit=async ev=>{
 ev.preventDefault();
 if(send.disabled||busy||form.elements.botcheck.checked)return;
 const fields=form.elements,choice=fields.audit.value,plan=plans[choice];
 const name=fields.name.value.trim(),email=fields.email.value.trim(),url=publicPage(site.value);
 const raw=fields.whatsapp.value.trim(),phone=raw.replace(/[\s().-]/g,'').replace(/^00/,'+');
 const message=fields.message.value.trim();
 site.setCustomValidity(url?'':invalid);
 fields.name.setCustomValidity(name?'':'Please enter your name.');
 fields.email.setCustomValidity(email||raw?'':'Enter your email, WhatsApp number or both.');
 fields.whatsapp.setCustomValidity(!raw||/^\+[1-9]\d{6,14}$/.test(phone)?'':'Include your country code, e.g. +44 7700 900000.');
 if(!form.reportValidity())return;
 site.value=url;siteSummary();
 const channels=[email&&'Email',phone&&'WhatsApp'].filter(Boolean).join(' and ');
 const data=Object.fromEntries(new FormData(form));
 data.name=name;
 if(email)data.email=email;else delete data.email;
 if(phone)data.whatsapp=phone;else delete data.whatsapp;
 data.preferred_reply=channels;
 data.subject=plan.name+' request · '+plan.cost+' | WebDone Co.';
 data.audit=plan.name+' · '+plan.cost;
 data.site=url;
 data.priority_page=focus.value||'Help me choose a page';
 data.message=[data.audit,url,data.priority_page,message].filter(Boolean).join('\n\n');
 if(!production){
   status.textContent='Preview only. '+plan.name+' · '+channels+' included. Nothing was sent.';
   return;
 }
 lock(true);send.disabled=true;send.textContent='Sending…';status.textContent='Sending your request…';
 const controller=new AbortController(),limit=setTimeout(()=>controller.abort(),18000);
 try{
   const reply=await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data),signal:controller.signal});
   if(!reply.ok||!(await reply.json()).success)throw new Error('No confirmation');
   form.reset();fields.audit.value=choice;entry.value='';renderPlan();suggest(0);
   send.textContent='Request sent';
   status.dataset.state='success';status.textContent='Thank you. We received your '+plan.name.toLowerCase()+' request. We’ll confirm scope and timing '+(email&&phone?'by email or WhatsApp':phone?'on WhatsApp':'by email')+'.';
   document.dispatchEvent(new Event('wd:lead'));
 }catch{
   status.dataset.state='error';status.textContent='We couldn’t confirm delivery. Please try again or email hello@webdoneco.com. Your draft is still here.';
   renderPlan();send.disabled=false;
 }finally{clearTimeout(limit);lock(false)}
};
form.noValidate=true;form.hidden=false;dirty();

// Freeze the illustration when it is off screen or the visitor pauses motion.
const art=$('.auArt');
if('IntersectionObserver' in window)new IntersectionObserver(([e])=>art.classList.toggle('auOut',!e.isIntersecting)).observe(art);
})();
