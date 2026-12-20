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

// Service selector. The two optional illustrations only load on demand.
const artDir='/assets/studio/wp-v1/';
const hero=$('.devHero'), heroModes=all('[data-hero]'), figure=$('.sculpture'), hTry=$('#heroTry'), hPlan=$('#heroPlan');
const heroData={
 business:{headline:['A website','you can run','yourself.'],copy:$('#heroPitch').textContent,plan:'Plan my website',try:'Try the editor',href:'#editor',tier:'launch',status:'Easy editing',icon:'pen'},
 shop:{headline:['One store.','Every order','in view.'],copy:'Sell physical or digital products with WooCommerce. Your team can change prices, check stock and manage orders in one place.',plan:'Plan my store',try:'Try the store',href:'#woocommerce',tier:'growth',status:'Stock updated',icon:'bag'},
 course:{headline:['Teach on','your own','platform.'],copy:'Sell courses and memberships from your WordPress site. Choose who can open each lesson and let learners follow their progress.',plan:'Plan my course',try:'Try a lesson',href:'#learning',tier:'scale',status:'Lesson unlocked',icon:'book'}
};
function animateIn(element,distance=8){
 if(!still&&element.animate)element.animate([{opacity:.2,transform:'translateY('+distance+'px)'},{opacity:1,transform:'none'}],{duration:360,easing:'cubic-bezier(.17,.67,.23,1)'});
}
heroModes.forEach(btn=>btn.onclick=()=>{
 const kind=btn.dataset.hero,item=heroData[kind];
 if(hero.dataset.show===kind)return;
 const next=$('.heroAsset[data-kind="'+kind+'"]');
 let img=next.querySelector('img');
 if(!img){
  img=new Image();img.alt='';img.width=1040;img.height=894;
  img.src=artDir+kind+(matchMedia('(max-width:640px)').matches?'-sm':'')+'.webp';
  next.append(img);
 }
 hero.dataset.show=kind;
 press(heroModes,btn);
 const show=()=>{
  if(hero.dataset.show!==kind||!img.naturalWidth)return;
  all('.heroAsset').forEach(a=>a.hidden=a!==next);
  animateIn(next,19);
 };
 if(img.complete)show();else img.addEventListener('load',show,{once:true});
 item.headline.forEach((word,i)=>$('#heroLine'+(i+1)).textContent=word);
 $('#heroPitch').textContent=item.copy;
 hTry.href=item.href;hTry.querySelector('span').textContent=item.try;
 hPlan.dataset.build=kind;hPlan.querySelector('span').textContent=item.plan;
 $('.basePrice b').textContent='From '+$('#wp-'+item.tier+' .dollars strong').textContent;
 $('.benefits span b').textContent=(item.tier==='scale'?'90':'60')+' days of support';
 $('.artStatus use').setAttribute('href','#wd5-'+item.icon);
 $('.artStatus span').textContent=item.status;
 animateIn($('.devCopy'));animateIn($('.artStatus'));
});
const artHover=matchMedia('(hover:hover) and (pointer:fine)');
let frame=0;
const resetPosition=()=>{cancelAnimationFrame(frame);figure.style.transform=''};
hero.addEventListener('pointermove',e=>{
 if(!artHover.matches||still||e.pointerType!=='mouse')return;
 cancelAnimationFrame(frame);
 frame=requestAnimationFrame(()=>{
  const box=hero.getBoundingClientRect();
  const x=(e.clientX-box.left)/box.width-.5,y=(e.clientY-box.top)/box.height-.5;
  figure.style.transform='translate3d('+x*17+'px,'+y*15+'px,0) rotate('+(x*1.6)+'deg)';
 });
},{passive:true});
hero.addEventListener('pointerleave',resetPosition);
document.addEventListener('wd:motion',resetPosition);

