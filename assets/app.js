'use strict';
const $ = (s) => document.querySelector(s);
const $$ = (s) => Array.from(document.querySelectorAll(s));
const norm = (s) =>
  s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/https?:\/\/(www\.)?/g, '')
    .replace(/[\s./_:-]/g, '');
function cost(row, values) {
  if (row.input === '') return null;
  const input = Number(row.input);
  if (row.unit === 'per_call') return input * values.calls;
  if (row.unit === 'per_second') return input * values.seconds;
  if (row.unit !== 'per_1m_tokens' || (values.answer > 0 && row.output === '')) return null;
  return (input * values.tokens + Number(row.output) * values.answer) / 1e6;
}
function score([name, alias], query) {
  const n = norm(name),
    a = norm(alias);
  if (n === query || a === query) return 0;
  if (n.startsWith(query)) return 1;
  if (n.includes(query)) return 2;
  return a.includes(query) ? 3 : 4;
}
function result(row) {
  if (row.length === 6) return row;
  const [name, slug, priced] = row;
  return [name, slug, priced === undefined ? '' : `/site/${slug}/`,
    priced != null ? `${priced} 个有价模型` : '仅目录收录', `/sites/${slug}/`, '禾维详情'];
}
function search() {
  const form = $('#lookup'),
    q = form.elements.q,
    browse = $('#browse'),
    matches = $('#matches'),
    title = $('#matches h2'),
    panel = $('#matches .panel'),
    more = $('#matches .more');
  let pending,
    visible = 12,
    revision = 0;
  const anchor = (name, url) => {
    const el = document.createElement('a');
    el.textContent = name;
    el.href = url;
    return el;
  };
  function outbound(path, text) {
    const a = anchor(
      text + ' ↗',
      `https://www.hvoyai.com${path}?utm_source=apichacha&utm_medium=referral&utm_campaign=search`,
    );
    a.target = '_blank';
    a.rel = 'noopener';
    a.className = 'ext';
    return a;
  }
  async function render() {
    const rev = ++revision;
    const raw = norm(q.value);
    const query = /^(api|ai)?中转站(查询|推荐|排行)?$/.test(raw)
      ? '中转站'
      : norm(
          q.value
            .trim()
            .replace(/(?:\s+api)?\s*中转站(?:推荐|怎么样)?$|价格查询$|怎么样[？?]?$|靠谱吗[？?]?$/i, '') ||
            q.value,
        );
    const active = !!query;
    matches.hidden = !active;
    browse.hidden = active;
    if (!active) return;
    try {
      title.textContent = '正在查询…';
      panel.replaceChildren();
      more.hidden = true;
      pending ??= fetch('/assets/lookup.json').then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      });
      const data = await pending;
      if (rev !== revision) return;
      const hits = data
        .map((r) => [score(r, query), r])
        .filter(([rank]) => rank < 4)
        .sort((a, b) => a[0] - b[0]);
      title.textContent = hits.length ? `查询结果 · ${hits.length}` : '没有匹配项，试试更短的站名或型号';
      for (const [, hit] of hits.slice(0, visible)) {
        const [name, , url, info, path, action] = result(hit);
        const row = document.createElement('div');
        row.className = 'match';
        const desc = document.createElement('small');
        desc.textContent = info;
        row.append(url ? anchor(name, url) : outbound(path, name), desc, outbound(path, action));
        panel.append(row);
      }
      if (!hits.length) panel.append(outbound('/sites/', '去禾维查询完整目录'));
      more.hidden = hits.length <= visible;
    } catch {
      pending = null;
      if (rev !== revision) return;
      title.textContent = '暂时无法加载搜索，请重试或查看目录';
      panel.replaceChildren(anchor('中转站目录', '/sites/'), anchor('全部模型', '/models/'));
    }
  }
  function refresh() {
    visible = 12;
    render();
  }
  q.addEventListener('input', refresh);
  form.onsubmit = (event) => {
    event.preventDefault();
    if (!q.value.trim()) {
      q.focus();
      return;
    }
    refresh();
    matches.scrollTop = 0;
    title.tabIndex = -1;
    title.focus();
  };
  more.onclick = () => {
    visible += 20;
    render();
  };
  $('[data-clear]').onclick = () => {
    q.value = '';
    refresh();
    q.focus();
  };
  q.onkeydown = (ev) => {
    if (ev.key === 'Escape') $('[data-clear]').click();
  };
  q.value = new URLSearchParams(location.search).get('q')?.slice(0, 100) || '';
  refresh();
  for (const btn of $$('[data-tab]'))
    btn.onclick = () => {
      for (const peer of $$('[data-tab]')) {
        peer.setAttribute('aria-pressed', String(peer === btn));
        $('#' + peer.dataset.tab).hidden = peer !== btn;
      }
    };
}
function estimator() {
  const body = $('.offers tbody'),
    rows = Array.from(body.rows),
    fields = $$('.fields input');
  const hint = $('#estimate-note'),
    text = hint?.textContent;
  function update() {
    const values = Object.fromEntries(fields.map((f) => [f.id, f.valueAsNumber]));
    const valid = fields.every((f) => f.validity.valid);
    if (hint) hint.textContent = valid ? text : '请填写 0 至 1 万亿之间的整数。';
    const keyed = rows.map((row) => {
      const data = row.dataset,
        amount = valid ? cost(data, values) : null;
      row.hidden =
        ($('#passed').checked && data.test !== 'pass') ||
        !!($('#unit')?.value && data.unit !== $('#unit').value);
      row.querySelector('[data-cost]').textContent =
        amount == null
          ? '—'
          : amount > 0 && amount < 0.000001
            ? '< ¥0.000001'
            : '¥' + Number(amount.toFixed(6));
      return [row, $('#sort').value === 'ms' ? (data.ms ? Number(data.ms) : Infinity) : (amount ?? Infinity)];
    });
    if ($('#sort').value !== 'default') keyed.sort((a, b) => a[1] - b[1]);
    body.replaceChildren(...keyed.map(([r]) => r));
    $('.empty').hidden = rows.some((r) => !r.hidden);
  }
  for (const el of [...fields, ...$$('#unit,#passed,#sort')]) el.addEventListener('input', update);
  update();
}
function start() {
  if ($('#lookup')) search();
  if ($('#sort')) estimator();
  const filter = $('.filter');
  if (filter)
    filter.oninput = () => {
      const rows = $$('tr[data-site]');
      for (const row of rows) row.hidden = !norm(row.dataset.site).includes(norm(filter.value));
      $('.empty').hidden = rows.some((r) => !r.hidden);
    };
  for (const btn of $$('button[data-kind]'))
    btn.onclick = () => {
      for (const peer of $$('button[data-kind]')) peer.setAttribute('aria-pressed', String(peer === btn));
      for (const row of $$('tr[data-kind]'))
        row.hidden = btn.dataset.kind !== 'all' && btn.dataset.kind !== row.dataset.kind;
    };
}
if (typeof document !== 'undefined') start();
if (typeof module !== 'undefined') module.exports = { cost, score, norm, result };
