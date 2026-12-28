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


// Browser-only example. Each location has its own stock, basket and receipts.
const choose=(group,node)=>group.forEach(b=>b.setAttribute('aria-pressed',String(b===node)));
const tills=all('[data-branch]'),payments=all('[data-pay]'),products=all('[data-sku]');
const prices=products.map(p=>Number(p.dataset.cents)),names=products.map(p=>p.querySelector('b').textContent);
const money=n=>'$'+(n/100).toFixed(2),sum=xs=>xs.reduce((total,n)=>total+n,0);
const due=cart=>sum(cart.map((n,i)=>n*prices[i]));
const turnover=b=>sum(b.sales.map(s=>due(s.order)));
const outlet=stock=>({stock,cart:stock.map(()=>0),sales:[],method:'Cash',note:'Add an item to get started.'});
const openTills=()=>[outlet([8,5,6,3]),outlet([4,7,3,1])];
let stores=openTills(),locationIndex=0;
const active=()=>stores[locationIndex];
function renderTill(focus){
 const b=active(),basket=$('#poLines'),amt=due(b.cart);
 choose(tills,tills[locationIndex]);choose(payments,payments.find(p=>p.dataset.pay===b.method));
 const focusBefore=document.activeElement;
 for(const [i,p] of products.entries()){
  const left=b.stock[i]-b.cart[i];
  p.disabled=!left;
  p.querySelector('small').textContent=!b.stock[i]?'Sold out':!left?'All in cart':left+' available';
 }
 basket.replaceChildren();
 for(const [i,n] of b.cart.entries()){
  if(!n)continue;
  const row=document.createElement('div'),label=document.createElement('span'),price=document.createElement('b'),step=document.createElement('div');
  row.className='poItem';label.textContent=names[i];price.textContent=money(n*prices[i]);
  const quantity=document.createElement('span');quantity.textContent=n;
  for(const d of [-1,1]){
   const btn=document.createElement('button');
   btn.type='button';btn.id='poQty'+i+(d===1?'Up':'Down');
   btn.textContent=d===1?'+':'−';
   btn.setAttribute('aria-label',(d===1?'Add another ':'Remove one ')+names[i]);
   btn.disabled=d===1&&n>=b.stock[i];btn.onclick=()=>adjust(i,d,btn.id);
   step.append(btn);
   if(d===-1)step.append(quantity);
  }
  row.append(label,step,price);basket.append(row);
 }
 if(!amt){
  const empty=document.createElement('span');
  empty.className='poEmpty';empty.textContent='No items in this sale';basket.append(empty);
 }
 $('#poDue').textContent=money(amt);
 $('#poClear').disabled=$('#poSell').disabled=!amt;
 $('#poFeedback').textContent=b.note;
 $('#poTurnover').textContent=money(turnover(b));
 $('#poLeft').textContent=sum(b.stock)+' units';
 $('#poCombined').textContent=money(sum(stores.map(turnover)));
 $('#poReturn').disabled=!!amt||!b.sales.length;
 if(focus){
  const ctrl=document.getElementById(focus);
  (ctrl&&!ctrl.disabled?ctrl:products.find(p=>!p.disabled)||$('#poSell')).focus({preventScroll:true});
 }else if(focusBefore?.disabled&&focusBefore.dataset.sku!==undefined){
  (products.find(p=>!p.disabled)||$('#poSell')).focus({preventScroll:true});
 }
}
function adjust(i,d,focus){
 const b=active(),n=b.cart[i]+d;
 if(n<0||n>b.stock[i])return;
 b.cart[i]=n;b.note=due(b.cart)?sum(b.cart)+' in cart · '+money(due(b.cart))+' · '+b.method:'Cart cleared.';
 renderTill(focus);
}
products.forEach((p,i)=>p.onclick=()=>adjust(i,1));
tills.forEach((t,i)=>t.onclick=()=>{locationIndex=i;renderTill()});
for(const p of payments)p.onclick=()=>{
 const b=active();b.method=p.dataset.pay;
 if(due(b.cart))b.note=sum(b.cart)+' in cart · '+money(due(b.cart))+' · '+b.method;
 renderTill();
};
$('#poClear').onclick=()=>{active().cart.fill(0);active().note='Cart cleared.';renderTill()};
$('#poSell').onclick=()=>{
 const b=active(),amt=due(b.cart);if(!amt||b.cart.some((n,i)=>n>b.stock[i]))return;
 b.sales.push({order:b.cart.slice(),method:b.method});
 b.stock=b.stock.map((v,i)=>v-b.cart[i]);
 b.note='Sample sale complete · '+money(amt)+' · '+b.method+'. Stock updated.';
 b.cart.fill(0);renderTill();
};
$('#poReturn').onclick=()=>{
 const b=active();if(due(b.cart)||!b.sales.length)return;
 const receipt=b.sales.pop();
 b.stock=b.stock.map((v,i)=>v+receipt.order[i]);
 b.note='Returned '+money(due(receipt.order))+' · '+receipt.method+'. Items restocked.';
 renderTill();
};
$('#poReset').onclick=()=>{stores=openTills();locationIndex=0;renderTill()};
renderTill();

