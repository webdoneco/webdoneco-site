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

$('#brandPause').setAttribute('aria-label','View all tools');
$('#brandPause').onclick=e=>{
 const show=$('#techH').classList.toggle('wide5'),btn=e.currentTarget;
 btn.setAttribute('aria-pressed',String(show));
 btn.setAttribute('aria-label',show?'Resume tool carousel':'View all tools');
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
const motionAreas=all('.devHero,.tech,#demo,#delivery,.partnerLine,#focus,#audit,#diagnosis,#packages,#visibility,#answers,#selfcheck,#buyers,#discover,#reporting');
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
 note.placeholder=on?'Website URL, priority page or questions (optional)':'For example, our service page gets clicks but few enquiries.';
 $('#howChat').hidden=!on;
 chat.href=on?baseChat+'?text='+encodeURIComponent('Hello WebDone Co., I’d like to discuss this project.\n\n'+draft):baseChat;
 chat.querySelector('span').textContent=on?'Review brief in WhatsApp':'Chat on WhatsApp';
 attach.firstChild.textContent=on?'Review my enquiry ':'Add brief to enquiry ';
 document.dispatchEvent(new Event('wd:plan'));
}




// Search result editor. Text is never sent to search engines or appended to an enquiry.
{
 const samples={
  speed:['website speed optimisation','speed-optimization','Website Services | WebDone Co.','We help businesses with their websites. Get in touch for more information.','Website Speed Optimisation | WebDone Co.','See what slows your site down on mobile. Request a speed review for WordPress, Shopify or a custom website.'],
  shopify:['shopify development','shopify-development','Online stores | WebDone Co.','Our team builds online stores. Contact our team to find out more.','Shopify Development for Online Stores | WebDone Co.','Plan a Shopify store, explore a mobile shopping demo and ask for a quote for your catalogue, theme and checkout.'],
  wordpress:['wordpress development','wordpress-development','Website Design and More | WebDone Co.','Read about our website services and learn how we can work together.','WordPress Development & WooCommerce | WebDone Co.','Explore WordPress sites and WooCommerce stores. Try a design preview and request a quote for your pages, products and integrations.']
 };
 const chooser=$('#sample'),title=$('#sTitle'),desc=$('#sDesc'),frame=$('#snippet'),status=$('#copyMessage'),box=$('#copyBox');
 function preview(){
  const [query,slug]=samples[chooser.value];
  const t=title.value.trim(),d=desc.value.trim();
  const write=(s,x)=>{$(s).textContent=x};
  write('#searchQuery',query);write('#crumb','webdoneco.com › '+slug);
  write('#nt',title.value.length+' characters');write('#nd',desc.value.length+' characters');
  write('#resultTitle',t||'Add a title');write('#resultText',d||'Add a description');
  write('#advice',!t||!d?'Complete both fields to review your example.':!t.toLowerCase().includes(query)?'Could the title name the service more clearly?':!/(request|explore|plan|try|ask|see|book|get|contact)/i.test(d)?'What can a visitor do next? Make it clear in the description.':'The title names the service. Check the offer against the page before publishing.');
  status.textContent='';box.hidden=true;
 }
 function sample(after){
  const s=samples[chooser.value];
  title.value=s[after?4:2];desc.value=s[after?5:3];preview();animateItem(frame);
 }
 chooser.onchange=()=>sample(false);$('#sampleBetter').onclick=()=>sample(true);
 $('#resetSnippet').onclick=()=>sample(false);
 title.oninput=desc.oninput=preview;
 connect('screen',key=>{frame.dataset.size=key;animateItem(frame)});
 $('#copySnippet').onclick=async()=>{
  const content=[title.value,desc.value].join('\n\n');
  if(!content.trim()){title.focus();return}
  try{await navigator.clipboard.writeText(content);status.textContent='Text copied.'}
  catch{box.value=content;box.hidden=false;box.select();status.textContent='Select and copy your text below.'}
 };
 sample(false)
}
connect('case',key=>all('[data-example]').forEach(el=>{el.hidden=el.dataset.example!==key;if(!el.hidden)animateItem(el)}));
// Local brief builder. Accept public page URLs only and remove queries and fragments.
const brief=$('.includeBrief'),note=$('#agencyMessage'),chat=$('#openWhatsApp'),baseChat=chat.href,attach=$('#applyBrief');
const plan=$('#packageType'),priority=$('#focusType'),addr=$('#pageUrl'),region=$('#area');
let draft='',attachedItems=[];
const buyerQuery=$('#buyerQuery');
const checks={
 unknown:'Identify the page with the clearest opportunity.',
 technical:'Check indexing, redirects, internal links and loading issues.',
 onpage:'Compare the service page with buyer intent and search queries.',
 local:'Check local pages, business details and service coverage.',
 shop:'Map product and collection pages to shopping searches.',
 content:'Find unanswered questions and overlapping topics.',
 seo:'Map priority buyer searches to the right service pages.',
 authority:'Review referral links, lost links and inaccurate brand references.',
 aeo:'Map buying questions to short answers, conditions and next steps.',
 geo:'Trace price and product claims to reliable sources and flag conflicts.',
 ai:'Check sample AI answers for brand mentions, citations and accuracy.'
};
function cleanPage(){
 const raw=addr.value.trim();
 if(!raw)return '';
 try{
  const u=new URL(/^[a-z][a-z\d+.-]*:/i.test(raw)?raw:'https://'+raw);
  if(u.href.length>450||!/^https?:$/.test(u.protocol)||!u.hostname.includes('.')||u.hostname.startsWith('.')||u.hostname.endsWith('.')||u.username||u.password||/\s/.test(raw))return null;
  return u.origin+u.pathname;
 }catch{return null}
}
function recalc(){
 const chosen=plan.selectedOptions[0],service=chosen.dataset.title,price=chosen.dataset.price,site=cleanPage();
 const market=region.value.trim(),goal=$('[name=goal]:checked').value;
 const list=[checks[priority.value],plan.value==='review'?'Agree prompts, tools, markets and a review schedule for a separate quote.':plan.value==='deep'?'Prioritise technical fixes and content gaps in a 30-day plan.':plan.value==='basic'?'Summarise the first checks and next steps.':'Agree target pages, keywords and a monthly work plan.','Confirm how to measure '+goal.toLowerCase()+'.'];
 const items=[site?'Website — '+site:'',market?'Market — '+market:'','Focus — '+priority.selectedOptions[0].textContent,'Goal — '+goal,buyerQuery.value.trim()?'Buyer question — '+buyerQuery.value.trim():''].filter(Boolean);
 addr.setAttribute('aria-invalid',String(site===null));
 $('#urlAlert').textContent=site===null?'Use a public address like example.com/services or leave it blank.':site&&/[?#]/.test(addr.value)?'Only the public path is included.':'';
 $('#planTitle').textContent=service;$('#planPrice').textContent=price;$('#planSummary').textContent=items.join('\n');
 $('#attachedChecklist').hidden=!attachedItems.length;
 $('#attachedChecklist b').textContent='Checklist attached';
 $('#prepItems').replaceChildren(...list.map(t=>{const li=document.createElement('li');li.textContent=t;return li}));
 if(attachedItems.length)$('#planSummary').textContent+='\n\nSelf-assessment\n'+attachedItems.join('\n');
 draft=[service+' · '+price,...items,...(attachedItems.length?['','Self-assessment',...attachedItems]:[]),'','Review priorities',...list.map(t=>'• '+t)].join('\n');
 if(['basic','deep'].includes(plan.value)&&!site&&!market&&!buyerQuery.value.trim()&&!attachedItems.length&&priority.value==='unknown'&&goal==='Enquiries'){
  draft=service+' · '+price+'\n'+(plan.value==='deep'?'Technical review, keyword and competitor research and a 30-day action plan. Fixes quoted separately.':'Homepage and one priority page, indexing checks and next steps.');
 }
 $('#copyStatus').textContent='';$('#manualCopy').hidden=true;
 if(!brief.hidden)include(site!==null);
 document.dispatchEvent(new Event('wd:plan'));
}
function validBrief(e){
 if(cleanPage()!==null)return true;
 e.preventDefault();e.stopImmediatePropagation();addr.focus();return false
}
for(const b of [attach,$('#savePlan'),$('#copyPlan')])b.addEventListener('click',validBrief);
for(const el of all('#wizard input,#wizard select'))el.addEventListener(el.type==='text'?'input':'change',recalc);
// Audit links work both from the overview and within this page.
function selectAudit(hash){
 const kind=hash==='#request-deep-audit'?'deep':hash==='#request-basic-audit'?'basic':'';
 if(!kind)return;
 plan.value=kind;
 recalc();
 if(cleanPage()===null){addr.focus();return false}
 include(true);
 return true;
}
function followHash(){
 if(location.hash==='#sample-plan')$('#sample-plan').open=true;
 if(selectAudit(location.hash))$('#partnerForm').scrollIntoView({block:'start',behavior:'instant'});
}
window.addEventListener('hashchange',followHash);
for(const link of all('[data-pick]'))link.onclick=e=>{
 if(link.hash==='#planner'){plan.value=link.dataset.pick;recalc();return}
 if(!selectAudit(link.hash))e.preventDefault()
};
for(const link of all('[data-focus],[data-interest]'))link.onclick=()=>{
 const value=link.dataset.focus||link.dataset.interest;
 priority.value=value;
 if(['ai','aeo','geo'].includes(value))plan.value='review';
 else if(plan.value==='review')plan.value='basic';
 recalc()
};
function resetBrief(){
 plan.selectedIndex=priority.selectedIndex=0;buyerQuery.value=region.value=addr.value='';attachedItems=[];$('[name=goal]').checked=true;
 include(false);document.dispatchEvent(new Event('wd:reset-check'));recalc()
}
$('#savePlan').onclick=()=>{
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([['WebDone Co.',draft,'https://webdoneco.com/seo-services','hello@webdoneco.com'].join('\n\n')],{type:'text/plain;charset=utf-8'}));
 a.download='WebDone-Co-SEO-Brief.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),15000);
};



