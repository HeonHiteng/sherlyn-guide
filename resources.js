(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const buttons = [...document.querySelectorAll('[data-for]')];
  const storageKey = 'sherlyn-saved-resources-v1';
  const feed = window.sherlynDirectory;
  if (!feed) {
    $('notice').textContent = 'The directory could not load. Refresh this page to try again.';
    return;
  }
  const topics = {
    'content-creation': 'Content creation',
    'marketing-growth': 'Marketing & growth',
    'design-assets': 'Design assets',
    'ai-tools': 'AI tools & models',
    'build-launch': 'Build & launch',
    'startup-credits': 'Startup credits',
    'accelerators-malaysia': 'Malaysia & Southeast Asia',
    'accelerators-global': 'Global accelerators',
    'accelerators-uk': 'UK accelerators',
    'grants-fellowships': 'Grants & fellowships',
    'free-courses': 'Free courses',
    'data-research': 'Data & research',
    scholarships: 'Scholarships',
    'tech-programmes': 'Developer programmes',
    'dev-tools': 'Developer tools',
  };
  const groups = {
    creators: [
      'content-creation',
      'marketing-growth',
      'design-assets',
      'ai-tools',
      'free-courses',
      'data-research',
    ],
    entrepreneurs: [
      'build-launch',
      'startup-credits',
      'accelerators-malaysia',
      'accelerators-global',
      'accelerators-uk',
      'grants-fellowships',
      'marketing-growth',
      'ai-tools',
      'content-creation',
      'free-courses',
      'data-research',
    ],
  };
  const costs = {
    free: /^free|open source|open media/i,
    funding: /fund|grant|scholarship|sponsor|fellowship|equity|financ|loan|prize|venture capital/i,
    credits: /credit|perk|discount/i,
    paid: /paid|usage based/i,
  };
  const items = [];
  const available = new Map();
  for (const { slug, items: links } of feed.categories) {
    const label = Object.hasOwn(topics, slug) ? topics[slug] : slug;
    available.set(slug, label);
    for (const [name, url, cost, description] of links) {
      let link;
      try {
        link = new URL(url);
      } catch {
        continue;
      }
      if (link.protocol !== 'https:' || link.username || link.password) continue;
      items.push({
        name,
        url: link.href,
        cost,
        description,
        slug,
        label,
        host: link.hostname.replace(/^www\./, ''),
        text: [name, label, description, cost, link.hostname].join(' ').toLowerCase(),
      });
    }
  }
  const params = new URLSearchParams(location.search);
  let mode = buttons.find((b) => b.dataset.for === params.get('for'))?.dataset.for || 'all';
  let saved = new Set(),
    matched = [],
    shown = 0;
  const volatile = () => {
    $('notice').textContent = 'Your browser blocked storage. Favourites will last until you leave this page.';
  };
  try {
    const parsed = JSON.parse(localStorage.getItem(storageKey) || '[]');
    const valid = new Set(items.map((i) => i.url));
    if (Array.isArray(parsed)) saved = new Set(parsed.filter((url) => valid.has(url)));
  } catch {
    volatile();
  }
  $('updated').textContent = ' · ' + feed.date;
  function categories() {
    const select = $('category');
    select.length = 1;
    for (const slug of groups[mode] ||
      Object.keys(topics).concat([...available.keys()].filter((k) => !Object.hasOwn(topics, k)))) {
      if (available.has(slug)) select.add(new Option(available.get(slug), slug));
    }
  }
  function element(type, text, cls) {
    const el = document.createElement(type);
    if (text) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  }
  function card(item) {
    const li = element('li'),
      a = element('a'),
      save = element('button');
    a.href = item.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.append(
      element('span', item.label, 'topic'),
      element('h2', item.name + ' ↗'),
      element('p', item.description),
    );
    const meta = element('div', null, 'meta');
    meta.append(element('span', item.cost), element('span', item.host));
    a.append(meta);
    function paint() {
      const liked = saved.has(item.url);
      save.textContent = liked ? '♥' : '♡';
      save.setAttribute('aria-pressed', String(liked));
      save.setAttribute('aria-label', 'Save ' + item.name);
    }
    paint();
    save.onclick = () => {
      if (saved.has(item.url)) saved.delete(item.url);
      else saved.add(item.url);
      try {
        localStorage.setItem(storageKey, JSON.stringify([...saved]));
      } catch {
        volatile();
      }
      paint();
      $('saved-count').textContent = saved.size;
      if (mode === 'saved') {
        const pos = [...$('results').children].indexOf(li);
        filter(shown);
        (
          $('results').children[Math.min(pos, matched.length - 1)]?.querySelector('button') || buttons.at(-1)
        ).focus({ preventScroll: true });
      }
    };
    li.append(a, save);
    return li;
  }
  function append(n) {
    const batch = matched.slice(shown, shown + n);
    $('results').append(...batch.map(card));
    shown += batch.length;
    $('more').hidden = shown >= matched.length;
  }
  function filter(limit = 12) {
    const words = $('search').value.trim().toLowerCase().split(/\s+/);
    const group = groups[mode] || Object.keys(topics),
      cost = costs[$('cost').value];
    matched = items.filter(
      (i) =>
        (mode !== 'saved' || saved.has(i.url)) &&
        (!groups[mode] || group.includes(i.slug)) &&
        (!$('category').value || $('category').value === i.slug) &&
        (!cost || cost.test(i.cost)) &&
        words.every((w) => i.text.includes(w)),
    );
    matched.sort((a, b) => group.indexOf(a.slug) - group.indexOf(b.slug));
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(mode === b.dataset.for)));
    $('saved-count').textContent = saved.size;
    $('results').replaceChildren();
    $('reset').hidden = !$('category').value && !$('search').value && !$('cost').value && mode === 'all';
    $('count').textContent = matched.length
      ? matched.length.toLocaleString('en') + ' resource' + (matched.length === 1 ? '' : 's')
      : mode === 'saved' && !saved.size
        ? 'Tap a heart to save your first resource.'
        : 'No matches. Try a different search or clear the filters.';
    shown = 0;
    append(limit);
    const query = new URLSearchParams();
    if (mode !== 'all') query.set('for', mode);
    if ($('category').value) query.set('category', $('category').value);
    if ($('cost').value) query.set('cost', $('cost').value);
    if (location.protocol !== 'file:')
      history.replaceState(null, '', location.pathname + (query.size ? '?' + query : ''));
  }
  function switchMode(value) {
    mode = value;
    categories();
    $('search').value = $('cost').value = '';
    filter();
  }
  buttons.forEach((b) => (b.onclick = () => switchMode(b.dataset.for)));
  $('reset').onclick = () => {
    switchMode('all');
    $('search').focus();
  };
  $('more').onclick = () => {
    const start = shown;
    append(12);
    $('results').children[start]?.querySelector('a').focus({ preventScroll: true });
  };
  categories();
  for (const key of ['category', 'cost'])
    if ([...$(key).options].some((o) => o.value === params.get(key))) $(key).value = params.get(key);
  for (const key of ['search', 'category', 'cost']) $(key).oninput = () => filter();
  filter();
})();