// Browser-only editor. Each template retains its own text and styles during this visit.
const scene=$('.sceneFrame'), edInput=$('#edText'), ctaSelect=$('#edButton'), edCanvas=$('#edCanvas'), sample=$('#studioSample');
const undo=$('#edUndo'),redo=$('#edRedo'),templates=all('[data-template]'),layouts=all('[data-lay]'),tints=all('[data-tint]'),faces=all('[data-typeface]'),devices=all('[data-screen]');
const designs={
 studio:{title:'Room to live.',label:'Architecture studio',src:'/assets/studio/v3/studio.webp',alt:'Modern courtyard home and pool at sunset',layout:'cover',tint:'#fff5de',face:'serif',buttons:['Explore homes','View the collection','Meet our team'],
 pages:[['Courtyard House','Three bedrooms, a shaded terrace and a pool. A home designed for warm evenings outside.'],['The collection','Explore courtyard homes, compact city apartments and family retreats.'],['Our studio','Our designers plan each room around the way you live.']]},
 shop:{title:'Light that feels like home.',label:'The lighting shop',src:artDir+'paprika.webp',alt:'An orange dome lamp',layout:'split',tint:'#ff9768',face:'sans',buttons:['Shop the lamp','View all colours','Delivery options'],
 pages:[['Dome lamp · $120','A curved metal shade and a pull chain. Choose Paprika, Olive or Ink.'],['Three finishes','Warm Paprika, soft Olive and deep Ink. Try each colour in the store demo below.'],['Delivery options','Standard delivery is free. Choose express for $15 or collect in store.']]},
 school:{title:'Design your first website.',label:'Web design course',src:artDir+'course-sm.webp',alt:'A graduation cap with books and a play button',layout:'cover',tint:'#a0d8fd',face:'sans',buttons:['Explore the course','See the lessons','Who is it for?'],
 pages:[['Build your first page','Practise writing a headline, choosing a button and designing for mobile.'],['Three short lessons','Start with a headline. Add a clear action, then check your page on a phone.'],['First-time designers','For business owners and beginners who want to manage their own website.']]}
};
const cleanEditor=()=>({active:'studio',drafts:Object.fromEntries(Object.entries(designs).map(([key,d])=>[key,{title:d.title,layout:d.layout,face:d.face,tint:d.tint,cta:0}]))});
let editor=cleanEditor(),past=[],future=[],lastType=0;
function syncHistory(){undo.disabled=!past.length;redo.disabled=!future.length}
function targetVisible(open){
 $('#sceneDestination').hidden=!open;
 $('.sceneCopy').hidden=open;
 $('.sceneBrand').hidden=open;
}
function drawHeadline(){
 const t=edInput.value;
 $('#edHeadline').textContent=t.trim()||'Your heading';
 $('#edCount').textContent=t.length+' / 42';
 scene.classList.toggle('longTitle',t.length>23);
 scene.classList.toggle('denseTitle',t.length>33);
}
function drawEditor(){
 const key=editor.active,d=designs[key],state=editor.drafts[key],photo=scene.querySelector('img');
 const kind={studio:'business',shop:'shop',school:'course'}[key];
 $('#editorPlan').dataset.build=kind;
 $('#editorPlan span').textContent=heroData[kind].plan;
 if(scene.dataset.design!==key||!ctaSelect.options.length){
  photo.alt=d.alt;photo.src=d.src;
  ctaSelect.replaceChildren(...d.buttons.map(s=>new Option(s,s)));
 }
 edInput.value=state.title;ctaSelect.selectedIndex=state.cta;
 scene.dataset.design=key;scene.dataset.face=state.face;scene.dataset.laymode=state.layout;
 scene.style.setProperty('--button',state.tint);
 $('#sceneLabel').textContent=d.label;
 $('#edCta').textContent=ctaSelect.value;
 press(templates,templates.find(b=>b.dataset.template===key));
 press(layouts,layouts.find(b=>b.dataset.lay===state.layout));
 press(tints,tints.find(b=>b.dataset.tint===state.tint));
 press(faces,faces.find(b=>b.dataset.typeface===state.face));
 targetVisible(false);drawHeadline();syncHistory();
}
function stash(typing=false){
 if(!typing||Date.now()-lastType>850){
  past.push(JSON.stringify(editor));
  if(past.length>40)past.shift();
 }
 lastType=typing?Date.now():0;
 future=[];syncHistory();
}
function goHistory(from,to){
 if(!from.length)return;
 to.push(JSON.stringify(editor));
 editor=JSON.parse(from.pop());lastType=0;drawEditor();
}
undo.onclick=()=>goHistory(past,future);redo.onclick=()=>goHistory(future,past);
edInput.oninput=()=>{
 stash(true);editor.drafts[editor.active].title=edInput.value;
 targetVisible(false);drawHeadline();
};
ctaSelect.onchange=()=>{stash();editor.drafts[editor.active].cta=ctaSelect.selectedIndex;drawEditor()};
for(const [list,key,prop] of [[templates,'template','active'],[layouts,'lay','layout'],[tints,'tint','tint'],[faces,'typeface','face']]){
 list.forEach(b=>b.onclick=()=>{
  if(b.getAttribute('aria-pressed')==='true')return;
  stash();
  if(key==='template')editor.active=b.dataset.template;
  else editor.drafts[editor.active][prop]=b.dataset[key];
  drawEditor();if(key==='template')animateIn(scene);
 });
}
function setDevice(btn){
 press(devices,btn);
 sample.dataset.device=btn.dataset.screen;
 if(bigView.open)bigView.scrollTop=0;
 $('#screenCaption').textContent=btn.textContent.trim()+' layout';
 animateIn(edCanvas);
}
devices.forEach(b=>b.onclick=()=>setDevice(b));
$('#edReset').onclick=()=>{stash();editor=cleanEditor();drawEditor();setDevice(devices[0])};
$('#testCta').onclick=()=>{
 const d=designs[editor.active], [title,caption]=d.pages[ctaSelect.selectedIndex];
 $('#targetTitle').textContent=title;$('#targetCopy').textContent=caption;
 $('#targetTag').textContent=d.label;
 targetVisible(true);animateIn($('#sceneDestination'));$('#demoBack').focus({preventScroll:true});
};
$('#demoBack').onclick=()=>{targetVisible(false);$('#testCta').focus({preventScroll:true})};
const bigView=$('#fullPreview'),expandBtn=$('#edFull'),dock=$('#previewDock');
function setExpandLabel(open){
 const msg=open?'Close preview':'Enlarge preview';
 expandBtn.setAttribute('aria-label',msg);expandBtn.title=msg;
}
expandBtn.onclick=()=>{
 if(bigView.open){bigView.close();return}
 dock.style.minHeight=dock.offsetHeight+'px';
 bigView.append(sample);bigView.showModal();bigView.scrollTop=0;setExpandLabel(true);expandBtn.focus();
};
bigView.addEventListener('click',e=>{if(e.target===bigView)bigView.close()});
bigView.addEventListener('close',()=>{
 dock.append(sample);dock.style.minHeight='';setExpandLabel(false);expandBtn.focus({preventScroll:true});
});
drawEditor();


