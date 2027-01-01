'use strict';

// One catalogue for the desktop and mobile menus, page finder and footer.
// Values are the display name, navigation hint, extra search terms and short label.
const pages = {
  '': ['Home', '', 'homepage webdone co'],
  'services': ['All services', '', 'what we do'],
  'web-development': ['Web Development', 'Compare platforms and website types', 'design redesign sites website'],
  'wordpress-development': ['WordPress & WooCommerce', 'Business sites and online shops', 'wordpress wp elementor store ecommerce', 'WordPress & WooCommerce'],
  'shopify-development': ['Shopify Stores', 'Store design and migrations', 'ecommerce checkout', 'Shopify'],
  'wix-development': ['Wix & Wix Studio', 'New sites and redesigns'],
  'custom-development': ['Custom Development', 'Web apps and client portals', 'web application coding integrations'],
  'speed-optimization': ['Speed Optimization', 'Faster pages and Core Web Vitals', 'optimisation load time performance pagespeed'],
  'saas-development': ['SaaS Development', 'Subscriptions and dashboards', 'software product mvp'],
  'seo-services': ['SEO Services', 'Technical, on-page and content SEO', 'google search engine optimisation optimization'],
  'local-seo': ['Local SEO', 'Maps and local visibility', 'google business profile'],
  'aeo-services': ['AEO Services', 'Answer engine optimization', 'ai search featured snippets'],
  'geo-services': ['GEO Services', 'Generative engine optimization', 'chatgpt ai search citations'],
  'google-meta-ads': ['Google & Meta Ads', 'Paid search and social campaigns', 'ppc facebook ads instagram ads advertising'],
  'free-seo-audit': ['Free SEO Audit', 'Request a two-page review', 'website review deep audit 99'],
  'ai-workflow-automation': ['AI & Workflow Automation', 'Connect tools and automate tasks', 'n8n zapier workflows integration', 'Workflow Automation'],
  'ai-agents': ['AI Voice & WhatsApp Agents', 'Handle calls and messages', 'phone chatbot ai agents customer service', 'Voice & WhatsApp Agents'],
  'crm-solutions': ['CRM Integrations', 'Manage leads and follow-ups', 'sales customer relationship'],
  'online-tools': ['Custom Business Tools', 'Calculators and internal apps', 'online calculator bespoke'],
  'pos-software': ['POS Software', 'Checkout, stock and reports', 'point of sale retail inventory'],
  'telegram-bots': ['Telegram Bots', 'Alerts and team workflows', 'chatbot notifications'],
  'website-maintenance': ['Website Maintenance', 'Updates, backups and monitoring', 'support care'],
  'website-fixes': ['Website Fixes', 'Repair errors and broken forms', 'bug troubleshooting website hacked recovery'],
  'white-label-partnerships': ['White-Label Partnerships', 'Development and SEO for agencies', 'agency partner outsourcing white label whitelabel', 'Agency Partnerships'],
  'portfolio': ['Portfolio', 'Browse our website designs', 'our work projects'],
  'case-studies': ['Case Studies', 'See the thinking behind each build', 'portfolio examples'],
  'industries': ['Industries We Serve', 'Explore ideas for your sector', 'niche sectors we work with', 'Industries'],
  'pricing': ['Pricing & Packages', 'Estimate one-off and monthly costs', 'cost calculator budget rates prices'],
  'free-tools': ['Free Tools', 'SEO and developer utilities', 'seo tools code generators development'],
  'blog': ['Blog', 'Practical guides for your website', 'articles insights news'],
  'faq': ['FAQs', 'Answers about working with us', 'frequently asked questions'],
  'about': ['About Us', '', 'company team'],
  'contact': ['Contact Us', '', 'email whatsapp get a free quote enquiry start a project'],
  'terms': ['Terms & Conditions', '', 'rules agreements'],
  'privacy-policy': ['Privacy Policy', '', 'cookies consent personal data'],
};
const services = [
  ['Web development', ['wordpress-development','shopify-development','wix-development','custom-development','speed-optimization','saas-development']],
  ['SEO & advertising', ['seo-services','local-seo','aeo-services','geo-services','google-meta-ads','free-seo-audit']],
  ['AI & automation', ['ai-workflow-automation','ai-agents','crm-solutions','online-tools','pos-software','telegram-bots']],
  ['Care & partnerships', ['website-maintenance','website-fixes','white-label-partnerships']]
];
const work = ['portfolio','case-studies','industries'];
const resources = ['free-tools','free-seo-audit','blog','faq'];
const directory = [
  ['Websites & stores', ['web-development',...services[0][1]]],
  ['Search & ads', services[1][1]],
  ['AI & automation',services[2][1]],
  ['Care & support', [...services[3][1],'contact','faq']],
  ['Company', ['about',...work,'blog']],
  ['Resources', ['services','pricing','free-tools','/#planner','/web-development#studio']]
];
const tools = [
  ['seo-check','On-page SEO checker'],['snippet','Search preview'],['speed','Lighthouse speed report reader'],
  ['campaign','UTM link builder'],['schema','Organisation schema generator'],['contrast','Colour contrast checker'],['json','JSON formatter']
];

