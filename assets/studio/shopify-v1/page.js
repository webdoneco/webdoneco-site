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
const motionAreas=all('.devHero,.tech,#builds,#delivery,.partnerLine,#storefront,#bundles,#orders,#migrate');
if('IntersectionObserver' in window){
 const monitor=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  target.classList.toggle('running',isIntersecting);
  if(target===road)syncRoad();
 }),{rootMargin:'50px 0px'});
 motionAreas.forEach(el=>monitor.observe(el));
}else motionAreas.forEach(el=>el.classList.add('running'));
syncRoad();


// Lightweight motion. The screenshot, price and order state never depend on animation.
const hero=$('.devHero'),sculpt=$('.shopSculpt'),tag=$('.floatOrder');
let badge=0,raf=0;
setInterval(()=>{
 if(still||document.hidden||!hero.classList.contains('running'))return;
 badge=(badge+1)%3;
 tag.dataset.step=badge;
 tag.querySelector('strong').textContent=['In the bag','Order packed','On its way'][badge];
 hero.dataset.order=badge;
 tag.querySelector('use').setAttribute('href','#wd5-'+['bag','cube','truck'][badge]);
},3200);
hero.addEventListener('pointermove',e=>{
 if(still||e.pointerType!=='mouse')return;
 cancelAnimationFrame(raf);
 raf=requestAnimationFrame(()=>{
  const box=hero.getBoundingClientRect(),x=(e.clientX-box.x)/box.width-.5,y=(e.clientY-box.y)/box.height-.5;
  sculpt.style.transform='translate3d('+x*19+'px,'+y*18+'px,0) rotate('+x*2+'deg)';
 });
},{passive:true});
function centreArt(){cancelAnimationFrame(raf);sculpt.style.transform=''}
hero.addEventListener('pointerleave',centreArt);
document.addEventListener('wd:motion',centreArt);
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
// This sample bag and packing list are held in memory. No checkout API, storage or messaging.
const colours={tide:'Deep teal',sand:'Oat',ember:'Ember'};
const imageFor=(product,finish)=>'/assets/studio/shopify-v1/'+product+'-'+finish+'.webp';
const money=n=>'$'+n;
const shopWin=$('#shopWindow'),pen=$('#engraving'),engrave=$('#personalise'),lens=$('#closer');
const pic=$('#flaskPic'),art=$('#merch'),shopDialog=$('#sampleBag');
let tint='tide',size='500',first='tide',second='ember',bag=[],delivery='standard',sku='bottle';
const supply={
 bottle:{title:'Field Bottle',volume:['500','750'],amount:[38,46],tone:'tide',copy:'Double-wall steel, a twist cap and a loop for the walk home.'},
 cup:{title:'Trail Cup',volume:['320','450'],amount:[26,32],tone:'ember',copy:'A low profile, a sliding lid and a steel rim for coffee on the go.'}
};
const custom={};
function switchProduct(choice,preset=false){
 if(choice===sku&&!preset)return;
 custom[sku]={tint,size,enabled:engrave.checked,word:pen.value};
 const saved=preset?null:custom[choice],item=supply[choice];
 sku=choice;
 tint=saved?.tint||item.tone;size=saved?.size||item.volume[0];
 engrave.checked=!!saved?.enabled;pen.value=saved?.word||'';
 $('.skuTop h3').textContent=item.title;
 $('.buyPanel>p').textContent=item.copy;
 $('.productWatermark').textContent=choice==='cup'?'TRAIL':'FIELD';
 $('.productMeta').textContent=choice==='cup'?'TRAIL SERIES  /  02':'FIELD SERIES  /  01';
 $('.finishRow .tones').setAttribute('aria-label',choice==='cup'?'Cup colour':'Bottle colour');
 all('[data-volume]').forEach((button,i)=>{
  button.dataset.volume=item.volume[i];button.textContent=item.volume[i]+' ml';
 });
 setPressed('sku',sku);setPressed('volume',size);setPressed('finish',tint);
 product();animateItem(pic);
}
connect('sku',choice=>switchProduct(choice));
const narrow=matchMedia('(max-width:700px)');
function device(mode){
 shopWin.dataset.screen=mode;
 setPressed('device',mode);
 animateItem(shopWin);
}
connect('device',device);
device(narrow.matches?'phone':'wide');
narrow.addEventListener('change',()=>device(narrow.matches?'phone':'wide'));
function etching(){return engrave.checked?pen.value.trim():''}
// Measure before transforms so zoom and the larger bottle keep the same fit.
const mark=$('#monogram'),bottle=$('#bottle');
function fitMark(){
 if(!mark.textContent)return;
 mark.style.scale=Math.min(1,Math.min(bottle.clientHeight*.24,bottle.clientWidth*.3)/Math.max(1,mark.offsetWidth));
}
if('ResizeObserver' in window){
 const fitObserver=new ResizeObserver(fitMark);
 fitObserver.observe(bottle);fitObserver.observe(mark);
}else window.addEventListener('resize',fitMark);
function price(){return supply[sku].amount[supply[sku].volume.indexOf(size)]+(engrave.checked?5:0)}
function zoom(on){
 lens.setAttribute('aria-pressed',String(on));art.classList.toggle('closeUp',on);
 lens.title=on?'Show full product':'Zoom product';
 lens.setAttribute('aria-label',lens.title);
}
function product(){
 if(pic.getAttribute('src')!==imageFor(sku,tint))pic.src=imageFor(sku,tint);
 pic.alt=colours[tint]+' '+(sku==='cup'?'cup with a sliding lid':'bottle with a loop cap');
 art.dataset.product=sku;
 art.className='merch '+tint;
 zoom(false);
 $('#finishLabel').textContent=colours[tint];$('#volMark').textContent=size+' ml';
 $('#bottle').classList.toggle('large',size===supply[sku].volume[1]);
 $('#retailPrice').textContent=$('#retailTotal').textContent=money(price());
 $('.inscription').hidden=!engrave.checked;
 $('#etchCount').textContent=pen.value.length+' / 8';
 mark.textContent=etching();
 fitMark();
 $('#engraveError').textContent='';
}
connect('finish',value=>{tint=value;product();animateItem(pic)});
connect('volume',value=>{size=value;product()});
engrave.onchange=()=>{product();if(engrave.checked)pen.focus()};
pen.oninput=product;
lens.onclick=()=>zoom(!art.classList.contains('closeUp'));
function matchPair(){
 $('#pairA').src=imageFor('bottle',first);$('#pairA').alt=colours[first]+' bottle';
 $('#pairB').src=imageFor('cup',second);$('#pairB').alt=colours[second]+' cup';
 $('#pairNameA').textContent=colours[first];
 $('#pairNameB').textContent=colours[second];
}
connect('flask',value=>{first=value;matchPair();animateItem($('#pairA'))});
connect('mug',value=>{second=value;matchPair();animateItem($('#pairB'))});
// The photograph always offers the two items exactly as shown. The colour picker is independent.
let activePin='';
function showShot(kind){
 activePin=kind;
 all('[data-pin]').forEach(pin=>pin.setAttribute('aria-pressed',String(pin.dataset.pin===kind)));
 $('#lookStart').hidden=!!kind;
 $('#lookBuy').hidden=!kind;
 if(!kind)return;
 const item=supply[kind];
 $('#quickTitle').textContent=item.title;
 $('#quickSpec').textContent=colours[item.tone]+' · '+item.volume[0]+' ml';
 $('#quickAdd span').textContent='Add to bag · '+money(item.amount[0]);
 animateItem($('#lookBuy'));
}
connect('pin',kind=>showShot(kind===activePin?'':kind));
function closeShot(){
 const last=activePin;
 showShot('');
 if(last)$('[data-pin="'+last+'"]').focus({preventScroll:true});
}
$('#closeLook').onclick=closeShot;
$('.lookBook').addEventListener('keydown',e=>{if(e.key==='Escape')closeShot()});
$('#quickAdd').onclick=()=>{
 const item=supply[activePin];
 if(item)addItem(singleItem(activePin,item.tone,item.volume[0],''));
};
$('#toCustom').onclick=e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||!activePin)return;
 switchProduct(activePin);
};
function singleItem(kind,finish,ml,word){
 const item=supply[kind];
 return {kind,finish,plain:!word&&ml===item.volume[0],label:item.title,
  detail:colours[finish]+' · '+ml+' ml'+(word?' · “'+word+'”':''),
  base:item.amount[item.volume.indexOf(ml)]+(word?5:0),saving:0,pics:[imageFor(kind,finish)]};
}
function pairItem(a,b){
 return {label:'Field Duo',detail:colours[a]+' bottle · '+colours[b]+' cup',base:64,saving:8,pics:[imageFor('bottle',a),imageFor('cup',b)]};
}
function singles(){return ['bottle','cup'].map(kind=>bag.find(line=>line.kind===kind&&line.plain))}
$('#makePair').onclick=()=>{
 const [a,b]=singles();
 if(!a||!b)return;
 a.qty--;b.qty--;bag=bag.filter(item=>item.qty>0);
 putItem(pairItem(a.finish,b.finish));drawBag();
 $('#bagLines').scrollTop=$('#bagLines').scrollHeight;
 if($('#pairOffer').hidden)$('#checkout').focus({preventScroll:true});
};
function totals(){
 const sub=bag.reduce((n,x)=>n+x.qty*x.base,0);
 const off=bag.reduce((n,x)=>n+x.qty*x.saving,0),net=sub-off;
 const fee=delivery==='express'?12:net>=60?0:6;
 return {sub,off,net,fee,total:net+fee};
}
function node(type,txt,cls){
 const el=document.createElement(type);el.textContent=txt;
 if(cls)el.className=cls;return el;
}
function itemButton(label,glyph,action){
 const el=node('button',glyph);el.type='button';el.setAttribute('aria-label',label);
 el.onclick=action;return el;
}
function showMoney(){
 const {sub,net,off,fee,total}=totals();
 $('#freeNote').textContent=net<60?'Add '+money(60-net)+' more for free standard delivery.':'Free standard delivery unlocked.';
 $('#shipGoal i').style.width=Math.min(100,net/60*100)+'%';
 $('#bagSub').textContent=money(sub);$('#dealRow').hidden=!off;$('#bagDeal').textContent='−'+money(off);
 $('#bagShip').textContent=fee?money(fee):'Free';$('#bagTotal').textContent=money(total);
}
connect('ship',value=>{delivery=value;showMoney()});
function drawBag(){
 const count=bag.reduce((s,x)=>s+x.qty,0);
 all('.itemCount').forEach(q=>{q.textContent=count;q.parentElement.setAttribute('aria-label','Open sample bag, '+count+' items')});
 const lines=$('#bagLines');lines.replaceChildren();
 $('#pairOffer').hidden=!singles().every(Boolean);
 $('#shipGoal').hidden=$('#moneyBox').hidden=!count;
 if(!count){lines.append(node('p','Your bag is empty. Pick a bottle or build a gift set to get started.'));return}
 bag.forEach((item,index)=>{
  const line=node('div','','bagRow'),info=node('div',''),image=node('div','','bagThumb'),counter=node('div','','qty');
  item.pics.forEach(src=>{const img=new Image();img.src=src;img.alt='';image.append(img)});
  function change(delta,id){
   const savedTop=lines.scrollTop;
   item.qty+=delta;
   if(!item.qty)bag.splice(index,1);
   drawBag();
   lines.scrollTop=savedTop;
   const next=all('.qty')[Math.min(index,bag.length-1)]?.querySelectorAll('button');
   const focus=next?.[id]&&!next[id].disabled?next[id]:next?.[0]||$('#keep');
   focus.focus({preventScroll:true});
  }
  const more=itemButton('Increase quantity of '+item.label,'+',()=>change(1,1));
  counter.append(itemButton('Decrease quantity of '+item.label,'−',()=>change(-1,0)),node('span',item.qty),more,itemButton('Remove '+item.label,'Remove',()=>change(-item.qty,2)));
  info.append(node('b',item.label),node('p',item.detail),counter);
  line.append(image,info,node('b',money(item.qty*(item.base-item.saving))));
  lines.append(line);
 });
 showMoney();
}
function openCart(){
 $('#confirmation').hidden=true;$('#shopping').hidden=false;
 $('#bagTitle').textContent='Your sample bag';drawBag();
 shopDialog.showModal();shopDialog.scrollTop=0;
}
function putItem(item){
 const same=bag.find(v=>v.label===item.label&&v.detail===item.detail);
 if(same)same.qty+=1;
 else bag.push({...item,qty:1});
}
function addItem(item){putItem(item);openCart()}
$('#addBottle').onclick=()=>{
 const word=etching();
 if(engrave.checked&&!word){
  $('#engraveError').textContent='Enter a name or turn off engraving.';pen.focus();return;
 }
 addItem(singleItem(sku,tint,size,word));
};
$('#addSet').onclick=()=>addItem(pairItem(first,second));
all('[data-bag]').forEach(b=>b.onclick=openCart);
['#keep','#again','#closeBag','#toBundle','#toDispatch'].forEach(sel=>$(sel).onclick=()=>shopDialog.close());
shopDialog.addEventListener('click',event=>{
 if(event.target!==shopDialog)return;
 const rect=shopDialog.getBoundingClientRect();
 if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)shopDialog.close();
});
// Customer view and fulfilment view read the same snapshot of the last demo order.
let audience='team',orderStep=0,snapshot;
const milestones=[
 ['Order received','Check the items and any engraving before you pick the stock.','We have your order','Your confirmation lists your choices, the delivery method and the total.','Mark as packed'],
 ['Ready to ship','Match every item to the packing list. Attach the delivery label and arrange collection.','Packed for you','Your items are boxed and ready for collection by the carrier.','Hand to carrier'],
 ['On the way','The carrier has collected the parcel. A dispatch email can now include a tracking link.','Your parcel has shipped','Your dispatch email would include a link to follow the parcel.','Mark delivered'],
 ['Delivered','The delivery is complete. A follow-up can ask the buyer for feedback.','It’s arrived','Your delivery is complete. Your order page can offer care advice or help with a return.','Replay order']
];
function fulfil(){
 const step=milestones[orderStep],offset=audience==='team'?0:2;
 $('#jobTitle').textContent=step[offset];$('#jobBody').textContent=step[offset+1];
 $('#nextStage span').textContent=offset&&orderStep<3?'Next update':step[4];$('#prevStage').disabled=!orderStep;
 $('#orderLabel').textContent=(snapshot?'Your demo order':'Sample order')+' · 0'+(orderStep+1)+' / 04';
 $('.orderMap').dataset.state=orderStep;
 all('.mapMarks div').forEach((mark,i)=>{mark.classList.toggle('reached',i<=orderStep);mark.classList.toggle('now',i===orderStep)});
 $('#packTitle').textContent=offset?'Order details':'Packing list';
 $('#dispatchPrice').textContent=snapshot?snapshot.ship+' · '+money(snapshot.total):'Standard · $44';
 $('#shipped').replaceChildren(...(snapshot?.lines||['1 × Field Bottle · Deep teal · 500 ml']).map(s=>node('li',s)));
}
connect('audience',value=>{audience=value;fulfil()});
$('#prevStage').onclick=()=>{orderStep=Math.max(0,orderStep-1);fulfil()};
$('#nextStage').onclick=()=>{orderStep=(orderStep+1)%4;fulfil()};
$('#restartTrack').onclick=()=>{orderStep=0;fulfil()};
$('#checkout').onclick=()=>{
 if(!bag.length)return;
 const {total}=totals();
 snapshot={ship:delivery==='standard'?'Standard':'Express',total,lines:bag.map(x=>x.qty+' × '+x.label+' · '+x.detail)};
 $('#demoItems').textContent=snapshot.ship+' delivery · '+money(total)+' total';
 orderStep=0;audience='team';setPressed('audience',audience);fulfil();
 $('#bagTitle').textContent='WebDone Co. / Supply';
 $('#shopping').hidden=true;$('#confirmation').hidden=false;
 bag=[];delivery='standard';setPressed('ship',delivery);drawBag();
 shopDialog.scrollTop=0;$('#toDispatch').focus({preventScroll:true});
};
$('#storeReset').onclick=()=>{
 switchProduct('bottle',true);delete custom.bottle;delete custom.cup;showShot('');
 tint='tide';size='500';first='tide';second='ember';bag=[];delivery='standard';
 audience='team';orderStep=0;snapshot=null;engrave.checked=false;pen.value='';
 for(const [k,v] of Object.entries({finish:tint,volume:size,flask:first,mug:second,ship:delivery,audience}))setPressed(k,v);
 product();matchPair();drawBag();fulfil();zoom(false);
};
fulfil();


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