// Example WooCommerce order, using sample stock and local controls only.
const finishes=all('[data-swatch]'), artwork=$('#lampImg'), carrier=$('#dispatch'), orderBtn=$('#orderBtn'), receipt=$('#receipt');
const light=$('#lampSwitch');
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
 artwork.src=lampPath();
 artwork.alt='Dome table lamp in '+btn.getAttribute('aria-label').toLowerCase();
 $('.stamp').textContent='0'+(i+1)+' / 03';
 if(!still&&artwork.animate)artwork.animate([{transform:'translateY(6px) rotate(-4deg)',opacity:.55},{transform:'none',opacity:1}],{duration:340,easing:'ease-out'});
 orderSummary();
});
function lampPath(){return '/assets/studio/wp-v1/'+finish.dataset.swatch+(light.getAttribute('aria-pressed')==='true'?'-lit':'')+'.webp'}
light.onclick=()=>{
 const on=light.getAttribute('aria-pressed')!=='true';
 light.setAttribute('aria-pressed',String(on));
 light.querySelector('span').textContent=on?'Light off':'Light on';
 artwork.parentElement.dataset.night=String(on);
 artwork.src=lampPath();
};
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
const motionAreas=all('.devHero,.tech,#builds,#delivery,.partnerLine,#editor,#learning,#customiser');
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


