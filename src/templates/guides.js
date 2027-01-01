'use strict';

// All reading, navigation, search and structured data use the same Markdown posts.
module.exports = function guides({ shareImage, layout, posts, origin, escapeHtml: esc, formatDate }) {
  const url = p => '/blog/' + p.slug;
  const contact = p => esc(p.meta.contact || '/contact?brief='+encodeURIComponent(p.meta.brief||'site')+'#quote');
  const pad = n => String(n).padStart(2,'0');
  const themes = ['agency','store','design','search'];
  const theme = p => themes.includes(p.meta.theme) ? p.meta.theme : 'search';
  const featured = posts.filter(p=>Number(p.meta.featured)>0)
    .sort((a,b)=>Number(a.meta.featured)-Number(b.meta.featured)).slice(0,4);
  if (!featured.length) featured.push(...posts.slice(0,4));
  const matches = posts.filter(p=>p.meta.prompt && p.meta.section && p.meta.step);
  const root = origin + '/blog';
  const org = {'@type':'Organization','@id':origin+'/#organization',name:'WebDone Co.',url:origin+'/',logo:origin+'/assets/images/webdone-logo.webp'};
  const site = {'@type':'WebSite','@id':origin+'/#website',url:origin+'/',name:org.name,publisher:{'@id':org['@id']}};
  const keywords = 'Web design, SEO & agency guides | WebDone Co. Blog';
  const intro = 'Practical guides to choosing a website platform, fixing lost enquiries, improving search visibility and briefing a white-label development partner.';
  const artwork = p => '/' + (p?.image || 'assets/studio/blog-v1/search.webp');
  const postInfo = p => ({
    '@type':'BlogPosting', '@id':origin+url(p)+'#article', url:origin+url(p),
    headline:p.title, description:p.excerpt, image:shareImage(p.slug),
    articleSection:p.category, inLanguage:'en', datePublished:p.date, dateModified:p.meta.updated||p.date,
    author:{'@type':'Organization',name:p.author,url:origin+'/about'}, publisher:{'@id':org['@id']},
    mainEntityOfPage:{'@id':origin+url(p)+'#webpage'}, isPartOf:{'@id':root+'#blog'}
  });
  function head(post) {
    const p = post || featured[0], u = post ? origin+url(post) : root;
    const title = post ? post.title+' | WebDone Co.' : keywords;
    const desc = post ? post.excerpt : intro;
    const crumbs = [[origin+'/', 'Home'], [root,'Blog']];
    if(post) crumbs.push([u,post.title]);
    const trail = {'@type':'BreadcrumbList','@id':u+'#breadcrumbs',
      itemListElement:crumbs.map(([item,name],i)=>({'@type':'ListItem',item,name,position:i+1}))};
    const blog = {'@type':'Blog','@id':root+'#blog',url:root,name:keywords,description:intro,
      publisher:{'@id':org['@id']},isPartOf:{'@id':site['@id']}};
    if(!post) blog.blogPost = posts.map(postInfo);
    const graph = [org,site,trail,blog,{'@type':post?'WebPage':'CollectionPage','@id':u+'#webpage',
      name:title,url:u,description:desc,breadcrumb:{'@id':trail['@id']},isPartOf:{'@id':site['@id']},
      mainEntity:{'@id':post ? u+'#article' : root+'#blog'}, inLanguage:'en'}];
    if(post) graph.push(postInfo(post));
    const tags = {
      'og:title':title,'og:description':desc,'og:site_name':org.name,'og:url':u,
      'og:image':origin+artwork(p),'og:image:alt':p?.meta.alt||p?.title||keywords,
      'og:type':post?'article':'website','twitter:card':'summary_large_image',
      'twitter:title':title,'twitter:description':desc,'twitter:image':origin+artwork(p)
    };
    if(post) Object.assign(tags,{'article:published_time':p.date,'article:modified_time':p.meta.updated||p.date,'article:section':p.category});
    const schema = JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c');
    return `<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(u)}">
${Object.entries(tags).map(([key,v])=>`<meta ${key.startsWith('twitter')?'name':'property'}="${key}" content="${esc(v)}">`).join('\n')}
<script type="application/ld+json">${schema}</script>`;
  }
  const picture = (p,priority=false)=>`<img src="${esc(artwork(p))}" width="762" height="508" alt="${esc(p.meta.alt||p.title)}" ${priority?'fetchpriority="high"':'loading="lazy" decoding="async"'}>`;
  const label = p=>esc(p.meta.cover||p.category);
  const save = (p,wide=false)=>`<button class="${wide?'gdSave':'gdRound'} gdMark" data-bookmark="${p.slug}" type="button" aria-pressed="false" aria-label="Save ${esc(p.title)}" title="Save guide" hidden>@bookmark@${wide?'<span>Save guide</span>':''}</button>`;
  const number = p=>pad(posts.length-posts.indexOf(p));
  function book(p,i=0,link=false) {
    const pos = !i?'front':i===1?'right':i===featured.length-1?'left':'back';
    const tag = link?'a':'div';
    const attributes = link?`href="${url(p)}" aria-label="Read ${esc(p.title)}"${i?' tabindex="-1" aria-hidden="true"':''}`:'';
    return `<${tag} class="gdBook" data-colour="${theme(p)}" data-place="${pos}" ${attributes}>
     <span class="gdCover">
      <span class="gdImprint"><b>WebDone Co.</b><span>Field guide / ${number(p)}</span></span>
      <span class="gdCoverTitle">${label(p)}</span>
      ${picture(p,!i)}
      <span class="gdFootprint"><span>${esc(p.category)}</span><i></i><b>${number(p)}</b></span>
     </span>
    </${tag}>`;
  }
  function card(p) {
    return `<article class="gdCard" data-entry="${p.slug}" data-topics="${esc([p.title,p.meta.topics,p.category,p.excerpt].join(' ').toLowerCase())}">
      <a href="${url(p)}">
        <div class="gdArt">${picture(p)}</div>
        <div class="gdCardBody">
          <span class="gdCategory">${esc(p.category)}</span>
          <h3>${esc(p.title)}</h3>
          <div class="gdMeta"><span>@clock@ ${esc(p.readTime)}</span>@up@</div>
        </div>
      </a>
      ${save(p)}
    </article>`;
  }
  function guideIndex() {
    const data = {
      THEME:theme(featured[0]||{meta:{}}), TOTAL:pad(featured.length),
      VOLUMES:featured.map((p,i)=>book(p,i,true)).join('\n'),
      PITCHES:featured.map((p,i)=>`<div class="gdPitch" data-colour="${theme(p)}" aria-hidden="${!!i}" ${i?'inert':''}>
       <h2>${esc(p.meta.line||p.title)} <em>${esc(p.meta.accent||'')}</em></h2>
       <p>${esc(p.excerpt)}</p>
       <div class="actions"><a class="btn primary" href="${url(p)}">Read guide @up@</a><a class="btn outline" href="#guides">All guides @down@</a></div>
      </div>`).join('\n'),
      PICKS:featured.map((p,i)=>`<button aria-pressed="${!i}" type="button" data-pick="${i}"><span>${pad(i+1)}</span> ${label(p)}</button>`).join('\n'),
      CARDS:posts.map(card).join('\n')||'<p>Our first guide is on its way.</p>',
      PROBLEMS:matches.map((p,i)=>`<button class="gdQuestion" type="button" data-match="${i}" aria-pressed="${!i}"><b>${pad(i+1)}</b> ${esc(p.meta.prompt)} @arrow@</button>`).join('\n'),
      OUTCOMES:matches.map((p,i)=>{
        if(!p.toc.some(t=>t.id===p.meta.section))throw Error('Check section in '+p.slug);
        return `<div class="gdSolution" ${i?'hidden':''} data-colour="${theme(p)}">
         <span>${esc(p.category)} &nbsp; / &nbsp; First check</span>
         <h3>${esc(p.toc.find(t=>t.id===p.meta.section).text.replace(/^\d+\.\s*/,''))}</h3>
         <p>${esc(p.meta.step)}</p>
         <div class="actions"><a class="btn outline" href="${url(p)}#${p.meta.section}">Read this section @book@</a><a class="text" href="${contact(p)}">Ask our team @up@</a></div>
        </div>`;
      }).join('\n')
    };
    return {data,jumps:[['guides','Browse guides'],['next-step','Choose a starting point'],['enquire','Talk to WebDone Co.']]};
  }
  // Keep links to the original headings working when a guide is revised.
  function withAliases(p) {
    const ids=(p.meta.previousIds||'').split(' | ');
    let body=p.contentHtml;
    p.toc.forEach(({id},i)=>{
      const old=ids[i];
      if(old && old!==id && /^[a-z0-9-]+$/.test(old)) {
        body=body.replace('<h2 id="'+id+'">','<h2 id="'+id+'"><span class="gdAnchor" id="'+old+'"></span>');
      }
    });
    return body;
  }
  function article(p) {
    const tasks=(p.meta.tasks||'').split(' | ').filter(Boolean);
    const checklist=tasks.length?`<section class="gdChecklist" id="checklist" aria-labelledby="taskTitle">
     <span class="kicker">Your checklist</span>
     <div class="gdRow"><h2 id="taskTitle">Put it into <em>practice.</em></h2><b id="gdDone" role="status">0 of ${tasks.length} done</b></div>
     <progress max="${tasks.length}" value="0" aria-label="Checklist progress"></progress>
     ${tasks.map(t=>`<label><input type="checkbox"><span>${esc(t)}</span></label>`).join('\n')}
     <div class="actions"><button id="gdCopy" class="btn outline" hidden>@copy@ Copy checklist</button><button class="text" type="button" id="gdClear" hidden>Reset @reset@</button></div>
    </section>`:'';
    const changed=p.meta.updated && p.meta.updated!==p.date;
    const date=changed?p.meta.updated:p.date;
    const related=posts.filter(r=>r!==p).sort((a,b)=>Number(b.category===p.category)-Number(a.category===p.category)).slice(0,2);
    const jumps=[['reading','Start reading'],...(checklist?[['checklist','Your checklist']]:[]),['related','More guides'],['enquire','Work with us']];
    const data={
      TITLE:esc(p.title),EXCERPT:esc(p.excerpt), SLUG:p.slug, THEME:theme(p), CATEGORY:esc(p.category),
      AUTHOR:esc(p.author), DATE:`<time datetime="${esc(date)}">${changed?'Updated ':''}${esc(formatDate(date))}</time>`,
      LENGTH:esc(p.readTime), SAVE:save(p,true), BOOK:book(p), CONTENT:withAliases(p),
      TOC:p.toc.map(t=>`<a href="#${t.id}">${esc(t.text)}</a>`).join('\n')+(checklist?'<a href="#checklist">Your checklist</a>':''),
      CHECKLIST:checklist, DESTINATION:esc(p.meta.destination||'/services'), ACTION:esc(p.meta.action||'Explore services'),
      CONTACT:contact(p), RELATED:related.map(card).join('\n')
    };
    return {data,jumps};
  }
  return function render(template,post) {
    const {data,jumps}=post?article(post):guideIndex();
    const body=template.replace(/\{\{([A-Z_]+)\}\}/g,(_,key)=>data[key])
      .replace(/@(arrow|up|down|book|back|clock|copy|play|pause|reset|bookmark|search)@/g,
        (_,name)=>`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><use href="#wd5-${name}"/></svg>`);
    const links=jumps.map(([key,name])=>`<a href="#${key}">${name}</a>`).join('\n');
    return layout.replace('{{HEAD}}',()=>head(post)).replace('{{JUMPS}}',()=>links)
      .replace('{{BODY}}',()=>body+'<div id="gdToast" role="status"></div><textarea aria-label="Text to copy" id="gdFallback" readonly hidden></textarea>');
  };
};

