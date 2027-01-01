#!/usr/bin/env node
/**
 * ════════════════════════════════════════════════════════════
 * WebDone Co. — Static Site Build Script
 * ════════════════════════════════════════════════════════════
 *
 * WHAT THIS DOES:
 *   Takes the page files in  src/pages/  (which contain simple
 *   <!--#include header--> and <!--#include footer--> markers)
 *   and stitches in the real header/footer from src/partials/,
 *   then writes the finished, ready-to-upload files into  dist/.
 *
 * WHY:
 *   So you only ever edit the header or footer ONCE
 *   (in src/partials/header.html or src/partials/footer.html)
 *   and every page picks up the change automatically next build.
 *
 * HOW TO USE:
 *   1. Make sure Node.js is installed (node -v in your terminal —
 *      if that fails, download Node from https://nodejs.org, the
 *      "LTS" version, free, takes 2 minutes to install).
 *   2. Open a terminal in this folder (the one containing this file).
 *   3. Run:   node build.js
 *   4. Your finished site appears in the  dist/  folder.
 *   5. Upload the CONTENTS of  dist/  to Cloudflare Pages
 *      (drag the files/folders inside dist/, not the dist folder itself).
 *
 * EDITING THE HEADER OR FOOTER:
 *   - Open src/partials/header.html  → edit nav links, logo, etc.
 *   - Open src/partials/footer.html  → edit footer columns, socials, etc.
 *   - Save, run `node build.js` again, re-upload dist/. Done.
 *
 * ADDING A NEW PAGE:
 *   - Copy any file in src/pages/ as a starting point.
 *   - Keep the <!--#include header--> and <!--#include footer-->
 *     markers exactly where the old <header>...</header> and
 *     <footer>...</footer> blocks used to be.
 *   - Run `node build.js` — it picks up new files automatically.
 *
 * THE {{SERVICES_ACTIVE}} TOKEN:
 *   The header partial has one tiny piece of per-page logic: the
 *   "Services" nav item gets a highlighted/active style on the
 *   Services-related pages. This script controls that via the
 *   ACTIVE_SERVICES_PAGES list below — add a filename to that
 *   list if a new page should also highlight "Services" in the nav.
 * ════════════════════════════════════════════════════════════
 */

const fs = require('fs');
const path = require('path');
const { createHash } = require('node:crypto');

const SRC_PAGES_DIR = path.join(__dirname, 'src', 'pages');
const PARTIALS_DIR = path.join(__dirname, 'src', 'partials');
const TEMPLATES_DIR = path.join(__dirname, 'src', 'templates');
const CONTENT_BLOG_DIR = path.join(__dirname, 'content', 'blog');
const DIST_DIR = path.join(__dirname, 'dist');
const DIST_BLOG_DIR = path.join(DIST_DIR, 'blog');
const ASSETS_SRC_DIR = path.join(__dirname, 'assets');
const ASSETS_DIST_DIR = path.join(DIST_DIR, 'assets');
const TOOLS_SRC_DIR = path.join(__dirname, 'tools');
const TOOLS_DIST_DIR = path.join(DIST_DIR, 'tools');

const guides = require('./src/templates/guides.js');
const navigation = require('./src/templates/navigation.js');
const SITE_URL = 'https://webdoneco.com';

