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
 note.placeholder=on?'Timing or other questions (optional)':'For example, we quote by email and need a reminder when the customer hasn’t replied.';
 $('#howChat').hidden=!on;
 chat.href=on?baseChat+'?text='+encodeURIComponent('Hello WebDone Co., I’d like to discuss this project.\n\n'+draft):baseChat;
 chat.querySelector('span').textContent=on?'Review brief in WhatsApp':'Chat on WhatsApp';
 attach.firstChild.textContent=on?'Review my enquiry ':'Add brief to enquiry ';
 document.dispatchEvent(new Event('wd:plan'));
}




// Fictional records never leave this page.
const put=(id,value)=>{$('#'+id).textContent=value};
const write=(names,values)=>names.split(' ').forEach((id,i)=>put(id,values[i]));
const selected=el=>el.selectedOptions[0].textContent;
const money=n=>'$'+n.toLocaleString('en-US');
function node(tag,kind,text){
 const el=document.createElement(tag);
 if(kind)el.className=kind;
 if(text!=null)el.textContent=text;
 return el;
}
const seed=[
 ['Rowan Studio','Website',2400,'New','Unassigned','Today','Needs a new booking page. Assign a rep to confirm the launch date.'],
 ['Cedar Lane','WhatsApp',850,'New','Jon','Tomorrow','Asked about a monthly report. Check which sources need to appear.'],
 ['Finch House','Phone',1750,'Contacted','Sam','Today','Requested a breakdown of the migration work before agreeing a date.'],
 ['Orchard Press','Lead ad',3200,'Quoted','Maya','Late','The proposal is in their inbox. Follow up about the training schedule.'],
 ['Peak Interiors','Website',2600,'Quoted','Sam','This week','Waiting on the stock list before finalising the shop estimate.'],
 ['Coast Works','WhatsApp',1900,'Won','Maya','Closed','Quote accepted. Share the agreed scope with the delivery lead.'],
 ['Bay Workshop','Phone',950,'Lost','Jon','Closed','The client decided to pause the project. No follow-up is due.']
];
const isClosed=stage=>stage==='Won'||stage==='Lost';
const sum=rows=>rows.reduce((n,row)=>n+row.amount,0);
const lanes=all('.crLane'),editor=$('#dealEdit'),undo=$('#undo');
const [rep,stage,due]=['#owner','#stage','#due'].map($);
const rank=d=>d.due==='Late'?0:d.owner==='Unassigned'?1:d.due==='Today'?2:d.due==='Tomorrow'?3:4;
const priority=d=>isClosed(d.stage)?d.stage:d.due==='Late'?'Overdue':d.owner==='Unassigned'?'No owner':d.due;
const initials=d=>d.name.split(' ').map(w=>w[0]).join('');
let deals,current=0,view='board',historyItem=null;
function focusOn(el){
 el.focus({preventScroll:true});el.scrollIntoView({block:'nearest',behavior:still?'instant':'smooth'});
}
function dealButton(d,task=false){
 const b=node('button',task?'taskCard':'dealCard');
 b.type='button';b.dataset.deal=d.id;
 b.setAttribute('aria-pressed',String(current===d.id));
 b.setAttribute('aria-label','Edit '+d.name+', '+d.stage+', '+money(d.amount)+', '+d.owner+', '+priority(d));
 const label=node('span','dealLabel');
 const avatar=node('i','',initials(d));
 const who=node('span','');who.append(node('b','',d.name),node('span','',d.source));
 label.append(avatar,who);
 const detail=node('span','cardFoot');
 const state=node('span','cardTag',priority(d));
 if(rank(d)<2&&!isClosed(d.stage))state.classList.add('urgent');
 if(d.stage==='Won')state.classList.add('won');
 detail.append(node('b','',money(d.amount)),state);
 b.append(label);
 if(task)b.append(node('span','taskTitle',d.stage+' · '+d.owner));
 b.append(detail);
 b.onclick=()=>{
  current=d.id;
  all('[data-deal]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.deal===String(current))));
  syncEdit();
  animateItem($('.crRecord'));
  if(editor.getBoundingClientRect().bottom>innerHeight-15||innerWidth<801)focusOn(editor);
 };
 return b;
}
function syncEdit(message=''){
 const d=deals[current],closed=isClosed(d.stage);
 write('dealName monogram dealSource dealNote',[d.name,initials(d),d.source+' · '+money(d.amount)+' · Original note',d.note]);
 rep.value=d.owner;stage.value=d.stage;due.value=d.due;due.disabled=closed;
 undo.hidden=!historyItem;
 put('editHint',message||(closed?'Closed deals have no pending task.':d.owner==='Unassigned'?'Choose an owner to get started.':'Change a field and save to update the desk.'));
}
function drawDesk(message=''){
 const active=deals.filter(d=>!isClosed(d.stage)),done=deals.length-active.length;
 const wins=deals.filter(d=>d.stage==='Won');
 const count=n=>n+(n===1?' deal':' deals');
 write('openValue openCount attention wonValue wonCount',[money(sum(active)),count(active.length)+' in progress',active.filter(d=>rank(d)<3).length,money(sum(wins)),count(wins.length)+' won']);
 lanes.forEach((lane,i)=>{
  const rows=deals.filter(d=>i===3?isClosed(d.stage):d.stage===['New','Contacted','Quoted'][i]);
  lane.querySelector('b').textContent=rows.length;
  lane.querySelector('.laneDeals').replaceChildren(...(rows.length?rows.map(d=>dealButton(d)):[node('p','empty','No deals')]));
 });
 active.sort((a,b)=>rank(a)-rank(b));
 $('#taskRows').replaceChildren(...(active.length?active.map(d=>dealButton(d,true)):[node('p','empty','No open tasks. Reopen a deal in Pipeline or reset the demo.')]));
 const ratio=done?Math.round(wins.length/done*100):0;
 put('rate',done?ratio+'%':'—');
 put('rateCopy',done?wins.length+' won out of '+count(done)+' closed.':'Close a deal to see its outcome here.');
 $('.crDonut').style.setProperty('--rate',ratio+'%');
 const bars=$('#sourceBars');bars.replaceChildren();
 const totals=[...new Set(deals.map(d=>d.source))].map(source=>({source,rows:deals.filter(d=>d.source===source)}));
 const max=Math.max(...totals.map(t=>sum(t.rows)),1);
 for(const t of totals){
  const row=node('div','channelRow'),bar=node('i'),fill=node('span');
  bar.setAttribute('aria-hidden','true');
  fill.style.width=sum(t.rows)/max*100+'%';bar.append(fill);
  row.append(node('span','',t.source),bar,node('b','',money(sum(t.rows))),node('small','',t.rows.filter(d=>d.stage==='Won').length+' won'));
  bars.append(row);
 }
 syncEdit(message);
}
function showView(key){
 view=key;setPressed('view',key);
 for(const panel of ['board','tasks','report'])$('#'+panel).hidden=panel!==view;
 if(view==='tasks'&&isClosed(deals[current].stage)){
  const first=deals.filter(d=>!isClosed(d.stage)).sort((a,b)=>rank(a)-rank(b))[0];
  if(first)current=first.id;
 }
 editor.hidden=view==='report';
 $('#seeBoard').textContent=view==='tasks'?'View queue':'View pipeline';
 drawDesk();animateItem($('#'+view));
}
function resetDesk(){
 deals=seed.map(([name,source,amount,stage,owner,due,note],id)=>({id,name,source,amount,stage,owner,due,note}));
 current=0;historyItem=null;showView('board');
}
connect('view',showView);
$('#restore').onclick=resetDesk;
$('#toBoard').onclick=()=>{showView('board');focusOn($('#desk'))};
$('#seeBoard').onclick=()=>focusOn($('#desk'));
$('#seeReport').onclick=()=>showView('report');
for(const field of [rep,stage,due])field.onchange=()=>{
 const closed=isClosed(stage.value);
 if(closed)due.value='Closed';
 else if(due.value==='Closed')due.value=isClosed(deals[current].stage)?'Today':deals[current].due;
 due.disabled=closed;
 put('editHint','Save to update the pipeline and reports.');
};
$('#saveDeal').onclick=()=>{
 const d=deals[current],closed=isClosed(stage.value);
 if(rep.value==='Unassigned'&&stage.value!=='New'){
  put('editHint','Choose an owner before moving beyond New.');rep.focus();return;
 }
 if(rep.value===d.owner&&stage.value===d.stage&&due.value===d.due){
  put('editHint','Change an owner, stage or task first.');return;
 }
 historyItem={...d};
 d.owner=rep.value;d.stage=stage.value;d.due=closed?'Closed':due.value;
 drawDesk('Saved · '+d.name+' · '+d.stage+(closed?' · Task closed':' · '+d.due));
 animateItem($('.crStats'));
};
undo.onclick=()=>{
 if(!historyItem)return;
 current=historyItem.id;
 deals[current]=historyItem;historyItem=null;
 drawDesk('Last edit undone.');$('#saveDeal').focus({preventScroll:true});
};
resetDesk();

// The source record, task and handoff change together.
const sources={
 form:['ENQ-024','Website form','“Can we add a members’ area to our site?”','Match the submitted email with an existing account. Keep the original lead source.','Create a new portal enquiry and attach the page and form message.','Assign to web development','Ask about member access and the current website platform.'],
 wa:['WA-087','WhatsApp Business','“Could you send the revised quote for both shops?”','Check the number against existing contacts and confirm who owns the thread.','Attach the conversation reference to the open quote. Keep the customer’s channel preferences.','Notify the account owner','Check the revised scope before replying in the agreed channel.'],
 ad:['ADS-109','Lead ad','“I’d like a quote for local search in three areas.”','Check the lead reference against previous submissions before creating a new deal.','Preserve the campaign, requested service and contact permissions alongside the enquiry.','Route to search marketing','Confirm the service areas and ask which locations have their own pages.'],
 call:['TEL-051','Inbound call','“I need someone to call back tomorrow about our checkout.”','Compare the caller details with current contacts. Flag any conflicting matches for review.','Attach the call note and the agreed callback window. No recording is required for this example.','Schedule a callback','Give the store specialist the issue and the customer’s preferred time.']
};
let source='form';
connect('source',key=>{
 source=key;
 write('ref arrived enquiry match saveInfo assignTo followInfo',sources[key]);
 animateItem($('#sourceTrace'));
});
const pairs={
 same:['Avery Cole','avery@example.com','North Studio','Open quote','A. Cole','avery@example.com','North Studio','New phone note','Likely duplicate','Keep the quote and the note.','The email and company match. Verify it is the same person before combining the records.','One contact after identity review. The quote stays open and the phone note joins its history.','Both entries stay separate. Flag them for review before assigning another follow-up.'],
 clash:['Alex Reed','alex@example.com','Pine Design','Website enquiry','Alex Reed','a.reed@example.org','Glass House','Store enquiry','Different companies','A matching name is not enough.','The email addresses and businesses differ. Combining the records could send the wrong quote to a customer.','Merge blocked. Confirm identity and company ownership before combining these entries.','Two contacts kept. Each keeps its own company, email and enquiry.'],
 share:['Sam Bell','team@example.org','June Print','Sales contact','Rae Lane','team@example.org','June Print','Finance contact','Shared address','Two people use the same inbox.','The team address matches but the people and roles differ. They may need separate records under one company.','Merge blocked. A shared email address alone cannot establish a person’s identity.','Two contacts kept under June Print. Sales and finance notes remain separate.']
};
let pair='same';
connect('pair',key=>{
 pair=key;const p=pairs[key];
 write('who1 mail1 org1 detail1 who2 mail2 org2 detail2',p);
 $('#matchType span').textContent=p[8];write('mergeTitle mergeReason',p.slice(9));
 put('mergeResult','');animateItem($('.crCompare'));animateItem($('#matchCopy'));
});
for(const b of [$('#combine'),$('#keep')])b.onclick=()=>{
 const merge=b.id==='combine';
 $('#mergeResult').classList.toggle('blocked',merge&&pair!=='same');
 put('mergeResult',pairs[pair][merge?11:12]);animateItem($('#mergeResult'));
};
const roles={
 sales:['Assigned leads','Own deals','Personal view','Off','Sales reps can manage their own leads. Other team members’ deals stay private.'],
 manager:['Team leads','Team deals','Team forecast','Approval required','Managers see where quotes are waiting and can reassign work. Bulk export requires separate approval.'],
 partner:['Shared contacts','View only','Shared updates','Off','An agency partner sees only the projects shared with them. Internal notes and sales totals stay private.']
};
connect('role',key=>{
 all('#rights dd').forEach((el,i)=>{el.textContent=roles[key][i]});
 put('roleInfo',roles[key][4]);animateItem($('#rights'));
});

// The planner only includes the visitor’s choices, never the sample records.
const brief=$('.includeBrief'),note=$('#agencyMessage'),chat=$('#openWhatsApp'),baseChat=chat.href,attach=$('#applyBrief');
const model=$('#bizType'),team=$('#teamSize'),system=$('#platform'),scope=$('#workType'),goal=$('#priority'),task=$('#desired'),addr=$('#pageUrl');
const choices=all('#wizard .aspects input');
const blueprint={
 service:['Enquiry','Consultation','Quote','Booked'],
 agency:['Brief','Discovery','Proposal','Signed'],
 property:['Enquiry','Viewing','Offer','Completed'],
 shop:['Product enquiry','Advice','Basket','Order'],
 b2b:['Lead','Qualified','Proposal','Review','Won'],
 other:['New','Contacted','Review','Decision']
};
const recommendations={
 pipeline:'Name an owner and a next action for every new enquiry.',
 follow:'Set a reminder for open quotes and stop it on reply or closure.',
 migration:'Map fields on a small sample and check conflicting records before import.',
 roles:'Define who can see customer details, change a deal and export records.',
 insight:'Keep the original source and agree which event marks a sale.',
 custom:'Walk through an exception and agree on the approval needed to resolve it.'
};
const packages={setup:'$799',sales:'$1,499',custom:'$2,999'};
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
 const site=publicPage(),title=selected(model),route=blueprint[model.value],apps=choices.filter(el=>el.checked).map(el=>el.parentElement.textContent.trim());
 const floor=packages[scope.value];
 const lines=['Team — '+selected(team),'Current system — '+selected(system),'Scope — '+selected(scope)+(floor?' (from '+floor+' USD)':''),apps.length?'Sources — '+apps.join(', '):'','Priority — '+selected(goal),task.value.trim()&&'Issue — '+task.value.trim(),site&&'Website — '+site].filter(Boolean);
 const first=system.value==='none'?'Decide which fields the team needs to record first.':system.value==='sheet'?'Check spreadsheet columns and decide how to handle duplicates.':'Review the current system and confirm which connections it supports.';
 const steps=[first,recommendations[goal.value],apps.length?'Test one lead from '+apps[0]+' through to handoff.':'Trace one typical lead through the proposed stages.'];
 addr.setAttribute('aria-invalid',String(site===null));
 put('urlAlert',site===null?'Use a public website such as example.com or leave this blank.':site&&/[?#]/.test(addr.value)?'Only the public page address is included.':'');
 put('planTitle',title);put('planSummary',lines.join('\n'));
 $('#stageList').replaceChildren(...route.map(t=>node('li','',t)));
 $('#prepItems').replaceChildren(...steps.map(t=>node('li','',t)));
 draft=['CRM setup · '+title,...lines,'','Suggested pipeline',route.join(' → '),'','First steps',...steps.map(t=>'• '+t)].join('\n');
 $('#manualCopy').hidden=true;put('copyStatus','');
 if(!brief.hidden)include(site!==null);
 document.dispatchEvent(new Event('wd:plan'));
}
for(const el of all('#wizard input,#wizard select'))el.addEventListener(el.type==='text'?'input':'change',recalc);
const byPackage={setup:'pipeline',sales:'follow',custom:'custom'};
for(const a of all('[data-pack]'))a.onclick=()=>{
 scope.value=a.dataset.pack;goal.value=byPackage[scope.value];recalc();
};
for(const a of all('[data-feature]'))a.onclick=()=>{
 goal.value=a.dataset.feature;
 if(goal.value==='migration')scope.value='move';
 if(goal.value==='custom')scope.value='custom';
 recalc();
};
$('#attachSource').onclick=()=>{choices.find(el=>el.value===source).checked=true;recalc()};
for(const el of [attach,$('#copyPlan'),$('#savePlan')])el.addEventListener('click',e=>{
 if(publicPage()!==null)return;
 e.preventDefault();e.stopImmediatePropagation();addr.focus();
},true);
function resetBrief(){
 model.selectedIndex=scope.selectedIndex=system.selectedIndex=goal.selectedIndex=0;
 team.selectedIndex=1;task.value=addr.value='';
 choices.forEach(el=>el.checked=false);include(false);recalc();
}
$('#savePlan').onclick=()=>{
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([['WebDone Co.',draft,'https://webdoneco.com/crm-solutions','hello@webdoneco.com'].join('\n\n')],{type:'text/plain;charset=utf-8'}));
 a.download='WebDone-Co-CRM-Brief.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),15000);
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
 results.textContent=!term?'':!count?'No matching questions. Try “migration”, “WhatsApp” or “cost”.':count+(count===1?' answer':' answers')+' found';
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
 data.subject='CRM solutions | '+channels;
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
