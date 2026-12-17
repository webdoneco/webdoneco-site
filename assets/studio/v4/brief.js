(() => {
  // The handoff URL carries two predefined choices only. Never put free text in a URL.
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
  const describe = (plan,time) => [
    plan[0], 'Please quote for the following work.',
    '', ...plan[3].map(line => '• ' + line), '', 'Preferred timeline — ' + times[time]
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
    if (plan[4]) el('ctProjectType').value = plan[4];
    el('ctTimeline').value = times[time];
    el('ctMessage').value = describe(plan,time);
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
    el('wd-review').href = '/contact?brief=' + project + '&timing=' + time + '#quote';
    text = describe(plan,time);
    manual.hidden = true;
    copy.querySelector('span').textContent = 'Copy brief';
    if (animate && draft.animate && document.documentElement.classList.contains('motion-ok')) {
      animation?.cancel();
      animation = draft.animate([{opacity:.55,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:275,easing:'ease-out'});
      board.querySelector('.wd-stack g').animate([{transform:'none'},{transform:'translateY(-9px)'},{transform:'none'}],{duration:430});
    }
  }
  board.addEventListener('change', () => {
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
