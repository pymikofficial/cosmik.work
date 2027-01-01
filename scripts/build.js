#!/usr/bin/env node
'use strict';

// Stamps partials/nav.html and partials/footer.html into each page between
// the <!-- NAV:START/END --> and <!-- FOOTER:START/END --> markers, and
// renders the data-driven sections from data/*.json between their own
// markers, so shared markup and content live in one place.
// Run after editing a partial, a page, or a data file: node scripts/build.js
// Output is plain static HTML committed to git: Netlify just serves the
// files as-is, and crawlers see every card without running any JS.
//
// Adding a tool = adding one entry to data/tools.json, then running this.
// Adding a metric card = adding one entry to data/metrics.json.
// A page with TOOLCHIPS markers groups every tool into an era chip row: set "era" (one of
// ERAS below, missing means Process and SOPs) and "line" (one sentence for
// the hover and tap description) on the entry. A library entry's "users"
// figure, the Chrome Web Store count, is shown as a small tag on its chip.
// An entry with "review": true is emitted with a <!-- REVIEW --> marker.

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SITE = 'https://cosmik.work';
// AI Local Buzz has its own address, served from this same project by the host
// rules in _redirects.
const BUZZ_SITE = 'https://ailocalbuzz.cosmik.work';
// Business Growth, the lane for businesses of any size, has its own address too.
const GROWTH_SITE = 'https://growth.cosmik.work';
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const NAV_PARTIAL = read('partials/nav.html');
const FOOTER_PARTIAL = read('partials/footer.html');
const BUZZ_NAV_PARTIAL = read('partials/nav-buzz.html');
const BUZZ_FOOTER_PARTIAL = read('partials/footer-buzz.html');
const GROWTH_NAV_PARTIAL = read('partials/nav-growth.html');
const GROWTH_FOOTER_PARTIAL = read('partials/footer-growth.html');
const TOOLS = JSON.parse(read('data/tools.json'));
const METRICS = JSON.parse(read('data/metrics.json'));
const LIBRARY = JSON.parse(read('data/library.json'));
const LOCAL_BUZZ = JSON.parse(read('data/local-buzz.json'));

const MAP_ATTRIB = '\n  <div class="fl-attrib">World map: Al MacDonald / Fritz Lekschas, <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a></div>';

const PAGES = [
  // The nav links to the two lane pages, About and Contact. "active" names
  // the nav link to mark on a page. "ownContact" is set on a page that ends
  // with its own #contact section, so its Contact links stay on that page.
  // Elsewhere they go to the homepage contact section.
  { file: 'index.html', active: 'home', ownContact: true },
  { file: 'ai-training.html', active: 'training', ownContact: true },
  // The AI Local Buzz pages live at their own address and carry their own nav,
  // footer and structured data ("lane"), with no link to the other lanes.
  // "lang" picks the nav labels. The Bengali copies are the two pages owners
  // and trustees read.
  { file: 'ai-local-buzz.html', lane: 'buzz', active: 'home', lang: 'en' },
  { file: 'ai-local-buzz-kolkata.html', lane: 'buzz', active: 'kolkata', lang: 'en' },
  { file: 'campus.html', lane: 'buzz', active: 'campus', lang: 'en' },
  { file: 'ai-local-buzz-bn.html', lane: 'buzz', active: 'home', lang: 'bn' },
  { file: 'campus-bn.html', lane: 'buzz', active: 'campus', lang: 'bn' },
  // Business Growth is one page at growth.cosmik.work, with its own nav, footer
  // and structured data, and no link to the other lanes.
  { file: 'growth.html', lane: 'growth', active: 'home' },
  { file: 'about.html', active: 'about' },
  { file: 'said.html', active: 'none' },
  { file: 'shipped.html', active: 'none' },
  { file: 'workflow-log.html', active: 'none' },
  { file: 'god-crew.html', active: 'none' },
  { file: 'privacy-virtual-background.html', active: 'privacy' },
  { file: '404.html', active: 'none' },
];

