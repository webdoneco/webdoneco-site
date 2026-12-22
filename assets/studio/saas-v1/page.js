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
const motionAreas=all('.devHero,.tech,#demo,#delivery,.partnerLine,#products,#flows,#models');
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




// Isolated sample workspaces. No customer accounts, invitations or payment calls.
{
 const app=$('#studio'),notice=$('#studioNotice'),space=$('#studioName'),art=$('#projectPhoto');
 const queue=all('[data-asset]'),names=['For review','Approved','Changes requested'];
 const buttonApprove=$('#approve'),buttonChanges=$('#changes'),revision=$('#revise'),reopen=$('#undoReview');
 const prices=[['Starter',0,2],['Studio',39,5],['Pro',99,12]];
 const tabs=['reviews','events','team','billing'];
 const labels=['Design reviews','Activity log','Team members','Plan & billing'];
 const pictures={
  design:[['Poolside','custom-v1/pool-sm','Residential','Still waters.','An infinity pool beside a concrete home at dusk'],['Living space','custom-v1/living-sm','Interiors','Room to breathe.','A warm living room with wood panelling'],['Courtyard','custom-v1/house-sm','Architecture','After hours.','A contemporary home at dusk']],
  outdoor:[['Trail launch','shopify-v1/first-light-sm','Outdoor gear','First light.','A bottle and cup in an alpine landscape'],['Running','speed-v1/trainer','Running shoes','Find your pace.','An orange running shoe'],['Travel kit','shopify-v1/bottle-ember','Hydration','Take it outside.','An orange reusable bottle']]
 };
 const people=['Alex','Sam','Jamie','Jules','Rowan','Quinn','Noor','Morgan','Casey','Ash','Sky','Reese'];
 let spaces,view,access,filter,cycle;
 const groups={review:['Reviews','#ff8652'],team:['Team','#61e3c1'],billing:['Billing','#b7a0ff']};
 function starter(outdoor){
  const start=outdoor?[['Submitted three designs for review.','review',0,6],['Joined the outdoor workspace.','team',1,15],['Selected Starter.','billing',0,17]]:[['Published Poolside v2.','review',0,3],['Approved Courtyard v1.','review',1,12],['Selected Studio monthly.','billing',0,18],['Joined the design workspace.','team',2,21],['Uploaded Living space v1.','review',0,28],['Created the design workspace.','team',0,31]];
  return {selected:0,plan:outdoor?0:1,cycle:'month',users:outdoor?[0,1]:[0,1,2],feedback:['','',''],states:outdoor?[0,0,0]:[0,0,1],versions:[2,1,1],history:start.map(([text,group,actor,age])=>({text,group,actor,ts:Date.now()-age*60000}))};
 }
 const current=()=>spaces[space.value],owner=()=>access==='owner';
 const set=(sel,val)=>{$(sel).textContent=val};
 const create=(tag,title='')=>{const el=document.createElement(tag);el.textContent=title;return el};
 function portrait(i){
  const el=create('i');el.className='sampleFace';el.setAttribute('aria-hidden','true');
  el.style.backgroundPosition=(i%4*100/3)+'% '+(Math.floor(i/4)*50)+'%';return el
 }
 function record(text,group){
  const history=current().history;
  history.unshift({text,group,actor:owner()?0:1,ts:Date.now()});history.length=Math.min(history.length,50)
 }
 function renderLog(a){
  const data=a.history.filter(e=>owner()||e.group==='review'),list=$('#activityLog'),legend=$('#logLegend'),parts=[];
  if(!owner())filter='all';
  $('#eventsView .smallTabs').hidden=!owner();
  setPressed('log',filter);list.replaceChildren();legend.replaceChildren();
  let start=0;
  for(const [group,[title,tint]] of Object.entries(groups)){
   if(!owner()&&group!=='review')continue;
   const count=data.filter(e=>e.group===group).length,end=start+count/Math.max(1,data.length)*100;
   if(count)parts.push(tint+' '+start+'% '+end+'%');start=end;
   const item=create('div',title);item.style.setProperty('--tint',tint);item.append(create('strong',count));legend.append(item)
  }
  set('#eventCount',data.length);
  $('#logChart').style.background=parts.length?'conic-gradient('+parts.join(',')+')':'#35435b';
  for(const {text,group,actor,ts} of data){
   if(filter!=='all'&&filter!==group)continue;
   const row=create('li'),body=create('div'),mins=Math.floor((Date.now()-ts)/60000);
   body.append(create('strong',people[actor]),create('span',text));
   row.style.setProperty('--tint',groups[group][1]);
   const time=create('time',mins<1?'Just now':mins+'m ago');time.dateTime=new Date(ts).toISOString();
   row.append(portrait(actor),body,time);list.append(row)
  }
  if(!list.childElementCount)list.append(create('li','No matching activity yet.'));
  list.scrollTop=0;
 }
 function cost(index,period){
  return '$'+prices[index][1]*(period==='month'?1:10)
 }
 function removeUser(idx){
  const a=current();
  if(!owner()||idx<2||!a.users.includes(idx))return;
  a.users=a.users.filter(n=>n!==idx);
  const line='Removed '+people[idx]+' from this workspace.';
  record(line,'team');redraw(line);$('#memberAdd').focus({preventScroll:true})
 }

 function redraw(message=''){
  const a=current(),assets=pictures[space.value],idx=a.selected,state=a.states[idx],tier=prices[a.plan],isOwner=owner();
  const approved=a.states.filter(x=>x===1).length,waiting=a.states.filter(x=>x===0).length;
  if(!isOwner&&['team','billing'].includes(view))view='reviews';
  app.classList.toggle('guest',!isOwner);
  tabs.forEach(t=>{
   const el=$('[data-panel="'+t+'"]');el.hidden=!isOwner&&['billing','team'].includes(t);
   $('#'+t+'View').hidden=view!==t;
  });
  setPressed('as',access);setPressed('panel',view);
  set('#viewName',labels[tabs.indexOf(view)]);
  set('#viewTag',isOwner?'Owner access':'Review access');
  set('#tierLabel',tier[0]+' plan');set('#seatLabel',a.users.length+' of '+tier[2]+' seats');
  $('.seatTrack i').style.width=a.users.length/tier[2]*100+'%';
  $('.railPlan').hidden=!isOwner;
  set('#pending',waiting);$('#pending').hidden=!waiting;
  set('#approvedQty',approved+'/3');
  $('.pie').style.setProperty('--done',approved*100/3+'%');
  set('#waiting',approved===3?'All approved':waiting+' to review · '+(3-approved-waiting)+' to revise');
  queue.forEach((btn,i)=>{
   const thumb=btn.querySelector('img'),src='/assets/studio/'+assets[i][1]+'.webp';
   if(thumb.getAttribute('src')!==src)thumb.src=src;
   btn.dataset.status=a.states[i];btn.querySelector('strong').textContent=assets[i][0];
   btn.querySelector('small').textContent=names[a.states[i]];
  });
  press(queue,queue[idx]);
  if(art.getAttribute('src')!==queue[idx].querySelector('img').getAttribute('src'))art.src=queue[idx].querySelector('img').src;
  art.alt=assets[idx][4];
  set('#version','V'+a.versions[idx]);set('#artType',assets[idx][2]);set('#artTitle',assets[idx][3]);
  set('#projectName',assets[idx][0]);set('#artMode','Campaign creative · '+(idx+1)+' of 3');
  set('#reviewState',names[state]);$('#reviewState').dataset.status=state;
  buttonApprove.hidden=buttonChanges.hidden=state!==0;
  revision.hidden=state!==2||!isOwner;reopen.hidden=state===0;
  $('.selfPortrait').replaceChildren(portrait(isOwner?0:1));
  $('#noteRow').hidden=state!==2;
  $('#changeType').value=a.feedback[idx];
  renderLog(a);
  const n=a.users.length,full=n>=tier[2];
  const memberBox=$('#members');memberBox.replaceChildren();
  if(isOwner&&view==='team'){
   for(const id of a.users){
    const item=create('div'),person=create('strong',people[id]),role=create('span',id===0?'Owner':'Reviewer');
    item.append(portrait(id),person,role);
    if(id>=2){
     const rm=create('button','Remove');rm.type='button';rm.setAttribute('aria-label','Remove '+people[id]);
     rm.onclick=()=>removeUser(id);item.append(rm);
    }else item.append(create('em',id===0?'Full access':'Design access'));
    memberBox.append(item);
   }
  }
  const hint=!full?(tier[2]-n)+' available. Add a reviewer to the demo.':a.plan===0?'Choose Studio or Pro to add a reviewer.':a.plan===2?'Remove a reviewer to free a seat.':'Choose Pro or remove a reviewer.';
  set('#seatTitle',tier[0]+' plan · '+n+' of '+tier[2]+' seats used');set('#seatInfo',hint);
  $('#seatMap').replaceChildren(...Array.from({length:tier[2]},(_,i)=>create(i<n?'b':'i')));
  $('#memberAdd').disabled=full||!isOwner;
  setPressed('cycle',cycle);
  all('[data-tier]').forEach((button,i)=>{
   const on=a.plan===i&&(i===0||cycle===a.cycle),over=n>prices[i][2],card=button.parentElement;
   button.disabled=on||over||!isOwner;
   button.textContent=on?'Current plan':over?'Too many seats':a.plan===i?'Switch to '+(cycle==='month'?'monthly':'yearly'):'Choose '+prices[i][0];
   const fee=card.querySelector('.fee');fee.textContent=cost(i,cycle);
   fee.append(create('span',cycle==='month'?' / mo':' / yr'));
   card.classList.toggle('chosen',on);
  });
  set('#cost',tier[0]+' · '+(a.plan===0?'Free':a.cycle==='month'?'Monthly':'Yearly'));
  set('#billAmount',cost(a.plan,a.cycle)+(a.plan===0?'':a.cycle==='month'?' / mo':' / yr'));
  set('#billingNote',n+' seats in use. '+(cycle==='year'?'Yearly plans include two free months.':n>2?'Remove extra reviewers to fit a smaller plan.':'Choose a plan to change the seat limit.'));

  const reviewHint=state===2?(isOwner?'Add a revision to send this design back for review.':'Switch to Owner to publish a revision.'):state===1?(approved===3?'All three designs are approved. See Activity for the full review history.':'This version is approved. Choose another design or reopen this one.'):'Choose a design and approve it or ask for changes.';
  notice.textContent=message||(view==='reviews'?reviewHint:!isOwner?'Reviewers can make decisions and see activity. Only owners can manage the team and billing.':'');
 }
 function navigate(name){
  if(name==='events')filter='all';
  view=name;redraw();animateItem($('#'+view+'View'));
 }
 function review(result){
  const a=current(),i=a.selected;
  if(result===2)a.feedback[i]='Adjust the crop';
  if(result===3){if(!owner()||a.states[i]!==2)return;a.versions[i]++}
  const title=pictures[space.value][i][0]+' v'+a.versions[i];
  const msg=['Reopened '+title+'.','Approved '+title+'.','Requested changes to '+title+'.','Published '+title+' for review.'][result];
  a.states[i]=result===3?0:result;
  record(result===2?msg+' '+a.feedback[i]+'.':msg,'review');
  redraw(msg+(result===2&&!owner()?' Switch to Owner to publish a revision.':''));
  const visible=$('.reviewOps button:not([hidden])');if(visible)visible.focus({preventScroll:true});
 }
 function reset(initial){
  filter='all';cycle='month';spaces={design:starter(false),outdoor:starter(true)};view='reviews';access='owner';space.value='design';
  redraw(initial?'':'Demo reset. Both workspaces are back to their starting state.');
 }
 connect('size',mode=>{app.dataset.layout=mode;animateItem(app)});
 connect('panel',navigate);
 connect('asset',index=>{current().selected=Number(index);redraw();animateItem($('.visualPhoto'))});
 connect('as',role=>{access=role;filter='all';redraw()});
 connect('cycle',key=>{cycle=key;redraw();animateItem($('#tiers'))});
 connect('log',key=>{filter=key;renderLog(current());animateItem($('#activityLog'))});
 for(const [id,d] of [['#prevDesign',2],['#nextDesign',1]])$(id).onclick=()=>queue[(current().selected+d)%3].click();
 $('#changeType').onchange=e=>{
  const a=current(),i=a.selected;if(a.states[i]!==2)return;
  a.feedback[i]=e.target.value;record('Feedback for '+pictures[space.value][i][0]+ ' · '+e.target.value+'.','review');
  redraw('Feedback saved to Activity.');
 };
 buttonApprove.onclick=()=>review(1);buttonChanges.onclick=()=>review(2);
 revision.onclick=()=>review(3);reopen.onclick=()=>review(0);
 space.onchange=()=>{view='reviews';filter='all';cycle=current().cycle;redraw('Switched to '+space.selectedOptions[0].textContent+'.');animateItem($('.panelInside'))};
 $('#memberAdd').onclick=()=>{
  const a=current();
  if(!owner()||a.users.length>=prices[a.plan][2])return;
  const idx=people.findIndex((_,i)=>!a.users.includes(i));if(idx<0)return;
  a.users.push(idx);const line='Added '+people[idx]+' as a reviewer.';
  record(line,'team');redraw(line);$('#members').scrollTop=$('#members').scrollHeight;
 };
 $('#goBilling').onclick=()=>{navigate('billing');$('[data-panel=billing]').focus({preventScroll:true})};
 all('[data-tier]').forEach((button,i)=>button.onclick=()=>{
  const a=current();if(!owner()||a.users.length>prices[i][2]||(i===a.plan&&(i===0||cycle===a.cycle)))return;
  const msg='Selected '+prices[i][0]+(i===0?'':cycle==='month'?' monthly':' yearly')+'.';
  a.plan=i;a.cycle=cycle;record(msg,'billing');redraw(msg+' No charge was made.');$('#viewName').focus({preventScroll:true});
 });
 $('#demoReset').onclick=()=>reset(false);
 reset(true);
}
connect('flow',key=>{
 for(const el of all('[data-path]')){el.hidden=key!==el.dataset.path;if(!el.hidden)animateItem(el)}
});


