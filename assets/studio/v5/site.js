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
  document.getAnimations().filter(a=>a.id==='entry').forEach(a=>{if(still)a.finish()});
};
pause.onclick=()=>{still=!still;sync()};
reduce.addEventListener('change',()=>{still=reduce.matches;sync()});
sync();
// Globe motion is isolated from the main thread, including the animation timer.
function globe(){
 const canvas=$('#earth'),orb=$('.orb'),url='/assets/studio/v3/world.js';
 let renderer,intersect=false,resumeTimer=0,scrolling=false,lastMessage='',pending=false,done=false;
 function fallback(){
   if(done)return;
   done=true;
   renderer?.terminate();
   const fresh=canvas.cloneNode(false);
   canvas.replaceWith(fresh);
   const script=document.createElement('script');
   script.src=url;
   document.head.append(script);
 }
 if(!canvas.transferControlToOffscreen || !window.Worker){fallback();return}
 function refresh(){
   if(done)return;
   const narrow=matchMedia('(max-width:800px)').matches;
   const run=intersect&&!document.hidden&&!still&&!scrolling&&!document.querySelector('dialog[open]');
   const data={run,size:narrow?540:810,delay:narrow?72:48};
   const key=JSON.stringify(data);
   if(lastMessage===key)return;
   lastMessage=key;
   try{
     if(!renderer){
       renderer=new Worker(url);
       renderer.onerror=fallback;
       const surface=canvas.transferControlToOffscreen();
       renderer.postMessage({...data,canvas:surface},[surface]);
     }else renderer.postMessage(data);
   }catch{fallback()}
 }
 if('IntersectionObserver' in window){
   new IntersectionObserver(([entry])=>{intersect=entry.isIntersecting;refresh()}).observe(orb);
 }else intersect=true;
 addEventListener('scroll',()=>{
   if(!intersect)return;
   if(!scrolling){scrolling=true;refresh()}
   clearTimeout(resumeTimer);
   resumeTimer=setTimeout(()=>{scrolling=false;refresh()},170);
 },{passive:true});
 orb.onpointermove=e=>{
   if(still||e.pointerType!=='mouse'||pending)return;
   pending=true;
   requestAnimationFrame(()=>{
     pending=false;
     const b=orb.getBoundingClientRect();
     if(!orb.matches(':hover'))return;
     orb.style.setProperty('--mx',((e.clientX-b.left)/b.width-.5)*14+'deg');
     orb.style.setProperty('--my',(.5-(e.clientY-b.top)/b.height)*14+'deg');
   });
 };
 orb.onpointerleave=()=>{orb.style.removeProperty('--mx');orb.style.removeProperty('--my')};
 matchMedia('(max-width:800px)').addEventListener('change',refresh);
 document.addEventListener('visibilitychange',refresh);
 document.addEventListener('viewerchange',refresh);
 pause.addEventListener('click',refresh);
 reduce.addEventListener('change',refresh);
 refresh();
}
globe();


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
 gate.observe($('.sky'));
 const art=new IntersectionObserver(rows=>rows.forEach(({target,isIntersecting})=>{
   if(isIntersecting){target.classList.add('paint');art.unobserve(target)}
 }),{rootMargin:'450px'});
 all('.studio,.demo').forEach(el=>art.observe(el));
}else all('.studio,.demo').forEach(el=>el.classList.add('paint'));


