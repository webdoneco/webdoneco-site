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
 note.placeholder=on?'Timing or other questions (optional)':'For example, we sell running shoes online and want to reduce the cost per sale.';
 $('#howChat').hidden=!on;
 chat.href=on?baseChat+'?text='+encodeURIComponent('Hello WebDone Co., I’d like to discuss this project.\n\n'+draft):baseChat;
 chat.querySelector('span').textContent=on?'Review brief in WhatsApp':'Chat on WhatsApp';
 attach.firstChild.textContent=on?'Review my enquiry ':'Add brief to enquiry ';
 document.dispatchEvent(new Event('wd:plan'));
}




// Sample journeys run in this document. Never send a conversion or a form from a demo.
let example='shop',network='meta',sceneIndex=0;
const stories={
 shop:{
  google:['Meet a shopper mid-search.','Someone searches for orange running shoes. The headline confirms the colour and product before the click.','Product match','Check that the search term, ad and product page all describe the same item.','orange running shoes','Orange running shoes | Road fit','Compare available sizes and delivery options for your next pair.','View shoes'],
  meta:['Show the product in motion.','A runner scrolling through Instagram sees the shoe in use. The photo makes the product clear before the first line of copy.','Creative test','Compare the running photo with a clean studio shot. Check orders as well as clicks.','','Built for the morning run.','A mesh upper and a cushioned sole for the miles before work.','Shop the shoe'],
  page:['Make the next step obvious.','The buyer lands on the same shoe in the same colour. Keep size, price and delivery information together so they can decide.','Test on mobile','Can the buyer select a size, see delivery costs and reach payment without a detour?','','Road 01 · Tangerine','UK 8 in stock · £95 including delivery. This demo skips the payment step.','Simulate purchase'],
  result:['Check the order record.','Match a purchase event to one paid order, then account for cancellations and returns when reporting sales.','Watch for duplicates','Reopening a confirmation screen should not count the same order twice.','','Example order confirmed','The sample order below illustrates what a purchase record might contain.','Try again']
 },
 leads:{
  google:['Answer a local search.','A homeowner has a specific project in mind. The ad names the work and the service area so they know who can help.','Search intent','Look for people hiring an architect rather than those looking for a job.','home extension architect Bristol','Home extensions in Bristol','Explore design options and request a project review with a local architect.','See project options'],
  meta:['Show what could change.','An image of a completed extension introduces the idea. The ad invites homeowners in the service area to discuss their own plans.','Qualify the enquiry','Use the service area and type of project in the copy so people can decide whether to enquire.','','Room for a brighter kitchen.','Planning a home extension in Bristol? See how to start a design review.','Explore the design'],
  page:['Ask only for useful details.','The page confirms the service area and tells the owner what to expect. A short enquiry captures the project type and town.','Check the handover','The team needs a way to reply, a project description and a clear owner for the next step.','','Plan a home extension','Sample project · A kitchen extension in Bristol. The studio would review the brief before calling.','Simulate enquiry'],
  result:['Follow the lead to a decision.','Check that a real enquiry arrived, assign a person to follow up and record whether the lead qualifies for a quote.','Count outcomes separately','A form submission is a lead. Record a sale only when the customer actually buys.','','Example enquiry received','The project is ready for follow-up. Qualification and winning the job come later.','Try again']
 }
};
function showExample(){
 const store=example==='shop',first=sceneIndex===0,done=sceneIndex===2,search=first&&network==='google';
 const [title,copy,watch,watchText,phrase,label,caption,action]=stories[example][first?network:done?'result':'page'];
 setPressed('step',String(sceneIndex));
 const name=network==='google'?'Google Search':'Instagram feed';
 const fields={'#kindName':[name,'Landing page',store?'Purchase record':'Lead record'][sceneIndex],'#sceneTitle':title,'#sceneCopy':copy,'#watch':watch,'#watchText':watchText,'#searchField span':phrase,'.demoTitle':label,'.sampleBody p':caption,'#advance span':action,'#caption':first?'Sponsored · '+name:done?'Sample record':store?'Online store':'Architecture studio','#adSlogan':first?(store?'Run early.':'More daylight.'):'','#stageTag':'Demo'};
 Object.entries(fields).forEach(([key,val])=>$(key).textContent=val);
 $('#sample').classList.toggle('isSearch',search);
 $('#searchField').hidden=!search;
 $('.adVisual').hidden=done||search;
 $('#sample .pictureAd').hidden=!store;
 $('#sample .pictureAd').classList.toggle('clean',!first);
 $('#sample .pictureAd img').alt=first?'Runner wearing an orange shoe':'A tangerine shoe seen from the side';
 $('.servicePhoto').hidden=store;
 $('.receipt').hidden=!done;
 $('#events').hidden=!done;
 if(done){
  const rows=store?[['Channel',name],['Order','Demo 01'],['Order value','£95']]:[['Channel',name],['Status','New enquiry'],['Next step','Check project fit']];
  $('#events').replaceChildren(...rows.map(([t,v])=>{
   const line=document.createElement('div'),key=document.createElement('dt'),val=document.createElement('dd');
   key.textContent=t;val.textContent=v;line.append(key,val);return line
  }))
 }
 animateItem($('#sceneWords'));animateItem($('#sample'))
}
connect('case',v=>{example=v;sceneIndex=0;showExample()});
connect('net',v=>{network=v;sceneIndex=0;showExample()});
connect('step',i=>{sceneIndex=+i;showExample()});
$('#advance').onclick=()=>{
 sceneIndex=(sceneIndex+1)%3;showExample();
 if(mobile.matches)$('#sample').scrollIntoView({block:'center',behavior:still?'instant':'smooth'})
};
$('#startAgain').onclick=()=>{sceneIndex=0;example='shop';network='meta';setPressed('case',example);setPressed('net',network);showExample()};
showExample();