function xmlEscape(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function getPageSeoMeta(fileName) {
  if (fileName === 'index.html') return { loc: '/', priority: '1.0', changefreq: 'weekly' };
  if (fileName === 'services.html') return { loc: '/services.html', priority: '0.9', changefreq: 'monthly' };
  if ([
    'white-label-partnerships.html',
    'web-development.html',
    'wordpress-development.html',
    'shopify-development.html',
    'wix-development.html',
    'custom-development.html',
    'speed-optimization.html',
    'saas-development.html',
    'seo-services.html',
  'free-seo-audit.html',
  'local-seo.html',
    'google-meta-ads.html',
    'aeo-services.html',
    'geo-services.html',
    'ai-workflow-automation.html',
    'website-maintenance.html',
    'website-fixes.html',
    'crm-solutions.html',
    'pos-software.html',
    'online-tools.html',
    'telegram-bots.html',
    'portfolio.html',
    'pricing.html', 'ai-agents.html', 'case-studies.html', 'industries.html', 'free-tools.html',
  ].includes(fileName)) {
    return { loc: `/${fileName}`, priority: '0.8', changefreq: 'monthly' };
  }
  if (['blog.html', 'contact.html', 'about.html'].includes(fileName)) {
    return { loc: `/${fileName}`, priority: '0.7', changefreq: fileName === 'blog.html' ? 'weekly' : 'monthly' };
  }
  if (fileName === 'faq.html') return { loc: '/faq.html', priority: '0.5', changefreq: 'monthly' };
  if (['privacy.html', 'terms.html'].includes(fileName)) {
    return { loc: `/${fileName}`, priority: '0.3', changefreq: 'yearly' };
  }
  return { loc: `/${fileName}`, priority: '0.6', changefreq: 'monthly' };
}

// Pages that get built into dist/ but must NOT appear in sitemap.xml
// (utility pages Google shouldn't be pointed to).
const SITEMAP_EXCLUDE = ['404.html', 'thank-you.html'];

function publicPath(file) {
  return file === '/index.html' ? '/' : file.replace(/\.html$/, '');
}

// Only record a modification date for a substantive content change.
const contentUpdates = {
  'pricing.html': '2026-12-29',
  'ai-agents.html': '2026-12-29',
  'case-studies.html': '2027-01-01',
  'blog.html': '2027-01-01',
  'portfolio.html': '2027-01-01',
  'industries.html': '2026-12-29',
  'terms.html': '2026-12-29',
  'free-tools.html': '2026-12-29',
  'wix-development.html': '2026-12-28',
  'pos-software.html': '2026-12-28',
  'faq.html': '2026-12-28',
  'free-seo-audit.html': '2026-12-28',
};

function generateSitemap(pageFiles, blogPosts) {
  const urls = [];
  for (const fileName of pageFiles) {
    if (SITEMAP_EXCLUDE.includes(fileName)) continue;
    const meta = getPageSeoMeta(fileName);
    urls.push({ ...meta, lastmod: contentUpdates[fileName] });
  }
  for (const post of blogPosts) {
    urls.push({
      loc: `/blog/${post.slug}.html`,
      priority: '0.6',
      changefreq: 'monthly',
      lastmod: post.meta.updated || post.date,
    });
  }

  const body = urls
    .map((u) => {
      const lastmod = u.lastmod ? `\n    <lastmod>${xmlEscape(u.lastmod)}</lastmod>` : '';
      return `  <url>\n    <loc>${xmlEscape(SITE_URL + publicPath(u.loc))}</loc>${lastmod}\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

function generateRobotsTxt() {
  return `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
}

// Pages where the "Services" nav item should show as active/highlighted.
// Add filenames here as you build more service pages.
const ACTIVE_SERVICES_PAGES = [
  'white-label-partnerships.html',
  'services.html',
  'web-development.html',
  'wordpress-development.html',
  'shopify-development.html',
  'wix-development.html',
  'custom-development.html',
  'speed-optimization.html',
  'saas-development.html',
  'seo-services.html',
  'free-seo-audit.html',
  'local-seo.html',
    'google-meta-ads.html',
    'aeo-services.html',
    'geo-services.html',
    'ai-workflow-automation.html',
  'website-maintenance.html',
  'website-fixes.html',
  'crm-solutions.html',
  'pos-software.html',
  'online-tools.html',
    'telegram-bots.html',
];

function log(msg) {
  console.log(msg);
}

function readPartial(name) {
  const filePath = path.join(PARTIALS_DIR, name);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing partial: ${filePath}`);
  }
  return fs.readFileSync(filePath, 'utf8');
}

function copyDirRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function emptyDir(dir) {
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  fs.mkdirSync(dir, { recursive: true });
}

/* ════════════════════════════════════════════════════════════
   BLOG ENGINE — frontmatter parsing + Markdown → HTML conversion
   ════════════════════════════════════════════════════════════
   This is a small, dependency-free Markdown parser. It supports
   everything a typical blog post needs (headings, paragraphs,
   bold/italic, links, lists, blockquotes, code, images, horizontal
   rules) without requiring `npm install` of anything. It is not a
   full CommonMark implementation — it's intentionally just enough
   for writing blog content.
   ════════════════════════════════════════════════════════════ */

// Parses the --- frontmatter --- block at the top of a .md file.
// Returns { data: {...}, body: 'remaining markdown content' }
function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) {
    return { data: {}, body: raw };
  }
  const [, frontmatterBlock, body] = match;
  const data = {};
  for (const line of frontmatterBlock.split(/\r?\n/)) {
    const lineMatch = line.match(/^([a-zA-Z0-9_]+):\s*(.*)$/);
    if (lineMatch) {
      let [, key, value] = lineMatch;
      value = value.trim();
      // strip optional surrounding quotes
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      data[key] = value;
    }
  }
  return { data, body };
}

// Escapes HTML special characters in plain text segments.
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Handles inline markdown: **bold**, *italic*, `code`, [text](url), images.
// Operates on a single line/segment of already-not-HTML-escaped text.
function renderInline(text) {
  // Images: ![alt](src) — must run before links since syntax overlaps
  text = text.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (m, alt, src) => {
    const isExternal = /^https?:\/\//.test(src);
    let finalSrc = src;
    if (!isExternal && !src.startsWith('/')) {
      finalSrc = '/' + src;
    }
    return `<img src="${escapeHtml(finalSrc)}" alt="${escapeHtml(alt)}" loading="lazy"/>`;
  });
  // Links: [text](url)
  text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (m, label, url) => {
    const isExternal = /^https?:\/\//.test(url) || url.startsWith('mailto:') || url.startsWith('tel:');
    // Auto-correct internal links like "contact.html" or "services.html" to
    // root-relative "/contact.html" so they work correctly from blog posts,
    // which live one folder deeper (/blog/post-name.html) than the site root.
    // Writers can just write [text](contact.html) naturally in Markdown —
    // no need to remember to add the leading slash.
    let href = url;
    if (!isExternal && !url.startsWith('/') && !url.startsWith('#')) {
      href = '/' + url;
    }
    const attrs = isExternal ? ' target="_blank" rel="noopener"' : '';
    return `<a href="${escapeHtml(href)}"${attrs}>${escapeHtml(label)}</a>`;
  });
  // Inline code: `code`
  text = text.replace(/`([^`]+)`/g, (m, code) => `<code>${escapeHtml(code)}</code>`);
  // Bold: **text** or __text__
  text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  text = text.replace(/__([^_]+)__/g, '<strong>$1</strong>');
  // Italic: *text* or _text_
  text = text.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  text = text.replace(/(?<![a-zA-Z0-9])_([^_]+)_(?![a-zA-Z0-9])/g, '<em>$1</em>');
  return text;
}

// Slugifies a heading's text into a usable id="" anchor.
function slugifyHeading(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

// Converts a full Markdown document body into HTML, and also returns
// a table-of-contents array of { level, text, id } for h2/h3 headings.
function markdownToHtml(md) {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const htmlParts = [];
  const toc = [];

  let i = 0;
  let inCodeBlock = false;
  let codeBlockLines = [];
  let listBuffer = [];
  let listType = null; // 'ul' | 'ol'

  function flushList() {
    if (listBuffer.length === 0) return;
    const tag = listType === 'ol' ? 'ol' : 'ul';
    htmlParts.push(`<${tag}>`);
    for (const item of listBuffer) {
      htmlParts.push(`<li>${renderInline(escapeHtml(item))}</li>`);
    }
    htmlParts.push(`</${tag}>`);
    listBuffer = [];
    listType = null;
  }

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code blocks: ```
    if (line.trim().startsWith('```')) {
      if (!inCodeBlock) {
        flushList();
        inCodeBlock = true;
        codeBlockLines = [];
      } else {
        inCodeBlock = false;
        htmlParts.push(`<pre><code>${escapeHtml(codeBlockLines.join('\n'))}</code></pre>`);
      }
      i++;
      continue;
    }
    if (inCodeBlock) {
      codeBlockLines.push(line);
      i++;
      continue;
    }

    // Blank line
    if (line.trim() === '') {
      flushList();
      i++;
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(line.trim()) || /^\*\*\*+$/.test(line.trim())) {
      flushList();
      htmlParts.push('<hr/>');
      i++;
      continue;
    }

    // Headings
    const headingMatch = line.match(/^(#{1,6})\s+(.*)$/);
    if (headingMatch) {
      flushList();
      const level = headingMatch[1].length;
      const text = headingMatch[2].trim();
      const id = slugifyHeading(text);
      const tag = `h${Math.min(level, 6)}`;
      htmlParts.push(`<${tag} id="${id}">${renderInline(escapeHtml(text))}</${tag}>`);
      if (level === 2 || level === 3) {
        toc.push({ level, text, id });
      }
      i++;
      continue;
    }

    // Blockquote
    if (line.trim().startsWith('>')) {
      flushList();
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      htmlParts.push(`<blockquote><p>${renderInline(escapeHtml(quoteLines.join(' ')))}</p></blockquote>`);
      continue;
    }

    // Unordered list item
    const ulMatch = line.match(/^[-*]\s+(.*)$/);
    if (ulMatch) {
      if (listType && listType !== 'ul') flushList();
      listType = 'ul';
      listBuffer.push(ulMatch[1]);
      i++;
      continue;
    }

    // Ordered list item
    const olMatch = line.match(/^\d+\.\s+(.*)$/);
    if (olMatch) {
      if (listType && listType !== 'ol') flushList();
      listType = 'ol';
      listBuffer.push(olMatch[1]);
      i++;
      continue;
    }

    // Default: paragraph (collect contiguous non-blank lines)
    flushList();
    const paraLines = [line];
    i++;
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^#{1,6}\s/.test(lines[i]) &&
      !lines[i].trim().startsWith('>') &&
      !/^[-*]\s+/.test(lines[i]) &&
      !/^\d+\.\s+/.test(lines[i]) &&
      !lines[i].trim().startsWith('```') &&
      !/^---+$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i]);
      i++;
    }
    htmlParts.push(`<p>${renderInline(escapeHtml(paraLines.join(' ')))}</p>`);
  }

  flushList();

  return { html: htmlParts.join('\n'), toc };
}

// Formats a YYYY-MM-DD date string into a human-readable display date.
function formatDisplayDate(isoDate) {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  return `${months[m - 1]} ${d}, ${y}`;
}

// Builds initials from an author name, e.g. "WebDone Co. Team" -> "WT"
function getInitials(name) {
  const words = name.replace(/\./g, '').split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'WD';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

// Reads every .md file in content/blog/, parses frontmatter + markdown,
// and returns an array of post objects sorted newest-first.
function readAllBlogPosts() {
  if (!fs.existsSync(CONTENT_BLOG_DIR)) return [];

  const files = fs
    .readdirSync(CONTENT_BLOG_DIR)
    .filter((f) => f.toLowerCase().endsWith('.md'));

  const posts = [];

  for (const fileName of files) {
    const raw = fs.readFileSync(path.join(CONTENT_BLOG_DIR, fileName), 'utf8');
    const { data, body } = parseFrontmatter(raw);

    const required = ['title', 'slug', 'date'];
    const missing = required.filter((k) => !data[k]);
    if (missing.length > 0) {
      log(`  ⚠ ${fileName}: missing required frontmatter field(s): ${missing.join(', ')} — skipped`);
      continue;
    }

    const { html: contentHtml, toc } = markdownToHtml(body);

    posts.push({
      sourceFile: fileName,
      meta: data,
      title: data.title,
      slug: data.slug,
      date: data.date, // YYYY-MM-DD
      author: data.author || 'WebDone Co. Team',
      category: data.category || 'General',
      excerpt: data.excerpt || '',
      image: (data.image || 'assets/images/blog-default.jpg').replace(/^\/+/, ''),
      readTime: data.readTime || Math.max(1, Math.ceil(body.trim().split(/\s+/).length / 225)) + ' min read',
      contentHtml,
      toc,
    });
  }

  // Newest first
  posts.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
  return posts;
}

function build() {
  log('\n🔨 WebDone Co. — building site...\n');

  if (!fs.existsSync(SRC_PAGES_DIR)) {
    throw new Error(`Could not find ${SRC_PAGES_DIR}. Run this script from the project root.`);
  }

  // 1. Load partials
  const headerTemplate = readPartial('header.html');
  const footerTemplate = readPartial('footer.html');
  const faviconTemplate = readPartial('favicon.html');
  log(`✔ Loaded header.html (${headerTemplate.length} chars)`);
  log(`✔ Loaded footer.html (${footerTemplate.length} chars)`);
  log(`✔ Loaded favicon.html (${faviconTemplate.length} chars)`);

  // 2. Reset dist/
  emptyDir(DIST_DIR);
  log(`✔ Cleared dist/`);

  // 3. Read all blog posts up front (needed to populate blog.html's grid)
  const blogPosts = readAllBlogPosts();
  if (blogPosts.length > 0) {
    log(`✔ Found ${blogPosts.length} blog post(s) in content/blog/`);
  }

  const guideLayout = fs.readFileSync(path.join(TEMPLATES_DIR, 'guide-layout.html'), 'utf8');
  // Sharing artwork is only requested by link-preview clients. New pages can
  // use the site cover until their own 1200 x 630 JPEG is available.
  function shareImage(slug) {
    const cover = 'studio/share-v1/' + slug + '.jpg';
    return SITE_URL + '/assets/' + (fs.existsSync(path.join(ASSETS_SRC_DIR, cover))
      ? cover : 'studio/share-v1/index.jpg');
  }
  const renderGuide = guides({shareImage, layout: guideLayout, posts: blogPosts, origin: SITE_URL,
    escapeHtml, formatDate: formatDisplayDate});
  
  // 4. Process every .html page in src/pages/
  const pageFiles = fs
    .readdirSync(SRC_PAGES_DIR)
    .filter((f) => f.toLowerCase().endsWith('.html'));

  // Cloudflare Pages redirects .html requests. Use the final URLs for links,
  // canonical/OG metadata and structured data, limited to files built here.
  const siteRoutes = new Map([...pageFiles, ...blogPosts.map(p => 'blog/' + p.slug + '.html')]
    .map(file => ['/' + file, publicPath('/' + file)]));
  const scrollbars = readPartial('scrollbars.html');
  const analytics = readPartial('analytics.html');
  const consent = readPartial('consent.html');
  const settings = '<button type="button" id="wd-settings" aria-controls="wd-metrics" hidden>Analytics settings</button>';
  // Immutable scripts and navigation styles must change URL when their source changes.
  const revisions = new Map();
  function versionStudioAsset(_, attribute, asset) {
    if (!revisions.has(asset)) {
      const file = path.join(ASSETS_SRC_DIR, asset.slice('/assets/'.length));
      const revision = createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0, 12);
      revisions.set(asset, revision);
    }
    return attribute + '="' + asset + '?v=' + revisions.get(asset) + '"';
  }
  function sharing(html, slug) {
    if (slug === '404') return html;
    const title = html.match(/<title>([^<]+)<\/title>/i)?.[1];
    const description = html.match(/<meta name="description" content="([^"]+)"/i)?.[1];
    const url = html.match(/<link rel="canonical" href="([^"]+)"/i)?.[1];
    if (!title || !description || !url) throw new Error('Missing page metadata on ' + slug);
    const img = shareImage(slug);
    html = html.replace(/<meta (?:property|name)="(?:og:image(?::[^"]+)?|twitter:(?:card|image(?::[^"]+)?))"[^>]*>\s*/gi, '');
    const values = {
      'og:title':title, 'og:description':description, 'og:url':url, 'og:site_name':'WebDone Co.',
      'og:type':'website', 'og:image':img, 'og:image:width':'1200', 'og:image:height':'630',
      'og:image:type':'image/jpeg', 'og:image:alt':title,
      'twitter:card':'summary_large_image', 'twitter:image':img, 'twitter:image:alt':title,
      'twitter:title':title, 'twitter:description':description
    };
    const tags = Object.entries(values).filter(([key]) => !html.includes('="' + key + '"'))
      .map(([key, val]) => '<meta ' + (key.startsWith('og:') ? 'property' : 'name')
        + '="' + key + '" content="' + val + '">');
    return html.replace('</head>', () => tags.join('\n') + '\n</head>');
  }
  function finishPage(html, slug) {
    html = sharing(html, slug);
    html = html.replace(/\b(src|href)="(\/assets\/studio\/[\w-]+\/(?:site|page)\.js|\/assets\/studio\/navigation\/site\.css|\/assets\/studio\/v3\/viewer\.(?:css|js))(?:\?[^"]*)?"/g, versionStudioAsset);
    html = html.replace(/(https:\/\/webdoneco\.com|\bhref=["'])(\/(?:blog\/)?[\w-]+\.html)(?=["'?#&])/gi,
      (_, prefix, file) => prefix + (siteRoutes.get(file) || file));
    // Support the shared footer, the custom homepage and the compact portfolio footer.
    if (html.includes('<a href="/sitemap.xml">')) {
      html = html.replace('<a href="/sitemap.xml">', settings + '<a href="/sitemap.xml">');
    } else if (html.includes('<div class="copyright">')) {
      html = html.replace(/(<div class="copyright">[^<]*)(<\/div>)/, '$1' + settings + '$2');
    } else {
      html = html.replace(/<\/footer>/i, settings + '</footer>');
    }
    return html.replace(/<\/head>/i, () => scrollbars + analytics + '\n</head>')
               .replace(/<\/body>/i, () => consent + '\n</body>');
  }

  if (pageFiles.length === 0) {
    log('⚠ No .html files found in src/pages/ — nothing to build.');
  }

  // The current studio pages share the homepage navigation, gallery and platform strip.
  // Each page supplies its jump links once. The mobile menu uses the same destinations.
  function studioLayout(html, fileName) {
    if (!html.includes('<!--#include studio-header-->')) return html;
    const links = html.match(/<div id="jumpList" hidden>([\s\S]*?)<\/div>/);
    if (!links) throw new Error('Missing section links in ' + fileName);
    const mobile = links[1].trim().split('\n').filter(link => link.startsWith('<a href="#')).join('\n');
    const assets = '<link rel="stylesheet" href="/assets/studio/navigation/site.css">\n' +
      '<script defer src="/assets/studio/navigation/site.js"></script>\n';
    return html.replace('</head>', assets + '</head>').replace(/<!--#include studio-(header|footer|viewer|platforms|work)-->/g, (_, key) => {
      const partial = readPartial('studio-' + key + '.html').trim();
      if (key !== 'header' && key !== 'footer') return partial;
      return navigation({fileName, blogPosts, partial, sectionLinks: mobile, escapeHtml});
    });
  }

  // Studio enquiry forms use the existing public form destination.
  function studioRouting(html) {
    const contact = fs.readFileSync(path.join(SRC_PAGES_DIR, 'contact.html'), 'utf8');
    const key = contact.match(/<input type="hidden" name="access_key" value="[^"]+"\s*\/?>/);
    if (!key || !contact.includes('action="https://api.web3forms.com/submit"'))
      throw new Error('Check the shared contact form destination before releasing this page.');
    return html.replace('<!--#include form-routing-->', () => key[0]);
  }

  let builtCount = 0;
  for (const fileName of pageFiles) {
    const srcPath = path.join(SRC_PAGES_DIR, fileName);
    let html = fs.readFileSync(srcPath, 'utf8');

    const servicesActive = ACTIVE_SERVICES_PAGES.includes(fileName) ? ' active' : '';
    const header = headerTemplate.replace(/{{SERVICES_ACTIVE}}/g, servicesActive);
    // Footer partial has a trailing blank line in the source file; trim it
    // back to a single newline so the build output matches hand-written spacing.
    const footer = footerTemplate.replace(/\s+$/, '\n');

    if (fileName === 'blog.html') html = renderGuide(html);
    const studio = html.includes('<!--#include studio-header-->');
    html = studioLayout(html, fileName);
    if (studio && html.includes('<!--#include form-routing-->')) html = studioRouting(html);
    if (html.includes('<!--#include compact-mobile-->')) {
      const menu = readPartial('compact-mobile.html').trim()
        .replace('href="/' + fileName + '"', 'aria-current="page" href="/' + fileName + '"');
      html = html.replace('<!--#include compact-mobile-->', () => menu);
    }
    const beforeHeader = studio || html.includes('<!--#include header-->');
    const beforeFooter = studio || html.includes('<!--#include footer-->');
    const beforeFavicon = html.includes('<!--#include favicon-->');

    html = html.replace('<!--#include header-->', header);
    html = html.replace('<!--#include footer-->', footer);
    html = html.replace('<!--#include favicon-->', faviconTemplate.replace(/\s+$/, ''));

    if (!beforeHeader) log(`  ⚠ ${fileName}: no <!--#include header--> marker found`);
    if (!beforeFooter) log(`  ⚠ ${fileName}: no <!--#include footer--> marker found`);
    if (!beforeFavicon) log(`  ⚠ ${fileName}: no <!--#include favicon--> marker found`);

    const outPath = path.join(DIST_DIR, fileName);
    fs.writeFileSync(outPath, finishPage(html, path.basename(fileName, '.html')), 'utf8');
    log(`✔ Built ${fileName}`);
    builtCount++;
  }

  // 5. Build individual blog post pages from content/blog/*.md
  let blogBuiltCount = 0;

  if (blogPosts.length) {
    const template = fs.readFileSync(path.join(TEMPLATES_DIR, 'blog-post.html'), 'utf8');
    fs.mkdirSync(DIST_BLOG_DIR, { recursive: true });
    for (const post of blogPosts) {
      const html = studioLayout(renderGuide(template, post), 'blog/' + post.slug + '.html');
      const postPage = html.replace('<!--#include favicon-->', faviconTemplate.trim());
      fs.writeFileSync(path.join(DIST_BLOG_DIR, post.slug + '.html'), finishPage(postPage, post.slug), 'utf8');
      log('✔ Built blog/' + post.slug + '.html');
      blogBuiltCount++;
    }
  }

  // 6. Copy assets/ as-is
  copyDirRecursive(ASSETS_SRC_DIR, ASSETS_DIST_DIR);
  log(`✔ Copied assets/`);

  // 6b. Copy root tools/ → dist/tools/ (standalone HTML tools for Cloudflare Pages)
  if (fs.existsSync(TOOLS_SRC_DIR)) {
    fs.mkdirSync(TOOLS_DIST_DIR, { recursive: true });
    const toolFiles = fs.readdirSync(TOOLS_SRC_DIR).filter(f => f.toLowerCase().endsWith('.html'));
    for (const fileName of toolFiles) {
      const tool = fs.readFileSync(path.join(TOOLS_SRC_DIR, fileName), 'utf8');
      fs.writeFileSync(path.join(TOOLS_DIST_DIR, fileName), tool.replace(/<\/head>/i, () => scrollbars + '</head>'));
      log(`✔ Copied tools/${fileName}`);
    }
  }

  // 7. Copy root favicon if present, then generate fresh robots.txt + sitemap.xml.
  const faviconPath = path.join(__dirname, 'favicon.ico');
  if (fs.existsSync(faviconPath)) {
    fs.copyFileSync(faviconPath, path.join(DIST_DIR, 'favicon.ico'));
    log('✔ Copied favicon.ico');
  }

  fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), generateRobotsTxt(), 'utf8');
  log('✔ Generated robots.txt');

  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), generateSitemap(pageFiles, blogPosts), 'utf8');
  log('✔ Generated sitemap.xml');

  // Public descriptions only. Both discovery paths serve the same resources.
  const catalog = {
    entries: [
      {
        identifier: 'urn:air:webdoneco.com:services',
        displayName: 'WebDone Co. service guide',
        type: 'text/plain',
        url: SITE_URL + '/llms.txt',
        description: 'A directory of web development, SEO, advertising, SaaS development, automation and white-label services.',
        representativeQueries: [
          'Which website platforms does WebDone Co. work with?',
          'Does WebDone Co. provide white-label support for agencies?'
        ]
      },
      {
        identifier: 'urn:air:webdoneco.com:free-tools',
        displayName: 'WebDone Co. free SEO and developer tools',
        type: 'text/html',
        url: SITE_URL + '/free-tools',
        description: 'Check page markup, read a Lighthouse report and build campaign links in the browser.',
        representativeQueries: ['How will my page look in search?', 'How do I add campaign tags to a link?']
      },
      {
        identifier: 'urn:air:webdoneco.com:project-planner',
        displayName: 'WebDone Co. project planner',
        type: 'text/html',
        url: SITE_URL + '/#planner',
        description: 'Choose a project type and preferred timeline to draft a brief for review. A separate quote form is available.',
        representativeQueries: [
          'Help me write a brief for an online store.',
          'What should I include in a website speed project?'
        ]
      },
      {
        identifier: 'urn:air:webdoneco.com:enquiry-calculator',
        displayName: 'WebDone Co. enquiry calculator',
        type: 'text/html',
        url: SITE_URL + '/#opportunity',
        description: 'Estimate monthly and weekly enquiries from a new client goal and the number of clients won per ten enquiries.',
        representativeQueries: [
          'How many enquiries do I need to win four new clients a month?',
          'How many enquiries should I aim for each week?'
        ]
      }
    ]
  };
  const wellKnown = path.join(DIST_DIR, '.well-known');
  fs.mkdirSync(wellKnown, {recursive: true});
  for (const name of ['ai-catalog.json', 'ard.json']) {
    fs.writeFileSync(path.join(wellKnown, name), JSON.stringify(catalog, null, 2) + '\n', 'utf8');
  }

  const llmsTxt = [
    '# WebDone Co.',
    '',
    '> We Build Websites That Work. WebDone Co. provides web development, search, paid advertising and automation for businesses and agency partners.',
    '',
    '## Services',
    '',
    '- [All services](' + SITE_URL + '/services) — compare services by goal and combine them in a single project brief.',
    '- [Web development](' + SITE_URL + '/web-development) — websites, stores and custom builds.',
    '- [WordPress and WooCommerce](' + SITE_URL + '/wordpress-development)',
    '- [Shopify](' + SITE_URL + '/shopify-development)',
    '- [Wix development](' + SITE_URL + '/wix-development) — Wix and Wix Studio website design, redesigns, bookings and lead forms.',
    '- [Website speed optimization](' + SITE_URL + '/speed-optimization) — site performance audits, Core Web Vitals and implementation.',
    '- [Custom web app development](' + SITE_URL + '/custom-development) — client portals, internal dashboards and API integrations.',
    '- [SaaS development](' + SITE_URL + '/saas-development)',
    '- [Telegram bot development](' + SITE_URL + '/telegram-bots) — lead intake, support, order updates and team approvals.',
    '- [SEO and AI search](' + SITE_URL + '/seo-services) — SEO, AEO, GEO and AI search services.',
    '- [Free SEO audit](' + SITE_URL + '/free-seo-audit) — a two-page review, interactive sample report and optional $99 deep audit.',
    '- [Local SEO](' + SITE_URL + '/local-seo) — Google Business Profile, local listings, location pages and reporting.',
    '- [Answer engine optimization](' + SITE_URL + '/aeo-services) — customer question research, answer writing and verification.',
    '- [Generative engine optimization](' + SITE_URL + '/geo-services) — AI search visibility, source reviews and citation analysis.',
    '- [Paid advertising](' + SITE_URL + '/google-meta-ads) — Google Ads and Meta Ads management, creative testing and conversion tracking.',
    '- [AI and automation](' + SITE_URL + '/ai-workflow-automation) — AI agents, n8n workflows, CRM integrations and follow-up.',
    '- [CRM setup and integrations](' + SITE_URL + '/crm-solutions) — sales pipelines, data migration, follow-up reminders and reporting.',
    '- [Custom business tools](' + SITE_URL + '/online-tools) — price calculators, quote forms, booking requests and internal dashboards.',
    '- [Point of sale software](' + SITE_URL + '/pos-software) — custom checkout, returns, stock control and reporting for retail shops, cafés and multiple branches.',
    '- [Website care](' + SITE_URL + '/website-maintenance)',
    '- [Website fixes](' + SITE_URL + '/website-fixes)',
    '- [White-label agency partnerships](' + SITE_URL + '/white-label-partnerships) — web development, SEO, advertising and automation under your agency brand.',
    '',
    '## Work and planning',
    '',
    '- [About WebDone Co.](' + SITE_URL + '/about) — how we work with businesses and agency partners, selected projects and our website launch checklist.',
    '- [Portfolio](' + SITE_URL + '/portfolio)',
    '- [Pricing & Packages](' + SITE_URL + '/pricing) — Compare WebDone Co. pricing for websites, custom apps, SEO and maintenance. Estimate one-off and monthly costs in USD and request a written quote.',
    '- [AI Voice & WhatsApp Agents](' + SITE_URL + '/ai-agents) — Build an AI voice or WhatsApp agent for enquiries, booking requests and CRM handovers. Try four sample conversations and plan a pilot with WebDone Co.',
    '- [Case Studies](' + SITE_URL + '/case-studies) — Explore six WebDone Co. web design case studies across real estate, education, retail and more. See the design choices behind each customer journey.',
    '- [Industries We Serve](' + SITE_URL + '/industries) — Explore website, SEO and automation ideas for retail, property, SaaS, education, healthcare and more. Find your industry and plan the next customer action.',
    '- [Terms & Conditions](' + SITE_URL + '/terms) — Read the WebDone Co. website terms for enquiries, project quotes, SEO audits, free tools, third-party services and questions about agreed work.',
    '- [Free SEO & Developer Tools](' + SITE_URL + '/free-tools) — Check page HTML, preview search snippets, read Lighthouse reports and build UTM links. Try free JSON, schema and contrast tools without an account.',
    '- [Project FAQs](' + SITE_URL + '/faq) — pricing, timelines, website platforms, search, business systems and support.',
    '- [WebDone Co. blog](' + SITE_URL + '/blog)',
    ...blogPosts.map(post => '- [' + post.title + '](' + SITE_URL + '/blog/' + post.slug + ')'),
    '- [Enquiry calculator](' + SITE_URL + '/#opportunity) — estimate the enquiries needed for a monthly client goal.',
    '- [Project planner](' + SITE_URL + '/#planner) — prepare a brief before requesting a quote.',
    '- [Contact WebDone Co.](' + SITE_URL + '/contact) — hello@webdoneco.com',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(DIST_DIR, 'llms.txt'), llmsTxt, 'utf8');
  log('\u2714 Generated llms.txt');

  // Preserve older inbound links. Unrelated missing pages use the real 404.
  const moves = [
    ['/blog/wordpress-vs-shopify-2026', '/blog/wordpress-vs-shopify'],
    ['/privacy', '/privacy-policy']
  ];
  const redirects = moves.flatMap(([old, dest]) =>
    ['', '/', '.html'].map(suffix => old + suffix + ' ' + dest + ' 301'));
  fs.writeFileSync(path.join(DIST_DIR, '_redirects'), redirects.join('\n') + '\n', 'utf8');

  // _headers — Cloudflare Pages cache control for HTML + assets
  const headersContent = [
    '/*',
    '  X-Content-Type-Options: nosniff',
    '  X-Frame-Options: DENY',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '',
    '/.well-known/ai-catalog.json',
    '  Content-Type: application/ai-catalog+json',
    '',
    '/.well-known/ard.json',
    '  Content-Type: application/ai-catalog+json',
    '',
    '/assets/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '',
    '/*.html',
    '  Cache-Control: public, max-age=3600, stale-while-revalidate=86400',
  ].join('\n');
  fs.writeFileSync(path.join(DIST_DIR, '_headers'), headersContent, 'utf8');
  log('\u2714 Generated _headers (Cloudflare cache)');

  log(`\n✅ Build complete — ${builtCount} page(s) + ${blogBuiltCount} blog post(s) written to dist/\n`);
  log('Next step: upload the CONTENTS of the dist/ folder to Cloudflare Pages.\n');
}

build();