// ---- validation: fail the build on a malformed data entry ----
const TOOL_FIELDS = ['name', 'problem', 'link'];
const METRIC_FIELDS = ['name', 'what', 'stage', 'lever', 'whereUsed'];
function validate(list, fields, file) {
  list.forEach((entry, i) => {
    for (const f of fields) {
      if (typeof entry[f] !== 'string' || !entry[f].trim()) {
        throw new Error(`${file} entry ${i} (${entry.name || '?'}) is missing "${f}"`);
      }
    }
  });
}
validate(TOOLS, TOOL_FIELDS, 'data/tools.json');
validate(METRICS, METRIC_FIELDS, 'data/metrics.json');
validate(LIBRARY, ['name', 'tag', 'desc', 'link', 'date'], 'data/library.json');
[...TOOLS, ...LIBRARY].forEach((t) => {
  if (t.date !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(t.date)) throw new Error(`data/tools.json: "${t.name}" date must be YYYY-MM-DD when present`);
});

// Eras for the homepage chip rows, in display order. A tool whose "era" is
// missing lands in the last group, Process and SOPs.
const ERAS = [
  { name: 'Recruitment and operations', when: 'CampK12, 2020 to 2023' },
  { name: 'Classrooms', when: 'Teach For India, 2024 to 2026' },
  { name: 'Growth systems', when: 'CosmikWork clients, since Feb 2026' },
  { name: 'Chrome extensions', when: 'For his own video calls, 2026' },
  { name: 'Process and SOPs', when: 'Every role' },
];
const ERA_NAMES = ERAS.map((e) => e.name);
const DEFAULT_ERA = ERA_NAMES[ERA_NAMES.length - 1];
[...TOOLS, ...LIBRARY].forEach((t) => {
  if (t.era !== undefined && !ERA_NAMES.includes(t.era)) throw new Error(`"${t.name}" era must be one of: ${ERA_NAMES.join(', ')}`);
  if (t.line !== undefined && (typeof t.line !== 'string' || !t.line.trim())) throw new Error(`"${t.name}" line must be a non-empty string when present`);
});

// ---- helpers ----
function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function fmtDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

const review = (entry, indent) => (entry.review ? `${indent}<!-- REVIEW -->\n` : '');

// Newest first; ties keep their order in the JSON file.
const toolsByDate = TOOLS.map((t, i) => ({ t, i }))
  .sort((a, b) => (b.t.date || '').localeCompare(a.t.date || '') || a.i - b.i)
  .map((x) => x.t);

// Flagship tools lead the Shipped grid, the rest follow newest first.
const toolsForGrid = [...toolsByDate].sort((a, b) => Number(!!b.flagship) - Number(!!a.flagship));

// ---- renderers ----
function renderToolCards() {
  return toolsForGrid.map((t) => {
    const i = '        ';
    return `${review(t, i)}${i}<a class="tool-card-link${t.flagship ? ' is-flagship' : ''}" href="${esc(t.link)}" target="_blank" rel="noopener">
${i}  <article class="ship-card tool-card">
${i}    <p class="ship-tag">${t.date ? esc(fmtDate(t.date)) : 'Live'}${t.flagship ? ' · Flagship' : ''}</p>
${i}    <h3 class="ship-name">${esc(t.name)}</h3>
${i}    <p class="ship-desc">${esc(t.problem)}</p>
${i}    <p class="tool-meta"><span>Free to try</span><span class="tool-open">Open <span aria-hidden="true">&#8599;</span><span class="visually-hidden"> (opens in a new tab)</span></span></p>
${i}  </article>
${i}</a>`;
  }).join('\n');
}

