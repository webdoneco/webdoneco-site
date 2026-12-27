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


// Animate only visible illustrations. Honour the shared pause control.
const visuals=all('.svHero,.svPartner,.svTrack');
if('IntersectionObserver' in window){
 const animationGate=new IntersectionObserver(entries=>{
  for(const entry of entries)entry.target.classList.toggle('svActive',entry.isIntersecting);
 });
 visuals.forEach(el=>animationGate.observe(el));
}else visuals.forEach(el=>el.classList.add('svActive'));

const catalog=all('.svIndex [data-id]');
const byID=new Map(catalog.map(el=>[el.dataset.id,el]));
const serviceLabel=key=>byID.get(key).querySelector('b').textContent;
const selected=new Set();
const extra=$('#svExtra'),tray=$('.svBasket'),picked=$('#svPicked'),empty=$('#svEmpty');
const form=$('#svForm'),send=$('#svSend'),status=$('#svStatus');
const production=['webdoneco.com','www.webdoneco.com'].includes(location.hostname);
const preview='Preview only. This form won’t send a message.';
const original=send.innerHTML;
let busy=false;

function dirty(){
 if(busy)return;
 for(const field of form.querySelectorAll('input,textarea'))field.setCustomValidity('');
 send.innerHTML=original;
 send.disabled=false;
 status.textContent=production?'':preview;
 status.dataset.state='';
}
function buttonState(b){
 const id=b.dataset.save,on=selected.has(id),label=serviceLabel(id);
 b.setAttribute('aria-pressed',String(on));
 b.setAttribute('aria-label',(on?'Remove ':'Add ')+label+(on?' from brief':' to brief'));
 b.title=b.getAttribute('aria-label');
 b.querySelector('use').setAttribute('href',on?'#wd5-ok':'#wd5-add');
 const txt=b.querySelector('span');
 if(txt)txt.textContent=on?'In your brief':'Add to brief';
}
function render(){
 const count=selected.size;
 all('[data-save]').forEach(buttonState);
 tray.hidden=!count;
 $('#svReview').hidden=!count;
 $('.svTotal').textContent=count+' service'+(count===1?'':'s');
 empty.hidden=!count;
 $('#svEmptyHint').hidden=!!count;
 $('#svOptional').hidden=!count;
 form.elements.message.required=!count;
 $('#svSummary').textContent=count?count+' service'+(count===1?'':'s')+' included in this enquiry.':'Tell us a little about your project.';
 picked.replaceChildren();
 for(const id of selected){
  const chip=document.createElement('button');
  chip.type='button';
  chip.disabled=busy;
  chip.textContent=serviceLabel(id)+'  ×';
  chip.setAttribute('aria-label','Remove '+serviceLabel(id)+' from brief');
  chip.onclick=()=>{
   const i=Array.from(picked.children).indexOf(chip);
   setChoice(id,false);
   (picked.children[i]||picked.lastElementChild||extra).focus({preventScroll:true});
  };
  picked.append(chip);
 }
 extra.value='';
 Array.from(extra.options).forEach(opt=>opt.disabled=selected.has(opt.value));
 extra.disabled=busy||count===catalog.length;
}
function setChoice(key,want){
 if(!byID.has(key)||busy)return;
 if(want)selected.add(key);else selected.delete(key);
 dirty();render();
 $('#svNotice').textContent=serviceLabel(key)+(want?' added to':' removed from')+' your brief. '+$('.svTotal').textContent+' selected.';
}
all('[data-save]').forEach(button=>{
 button.hidden=false;
 button.onclick=()=>setChoice(button.dataset.save,!selected.has(button.dataset.save));
});
extra.onchange=()=>setChoice(extra.value,true);
empty.onclick=()=>{
 if(busy)return;
 selected.clear();dirty();render();
 extra.focus({preventScroll:true});
 $('#svNotice').textContent='Your selection is clear.';
};
all('[data-include]').forEach(link=>link.onclick=()=>setChoice(link.dataset.include,true));
$('.svShort').hidden=false;
render();

