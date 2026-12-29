'use strict';
(()=>{
 const by=id=>document.getElementById(id),field=id=>by('ft-'+id),get=id=>field(id).value.trim();
 const panels=[...document.querySelectorAll('.ftPanel')],links=[...document.querySelectorAll('.ftDoor,.ftWork nav a')];
 const must=(ok,msg)=>{if(!ok)throw new Error(msg)};
 const make=(tag,text,cl='')=>{const n=document.createElement(tag);n.textContent=text;n.className=cl;return n};
 function address(str){
  let url;try{url=new URL(str)}catch{}
  must(url&&/^https?:$/.test(url.protocol)&&!url.username&&!url.password&&url.hostname.includes('.')&&!/[\s\\]/.test(str),'Enter a full public URL starting with https:// or http://.');
  return url;
 }
 function row(el,title,val){
  const line=make('div','','ftPair');line.append(make('b',title),make('span',val));el.append(line);
 }
 function format(raw,n){
  try{JSON.parse(raw)}catch(e){throw new Error('Invalid JSON. '+e.message.slice(0,150))}
  const padding=' '.repeat(n);
  let out='',depth=0,quote=false,escaped=false,prev='';
  const line=()=>n?'\n'+padding.repeat(depth):'';
  for(const ch of raw){
   if(quote){
    out+=ch;if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch==='"')quote=false;
   }else if(/\s/.test(ch))continue;
   else if(ch==='"'){quote=true;out+=ch}
   else if(ch==='{'||ch==='['){must(depth++<80,'Choose a document with fewer levels.');out+=ch+line()}
   else if(ch==='}'||ch===']'){
    if(n&&'{['.includes(prev))out=out.slice(0,-line().length);
    depth--;out+=('{['.includes(prev)?'':line())+ch;
   }else if(ch===',')out+=ch+line();
   else if(ch===':')out+=n?': ':':';
   else out+=ch;
   prev=ch;
   must(out.length<=700000,'Choose a smaller document or compact output.');
  }
  return out;
 }
 function luminance(id){
  const v=get(id);
  must(/^#[a-f\d]{6}$/i.test(v),'Use a six-digit hex colour such as #FF6B35.');
  const rgb=v.slice(1).match(/../g).map(p=>parseInt(p,16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);
  return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
 }
 const check={
  'seo-check'(node){
   const src=get('html');must(src&&src.length<=500000,'Paste public HTML up to 500,000 characters.');
   // No browsing context. Keep visitor HTML detached. Use plain text in results.
   const doc=document.implementation.createHTMLDocument('');
   doc.documentElement.innerHTML=src;
   const all=s=>Array.from(doc.querySelectorAll(s)),titles=all('title'),desc=all('meta[name="description" i]'),heads=all('h1'),canonical=all('link[rel~="canonical" i]'),images=all('img');
   const one=(items,k)=>items.length===1?(items[0][k].trim().slice(0,200)||'Empty'):(items.length?items.length+' found · check duplicates':'Missing');
   row(node,'Title',one(titles,'textContent'));row(node,'Description',one(desc,'content'));
   row(node,'H1 headings',String(heads.length)+(heads.length?' · '+heads[0].textContent.trim().slice(0,120):' · check your main heading'));
   row(node,'Canonical link',canonical.length===1?(canonical[0].getAttribute('href')||'Empty'):canonical.length?canonical.length+' found':'Missing');
   row(node,'Images without an alt attribute',images.filter(i=>!i.hasAttribute('alt')).length+' of '+images.length);
   node.append(make('p','Empty alt text can be appropriate for decorative images. Check each image in context.'));
  },
  snippet(node){
   const u=address(get('domain')),t=get('title'),d=get('desc');must(t&&d,'Enter a title and description.');
   const block=make('div','','ftSnippet '+get('size'));
   block.append(make('span',u.host+u.pathname),make('b',t),make('p',d));node.append(block);
   row(node,'Title length',[...t].length+' characters');row(node,'Description length',[...d].length+' characters');
   return [u.href,t,d].join('\n');
  },
  async speed(node){
   const f=field('file').files[0];must(f,'Choose a Lighthouse report saved as JSON.');must(f.size<=15000000,'Use a report up to 15 MB.');
   let json;try{json=JSON.parse(await f.text())}catch{}
   const r=json?.lighthouseResult||json,v=r?.categories?.performance?.score,items=r?.audits;
   must(Number.isFinite(v)&&v>=0&&v<=1&&items&&typeof items==='object','Choose a Lighthouse JSON file with a completed Performance audit.');
   node.append(make('strong',Math.round(v*100)+' / 100','ftValue'),make('p','Lighthouse performance · '+(r.configSettings?.formFactor||'Lab test')));
   for(const [k,t] of Object.entries({'first-contentful-paint':'First content','largest-contentful-paint':'Largest content','total-blocking-time':'Blocking time','cumulative-layout-shift':'Layout shift'})){
    const a=items[k];if(Number.isFinite(a?.numericValue))row(node,t,k==='cumulative-layout-shift'?a.numericValue.toFixed(3):Math.round(a.numericValue)+' ms');
   }
   const potential=Object.values(items).filter(a=>Number.isFinite(a?.details?.overallSavingsMs)&&a.details.overallSavingsMs>0).sort((a,b)=>b.details.overallSavingsMs-a.details.overallSavingsMs);
   node.append(make('p',potential.length?'Potential savings in this test':'No timed savings were provided in this report.'));
   for(const item of potential.slice(0,3))row(node,String(item.title).slice(0,100),Math.round(item.details.overallSavingsMs)+' ms');
  },
  campaign(node){
   const dest=address(get('page'));
   for(const [k,id] of [['source','src'],['medium','medium'],['campaign','campaign'],['content','term']]){
    const value=get(id);must(value||k==='content','Enter source, medium and campaign name.');
    if(value)dest.searchParams.set('utm_'+k,value);
   }
   node.append(make('pre',dest.href));return dest.href;
  },
  schema(node){
   const name=get('org');must(name,'Enter an organisation name.');
   const obj={'@context':'https://schema.org','@type':'Organization',name,url:address(get('url')).href};
   if(get('logo'))obj.logo=address(get('logo')).href;
   const text=JSON.stringify(obj,null,2).replaceAll('<','\\u003c');
   node.append(make('pre',text));return text;
  },
  contrast(node){
   const a=luminance('fg'),b=luminance('bg'),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
   const sample=make('div','Aa · WebDone Co.','ftColourSample');
   sample.style.color=get('fg');sample.style.backgroundColor=get('bg');
   node.append(sample,make('strong',(Math.floor(ratio*100)/100).toFixed(2)+' : 1','ftValue'));
   row(node,'AA normal text · 4.5',ratio>=4.5?'Pass':'Below threshold');row(node,'AA large text · 3.0',ratio>=3?'Pass':'Below threshold');
  },
  json(node){
   const str=format(get('doc'),Number(get('indent')));node.append(make('pre',str));return str;
  }
 };
 for(const panel of panels){
  const id=panel.id,output=panel.querySelector('[data-output]'),copy=panel.querySelector('[data-copy]'),note=panel.querySelector('.ftNote');
  let text='',tick=0;
  function clear(){
   tick++;copy.hidden=true;note.textContent='';text='';
   output.textContent=id==='speed'?'Your file stays in this browser.':'Use the button to see your result.';
  }
  async function run(){
   clear();const n=tick,target=document.createElement('div');
   try{
    const produced=await check[id](target);if(n!==tick)return;
    output.replaceChildren(target);text=produced||target.innerText;copy.hidden=!text;note.textContent='Result updated.';
   }catch(e){if(n===tick){output.textContent='';note.textContent=e.message}}
  }
  panel.querySelector('[data-run]').onclick=async()=>{
   await run();
   const box=output.closest('.ftBox');
   if(box.getBoundingClientRect().top>window.innerHeight*.55){
    box.tabIndex=-1;box.focus({preventScroll:true});box.scrollIntoView({block:'start'});
   }
  };
  panel.querySelector('[data-reset]').onclick=()=>{
   for(const f of panel.querySelectorAll('input,textarea,select')){
    if(f.tagName==='SELECT')f.selectedIndex=0;
    else f.value=id==='contrast'?f.defaultValue:'';
   }
   clear();if(id==='contrast')run();
  };
  copy.onclick=async()=>{
   try{await navigator.clipboard.writeText(text);note.textContent='Copied.'}
   catch{const r=document.createRange();r.selectNodeContents(output);window.getSelection().removeAllRanges();window.getSelection().addRange(r);note.textContent='Result selected. Use your device’s Copy command.'}
  };
  panel.oninput=e=>{
   clear();
   if(id==='contrast'){
    for(const side of ['fg','bg']){
     const input=field(side),pick=field(side+'Pick');
     if(e.target===pick)input.value=pick.value;else if(/^#[a-f0-9]{6}$/i.test(input.value))pick.value=input.value;
    }
    run();
   }else if(id==='snippet')run();
  };
  if(id==='contrast')by('ftSwap').onclick=()=>{const x=field('fg').value;field('fg').value=field('bg').value;field('bg').value=x;panel.oninput({target:null})};
  if(id==='speed'){clear();field('file').onchange=run}else run();
 }
 function select(scroll){
  const found=panels.find(p=>location.hash==='#'+p.id);
  if(!found&&scroll)return;
  const active=found||panels[0];panels.forEach(p=>p.hidden=p!==active);
  for(const a of links){if(a.hash==='#'+active.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}
  if(found)active.scrollIntoView({block:'start'});
 }
 links.forEach(a=>a.onclick=e=>{
  if(e.shiftKey||e.ctrlKey||e.altKey||e.metaKey)return;
  e.preventDefault();if(location.hash!==a.hash)history.pushState(null,'',a.hash);
  select(true);document.dispatchEvent(new Event('wd:estimate'));
 });
 addEventListener('hashchange',()=>select(true));addEventListener('popstate',()=>select(true));select(false);
})();
