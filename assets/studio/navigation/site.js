'use strict';
(() => {
  const by=id=>document.getElementById(id);
  const header=by('siteHeader'), services=header.querySelector('.has-dd'), hamburger=by('hamburger');
  const mobile=matchMedia('(max-width:900px)');
  const drawer=by('mobileMenu');
  const groups=[services,...header.querySelectorAll('.wn-group')];
  const trigger=group=>group.querySelector('button[aria-expanded]');
  const isOpen=button=>button.getAttribute('aria-expanded')==='true';
  function open(button,show){
    if(isOpen(button)!==show) button.setAttribute('aria-expanded',String(show));
  }
  document.documentElement.classList.add('ready','wn-ready');
  by('year').textContent=new Date().getFullYear();

  // Scrolling is native. Only change the bar when it crosses the boundary.
  let scrolled;
  function updateBar(){
    const next=window.scrollY>20;
    if(next!==scrolled){
      scrolled=next;
      header.classList.toggle('scrolled',next);
    }
  }
  updateBar();
  addEventListener('scroll',updateBar,{passive:true});

  // Warm the shared icon sheet after the initial render, away from the first hover.
  let sheet;
  function warmIcons(){
    if(sheet||navigator.connection?.saveData)return;
    sheet=new Image();
    sheet.decoding='async';
    sheet.fetchPriority='low';
    sheet.src='/assets/studio/navigation/services.webp';
    sheet.decode?.().catch(()=>{});
  }
  function idleIcons(){
    if('requestIdleCallback' in window)requestIdleCallback(warmIcons,{timeout:1800});
    else setTimeout(warmIcons,400);
  }
  if(document.readyState==='complete')idleIcons();
  else addEventListener('load',idleIcons,{once:true});
  header.addEventListener('pointerenter',warmIcons,{once:true});
  header.addEventListener('focusin',warmIcons,{once:true});

  // Share one close timer so switching columns cannot leave two menus active.
  const hover=matchMedia('(hover:hover)');
  let leaveTimer,active=null;
  function showOnly(group){
    clearTimeout(leaveTimer);
    if(group===active)return;
    if(active)open(trigger(active),false);
    active=group;
    if(active)open(trigger(active),true);
  }
  function menu(show){
    showOnly(null);
    if(isOpen(hamburger)===show)return;
    open(hamburger,show);
    hamburger.classList.toggle('open',show);
    drawer.classList.toggle('open',show);
    drawer.setAttribute('aria-hidden',String(!show));
    if(show)drawer.scrollTop=0;
  }
  hamburger.addEventListener('click',()=>menu(!isOpen(hamburger)));
  for(const group of groups){
    const button=trigger(group);
    button.addEventListener('click',event=>{
      const pointer=event.detail>0&&hover.matches&&event.pointerType!=='touch';
      showOnly(pointer||active!==group?group:null);
    });
    group.addEventListener('pointerenter',event=>{
      if(event.pointerType==='mouse'&&!mobile.matches)showOnly(group);
    });
    group.addEventListener('pointerleave',event=>{
      if(event.pointerType!=='mouse'||active!==group)return;
      clearTimeout(leaveTimer);
      leaveTimer=setTimeout(()=>{
        if(active===group&&!group.matches(':hover')&&!group.querySelector('a:focus-visible'))showOnly(null);
      },95);
    });
    group.addEventListener('focusout',event=>{
      if(group===active&&event.relatedTarget&&!group.contains(event.relatedTarget))showOnly(null);
    });
  }
  header.addEventListener('keydown',e=>{
    if(!['ArrowUp','ArrowDown'].includes(e.key))return;
    const parent=e.target.closest('.has-dd,.wn-group');
    if(!parent)return;
    const links=[...parent.querySelectorAll('a')];
    e.preventDefault();
    showOnly(parent);
    const i=links.indexOf(e.target);
    links[e.key==='ArrowDown'?(i+1)%links.length:i<=0?links.length-1:i-1].focus();
  });
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||e.defaultPrevented)return;
    if(active){
      const button=trigger(active);
      showOnly(null);
      button.focus({preventScroll:true});
    }else if(isOpen(hamburger)){
      menu(false);
      hamburger.focus({preventScroll:true});
    }
  });
  document.addEventListener('click',e=>{
    if(!active&&!isOpen(hamburger))return;
    if(!header.contains(e.target)||e.target.closest('a'))menu(false);
    else if(active&&!active.contains(e.target))showOnly(null);
  });
  document.addEventListener('focusin',e=>{
    if(!header.contains(e.target))menu(false);
    else if(active&&!active.contains(e.target))showOnly(null);
  });
  mobile.addEventListener('change',()=>menu(false));
  drawer.querySelectorAll('details').forEach(item=>item.addEventListener('toggle',()=>{
    if(!item.open)return;
    for(const x of item.parentElement.children)if(x!==item&&x.tagName==='DETAILS')x.open=false;
  }));

  // Keep the clock of each CSS loop intact while its section is off screen.
  // A small margin lets it resume before the visitor reaches the section.
  if('IntersectionObserver' in window){
    const nearby=new IntersectionObserver(entries=>{
      for(const entry of entries){
        entry.target.classList.toggle('wd-away',!entry.isIntersecting);
      }
    },{rootMargin:'96px 0px'});
    const zones='main > section,main > article,main > .tech';
    const artwork='#whyH .engine,#servicesH .art5,#partnersH .agencyScene,#development .studio,main .features .visual,#campaigns .adStage,#automationH .core6,#supportH .careMonitor';
    document.querySelectorAll(zones+','+artwork).forEach(block=>nearby.observe(block));
  }

  // The short privacy template only loads the shared script.
  {
    const pause=by('motion');
    if(pause && pause.hidden){
      const pref=matchMedia('(prefers-reduced-motion:reduce)');
      function setMotion(off){
        document.documentElement.classList.toggle('still',off);
        pause.hidden=false;
        pause.textContent=off?'Play animations':'Pause animations';
        document.dispatchEvent(new Event('wd:motion'));
      }
      setMotion(pref.matches);
      pause.addEventListener('click',()=>setMotion(!document.documentElement.classList.contains('still')));
      pref.addEventListener('change',e=>setMotion(e.matches));
    }
  }
  // Jump to the component under review after fonts and the consent row settle.
  if(location.hostname.endsWith('.webdoneco-site.pages.dev')){
    const target=location.hash;
    if(target==='#wdFooter'||target==='#wdCopyright'){
      let interacted=false;
      const cancel=()=>{interacted=true};
      const events=['wheel','touchstart','pointerdown','keydown'];
      events.forEach(name=>addEventListener(name,cancel,{passive:true}));
      const pin=()=>{
        if(!interacted && location.hash===target){
          const node=by(target.slice(1));
          if(node)window.scrollTo({top:scrollY+node.getBoundingClientRect().top-header.getBoundingClientRect().height-1,behavior:'instant'});
        }
      };
      addEventListener('load',()=>requestAnimationFrame(()=>{
        pin();
        events.forEach(name=>removeEventListener(name,cancel));
      }),{once:true});
    }
  }

  // The same icons identify services in search and in the menu.
  const catalogIcons=new Map();
  services.querySelectorAll('a[href] .wd-mini').forEach(icon=>{
    catalogIcons.set(icon.closest('a').getAttribute('href'),icon);
  });
  // Each result is still a normal link. Nothing typed into search is sent.


  // Footer columns are fully available when JavaScript is disabled.
  const compact=matchMedia('(max-width:720px)'),map=document.querySelector('.wf-map');
  const columns=Array.from(map.children,(item,i)=>{
    const title=item.querySelector('strong'),panel=title.nextElementSibling;
    panel.id='wnLinks'+i;
    const button=document.createElement('button');
    button.type='button';
    button.setAttribute('aria-controls',panel.id);
    const arrow=header.querySelector('.nav-chevron').cloneNode(true);
    arrow.setAttribute('class','wn-icon');
    button.append(title.textContent,arrow);
    button.addEventListener('click',()=>{
      const show=panel.hidden;
      panel.hidden=!show;open(button,show);
    });
    return {panel,title,button};
  });
  function footer(){
    map.classList.toggle('wf-collapsible',compact.matches);
    for(const {panel,button,title} of columns){
      if(compact.matches){open(button,false);title.replaceWith(button)}
      else button.replaceWith(title);
      panel.hidden=compact.matches;
    }
  }
  compact.addEventListener('change',footer);
  footer();

  // The same consent controls fit in the footer once their row is on screen.
  // Their handlers, wording and the visitor's preference stay with the original node.
  const dock=document.querySelector('#wdFooter .wf-dock'),notice=by('wd-metrics');
  if('IntersectionObserver' in window){
    if(dock && notice){
      dock.append(notice);
      const revealDetails=()=>requestAnimationFrame(()=>{
        if(notice.hidden||!dock.classList.contains('wf-in-view'))return;
        const bounds=notice.getBoundingClientRect();
        if(bounds.bottom>innerHeight-8||bounds.top<header.getBoundingClientRect().bottom){
          notice.scrollIntoView({block:'center',behavior:'instant'});
        }
      });
      by('wd-settings').addEventListener('click',revealDetails);
      notice.querySelector('.wd-info')?.addEventListener('click',revealDetails);
      new IntersectionObserver(([e])=>{
        dock.classList.toggle('wf-in-view',e.isIntersecting||e.boundingClientRect.top<0);
      },{rootMargin:'0px 0px -56px'}).observe(dock);
    }
    new IntersectionObserver(([e])=>{
      e.target.classList.toggle('wf-visible',e.isIntersecting);
    }).observe(document.querySelector('.wf-opening'));
  }
  const copy=by('wfCopy'),status=by('wdMailStatus');
  if(navigator.clipboard?.writeText){
    copy.hidden=false;
    let clear;
    copy.addEventListener('click',async()=>{
      const email=copy.previousElementSibling.textContent.trim();
      try {await navigator.clipboard.writeText(email);status.textContent='Email copied';}
      catch {status.textContent='Select the email address to copy it.';}
      clearTimeout(clear);clear=setTimeout(()=>status.textContent='',2500);
    });
  }

  // Index only the site's published navigation, tool names and blog titles.
  const dialog=by('wdFinder'),input=by('wnInput'),results=by('wnResults');
  if(typeof dialog.showModal!=='function')return;
  const normal=s=>s.toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,' ').trim();
  const pages=JSON.parse(by('wnIndex').textContent).map(([href,title,group,tags])=>({
    href,title,group,name:normal(title),words:normal([title,group,href,tags].join(' '))
  }));
  const featured=['/pricing','/free-seo-audit','/portfolio','/white-label-partnerships','/free-tools','/contact'];
  let returnTo;
  function fill(){
    const q=normal(input.value);
    const score=p=>p.name===q?0:p.name.startsWith(q)?1:p.name.includes(q)?2:3;
    const list=q?pages.filter(p=>q.split(' ').every(w=>p.words.includes(w))).sort((a,b)=>score(a)-score(b)):featured.map(h=>pages.find(p=>p.href===h));
    by('wnCount').textContent=q?(list.length?list.length+' match'+(list.length===1?'':'es'):'No match. Try another word or ask us.'):'Popular pages';
    const targets=list.length?list:pages.filter(p=>p.href==='/contact');
    results.dataset.matches=String(list.length);
    results.replaceChildren(...targets.map(p=>{
      const a=document.createElement('a'),hint=document.createElement('span');
      a.href=p.href;
      hint.textContent=p.group;
      if(catalogIcons.has(p.href)){
        const art=catalogIcons.get(p.href).cloneNode(true);
        a.append(art);
      }
      a.append(p.title,hint,header.querySelector('.nav-cta svg').cloneNode(true));
      return a;
    }));
    results.scrollTop=0;
  }
  function search(btn){
    showOnly(null);
    const wasMobile=isOpen(hamburger);
    if(wasMobile)hamburger.click();
    returnTo=wasMobile?hamburger:btn;
    input.value='';fill();
    dialog.showModal();input.focus({preventScroll:true});
  }
  for(const b of header.querySelectorAll('[data-find]')){
    b.hidden=false;b.addEventListener('click',()=>search(b));
  }
  // Direct links to the menu and finder in the review build only.
  if(location.hostname.endsWith('.webdoneco-site.pages.dev')){
    const preview=()=>{
      if(location.hash==='#servicesMegaMenu'){
        if(mobile.matches){
          if(!isOpen(hamburger))hamburger.click();
          drawer.querySelector('.wn-services').open=true;
        }else showOnly(services);
      }else if(location.hash==='#wdFinder'&&!dialog.open){
        search(mobile.matches?hamburger:header.querySelector('.wn-search'));
      }
    };
    addEventListener('DOMContentLoaded',preview,{once:true});
    addEventListener('hashchange',preview);
  }
  input.addEventListener('input',fill);
  by('wnClose').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>returnTo?.focus({preventScroll:true}));
  dialog.addEventListener('click',e=>{
    if(e.target.closest('a'))dialog.close();
    else if(e.target===dialog){
      const b=dialog.getBoundingClientRect();
      if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
    }
  });
  dialog.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dialog.close();return}
    if(e.key==='Enter'&&e.target===input){e.preventDefault();if(results.dataset.matches!=='0')results.firstElementChild?.click();return}
    if(!['ArrowDown','ArrowUp'].includes(e.key))return;
    e.preventDefault();
    const items=[input,...results.children];
    const offset=e.key==='ArrowDown'?1:items.length-1;
    const pos=Math.max(items.indexOf(e.target),0);
    items[(pos+offset)%items.length].focus();
  });
  document.addEventListener('keydown',e=>{
    if(e.key!=='/'||e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||e.isComposing||document.querySelector('dialog[open]'))return;
    if(e.target.closest('input,select,textarea,[contenteditable],button,[role=textbox]'))return;
    e.preventDefault();search(mobile.matches?hamburger:header.querySelector('.wn-search'));
  });
})();