// Sample LMS. Guests can try lesson one. Only the current page holds progress.
const unitsData=[
 {label:'A clear headline',text:'Tell visitors what you offer and who it helps. Which headline would work better for an architect?',options:['Welcome to our world','Modern homes for growing families'],right:1,tip:'“Modern homes” describes the service. “Growing families” identifies the reader.',hint:'A welcome tells visitors very little. Try a headline that names the audience.'},
 {label:'A useful button',text:'A visitor wants to see the price of a service. Which button makes the next step clear?',options:['Compare packages','Learn more'],right:0,tip:'“Compare packages” tells the visitor what they’ll find on the next screen.',hint:'Can the visitor tell where “Learn more” will take them? Try the more specific action.'},
 {label:'A mobile layout',text:'Two columns fit comfortably on a laptop. What should happen on a narrow phone screen?',options:['Make the text smaller to fit','Stack the content in reading order'],right:1,tip:'Stacking keeps the type readable and leaves room for buttons people can tap.',hint:'Small text can be hard to read. Try changing the layout instead.'}
];
const members=all('[data-roleview]'),lessonTabs=all('[data-lesson]'),answers=all('[data-answer]');
const lessonPanel=$('.lessonStage'),advance=$('#lessonNext'),completed=new Set(),lock=$('#studyLock'),done=$('#studyDone'),question=$('.lessonTask');
const lessonIcons=['pen','wire','mobile'];
let role='member',current=0;
function updateProgress(){
 const size=completed.size;
 const percent=Math.round(size/unitsData.length*100);
 $('.progressDial').style.setProperty('--progress',percent+'%');
 $('.progressDial b').textContent=percent+'%';
 $('#courseCount').textContent=size+' of '+unitsData.length+' complete';
 lessonTabs.forEach((tab,i)=>{
  const locked=role==='guest'&&i>0;
  tab.classList.toggle('lessonPassed',completed.has(i)&&!locked);
  tab.querySelector('use').setAttribute('href','#wd5-'+(locked?'lock':completed.has(i)?'ok':lessonIcons[i]));
  tab.setAttribute('aria-label',unitsData[i].label+(locked?' (members only)':completed.has(i)?' (complete)':''));
 });
}
function nextText(){
 advance.hidden=false;
 advance.querySelector('span').textContent=completed.size===unitsData.length?'See results':role==='guest'?'Try member view':'Next lesson';
}
function lesson(n,focus=false){
 current=n;const data=unitsData[n],locked=role==='guest'&&n>0,passed=completed.has(n);
 press(lessonTabs,lessonTabs[n]);press(members,members.find(m=>m.dataset.roleview===role));
 lessonPanel.dataset.unit=String(n);
 lock.hidden=!locked;done.hidden=true;question.hidden=locked;
 $('#lessonTag').textContent='Lesson 0'+(n+1)+' / 03';
 $('#lessonTitle').textContent=data.label;$('#lessonContent').textContent=data.text;
 answers.forEach((b,i)=>{
  b.querySelector('span').textContent=data.options[i];
  b.classList.remove('retry');b.classList.toggle('correct',passed&&data.right===i);
  b.disabled=passed;
 });
 $('#feedback').textContent=passed?data.tip:'Choose an answer.';
 advance.hidden=true;if(passed)nextText();updateProgress();
 if(focus)$('#lessonTitle').focus({preventScroll:true});
}
lessonTabs.forEach((b,n)=>b.onclick=()=>lesson(n));
members.forEach(b=>b.onclick=()=>{role=b.dataset.roleview;lesson(current)});
$('#unlockLesson').onclick=()=>{role='member';lesson(current,true)};
answers.forEach((b,i)=>b.onclick=()=>{
 const data=unitsData[current];
 if(!lock.hidden||completed.has(current))return;
 if(i!==data.right){b.classList.add('retry');$('#feedback').textContent=data.hint;return}
 completed.add(current);lesson(current);
 advance.focus({preventScroll:true});
});
advance.onclick=()=>{
 role='member';
 if(completed.size===unitsData.length){
  question.hidden=true;done.hidden=false;animateIn(done);
  press(members,members[1]);updateProgress();
  $('#studyAgain').focus({preventScroll:true});
  return;
 }
 let n=(current+1)%unitsData.length;
 while(completed.has(n))n=(n+1)%unitsData.length;
 lesson(n,true);
};
$('#courseReset').onclick=$('#studyAgain').onclick=()=>{completed.clear();lesson(0,true)};
lesson(0);