// An example prompt travels around the globe. Stop when offscreen or motion is reduced.
{
 const hero=$('.devHero'),ghost=$('#promptGhost'),marks=all('.orbitTag');
 const prompts=['Where can I get an SEO audit?','What does a full audit cover?','Who can improve my store SEO?','How do I compare SEO plans?'];
 let n=0,loop;
 function step(){
   ghost.textContent=prompts[n];
   marks.forEach((el,i)=>el.classList.toggle('selected',n===i));
   if(!still&&ghost.animate)ghost.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],{duration:1250,easing:'steps(32,end)',id:'entry'});
   n=(n+1)%prompts.length;
 }
 function resume(){
   clearInterval(loop);
   if(!still&&!document.hidden&&hero.classList.contains('running'))loop=setInterval(step,4750);
 }
 marks[0].classList.add('selected');
 if('MutationObserver' in window)new MutationObserver(resume).observe(hero,{attributes:true,attributeFilter:['class']});
 document.addEventListener('visibilitychange',resume);
 document.addEventListener('wd:motion',resume);resume()
}
function displaySection(selector,i){
 all(selector).forEach((p,k)=>{p.hidden=k!==+i;if(!p.hidden)animateItem(p)});
}
let way=0;
function displayWay(i){
 way=Number(i);setPressed('way',way);displaySection('.wayPage',way);
}
connect('way',displayWay);
$('#nextWay').onclick=()=>{
 displayWay((way+1)%4);
 const b=$('[data-way="'+way+'"]');
 b.focus({preventScroll:true});
 $('.ways').scrollIntoView({block:'start',behavior:still?'instant':'smooth'})
};
const followup=['Yes. For Shopify, start with one priority collection. A deep review can examine how filters and variants affect which URLs shoppers find.','Yes. Your developer can use the prioritised plan. You can also ask WebDone Co. to quote for the fixes separately.',$('#aiText').textContent];
connect('ask',i=>{$('#aiText').textContent=followup[i];animateItem($('#aiText'))});
connect('prompt',i=>displaySection('.entrySample',i));
connect('buyer',i=>displaySection('.buyerPane',i));
connect('copyview',i=>{
 $('.oldText').hidden=i!=='0';$('.newText').hidden=i!=='1';
 $('#reading').textContent=i==='0'?'The buyer cannot tell whether they should set aside a separate budget for fixes.':'The buyer can check the fee and share a complete answer with their team.';
 animateItem($('.proofSheet'))
});
// The chart is a teaching example. All four weeks are included in the HTML table.
{
 const values=all('.figures tbody tr').map(tr=>Array.from(tr.querySelectorAll('td'),el=>parseFloat(el.textContent)));
 const chart=$('.trendPlot'),points=all('.trendPlot i'),labels=[
  ['Which page gained visits?','Visits jumped from 500 to 850 in week three. Look at the queries and landing pages behind that change.','Separate research visits from people looking to book.'],
  ['Did the form still work?','Enquiries fell from 20 to 12 in week three despite higher traffic. Check contact events against the inbox and test the form on a phone.','Check for missing data before changing the page.'],
  ['Did the offer fit the search?','Just 1.41% of week-three visits became enquiries. Break that rate down by query type, page and device before deciding why.','Check where visitors expected a guide but landed on a sales page.']
 ];
 function plot(k){
  const series=values.map(row=>row[k]),max=Math.max(...series);
  const line=series.map((x,i)=>{
   const y=185-158*x/max;
   points[i].style.top=(100*y/185)+'%';points[i].firstChild.textContent=x+(k==2?'%':'');
   return (i?'L':'M')+i*200+' '+y.toFixed(2)
  }).join(' ');
  chart.style.color=['#ff8d54','#70e7ca','#8abfff'][k];
  $('#trendArea').setAttribute('d',line+' V185 H0Z');
  $('#trendStroke').setAttribute('d',line);
  if(!still&&chart.animate)$('#trendStroke').animate([{strokeDasharray:'1',strokeDashoffset:'1'},{strokeDasharray:'1',strokeDashoffset:'0'}],{duration:500,id:'entry'});
  ['whyTitle','whyBody','whyNext'].forEach((s,i)=>$('#'+s).textContent=labels[k][i]);
  animateItem($('.reportStory'))
 }
 plot(0);connect('kpi',plot);
}
{
 const questions=all('.checkStep'),add=$('#sendSteps'),answers=questions.map(()=>-1);
 function flags(){return questions.filter((q,i)=>answers[i]>0)}
 function show(){
  const count=answers.filter(x=>x>=0).length,gaps=flags();
  $('#dial').style.setProperty('--completed',(count*25)+'%');
  $('#stepsDone').textContent=count+'/4';
  $('#stepLabel').textContent=!count?'Ready to start':count!==4?'In progress':gaps.length===1?'1 priority to check':gaps.length?gaps.length+' priorities to check':'All four confirmed by you';
  $('#tasks').replaceChildren(...gaps.map(q=>{
    const li=document.createElement('li');li.textContent=q.dataset.task;return li
  }));
  $('#checkHelp').textContent=!count?'Choose Yes, No or Unsure. Any gaps will appear here in order, starting with access to the page.':count<4?'Finish all four questions to add your checklist.':gaps.length?'Your first step is at the top. Take this list to your developer or add it to your brief.':'Keep a dated copy of the page and compare it with the next set of buyer questions.';
  add.disabled=count!==4;
  add.textContent=attachedItems.length?'Update brief':'Add checklist to brief';
 }
 questions.forEach((q,i)=>{
  const options=Array.from(q.querySelectorAll('button'));
  options.forEach((b,j)=>b.onclick=()=>{answers[i]=j;press(options,b);show()});
 });
 function attachAnswers(){
  attachedItems=questions.map((q,i)=>q.dataset.area+' — '+['Yes','No','Unsure'][answers[i]]);
  const gaps=flags();
  if(gaps.length)attachedItems.push('First check — '+gaps[0].dataset.task);
  if(priority.value==='unknown'&&gaps.length)priority.value=gaps[0].dataset.id;
  recalc();show();
  $('#packageType').focus({preventScroll:true});$('#planner').scrollIntoView({block:'start',behavior:still?'instant':'smooth'})
 }
 function detach(){attachedItems=[];recalc();show()}
 $('#resetCheck').onclick=()=>{
  answers.fill(-1);press(all('[data-grade]'),null);detach()
 };
 $('#clearItems').onclick=()=>{detach();$('#applyBrief').focus({preventScroll:true})};
 add.onclick=attachAnswers;
 document.addEventListener('wd:reset-check',()=>$('#resetCheck').click());
 show()
}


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
 results.textContent=!term?'':!count?'No matching questions. Try “cost”, “audit” or “reports”.':count+(count===1?' answer':' answers')+' found';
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
 data.subject='SEO services | '+channels;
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
followHash();
if(!production)report('demo','Preview only. This form won’t send a message.');


})();
