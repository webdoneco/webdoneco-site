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
}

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
const stageButtons=all('.station'), journey=$('#whyH');
let stage=0, rearmJourney=()=>{};
const changeStage=chooseGroup('.journey .choices button',index=>{
 $('.journey').dataset.choice=index;
 $('.journey').style.setProperty('--at',index);
 stageButtons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
 stage=index;
 all('.journey .option').forEach((item,i)=>{
   item.hidden=false;
   item.setAttribute('aria-hidden',String(i!==index));
 });
 rearmJourney();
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
   const sheet=$('link[href*="v7/sections.css"]');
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
 ['Show the work and the offer','Our headline tells you what we build. The two links let you check our work or start a project.'],
 ['Keep the action in reach','On a smaller screen the headline and project link come first. The illustration moves below them.']
];
chooseGroup('.device5 button',(index,button)=>{
 $('.studio5').dataset.view=index;
 $('#devState').textContent=button.textContent;
 $('.deviceCopy h3').textContent=designModes[index][0];
 $('.deviceCopy p').textContent=designModes[index][1];
 enter($('.deviceCopy'));
},1);

// Sample campaigns share the same business. No requests to ad services.
let channel=0;
const adPaths=[
 ['Google Search','Meet a specific need.','A buyer looking for a WordPress redesign already knows what they need. We take them to a page that explains the process and asks about their existing site.', ['Search','Service page','Quote'],'Plan a WordPress redesign.','Share your site and tell us what should change. We’ll outline the scope and send an estimate.'],
 ['Meta feed','Show why the change matters.','A store owner notices a familiar problem in their feed. We show how a shorter checkout works, then offer a review of their own store.', ['Feed','Store review','Enquiry'],'Simplify your checkout.','Show us where shoppers drop out. We’ll review the steps from basket to payment on mobile.']
];
function showCampaign(open){

 const state=open?'landing':channel?'meta':'google',data=adPaths[channel];
 $('.adDevice').dataset.state=state;
 all('[data-ad]').forEach(v=>v.hidden=v.dataset.ad!==state);
 $('#adRestart').hidden=!open;
 if($('.adStage').classList.contains('running'))enter($('[data-ad="'+state+'"]'));
 $('#adNext').hidden=open;
 $('#adBrief').hidden=!open;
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
 showCampaign(true);
 $('#adBrief').focus({preventScroll:true});
};
$('#adRestart').onclick=()=>{showCampaign(false);$('#adNext').focus({preventScroll:true})};

// Initialise the calculator as it approaches the viewport.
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
near('#opportunity',()=>{
 // A planning estimate only. Values never leave the page.
 const goal=$('#clientGoal'),wins=$('#wonClients'),fields=[goal,wins];
 const people=all('.person7'),help=$('#calcHelp'),hint=help.textContent;
 function calculate(){
   const bad=fields.find(input=>!input.validity.valid);
   for(const field of fields){
     const n=field.valueAsNumber;
     field.setAttribute('aria-invalid',String(!field.validity.valid));
     field.previousElementSibling.disabled=n<=Number(field.min);
     field.nextElementSibling.disabled=n>=Number(field.max);
   }
   help.textContent=bad?'Use a whole number from 1 to '+bad.max+'.':hint;
   help.classList.toggle('warn7',!!bad);
   const count=goal.valueAsNumber,won=wins.valueAsNumber;
   people.forEach((person,i)=>person.classList.toggle('filled',!bad&&i<won));
   const monthly=Math.ceil(count*10/won),weekly=Math.round(monthly*12/52);
   $('#goalResult').textContent=bad?'—':monthly.toLocaleString('en-GB');
   $('#goalPeriod').textContent=monthly===1&&!bad?'enquiry per month':'enquiries per month';
   $('#goalWeek').textContent=bad?'Please check the highlighted number.':weekly===0?'Less than one enquiry a week':'About '+weekly.toLocaleString('en-GB')+(weekly===1?' enquiry':' enquiries')+' a week';
   const needed=monthly===1?'one enquiry':monthly.toLocaleString('en-GB')+' enquiries';
   $('#goalCaption').textContent=bad?'Adjust the two numbers to see your estimate.':'If '+won+' in 10 enquiries become clients, '+needed+' could bring you '+count+(count===1?' new client.':' new clients.');
 }
 function updateEstimate(){
   calculate();
   document.dispatchEvent(new Event('wd:estimate'));
 }
 for(const input of fields){
   input.addEventListener('input',updateEstimate);
   for(const btn of [input.previousElementSibling,input.nextElementSibling]){
     btn.onclick=()=>{
       const min=Number(input.min),max=Number(input.max);
       const current=input.valueAsNumber;
       input.value=Number.isFinite(current)?Math.min(max,Math.max(min,Math.round(current)+Number(btn.dataset.step))):Number(input.defaultValue);
       updateEstimate();
     };
   }
 }
 $('#resetCalc').onclick=()=>{fields.forEach(input=>input.value=input.defaultValue);calculate()};
 calculate();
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
// Keep the milestone space stable as the copy changes. Auto-advance never moves focus.
let milestone=0, reschedule=()=>{};
const showMilestone=chooseGroup('.process5 button',i=>{
 milestone=i;
 $('.process5').style.setProperty('--progress',i*20+'%');
 all('.mile5').forEach((el,k)=>{
   el.hidden=false;
   el.setAttribute('aria-hidden',String(k!==i));
 });
 reschedule();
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
// One timer per visible section. Re-entering the viewport cannot stack timers.
const checks=all('.careMeter li');
const notes=[
 'Saving a restore point for the website and database.',
 'Testing the update on a private copy of the site.',
 'Checking forms, payments and confirmation pages.',
 'Writing up the changes, test results and open issues.',
 'All four checks are complete. The next cycle starts with a fresh backup.'
];
let completed=0;
function showChecks(n){
 completed=n;
 checks.forEach((el,i)=>el.classList.toggle('pass5',i<n));
 $('.radar5 b').textContent=n+'/'+checks.length;
 $('.radar5').style.setProperty('--done',100*n/checks.length+'%');
 $('#careStatus').textContent=notes[n];
}
function cycle(host,control,label,advance,delay){
 let timer,locked=false;
 const state=()=>{
   const paused=still||locked;
   control.textContent=still?'Next step':locked?'Resume':'Pause';
   control.setAttribute('aria-label',control.textContent+' · '+label);
   host.classList.toggle('paused6',paused);
   control.hidden=false;
 };
 function schedule(){
   clearTimeout(timer);
   if(still||locked||document.hidden||!host.classList.contains('running'))return;
   if(host===journey&&stack.contains(document.activeElement))return;
   timer=setTimeout(()=>{advance();schedule()},delay());
 }
 control.onclick=()=>{
   if(still)advance();else locked=!locked;
   state();schedule();
 };
 document.addEventListener('visibilitychange',schedule);
 document.addEventListener('wd:motion',()=>{state();schedule()});
 state();
 return schedule;
}
const process=$('#processH'),care=$('.careMonitor');
const processSteps=all('.process5 button').length;
rearmJourney=cycle(journey,$('#runJourney'),'Customer journey',()=>changeStage((stage+1)%stageButtons.length),()=>9000);
// Keep an active link available until the visitor finishes using it.
const stack=$('.journeyStack');
stack.addEventListener('focusin',rearmJourney);
stack.addEventListener('focusout',()=>queueMicrotask(rearmJourney));
reschedule=cycle(process,$('#runProcess'),'Our process',()=>showMilestone((milestone+1)%processSteps),()=>6500);
showChecks(still?checks.length:0);
const careTimer=cycle(care,$('#runCare'),'Website care',()=>showChecks((completed+1)%(checks.length+1)),()=>completed===checks.length?3000:1650);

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
 if(el===journey)rearmJourney();
 if(el===process)reschedule();
 if(el===care)careTimer();
 if(!on)return;
 if(el.matches('.work5')&&!el.classList.contains('seen5')){el.classList.add('seen5');enter(el)}
}
if('IntersectionObserver' in window){
 const scrollGate=new IntersectionObserver(items=>items.forEach(e=>visible(e.target,e.isIntersecting)),{rootMargin:'40px 0px'});
 observeTargets.forEach(el=>scrollGate.observe(el));
}else observeTargets.forEach(el=>visible(el,true));


})();