// No text from this product builder is submitted, saved or added to a project.
const sign=$('#signText'),pane=$('.signCanvas'),letters=$('#lightText'),power=$('#powerSwitch');
const shades=all('[data-glow]'),styles=all('[data-fontsign]'),widths=all('[data-size]');
let shade=shades[0],type=styles[0],span=widths[1],lit=true;
function fitSign(){
 const available=letters.parentElement.clientWidth;
 if(!available||!letters.offsetWidth)return;
 letters.style.transform='scale('+Math.min(1,available/letters.offsetWidth)+')';
}
function renderSign(){
 const cm=Number(span.dataset.size);
 const value=sign.value.trim();
 const chars=Array.from(value.replace(/\s/g,'')).length;
 const base=cm*1.5;
 letters.textContent=value||'Your text';
 pane.dataset.face=type.dataset.fontsign;
 pane.dataset.power=lit?'on':'off';
 pane.style.setProperty('--glow',shade.dataset.glow);
 pane.style.setProperty('--neonSpan',cm*.69+'%');
 pane.style.setProperty('--neonSize',cm*.098+'cqw');
 $('#signCount').textContent=sign.value.length+' / 16';
 $('#signPrice').textContent=chars?'$'+(base+chars*4):'—';
 $('#equation').textContent=chars?'$'+base+' base + '+chars+' × $4 per character':'Type a name to see a sample price.';
 $('.signRuler span').textContent=cm+' cm';
 $('#glowName').textContent=shade.getAttribute('aria-label');
 power.setAttribute('aria-pressed',String(lit));
 power.querySelector('span').textContent=lit?'On':'Off';
 press(shades,shade);press(styles,type);press(widths,span);fitSign();
}
shades.forEach(b=>b.onclick=()=>{shade=b;renderSign()});
styles.forEach(b=>b.onclick=()=>{type=b;renderSign()});
widths.forEach(b=>b.onclick=()=>{span=b;renderSign()});
sign.oninput=renderSign;power.onclick=()=>{lit=!lit;renderSign()};
$('#signReset').onclick=()=>{lit=true;shade=shades[0];type=styles[0];span=widths[1];sign.value=sign.defaultValue;renderSign()};
renderSign();
if('ResizeObserver' in window)new ResizeObserver(fitSign).observe(letters.parentElement);
else window.addEventListener('resize',fitSign);
document.fonts?.ready.then(fitSign);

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
 results.textContent=!term?'':!count?'No matching questions. Try “cost”, “hosting” or “CRM”.':count+(count===1?' answer':' answers')+' found';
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
