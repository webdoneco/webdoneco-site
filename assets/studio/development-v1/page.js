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

$('#brandPause').setAttribute('aria-label','View all platforms');
$('#brandPause').onclick=e=>{
 const show=$('#techH').classList.toggle('wide5'),btn=e.currentTarget;
 btn.setAttribute('aria-pressed',String(show));
 btn.setAttribute('aria-label',show?'Resume platform carousel':'View all platforms');
 btn.querySelector('span').textContent=show?'Resume':'View all';
};

// Demo state stays in the browser. No order, account or approval is submitted.
const lab=$('.tryLab'),layouts=all('[data-layout]'),views=all('button[data-size]');
const noScroll = el=>el.focus({preventScroll:true});
function press(options,active){
 options.forEach(el=>el.setAttribute('aria-pressed',String(el===active)));
}
const guides={
 enquiry:'Explore a home, then switch between desktop, tablet and phone to see how the design adapts.',
 shop:'Choose a finish, add headphones to your bag and change quantities. This sample store takes no payments.',
 portal:'Open a design, approve it or ask for changes. The project updates here without sending a message.'
};
function tellLayout(){
 const selected=$('[data-layout][aria-pressed=true]');
 const device=$('button[data-size][aria-pressed=true]').getAttribute('aria-label');
 $('#labCaption').textContent=selected.textContent.trim()+' · '+device;
 $('#labGuide').textContent=guides[selected.dataset.layout];
}
const demoIds={enquiry:'#business-website',shop:'#online-store',portal:'#client-portal'};
function activeDemo(){
 return layouts.find(b=>demoIds[b.dataset.layout]===location.hash);
}
function showConcept(b){
 press(layouts,b);
 all('[data-example]').forEach(example=>{
   example.hidden=example.dataset.example!==b.dataset.layout;
 });
 tellLayout();
}
layouts.forEach(b=>b.onclick=()=>{
 showConcept(b);
 if(activeDemo())history.replaceState(history.state,'',demoIds[b.dataset.layout]);
});
function useSharedDemo(){
 const target=activeDemo();
 if(target)showConcept(target);
}
useSharedDemo();
addEventListener('hashchange',useSharedDemo);
views.forEach(b=>b.onclick=()=>{press(views,b);lab.dataset.size=b.dataset.size;tellLayout()});
all('[data-demo],[data-back]').forEach(b=>b.onclick=()=>{
 const show=b.hasAttribute('data-demo');
 $('.buildings .tryMore').hidden=!show;
 $('.buildings .tryContent').hidden=show;
 noScroll($(show?'[data-back]':'[data-demo]'));
});

