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
const motionAreas=all('.devHero,.tech,#builds,#delivery,.partnerLine,#portal,#dashboard,#saas,#integrations');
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

// The hero describes one request moving through the app.
const hero=$('.devHero'),sculpt=$('.appSculpt');
let scene=0,frame=0;
setInterval(()=>{
 if(still||document.hidden||!hero.classList.contains('running'))return;
 scene=(scene+1)%3;
 $('.appTask strong').textContent=['Request received','Designer assigned','Client updated'][scene];
 $('#heroCheck use').setAttribute('href','#wd5-'+['message','people','ok'][scene]);
 $('.appTask').dataset.phase=scene;
},3800);
hero.addEventListener('pointermove',e=>{
 if(still||e.pointerType!=='mouse')return;
 cancelAnimationFrame(frame);
 frame=requestAnimationFrame(()=>{
  const r=hero.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
  sculpt.style.transform='translate3d('+x*23+'px,'+y*19+'px,0) rotate('+x*1.8+'deg)';
 });
},{passive:true});
function neutral(){cancelAnimationFrame(frame);sculpt.style.transform=''}
hero.addEventListener('pointerleave',neutral);
document.addEventListener('wd:motion',neutral);
function node(tag,text,cls){
 const el=document.createElement(tag);
 if(cls)el.className=cls;
 el.textContent=text;
 return el;
}
// Sample studio. The client and team use the same records for the life of this tab.
const designs=[
 {name:'Living room',file:'living',alt:'Sunset through floor-to-ceiling windows in the proposed living room',ask:'Check the low pendant, walnut wall and seating facing the pool.',reasons:['Raise the pendant','Try lighter wood','Move the chair']},
 {name:'Exterior',file:'house',alt:'Two-storey villa with timber panels and a pool at sunset',ask:'Review the timber cladding, window proportions and outdoor lighting.',reasons:['Change the cladding','Add more shade','Soften the lights']},
 {name:'Pool terrace',file:'pool',alt:'Sun loungers and an infinity pool under a timber canopy',ask:'Review the sun loungers, the shaded terrace and the path along the pool.',reasons:['Add a side table','Extend the canopy','Widen the path']}
];
const defaults=()=>designs.map(()=>({state:'todo',reason:'',assigned:'',rev:1}));
const paths=(i,suffix='')=>'/assets/studio/custom-v1/'+designs[i].file+suffix+'.webp';
let records=defaults(),current=0,filter='all',zoomed=0;
const room=$('#previewRoom'),request=$('#requestOptions'),decided=$('#responseBox'),photo=$('#viewImage');
const dialog=$('#zoomRoom'),rows=$('#workRows'),showNote=text=>$('#notice').textContent=text;
connect('size',value=>{room.dataset.sizeMode=value;animateItem(room)});
function reloadImage(i){
 if(photo.dataset.current===String(i))return;
 photo.dataset.current=i;
 photo.srcset=paths(i,'-sm')+' 600w, '+paths(i)+' 1080w';
 photo.src=paths(i);photo.alt=designs[i].alt;
 animateItem(photo);
}
function drawRoom(){
 const job=records[current],design=designs[current],pending=job.state==='todo';
 reloadImage(current);setPressed('view',String(current));
 request.hidden=true;$('#askChange').setAttribute('aria-expanded','false');
 $('#reviewActions').hidden=!pending;decided.hidden=pending;
 $('#reviewNo').textContent='0'+(current+1)+' / 03  ·  V'+job.rev;
 $('#roomTitle').textContent=design.name;
 $('#roomState').dataset.status=job.state;
 $('#roomState').textContent=pending?'For review':job.state==='done'?'Approved':'Change requested';
 $('#roomText').textContent=design.ask;
 $('#requestNote').textContent=job.state==='done'?'Approved. The studio can proceed.':job.reason+(job.assigned?' · Assigned to '+job.assigned:'');
 const count=records.filter(d=>d.state!=='todo').length;
 $('#progressCount').textContent=count+' of 3';
 $('.doneLine i').style.width=(count*100/3)+'%';
 $('#nextView').firstChild.textContent=count===3?'View team dashboard ':'Next design ';
 all('[data-view]').forEach((btn,i)=>{btn.dataset.status=records[i].state;btn.setAttribute('aria-label',designs[i].name+', '+({todo:'For review',done:'Approved',edit:'Change requested'})[records[i].state])});
}
function goToRoom(i,scroll=false){
 current=i;drawRoom();animateItem($('#roomTitle'));
 showNote('This demo keeps decisions in this tab only.');
 if(scroll){room.scrollIntoView({block:'start'});all('[data-view]')[i].focus({preventScroll:true})}
}
connect('view',v=>goToRoom(Number(v)));
function update(state,reason=''){
 const job=records[current],title=designs[current].name;
 Object.assign(job,{state,reason,assigned:''});
 const msg=state==='todo'?title+' returned to review.':title+(state==='done'?' approved.':' · '+reason+'.');
 $('#lastNews').textContent=msg;
 showNote(msg+' Team dashboard updated.');
 filter='all';drawRoom();drawTeam();
 (state==='todo'?$('#acceptView'):$('#nextView')).focus({preventScroll:true});
}
$('#acceptView').onclick=()=>update('done');
$('#askChange').onclick=()=>{
 $('#reviewActions').hidden=true;request.hidden=false;
 $('#askChange').setAttribute('aria-expanded','true');
 $('#reasons').replaceChildren(...designs[current].reasons.map(reason=>{
  const button=node('button',reason);button.onclick=()=>update('edit',reason);return button;
 }));
 $('#reasons button').focus({preventScroll:true});
};
$('#neverMind').onclick=()=>{drawRoom();$('#askChange').focus({preventScroll:true})};
$('#undoView').onclick=()=>update('todo');
$('#nextView').onclick=()=>{
 for(let i=1;i<=3;i++){
  const next=(current+i)%3;
  if(records[next].state==='todo'){goToRoom(next);$('#acceptView').focus({preventScroll:true});return}
 }
 $('#dashboard').scrollIntoView({block:'start'});$('[data-filter=all]').focus({preventScroll:true});
};
function openPic(i){
 zoomed=(i+3)%3;
 $('#zoomImg').src=paths(zoomed);$('#zoomImg').alt=designs[zoomed].alt;
 $('#zoomCount').textContent=(zoomed+1)+' / 3';
 $('#zoomLabel').textContent=designs[zoomed].name;
 if(!dialog.open)dialog.showModal();
}
$('#openImage').onclick=()=>openPic(current);
$('#prevPic').onclick=()=>openPic(zoomed-1);
$('#nextPic').onclick=()=>openPic(zoomed+1);
$('#closeImage').onclick=()=>dialog.close();
dialog.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft')openPic(zoomed-1);
 else if(e.key==='ArrowRight')openPic(zoomed+1);
});
function drawTeam(){
 const counts=['todo','edit','done'].map(s=>records.filter(r=>r.state===s).length);
 all('#stats b').forEach((el,i)=>el.textContent=counts[i]);
 $('#percentApproved').textContent=Math.round(counts[2]/3*100)+'%';
 $('#wheel').style.setProperty('--p1',counts[0]*120+'deg');
 $('#wheel').style.setProperty('--p2',(counts[0]+counts[1])*120+'deg');
 setPressed('filter',filter);
 rows.replaceChildren();
 records.forEach((job,i)=>{
  if(filter!=='all'&&filter!==job.state)return;
  const record=node('div','','workRow'),title=designs[i].name,editable=job.state==='edit';
  const thumb=new Image();thumb.alt='';thumb.loading='lazy';thumb.src=paths(i,'-sm');
  const text=node('div','');
  text.append(node('b',title));
  text.append(node('span',editable?job.reason+(job.assigned?' · '+job.assigned:''):job.state==='todo'?'With client · V'+job.rev:'Approved · V'+job.rev));
  const button=node('button',editable?(job.assigned?'Send revision':'Assign to Mia'):job.state==='todo'?'Review':'View');
  button.setAttribute('aria-label',button.textContent+' · '+title);
  record.dataset.status=job.state;
  button.onclick=()=>{
   if(!editable){goToRoom(i,true);return}
   if(!job.assigned){
    job.assigned='Mia';
    $('#lastNews').textContent='Mia took the change request for '+title+'. Send a sample revision to reopen it for the client.';
   }else{
    Object.assign(job,{assigned:'',state:'todo',reason:'',rev:job.rev+1});
    $('#lastNews').textContent=title+' · V'+job.rev+' sent back for review. The sample image stays the same.';
    showNote(title+' has a new review request from Mia.');
   }
   drawTeam();drawRoom();
   (rows.querySelector('[data-index="'+i+'"] button')||$('[data-filter=edit]')).focus({preventScroll:true});
  };
  record.dataset.index=i;
  record.append(thumb,text,button);rows.append(record);
 });
 const total=rows.childElementCount;
 if(!total)rows.append(node('p',filter==='edit'?'No open changes. Try requesting one in the client portal.':'No designs in this group.','emptyWork'));
 $('#visibleJobs').textContent=total+' of 3 designs';
}
connect('filter',mode=>{filter=mode;drawTeam()});
all('[data-reset]').forEach(btn=>btn.onclick=()=>{
 current=0;filter='all';records=defaults();drawRoom();drawTeam();
 $('#lastNews').textContent='The studio shared three designs for Palm House.';
 showNote('Reset complete. All three designs are ready to review.');
});
drawRoom();drawTeam();

