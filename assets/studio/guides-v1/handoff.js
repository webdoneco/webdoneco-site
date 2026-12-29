(()=>{
 const from=new URLSearchParams(location.search).get('from');
 if(!['pricing','agents','industries','cases'].includes(from))return;
 const topic=document.getElementById('ctServiceArea'),field=document.getElementById('ctMessage');
 if(!field||!topic||field.value.trim()||topic.value)return;
 try{
  const key='wdc-plan-'+from,data=JSON.parse(sessionStorage.getItem(key));
  if(!data)return;
  sessionStorage.removeItem(key);
  if(!Number.isFinite(data.when)||Math.abs(Date.now()-data.when)>1200000||typeof data.draft!=='string'||!data.draft||data.draft.length>1800)return;
  if(Array.from(topic.options).some(o=>o.value===data.topic)){
   topic.value=data.topic;
   topic.dispatchEvent(new Event('change',{bubbles:true}));
  }
  field.value=data.draft;
  field.dispatchEvent(new Event('input',{bubbles:true}));
 }catch{}
})();