function renderMetricCards() {
  return METRICS.map((m) => {
    const i = '        ';
    return `${review(m, i)}${i}<article class="metric-card">
${i}  <h3 class="metric-name">${esc(m.name)}</h3>
${i}  <dl class="metric-dl">
${i}    <div><dt>What it is</dt><dd>${esc(m.what)}</dd></div>
${i}    <div><dt>When it matters</dt><dd>${esc(m.stage)}</dd></div>
${i}    <div><dt>How he moves it</dt><dd>${esc(m.lever)}</dd></div>
${i}    <div class="metric-used"><dt>In his work</dt><dd>${esc(m.whereUsed)}</dd></div>
${i}  </dl>
${i}</article>`;
  }).join('\n');
}

function renderBuildLog() {
  const entries = [
    // One short line per tool and one kind of meta per row, the era of work it comes from.
    ...TOOLS.map((t) => ({ name: t.name, link: t.link, date: t.date, text: t.line || t.problem, meta: t.era || DEFAULT_ERA })),
    ...LIBRARY.map((l) => ({ name: l.name, link: l.link, date: l.date, text: l.line || l.desc, meta: (l.era || DEFAULT_ERA) + (l.users ? ' · ' + l.users : '') })),
  ].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return entries.map((t) => {
    const i = '        ';
    return `${i}<li class="log-item">
${i}  ${t.date ? `<time class="log-date mono" datetime="${esc(t.date)}">${esc(fmtDate(t.date))}</time>` : '<span class="log-date mono">Live</span>'}
${i}  <div class="log-body">
${i}    <h3 class="log-name"><a href="${esc(t.link)}" target="_blank" rel="noopener">${esc(t.name)} <span aria-hidden="true">&#8599;</span><span class="visually-hidden"> (opens in a new tab)</span></a></h3>
${i}    <p class="log-problem">${esc(t.text)}</p>
${i}    <p class="log-meta mono">${esc(t.meta)}</p>
${i}  </div>
${i}</li>`;
  }).join('\n');
}

const isExtension = (l) => /chrome extension/i.test(l.tag || '');
function renderLibraryItems(items) {
  return items.map((l) => {
    const i = '        ';
    return `${i}<li><a href="${esc(l.link)}" target="_blank" rel="noopener"><span class="lib-name">${esc(l.name)}</span><span class="lib-tag">${esc(l.tag)}${l.users ? ' · ' + esc(l.users) : ''}</span><span class="lib-desc">${esc(l.desc)}</span><span class="visually-hidden"> (opens in a new tab)</span></a></li>`;
  }).join('\n');
}
function renderLibrary() { return renderLibraryItems(LIBRARY.filter((l) => !isExtension(l))); }
function renderExtensions() { return renderLibraryItems(LIBRARY.filter(isExtension)); }

function renderToolsLd() {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    '@id': `${SITE}/shipped#tools`,
    name: 'Tools built by Soumik Chatterjee',
    // All 14: the AI tools, then the library tools and the two Chrome extensions.
    itemListElement: [...toolsForGrid, ...LIBRARY.filter((l) => !isExtension(l)), ...LIBRARY.filter(isExtension)].map((t, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      item: {
        '@type': 'SoftwareApplication',
        name: t.name,
        url: t.link,
        applicationCategory: isExtension(t) ? 'BrowserApplication' : 'BusinessApplication',
        operatingSystem: isExtension(t) ? 'Chrome' : 'Web',
        ...(t.date ? { datePublished: t.date } : {}),
        description: t.problem || t.desc,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
        creator: { '@id': `${SITE}/#person` },
      },
    })),
  };
  return `<script type="application/ld+json">\n${JSON.stringify(ld, null, 2)}\n</script>`;
}