// Example subscription, with no payment or account actions.
let seats=3,annual=false;
function bill(){
 $('#lessSeat').disabled=seats<=3;$('#moreSeat').disabled=seats>=20;
 $('#seatCount').textContent=seats;$('#extraSeats').hidden=seats===3;$('#extraSeats').textContent='+'+(seats-3);
 $('#seatInfo').textContent='3 occupied · '+(seats-3)+' available'+(seats===20?' · Demo limit':'');
 $('#mathSeat').textContent=seats+' × $'+(annual?'144 per year':'15 per month');
 $('#costSeat').firstChild.textContent='$'+(seats*(annual?144:15)).toLocaleString('en-US')+' ';
 $('#costSeat span').textContent=annual?'/ yr':'/ mo';
 animateItem($('#costSeat'));
}
function accessRole(mode){
 $('#memberPanel').hidden=mode==='owner';$('#ownerPanel').hidden=mode!=='owner';
 animateItem(mode==='owner'?$('#ownerPanel'):$('#memberPanel'));
}
connect('access',accessRole);
connect('term',mode=>{annual=mode==='year';bill()});
$('#lessSeat').onclick=()=>{if(seats>3){seats--;bill()}};
$('#moreSeat').onclick=()=>{if(seats<20){seats++;bill()}};
$('#seatReset').onclick=()=>{
 seats=3;annual=false;setPressed('access','owner');accessRole('owner');setPressed('term','month');bill();
};

