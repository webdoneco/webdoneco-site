(()=>{
 const $=s=>document.querySelector(s),selects=[...document.querySelectorAll('#estimate select')],cta=$('#costCTA');
 const money=n=>'$'+n.toLocaleString('en-US');
 function totals(active){
  const opts=selects.map(s=>s.selectedOptions[0]),[one,seo,care]=opts.map(o=>Number(o.dataset.price)),choices=opts.filter(o=>o.value);
  const project=opts[0],summary=$('#costBreakdown');
  $('#costKind').textContent=project.value?'· '+project.parentElement.label:'';
  summary.replaceChildren(...choices.map(o=>{
   const row=document.createElement('div'),label=document.createElement('span'),cost=document.createElement('b');
   label.textContent=o.dataset.plan.split(' · ').pop();cost.textContent=+o.dataset.price?money(+o.dataset.price)+(o.closest('select')===selects[0]?'':' / mo'):'Free';
   row.append(label,cost);return row;
  }));
  summary.hidden=!choices.length;
  $('#oneSum').textContent=money(one);
  $('#moSum').textContent=money(seo+care);
  $('#costExplain').textContent=choices.length?'Starting amounts in USD. We confirm scope and third-party costs in writing.':'Choose a project or a monthly plan, or ask for a custom quote.';
  cta.dataset.topic=choices[0]?.dataset.topic||'not-sure';
  cta.dataset.draft=choices.length?'Please confirm the scope and cost of the following selection.\n\n'+choices.map(o=>o.dataset.plan+' — '+money(+o.dataset.price)+(o.closest('select')===selects[0]?' one-off':' per month')).join('\n')+'\n\nIndicative total in USD — '+money(one)+' one-off and '+money(seo+care)+' per month.':'Please help me choose a project scope and estimate the costs.';
  cta.firstChild.nodeValue=choices.length===1&&project.value.startsWith('8-')?(one?'Request $99 audit ':'Request free audit '):choices.length?'Review my selection ':'Discuss my project ';
  if(active)document.dispatchEvent(new Event('wd:estimate'));
 }
 for(const s of selects)s.onchange=()=>{totals(true);if(s.value)$('[data-view="'+s.value.split('-')[0]+'"]').click()};
 for(const b of document.querySelectorAll('[data-choose]')){
  b.hidden=false;b.onclick=()=>{
   const s=selects[b.dataset.slot];s.value=b.dataset.choose;totals(true);
   $('#estimate').scrollIntoView({block:'center'});s.focus({preventScroll:true});
  };
 }
 $('#costReset').onclick=()=>{for(const s of selects)s.selectedIndex=0;totals(false);$('[data-view="0"]').click()};
 totals(false);
})();
