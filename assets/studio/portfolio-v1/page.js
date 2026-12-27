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


// The approved photos show the sites on angled laptop screens. Display that
// part of each original in a responsive frame, leaving the full image in the viewer.
const slides=all('.pfSlide'),catalog=all('article[data-work]');
const names=catalog.map(a=>a.querySelector('h3').textContent);
const keys=catalog.map(a=>a.dataset.work);
const notes=catalog.map(a=>JSON.parse(a.dataset.notes));
const pad=n=>String(n).padStart(2,'0');
const normal=(n,length)=>(n%length+length)%length;
const highRes=i=>'/assets/images/portfolio-'+keys[i]+'.jpg';
function framePhoto(el){
 const w=el.clientWidth,h=el.clientHeight;
 if(!w||!h)return;
 const quad=el.dataset.quad.split(',').map(Number);
 const corners=[[0,0],[w,0],[w,h],[0,h]];
 const rows=[];
 for(let i=0;i<4;i++){
  const x=quad[2*i],y=quad[2*i+1],[u,v]=corners[i];
  rows.push([x,y,1,0,0,0,-u*x,-u*y,u],[0,0,0,x,y,1,-v*x,-v*y,v]);
 }
 for(let c=0;c<8;c++){
  let pick=c;
  for(let r=c+1;r<8;r++)if(Math.abs(rows[r][c])>Math.abs(rows[pick][c]))pick=r;
  [rows[c],rows[pick]]=[rows[pick],rows[c]];
  const pivot=rows[c][c];
  if(Math.abs(pivot)<1e-9)return;
  for(let i=c;i<9;i++)rows[c][i]/=pivot;
  for(let r=0;r<8;r++){
   if(r===c)continue;
   const k=rows[r][c];for(let j=c;j<9;j++)rows[r][j]-=k*rows[c][j];
  }
 }
 const [a,b,c,d,e,f,g,h2]=rows.map(r=>r[8]);
 el.style.setProperty('--projection','matrix3d('+[a,d,0,g,b,e,0,h2,0,0,1,0,c,f,0,1].join(',')+')');
 el.classList.add('framed');
}
const screens=all('.pfScreen');
screens.forEach(framePhoto);
if('ResizeObserver' in window){
 const resizer=new ResizeObserver(entries=>entries.forEach(e=>framePhoto(e.target)));
 screens.forEach(s=>resizer.observe(s));
}else addEventListener('resize',()=>screens.forEach(framePhoto));