const drawings = {
  "HOME": '<path d="M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
  "GRID": '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  "LIST": '<path d="M9 6h12M9 12h12M9 18h12M3 6h.6M3 12h.6M3 18h.6"/>',
  "COPY": '<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v10a1 1 0 0 0 1 1h1"/>',
  "TEAM": '<circle cx="9" cy="8" r="4"/><path d="M2 20c0-7 14-7 14 0m0-16a4 4 0 0 1 0 8m2 3q4 1 4 5"/>',
  "web-development": '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M2 9h20M6 6.5h.1m3 0h.1M9 9v11"/>',
  "wordpress-development": "<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 9h18\"/>",
  "shopify-development": "<path d=\"M4 8h16l-1 13H5L4 8zM9 9V6a3 3 0 0 1 6 0v3\"/>",
  "wix-development": "<path d=\"M12 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-7M9 15l1-4 9-9 3 3-9 9-4 1Z\"/>",
  "custom-development": "<path d=\"m8 8-4 4 4 4m8-8 4 4-4 4\"/>",
  "speed-optimization": "<path d=\"m12 14 4-4\"/><path d=\"M3.34 19a10 10 0 1 1 17.32 0\"/>",
  "saas-development": "<path d=\"m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5\"/>",
  "seo-services": "<circle cx=\"10\" cy=\"10\" r=\"6\"/><path d=\"m15 15 6 6\"/>",
  "free-seo-audit": "<rect x=\"5\" y=\"4\" width=\"14\" height=\"17\" rx=\"2\"/><path d=\"M9 3h6v3H9zM8.5 14l2.2 2.2L15.5 11\"/>",
  "local-seo": "<path d=\"M12 22s7-7 7-13a7 7 0 0 0-14 0c0 6 7 13 7 13z\"/><circle cx=\"12\" cy=\"9\" r=\"2\"/>",
  "google-meta-ads": "<path d=\"M3 17 9 11l4 4 8-9M16 6h5v5\"/>",
  "aeo-services": "<path d=\"M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719\"/><path d=\"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3\"/><path d=\"M12 17h.01\"/>",
  "geo-services": "<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\"/><path d=\"M20 2v4\"/><path d=\"M22 4h-4\"/><circle cx=\"4\" cy=\"20\" r=\"2\"/>",
  "ai-workflow-automation": "<rect x=\"2\" y=\"9\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"16\" y=\"2\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"16\" y=\"16\" width=\"6\" height=\"6\" rx=\"1\"/><path d=\"M8 12h4a7 7 0 0 0 7-4M12 12a7 7 0 0 1 7 4\"/>",
  "ai-agents": "<path d=\"M4 10v4m4-8v12m4-16v20m4-17v14m4-10v6\"/>",
  "crm-solutions": "<circle cx=\"9\" cy=\"8\" r=\"3\"/><path d=\"M2 20v-2a7 7 0 0 1 14 0v2M17 8h5M19.5 5.5v5\"/>",
  "online-tools": "<path d=\"M4 5h16v14H4zM8 9h8M8 13h5\"/>",
  "pos-software": "<path d=\"M4 12h16l2 5v4H2v-4zM2 17h20M6 12l1-5h9l2 5M14 7V3h6v4h-6M10 10h3\"/>",
  "telegram-bots": "<path d=\"M22 2 2 10l8 3 3 8 9-19ZM10 13 22 2\"/>",
  "website-maintenance": "<path d=\"M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z\"/><path d=\"m9 12 2 2 4-4\"/>",
  "website-fixes": "<path d=\"m13 2-9 12h8l-1 8 9-12h-8l1-8\"/>",
  "white-label-partnerships": "<path d=\"m10 13 4-4m-2-2 2.6-2.6a4.3 4.3 0 0 1 6 6L18 13m-6 4-2.6 2.6a4.3 4.3 0 1 1-6-6L6 11\"/>",
  "pricing": "<path d=\"M3 3h10l9 9-10 10-9-9z M8 7a1 1 0 1 1 0 2 1 1 0 1 1 0-2\"/>",
  "free-tools": "<path d=\"M7 7h10M4 4h16v16H4zM7 11h3m4 0h3M7 16h3m4 0h3\"/>",
  "portfolio": "<rect x=\"3\" y=\"4\" width=\"18\" height=\"16\" rx=\"3\"/><path d=\"m3 16 5-5 4 4 3-3 6 6\"/><circle cx=\"15.5\" cy=\"9\" r=\"1.3\"/>",
  "case-studies": "<path d=\"M5 3h9l5 5v13H5zM13 3v6h6M9 13h6m-6 4h4\"/>",
  "industries": "<path d=\"M3 21V4h11v17m0-13h7v13H3ZM7 8h3m-3 4h3m-3 4h3m7-4h1m-1 4h1\"/>",
  "blog": "<path d=\"M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15\"/>",
  "faq": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9 9a3 3 0 1 1 4 3 2 2 0 0 0-1 2m0 3h.01\"/>",
  "UP": "<path d=\"M6 18 18 6M6 6h12v12\"/>",
  "TOP": "<path d=\"M12 20V4M5 11l7-7 7 7\"/>",
  "CLOSE": "<path d=\"M6 6l12 12M6 18 18 6\"/>",
  "CHEVRON": "<path d=\"m6 9 6 6 6-6\"/>",
  "ARROW": "<path d=\"M4 12h16M13 5l7 7-7 7\"/>",
  "MAIL": "<path d=\"M2.5 5h19v14h-19zM3 6l9 7 9-7\"/>",
  "CHAT": "<path d=\"M21.5 11.7A9.5 9.5 0 0 1 7.4 20l-5 1.3 1.3-4.9A9.5 9.5 0 1 1 21.5 11.7ZM8 7l2 3-1.2 1.1c.6 1.5 2.6 3.4 4.1 4l1.2-1.2 3 1.7c-1 3-4.2 1.2-6.6-.6C8 13 5.6 9.6 8 7Z\"/>",
  "X": "<path d=\"M3 3h5l13 18h-5zM4 21l6.7-7.7M13.4 10.7 20 3\"/>",
  "THREADS": "<path d=\"M20 9c-.7-5-4.6-7-8-7C5 2 3.8 8 3.8 12S5.2 22 12 22c8 0 10-7 4.8-10-2.9-1.7-9.4-1.5-8.3 2.5.7 2.5 6.6 2.8 6.6-3.6 0-4.7-4.9-5-6.5-2.6\"/>",
  "LINKEDIN": "<path fill=\"currentColor\" stroke=\"none\" d=\"M3 9h4v12H3zM5 3a2.15 2.15 0 1 0 0 4.3A2.15 2.15 0 0 0 5 3ZM9 9h3.6v1.7c.6-1.2 2-2 3.8-2C20 8.7 21 11 21 14v7h-3.8v-6.3c0-1.5-.2-2.7-1.9-2.7-1.9 0-2.5 1.3-2.5 3V21H9Z\"/>",
  "FACEBOOK": "<path stroke=\"none\" fill=\"currentColor\" d=\"M14 22v-9h3.1l.5-3.6H14V7c0-1 .2-1.8 1.9-1.8h2V2.1c-.3 0-1.4-.1-2.8-.1-3 0-5 1.8-5 5.1v2.3H7V13h3.1v9Z\"/>",
  "INSTAGRAM": "<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"4.3\"/><circle cx=\"17.7\" cy=\"6.8\" r=\".6\" fill=\"currentColor\"/>"
};