// All selectors in a group share the same pressed state, including keyboard users.
function chooseGroup(selector, activate, initial=0){
 const buttons=all(selector);
 const choose=index=>{
   buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
   activate(index,buttons[index]);
 };
 buttons.forEach((button,index)=>{
   button.addEventListener('click',()=>choose(index));
   button.addEventListener('keydown',e=>{
     const live=buttons.filter(b=>!b.hidden), at=live.indexOf(button);
     const move={ArrowRight:at+1,ArrowLeft:at-1,ArrowUp:at-1,ArrowDown:at+1,Home:0,End:live.length-1}[e.key];
     if(move===undefined||e.ctrlKey||e.metaKey||e.altKey)return;
     e.preventDefault();
     const next=live[(move+live.length)%live.length];
     next.focus();choose(buttons.indexOf(next));
   });
 });
 if(initial>=0)choose(initial);
 return choose;
}
function revealOnly(selector,index){
 all(selector).forEach((el,i)=>el.hidden=i!==index);
}
function enter(el){
 if(!still && el.animate && el.closest('.on5')) el.animate([{opacity:.45,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:330,easing:'ease-out',id:'entry'});
}
$('#brandPause').onclick=e=>{
 const show=$('#techH').classList.toggle('wide5'),btn=e.currentTarget;
 btn.setAttribute('aria-pressed',String(show));
 btn.setAttribute('aria-label',show?'Resume platform carousel':'Show all platforms');
 btn.querySelector('span').textContent=show?'Resume':'View all';
};
const stageButtons=all('.station');
const changeStage=chooseGroup('.journey .choices button',index=>{
 $('.journey').dataset.choice=index;
 stageButtons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
 revealOnly('.journey .option',index);
});
chooseGroup('.station',index=>changeStage(index),-1);
const setServices=chooseGroup('.services5nav button',index=>revealOnly('[data-service-group]',index));
function openService(hash,scroll){
 const target=document.getElementById(hash.slice(1));
 if(!target?.classList.contains('svcCard'))return;
 setServices(Number(target.closest('[data-service-group]').dataset.serviceGroup));
 if(scroll)requestAnimationFrame(()=>target.scrollIntoView({block:'center',behavior:'instant'}));
}
document.addEventListener('click',event=>{
 const href=event.target.closest('a')?.getAttribute('href');
 if(href?.startsWith('#'))openService(href,false);
});
addEventListener('hashchange',()=>openService(location.hash,false));
// Fragment entries need accurate positions even before other sections are visited.
const firstHash=location.hash;
if(firstHash){
 const target=document.getElementById(firstHash.slice(1));
 if(target?.closest('main')&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward'){
  root.classList.add('direct5');
  const stop=new AbortController();
  for(const key of ['wheel','pointerdown','touchstart','keydown']){
   addEventListener(key,()=>stop.abort(),{passive:true,once:true,signal:stop.signal});
  }
  async function align(){
   if(document.fonts)await document.fonts.ready;
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(stop.signal.aborted||location.hash!==firstHash)return;
    const gap=parseFloat(getComputedStyle(root).scrollPaddingTop)||96;
    const bounds=target.getBoundingClientRect();
    const offset=target.matches('.svcCard')?Math.max(gap,(innerHeight-bounds.height)/2):gap;
    const distance=bounds.top-offset;
    if(Math.abs(distance)>1)window.scrollTo({top:scrollY+distance,behavior:'instant'});
   }));
  }
  addEventListener('load',()=>{
   align();
   // The media-switched CSS can finish after window.load.
   const sheet=$('link[href*="v5/sections.css"]');
   if(sheet&&sheet.media!=='all')sheet.addEventListener('load',align,{once:true});
   setTimeout(()=>{align();requestAnimationFrame(()=>requestAnimationFrame(()=>{
    stop.abort();root.classList.add('aligned5');
   }))},450);
  },{once:true});
 }
}
openService(location.hash,false);

const designModes=[
 ['Map the next step','Put the key details and the main action where visitors can spot them at a glance.'],
 ['Give the work room','Large photography sets the scene. A clear link takes visitors straight to available homes.'],
 ['Keep the action in reach','Reframe the image, shorten the navigation and make each button easy to tap with a thumb.']
];
chooseGroup('.device5 button',(index,button)=>{
 $('.studio5').dataset.view=index;
 $('#devState').textContent=button.textContent;
 $('.deviceCopy h3').textContent=designModes[index][0];
 $('.deviceCopy p').textContent=designModes[index][1];
 enter($('.deviceCopy'));
},1);

// Sample campaigns share the same business. No requests to ad services.
let channel=0,landing=false;
const adPaths=[
 ['Google Search','Answer a specific search.','Someone looking for a home extension architect already has a project in mind. We match the search to a service page with a clear way to book.', ['Search','Service page','Book a call'],'Plan your extension.','Bring a floor plan or an idea. Explore the scope, budget and planning process on a 20-minute call.'],
 ['Meta feed','Show what’s possible.','A family scrolling through their feed may be thinking about moving. Show how a redesign could create more space in their existing home.', ['Feed','Project story','Consultation'],'A new way to live here.','An open kitchen, a sunlit workspace or room for guests. Talk through what you could change at home.']
];
function showCampaign(open){
 landing=open;
 const state=open?'landing':channel?'meta':'google',data=adPaths[channel];
 $('.adDevice').dataset.state=state;
 all('[data-ad]').forEach(v=>v.hidden=v.dataset.ad!==state);
 $('#adRestart').hidden=!open;
 if($('.adStage').classList.contains('running'))enter($('[data-ad="'+state+'"]'));
 $('#adNext span').textContent=open?'Try the booking demo':'Follow the ad';
 $('[data-ad="landing"] b').textContent=data[4];
 $('[data-ad="landing"] p').textContent=data[5];
}
chooseGroup('.adChannels button',index=>{
 channel=index;
 const data=adPaths[index];
 ['small','h3','p'].forEach((tag,i)=>$('#adCopy '+tag).textContent=data[i]);
 all('.adPath span').forEach((s,i)=>s.textContent=data[3][i]);
 showCampaign(false);
 enter($('#adCopy'));
});
$('#adNext').onclick=()=>{
 if(!landing){showCampaign(true);return}
 (mobile.matches?$('.book5'):$('#automationH')).scrollIntoView();
 $('#job5').focus({preventScroll:true});
};
$('#adRestart').onclick=()=>{showCampaign(false);$('#adNext').focus({preventScroll:true})};