// Every page carries the same Person and TriageOps graph, so name searches
// and job searches see one consistent entity wherever they land. sameAs takes
// the Chrome Web Store listings from data/library.json.
function renderPersonLd() {
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${SITE}/#person`,
        name: 'Soumik Chatterjee',
        url: `${SITE}/`,
        image: `${SITE}/img/soumik-portrait.jpg`,
        jobTitle: ['AI Trainer', 'AI RevOps Engineer'],
        description: 'AI trainer and builder based in Kolkata. Founder of CosmikWork, a one-person firm that runs AI training for companies and universities and helps businesses of any size get online, win customers and save time. AI RevOps Engineer at Floatbot. Works across Claude, OpenAI, Gemini and GitHub Copilot. Ex-Accenture, CampK12, Teach For India.',
        worksFor: [{ '@type': 'Organization', name: 'Floatbot', url: 'https://floatbot.ai' }, { '@type': 'Organization', name: 'CosmikWork', url: 'https://cosmik.work' }],
        email: ['mailto:soumik@cosmik.work', 'mailto:soumik2808@gmail.com'],
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Kolkata',
          addressRegion: 'West Bengal',
          addressCountry: 'IN',
        },
        homeLocation: { '@type': 'Place', name: 'Kolkata, West Bengal, India' },
        alumniOf: ['Accenture', 'CampK12', 'Teach For India'].map((name) => ({ '@type': 'Organization', name })),
        knowsAbout: ['Corporate AI training', 'Generative AI', 'Claude', 'OpenAI', 'Gemini', 'GitHub Copilot', 'AI agents', 'AI workflow automation', 'Retrieval augmented generation', 'Model Context Protocol', 'Python', 'Websites for small local businesses', 'Business growth systems'],
        sameAs: [
          'https://www.linkedin.com/in/soumikaispecialist/',
          'https://github.com/pymikofficial',
          ...LIBRARY.filter(isExtension).map((l) => l.link),
        ],
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${SITE}/#triageops`,
        name: 'TriageOps',
        url: 'https://triageops.vercel.app',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web',
        datePublished: '2026-11-04',
        description: 'An AI service desk for IT managed service providers. Claude triages each ticket, sets its priority and team, and drafts the reply from the provider\'s own runbooks.',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
        author: { '@id': `${SITE}/#person` },
        creator: { '@id': `${SITE}/#person` },
      },
    ],
  };
  return `<script type="application/ld+json">\n${JSON.stringify(ld, null, 2)}\n</script>`;
}

// The AI Local Buzz pages describe only AI Local Buzz and its founder.
function renderBuzzLd() {
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${BUZZ_SITE}/#website`,
        name: 'AI Local Buzz',
        url: `${BUZZ_SITE}/`,
        inLanguage: ['en-GB', 'bn'],
      },
      {
        '@type': 'ProfessionalService',
        '@id': `${BUZZ_SITE}/#service`,
        name: 'AI Local Buzz',
        url: `${BUZZ_SITE}/`,
        image: `${BUZZ_SITE}/img/og-ai-local-buzz-v2.jpg`,
        description: 'Websites, Google listings and social pages for small local businesses, schools and colleges, built and looked after with AI by Soumik Chatterjee in Kolkata.',
        email: 'mailto:soumik@cosmik.work',
        founder: { '@type': 'Person', name: 'Soumik Chatterjee' },
        areaServed: { '@type': 'City', name: 'Kolkata' },
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Kolkata',
          addressRegion: 'West Bengal',
          addressCountry: 'IN',
        },
      },
    ],
  };
  return `<script type="application/ld+json">\n${JSON.stringify(ld, null, 2)}\n</script>`;
}

// The Business Growth page describes the firm and its founder, nothing else.
function renderGrowthLd() {
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${GROWTH_SITE}/#website`,
        name: 'CosmikWork Business Growth',
        url: `${GROWTH_SITE}/`,
        inLanguage: 'en-GB',
      },
      {
        '@type': 'ProfessionalService',
        '@id': `${GROWTH_SITE}/#service`,
        name: 'CosmikWork',
        url: `${GROWTH_SITE}/`,
        image: `${GROWTH_SITE}/img/og-growth.jpg`,
        description: 'Websites, customer pipelines and time-saving systems for businesses of any size, built and run every month by Soumik Chatterjee.',
        email: 'mailto:soumik@cosmik.work',
        founder: { '@type': 'Person', name: 'Soumik Chatterjee' },
        areaServed: 'Worldwide',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Kolkata',
          addressRegion: 'West Bengal',
          addressCountry: 'IN',
        },
      },
    ],
  };
  return `<script type="application/ld+json">\n${JSON.stringify(ld, null, 2)}\n</script>`;
}