// Search term decisions for one fictional architecture practice.
const terms=[
 ['home extension architect Bristol','keep','The customer names the service and city. Send the visitor to a Bristol extension page with examples and a quote request.'],
 ['architecture jobs Bristol','exclude','The person wants a job. Review this query as a possible negative keyword in the client acquisition campaign.'],
 ['free extension plans PDF','exclude','A free download does not match this paid design service. Check the exact wording before blocking similar searches.'],
 ['cost of hiring an extension architect','keep','This person is weighing up a purchase. Test a page that explains fees and see whether it produces qualified enquiries.']
];
let term=0;
function searchTrial(choice){
 const [q,ideal,hint]=terms[term];
 $('#phrase').textContent=q;
 press(all('[data-judge]'),choice?$('[data-judge="'+choice+'"]'):null);
 $('#matchCount').textContent='0'+(term+1)+' / 04';
 $('#why strong').textContent=choice?(ideal===choice?'Agreed. ':'Our view. ')+(ideal==='keep'?'Keep this search.':'Exclude this search.'):'Which action fits this campaign?';
 $('#why p').textContent=choice?hint:'Choose Keep or Exclude to compare your decision with ours. You can change your answer.';
 animateItem($('#why'))
}
connect('judge',searchTrial);
$('#repeat').onclick=()=>{term=0;searchTrial()};
$('#nextQuery').onclick=()=>{term=(term+1)%terms.length;searchTrial();animateItem($('#phrase'))};
searchTrial();

// Two equal-spend illustrative ads. Lower cost per order is better.
const experiments={
 clicks:[[1200,900],'The studio shot earned 300 more clicks.','Now compare orders. Clicks tell us who opened the page, but they don’t tell us who bought the shoe.'],
 orders:[[12,20],'The running photo earned eight more orders.','Each ad spent $600. Look at the cost per order before deciding what to test next.'],
 cost:[[600/12,600/20],'The running photo cost $20 less per order.','Test it again with a fresh audience. Check margins and returns before increasing spend. These figures are illustrative.']
};
function compareCreative(key){
 const [values,h,p]=experiments[key];
 all('.variations article').forEach((article,i)=>{
  article.querySelector('strong').textContent=(key==='cost'?'$':'')+values[i].toLocaleString('en-US');
  article.querySelector('.meterBar i').style.width=(100*values[i]/Math.max(...values))+'%';
  article.classList.toggle('best',values[i]===Math[key==='cost'?'min':'max'](...values))
 });
 $('#readout').textContent=h;$('#reason').textContent=p;animateItem($('.insight'))
}
connect('compare',compareCreative);compareCreative('clicks');
const reports={
 lead:[[['Form submissions',32],['Unique enquiries',28],['Qualified leads',15],['Won jobs',4]],'Four repeated submissions inflated the form count. Compare spend with the 15 qualified enquiries and four confirmed jobs.'],
 order:[[['Purchase events',25],['Unique paid orders',21],['Orders kept',19]],'Four duplicate events and two refunds change the result. Use the 19 retained orders to check the cost per completed sale.']
};
function showReport(kind){
 const [rows,hint]=reports[kind];
 $('#trail').replaceChildren(...rows.map(([label,n])=>{
  const item=document.createElement('li'),name=document.createElement('span'),count=document.createElement('b'),bar=document.createElement('i');
  name.textContent=label;count.textContent=n;bar.style.width=(100*n/rows[0][1])+'%';item.append(name,count,bar);return item;
 }));
 $('#insightText').textContent=hint;animateItem($('#trail'))
}
connect('report',showReport);showReport('lead');