// Install heavier calendar and calculation logic as visitors approach the tools.
// Focus events also initialise the controls immediately for keyboard navigation.
function near(selector,init){
 const host=$(selector);
 if(!('IntersectionObserver' in window)){init();return}
 let ready=false;
 function prepare(){
  if(ready)return;
  ready=true;gate.disconnect();
  host.removeEventListener('focusin',prepare,true);
  host.removeEventListener('pointerdown',prepare,true);
  init();
 }
 const gate=new IntersectionObserver(entries=>{
  if(entries.some(e=>e.isIntersecting))prepare();
 },{rootMargin:'950px 0px'});
 gate.observe(host);
 host.addEventListener('focusin',prepare,true);
 host.addEventListener('pointerdown',prepare,true);
}
near('#automationH',()=>{
// Generate example business days in the same zone as the available times.
const london=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',day:'numeric',month:'numeric',year:'numeric'}).format(new Date()).split('/').map(Number);
const calendar=new Date(Date.UTC(london[2],london[1]-1,london[0],12));
const formats=new Map();
const datePart=(date,options)=>{
 const key=JSON.stringify(options);
 if(!formats.has(key))formats.set(key,new Intl.DateTimeFormat('en-GB',{...options,timeZone:'Europe/London'}));
 return formats.get(key).format(date);
};
const days=[],hours=['09:00','10:30','11:30','13:00','14:30','16:00'];
let day=0,hour=1;
while(days.length<5){
 calendar.setUTCDate(calendar.getUTCDate()+1);
 if(![0,6].includes(calendar.getUTCDay()))days.push(new Date(calendar));
}
function sampleButton(parent,txt,number){
 const b=document.createElement('button');b.type='button';b.textContent=txt;
 if(number){
   const num=document.createElement('b');num.textContent=number;b.append(num);
 }
 $(parent).append(b);return b;
}
days.forEach(date=>{
 const b=sampleButton('.week5',datePart(date,{weekday:'short'}),date.getUTCDate());
 b.setAttribute('aria-label',datePart(date,{weekday:'long',month:'long',day:'numeric'}));
});
hours.forEach(val=>sampleButton('.slots5',val));
function meetingInfo(done=false){
 const date=days[day],time=datePart(date,{weekday:'short',day:'numeric',month:'short'})+' · '+hours[hour]+' London';
 const job=$('#job5'),method=$('#method5').value;
 const owner=['Extensions architect','New homes team','Renovation specialist'][job.selectedIndex];
 $('#month5').textContent=datePart(date,{month:'long',year:'numeric'});
 $('#meetDate').textContent=time;
 $('#meetOwner').textContent=job.value+' → '+owner;
 $('#meetMail').textContent=done?'Demo confirmation ready · reminder 1 hour before':method+' confirmation and reminder';
 $('#meetSummary').textContent=method+' · '+time+'. '+owner+' assigned to your '+job.value.toLowerCase()+' enquiry. A reminder is set for one hour before the call.';
}
chooseGroup('.week5 button',i=>{day=i;meetingInfo()});
chooseGroup('.slots5 button',i=>{hour=i;meetingInfo()},hour);
all('.meetOptions select').forEach(select=>select.onchange=()=>meetingInfo());
function simulateBooking(done){
 $('#automationH').classList.toggle('booked5',done);
 $('#meeting').hidden=done;$('#confirmed5').hidden=!done;
 meetingInfo(done);
 $(done?'#confirmed5':'#job5').focus({preventScroll:true});
 if(mobile.matches && $('.book5').getBoundingClientRect().top<55)$('.book5').scrollIntoView({block:'start'});
}
$('#book5').onclick=()=>simulateBooking(true);
$('#rebook5').onclick=()=>simulateBooking(false);

});
near('#opportunity',()=>{
// Round at each funnel stage. All figures stay on this device.
const num=id=>Number($('#'+id).value);
const numeric=new Intl.NumberFormat('en-GB');
const amountFormats=new Map();
const formatAmount=(v,money=false)=>{
 const compact=Math.abs(v)>=1000000;
 const opt={maximumFractionDigits:compact||money?2:0,notation:compact?'compact':'standard'};
 if(money)Object.assign(opt,{style:'currency',currency:$('#money5').value,currencyDisplay:'narrowSymbol',minimumFractionDigits:0});
 const key=(money?opt.currency:'number')+opt.notation;
 if(!amountFormats.has(key))amountFormats.set(key,new Intl.NumberFormat('en-GB',opt));
 return amountFormats.get(key).format(v);
};
const funnel=(visits,rate,close)=>{
 const enquiries=Math.round(visits*rate/100),sales=Math.round(enquiries*close/100);
 return [visits,enquiries,sales,Math.round(sales*num('worth5')*100)/100];
};
function calculate(){
 all('.range5 input').forEach(input=>{
  input.previousElementSibling.value=numeric.format(Number(input.value))+input.dataset.unit;
  input.style.setProperty('--val',(input.value-input.min)/(input.max-input.min)*100+'%');
 });
 const valid=all('.pair5 input').every(input=>input.validity.valid);
 const now=funnel(num('traffic'),num('current'),num('closeNow'));
 const next=funnel(num('traffic')+num('lift5'),num('target'),num('closeGoal'));
 const diff=Math.round((next[3]-now[3])*100)/100,largest=Math.max(now[3],next[3],1);
 $('#delta').textContent=valid?(diff>0?'+':'')+formatAmount(diff,true):'—';
 $('#delta').classList.toggle('minus5',valid&&diff<0);
 $('#barNow').style.width=(valid?now[3]*100/largest:0)+'%';
 $('#barGoal').style.width=(valid?next[3]*100/largest:0)+'%';
 all('.modelOut tbody tr').forEach((row,i)=>{
   [now,next].forEach((vals,j)=>{
    const cell=row.cells[j+1];
    cell.textContent=valid?formatAmount(vals[i],i===3):'—';
    cell.title=valid?numeric.format(vals[i])+(i===3?' '+$('#money5').value:''):'';
   });
 });
 $('#calcExplain').textContent=valid?'Estimates exclude costs. We round visits × enquiry rate to get enquiries, then round enquiries × sales rate to get sales.':'Enter 1–10,000,000 visits and a sale value between 0 and 100,000,000.';
}
const setScenario=chooseGroup('.scenario5 button',i=>{
 $('#lift5').value=i===0?500:0;
 $('#target').value=num('current')+(i===1?1:0);
 $('#closeGoal').value=num('closeNow')+(i===2?5:0);
 $('.modelOut [data-go]').dataset.go=['seo','site','ai'][i];
 calculate();
});
$('.modelInputs').addEventListener('input',calculate);
$('#resetCalc').onclick=()=>{
 all('.modelInputs input').forEach(item=>item.value=item.defaultValue);
 $('#money5').selectedIndex=0;setScenario(0);
};


});
// Sector examples, process and partnership layers
const industries=all('#sectorGrid button'),moreIndustries=$('#sectorMore'),searchBox=$('#sectorSearch');
const setIndustry=chooseGroup('#sectorGrid button',(index,button)=>{
 const [heading,...fields]=button.dataset.story.split('|');
 $('#industryView h3').textContent=heading;
 $('#industryView small').textContent=button.textContent;
 $('.sectorStamp').replaceChildren(button.querySelector('svg').cloneNode(true));
 all('#industryView li').forEach((li,i)=>li.textContent=fields[i]);
 $('#industryView a').dataset.go=fields[3];
 enter($('#industryView h3'));
});
function matchSectors(){
 const term=searchBox.value.trim().toLowerCase();
 const showAll=expanded(moreIndustries);
 industries.forEach((b,i)=>b.hidden=i!==industries.length-1&&(term?!b.textContent.toLowerCase().includes(term):!showAll&&i>8));
 if(term || !industries.some(b=>!b.hidden&&b.getAttribute('aria-pressed')==='true'))setIndustry(industries.findIndex(b=>!b.hidden));
 moreIndustries.firstChild.nodeValue=showAll?'Show fewer ':'All industries ';
 moreIndustries.hidden=!!term;
}
searchBox.oninput=matchSectors;
moreIndustries.onclick=()=>{
 moreIndustries.setAttribute('aria-expanded',String(!expanded(moreIndustries)));matchSectors();
 if(!expanded(moreIndustries)&&$('#sectorGrid').getBoundingClientRect().top<0)$('#sectorGrid').scrollIntoView({block:'center'});
};
matchSectors();
industries.forEach(b=>b.addEventListener('click',()=>{
 if(mobile.matches)$('#industryView').scrollIntoView({block:'nearest'});
}));
chooseGroup('.process5 button',i=>{
 $('.process5').style.setProperty('--progress',i*20+'%');
 revealOnly('.mile5',i);
});
const sculpture=$('.agencyScene');
chooseGroup('.agencySteps button',i=>sculpture.dataset.layer=i);
let ticking=false;
sculpture.onpointermove=e=>{
 if(e.pointerType!=='mouse'||still||ticking)return;
 ticking=true;requestAnimationFrame(()=>{
  ticking=false;if(!sculpture.matches(':hover'))return;
  const box=sculpture.getBoundingClientRect();
  sculpture.style.setProperty('--rx',((e.clientX-box.left)/box.width-.5)*16+'deg');
  sculpture.style.setProperty('--ry',(.5-(e.clientY-box.top)/box.height)*12+'deg');
 });
};
sculpture.onpointerleave=()=>{sculpture.style.removeProperty('--rx');sculpture.style.removeProperty('--ry')};
const careStart=$('#runCare');
let ranCare=false;
function careDemo(){
 if(careStart.disabled)return;
 ranCare=true;
 careStart.disabled=true;
 const checks=all('.careMeter li');
 let completed=still?checks.length:0;
 function advance(){
  if(still)completed=checks.length;
  checks.forEach((el,i)=>el.classList.toggle('pass5',i<completed));
  $('.radar5 b').textContent=completed+'/'+checks.length;
  $('.radar5').style.setProperty('--done',100*completed/checks.length+'%');
  if(completed===checks.length){
    $('#careStatus').textContent='Demo complete. A care report records the changes, test results and any open issues.';
    careStart.disabled=false;$('#runCare span').textContent='Replay';
  }else{
    $('#careStatus').textContent=['Demo · Saving a copy of the website and database.','Demo · Testing the update on a private copy.','Demo · Checking the forms and checkout flow.','Demo · Preparing the handover notes.'][completed++];
    setTimeout(advance,1200);
  }
 }
 advance();
}
careStart.onclick=careDemo;

