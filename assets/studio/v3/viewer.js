// Keep all work on WebDone. Fetch a full-size file only on explicit preview.
(()=>{
 const box=document.querySelector('#showroom');
 const list=[...document.querySelectorAll('article[data-work]')];
 const image=box.querySelector('#workArt'), frame=image.parentNode, stage=frame.parentNode,zoom=box.querySelector('.zoom');
 let current=0,requestID=0;
 // Map the four corners of the original laptop screen into a flat view.
 // The portfolio reel and its design notes use the same projection.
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

 box.framePhoto=framePhoto;
 const corners={'oasys-realty': '112,42,612,51,634,354,126,368', 'cambridge-school': '84,45,623,61,643,374,96,388', 'moostar': '192,57,615,60,623,310,207,314', 'carestrix': '101,63,587,58,625,318,116,337', 'brio': '126,45,563,68,580,347,137,366', 'nixacom': '117,67,556,75,576,328,128,354'};
 const modes=[...box.querySelectorAll('[data-scene]')];
 const extra={
   services:['/assets/studio/gallery-v1/oasys-services.webp','real estate services'],
   buying:['/assets/studio/gallery-v1/oasys-buying.webp','home buying guide']
 };
 function fitDetail(){
   if(!box.open||!frame.dataset.quad)return;
   const w=stage.classList.contains('magnified')?Math.max(1050,stage.clientWidth*1.42)
     :Math.min(stage.clientWidth,stage.clientHeight*1.55,1180);
   frame.style.width=w+'px';
   frame.style.height=w/1.55+'px';
   frame.style.marginTop=Math.max(0,(stage.clientHeight-w/1.55)/2)+'px';
   framePhoto(frame);
 }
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
   fitDetail();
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
   for(const mode of modes){
     const scene=mode.dataset.scene;
     mode.hidden=(scene==='detail'&&!corners[item.dataset.work])||(!!extra[scene]&&item.dataset.work!=='oasys-realty');
   }
   showScene('original');
 }
 function showScene(scene){
   const item=list[current], slug=item.dataset.work, name=item.querySelector('h3').textContent;
   modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scene===scene)));
   frame.classList.remove('framed');
   frame.removeAttribute('style');
   delete frame.dataset.quad;
   if(scene==='detail')frame.dataset.quad=corners[slug];
   const detail=extra[scene],id=++requestID;
   const description=detail?detail[1]:scene==='detail'?'screen close-up from the original design':'website design';
   image.alt=name+' — '+description;
   stage.setAttribute('aria-label',image.alt);
   const original='/assets/images/portfolio-'+slug+'.jpg';
   if(detail)image.src=detail[0];
   else if(image.getAttribute('src')!==original){
     image.src=item.querySelector('img').src;
     const full=new Image();
     full.onload=async()=>{
       try{await full.decode()}catch{return}
       if(requestID===id&&box.open)image.src=original;
     };
     full.src=original;
   }
   scale(false);
 }
 modes.forEach(button=>button.onclick=()=>showScene(button.dataset.scene));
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
 addEventListener('resize',()=>{
   if(!box.open)return;
   setupPicker();
   [...picker.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)));
   fitDetail();
 });
 if('ResizeObserver' in window)new ResizeObserver(fitDetail).observe(stage);
 box.addEventListener('close',()=>{
   requestID++;image.removeAttribute('src');
   document.dispatchEvent(new Event('viewerchange'));
 });
 box.addEventListener('keydown',event=>{
   if(stage.classList.contains('magnified')&&event.target===stage)return;
   if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
     event.preventDefault();
     if(event.target.closest('.work-views')){
       const items=modes.filter(b=>!b.hidden);
       const button=items[(items.indexOf(event.target)+(event.key==='ArrowRight'?1:-1)+items.length)%items.length];
       button.focus();button.click();return;
     }
     render(current+(event.key==='ArrowRight'?1:-1));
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