// AI Local Buzz price. One range for every business, from data/local-buzz.json.
// The shops there drive the count and the bar on the Kolkata page.
const BUZZ_TEXT = {
  en: {
    range: (a, b) => `Rs ${a} to Rs ${b} a month`,
    inc: (a) => `Everything is included. A small shop pays Rs ${a}. A bigger business pays more, based on its size and the work each month. Every owner gets one fixed price in writing before any work starts.`,
  },
  bn: {
    range: (a, b) => `মাসে ${a} থেকে ${b} টাকা`,
    inc: (a) => `এই দামেই সবকিছু। ছোট দোকানের জন্য মাসে ${a} টাকা। বড় ব্যবসার দাম বেশি, ব্যবসার মাপ আর মাসের কাজ অনুযায়ী। কাজ শুরুর আগে প্রত্যেক মালিক লিখিতভাবে একটা বাঁধা দাম পান।`,
  },
};
function renderBuzzOffer(page) {
  const { price } = LOCAL_BUZZ;
  const x = BUZZ_TEXT[page.lang];
  return `      <div class="offer" data-testid="buzz-offer">
        <p class="offer-price"><strong>${x.range(price.from, price.to)}</strong></p>
        <p class="offer-inc">${x.inc(price.from)}</p>
      </div>`;
}
function renderBuzzCount() {
  const { shops, goal } = LOCAL_BUZZ;
  return `      <p class="biz-count">${shops.length} of ${goal}</p>
      <progress class="biz-bar" max="${goal}" value="${shops.length}" aria-hidden="true"></progress>`;
}

// Homepage: every tool as a chip under its era, newest first inside a group.
// The chip links to the tool. The sibling span is the hover and tap
// description, wired to the link with aria-describedby. A "users" figure is
// written inside the chip as a small tag.
function renderToolChips() {
  const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const all = [...TOOLS, ...LIBRARY].map((t, i) => ({ t, i }))
    .sort((a, b) => (b.t.date || '').localeCompare(a.t.date || '') || a.i - b.i)
    .map((x) => x.t);
  const i = '            ';
  return ERAS.map((era) => {
    const items = all.filter((t) => (t.era || DEFAULT_ERA) === era.name);
    if (!items.length) return '';
    const chip = (t) => {
      const id = `tip-${slug(t.name)}`;
      const tag = t.users ? `<span class="tchip-tag">${esc(t.users)}</span>` : '';
      return `${i}    <span class="tchip-wrap">
${i}      <a class="tchip" href="${esc(t.link)}" target="_blank" rel="noopener" aria-describedby="${id}">${esc(t.name)}${tag}<span class="visually-hidden"> (opens in a new tab)</span></a>
${i}      <span class="tchip-tip" id="${id}" role="tooltip">${esc(t.line || t.desc || t.problem)}<span class="tchip-go" aria-hidden="true">Tap again to open &#8599;</span></span>
${i}    </span>`;
    };
    const chips = items.map(chip).join('\n');
    return `${i}<div class="tool-era">
${i}  <dt class="tool-era-name">${esc(era.name)}<span class="tool-era-when">${esc(era.when)}</span></dt>
${i}  <dd class="tchip-row">
${chips}
${i}  </dd>
${i}</div>`;
  }).filter(Boolean).join('\n');
}

const SECTIONS = {
  BUZZOFFER: renderBuzzOffer,
  BUZZCOUNT: renderBuzzCount,
  TOOLS: renderToolCards,
  TOOLCHIPS: renderToolChips,
  METRICS: renderMetricCards,
  BUILDLOG: renderBuildLog,
  TOOLSLD: renderToolsLd,
  PERSONLD: renderPersonLd,
  BUZZLD: renderBuzzLd,
  GROWTHLD: renderGrowthLd,
  LIBRARY: renderLibrary,
  EXTENSIONS: renderExtensions,
};

