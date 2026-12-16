import fs from 'node:fs';
import path from 'node:path';
import {
  date,
  period,
  stamp,
  models,
  sites,
  measured,
  full,
  byModel,
  types,
  aliases,
  families,
  groups,
  counts,
  sitePath,
  modelPath,
  shortName,
  secs,
  money,
  units,
  destination,
  distinct,
} from './data.mjs';
export const root = 'https://apichacha.github.io';
export const e = (v) =>
  String(v)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
export const write = (file, content) => {
  if (!/^\/?[a-z0-9./-]+$/.test(file) || file.includes('..')) throw Error('Invalid output path');
  const dest = path.join('dist', file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, content);
};
export const pages = new Set();
export const link = (href, name, cls = '') => `<a class="${cls}" href="${e(href)}">${e(name)}</a>`;
export const out = (href, name, slot = 'row', cls = '') =>
  `<a class="ext ${cls}" href="https://www.hvoyai.com${e(href)}?utm_source=apichacha&amp;utm_medium=referral&amp;utm_campaign=${slot}" target="_blank" rel="noopener">${e(name)}<span aria-hidden="true">↗</span></a>`;
export const board = (m, slot, cls) => out(...destination(m), slot, cls);
export const detail = (t, slot, cls) => out(`/sites/${t.slug}/`, '禾维详情', slot, cls);
export const modelLink = (m) => link(modelPath(m), shortName(m));
export const siteLink = (t) => link(sitePath(t), t.name);
export const nav = [
  ['/', '查一查'],
  ['/sites/', '中转站推荐'],
  ['/models/', '模型比价'],
  ['/check/', '中转站检测'],
];
const logo = '<a href="/" class="logo"><img src="/assets/mark.svg" width="36" height="36" alt="">API查查</a>';
const famLinks = families.map(([, [slug, name]]) => link(`/${slug}/`, name + ' 中转站')).join('');
export const directory = `<section class="box"><h2>按品牌找中转站</h2><div class="links">${famLinks}${link('/codex/', 'Codex 中转站')}${link('/claude-code/', 'Claude Code 中转站')}</div></section>`;
export const tags = (items) => `<div class="links">${items.join('')}</div>`;
export const box = (title, html) => `<section class="box"><h2>${e(title)}</h2>${html}</section>`;
export const promo = (title, copy, cta) =>
  `<aside><div><strong>${e(title)}</strong><p>${e(copy)}</p></div>${cta}</aside>`;
export const intro = (title, copy, cta = '') =>
  `<div class="intro"><div><h1>${e(title)}</h1><p>${e(copy)}</p></div>${cta}</div>`;
export const dateLine = `${date} 更新 · 北京时间 · ${link('/method/', '数据说明')}`;
export const search = `<form id="lookup" role="search" action="/" method="get"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><input type="search" aria-label="搜索中转站或模型" name="q" maxlength="100" autocomplete="off" placeholder="输入中转站、域名或模型名"><button>查一查</button></form>`;
const results =
  '<section id="matches" hidden aria-label="查询结果"><div class="section-head"><h2 aria-live="polite"></h2><button data-clear>清空搜索</button></div><div class="panel"></div><button class="more" hidden>显示更多结果</button></section>';
