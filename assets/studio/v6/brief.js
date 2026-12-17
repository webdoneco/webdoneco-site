(() => {
  // The handoff URL carries predefined choices only. Never put free text in a URL.
  const quote = 'New project quote', growth = 'SEO or growth consultation';
  const plans = {
    site: ['Business website', quote, 'web-development', [
      'Map the pages a new visitor needs.',
      'Design the homepage and key service pages.',
      'Test enquiries on mobile and desktop.'
    ], 'Business website'],
    shop: ['Online store', quote, 'web-development', [
      'Organise products, variants and collections.',
      'Set up payments, shipping and tax rules.',
      'Test checkout and order emails on mobile.'
    ], 'E-commerce store'],
    seo: ['SEO & AI search', growth, 'seo-services', [
      'Check indexing and technical SEO issues.',
      'Match search terms to priority service pages.',
      'Plan clear answers for search and AI results.'
    ]],
    ads: ['Paid campaigns', growth, 'paid-ads', [
      'Choose an audience and a campaign goal.',
      'Match Google or Meta ads to a landing page.',
      'Track enquiries and cost per qualified lead.'
    ]],
    ai: ['AI automation', 'System, CRM, POS, or online tool', 'automation', [
      'Map the steps from enquiry to follow-up.',
      'Connect forms, calendars and the CRM.',
      'Test exceptions and handoffs to a person.'
    ]],
    saas: ['SaaS product', 'System, CRM, POS, or online tool', 'online-tools', [
      'Define the core task and account types.',
      'Plan onboarding, permissions and billing.',
      'Scope a first release and a pilot with users.'
    ]],
    bot: ['Telegram bot', 'System, CRM, POS, or online tool', 'automation', [
      'Map the bot commands and who can use them.',
      'Connect the bot to the CRM or team tools.',
      'Test alerts, errors and human handover.'
    ]],
    speed: ['Website speed', 'Improve or redesign existing website', 'speed', [
      'Measure loading times on key mobile pages.',
      'Identify heavy images, scripts and fonts.',
      'Retest Core Web Vitals and essential actions.'
    ]],
    care: ['Website care', 'Website support or maintenance', 'care', [
      'Review updates, backups and known issues.',
      'Agree on support priorities and frequency.',
      'Check critical pages after each change.'
    ]],
    agency: ['Agency support', 'General question or partnership', 'white-label', [
      'Agree on scope and client communication.',
      'Set milestones for private staging reviews.',
      'Prepare handover files under our brand.'
    ]]
  };
  const times = {soon:'ASAP', weeks:'2–4 weeks', months:'1–2 months', flex:'Flexible / need advice'};
  const el = id => document.getElementById(id);
  const modes={once:'One project',monthly:'Monthly support',partner:'White-label delivery'};
  const addons={track:'Tracking',copy:'Copywriting',auto:'CRM setup',hosting:'Site care'};
  const describe = (plan,time,mode,extras) => [
    plan[0], 'Please quote for the following work.',
    '', ...plan[3].map(line => '• ' + line),
    ...(extras.length?['', 'Also include — ' + extras.map(k=>addons[k]).join(', ')]:[]),
    '', 'Working arrangement — ' + modes[mode], 'Preferred timeline — ' + times[time]
  ].join('\n');

  if (el('quoteForm')) {
    const query = new URLSearchParams(location.search);
    const project = query.get('brief'), time = query.get('timing');
    if (!Object.hasOwn(plans,project) || !Object.hasOwn(times,time)) return;
    const plan = plans[project];
    if (['ctReason','ctServiceArea','ctProjectType','ctTimeline','ctMessage'].some(id => el(id)?.value)) return;
    el('ctReason').value = plan[1];
    el('ctServiceArea').value = plan[2];
    el('ctServiceArea').dispatchEvent(new Event('change', {bubbles:true}));
    if (project==='saas' && el('ctToolType') && !el('ctToolType').value) el('ctToolType').value='SaaS product';
    if (plan[4]) el('ctProjectType').value = plan[4];
    el('ctTimeline').value = times[time];
    const type=query.get('mode');
    const mode=Object.hasOwn(modes,type)?type:project==='agency'?'partner':'once';
    const extras=Object.keys(addons).filter(k=>(query.get('extra')||'').split(',').includes(k));
    el('ctMessage').value = describe(plan,time,mode,extras);
    el('ctMessage').classList.add('wd-filled');
    el('ctTopic').textContent = plan[0];
    el('ctBrief').hidden = false;
    el('ctIntro').hidden = true;
    el('quoteForm').addEventListener('reset', () => {
      el('ctBrief').hidden = true;
      el('ctIntro').hidden = false;
      el('ctMessage').classList.remove('wd-filled');
    });
    return;
  }
  const board = el('planner');
  if (!board) return;
  const copy = el('wd-copy'), manual = el('wd-manual'), draft = el('wd-draft');
  const lines = draft.querySelectorAll('li');
  let text, reset, animation;
  function show(animate) {
    const project = board.querySelector('[name="wd-goal"]:checked').value;
    const time = board.querySelector('[name="wd-time"]:checked').value;
    const plan = plans[project];
    draft.querySelector('h3').textContent = plan[0];
    el('wd-when').textContent = 'Preferred timeline · ' + (time === 'flex' ? 'Flexible' : times[time]);
    lines.forEach((line,i) => { line.textContent = plan[3][i]; });
    const mode=board.querySelector('[name="mode"]:checked').value;
    const extras=Array.from(board.querySelectorAll('[name="extra"]:checked'),item=>item.value);
    el('wdScope').textContent=modes[mode];
    el('wdExtra').replaceChildren(...extras.map(key=>{
      const tag=document.createElement('span');tag.textContent=addons[key];return tag;
    }));
    const options='&mode='+mode+(extras.length?'&extra='+extras.join(','):'');
    el('wd-review').href = '/contact?brief=' + project + '&timing=' + time + options + '#quote';
    text = describe(plan,time,mode,extras);
    manual.hidden = true;
    copy.querySelector('span').textContent = 'Copy brief';
    if (animate && draft.animate && document.documentElement.classList.contains('motion-ok')) {
      animation?.cancel();
      animation = draft.animate([{opacity:.55,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:275,easing:'ease-out'});
      board.querySelector('.wd-stack g').animate([{transform:'none'},{transform:'translateY(-9px)'},{transform:'none'}],{duration:430});
    }
  }
  function pick(name,value){
    const input=board.querySelector('[name="'+name+'"][value="'+value+'"]');
    if(input)input.checked=true;
  }
  el('clearBrief').onclick=()=>{
    board.querySelectorAll('input').forEach(item=>item.checked=item.defaultChecked);
    show(true);
  };
  document.querySelectorAll('a[data-go]').forEach(link=>link.addEventListener('click',e=>{
    if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
    const k=link.dataset.go;
    if(!Object.hasOwn(plans,k))return;
    pick('wd-goal',k);
    pick('mode',link.dataset.mode||(k==='agency'?'partner':'once'));
    show(true);
    document.dispatchEvent(new Event('wd:plan'));
  }));
  board.addEventListener('change', e => {
    if(e.target.name==='wd-goal'&&e.target.value==='agency')pick('mode','partner');
    show(true);
    document.dispatchEvent(new Event('wd:plan'));
  });
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(text);
      copy.querySelector('span').textContent = 'Copied!';
      clearTimeout(reset);
      reset = setTimeout(() => { copy.querySelector('span').textContent = 'Copy brief'; },2200);
    } catch {
      manual.value = text;
      manual.hidden = false;
      manual.focus();
      manual.select();
    }
  });
  show(false);
  addEventListener('pageshow', () => show(false));
})();