const reel=$('.pfReel'),play=$('#pfPlay'),showroom=$('#showroom');
let current=0,playing=!still,inSight=true,advance,pointerOver=false,hasFocus=false;
function schedule(){
 clearTimeout(advance);
 const go=playing&&!still&&inSight&&!pointerOver&&!hasFocus&&!document.hidden&&!showroom.open;
 play.setAttribute('aria-label',playing&&!still?'Pause slideshow':'Play slideshow');
 play.title=play.getAttribute('aria-label');
 play.querySelector('use').setAttribute('href',playing&&!still?'#wd5-pause':'#wd5-play');
 reel.classList.remove('pfRunning');
 if(go){
  void reel.offsetHeight;
  reel.classList.add('pfRunning');
  advance=setTimeout(()=>rotateTo(current+1),7600);
 }
}
function rotateTo(next,manual=false){
 current=normal(next,slides.length);
 if(manual)playing=false;
 const art=slides[current].querySelector('img');
 if(art.getAttribute('src')!==highRes(current))art.src=highRes(current);
 slides.forEach((slide,i)=>{
  const delta=normal(i-current,slides.length);
  slide.dataset.slot=!delta?'front':delta===1?'right':delta===slides.length-1?'left':'hidden';
  slide.setAttribute('aria-hidden',String(!!delta));
  slide.querySelector('button').tabIndex=delta?-1:0;
 });
 $('#pfNowName').textContent=names[current];
 $('.pfNow').setAttribute('aria-label','Open '+names[current]+' preview');
 $('#pfNowCount').textContent=pad(current+1)+' / '+pad(slides.length);
 schedule();
}
$('.pfPlayer').hidden=false;
$('.pfNow').onclick=()=>slides[current].querySelector('button').click();
$('#pfPrev').onclick=()=>rotateTo(current-1,true);
$('#pfNext').onclick=()=>rotateTo(current+1,true);
play.onclick=()=>{
 if(still){pause.click();playing=true}else playing=!playing;
 hasFocus=false;pointerOver=false;schedule();
};
reel.addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();
 const moveFocus=e.target.closest('.pfSlide');
 rotateTo(current+(e.key==='ArrowRight'?1:-1),true);
 if(moveFocus)slides[current].querySelector('button').focus({preventScroll:true});
});
let swipe=null,noTapUntil=0;
const deck=$('.pfDeck');
deck.addEventListener('touchstart',e=>{swipe=e.touches.length===1?e.touches[0]:null},{passive:true});
deck.addEventListener('touchend',e=>{
 if(!swipe)return;
 const x=e.changedTouches[0].clientX-swipe.clientX,y=e.changedTouches[0].clientY-swipe.clientY;
 if(Math.abs(x)>Math.max(42,1.6*Math.abs(y))){
  noTapUntil=performance.now()+400;rotateTo(current+(x>0?-1:1),true);
 }
 swipe=null;
},{passive:true});
deck.addEventListener('click',e=>{if(performance.now()<noTapUntil){e.preventDefault();e.stopPropagation()}},true);
deck.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){pointerOver=true;schedule()}});
deck.addEventListener('pointerleave',()=>{pointerOver=false;schedule()});
reel.addEventListener('focusin',()=>{hasFocus=true;schedule()});
reel.addEventListener('focusout',e=>{if(!reel.contains(e.relatedTarget)){hasFocus=false;schedule()}});
document.addEventListener('visibilitychange',schedule);
document.addEventListener('viewerchange',schedule);
document.addEventListener('wd:motion',()=>{playing=!still;schedule()});
schedule();
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(([e])=>{inSight=e.isIntersecting;reel.classList.toggle('pfInView',inSight);schedule()});
 observer.observe(reel);
}else reel.classList.add('pfInView');