// A single simulated record is created per run. Retry resumes only the unsent notification.
const nodes=all('.circuit>div'),run=$('#runFlow'),failure=$('#failOnce'),status=$('#routeLog');
let source='form',ticket=0,failed=false,progressTimer=0;
function changeStep(i,state,body){
 nodes[i].dataset.progress=state;nodes[i].querySelector('p').textContent=body;
}
function resetRoute(){
 clearTimeout(progressTimer);failed=false;ticket=0;
 run.disabled=false;run.querySelector('span').textContent='Run example';
 failure.disabled=false;
 nodes.forEach((el,i)=>changeStep(i,'idle',i?'Waiting':'Ready'));
 status.textContent='Ready to run a sample enquiry.';
}
connect('source',key=>{
 source=key;resetRoute();
 const button=$('[data-source="'+source+'"]');
 nodes[0].querySelector('b').replaceChildren(button.querySelector('svg').cloneNode(true));
 nodes[0].querySelector('span').textContent=source==='form'?'Website form':button.textContent.trim();
});
$('#flowReset').onclick=()=>{failure.checked=false;resetRoute();$('[data-source=form]').click()};
run.onclick=()=>{
 if(run.disabled)return;
 const again=failed;
 if(!again){resetRoute();ticket=1}
 const fail=failure.checked&&!again;
 run.disabled=true;failure.disabled=true;
 status.textContent=again?'Retrying the alert for lead #041.':'Following the request…';
 run.querySelector('span').textContent=again?'Retrying…':'Running…';
 let stage=again?3:0;
 function advance(){
  changeStep(stage,'busy',stage===3?'Sending…':'Working…');
  progressTimer=setTimeout(()=>{
   if(stage===3){
    failed=fail;
    changeStep(stage,failed?'error':'done',failed?'Alert failed':'Alert sent');
    run.disabled=false;failure.disabled=failed;
    status.textContent=failed?'Lead #041 saved. Retry the alert only.':again?'Alert delivered. CRM still has '+ticket+' lead.':'Lead #041 saved. The team received one alert.';
    run.querySelector('span').textContent=failed?'Retry alert':'Run again';
   }else{
    changeStep(stage,'done',['Received','Valid','Lead #041'][stage]);
    stage++;advance();
   }
  },still?0:610);
 }
 advance();
};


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