const wizard=$('#wizard'),products=$('#stockPick'),deadline=$('#deadline'),fromStore=$('#fromStore');
const extras=all('[name="features"]'),brief=$('.includeBrief'),note=$('#agencyMessage');
const chat=$('#openWhatsApp'),baseChat=chat.href,attach=$('#applyBrief');
let draft='',preferred='',previousPlatform='',linkType='item';
const packages=['launch','growth','scale'];
const groups={WooCommerce:'/product-category/drinkware/',Wix:'/category/drinkware',Other:'/shop/categories/drinkware'};
let prep=[];
$('#savePlan').onclick=()=>{
 const content=['WebDone Co.  /  Shopify store brief',draft,'What to prepare',prep.map(t=>'[ ] '+t).join('\n'),'One-time project fees in USD. Shopify plans, paid apps, domains, licences and payment fees are separate.','https://webdoneco.com/shopify-development\nhello@webdoneco.com'].join('\n\n');
 const url=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}));
 const el=document.createElement('a');
 el.href=url;el.download='WebDone-Co-Shopify-brief.txt';
 document.body.append(el);el.click();el.remove();
 setTimeout(()=>URL.revokeObjectURL(url),15000);
};
function sampleLink(){
 const panel=$('[data-route]:not([hidden])'),item=linkType==='item';
 $('#beforeLink').textContent=item?panel.dataset.old:groups[panel.dataset.route];
 $('#afterLink').textContent=item?'/products/field-bottle':'/collections/drinkware';
 animateItem($('#afterLink'));
}
connect('linktype',key=>{linkType=key;sampleLink()});
function route(name){
 setPressed('source',name);
 all('[data-route]').forEach(panel=>panel.hidden=panel.dataset.route!==name);
 sampleLink();
}
connect('source',platform=>{
 previousPlatform=platform;route(platform);
 if($('[name=starting]:checked').value==='migrate'){fromStore.value=platform;recalc()}
});
function recalc(){
 const features=extras.filter(el=>el.checked);
 const has=val=>features.some(el=>el.value===val);
 const start=$('[name=starting]:checked'),isMove=start.value==='migrate';
 $('#fromBox').hidden=!isMove;
 const advanced=isMove||has('sync')||products.selectedIndex===2;
 const growth=products.selectedIndex===1||features.some(el=>el.value!=='measure');
 const fit=advanced?'scale':growth?'growth':'launch';
 const tier=packages[Math.max(packages.indexOf(preferred),packages.indexOf(fit))];
 const name=$('#shop-'+tier+' h3').textContent;
 const price=$('#shop-'+tier+' .dollars strong').textContent;
 const requested=preferred?$('#shop-'+preferred+' h3').textContent:'';
 $('#planPref').hidden=!preferred;
 $('#prefName').textContent=requested+' selected';
 $('#suggestionKind').textContent=tier===preferred?'Your package':'Suggested package';
 $('#summaryPlan').textContent=name;$('#summaryPrice').textContent=price;
 $('#briefReason').textContent=preferred&&preferred!==tier?'The scope goes beyond '+requested+'. We’ll check the extra work with you.':
  preferred&&fit!==preferred?'We’ll confirm whether a smaller package would meet your needs.':
  isMove?'We’ll review the export, redirects and open orders before quoting.':
  has('sync')?'Stock and fulfilment integrations need a plan for your existing systems.':
  advanced?'We’ll review the full catalogue, including variants, before importing.':
  growth?'A fit for a growing range or extra storefront features.':
  products.selectedIndex===3?'Let’s check the catalogue size together before choosing a package.':
  'A themed storefront with up to 30 prepared product listings.';
 const type=start.nextElementSibling.textContent+(isMove&&fromStore.selectedIndex?' from '+fromStore.value:'');
 const scope=products.selectedIndex===3?'Product count to confirm':products.value+' products';
 const list=features.map(el=>el.nextElementSibling.textContent.trim()).join(', ');
 const baseTask=isMove?'A product export without customer data and a list of URLs to keep.':
  start.value==='redesign'?'Your store URL and two parts of the shopping experience you want to change.':
  'Your logo, brand colours and a few product photos.';
 prep=[baseTask, 'Your target countries, delivery rules and payment preferences.'];
 if(!isMove)prep.push('A sample product with a price, SKU and available variants.');
 if(has('bundle')||has('filters'))prep.push('One example of the product combinations or filters customers need.');
 if(has('theme'))prep.push('A sketch or example of a section you want to edit yourself.');
 if(has('emails')||has('measure'))prep.push('The marketing tools you use and the actions you want to measure.');
 if(has('sync'))prep.push('Your stock system and an example of when quantities should update.');
 $('#prepItems').replaceChildren(...prep.map(t=>node('li',t)));
 $('#summaryType').textContent=type;$('#summarySize').textContent=scope;$('#summaryDate').textContent=deadline.value;
 $('#summaryExtras').hidden=!list;$('#summaryExtras').textContent=list;
 draft=['Shopify project — '+type,preferred&&preferred!==tier?'Preferred package — '+requested:'','Catalogue — '+scope,
 'Preferred launch — '+deadline.value,list?'Features — '+list:'',$('#suggestionKind').textContent+' — '+name+' from '+price+' USD (subject to review)'].filter(Boolean).join('\n');
 $('#manualCopy').hidden=true;$('#copyStatus').textContent='';
 if(!brief.hidden)include(true);
}
function resetBrief(){
 preferred='';previousPlatform='';[products,deadline,fromStore].forEach(el=>el.selectedIndex=0);
 $('[name=starting]').checked=true;extras.forEach(el=>el.checked=false);
 linkType='item';setPressed('linktype',linkType);$('.prepare').open=false;
 route('WooCommerce');include(false);recalc();
}
all('a[data-build],a[data-pack]').forEach(a=>a.addEventListener('click',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.shiftKey)return;
 const pick=a.dataset.build;
 if(a.dataset.pack)preferred=a.dataset.pack;
 else if(['new','redesign','migrate'].includes(pick)){
  $('[name=starting][value="'+pick+'"]').checked=true;
  if(pick==='migrate'){
   if(a.closest('#migrate'))previousPlatform=$('[data-source][aria-pressed=true]').dataset.source;
   if(previousPlatform)fromStore.value=previousPlatform;
  }
 }else extras.find(el=>el.value===pick).checked=true;
 recalc();document.dispatchEvent(new Event('wd:plan'));
}));
$('#clearPref').onclick=()=>{preferred='';recalc();document.dispatchEvent(new Event('wd:plan'));$('[name=starting]:checked').focus({preventScroll:true})};
wizard.addEventListener('change',e=>{
 if(e.target===fromStore){
  previousPlatform=fromStore.selectedIndex?fromStore.value:'';
  if(previousPlatform)route(previousPlatform);
 }else if(e.target.name==='starting'&&previousPlatform)fromStore.value=previousPlatform;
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
 results.textContent=!term?'':!count?'No matching questions. Try “cost”, “bundle” or “migration”.':count+(count===1?' answer':' answers')+' found';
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
 data.subject='Shopify | '+channels;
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