// Match a visitor's goal to an actual service page, keeping their last choice per goal.
function selectNeed(button){
 const key=button.dataset.need,entry=byID.get(key);
 for(const b of button.parentElement.children)b.setAttribute('aria-pressed',String(b===button));
 $('#svReason').textContent=entry.dataset.advice;
 $('#svRecTitle').textContent=serviceLabel(key);
 $('#svView').href=entry.querySelector('a').getAttribute('href');
 const save=$('.svAdvice [data-save]');
 save.dataset.save=key;
 buttonState(save);
}
function chooseGoal(button){
 all('[data-goal]').forEach(btn=>{
  btn.setAttribute('aria-pressed',String(btn===button));
  document.getElementById(btn.getAttribute('aria-controls')).hidden=btn!==button;
 });
 const panel=document.getElementById(button.getAttribute('aria-controls'));
 selectNeed(panel.querySelector('[aria-pressed="true"]'));
}
all('[data-goal]').forEach(b=>b.onclick=()=>chooseGoal(b));
all('[data-need]').forEach(b=>b.onclick=()=>selectNeed(b));
function arrows(container){
 const buttons=Array.from(container.querySelectorAll('button'));
 container.addEventListener('keydown',ev=>{
  const step={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[ev.key];
  if(!step||!buttons.includes(ev.target))return;
  ev.preventDefault();
  const b=buttons[(buttons.indexOf(ev.target)+step+buttons.length)%buttons.length];
  b.focus({preventScroll:true});b.click();
 });
}
all('.svGoals,.svNeeds [role=group],#svFilters,.svColours').forEach(arrows);
const query=$('#svQuery'),filterButtons=all('[data-filter]'),clear=$('#svClear');
let filter='all';
function simple(str){return str.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
const corpus=new Map(catalog.map(li=>[li,simple([li.dataset.id,li.dataset.keywords,li.querySelector('a').textContent].join(' '))]));
function showResults(){
 const words=simple(query.value).split(' ').filter(Boolean);
 let count=0;
 for(const g of all('.svGroup')){
  let tally=0;
  for(const li of g.querySelectorAll('[data-id]')){
   const visible=(filter==='all'||g.id===filter)&&words.every(term=>corpus.get(li).includes(term));
   li.hidden=!visible;
   if(visible)tally++;
  }
  g.hidden=tally===0;
  g.querySelector('small').textContent=String(tally).padStart(2,'0');
  count+=tally;
 }
 $('.svIndex').classList.toggle('svSingle',all('.svGroup:not([hidden])').length===1);
 $('.svIndex').classList.toggle('svSearching',words.length>0);
 $('#svMatch').textContent=count+' service'+(count===1?'':'s');
 $('#svNone').hidden=count!==0;
 clear.hidden=!query.value;
 $('#svShowAll').hidden=filter==='all'&&!query.value;
 filterButtons.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.filter===filter)));
}
filterButtons.forEach(b=>b.onclick=()=>{filter=b.dataset.filter;showResults()});
query.oninput=showResults;
function resetSearch(){query.value='';filter='all';showResults()}
clear.onclick=()=>{query.value='';showResults();query.focus({preventScroll:true})};
$('#svShowAll').onclick=()=>{resetSearch();query.focus({preventScroll:true})};
all('a[href="#directory"]').forEach(a=>a.addEventListener('click',resetSearch));
function openGroup(){
 const g=document.getElementById(location.hash.slice(1));
 if(g&&g.matches('.svGroup'))resetSearch();
}
window.addEventListener('hashchange',openGroup);
window.addEventListener('pageshow',()=>{showResults();openGroup();render()});