const svg = (key,cls='wn-icon') => `<svg viewBox="0 0 24 24" class="${cls}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${drawings[key]}</svg>`;
const extra = {
  '/#planner': 'Project Planner',
  '/web-development#studio': 'Design Studio'
};
const spot = Object.fromEntries(services.flatMap(([name,ids])=>ids.map(k=>[k,name])));
const directoryRows = Object.fromEntries(directory.flatMap(([name,ids])=>ids.map(k=>[k,name])));

module.exports = function navigation({fileName, blogPosts, partial, sectionLinks, escapeHtml: esc}) {
  const current=fileName.replace(/\.html$/,'').replace(/^index$/,'');
  const here = id => id === current ? ' aria-current="page"' : '';
  const chevron = svg('CHEVRON','nav-chevron');
  const navItem = (id,title,cls='nav-link') => `<a href="/${id}" class="${cls}"${here(id)}>${esc(title)}</a>`;
  const mobIcons={'':'HOME',pricing:'pricing',about:'TEAM',contact:'MAIL',Services:'GRID',Work:'portfolio',Resources:'blog',
    'Web development':'web-development','SEO & advertising':'seo-services','AI & automation':'ai-workflow-automation','Care & partnerships':'website-maintenance'};
  const basic = (id,mobile=false) => {
    const title=({about:'About', contact:'Contact', pricing:'Pricing'})[id]||pages[id][0];
    return mobile ? '<a href="/'+id+'" class="mob-link"'+here(id)+'>'+svg(mobIcons[id])+esc(title)+'</a>'  : `<li class="nav-item">${navItem(id,title)}</li>`;
  };
  const link = (id,short=false) => {
    if(extra[id])return `<a href="${id}">${extra[id]}</a>`;
    return `<a href="/${id}"${here(id)}>${esc(short&&pages[id][3]||pages[id][0])}</a>`;
  };
  // Each slot addresses one illustration in the shared 6 × 4 WebP.
  const positions = ["wordpress-development","shopify-development","wix-development","custom-development","speed-optimization","saas-development","seo-services","local-seo","aeo-services","geo-services","google-meta-ads","free-seo-audit","ai-workflow-automation","ai-agents","crm-solutions","online-tools","pos-software","telegram-bots","website-maintenance","website-fixes","white-label-partnerships","web-development","services","planner"];
  const art = id => {
    const i=positions.indexOf(id);
    return i<0 ? svg(id) : `<i class="wd-mini" aria-hidden="true" style="--mx:${(i%6)*20}%;--my:${Math.floor(i/6)*100/3}%"></i>`;
  };
  const iconLink = id => {
    const [name,detail]=pages[id];
    const title=id==='ai-agents'?'Voice & WhatsApp Agents':name;
    const hint=({
      'ai-agents':'AI for calls and messages',
      'wordpress-development':'Business sites and stores',
      'seo-services':'Technical and on-page SEO',
      'speed-optimization':'Page speed and Core Web Vitals',
      'geo-services':'Visibility in AI search',
      'aeo-services':'Get found in direct answers'
    })[id]||detail;
    return `<a href="/${id}" class="dd-item"${here(id)}><span class="dd-item-ico">${art(id)}</span><span><strong>${esc(title)}</strong><small>${esc(hint)}</small></span></a>`;
  };

  const group = (title,inside,active=false,mega=false) => {
    const id= mega ? 'servicesMegaMenu' : 'wn'+title;
    return `<li class="nav-item ${mega?'has-dd':'wn-group'}${active?' wn-current':''}">
      <button class="nav-link" type="button" aria-controls="${id}" aria-expanded="false">${title} ${chevron}</button>
      <div id="${id}" class="${mega?'dd-menu':'wn-drop'}">${inside}</div></li>`;
  };
  const agency=`<a href="/white-label-partnerships" class="wn-agency"${here('white-label-partnerships')}>
    <span>For agencies ${svg('UP')}</span>
    <strong>White-label partnerships</strong>
    <small>Our team, your brand.</small>
    <i aria-hidden="true" class="wn-orbit"><i></i><i></i><img src="/assets/studio/partners-v1/links-sm.webp" width="120" height="103" loading="lazy" alt=""></i>
  </a>`;
  const columns = services.map(([title,ids],i)=>{
    const head = i===0?`<a class="dd-section-label" href="/web-development"${here('web-development')}>${esc(title)} ${svg('UP')}</a>`:`<span class="dd-section-label">${esc(title)}</span>`;
    return `<div class="dd-col">${head}${ids.map(id=>id==='white-label-partnerships'?agency:iconLink(id)).join('\n')}</div>`;
  }).join('\n');
  const grid=`<div class="dd-inner wd-nav-service-grid">${columns}
    <div class="wd-nav-menu-bottom">
      <a href="/services"${here('services')}>${svg('GRID')} All services ${svg('ARROW')}</a>
      <a href="/web-development#studio">Design Studio ${svg('UP')}</a>
      <a href="/#planner">Build a project brief ${svg('ARROW')}</a>
    </div></div>`;

  const primary=[
    basic(''),group('Services',grid, !!spot[current]||['web-development','services'].includes(current),true),
    group('Work',work.map(iconLink).join(''),work.includes(current)),basic('pricing'),
    group('Resources',resources.map(iconLink).join(''),(resources.includes(current)&&!spot[current])||current.startsWith('blog/')),
    basic('about'),basic('contact')
  ].join('\n');
  const categoryArt=['web-development','seo-services','ai-workflow-automation','website-maintenance'];
  const mobSet=(title,children,cls='')=>{
    const icon=cls==='wn-sub'?art(categoryArt[services.findIndex(([t])=>t===title)]):svg(mobIcons[title]);
    return `<details class="mob-dd ${cls}"><summary class="mob-link">${icon}${esc(title)}${chevron}</summary><div class="mob-dd-items">${children}</div></details>`;
  };
  const mobServices=services.map(([title,ids],i)=>{
    const list= i===0 ? ['web-development',...ids,'/web-development#studio'] : ids;
    const entry= id => {
      if(id==='web-development')return `<a href="/web-development"${here(id)}>${svg('GRID')} Compare website options</a>`;
      if(extra[id])return `<a href="${id}">${svg('UP')} ${extra[id]}</a>`;
      return `<a href="/${id}"${here(id)}>${art(id)}${esc(pages[id][0])}</a>`;
    };
    return mobSet(title,list.map(entry).join(''),'wn-sub');
  }).join('');

  const mobile=[basic('',true),mobSet('Services',link('services')+mobServices,'wn-services'),mobSet('Work',work.map(id=>link(id)).join('')),
    basic('pricing',true),mobSet('Resources',resources.map(id=>link(id)).join('')),basic('about',true),basic('contact',true)].join('\n');
  const directoryHTML=directory.map(([title,ids])=>
    `<div class="wf-group"><strong>${esc(title)}</strong><div>${ids.map(id=>link(id,true)).join('')}</div></div>`).join('\n');
  const index=[
    ...Object.entries(pages).map(([id,[title,desc='',terms='']])=>['/'+id,title,spot[id]||directoryRows[id]||'WebDone Co.',(desc+' '+terms).trim()]),
    ...Object.entries(extra).map(([url,title])=>[url,title,'Interactive',url==='/#planner'?'brief project planner':'design studio responsive demo']),
    ...tools.map(([slug,title])=>['/free-tools#'+slug,title,'Free tool',['seo-check','snippet','schema','speed'].includes(slug)?'seo tools developer':'developer tools']),
    ...blogPosts.map(p=>['/blog/'+p.slug,p.title,'Blog',p.category])
  ];
  const remoteQuote=['','404','pricing','about','terms','privacy-policy','free-tools','ai-agents','industries','case-studies','free-seo-audit','blog'];
  const parts={
    PRIMARY:primary, MOBILE:mobile, SECTION_LINKS:sectionLinks, DIRECTORY:directoryHTML,
    QUOTE:current==='contact'?'#quote':remoteQuote.includes(current)||current.startsWith('blog/')?'/contact#quote':'#enquire',
    INDEX:JSON.stringify(index).replaceAll('<','\\u003c'), SEARCH:svg('seo-services'), AUDIT:svg('free-seo-audit')
  };
  return partial.replace(/\{\{([A-Z_]+)\}\}/g,(_,key)=>{
    if(Object.hasOwn(parts,key))return parts[key];
    if(Object.hasOwn(drawings,key))return svg(key);
    throw new Error('Unknown navigation slot '+key);
  });
};