// ---- stamping ----
// The lane pages and About get their nav link marked. A page with its own
// #contact section keeps the Contact links on the page, and js/nav.js marks
// Contact once that section is in view.
function navTokens(page) {
  const cls = (name) => (page.active === name ? 'active' : '');
  const cur = (name) => (page.active === name ? ' aria-current="page"' : '');
  return {
    HOME_HREF: page.active === 'home' ? '#hero' : '/',
    CONTACT_HREF: page.ownContact ? '#contact' : '/#contact',
    TRAINING_CLASS: cls('training'),
    TRAINING_CURRENT: cur('training'),
    BUZZ_CLASS: cls('buzz'),
    BUZZ_CURRENT: cur('buzz'),
    ABOUT_CLASS: cls('about'),
    ABOUT_CURRENT: cur('about'),
  };
}

// On the two first pages the button in the menu opens WhatsApp with the same
// ready message as the main button. The other pages keep their contact part.
const BUZZ_HOME_LABELS = {
  en: { CONTACT: 'How to start', CTA: 'WhatsApp' },
  bn: { CONTACT: 'কীভাবে শুরু', CTA: 'WhatsApp' },
};
const BUZZ_LABELS = {
  en: { KOLKATA: 'Kolkata businesses', CAMPUS: 'Schools and colleges', CONTACT: 'Contact', CTA: 'Message<span class="cta-more"> Soumik</span>' },
  bn: { KOLKATA: 'কলকাতার ব্যবসা', CAMPUS: 'স্কুল ও কলেজ', CONTACT: 'যোগাযোগ', CTA: 'মেসেজ করুন' },
};
// The English and Bengali switch in the top bar. It leads to the same page in
// the other language. A page with one language only has no switch.
const BUZZ_LANG_PAIRS = { home: { en: '/', bn: '/bn' }, campus: { en: '/campus', bn: '/campus/bn' } };
function renderLangSwitch(page) {
  const pair = BUZZ_LANG_PAIRS[page.active];
  if (!pair) return '';
  const names = { en: '<span class="lang-long">English</span><span class="lang-short" aria-hidden="true">EN</span>', bn: 'বাংলা' };
  const items = ['en', 'bn'].map((l) => (l === page.lang
    ? `<span lang="${l}" aria-current="true">${names[l]}</span>`
    : `<a href="${pair[l]}" lang="${l}" hreflang="${l}" data-testid="nav-lang-${l}">${names[l]}</a>`));
  return `\n    <div class="lang-switch" role="group" aria-label="${page.lang === 'bn' ? 'ভাষা' : 'Language'}">${items.join('')}</div>`;
}
function buzzTokens(page) {
  const cls = (name) => (page.active === name ? 'active' : '');
  const cur = (name) => (page.active === name ? ' aria-current="page"' : '');
  const bn = page.lang === 'bn';
  const home = page.active === 'home';
  const wa = home && read(page.file).match(/href="(https:\/\/wa\.me\/[^"]+)"[^>]*data-testid="contact-cta-whatsapp"/);
  if (home && !wa) throw new Error(`${page.file} has no WhatsApp button in its contact part`);
  const labels = Object.fromEntries(Object.entries({ ...BUZZ_LABELS[page.lang], ...(home ? BUZZ_HOME_LABELS[page.lang] : {}) }).map(([k, v]) => [`L_${k}`, bn ? `<span lang="bn">${v}</span>` : v]));
  return {
    CTA_LINK: wa ? `href="${wa[1]}" target="_blank" rel="noopener"` : 'href="#contact"',
    CTA_SECTION: wa ? '' : ' data-section="contact"',
    LANG_SWITCH: renderLangSwitch(page),
    BUZZ_HREF: bn ? '/bn' : '/',
    CAMPUS_HREF: bn ? '/campus/bn' : '/campus',
    HOME_CLASS: cls('home'),
    HOME_CURRENT: cur('home'),
    KOLKATA_CLASS: cls('kolkata'),
    KOLKATA_CURRENT: cur('kolkata'),
    CAMPUS_CLASS: cls('campus'),
    CAMPUS_CURRENT: cur('campus'),
    ...labels,
  };
}