// Work in minor units to avoid rounding a whole number of sales up twice.
let mode='leads';
const moneyType=$('#currency'),calcFields=['spend','costs','margin','rate'].map(id=>$('#'+id));
function money(n,d=2){return new Intl.NumberFormat('en-US',{style:'currency',currency:moneyType.value,maximumFractionDigits:d,minimumFractionDigits:0}).format(n)}
function economics(spend,extras,margin,rate,salesOnly){
 const cost=Math.round(spend*100)+Math.round(extras*100);
 const orders=Math.ceil(cost/Math.round(margin*100));
 const required=salesOnly?orders:Math.ceil(orders*10000/Math.round(rate*100));
 return {orders,required,total:cost/100,limit:Math.floor(Math.round(spend*100)/required)/100}
}
function calculate(){
 const shop=mode==='shop';
 $('#rateBox').hidden=shop;
 const invalid=calcFields.map((el,i)=>{
   const bad=!(shop&&i===3)&&(el.value===''||!el.validity.valid||Math.abs(el.valueAsNumber*100-Math.round(el.valueAsNumber*100))>.00001);
   el.setAttribute('aria-invalid',String(bad));return bad
 });
 const bad=invalid.indexOf(true);
 $('#numbers').hidden=bad>=0;$('#budgetBrief').hidden=bad>=0;$('#mathIssue').hidden=bad<0;
 $('#mathIssue').textContent=bad===3?'Enter a close rate between 1% and 100% with up to two decimal places.':bad>=0?'Enter '+['ad spend','other costs','the amount left per sale'][bad]+' from '+(bad===1?'0':'1')+' to 100,000,000 with up to two decimal places.':'';
 if(bad>=0)return;
 const [spend,extras,margin,rate]=calcFields.map(el=>el.valueAsNumber);
 const x=economics(spend,extras,margin,rate,shop);
 $('#volume').textContent=x.required.toLocaleString('en-US');
 $('#metric').textContent=(shop?'order':'lead')+(x.required===1?'':'s');
 $('#total').textContent=money(x.total);
 $('#limit').textContent=x.limit===0?'< '+money(.01):money(x.limit);
 $('#unitCost').textContent=shop?'Ad spend per order':'Ad spend per lead';
 $('#explainCalc').textContent=(shop?'At '+money(margin)+' per order, you need ':'If '+rate+'% of leads buy, you need ')+x.orders.toLocaleString('en-US')+(x.orders===1?' sale':' sales')+' to cover '+money(x.total)+'.'
}
connect('model',v=>{mode=v;calculate();animateItem($('#numbers'))});
calcFields.forEach(el=>el.oninput=calculate);moneyType.onchange=calculate;
$('#resetCalc').onclick=()=>{
 mode='leads';setPressed('model',mode);
 calcFields.forEach((el,i)=>el.value=[1200,300,250,20][i]);moneyType.selectedIndex=0;calculate()
};
calculate();