const wizard=$('#wizard'),roles=$('#rolesPick'),deadline=$('#deadline');
const extras=all('[name="features"]'),brief=$('.includeBrief'),note=$('#agencyMessage');
const chat=$('#openWhatsApp'),baseChat=chat.href,attach=$('#applyBrief');
const levels=['launch','growth','scale'];
const hints={
 portal:'One file a client reviews and who acts on their feedback.',
 dashboard:'The fields your team checks daily and an example of a decision they make.',
 saas:'The unit you charge for, the plans you want and the owner’s permissions.',
 booking:'An example booking, availability rules and your cancellation policy.',
 crm:'Your lead stages and a sample follow-up schedule.',
 api:'The source, destination and the event that should move a record.'
};
let preferred='',draft='',prep=[];
function recalc(){
 const type=$('[name="starting"]:checked'),goal=type.value;
 const picked=extras.filter(el=>el.checked),has=key=>picked.some(el=>el.value===key);
 const large=goal==='saas'||roles.selectedIndex===2||has('bill');
 const several=roles.selectedIndex===1||has('roles')||has('sync')||has('review')||picked.length>=3;
 const need=large?2:several?1:0,selected=levels.indexOf(preferred),level=Math.max(need,selected);
 const pkg=$('#app-'+levels[level]),name=pkg.querySelector('h3').textContent,price=pkg.querySelector('strong').textContent;
 const chosenName=preferred?$('#app-'+preferred+' h3').textContent:'',raised=selected>=0&&selected<need;
 $('#planPref').hidden=!preferred;$('#prefName').textContent='Preference · '+chosenName;
 const label=type.nextElementSibling.textContent.trim(),features=picked.map(f=>f.nextElementSibling.textContent.trim()).join(', ');
 $('#summaryPlan').textContent=name;$('#summaryPrice').textContent=price;
 $('#summaryType').textContent=label;$('#summarySize').textContent=roles.value;$('#summaryDate').textContent=deadline.value;
 $('#summaryExtras').hidden=!features;$('#summaryExtras').textContent=features;
 $('#suggestionKind').textContent=selected>=need?'Chosen package':'Suggested package';
 $('#briefReason').textContent=(raised?'Your choices go beyond '+chosenName+'. ':'')+(selected>need?'Your preferred package. A smaller first version may also fit.':large?'Account boundaries or subscription rules need a broader build.':several?'A fit for linked workflows, approvals or connected tools.':roles.selectedIndex===3?'Let’s confirm who needs access before we settle on a package.':'A focused first release for one user group.')+(deadline.selectedIndex===1?' We’ll check what can fit this deadline.':'');
 prep=[hints[goal],'The steps someone takes today, with fictional data only.'];
 if(roles.selectedIndex!==0||has('roles'))prep.push('Who can view, edit or approve each record.');
 if(has('review'))prep.push('What happens when someone rejects a version.');
 if(has('sync')||goal==='api')prep.push('Public API documentation for each tool, without passwords or keys.');
 if(has('stats'))prep.push('One example of a metric and how your team calculates it.');
 if(has('move'))prep.push('Column names and a few invented sample rows.');
 if(has('bill')&&goal!=='saas')prep.push('How you charge customers and when they can change plans.');
 $('#prepItems').replaceChildren(...prep.map(t=>node('li',t)));
 draft=['Custom development · '+label,'Users — '+roles.value,'Target launch — '+deadline.value,
 features?'Features — '+features:'',raised?'Preferred package — '+chosenName:'',
 $('#suggestionKind').textContent+' — '+name+' from '+price+' USD, subject to review'].filter(Boolean).join('\n');
 $('#manualCopy').hidden=true;$('#copyStatus').textContent='';
 if(!brief.hidden)include(true);
}
function resetBrief(){
 preferred='';roles.selectedIndex=deadline.selectedIndex=0;
 $('[name=starting]').checked=true;extras.forEach(el=>el.checked=false);$('.prepare').open=false;
 include(false);recalc();
}
function preset(goal){
 $('[name=starting][value="'+goal+'"]').checked=true;
 roles.selectedIndex=goal==='saas'?2:goal==='portal'?1:0;
}
all('a[data-goal],a[data-pack]').forEach(a=>a.onclick=e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;
 if(a.dataset.pack)preferred=a.dataset.pack;
 if(a.dataset.goal)preset(a.dataset.goal);
 recalc();document.dispatchEvent(new Event('wd:plan'));
});
wizard.addEventListener('change',e=>{
 if(e.target.name==='starting')preset(e.target.value);
 recalc();document.dispatchEvent(new Event('wd:plan'));
});
$('#clearPref').onclick=()=>{preferred='';recalc();document.dispatchEvent(new Event('wd:plan'));$('[name=starting]:checked').focus({preventScroll:true})};
$('#savePlan').onclick=()=>{
 const content=['WebDone Co. / Custom app brief',draft,'What to prepare',prep.map(t=>'[ ] '+t).join('\n'),'Development prices are starting points. Hosting, licences and ongoing support are separate.','https://webdoneco.com/custom-development\nhello@webdoneco.com'].join('\n\n');
 const url=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));
 const el=document.createElement('a');el.href=url;el.download='WebDone-Co-App-Brief.txt';
 document.body.append(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(url),15000);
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
 results.textContent=!term?'':!count?'No matching questions. Try “cost”, “API” or “ownership”.':count+(count===1?' answer':' answers')+' found';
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
 data.subject='Custom development | '+channels;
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