function fill(template, tokens) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!(key in tokens)) throw new Error(`Missing token ${key} in partial`);
    return tokens[key];
  });
}

function replaceBetween(source, startMarker, endMarker, replacement) {
  const start = source.indexOf(startMarker);
  const end = source.indexOf(endMarker);
  if (start === -1 || end === -1) {
    throw new Error(`Markers ${startMarker} / ${endMarker} not found`);
  }
  const before = source.slice(0, start + startMarker.length);
  const after = source.slice(end);
  return `${before}\n${replacement}\n${after}`;
}

// ---- lane guard ----
// A shop owner who opens AI Local Buzz should not be led into the training or
// contract work. A link from these pages to anything but their own addresses,
// a business in the list, or the contact options stops the build.
(function checkBuzzLinks() {
  const OWN = new Set(['/', '/bn', '/kolkata', '/campus', '/campus/bn']);
  for (const page of PAGES.filter((p) => p.lane === 'buzz')) {
    const body = read(page.file).replace(/<!-- (NAV|FOOTER):START -->[\s\S]*?<!-- \1:END -->/g, '').split('<body>')[1];
    for (const [, href] of (body + BUZZ_NAV_PARTIAL + BUZZ_FOOTER_PARTIAL).matchAll(/href="([^"]+)"/g)) {
      if (href.startsWith('#') || href.startsWith('{{') || OWN.has(href.split('#')[0])) continue;
      if (/^(mailto:soumik@cosmik\.work|tel:|https:\/\/wa\.me\/)/.test(href)) continue;
      if (/^https:\/\//.test(href) && !/cosmik\.work|linkedin\.com|calendly\.com|github\.com/.test(href)) continue;
      throw new Error(`${page.file} links to ${href}, which leads out of AI Local Buzz`);
    }
  }
})();

// Each shop in data/local-buzz.json needs its entry on the Kolkata page.
(function checkBuzzShops() {
  const html = read('ai-local-buzz-kolkata.html');
  const ids = [...html.matchAll(/<li class="biz" id="([^"]+)"/g)].map((m) => m[1]);
  const want = LOCAL_BUZZ.shops.map((s) => s.id);
  if (ids.join() !== want.join()) throw new Error(`data/local-buzz.json lists ${want.join(', ')} but ai-local-buzz-kolkata.html has ${ids.join(', ')}. Keep both in the same order.`);
})();

// ---- college lane guard ----
// The college pages live at colleges.cosmik.work and are written as whole
// pages, with no stamped nav or footer. A visitor there should not be led into
// the other lanes, so a link to anything but these pages, their PDF, the
// contact options or an outside site stops the build.
(function checkCollegeLinks() {
  const OWN = new Set(['/', '/krm']);
  for (const file of ['colleges.html', 'krm.html']) {
    const body = read(file).split('<body>')[1];
    for (const [, href] of body.matchAll(/href="([^"]+)"/g)) {
      if (href.startsWith('#') || OWN.has(href.split('#')[0]) || href.startsWith('/assets/docs/ai-ml-programme')) continue;
      if (/^(mailto:soumik@cosmik\.work|https:\/\/wa\.me\/)/.test(href)) continue;
      if (/^https:\/\//.test(href) && !/cosmik\.work/.test(href)) continue;
      throw new Error(`${file} links to ${href}, which leads out of the college lane`);
    }
  }
})();

