(()=>{
 const input=document.getElementById('inSearch'),results=document.getElementById('inCount'),more=document.getElementById('inMore');
 const cards=[...document.querySelectorAll('[data-terms]')],norm=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 let expanded=false;
 function redraw(){
  const q=norm(input.value);let found=0;
  for(const c of cards){
   const words=norm(c.dataset.terms),yes=q.split(' ').every(w=>words.includes(w));
   if(yes)found++;c.hidden=!yes||(!q&&!expanded&&found>6);
  }
  results.textContent=found?(q||expanded?found:'6 of '+found)+(found===1?' industry':' industries'):'No match. Describe your industry below.';
  more.hidden=!!q||expanded;
 }
 function jump(){
  const item=cards.find(c=>location.hash==='#'+c.id);
  if(item){expanded=true;input.value='';redraw();item.scrollIntoView({block:'center'})}
 }
 more.onclick=()=>{expanded=true;redraw();cards[6].querySelector('a').focus({preventScroll:true});cards[6].scrollIntoView({block:'center'})};
 input.oninput=()=>{expanded=false;redraw()};
 document.getElementById('inClear').onclick=()=>{input.value='';input.oninput();input.focus()};
 input.closest('.inSearch').hidden=false;redraw();jump();window.addEventListener('hashchange',jump);
})();
