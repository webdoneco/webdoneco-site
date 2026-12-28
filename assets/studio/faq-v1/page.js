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


// Featured questions stay still during keyboard focus and on reduced motion.
const cards=all('.fqSlides article'),deck=$('.fqDeck'),play=$('#fqPause');
let at=0,visible=true,paused=false,hover=false,frame;
function showCard(i){
 at=(i+cards.length)%cards.length;
 cards.forEach((c,j)=>c.hidden=j!==at);
 all('.fqMeter i').forEach((item,j)=>item.classList.toggle('current',j===at));
 $('#fqIndex').textContent='0'+(at+1)+' / 0'+cards.length;
}
function autoplay(){
 clearInterval(frame);
 play.hidden=still;
 play.setAttribute('aria-label',paused?'Play questions':'Pause questions');
 play.querySelector('use').setAttribute('href',paused?'#wd5-play':'#wd5-pause');
 if(visible&&!paused&&!still&&!document.hidden&&!hover&&!$('.fqSlides').contains(document.activeElement))
  frame=setInterval(()=>showCard(at+1),9000);
}
for(const [key,step] of [['Prev',-1],['Next',1]])$('#fq'+key).onclick=()=>{showCard(at+step);autoplay()};
play.onclick=()=>{paused=!paused;autoplay()};
deck.onpointerenter=e=>{if(e.pointerType==='mouse'){hover=true;autoplay()}};
deck.onpointerleave=()=>{hover=false;autoplay()};
deck.onfocusin=autoplay;deck.onfocusout=()=>setTimeout(autoplay,0);
if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{visible=e.isIntersecting;autoplay()}).observe(deck);
document.addEventListener('visibilitychange',autoplay);
document.addEventListener('wd:motion',autoplay);
$('.fqPager').hidden=false;showCard(0);autoplay();