const answers=all('#answers5 details'),moreQA=$('#allQA');
let topic=0,full=false;
function filterAnswers(reset){
 const term=$('#qaSearch').value.toLowerCase().trim();
 const matching=answers.filter(el=>(!topic||Number(el.dataset.topic)===topic)&&el.textContent.toLowerCase().includes(term));
 const limit=full||term?matching.length:5;
 answers.forEach(el=>el.hidden=!matching.slice(0,limit).includes(el));
 if(reset&&matching.length)matching[0].open=true;
 $('#noFaq').hidden=matching.length>0;
 moreQA.hidden=matching.length<=5||!!term;
 moreQA.setAttribute('aria-expanded',String(full));
 moreQA.firstChild.nodeValue=full?'Fewer questions ':'More questions ';
}
chooseGroup('#topics5 button',index=>{topic=index;full=false;filterAnswers(true)});
$('#qaSearch').oninput=()=>{full=false;filterAnswers(true)};
moreQA.onclick=()=>{
 full=!full;filterAnswers(false);
 if(!full)$('#answers5').scrollIntoView({block:'start'});
};

// Run decorative movement only while its section is nearby.
const observeTargets=all('main>section,.tech,.features,.engine,.studio,.adStage,.careMonitor,.work5');
function visible(el,on){
 el.classList.toggle('running',on);
 if(el.matches('section')){
   el.classList.toggle('on5',on);
   if(on&&!el.classList.contains('seen5')){
     el.classList.add('seen5');
     const title=el.querySelector('.section-head,.center,.duet5 .kicker');
     if(title)enter(title);
   }
 }
 if(!on)return;
 if(el.matches('.adStage'))el.classList.add('paint');
 if(el.matches('.careMonitor')&&!ranCare&&!still)careDemo();
 if(el.matches('.work5')&&!el.classList.contains('seen5')){el.classList.add('seen5');enter(el)}
}
if('IntersectionObserver' in window){
 const scrollGate=new IntersectionObserver(items=>items.forEach(e=>visible(e.target,e.isIntersecting)),{rootMargin:'40px 0px'});
 observeTargets.forEach(el=>scrollGate.observe(el));
}else observeTargets.forEach(el=>visible(el,true));


})();
