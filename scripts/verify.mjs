import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { root, queryRecords } from './layout.mjs';
import { verifyPages } from './pages.mjs';
import app from '../assets/app.js';
import { models, sites, full, allRows, date, modelPath, sitePath } from './data.mjs';
process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const dir = process.argv.includes('--root') ? '.' : 'dist';
const get = (file) => fs.readFileSync(path.join(dir, file), 'utf8');
const list = Array.from(get('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g), (m) => m[1]);
assert(list.every((u) => u.startsWith(root + '/') && u.endsWith('/')));
const routes = new Set(list.map((u) => u.slice(root.length)));
assert.equal(list.length, routes.size);
const moved = !routes.has('/site/9527codes/') && routes.has('/site/9527codefun/');
if (dir === 'dist') {
  const files = Array.from(routes, (u) => u.slice(1) + 'index.html');
  if (moved) files.push('site/9527codes/index.html');
  verifyPages(dir, files);
}
if (moved) {
  const redirect = get('site/9527codes/index.html');
  assert(redirect.includes(`rel="canonical" href="${root}/site/9527codefun/"`));
  assert(redirect.includes('http-equiv="refresh" content="0;url=/site/9527codefun/"'));
}
assert.equal(
  routes.size + Number(moved),
  fs
    .readdirSync(dir, { recursive: true })
    .filter((f) => f.endsWith('index.html') && !f.startsWith('dist/') && !f.startsWith('.git/')).length,
);
assert(get('robots.txt').includes(root + '/sitemap.xml'));
assert(
  get('index.html')
    .split('</head>')[0]
    .includes('<meta name="msvalidate.01" content="3F3A2BFC1FA1ACE91A81E2952DF2CA97" />'),
);
assert(get('index.html').includes('data-tab="m" aria-pressed="true"'));
const titles = new Set(),
  descriptions = new Set(),
  outgoing = new Set(),
  edges = new Map();
let links = 0;
for (const url of routes) {
  const html = get(url + 'index.html');
  assert.doesNotMatch(html, /awesome-ai-api|raw\.githubusercontent\.com/i, url);
  assert(!/undefined|\bNaN\b|\[object Object\]|relaylens/i.test(html), url);
  assert(html.includes(`rel="canonical" href="${root}${url}"`), url);
  assert(html.includes(`content="index,follow`) && html.includes(date), url);
  assert.equal(html.match(/<h1>/g)?.length, 1, url);
  assert(!html.includes('<tbody></tbody>'), url);
  for (const [regex, seen] of [
    [/<title>(.*?)<\/title>/, titles],
    [/<meta name="description" content="(.*?)">/, descriptions],
  ]) {
    const value = html.match(regex)?.[1];
    assert(value && !seen.has(value), url + ': duplicate or missing ' + value);
    seen.add(value);
  }
  const graph = JSON.parse(html.match(/application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];
  assert(graph.some((g) => g.url === root + url));
  if (url !== '/') assert(graph.some((g) => g['@type'] === 'BreadcrumbList'));
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(ids.length, new Set(ids).size, url);
  const edgesHere = [];
  for (const [, u] of html.matchAll(/<a [^>]*?href="([^"]+)"/g)) {
    if (u.startsWith('#')) assert(ids.includes(u.slice(1)));
    else if (u.startsWith('/')) {
      assert(routes.has(u), url + ' → ' + u);
      edgesHere.push(u);
    } else {
      const target = new URL(u.replaceAll('&amp;', '&'));
      assert.equal(target.origin, 'https://www.hvoyai.com');
      assert.equal(target.searchParams.get('utm_source'), 'apichacha');
      outgoing.add(target.pathname);
      links++;
    }
  }
  edges.set(url, edgesHere);
  assert(/<main[\s\S]*?https:\/\/www\.hvoyai\.com\/[\s\S]*?<\/main>/.test(html), url);
}
const reached = new Set(['/']);
for (const u of reached) for (const v of edges.get(u)) reached.add(v);
assert.equal(reached.size, routes.size, 'orphan pages');
for (const m of models) {
  const h = get(modelPath(m) + 'index.html');
  assert.equal(h.match(/data-test=/g)?.length, m.rows.length, m.slug);
}
for (const t of full) {
  const h = get(sitePath(t) + 'index.html');
  assert(h.includes(`www.hvoyai.com/sites/${t.slug}/?`));
  assert.equal(h.match(/data-test=/g)?.length || 0, t.rows.length, t.slug);
}
const index = JSON.parse(get('assets/lookup.json'));
assert(index.length >= models.length + sites.length);
assert(JSON.stringify(index) === JSON.stringify(queryRecords), 'Search index differs from the public projection');
for (const record of index) {
  const [name, , url, , hv] = app.result(record);
  assert(name && (!url || routes.has(url)) && /^\/[a-z0-9/-]+\/$/.test(hv));
}
for (const f of ['main.css', 'app.js', 'mark.svg', 'share.png'])
  assert(fs.statSync(path.join(dir, 'assets', f)).size > 0);
console.log(
  `OK: ${routes.size} reachable pages, ${allRows.length} channels, ${links} static links to ${outgoing.size} Hvoy paths. Bing meta, sitemap, JSON-LD and defaults checked.`,
);