// All answers are in the HTML. The query and draft stay in this tab.
const groups=all('.fqGroup'),rows=all('.fqGroup details'),tabs=all('[data-topic]'),picker=$('#fqTopic');
const heroSearch=$('#faqSearch'),filter=$('#fqFilter'),matches=$('#fqMatches'),expand=$('#fqExpand');
const qTitle=row=>row.querySelector('summary span').textContent;
const norm=t=>t.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const omit=new Set('a an do you your what whats are for is the of to my on does can i how it we will in and or me with much for this any there our need help about please'.split(' '));
const entries=rows.map(row=>({row,title:norm(qTitle(row)),alias:norm(row.dataset.keywords),answer:norm(row.querySelector('p').textContent)}));
let topic=groups[0].id,shown=[],needle='';
function lookup(q){
 const raw=norm(q).replace(/\bpoint of sale\b/g,'pos').replace(/\bnon disclosure agreement\b/g,'nda').split(' '),words=raw.filter(x=>x&&!omit.has(x)).map(x=>({websites:'website',sites:'site',prices:'price',pricing:'price',costs:'cost',audits:'audit',times:'time',building:'build',stores:'store',services:'service'}[x]||x));
 const has=(s,w)=>w.length<=2||['pos','crm','nda','seo','aeo','geo','ads','wix','uk','usa','uae','ai'].includes(w)
  ?(' '+s+' ').includes(' '+w+' '):s.includes(w);
 if(!words.length)return [];
 return entries.map(item=>{
  let score=0;
  for(const w of words){
   const n=has(item.title,w)?6:has(item.alias,w)?4:has(item.answer,w)?1:0;
   if(!n)return null;
   score+=n;
  }
  return {row:item.row,score};
 }).filter(Boolean).sort((a,b)=>b.score-a.score).map(x=>x.row);
}
function syncExpand(){
 const open=!!shown.length&&shown.every(r=>r.open);
 expand.disabled=!shown.length;
 expand.setAttribute('aria-expanded',String(open));
 expand.querySelector('span').textContent=open?'Collapse all':'Expand all';
}
function refresh(q='',category=topic){
 needle=q.trim();topic=needle?'all':category;
 if(heroSearch.value!==q)heroSearch.value=q;
 if(filter.value!==q)filter.value=q;
 picker.value=topic;
 tabs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.topic===topic)));
 shown=needle?lookup(needle):rows.filter(row=>topic==='all'||row.parentElement.id===topic);
 rows.forEach(row=>{row.hidden=!shown.includes(row);row.open=false});
 for(const group of groups)group.hidden=!group.querySelector('details:not([hidden])');
 const n=shown.length;
 $('#fqClear').hidden=!needle;
 $('#fqCount').hidden=!needle;
 $('#fqCount').textContent=n+(n===1?' answer':' answers')+' across all topics';
 $('#fqEmpty').hidden=n>0;
 $('.fqMore').hidden=topic==='all';
 if(topic!=='all'){
  const pos=groups.findIndex(g=>g.id===topic);
  const next=groups[(pos+1)%groups.length];
  $('#fqMore span').textContent='Next · '+next.querySelector('h3').textContent.trim();
  $('#fqMore').dataset.next=next.id;
 }
 syncExpand();
}
function position(el,focus){
 if(focus)focus.focus({preventScroll:true});
 el.scrollIntoView({block:'start',behavior:'instant'});
}
function goTo(id,push=false){
 const el=document.getElementById(id);
 const question=rows.includes(el);
 if(!el||(!question&&!groups.includes(el)&&id!=='answers'))return;
 if(question){
  refresh('',el.parentElement.id);
  el.open=true;
 }else if(id!=='answers')refresh('',id);
 matches.hidden=true;
 if(push&&location.hash!=='#'+id)history.pushState(null,'','#'+id);
 if(question)position(el,el.querySelector('summary'));
 else position($('#answers'));
}
function suggestions(){
 matches.replaceChildren();
 if(!needle){matches.hidden=true;return}
 const top=shown.slice(0,3);
 for(const row of top){
  const a=document.createElement('a');
  a.textContent=qTitle(row);a.href='#'+row.id;matches.append(a);
 }
 const tail=document.createElement('button');
 tail.type='button';tail.textContent=shown.length?'View all matching answers ('+shown.length+')':'No match. Ask our team';
 tail.onclick=()=>{
  matches.hidden=true;
  if(shown.length)goTo('answers',true);
  else location.hash='enquire';
 };
 matches.append(tail);matches.hidden=false;
}
function searchWith(input){
 refresh(input.value,'all');
 if(input===heroSearch)suggestions();
 else matches.hidden=true;
}
heroSearch.oninput=()=>searchWith(heroSearch);
heroSearch.onfocus=()=>{if(needle)suggestions()};
$('#fqFinder').onfocusout=e=>{if(e.relatedTarget&&!$('#fqFinder').contains(e.relatedTarget))matches.hidden=true};
document.addEventListener('click',e=>{
 if(!$('#fqFinder').contains(e.target))matches.hidden=true;
 const a=e.target.closest('a[href^="#"]');
 if(a&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.shiftKey&&a.hash===location.hash&&a.hash)goTo(a.hash.slice(1));
});
$('#fqFinder').onkeydown=e=>{if(e.key==='Escape'){matches.hidden=true;heroSearch.focus({preventScroll:true});matches.hidden=true}};
$('#fqSearchForm').onsubmit=e=>{
 e.preventDefault();matches.hidden=true;
 refresh(heroSearch.value,'all');goTo('answers',true);filter.focus({preventScroll:true});
};
filter.oninput=()=>searchWith(filter);
$('#fqClear').onclick=()=>{refresh('','all');filter.focus({preventScroll:true})};
$('#fqClearAll').onclick=()=>{refresh('','all');position($('#answers'),filter)};
function selectTopic(id){
 refresh('',id);
 if(id==='all'){
  history.replaceState(null,'','#answers');
  position($('#answers'));
 }else goTo(id,true);
}
for(const b of tabs)b.onclick=()=>selectTopic(b.dataset.topic);
picker.onchange=()=>selectTopic(picker.value);
$('#fqMore').onclick=()=>selectTopic($('#fqMore').dataset.next);
expand.onclick=()=>{
 const open=!shown.every(row=>row.open);
 for(const row of shown)row.open=open;
 syncExpand();
};
for(const row of rows)row.addEventListener('toggle',syncExpand);
for(const e of all('.fqControls,.fqTopics,.fqAnswerTools,#fqFinder'))e.hidden=false;
refresh();
function linked(){goTo(location.hash.slice(1))}
addEventListener('hashchange',linked);
if(location.hash)requestAnimationFrame(linked);

