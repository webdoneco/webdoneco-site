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

// The editor illustrates changes locally. Preview text is never added to the enquiry.
const edInput=$('#edText'), scene=$('.sceneFrame'), layouts=all('[data-lay]'), tints=all('[data-tint]');
function drawHeadline(){
 $('#edHeadline').textContent=edInput.value.trim()||'Your heading';
 $('#edCount').textContent=edInput.value.length+' / 42';
 scene.classList.toggle('longTitle',edInput.value.length>23);
}
function setLayout(btn){
 press(layouts,btn);
 scene.dataset.laymode=btn.dataset.lay;
}
function setTint(btn){
 press(tints,btn);
 scene.style.setProperty('--button',btn.dataset.tint);
}
layouts.forEach(b=>b.onclick=()=>setLayout(b));
tints.forEach(b=>b.onclick=()=>setTint(b));
edInput.oninput=drawHeadline;
const ctaSelect=$('#edButton');
ctaSelect.onchange=()=>$('#edCta').textContent=ctaSelect.value;
$('#edReset').onclick=()=>{
 edInput.value=edInput.defaultValue;
 drawHeadline();
 ctaSelect.selectedIndex=0;ctaSelect.onchange();
 setTint(tints[0]);setLayout(layouts[0]);
};
drawHeadline();

// Example WooCommerce order, using sample stock and local controls only.
const finishes=all('[data-swatch]'), artwork=$('#lampImg'), carrier=$('#dispatch'), orderBtn=$('#orderBtn'), receipt=$('#receipt');
const stock={paprika:8,olive:6,ink:9};
let units=1,finish=finishes[0];
function showOrder(open){
 receipt.hidden=!open;
 orderBtn.setAttribute('aria-expanded',String(open));
 orderBtn.firstChild.textContent=open?'Hide sample order ':'See the order in WooCommerce ';
 if(open&&receipt.getBoundingClientRect().bottom>innerHeight-22){
  receipt.scrollIntoView({block:'nearest',behavior:still?'instant':'smooth'});
 }
}
function orderSummary(){
 const qty=stock[finish.dataset.swatch],name=finish.getAttribute('aria-label');
 units=Math.max(1,Math.min(units,qty));
 $('#chosenColor').textContent=name;
 $('#units').textContent=String(units);
 $('#less').disabled=units<=1;
 $('#more').disabled=units>=qty;
 const total=units*120+Number(carrier.value);
 $('#cartAmount').textContent='$'+total.toLocaleString('en-US');
 $('#lineTotal').textContent=$('#cartAmount').textContent;
 $('#lineItem').textContent=units+' × '+name+' lamp';
 $('#lineShip').textContent=carrier.selectedOptions[0].textContent;
 $('#lineStock').textContent=(qty-units)+' of '+qty+' remaining';
}
finishes.forEach((btn,i)=>btn.onclick=()=>{
 if(btn===finish)return;
 finish=btn;
 press(finishes,btn);
 const key=btn.dataset.swatch;
 artwork.parentElement.dataset.finish=key;
 artwork.src='/assets/studio/wp-v1/'+key+'.webp';
 artwork.alt='Dome table lamp in '+btn.getAttribute('aria-label').toLowerCase();
 $('.stamp').textContent='0'+(i+1)+' / 03';
 if(!still&&artwork.animate)artwork.animate([{transform:'translateY(6px) rotate(-4deg)',opacity:.55},{transform:'none',opacity:1}],{duration:340,easing:'ease-out'});
 orderSummary();
});
$('#less').onclick=()=>{units--;orderSummary()};
$('#more').onclick=()=>{units++;orderSummary()};
carrier.onchange=orderSummary;
orderBtn.onclick=()=>showOrder(receipt.hidden);
$('#editCart').onclick=()=>{
 showOrder(false);
 orderBtn.focus({preventScroll:true});
 $('.wooLab').scrollIntoView({block:'nearest',behavior:still?'instant':'smooth'});
};
orderSummary();

// Load the full portfolio image only if the visitor opens it.
const modal=$('#projectModal'),zoom=$('#zoomShot'),artView=$('.artView');
function zoomWork(wide){
 artView.classList.toggle('magnified',wide);
 zoom.setAttribute('aria-pressed',String(wide));zoom.textContent=wide?'Fit image':'Zoom in';
 artView.scrollTop=0;artView.scrollLeft=(artView.scrollWidth-artView.clientWidth)/2;
}
$('#openShot').onclick=()=>{
 modal.showModal();zoomWork(false);
 const full=new Image();
 full.onload=()=>{$('.artView img').src=full.src};
 full.src='/assets/images/portfolio-carestrix.jpg';
};
zoom.onclick=()=>zoomWork(!artView.classList.contains('magnified'));
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});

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
const motionAreas=all('.devHero,.tech,#builds,#delivery,.partnerLine');
if('IntersectionObserver' in window){
 const monitor=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  target.classList.toggle('running',isIntersecting);
  if(target===road)syncRoad();
 }),{rootMargin:'50px 0px'});
 motionAreas.forEach(el=>monitor.observe(el));
}else motionAreas.forEach(el=>el.classList.add('running'));
syncRoad();

