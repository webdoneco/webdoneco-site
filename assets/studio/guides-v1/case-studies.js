(()=>{
 const $=id=>document.getElementById('cs'+id),dlg=$('Dialog'),items=[...document.querySelectorAll('[data-zoom]')];
 let i=0;
 function show(n){
  i=(n+items.length)%items.length;
  const img=items[i].querySelector('img').cloneNode();img.loading='eager';
  $('Name').textContent=items[i].closest('section').querySelector('h2').textContent;
  $('Image').replaceChildren(img);$('Count').textContent=(i+1)+' / '+items.length;
 }
 items.forEach((b,n)=>{b.hidden=false;b.onclick=()=>{show(n);dlg.showModal()}});
 $('Close').onclick=()=>dlg.close();$('Prev').onclick=()=>show(i-1);$('Next').onclick=()=>show(i+1);
 dlg.onkeydown=e=>{if(e.key==='ArrowLeft')show(i-1);if(e.key==='ArrowRight')show(i+1)};
 dlg.onclick=e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}};
})();