// Only the questions a visitor chooses will be included with their message.
const form=$('#fqForm'),status=$('#fqStatus'),send=$('#fqSend'),saved=new Set(),attached=$('#fqAttached');
const original=send.innerHTML,production=['webdoneco.com','www.webdoneco.com'].includes(location.hostname);
const preview='Preview only. This form won’t send a message.';
let busy=false;
function notes(){
 return saved.size?'Please advise on the following questions for my project.\n'+Array.from(saved,r=>'• '+qTitle(r)).join('\n'):'';
}
function syncSaved(){
 const n=saved.size;
 $('#fqAsk').hidden=n>0;$('#fqReview').hidden=!n;attached.hidden=!n;
 $('#fqReview span').textContent='Review questions ('+n+')';
 $('#fqOptional').hidden=!n;
 form.elements.message.required=!n;
 $('#fqList').replaceChildren();
 for(const row of rows){
  const mark=row.querySelector('[data-pin]'),yes=saved.has(row);
  row.querySelector('[data-follow]').hidden=!yes;
  mark.setAttribute('aria-pressed',String(yes));
  mark.querySelector('span').textContent=yes?'Added to enquiry':'Add to enquiry';
  mark.querySelector('use').setAttribute('href',yes?'#wd5-ok':'#wd5-bookmark');
 }
 for(const row of saved){
  const li=document.createElement('li'),remove=document.createElement('button');
  remove.type='button';remove.textContent='Remove';remove.setAttribute('aria-label','Remove '+qTitle(row));
  remove.onclick=()=>{saved.delete(row);syncSaved();dirty();($('#fqList button')||form.elements.message).focus({preventScroll:true})};
  li.append(qTitle(row),remove);$('#fqList').append(li);
 }
}
$('#fqDrop').onclick=()=>{saved.clear();syncSaved();dirty();form.elements.message.focus({preventScroll:true})};
for(const row of rows){
 const mark=row.querySelector('[data-pin]'),copy=row.querySelector('[data-copy]');
 mark.onclick=()=>{
  if(busy)return;
  if(saved.has(row))saved.delete(row);else saved.add(row);
  syncSaved();dirty();
  $('#fqNotice').textContent=saved.size+(saved.size===1?' question attached.':' questions attached.');
 };
 copy.onclick=async()=>{
  const link=location.origin+location.pathname+'#'+row.id;
  try{
   await navigator.clipboard.writeText(link);
   copy.querySelector('span').textContent='Link copied';
   $('#fqNotice').textContent='Question link copied.';
   setTimeout(()=>copy.querySelector('span').textContent='Copy link',2000);
  }catch{
   let output=row.querySelector('input');
   if(!output){
    output=document.createElement('input');output.readOnly=true;output.setAttribute('aria-label','Question link');
    row.querySelector('.fqAnswer').append(output);
   }
   output.value=link;output.select();
  }
 };
}
syncSaved();

function dirty(){
 if(busy)return;
 for(const f of form.querySelectorAll('input,textarea'))f.setCustomValidity('');
 send.innerHTML=original;send.disabled=false;
 status.textContent=production?'':preview;status.dataset.state='';
}
function lock(value){
 busy=value;
 for(const btn of all('[data-pin],#fqDrop,#fqList button'))btn.disabled=value;
 for(const f of form.querySelectorAll('input:not([type=hidden]),textarea,select'))f.disabled=value;
}

form.addEventListener('input',dirty);
form.onsubmit=async ev=>{
 ev.preventDefault();
 if(send.disabled||busy||form.elements.botcheck.checked)return;
 const fields=form.elements;
 const name=fields.name.value.trim(),email=fields.email.value.trim();
 const raw=fields.whatsapp.value.trim();
 const phone=raw.replace(/[\s().-]/g,'').replace(/^00/,'+');
 const message=fields.message.value.trim();
 fields.name.setCustomValidity(name?'':'Please enter your name.');
 fields.email.setCustomValidity(email||raw?'':'Enter your email, WhatsApp number or both.');
 fields.whatsapp.setCustomValidity(!raw||/^\+[1-9]\d{6,14}$/.test(phone)?'':'Include your country code, e.g. +44 7700 900000.');
 fields.message.setCustomValidity(message||saved.size?'':'Enter a question or add one from the FAQ.');
 if(!form.reportValidity())return;
 const channels=[email&&'Email',phone&&'WhatsApp'].filter(Boolean).join(' and ');

 const data=Object.fromEntries(new FormData(form));
 data.name=name;
 if(email)data.email=email;else delete data.email;
 if(phone)data.whatsapp=phone;else delete data.whatsapp;
 data.preferred_reply=channels;
 data.message=[notes(),message].filter(Boolean).join('\n\n');
 if(!production){
  status.textContent='Preview only. '+channels+' included. Nothing was sent.';
  return;
 }
 lock(true);send.disabled=true;send.textContent='Sending…';
 status.textContent='Sending your question…';
 const controller=new AbortController(),limit=setTimeout(()=>controller.abort(),18000);
 try{
  const reply=await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data),signal:controller.signal});
  if(!reply.ok||!(await reply.json()).success)throw new Error('No confirmation');
  form.reset();saved.clear();syncSaved();
  send.textContent='Question sent';
  status.dataset.state='success';
  status.textContent='Thank you. Your question was sent. We’ll follow up '+(email&&phone?'by email or WhatsApp':phone?'on WhatsApp':'by email')+'.';
  document.dispatchEvent(new Event('wd:lead'));
 }catch{
  status.dataset.state='error';
  status.textContent='We couldn’t confirm delivery. Your draft is still here. Please try again or use the WhatsApp link.';
  send.innerHTML=original;send.disabled=false;
 }finally{
  clearTimeout(limit);lock(false);
 }
};
form.noValidate=true;form.hidden=false;dirty();


})();