// Product variants, favourite and bag. Use one set of quantities for the bag badge and subtotal.
const store=$('.arcShop'),bag=$('#arcCart'),colours=all('[data-colour]'),bagLink=$('#arcBag');
const price=189,bagRows=$('.arcRows'),cart=new Map();
const productImage=key=>'/assets/studio/development-v1/arc-'+key+'.webp';
const save=$('#arcSave');
save.onclick=()=>{
 const saved=save.getAttribute('aria-pressed')!=='true';
 save.setAttribute('aria-pressed',String(saved));
 save.setAttribute('aria-label',saved?'Remove saved headphones':'Save headphones');
};
colours.forEach(btn=>{
 const key=btn.dataset.colour,name=btn.getAttribute('aria-label');
 btn.onclick=()=>{
   press(colours,btn);
   store.dataset.finish=key;
   $('#arcPhoto').src=productImage(key);
   $('.arcTone strong').textContent=name;
 };
 const row=document.createElement('div');
 row.className='arcRow';
 row.innerHTML='<img width="48" height="48" alt=""><div><strong>Arc One</strong><span></span></div>'+
   '<div class="arcQty"><button type="button">−</button><b>0</b><button type="button">+</button></div>';
 row.hidden=true;
 row.querySelector('span').textContent=name;
 bagRows.append(row);
 const [minus,plus]=row.querySelectorAll('button');
 minus.setAttribute('aria-label','Remove one '+name);
 plus.setAttribute('aria-label','Add one '+name);
 cart.set(key,{row,qty:0,plus,minus});
 minus.onclick=()=>{
   changeBag(key,-1);
   if(row.hidden)noScroll(bagRows.querySelector('.arcRow:not([hidden]) button')||$('#arcContinue'));
 };
 plus.onclick=()=>changeBag(key,1);
});
function changeBag(key,change){
 const line=cart.get(key);
 line.qty=Math.min(9,Math.max(0,line.qty+change));
 line.row.hidden=line.qty===0;
 if(line.qty)line.row.querySelector('img').src=productImage(key);
 line.row.querySelector('b').textContent=line.qty;
 line.plus.disabled=line.qty>=9;
 if(line.plus.disabled&&document.activeElement===line.plus)noScroll(line.minus);
 const count=Array.from(cart.values()).reduce((n,item)=>n+item.qty,0);
 bagLink.querySelector('b').textContent=count;
 bagLink.setAttribute('aria-label','View bag, '+count+(count===1?' item':' items'));
 $('#arcPrice').textContent='$'+(price*count).toLocaleString('en-US');
 $('.arcEmpty').hidden=count!==0;
 bagRows.hidden=count===0;
}
let bagOpener=bagLink;
function openBag(opener){
 if(opener)bagOpener=opener;
 bag.hidden=!opener;$('.arcShow').hidden=!!opener;
 noScroll(opener?$('#arcBack'):bagOpener);
}
bagLink.onclick=()=>openBag(bagLink);
$('#arcAdd').onclick=e=>{
 const key=store.dataset.finish;
 changeBag(key,1);
 openBag(e.currentTarget);
};
$('#arcBack').onclick=$('#arcContinue').onclick=()=>openBag(null);
store.addEventListener('keydown',e=>{if(e.key==='Escape'&&!bag.hidden)openBag(null)});

// Project review. Decisions are reversible and survive layout and device changes.
const files=all('.fileStack button'),review=$('.spaceReview'),overview=$('.spaceHome');
const demoFiles={
 home:['Homepage','Review the lead image and the main call to action.'],
 shop:['Product page','Check the finish selector and the add-to-bag button.'],
 brand:['Brand mark','Check the mark against a dark background.']
};
let activeFile,decisions,comments;
const editsPane=$('.editOptions');
const commentsByFile={
 home:['Make the headline larger','Move the button above the fold'],
 shop:['Show the colour names','Make the bag button stand out'],
 brand:['Add more space around the logo','Try a light background']
};
function updatePortal(){
 let approved=0,edits=0;
 files.forEach(btn=>{
   const key=btn.dataset.file,value=decisions[key];
   if(value==='approved')approved++;
   if(value==='edits')edits++;
   btn.dataset.state=value||'pending';
   const label=btn.querySelector('small');
   label.dataset.category ||= label.textContent;
   label.textContent=value==='edits'?'1 comment':label.dataset.category;
   btn.querySelector('b').textContent=value==='approved'?'Approved':value==='edits'?'Edits':'Review';
 });
 const percent=Math.round(100*approved/files.length);
 const left=files.length-approved-edits;
 $('.spaceGauge strong').textContent=percent+'%';
 $('.spaceGauge circle:last-child').setAttribute('stroke-dashoffset',100-percent);
 $('#spaceProgress').textContent=approved+' of '+files.length+' designs approved';
 $('#spaceCount').textContent=left?left+' to review':edits?'Edits requested':'All approved';
}
function closeReview(){
 overview.hidden=false;review.hidden=editsPane.hidden=true;
 if(activeFile)noScroll(activeFile);
}
function resetPortal(){
 decisions={brand:'approved'};comments={};
 activeFile=null;
 closeReview();updatePortal();
 $('#portalNotice').textContent='';
}
$('#spaceReset').onclick=resetPortal;
resetPortal();
files.forEach(btn=>btn.onclick=()=>{
 activeFile=btn;
 const key=btn.dataset.file,state=decisions[key];
 overview.hidden=true;review.hidden=false;
 $('.proofVisual').dataset.preview=key;
 $('.spaceSub span').textContent=state==='edits'?'Changes requested':state==='approved'?'Approved':'Awaiting review';
 $('#proofName').textContent=demoFiles[key][0];
 $('.proofText p').textContent=comments[key]?'Your note — '+comments[key]:demoFiles[key][1];
 $('#approveFile').setAttribute('aria-pressed',String(state==='approved'));
 $('#reviseFile').setAttribute('aria-pressed',String(state==='edits'));
 noScroll($('#spaceBack'));
});
function decide(state){
 const key=activeFile.dataset.file;
 if(state==='approved')delete comments[key];
 decisions[key]=state;
 updatePortal();closeReview();
 $('#portalNotice').textContent=demoFiles[key][0]+(state==='approved'?' approved. ':' changes requested. ')+$('#spaceProgress').textContent+'.';
}
$('#approveFile').onclick=()=>decide('approved');
$('#reviseFile').onclick=()=>{
 const key=activeFile.dataset.file;
 $('#editTitle').textContent=demoFiles[key][0];
 all('.editChoice').forEach((button,i)=>{
   const comment=commentsByFile[key][i];
   button.querySelector('span').textContent=comment;
   button.onclick=()=>{comments[key]=comment;decide('edits')};
 });
 review.hidden=true;editsPane.hidden=false;
 noScroll($('#editBack'));
};
$('#editBack').onclick=()=>{
 editsPane.hidden=true;review.hidden=false;noScroll($('#reviseFile'));
};
editsPane.addEventListener('keydown',e=>{if(e.key==='Escape')$('#editBack').click()});
$('#spaceBack').onclick=closeReview;
review.addEventListener('keydown',e=>{if(e.key==='Escape')closeReview()});