// Project filters and an optional compact list.
const filters=all('[data-filter]'),views=all('[data-view]');
function activate(buttons,b){buttons.forEach(k=>k.setAttribute('aria-pressed',String(k===b)))}
function arrowSelect(buttons){
 buttons.forEach((b,i)=>b.addEventListener('keydown',ev=>{
  const delta={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[ev.key];if(!delta)return;
  ev.preventDefault();const target=buttons[normal(i+delta,buttons.length)];
  target.focus({preventScroll:true});target.click();
 }));
}
filters.forEach(b=>b.onclick=()=>{
 activate(filters,b);
 let n=0;
 for(const item of catalog){
  item.hidden=b.dataset.filter!=='all'&&item.dataset.group!==b.dataset.filter;
  if(!item.hidden)n++;
 }
 $('#pfCount').textContent=n+' project'+(n===1?'':'s')+' shown.';
});
views.forEach(b=>b.onclick=()=>{
 activate(views,b);$('#pfGrid').classList.toggle('pfList',b.dataset.view==='list');
});
arrowSelect(filters);arrowSelect(views);
function hashProject(){
 const index=keys.indexOf(location.hash.slice(1));
 if(index<0)return;
 if(catalog[index].hidden)filters[0].click();
 catalog[index].scrollIntoView({block:'start',behavior:'instant'});
}
addEventListener('hashchange',hashProject);hashProject();

// One design note at a time, with a marker on the original screen.
const pick=$('#pfPick'),pins=all('[data-pin]'),project=$('#pfProject'),board=$('.pfBoardView .pfScreen');
const selected=new Set(),form=$('#pfForm'),extra=$('#pfExtra'),send=$('#pfSend'),status=$('#pfStatus'),picked=$('#pfPicked');
let busy=false,activeProject=0,activeNote=0;
const original=send.innerHTML;
const production=['webdoneco.com','www.webdoneco.com'].includes(location.hostname);
const preview='Preview only. This form won’t send a message.';
const noteKey=()=>keys[activeProject]+'#'+activeNote;
function referenceLabel(id){
 const [slug,n]=id.split('#'),i=keys.indexOf(slug);
 return names[i]+(n===undefined?'':' · '+notes[i][Number(n)][2]);
}
function markPick(){
 const on=selected.has(noteKey());
 pick.setAttribute('aria-pressed',String(on));
 pick.querySelector('use').setAttribute('href',on?'#wd5-ok':'#wd5-add');
 pick.querySelector('span').textContent=on?'Idea in brief':'Add idea to brief';
 pick.setAttribute('aria-label',on?'Remove idea from brief':'Add idea to brief');
}
function inspect(i,n=0){
 activeProject=i;activeNote=normal(n,notes[i].length);
 project.value=keys[i];
 const image=board.querySelector('img');
 if(image.getAttribute('src')!==highRes(i)){
  board.dataset.quad=slides[i].querySelector('.pfScreen').dataset.quad;
  image.alt=slides[i].querySelector('img').alt;image.src=highRes(i);
  framePhoto(board);
 }
 pins.forEach((pin,j)=>{
  const [x,y,title]=notes[i][j];
  pin.style.setProperty('--u',x+'%');pin.style.setProperty('--v',y+'%');
  pin.title=title;
  pin.setAttribute('aria-pressed',String(j===activeNote));
  pin.setAttribute('aria-label',(j+1)+'. '+title);
 });
 const [,,title,why]=notes[i][activeNote];
 $('#pfFocus').textContent=title;
 $('#pfReason').textContent=why;
 $('#pfStep').textContent='Design note '+pad(activeNote+1)+' / '+pad(notes[i].length);
 markPick();
}
project.onchange=()=>inspect(keys.indexOf(project.value));
pins.forEach((pin,n)=>pin.onclick=()=>inspect(activeProject,n));arrowSelect(pins);
$('#pfBack').onclick=()=>inspect(activeProject,activeNote-1);
$('#pfFwd').onclick=()=>inspect(activeProject,activeNote+1);
all('[data-study]').forEach(a=>a.onclick=()=>{
 inspect(keys.indexOf(a.dataset.study));
 project.focus({preventScroll:true});
});
$('#pfZoom').onclick=()=>catalog[activeProject].querySelector('.pfOpen').click();
inspect(0);

// Reference list stays in this tab. No project data is added to a link.
function dirty(){
 if(busy)return;
 for(const f of form.querySelectorAll('input,textarea'))f.setCustomValidity('');
 send.innerHTML=original;
 send.disabled=false;
 status.textContent=production?'':preview;
 status.dataset.state='';
}
function render(){
 const n=selected.size;
 const label=n+' reference'+(n===1?'':'s');
 for(const b of all('[data-save]')){
  const on=selected.has(b.dataset.save);
  b.title=on?'Remove from brief':'Add to brief';
  b.setAttribute('aria-label',(on?'Remove ':'Add ')+referenceLabel(b.dataset.save)+(on?' from brief':' to brief'));
  b.setAttribute('aria-pressed',String(on));b.querySelector('use').setAttribute('href',on?'#wd5-ok':'#wd5-bookmark');
 }
 markPick();
 $('#pfQuick').hidden=!n;$('#pfQuick span').textContent='Review brief ('+n+')';
 $('#pfReview').hidden=!n;$('#pfEmpty').hidden=!!n;$('#pfClear').hidden=!n;
 form.elements.message.required=!n;$('#pfOptional').hidden=!n;
 $('#pfSummary').textContent=n?label+' included with this enquiry.':'Tell us a little about your project.';
 picked.replaceChildren();
 for(const id of selected){
  const chip=document.createElement('button');chip.type='button';
  chip.textContent=referenceLabel(id)+'  ×';chip.disabled=busy;
  chip.setAttribute('aria-label','Remove '+referenceLabel(id)+' from brief');
  chip.onclick=()=>{
   const i=Array.from(picked.children).indexOf(chip);toggleReference(id);
   (picked.children[i]||picked.lastElementChild||extra).focus({preventScroll:true});
  };
  picked.append(chip);
 }
 extra.value='';
 for(const opt of extra.options)opt.disabled=selected.has(opt.value);
 extra.disabled=busy||keys.every(key=>selected.has(key));
}
function toggleReference(id){
 if(!id||busy)return;
 const had=selected.has(id);
 if(had)selected.delete(id);else selected.add(id);
 dirty();render();
 $('#pfNotice').textContent=referenceLabel(id)+(had?' removed from':' added to')+' your brief.';
}
all('[data-save]').forEach(b=>b.onclick=()=>toggleReference(b.dataset.save));
pick.onclick=()=>toggleReference(noteKey());
extra.onchange=()=>toggleReference(extra.value);
$('#pfClear').onclick=()=>{
 if(busy)return;
 selected.clear();dirty();render();extra.focus({preventScroll:true});
 $('#pfNotice').textContent='All references removed.';
};
$('.pfBrief').hidden=false;
addEventListener('pageshow',()=>{inspect(activeProject,activeNote);render()});
render();

// Use the existing enquiry destination. Preview builds never send a message.
function lock(value){
 busy=value;
 form.setAttribute('aria-busy',String(value));
 for(const field of form.querySelectorAll('input,textarea'))field.readOnly=value;
 form.elements.project_type.disabled=value;
 $('#pfPick').disabled=value;
 for(const btn of all('[data-save],#pfClear,#pfPicked button'))btn.disabled=value;
 extra.disabled=value||catalog.every(item=>selected.has(item.dataset.work));
}
form.addEventListener('input',dirty);
form.onsubmit=async ev=>{
 ev.preventDefault();
 if(send.disabled||busy||form.elements.botcheck.checked)return;
 const fields=form.elements;
 const name=fields.name.value.trim(),email=fields.email.value.trim();
 const raw=fields.whatsapp.value.trim();
 const phone=raw.replace(/[\s().-]/g,'').replace(/^00/,'+');
 const message=fields.message.value.trim();
 fields.name.setCustomValidity(name?'':'Please enter your name.');
 fields.email.setCustomValidity(email||raw?'':'Enter your email, WhatsApp number or both.');
 fields.whatsapp.setCustomValidity(!raw||/^\+[1-9]\d{6,14}$/.test(phone)?'':'Include your country code, e.g. +44 7700 900000.');
 fields.message.setCustomValidity(message||selected.size?'':'Save a reference or tell us about your project.');
 if(!form.reportValidity())return;
 const channels=[email&&'Email',phone&&'WhatsApp'].filter(Boolean).join(' and ');
 const list=Array.from(selected,referenceLabel);
 const data=Object.fromEntries(new FormData(form));
 data.name=name;
 if(email)data.email=email;else delete data.email;
 if(phone)data.whatsapp=phone;else delete data.whatsapp;
 data.preferred_reply=channels;
 data.message=[list.length?'Portfolio references and design ideas\n'+list.map(x=>'• '+x).join('\n'):'',message].filter(Boolean).join('\n\n');
 if(!production){
  status.textContent='Preview only. '+channels+' included. Nothing was sent.';
  return;
 }
 lock(true);send.disabled=true;send.textContent='Sending…';
 status.textContent='Sending your project enquiry…';
 const controller=new AbortController(),limit=setTimeout(()=>controller.abort(),18000);
 try{
  const reply=await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(data),signal:controller.signal});
  if(!reply.ok||!(await reply.json()).success)throw new Error('No confirmation');
  form.reset();selected.clear();render();
  send.textContent='Enquiry sent';
  status.dataset.state='success';
  status.textContent='Thank you. Your enquiry was sent. We’ll follow up '+(email&&phone?'by email or WhatsApp':phone?'on WhatsApp':'by email')+'.';
  document.dispatchEvent(new Event('wd:lead'));
 }catch{
  status.dataset.state='error';
  status.textContent='We couldn’t confirm delivery. Your draft is still here. Please try again or use the WhatsApp link.';
  send.innerHTML=original;send.disabled=false;
 }finally{
  clearTimeout(limit);lock(false);
 }
};
form.noValidate=true;form.hidden=false;dirty();


})();
