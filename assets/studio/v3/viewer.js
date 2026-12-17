// Keep all work on WebDone. Fetch a full-size file only on explicit preview.
(()=>{
 const box=document.querySelector('#showroom');
 const list=[...document.querySelectorAll('article[data-work]')];
 const image=box.querySelector('#workArt'), stage=image.parentNode,zoom=box.querySelector('.zoom');
 let current=0,requestID=0;
 const picker=box.querySelector('.work-picker');
 function setupPicker(){
   if(picker.children.length||!matchMedia('(max-width:650px) and (min-height:570px)').matches)return;
   list.forEach((item,i)=>{
     const button=document.createElement('button'),mini=new Image();
     button.type='button';button.setAttribute('aria-label','Preview '+item.querySelector('h3').textContent);
     button.onclick=()=>render(i);
     mini.src='/assets/studio/v3/'+item.dataset.work+'-sm.webp';
     mini.width=208;mini.height=117;mini.alt='';
     button.append(mini);picker.append(button);
   });
 }
 function scale(val){
   stage.classList.toggle('magnified',val);
   zoom.querySelector('span').textContent=val?'Fit image':'Zoom in';
   stage.scrollTop=Math.max(0,(stage.scrollHeight-stage.clientHeight)*.32);
   stage.scrollLeft=Math.max(0,(stage.scrollWidth-stage.clientWidth)*.5);
 }
 function render(n){
   current=(n+list.length)%list.length;
   setupPicker();
   [...picker.children].forEach((button,i)=>button.setAttribute('aria-pressed',String(i===current)));
   const item=list[current], name=item.querySelector('h3').textContent;
   const category=item.querySelector('small,.project-tag').textContent.split('·').pop().trim();
   box.querySelector('#workName').textContent=name;
   box.querySelector('#workType').textContent=category;
   box.querySelector('#workNumber').textContent=(current+1)+' / '+list.length;
   image.alt=name+' website design';
   image.src=item.querySelector('img').src;
   const id=++requestID,full=new Image();
   full.onload=async()=>{
     try{await full.decode()}catch{return}
     if(requestID===id&&box.open)image.src=full.src;
   };
   full.src='/assets/images/portfolio-'+item.dataset.work+'.jpg';
   scale(false);
 }
 document.querySelectorAll('[data-show]').forEach(el=>el.addEventListener('click',()=>{
   const n=list.findIndex(item=>item.dataset.work===el.dataset.show);
   if(n<0)return;
   box.showModal();render(n);
   document.dispatchEvent(new Event('viewerchange'));
 }));
 box.querySelector('.shut').onclick=()=>box.close();
 box.querySelector('.earlier').onclick=()=>render(current-1);
 box.querySelector('.later').onclick=()=>render(current+1);
 zoom.onclick=()=>scale(!stage.classList.contains('magnified'));
 image.onclick=zoom.onclick;
 addEventListener('resize',()=>{if(box.open&&!picker.children.length)render(current)});
 box.addEventListener('close',()=>{
   requestID++;image.removeAttribute('src');
   document.dispatchEvent(new Event('viewerchange'));
 });
 box.addEventListener('keydown',event=>{
   if(stage.classList.contains('magnified')&&event.target===stage)return;
   if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
     event.preventDefault();render(current+(event.key==='ArrowRight'?1:-1));
   }
 });
 box.addEventListener('click',e=>{
   if(e.target===box)box.close();
 });
 let touch;
 stage.addEventListener('touchstart',e=>{
   touch=e.touches.length===1&&!stage.classList.contains('magnified')?e.touches[0]:null;
 },{passive:true});
 stage.addEventListener('touchend',e=>{
   if(!touch)return;
   const t=e.changedTouches[0],dx=t.clientX-touch.clientX;
   if(Math.abs(dx)>Math.max(42,Math.abs(t.clientY-touch.clientY)*1.4))render(current+(dx>0?-1:1));
   touch=null;
 },{passive:true});
})();