// Prices come from the visible packages. The brief contains only public selections.
const wizard=$('#wizard'),project=$('#projectPick'),pages=$('#pagePick'),products=$('#stockPick'),deadline=$('#deadline');
const extras=all('[name="features"]'),brief=$('.includeBrief'),note=$('#agencyMessage');
const chat=$('#openWhatsApp'),baseChat=chat.href,attach=$('#applyBrief');
let draft='',preferred='',pickedProject=false,pickedPages=false;
const packages=['launch','growth','scale'];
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
function recalc(){
 const features=extras.filter(el=>el.checked);
 const has=val=>features.some(el=>el.value===val);
 const key=project.value,shop=key==='shop';
 $('#productCount').hidden=!shop;
 const large=pages.selectedIndex===2||(shop&&products.selectedIndex===1);
 const complex=key==='course'||key==='plugin'||has('members')||has('custom');
 const growth=shop||pages.selectedIndex===1||key==='booking'||has('store')||has('book');
 const match=large||complex?'scale':growth?'growth':'launch';
 const plan=packages[Math.max(packages.indexOf(preferred),packages.indexOf(match))];
 const requested=preferred?$('#wp-'+preferred+' h3').textContent:'';
 $('#planPref').hidden=!preferred;
 $('#prefName').textContent=preferred?requested+' selected':'';
 $('#suggestionKind').textContent=plan===preferred?'Your package':'Suggested package';
 const card=$('#wp-'+plan);
 const name=card.querySelector('h3').textContent,price=card.querySelector('.dollars strong').textContent;
 const scope=(pages.selectedIndex===3?'Pages to confirm':pages.value.toLowerCase()+' pages')+
   (shop?' · '+(products.selectedIndex===2?'Products to confirm':products.value+' products'):'');
 const type=project.selectedOptions[0].textContent+' · '+$('[name=starting]:checked').value;
 const list=features.map(el=>el.nextElementSibling.textContent.trim()).join(', ');
 const unsure=key==='undecided'||pages.selectedIndex===3||shop&&products.selectedIndex===2;
 $('#summaryPlan').textContent=name;
 $('#summaryPrice').textContent=price;
 $('#briefReason').textContent=preferred&&preferred!==plan?'Your choices go beyond '+requested+'. We’ll review the extra work with you.':
  unsure?'We’ll confirm the best fit once we know what you need.':
  preferred&&preferred!==match?'You chose '+name+'. We’ll check whether a smaller package would also work.':
  large?'The larger page count or catalogue needs a tailored build.':
  complex?'We’ll scope the custom features and how people will access them.':
  shop?'Includes a WooCommerce store with up to 50 products.':
  growth?'A starting point for more pages, bookings or payments.':
  'A focused site with up to five pages and a contact form.';
 $('#summaryType').textContent=type;
 $('#summarySize').textContent=scope[0].toUpperCase()+scope.slice(1);
 $('#summaryDate').textContent=deadline.value;
 $('#summaryExtras').hidden=!list;
 $('#summaryExtras').textContent=list;
 draft=['WordPress project — '+type,preferred&&preferred!==plan?'Preferred package — '+requested:'','Scope — '+$('#summarySize').textContent,'Preferred launch — '+deadline.value,
   list?'Extras — '+list:'',$('#suggestionKind').textContent+' — '+name+' from '+price+' USD (subject to review)'].filter(Boolean).join('\n');
 $('#manualCopy').hidden=true;$('#copyStatus').textContent='';
 if(!brief.hidden)include(true);
}
function defaults(){
 preferred='';pickedProject=false;pickedPages=false;
 [project,pages,products,deadline].forEach(el=>el.selectedIndex=0);
 $('[name="starting"]').checked=true;
 extras.forEach(el=>el.checked=false);
}
function resetBrief(){
 defaults();include(false);recalc();
}
all('a[data-build],a[data-pack]').forEach(a=>a.addEventListener('click',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;
 if(a.dataset.pack){
  // A package sets a preference without overwriting an existing project brief.
  preferred=a.dataset.pack;
  if(!pickedProject)project.value='undecided';
  if(!pickedPages)pages.selectedIndex=3;
 }else{
  pickedProject=true;
  project.value=a.dataset.build;
 }
 recalc();
 document.dispatchEvent(new Event('wd:plan'));
}));
$('#clearPref').onclick=()=>{
 preferred='';recalc();document.dispatchEvent(new Event('wd:plan'));
 project.focus({preventScroll:true});
};
wizard.addEventListener('change',e=>{
 if(e.target===project)pickedProject=true;
 if(e.target===pages)pickedPages=true;
 recalc();document.dispatchEvent(new Event('wd:plan'));
});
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
 data.subject='WordPress & WooCommerce | '+channels;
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