// Pricing scenario. Only the chosen billing model is carried to the project plan.
const model=$('#businessModel'),stagePick=$('#currentStage'),freeGoal=$('#goalText');
{
 const amount=$('#amount'),accounts=$('#customers'),seats=$('#seats');
 const display=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:0,maximumFractionDigits:2});
 const money=n=>display.format(n),number=n=>n.toLocaleString('en-US');
 let perSeat=false;
 function calc(){
  const inputs=perSeat?[amount,accounts,seats]:[amount,accounts];
  for(const input of inputs)input.setAttribute('aria-invalid',String(!input.value||!input.validity.valid));
  const bad=inputs.find(i=>i.getAttribute('aria-invalid')==='true');
  const x=$('#barGroup'),result=$('#mrr');x.replaceChildren();
  result.classList.remove('longTotal');
  if(bad){
   $('#mrr').textContent=$('#arr').textContent='—';
   $('#formula').textContent=bad===amount?'Enter a price from $1 to $10,000 with up to two decimal places.':'Enter a whole number of '+(bad===accounts?'accounts':'seats')+' from 1 to '+number(Number(bad.max))+'.';
   return;
  }
  const n=accounts.valueAsNumber,u=perSeat?seats.valueAsNumber:1,cents=Math.round(amount.valueAsNumber*100),monthly=cents*n*u/100;
  result.textContent=money(monthly);
  result.classList.toggle('longTotal',result.textContent.length>12);
  $('#arr').textContent=money(monthly*12);
  $('#formula').textContent=number(n)+(n===1?' account':' accounts')+(perSeat?' × '+number(u)+(u===1?' seat':' seats'):'')+' × '+money(cents/100);
  for(const mos of [1,3,6,12]){
   const row=document.createElement('div'),period=document.createElement('span'),fill=document.createElement('i'),total=document.createElement('b');
   period.textContent=mos+' mo';total.textContent=money(monthly*mos);
   fill.style.setProperty('--length',mos*100/12+'%');
   row.append(period,fill,total);x.append(row);
  }
 }
 function charge(kind){
  perSeat=kind==='seat';seats.parentElement.hidden=!perSeat;
  $('#amountLabel').textContent=perSeat?'Monthly fee per seat (USD)':'Monthly fee per account (USD)';
  seats.removeAttribute('aria-invalid');calc();
 }
 connect('charge',charge);
 for(const elem of [amount,accounts,seats])elem.oninput=calc;
 $('#resetCalc').onclick=()=>{amount.value=49;accounts.value=20;seats.value=4;setPressed('charge','flat');charge('flat')};
 $('#useModel').onclick=()=>{model.value=perSeat?'seat':'flat';recalc()};
 calc();
}
// Brief, download and optional enquiry attachment.
const brief=$('.includeBrief'),note=$('#agencyMessage'),chat=$('#openWhatsApp'),baseChat=chat.href,attach=$('#applyBrief');
let draft='';
const plans={
 portal:['Client portal','Let a customer submit work, request a change and approve the final version.'],
 reports:['Reporting tool','Connect one data source and give each account its own shareable report.'],
 booking:['Booking software','Show availability, reserve a time and confirm the appointment.'],
 assistant:['AI workspace','Turn one input into a draft that a person can verify and edit.'],
 other:['Custom product','Agree on one task customers need to finish, from sign-in to result.']
};
const extras={trial:'Agree trial length and what happens at expiry.',api:'Identify the first API and map how to retry failed updates.',import:'Match a sample file to the new records and check for duplicates.',roles:'Map who can view, edit, approve and manage each account.',ai:'Check sample outputs, usage limits and the human review step.',agency:'Set client contact rules and agree on branded handover materials.'};
const charging={flat:'Agree on one price per account and what each plan includes.',seat:'Define billable seats and when a seat change takes effect.',metered:'Choose a unit to track and agree overage limits.',tbd:'Decide what customers would pay for before integrating billing.',none:'Test the first workflow with a pilot group before adding billing.'};
function recalc(){
 const key=$('[name=goal]:checked').value,goal=freeGoal.value.trim();
 const chosen=all('[name=extra]:checked'),selected=chosen.map(el=>el.nextElementSibling.textContent.trim());
 const phase=stagePick.selectedOptions[0].textContent,billing=model.selectedOptions[0].textContent;
 const [title,task]=plans[key];
 const work=[({idea:'Map the first customer journey.',prototype:'Review the current screens and identify the gaps.',existing:'Review the existing build, data and release process.'})[stagePick.value],goal?'Test this task with a sample customer account.':task,charging[model.value],...chosen.map(el=>extras[el.value])];
 const info=[phase,'Billing — '+billing,selected.length?'Extras — '+selected.join(', '):'',goal?'First task — '+goal:''].filter(Boolean);
 $('#planTitle').textContent=title;$('#planSummary').textContent=info.join('\n');
 $('#planStep').textContent=stagePick.value==='existing'?'Next release checklist':'First release checklist';
 $('#prepItems').replaceChildren(...work.map(t=>{const li=document.createElement('li');li.textContent=t;return li}));
 draft=['SaaS project — '+title,...info,'','Checks to discuss',...work.map(t=>'• '+t)].join('\n');
 $('#copyStatus').textContent='';$('#manualCopy').hidden=true;
 if(!brief.hidden)include(true);
 document.dispatchEvent(new Event('wd:plan'));
}
for(const el of all('#wizard input,#wizard select'))el.onchange=recalc;
freeGoal.oninput=recalc;
for(const a of all('[data-goal]'))a.onclick=()=>{
 $('[name=goal][value="'+a.dataset.goal+'"]').checked=true;recalc();
};
function resetBrief(){
 stagePick.selectedIndex=model.selectedIndex=0;freeGoal.value='';
 $('[name=goal][value=portal]').checked=true;
 all('[name=extra]').forEach(el=>el.checked=false);
 include(false);recalc();
}
$('#savePlan').onclick=()=>{
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([['WebDone Co.',draft,'https://webdoneco.com/saas-development','hello@webdoneco.com'].join('\n\n')],{type:'text/plain;charset=utf-8'}));
 a.download='WebDone-Co-SaaS-Brief.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),15000)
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
 results.textContent=!term?'':!count?'No matching questions. Try “cost”, “billing” or “support”.':count+(count===1?' answer':' answers')+' found';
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
 data.subject='SaaS development | '+channels;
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
