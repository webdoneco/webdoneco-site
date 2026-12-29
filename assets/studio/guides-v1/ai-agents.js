(()=>{
 const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
 const channel=$('#agChannel'),task=$('#agTask'),dest=$('#agRoute'),link=$('#agContact'),modes=all('#modes button');
 let mode=0;
 function update(){
  link.dataset.draft='I’d like to plan an AI assistant.\n\nChannel — '+channel.value+'\nTask — '+task.value+'\nHuman handover — '+dest.value+'\n\nPlease confirm the initial cost, connections and expected usage charges.';
  $('#agPreview').textContent=channel.value+' · '+task.value+' → '+dest.value;
 }
 modes.forEach((b,n)=>b.onclick=()=>{
  mode=n;modes.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===mode)));
  $('.agDemo').classList.toggle('agChat',!!mode);
  all('.agModeTitle').forEach(el=>el.textContent=mode?'WhatsApp conversation':'Voice transcript');
 });
 all('[data-use]').forEach(b=>b.onclick=()=>{channel.selectedIndex=mode;task.selectedIndex=Number(b.dataset.use);update()});
 for(const s of [task,channel,dest])s.onchange=update;
 $('#modes').hidden=false;update();
})();