export function page({ url, title, desc, parent, crumb, body, index = true, items = [] }) {
  if (pages.has(url)) throw Error(url);
  if (index) pages.add(url);
  const home = url === '/',
    absolute = root + url;
  const trail = [['/', 'API查查'], ...(parent ? [parent] : []), [url, crumb || title]];
  const graph = [
    { '@type': 'WebSite', '@id': root + '/#website', url: root + '/', name: 'API查查', inLanguage: 'zh-CN' },
    {
      '@type': items.length ? 'CollectionPage' : 'WebPage',
      url: absolute,
      name: title,
      description: desc,
      dateModified: date,
      inLanguage: 'zh-CN',
      isPartOf: { '@id': root + '/#website' },
    },
  ];
  if (!home)
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: trail.map(([path, name], i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name,
        item: root + path,
      })),
    });
  if (items.length)
    graph.push({
      '@type': 'ItemList',
      itemListElement: items.map(([path, name], i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: root + path,
        name,
      })),
    });
  const current = parent?.[0] || url;
  const headTitle = home ? title : `${title} - API查查`;
  write(
    url + 'index.html',
    `<!doctype html>
<html lang="zh-CN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
${home ? '<meta name="msvalidate.01" content="3F3A2BFC1FA1ACE91A81E2952DF2CA97" />' : ''}
<title>${e(headTitle)}</title><meta name="description" content="${e(desc)}">
<link rel="canonical" href="${absolute}"><meta name="robots" content="${index ? 'index,follow,max-image-preview:large' : 'noindex,follow'}">
<meta property="og:site_name" content="API查查"><meta property="og:type" content="website"><meta property="og:locale" content="zh_CN"><meta property="og:url" content="${absolute}"><meta property="og:title" content="${e(headTitle)}"><meta property="og:description" content="${e(desc)}"><meta property="og:image" content="${root}/assets/share.png"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/mark.svg" type="image/svg+xml"><link rel="stylesheet" href="/assets/main.css"><script defer src="/assets/app.js"></script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c')}</script>
<script data-analytics="baidu-tongji">
var _hmt = _hmt || [];
(function() {
  var hm = document.createElement("script");
  hm.src = "https://hm.baidu.com/hm.js?23c556a1b88fdded910226b24eb30997";
  var s = document.getElementsByTagName("script")[0];
  s.parentNode.insertBefore(hm, s);
})();
</script>
</head><body><a class="skip" href="#main">跳到正文</a>
<header><div class="wrap bar">${logo}<nav aria-label="主导航">${nav.map(([u, n]) => `<a href="${u}"${current === u ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>${out('/', '禾维 AI', 'nav', 'outline')}</div></header>
<main id="main">${home ? '' : `<div class="wrap crumbs"><nav aria-label="面包屑">${trail.map(([u, n], i) => (i === trail.length - 1 ? e(n) : link(u, n))).join(' / ')}</nav><span>${dateLine}</span></div>`}
${home ? body.replace('<!--results-->', results) : `<div class="wrap">${body}</div>`}</main>
<footer><div class="wrap"><div class="bar">${logo}<div class="links">${link('/method/', '数据说明')}${link('/sites/', '中转站排行')}${out('/APIreview.html', '人工测评', 'footer')}${out('/relay-notices/', '站点公告', 'footer')}${out('/leaderboard/', '禾维排行榜', 'footer')}</div></div>
<p>数据来自 ${out('/methodology/', '禾维 AI（hvoyai.com）', 'source')} · 快照 ${date} · 检测窗口 ${stamp(period.from)} 至 ${stamp(period.to)}（北京时间）。</p><p>API查查独立整理公开数据，不销售 API。检测通过不保证长期可用、模型真实性或充值安全。带 ↗ 的链接在新窗口打开禾维 AI。</p></div></footer>
</body></html>`,
  );
}
export function table(headers, rows, cls = '') {
  return `<div class="panel ${cls}"><table><thead><tr>${headers.map((x) => `<th scope="col">${e(x)}</th>`).join('')}</tr></thead><tbody>${rows
    .map((row) => {
      let i = 0;
      return row.replaceAll('<td>', () => `<td data-label="${e(headers[++i])}">`);
    })
    .join('\n')}</tbody></table></div>`;
}
export const tr = (cells, attrs = '') =>
  `<tr ${attrs}>${cells.map((c, i) => (i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`)).join('')}</tr>`;
export const badge = (m) =>
  `<span class="mono ${m.provider}" aria-hidden="true">${{ anthropic: 'Cl', google: 'G', openai: 'AI', deepseek: 'D', xai: 'x', zhipu: 'GL', moonshot: 'K', bytedance: '豆', minimax: 'M' }[m.provider] || 'M'}</span>`;
export function modelTable(list) {
  return table(
    ['模型名称', '主要报价区间（人民币）', '有报价站点', '完整数据'],
    list.map((m) =>
      tr(
        [
          `<div class="model">${badge(m)}<div>${modelLink(m)}<small>${types[m.type]} · ${e(m.provider)}</small></div></div>`,
          `${e(m.lead)}${m.ranges.length > 1 ? `<small>另有 ${m.ranges.length - 1} 种计价或规格</small>` : ''}`,
          `${m.count} 家`,
          board(m, 'model_list'),
        ],
        `data-kind="${m.type}"`,
      ),
    ),
    'models',
  );
}
export function siteTable(list) {
  return table(
    ['中转站', '有价模型', '目录在线率', '目录延迟', '站点档案'],
    list.map((t) =>
      tr(
        [
          siteLink(t),
          t.rows.length ? `${counts(t.rows).priced} 个` : '未收录报价',
          t.uptime == null ? '—' : t.uptime + '%',
          secs(t.latency),
          detail(t, 'site_list'),
        ],
        `data-site="${e(t.name + ' ' + t.slug)}"`,
      ),
    ),
    'sites',
  );
}
export const status = (r) =>
  `<span class="status ${r.test || 'none'}">${{ pass: '通过', fail: '未通过' }[r.test] || '暂无结果'}</span>${r.at ? `<small>${stamp(r.at)}</small>` : ''}`;
const price = (r) =>
  r.input == null
    ? '暂无报价'
    : `${money(r.input)} / ${units[r.unit]}${r.tier ? ' · ' + e(r.tier) : ''}${r.unit === 'per_1m_tokens' ? `<small>输入价 · 输出 ${money(r.output)}${r.ratio != null ? ' · 输入为官方 ' + Number((r.ratio * 100).toFixed(2)) + '%' : ''}</small>` : ''}${r.variants?.length ? `<small>${r.variants.map(([k, v]) => e(k) + ' ' + money(v)).join(' · ')} / 秒</small>` : ''}<small>报价 ${stamp(r.observed)}</small>`;
export function offers(rows, mode = 'model', calc = false) {
  const siteMode = mode === 'site';
  return table(
    [
      siteMode ? '模型 / 渠道' : '中转站 / 渠道',
      '人民币报价',
      ...(calc ? ['估算费用'] : []),
      '最近检测',
      '7 日均延迟',
      '核对数据',
    ],
    rows.map((r) => {
      const m = byModel.get(r.model);
      return tr(
        [
          `${siteMode ? modelLink(m) : siteLink(r.site)}<small>${e(r.channel || '未标渠道')}</small>`,
          price(r),
          ...(calc ? ['<span data-cost>—</span>'] : []),
          status(r),
          `${secs(r.ms)}${r.samples ? `<small>${r.samples} 次采样</small>` : ''}`,
          siteMode ? board(m, 'site_offer') : detail(r.site, 'model_offer'),
        ],
        `data-test="${r.test || 'none'}" data-ms="${r.ms ?? ''}" data-input="${r.input ?? ''}" data-output="${r.output ?? ''}" data-unit="${r.unit || ''}"`,
      );
    }),
    'offers',
  );
}
export const modelItems = (list) => list.map((m) => [modelPath(m), shortName(m)]);
export const siteItems = (list) => list.map((t) => [sitePath(t), t.name]);
export const queryRecords = [
  ['中转站推荐', '中转站', '/sites/', '站点排行与在线率', '/sites/', '禾维排行'],
  ['中转站检测', '中转站测试 中转站测评', '/check/', '渠道检测与延迟', '/detection-guide/', '禾维检测指南'],
  ...families.map(([p, [id, n]]) => [
    n + ' 中转站',
    id + ' ' + p,
    `/${id}/`,
    '系列比价',
    `/sites/provider/${p}/`,
    '禾维厂商榜',
  ]),
  ...['Codex', 'Claude Code'].map((n) => [
    n + ' 中转站',
    n,
    `/${n.toLowerCase().replace(' ', '-')}/`,
    '编程工具',
    '/coding-plans/',
    '禾维编程套餐',
  ]),
  ...models.map((m) => [shortName(m), aliases(m), modelPath(m), m.lead, ...destination(m)]),
  // Omit the count for external-only sites; null denotes a profile with no channels.
  ...sites.map((t) => t.rows
    ? [t.name, t.slug, t.rows.length ? counts(t.rows).priced : null]
    : [t.name, t.slug]),
];
export const note =
  '<p class="muted">报价区间取记录最多的一种计费单位及规格，站点数按所有有价渠道去重。点击模型查看其他规格、输出价和检测时间。</p>';
export const modelControls =
  '<div class="filters" aria-label="模型类型">' +
  [['all', '全部'], ...Object.entries(types)]
    .map(([id, n], i) => `<button data-kind="${id}" aria-pressed="${!i}">${n}</button>`)
    .join('') +
  '</div>';
export const siteFilter =
  '<input class="filter" type="search" placeholder="筛选站名或域名" aria-label="筛选站名或域名">';
export const empty = '<p class="empty" role="status" hidden>没有符合条件的记录，请调整筛选条件。</p>';