const cases=[
 ['A customer swaps a size.','Find the original receipt, return the small shirt and scan the medium. Show any price difference before confirming.','Request approval if the return falls outside the store’s policy.','See both stock movements, the till adjustment and who approved it.','retail'],
 ['A table splits the bill.','Move the coffees onto one check and the meals onto another. Let each customer settle their share.','Require a reason to void a dish after the kitchen has received it.','Compare cash and card payments with the closed checks for the shift.','café'],
 ['A client adds a product.','Open the appointment, add a bottle of shampoo and issue one receipt for both the service and the product.','Limit manual price changes and keep a record of exceptions.','Separate service revenue from product sales and see the remaining bottles.','salon'],
 ['A branch collects an order.','Pick the items against a transfer request. Flag missing units and confirm what leaves the warehouse.','Match the receiving count to the dispatch note and record discrepancies.','Check the stock at each site and which transfers are still in transit.','warehouse']
];
const kinds=all('[data-kind]'),type=$('#poType');
let currentKind=0;
kinds.forEach((b,i)=>b.onclick=()=>{
 currentKind=i;choose(kinds,b);
 ['Scenario','Counter','Manager','Owner'].forEach((k,j)=>$('#po'+k).textContent=cases[i][j]);
 $('#poUse').firstChild.textContent='Plan a '+cases[i][4]+' POS ';
});
$('#poUse').onclick=()=>{type.selectedIndex=currentKind;recalc(true)};

const plans=all('[data-plan]').map(a=>[a.dataset.plan,a.closest('article').querySelector('.poCost strong').textContent]);
const count=$('#poCount'),goal=$('#poGoal');
const form=$('#poForm'),pkg=$('#poPackage'),send=$('#poSend'),status=$('#poStatus'),summary=$('#poSummary');
const original=send.innerHTML,production=['webdoneco.com','www.webdoneco.com'].includes(location.hostname),preview='Preview only. This form won’t send a message.';
let scopeDraft='',busy=false,suggestion=0;
function branches(){return count.value==='11'?'11+':count.value}
function recalc(changed=false){
 if(changed)document.dispatchEvent(new Event('wd:estimate'));
 suggestion=count.value>1?2:goal.selectedIndex===0?0:1;
 $('#poCountLabel').textContent=branches();
 count.setAttribute('aria-valuetext',branches()+(count.value==='1'?' branch':' branches'));
 $('#poPick').textContent=plans[suggestion][0];$('#poPrice').textContent='From '+plans[suggestion][1];
 $('#poWhy').textContent=goal.selectedIndex===3?'Base build only. We’ll quote device and store integrations after a compatibility check.':['One location with a straightforward checkout.','Includes supplier records, stock alerts and return permissions.','Keep stock separate and compare sales across locations.'][suggestion];
}
count.oninput=type.onchange=goal.onchange=recalc;recalc();
function notes(){return scopeDraft}
function syncDraft(){summary.textContent=scopeDraft;summary.hidden=!scopeDraft}
function prepare(chosen,scope=''){
 if(busy)return;
 document.dispatchEvent(new Event('wd:plan'));
 pkg.value=chosen;scopeDraft=scope;syncDraft();dirty();
}
$('#poTake').onclick=()=>prepare(plans[suggestion][0],type.value+' · '+branches()+(count.value==='1'?' branch':' branches')+' · '+goal.value);
for(const a of all('[data-plan]'))a.onclick=()=>prepare(a.dataset.plan);
pkg.onchange=()=>{scopeDraft='';syncDraft()};
function dirty(){
 if(busy)return;
 for(const f of form.querySelectorAll('input,textarea'))f.setCustomValidity('');
 send.innerHTML=original;send.disabled=false;
 status.textContent=production?'':preview;status.dataset.state='';
}
function lock(value){
 busy=value;
 for(const f of form.querySelectorAll('input:not([type=hidden]),textarea,select'))f.disabled=value;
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
 fields.message.setCustomValidity(message?'':'Tell us a little about your POS project.');
 if(!form.reportValidity())return;
 const channels=[email&&'Email',phone&&'WhatsApp'].filter(Boolean).join(' and ');

 const data=Object.fromEntries(new FormData(form));
 data.name=name;
 if(email)data.email=email;else delete data.email;
 if(phone)data.whatsapp=phone;else delete data.whatsapp;
 data.preferred_reply=channels;
 data.message=[notes(),message].filter(Boolean).join('\n\n');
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
  form.reset();scopeDraft="";syncDraft();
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