// Let visitors pause the process. No timers when the section or tab is out of view.
const steps=all('[data-step]'),examples=all('.buildStep'),play=$('#playSteps'),walk=$('#delivery');
let cursor=0,paused=false,timer;
function schedule(){
 clearTimeout(timer);
 const moving=!paused&&!still;
 const active=moving && walk.classList.contains('running')&&!document.hidden;
 $('#buildDetail').setAttribute('aria-live',moving?'off':'polite');
 play.hidden=still;
 play.textContent=moving?'Ⅱ  Pause':'▶  Play';
 const bar=$('.buildProgress i');
 bar.getAnimations?.().forEach(a=>a.cancel());
 if(active){
   bar.animate?.([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:8500,fill:'forwards'});
   timer=setTimeout(()=>stage((cursor+1)%steps.length),8500);
 }
}
function stage(i){
 cursor=i;press(steps,steps[i]);
 steps.forEach((step,index)=>step.classList.toggle('past',index<i));
 examples.forEach((item,index)=>item.hidden=index!==i);
 schedule();
}
steps.forEach((b,i)=>b.onclick=()=>stage(i));
play.onclick=()=>{paused=!paused;schedule()};
document.addEventListener('wd:motion',schedule);
document.addEventListener('visibilitychange',schedule);
const areas=all('main>section,.tech');
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>{
   for(const e of entries){
     e.target.classList.toggle('running',e.isIntersecting);
     if(e.target===walk)schedule();
   }
 });
 areas.forEach(area=>observer.observe(area));
}else areas.forEach(area=>area.classList.add('running'));
schedule();