// Keep the planner separate from the fictional campaign data.
const brief=$('.includeBrief'),note=$('#agencyMessage'),chat=$('#openWhatsApp'),baseChat=chat.href,attach=$('#applyBrief');
const model=$('#bizType'),scope=$('#workType'),channel=$('#adChannel'),budget=$('#budget'),addr=$('#pageUrl'),area=$('#area'),job=$('#job'),tasks=all('.aspects input');
const setup={
 leads:'Define a qualified lead and agree how the sales team records outcomes.',
 calls:'Confirm service areas, answering hours and what counts as a booked call.',
 shop:'Check prices, stock, mobile checkout and purchase records against actual orders.',
 agency:'Agree on permissions, client contact, approvals and a reporting template.',
 unsure:'Choose one action a customer can take and how to confirm it.'
};
const priorities={
 search:'Review search terms for irrelevant traffic and possible exclusions.',
 creative:'Prepare two creative variations with one difference to test.',
 tracking:'Compare conversion events with real orders or qualified enquiries.',
 quality:'Review qualification criteria and follow-up time with the sales team.',
 page:'Test the landing page and contact or checkout flow on a phone.',
 feed:'Check product titles, availability and prices against the website.'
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
 const town=area.value.trim(),offer=job.value.trim(),site=publicPage(),spend=budget.value.trim();
 const list=tasks.filter(el=>el.checked);
 const headline=model.selectedOptions[0].textContent+(town?' · '+town:'');
 const items=['Channel — '+channel.selectedOptions[0].textContent,'Support — '+scope.selectedOptions[0].textContent,offer?'Offer — '+offer:'',spend?'Monthly ad spend — '+spend:'Budget — To discuss',site?'Page — '+site:'',list.length?'Focus — '+list.map(t=>t.parentElement.textContent.trim()).join(', '):''].filter(Boolean);
 const advice={google:'Check demand, likely search terms and the best page for each intent.',meta:'Choose an audience, creative angle and a way to confirm the result.',both:'Agree separate test budgets and avoid double-counting outcomes across channels.',unsure:'Compare search demand and creative assets before choosing a channel.'};
 const steps=[setup[model.value],advice[channel.value],...list.map(t=>priorities[t.value])];
 if(scope.value==='monthly')steps.push('Agree a review schedule and monthly reporting format.');
 if(scope.value==='launch')steps.push('Approve ads, spend limits and a test conversion before going live.');
 if(scope.value==='audit')steps.push('Record current performance and priorities before making changes.');
 addr.setAttribute('aria-invalid',String(site===null));
 $('#urlAlert').textContent=site===null?'Use a public website such as example.com or leave this blank.':site&&/[?#]/.test(addr.value)?'Only the public page address is included.':'';
 $('#planTitle').textContent=headline;
 $('#planSummary').textContent=items.join('\n');
 $('#prepItems').replaceChildren(...steps.map(t=>{const li=document.createElement('li');li.textContent=t;return li}));
 draft=['Paid ads · '+headline,...items,'','Suggested first steps',...steps.map(t=>'• '+t)].join('\n');
 $('#manualCopy').hidden=true;$('#copyStatus').textContent='';
 if(!brief.hidden)include(site!==null);
 document.dispatchEvent(new Event('wd:plan'))
}
for(const el of all('#wizard input,#wizard select'))el.addEventListener(el.type==='text'?'input':'change',recalc);
for(const a of all('[data-task],[data-channel],[data-work]'))a.onclick=()=>{
 if(a.dataset.channel)channel.value=a.dataset.channel;
 if(a.dataset.work)scope.value=a.dataset.work;
 if(a.dataset.task)tasks.find(t=>t.value===a.dataset.task).checked=true;
 recalc()
};
$('#fromScene').onclick=()=>{model.value=example;channel.value=network;recalc()};
$('#budgetBrief').onclick=()=>{model.value=mode;budget.value=moneyType.value+' '+calcFields[0].value;recalc()};
for(const el of [attach,$('#copyPlan'),$('#savePlan')])el.addEventListener('click',e=>{
 if(publicPage()!==null)return;
 e.preventDefault();e.stopImmediatePropagation();addr.focus()
},true);
function resetBrief(){
 model.selectedIndex=scope.selectedIndex=channel.selectedIndex=0;area.value=job.value=addr.value=budget.value='';
 tasks.forEach(el=>el.checked=false);include(false);recalc()
}
$('#savePlan').onclick=()=>{
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([['WebDone Co.',draft,'https://webdoneco.com/google-meta-ads','hello@webdoneco.com'].join('\n\n')],{type:'text/plain;charset=utf-8'}));
 a.download='WebDone-Co-Ad-Brief.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),15000)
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
 results.textContent=!term?'':!count?'No matching questions. Try “budget”, “tracking” or “leads”.':count+(count===1?' answer':' answers')+' found';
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
 data.subject='Paid advertising | '+channels;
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
