// node scripts/import-resources.mjs /path/to/hohjd-build-log/src/home/resources.json
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const feed = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const seen = new Set();
const categories = feed.categories.map(({ slug, items }) => {
  assert(/^[a-z0-9-]+$/.test(slug));
  return {
    slug,
    items: items.map(({ name, url, cost, description }) => {
      for (const field of [name, url, cost, description]) assert(typeof field === 'string' && field.trim());
      const target = new URL(url);
      assert(target.protocol === 'https:' && !target.username && !target.password);
      assert(!seen.has(target.href), 'Duplicate link: ' + url);
      seen.add(target.href);
      return [name, target.href, cost, description];
    }),
  };
});
assert(seen.size && /^\d{4}-\d{2}-\d{2}$/.test(feed.scrapedAt));
const output = JSON.stringify({ date: feed.scrapedAt, categories })
  .replaceAll('<', '\\u003c')
  .replaceAll('],[', '],\n[');
writeFileSync(
  new URL('../directory.js', import.meta.url),
  '// Generated from JD’s resources catalogue. Run scripts/import-resources.mjs to update.\nwindow.sherlynDirectory = ' +
    output +
    ';\n',
);
console.log(seen.size, 'links in', categories.length, 'categories');