// ---- Business Growth lane guard ----
// A business owner who opens growth.cosmik.work should see that lane only. A
// link to anything but the page itself, the contact options or an outside site
// stops the build.
(function checkGrowthLinks() {
  for (const page of PAGES.filter((p) => p.lane === 'growth')) {
    const body = read(page.file).replace(/<!-- (NAV|FOOTER):START -->[\s\S]*?<!-- \1:END -->/g, '').split('<body>')[1];
    for (const [, href] of (body + GROWTH_NAV_PARTIAL + GROWTH_FOOTER_PARTIAL).matchAll(/href="([^"]+)"/g)) {
      if (href.startsWith('#') || href === '/') continue;
      if (/^(mailto:soumik@cosmik\.work|tel:|https:\/\/wa\.me\/)/.test(href)) continue;
      if (/^https:\/\//.test(href) && !/cosmik\.work/.test(href)) continue;
      throw new Error(`${page.file} links to ${href}, which leads out of Business Growth`);
    }
  }
})();

// ---- security policy guard ----
// _headers refuses inline styles and every inline script except the theme
// script in each page head, which it allows by hash. A page that drifts from
// that would break silently in the browser, so the build stops here instead.
(function checkSecurityPolicy() {
  const crypto = require('crypto');
  const headers = read('_headers');
  const allowed = (headers.match(/'sha256-[^']+'/g) || []).map((h) => h.slice(1, -1));
  for (const file of fs.readdirSync(ROOT).filter((f) => f.endsWith('.html'))) {
    const html = read(file);
    if (/<style[\s>]/i.test(html) || /\sstyle="/i.test(html)) throw new Error(`${file} has an inline style, which the Content-Security-Policy in _headers blocks. Move it to a stylesheet.`);
    if (/\son[a-z]+="/i.test(html)) throw new Error(`${file} has an inline event handler, which the Content-Security-Policy in _headers blocks.`);
    const inline = html.match(/<script(?![^>]*\bsrc=)(?![^>]*ld\+json)[^>]*>[\s\S]*?<\/script>/gi) || [];
    for (const tag of inline) {
      const body = tag.replace(/^<script[^>]*>/i, '').replace(/<\/script>$/i, '');
      const hash = 'sha256-' + crypto.createHash('sha256').update(body, 'utf8').digest('base64');
      if (!allowed.includes(hash)) throw new Error(`${file} has an inline script that _headers does not allow. Update the hash in _headers to ${hash}, or move the script to a file.`);
    }
  }
})();

let changed = 0;
for (const page of PAGES) {
  const filePath = path.join(ROOT, page.file);
  const before = fs.readFileSync(filePath, 'utf8');

  const buzz = page.lane === 'buzz';
  const growth = page.lane === 'growth';
  const nav = (buzz ? fill(BUZZ_NAV_PARTIAL, buzzTokens(page)) : growth ? GROWTH_NAV_PARTIAL : fill(NAV_PARTIAL, navTokens(page))).trim();
  const footer = (buzz ? fill(BUZZ_FOOTER_PARTIAL, buzzTokens(page)) : growth ? GROWTH_FOOTER_PARTIAL : fill(FOOTER_PARTIAL, { MAP_ATTRIB: page.mapAttrib ? MAP_ATTRIB : '' })).trim();

  const ldMarker = buzz ? 'BUZZLD' : growth ? 'GROWTHLD' : 'PERSONLD';
  if (!before.includes(`<!-- ${ldMarker}:START -->`)) throw new Error(`${page.file} is missing the <!-- ${ldMarker}:START/END --> markers`);
  let html = replaceBetween(before, '<!-- NAV:START -->', '<!-- NAV:END -->', nav);
  html = replaceBetween(html, '<!-- FOOTER:START -->', '<!-- FOOTER:END -->', footer);

  // Data sections are optional per page: render only the markers present.
  for (const [name, render] of Object.entries(SECTIONS)) {
    if (html.includes(`<!-- ${name}:START -->`)) {
      html = replaceBetween(html, `<!-- ${name}:START -->`, `<!-- ${name}:END -->`, render(page));
    }
  }

  if (html !== before) {
    fs.writeFileSync(filePath, html);
    changed++;
    console.log(`updated ${page.file}`);
  } else {
    console.log(`unchanged ${page.file}`);
  }
}

console.log(`\n${changed} file(s) written from partials/ and data/`);