// A–Z directory. Its links and letters remain readable without JavaScript.
let keepGoal=false;
const nicheInput=$('#azChosen'), nichePanel=$('#azSelection');
function cleanName(value){
 return value.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').trim().replace(/\s+/g,' ');
}
function nicheLine(){
 const value=cleanName(nicheInput.value);
 return nichePanel.hidden||!value?'':'Website type or niche — '+value;
}
function resetNiche(){
 nichePanel.hidden=true;
 nicheInput.value='';
 $('#azName').value='';
 $('#azName').setCustomValidity('');
}
function chatDraft(){
 return baseChat+'?text='+encodeURIComponent('Hi WebDone Co. Please review my website brief.\n\n'+draft);
}
function initDirectory(){
 const section=$('#website-types'),grid=$('#azList'),find=$('#azFind'),custom=$('#azName');
 const letters=all('.azIndex button'),pager=$('.azPager'),empty=$('.azEmpty'),fold=$('.azFold');
 const normal=value=>value.toLowerCase().normalize('NFKD').replace(/[\s\u0300-\u036f’'&.-]+/g,'');
 const groups=all('.azGroup').map(el=>({
   el,initial:el.dataset.initial,
   items:Array.from(el.querySelectorAll('a'),a=>({
     a,title:normal(a.textContent),terms:(a.dataset.terms||'').split(' ').map(normal)
   }))
 }));
 let current=0,showAll=false;
 const sizes=['(min-width:580px)','(min-width:870px)','(min-width:1120px)'].map(q=>matchMedia(q));
 const columns=()=>sizes.filter(m=>m.matches).length+1;
 const start=()=>Math.min(current,groups.length-columns());
 function render(){
   const query=normal(cleanName(find.value).replace(/\s+(?:web\s*)?sites?$/i,'')),first=start(),last=first+columns()-1;
   const active=groups[current].initial;
   let count=0;
   groups.forEach(({el,items},i)=>{
     const inRange=i>=first&&i<=last;
     let matched=0;
     items.forEach(({a,title,terms})=>{
       const hit=!query||title.includes(query)||(query.length>=3&&terms.some(t=>t.includes(query)));
       a.hidden=!hit;
       if(hit)matched++;
     });
     el.hidden=query?!matched:!showAll&&!inRange;
     el.style.setProperty('--matches',matched||1);
     el.classList.toggle('azFocus',!query&&!showAll&&i===current);
     if(!el.hidden)count+=matched;
   });
   letters.forEach((button,n)=>{
     const selected=!query&&(showAll?n===0:button.dataset.letter===active);
     button.setAttribute('aria-pressed',String(selected));
     button.classList.toggle('azRange',!query&&!showAll&&n>first&&n<=last+1);
   });
   grid.classList.toggle('azSearching',!!query);
   empty.hidden=count>0;
   grid.hidden=!count;
   pager.hidden=!!query||showAll;
   const counter=$('#azCount');
   counter.hidden=!pager.hidden;
   counter.textContent=count+(query?(count===1?' match':' matches'):' types');
   fold.hidden=!showAll||!!query;
   const span=columns()===1?active:(groups[first].initial+' to '+groups[last].initial);
   $('#azStatus').textContent=count+(count===1?' website type':' website types')+(query||showAll?'':' from '+span);
 }
 function browse(index,allTypes=false){
   find.value='';showAll=allTypes;current=index;
   render();
 }
 letters.forEach((button,n)=>button.onclick=()=>browse(Math.max(0,n-1),!n));
 $('#azBack').onclick=()=>browse(start()===0?groups.length-columns():Math.max(0,start()-columns()));
 $('#azNext').onclick=()=>browse(start()+columns()>=groups.length?0:start()+columns());
 fold.querySelector('button').onclick=()=>{
   browse(0);noScroll(letters[1]);section.scrollIntoView({block:'start'});
 };
 find.addEventListener('input',render);
 find.addEventListener('keydown',e=>{
   if(e.key==='Enter'&&!e.isComposing){
     e.preventDefault();
     if(!empty.hidden)$('#azUseSearch').click();
     else{
       const shown=grid.querySelectorAll('.azGroup:not([hidden]) a:not([hidden])');
       if(shown.length)shown[0].focus();
     }
   }
 });
 sizes.forEach(m=>m.addEventListener('change',render));
 // Keep the visitor's explicit platform and feature choices when a new type is selected.
 $('.briefInputs').addEventListener('change',()=>{keepGoal=true});
 all('[data-pf],.useLayout').forEach(a=>a.addEventListener('click',()=>{keepGoal=true}));
 function choose(value,goal){
   nicheInput.value=cleanName(value);
   nichePanel.hidden=false;
   if(!keepGoal){
     const radio=$('[name=goal][value="'+(goal||'enquiry')+'"]');
     radio.checked=true;
   }
   refreshBrief();
   const heading=$('#planH');
   heading.tabIndex=-1;
   noScroll(heading);
   if(location.hash!=='#planner')location.hash='planner';
   else $('#planner').scrollIntoView({block:'start'});
 }
 grid.addEventListener('click',e=>{
   const a=e.target.closest('a');
   if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   e.preventDefault();choose(a.textContent,a.dataset.goal);
 });
 $('#azUseSearch').onclick=()=>choose(find.value);
 custom.oninput=()=>custom.setCustomValidity('');
 $('#azCustom').onsubmit=e=>{
   e.preventDefault();
   const value=cleanName(custom.value);
   if(!value){
     custom.setCustomValidity('Enter your niche to continue.');
     custom.reportValidity();
     return;
   }
   choose(value);
 };
 nicheInput.addEventListener('input',refreshBrief);
 $('#azRemove').onclick=()=>{
   resetNiche();refreshBrief();noScroll($('[name=goal]:checked'));
 };
 chat.addEventListener('click',e=>{
   if(brief.hidden||!nicheLine()||e.defaultPrevented)return;
   e.preventDefault();
   window.open(chatDraft(),'_blank','noopener,noreferrer');
 });
 // Load one small type atlas as the section approaches. Text is the fallback.
 function loadLetters(){
   const sheet=new Image();
   sheet.onload=()=>section.classList.add('azReady');
   sheet.src='/assets/studio/development-v1/type-az.webp';
 }
 if('IntersectionObserver' in window){
   const near=new IntersectionObserver(entries=>{
     if(entries.some(e=>e.isIntersecting)){near.disconnect();loadLetters()}
   },{rootMargin:'550px'});
   near.observe(section);
 }else loadLetters();
 render();
 $('.azTools').hidden=$('.azIndex').hidden=$('#azCustom').hidden=false;
}

// Read the price and time from the comparison so the planner stays in sync.
const choice=$('#platformSelect'),deadline=$('#launchSelect'),brief=$('.includeBrief'),note=$('#agencyMessage');
const chat=$('#openWhatsApp'),baseChat=chat.href,attach=$('#applyBrief');
const fit={enquiry:'wordpress',shop:'shopify',book:'wix',portal:'custom'};
const tasks={enquiry:'an enquiry form and clear service pages',shop:'product pages, stock and checkout',book:'service details and an appointment request',portal:'private sign-in, user roles and file access'};
const work={new:'Plan a new website with ',redesign:'Review existing pages and redesign the journey with ',migration:'Map old URLs and migrate the site with '};
let draft='';
function include(on){
 brief.hidden=!on;
 note.required=!on;
 note.setCustomValidity('');
 $('#messageTitle').textContent=on?'Anything else? (optional)':'What do you need?';
 $('#included').textContent=on?draft:'';
 chat.href=on&&!nicheLine()?chatDraft():baseChat;
 $('#howChat').hidden=!on;
 chat.querySelector('span').textContent=on?'Review brief in WhatsApp':'Chat on WhatsApp';
 attach.firstChild.textContent=on?'Review my enquiry ':'Add brief to enquiry ';
 document.dispatchEvent(new Event('wd:plan'));
}
function refreshBrief(){
 const task=$('[name=goal]:checked'),build=$('[name=build]:checked');
 const proposed=choice.value==='auto', key=proposed?fit[task.value]:choice.value;
 const tile=$('.platform[data-key="'+key+'"]');
 const name=tile.dataset.label,amount=tile.querySelector('strong').textContent;
 const weeks=tile.querySelector('.pfCost span:last-child').textContent.trim();
 const scope=work[build.value]+tasks[task.value]+'.';
 all('.featureList').forEach(group=>group.hidden=group.dataset.for!==task.value);
 const options=all('.featureList:not([hidden]) input:checked').map(input=>input.value);
 const tags=$('#featureSummary');
 tags.replaceChildren();
 tags.hidden=!options.length;
 options.forEach(option=>{
   const tag=document.createElement('span');tag.textContent=option;tags.append(tag);
 });
 $('#recLabel').textContent=proposed?'Suggested platform':'Your platform choice';
 $('#recHeading').textContent=name;
 const check=fit[task.value]!==key&&!proposed;
 $('#reason').textContent=check?'We’ll confirm whether '+name+' supports your chosen features and flag any extra work or fees.':tile.dataset.match;
 $('#startPrice').textContent=amount;
 $('#estimated').textContent=weeks;
 $('#scopeHint').textContent=scope;
 $('#projectType').textContent=build.nextElementSibling.textContent.trim();
 $('#projectDate').textContent=deadline.value==='Flexible'?'Flexible launch':'Launch goal — '+deadline.value;
 draft=[nicheLine(),build.nextElementSibling.textContent.trim()+' · '+task.nextElementSibling.textContent.trim(),
   name+(proposed?' (open to advice)':' (preferred)')+' · Target launch — '+deadline.value,
   scope,options.length?'Features — '+options.join(', '):''].filter(Boolean).join('\n');
 $('#manualCopy').hidden=true;
 $('#copyNote').textContent='';
 if(!brief.hidden)include(true);
}
function resetBrief(){
 resetNiche();keepGoal=false;
 include(false);
 all('.picks input').forEach(input=>input.checked=input.defaultChecked);
 choice.selectedIndex=deadline.selectedIndex=0;
 refreshBrief();
}
$('.briefInputs').addEventListener('change',refreshBrief);
all('[data-pf]').forEach(a=>a.onclick=()=>{
 choice.value=a.dataset.pf;
 const goal=Object.keys(fit).find(v=>fit[v]===choice.value);
 $('[name=goal][value='+goal+']').checked=true;
 refreshBrief();
});
all('[data-move]').forEach(a=>a.onclick=()=>{
 $('[name=build][value='+a.dataset.move+']').checked=true;
 refreshBrief();
});
$('.useLayout').onclick=()=>{
 const goal=$('[data-layout][aria-pressed=true]').dataset.layout;
 $('[name=goal][value='+goal+']').checked=true;
 const defaults=goal==='enquiry'?[1,2]:goal==='shop'?[0,1,2]:[0,1];
 const boxes=all('.featureList[data-for="'+goal+'"] input');
 defaults.forEach(i=>boxes[i].checked=true);
 choice.value='auto';refreshBrief();
};
initDirectory();
$('#clearPlan').onclick=resetBrief;
$('#removeBrief').onclick=()=>{include(false);note.focus({preventScroll:true})};
attach.onclick=()=>include(true);
$('#copyBrief').onclick=async()=>{
 const msg=$('#copyNote');
 try{await navigator.clipboard.writeText(draft);msg.textContent='Website brief copied.'}
 catch{
   const area=$('#manualCopy');area.hidden=false;area.value=draft;area.select();
   msg.textContent='Select and copy your brief below.';
 }
};
refreshBrief();


// Native FAQ disclosures remain available with or without this filter.
const topics=all('.faqTopics button');
topics.forEach(button=>button.onclick=()=>{
 press(topics,button);
 let first=true;
 all('.questionsList details').forEach(answer=>{
   answer.hidden=button.dataset.topic!=='all'&&button.dataset.topic!==answer.dataset.category;
   answer.open=!answer.hidden&&first;
   if(!answer.hidden)first=false;
 });
});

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
 data.subject='Web development | '+channels;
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
 report('pending','Sending your website enquiry…');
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