// Standalone demonstration. Each variant has an independent stock count.
const variants={tide:'Tide',ember:'Ember',sand:'Sand'};
const bottle=$('#svBottle'),shop=$('.svShop'),order=$('#svOrder'),ops=$('.svOps');
const inventory={tide:12,ember:12,sand:12};
let colour='tide',qty=1,orders=0,units=0;
function draw(committed=false){
 const current=inventory[colour],label=variants[colour],out=current===0;
 if(!committed)qty=Math.max(1,Math.min(qty,current));
 const title=qty+' × '+label+' · $'+qty*38;
 all('[data-colour]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.colour===colour)));
 if(shop.dataset.variant!==colour){
  shop.dataset.variant=colour;
  bottle.src='/assets/studio/shopify-v1/bottle-'+colour+'.webp';
  bottle.alt='Field Bottle in '+label;
 }
 $('#svColour').textContent=label;
 $('#svAmount').textContent=String(qty);
 $('#svMinus').disabled=qty<=1||out||committed;
 $('#svPlus').disabled=qty>=current||committed;
 order.disabled=out&&!committed;
 order.textContent=committed?'Try another order':out?'Sold out':'Try order · $'+38*qty;
 ops.classList.toggle('svComplete',committed);
 $('#svPhase').textContent=committed?'Order received':'Preview';
 $('#svReceipt').textContent=committed?'Sample order #'+(1000+orders):out?'Sold out':'Order preview';
 $('#svItems').textContent=out&&!committed?'Pick another colour or reset the demo.':title;
 $('#svStock').textContent=current+' '+label+' bottle'+(current===1?'':'s')+' in stock';
 $('#svStockNote').textContent=committed?(current+qty)+' → '+current+' after this order':'Stock changes when you try an order.';
 $('.svTrack i').style.transform='scaleX('+current/12+')';
 $('#svDispatch').textContent=orders?orders+' order'+(orders===1?'':'s')+' to pack':'Dispatch queue';
 $('#svDispatchNote').textContent=units?units+' bottle'+(units===1?'':'s')+' assigned to the packing team.':'Waiting for an order.';
 $('#svMsg').textContent=committed?'Demo order added. '+current+' '+label+' left. No payment taken.':out?'This colour is out of stock. Try another or reset.':'Sample data only. No real order will be placed.';
}
all('[data-colour]').forEach(b=>b.onclick=()=>{colour=b.dataset.colour;draw()});
$('#svMinus').onclick=()=>{qty--;draw()};
$('#svPlus').onclick=()=>{qty++;draw()};
order.onclick=()=>{
 if(ops.classList.contains('svComplete')){qty=1;draw();return}
 if(qty<1||inventory[colour]<qty)return;
 inventory[colour]-=qty;orders++;units+=qty;draw(true);
};
$('#svReset').onclick=()=>{
 for(const k of Object.keys(inventory))inventory[k]=12;
 orders=0;units=0;qty=1;colour='tide';draw();
};
draw();

// Use the existing enquiry destination. Preview builds never send a message.
function lock(value){
 busy=value;
 form.setAttribute('aria-busy',String(value));
 for(const field of form.querySelectorAll('input,textarea'))field.readOnly=value;
 for(const btn of all('[data-save],#svEmpty,#svPicked button'))btn.disabled=value;
 extra.disabled=value||selected.size===catalog.length;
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
 fields.message.setCustomValidity(message||selected.size?'':'Choose a service or tell us about your project.');
 if(!form.reportValidity())return;
 const channels=[email&&'Email',phone&&'WhatsApp'].filter(Boolean).join(' and ');
 const list=Array.from(selected,serviceLabel);
 const data=Object.fromEntries(new FormData(form));
 data.name=name;
 if(email)data.email=email;else delete data.email;
 if(phone)data.whatsapp=phone;else delete data.whatsapp;
 data.preferred_reply=channels;
 data.message=[list.length?'Requested services\n'+list.map(x=>'• '+x).join('\n'):'',message].filter(Boolean).join('\n\n');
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
