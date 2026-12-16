import fs from 'node:fs';
import { copyStaticFiles } from './pages.mjs';
import { fileURLToPath } from 'node:url';
import {
  date,
  period,
  models,
  sites,
  full,
  measured,
  allRows,
  bySite,
  byModel,
  families,
  groups,
  counts,
  types,
  units,
  sitePath,
  modelPath,
  shortName,
  secs,
  stamp,
  money,
  siteCount,
  priced,
  distinct,
} from './data.mjs';
import {
  root,
  pages,
  e,
  write,
  page,
  link,
  out,
  detail,
  board,
  modelLink,
  siteLink,
  box,
  tags,
  intro,
  promo,
  directory,
  dateLine,
  search,
  modelTable,
  siteTable,
  modelItems,
  siteItems,
  table,
  tr,
  offers,
  status,
  queryRecords,
  note,
  modelControls,
  siteFilter,
  empty,
} from './layout.mjs';
process.chdir(fileURLToPath(new URL('..', import.meta.url)));
fs.rmSync('dist', { recursive: true, force: true });
copyStaticFiles('.', 'dist');
write('assets/lookup.json', JSON.stringify(queryRecords));
const siteParent = ['/sites/', '中转站推荐'],
  modelParent = ['/models/', '模型比价'];
const total = counts(allRows);
const facts = `${sites.length} 个中转站可查询，${measured.length} 家有逐渠道记录，覆盖 ${models.length} 个模型`;
const shortcuts = [
  ['/claude/', 'Claude'],
  ['/gpt/', 'GPT'],
  ['/gemini/', 'Gemini'],
  ['/deepseek/', 'DeepSeek'],
  ['/codex/', 'Codex'],
  ...['totokenscc', 'rightcodes']
    .map((k) => bySite.get(k))
    .filter(Boolean)
    .map((t) => [sitePath(t), t.name]),
];
const headline = 'AI 中转站查询与 API 比价';
const checkPromo = promo(
  '准备充值？先核对最近检测',
  '同一家中转站，不同模型和渠道的结果可能不同。',
  out('/detection-guide/', '去禾维看检测指南', 'check', 'cta'),
);
const pickPromo = promo(
  '想看更多中转站？',
  '在禾维 AI 查看完整排名、用户评价和站点资料。',
  out('/sites/', '查看禾维中转站排行', 'rank', 'cta'),
);
page({
  url: '/',
  title: 'API查查 - AI 中转站查询、API 中转站推荐与模型价格对比',
  desc: `${facts}。查询 Claude、GPT、Gemini、DeepSeek 等 API 价格、最近检测与近 7 日延迟，按实际用量估算费用。${date} 更新。`,
  items: modelItems(models.slice(0, 12)),
  body: `
<section class="hero"><div class="wrap"><p class="eyebrow">${headline}</p><h1>买 API 之前，<em>先查一查</em></h1><p>查中转站、比模型价格，看最近一次检测结果。</p>${search}
<div class="hot">热门查询 ${shortcuts.map(([url, n]) => link(url, n)).join('')}</div></div></section>
<div class="wrap"><!--results--><div id="browse"><div class="section-head"><div class="switch"><button data-tab="m" aria-pressed="true">模型比价</button><button data-tab="s" aria-pressed="false">中转站查询</button></div><span class="date">${dateLine}</span></div>
<div id="m"><div class="tools">${modelControls}${out('/leaderboard/', '禾维完整模型榜', 'home', 'text-action')}</div>${modelTable(models)}${note}</div>
<div id="s" hidden>${siteTable(full.slice(0, 12))}<div class="tools">${link('/sites/', `查看全部 ${full.length} 家站点档案 →`)}${out('/sites/', '禾维中转站排行', 'home')}</div></div>
<noscript>可直接打开${link('/sites/', '中转站目录')}或${link('/models/', '全部模型')}，站内搜索和筛选需要 JavaScript。</noscript></div>
${pickPromo}${directory}
${box('中转站推荐怎么看？', `<p>${facts}。站点目录的在线率不等于某一模型的成功率。先按实际使用的型号查报价，再核对具体渠道的检测时间、结果与近 7 日平均延迟。</p><p>例如，${link('/claude-code/', 'Claude Code')} 和 ${link('/codex/', 'Codex')} 用户要确认工具调用与协议支持；图片和视频用户则要确认按次、按秒还是按 token 计费。没有公开价格不代表免费。</p>${tags([link('/check/', '查中转站检测记录'), out('/APIreview.html', '看禾维人工测评', 'guide'), out('/relay-notices/', '查最新公告', 'guide')])}`)}
</div>`,
});
page({
  url: '/models/',
  title: 'AI 模型 API 价格查询与中转站比价：文本、生图、视频',
  desc: `比较 ${models.length} 个模型的 ${priced(allRows).length} 条人民币报价，区分每百万 token、每次、每秒计价。按用量估算，查看有报价的中转站及检测结果。`,
  crumb: '模型比价',
  items: modelItems(models),
  body:
    intro(
      'AI 模型 API 价格对比',
      `共 ${models.length} 个模型。选一个型号，按你的实际请求量计算各渠道费用。`,
      out('/leaderboard/', '去禾维看模型排行', 'models', 'cta'),
    ) +
    `<div class="tools">${modelControls}</div>` +
    modelTable(models) +
    note +
    directory +
    checkPromo,
});
page({
  url: '/sites/',
  title: '中转站推荐与排行：AI API 中转站在线率、延迟和报价查询',
  desc: `查看 ${full.length} 个中转站档案，对比 ToTokens、云渡、RightCode 等站点的报价覆盖、可用性和目录延迟，附禾维测评入口。`,
  crumb: '中转站推荐',
  items: siteItems(full),
  body:
    intro(
      'AI API 中转站推荐与排行',
      `按禾维目录顺序列出 ${full.length} 家站点。优先选有目标模型报价、近期检测记录和明确退款规则的渠道。`,
      out('/sites/', '禾维完整排行榜', 'rank', 'cta'),
    ) +
    `<div class="tools">${siteFilter}${link('/check/', '按检测结果筛选 →')}</div>` +
    siteTable(full) +
    empty +
    `<p class="muted">在线率与延迟是目录中的站点级数据。— 表示暂无该项数据。未找到站名？${link('/', '首页搜索')}可查 ${sites.length} 家，未建档站点直接链接禾维。</p>` +
    directory +
    checkPromo,
});
const testSort = (a, b) => (b.at || '').localeCompare(a.at || '');
const last = measured
  .map(
    (t) =>
      t.rows
        .map((r) => ({ ...r, site: t }))
        .filter((r) => r.at && r.test)
        .sort(testSort)[0],
  )
  .filter(Boolean)
  .sort(testSort);
const fails = allRows.filter((r) => r.test === 'fail').sort(testSort);
function checks(rows) {
  return table(
    ['站点', '模型 / 渠道', '检测时间（北京时间）', '平均延迟', '查看记录'],
    rows.map((r) =>
      tr([
        siteLink(r.site),
        modelLink(byModel.get(r.model)) + `<small>${e(r.channel)}</small>`,
        status(r),
        secs(r.ms),
        detail(r.site, 'checks'),
      ]),
    ),
    'checks',
  );
}
page({
  url: '/check/',
  title: '中转站检测与测评：AI API 可用性、测试时间和延迟查询',
  desc: `${date} 快照：${total.ok} 条最近检测通过、${total.fail} 条未通过、${total.unknown} 条暂无结果。查具体模型、渠道和检测时间，无需提交 API Key。`,
  crumb: '中转站检测',
  body:
    intro(
      '中转站检测与测评',
      `逐渠道最近一次检测：${total.ok} 条通过，${total.fail} 条未通过，${total.unknown} 条暂无结果。不是实时探测，无需输入 API Key。`,
      out('/detection-guide/', '禾维检测指南', 'check', 'cta'),
    ) +
    `<h2>最近未通过的渠道</h2><p>单次未通过可能由临时错误引起，不代表整个站点故障。${out('/relay-notices/', '核对禾维公告', 'check')}</p>` +
    (fails.length ? checks(fails) : '<p>本期没有未通过记录。</p>') +
    `<h2>各站最近一次有结果的检测</h2><p>每站取时间最新的一条，仅代表所列模型和渠道。平均延迟按近 7 日实际样本数加权。</p>` +
    checks(last) +
    pickPromo,
});
for (const [provider, [id, name, guide]] of families) {
  const list = models.filter((m) => m.provider === provider),
    rows = list.flatMap((m) => m.rows);
  const ordered = measured
    .map((t) => ({ t, rs: t.rows.filter((r) => list.some((m) => m.slug === r.model)) }))
    .filter((x) => x.rs.length)
    .sort((a, b) => counts(b.rs).priced - counts(a.rs).priced || counts(b.rs).ok - counts(a.rs).ok);
  const topic = `${name} 中转站推荐`;
  page({
    url: `/${id}/`,
    parent: modelParent,
    crumb: name + ' 中转站',
    title: `${topic}：${name} API 价格对比与渠道实测`,
    desc: `${siteCount(rows)} 家中转站收录 ${name} 相关渠道，${siteCount(priced(rows))} 家有公开报价。对比 ${list
      .slice(0, 3)
      .map((m) => m.name)
      .join('、')} 等型号的价格与检测记录。`,
    items: modelItems(list),
    body:
      intro(
        topic,
        `${siteCount(rows)} 家中转站收录 ${list.length} 个型号，${siteCount(priced(rows))} 家有报价。${guide}`,
        out(`/sites/provider/${provider}/`, `禾维 ${name} 排行`, 'provider', 'cta'),
      ) +
      modelTable(list) +
      note +
      `<h2>${name} API 中转站怎么选？</h2><p>先按有报价的型号数排序，同数时按通过的渠道数排序。通过、未通过、暂无结果均按渠道计数，不是成功率。</p>` +
      table(
        ['中转站', '有价型号', '通过 / 未通过 / 暂无', '核对站点'],
        ordered.map(({ t, rs }) => {
          const c = counts(rs);
          return tr([
            siteLink(t),
            c.priced,
            `${c.ok} / ${c.fail} / ${c.unknown}`,
            detail(t, 'provider_list'),
          ]);
        }),
        'sites',
      ) +
      (id === 'claude' || id === 'gpt'
        ? box(
            '用来写代码？',
            tags([
              link(
                id === 'claude' ? '/claude-code/' : '/codex/',
                id === 'claude' ? 'Claude Code 中转站' : 'Codex 中转站',
              ),
              out('/coding-plans/', '对比编程套餐', 'coding'),
            ]),
          )
        : '') +
      directory,
  });
}
for (const [id, name, p, copy] of [
  [
    'codex',
    'Codex',
    'openai',
    '先确认渠道是否支持 Responses API、流式输出和工具调用。只有 GPT 模型报价，不能证明能直接用于 Codex。',
  ],
  [
    'claude-code',
    'Claude Code',
    'anthropic',
    '先确认渠道是否支持 Messages API、工具调用和提示缓存。只提供对话接口，不一定能完成多轮文件编辑。',
  ],
]) {
  const list = models.filter((m) => m.provider === p && m.type === 'text');
  const entries = measured
    .filter((t) => t.mentions.includes(name))
    .map((t) => ({ t, rs: t.rows.filter((r) => list.some((m) => m.slug === r.model)) }))
    .filter((x) => x.rs.length);
  page({
    url: `/${id}/`,
    title: `${name} 中转站推荐与筛选：API 价格、工具兼容性和检测记录`,
    crumb: name + ' 中转站',
    parent: siteParent,
    desc: `${entries.length} 家简介提到 ${name} 且有相关模型记录的中转站。对照 API 输入输出价、渠道检测与接入前核对清单。`,
    items: siteItems(entries.map((x) => x.t)),
    body:
      intro(`${name} 中转站怎么选？`, copy, out('/coding-plans/', '禾维编程套餐对比', 'coding', 'cta')) +
      `<h2>${entries.length} 家候选中转站</h2><p>仅列站点简介提到 ${name} 且有相关文本模型记录的站点。简介由站方提供，模型检测不等于客户端兼容性实测。</p>` +
      table(
        ['中转站', '相关模型', '有价型号', '核对资料'],
        entries.map(({ t, rs }) =>
          tr([
            siteLink(t),
            [...new Set(rs.map((r) => byModel.get(r.model).name))].join('、'),
            counts(rs).priced,
            detail(t, 'coding_list'),
          ]),
        ),
        'sites',
      ) +
      `<h2>按编码模型比价</h2>` +
      modelTable(list) +
      note +
      box(
        '首次接入前怎么试？',
        `<p>先用小额余额和非敏感示例项目试一次读取、修改、运行测试的完整流程。核对请求日志中的输入、输出、缓存用量和余额差额，再决定是否长期使用。</p>${tags([link('/check/', '查渠道检测'), out('/detection-guide/', '看禾维检测说明', 'coding')])}`,
      ),
  });
}
function calculator(m) {
  const has = (u) => m.ranges.some((x) => x.unit === u);
  const field = (id, label, val) =>
    `<label>${label}<input id="${id}" type="number" min="0" max="1000000000000" step="1" value="${val}" required></label>`;
  return `<div class="calc"><h2>API 费用估算</h2><div class="fields">${has('per_1m_tokens') ? field('tokens', '输入 token', 100000) + field('answer', '输出 token', 20000) : ''}${has('per_call') ? field('calls', '调用次数', 10) : ''}${has('per_second') ? field('seconds', '生成秒数', 10) : ''}</div><p class="muted" id="estimate-note">每行只使用对应计费单位的用量。未计缓存、额外服务费或充值折扣；缺价不按零元处理。</p></div>`;
}
for (const m of models) {
  const name = shortName(m),
    c = counts(m.rows),
    group = groups[m.provider];
  const summary = `${siteCount(m.rows)} 家中转站，${m.count} 家有价。${m.lead}。最近检测 ${c.ok} 条通过、${c.fail} 条未通过、${c.unknown} 条暂无结果。`;
  const unitsSeen = [...new Set(m.ranges.map((x) => x.unit))];
  const comparisons = m.ranges
    .map(({ label, rows }) => {
      const sorted = rows.map((r) => r.input),
        i = Math.floor(sorted.length / 2);
      const median = sorted.length % 2 ? sorted[i] : (sorted[i - 1] + sorted[i]) / 2;
      return `<li><b>${e(label)}</b>：${siteCount(rows)} 家、${rows.length} 条报价${rows.length > 1 ? `，中位价 ${money(median)}，最低报价来自 ${siteLink(rows[0].site)}` : '，样本不足以判断行情'}。</li>`;
    })
    .join('');
  const sorted = [...m.ranges.flatMap((x) => x.rows), ...m.rows.filter((x) => x.input == null)];
  const related = models
    .filter((x) => x !== m && (x.provider === m.provider || x.type === m.type))
    .slice(0, 6);
  page({
    url: modelPath(m),
    parent: modelParent,
    crumb: name,
    title: `${name} 中转站价格对比与 API 费用计算（${m.count} 家有报价）`,
    desc: `${name} API 价格查询：${summary} 按渠道看单价、检测时间和近 7 日延迟。`,
    items: siteItems([...new Set(sorted.map((r) => r.site))]),
    body:
      intro(`${name} 中转站比价`, summary, board(m, 'model_top', 'cta')) +
      (comparisons ? `<ul class="summary">${comparisons}</ul>` + calculator(m) : '') +
      `<div class="tools"><h2>渠道报价与检测</h2><div class="filters">${unitsSeen.length > 1 ? `<select id="unit" aria-label="计费方式"><option value="">全部计费方式</option>${unitsSeen.map((u) => `<option value="${u}">按${units[u]}</option>`).join('')}</select>` : ''}<select id="sort" aria-label="排序"><option value="default">按单位分组 · 低价优先</option><option value="ms">延迟从低到高</option><option value="cost">预计费用从低到高</option></select><label><input type="checkbox" id="passed"> 只看通过</label></div></div>` +
      offers(sorted, 'model', true) +
      empty +
      `<p class="muted">${m.type === 'text' ? '默认按输入价排列，输出单价同为元 / 百万 token。' : '各渠道的时长、清晰度和返回数量可能不同，估算仅按主报价规格计算。'} 同名渠道可能有多条记录。日期均为北京时间。</p>` +
      promo(
        `继续核对 ${name}`,
        `对照禾维原始记录，确认渠道和模型信息后再充值。`,
        board(m, 'model_end', 'cta'),
      ) +
      box(
        '相近模型与工具',
        tags([
          ...(group ? [link(`/${group[0]}/`, group[1] + ' 中转站')] : []),
          ...related.map(modelLink),
          out('/detection-guide/', '禾维检测说明', 'model_end'),
        ]),
      ),
  });
}
const tri = (b) => (b == null ? '未说明' : b ? '目录标注支持' : '目录标注不支持');
for (const t of full) {
  const c = counts(t.rows),
    n = distinct(t.rows, (r) => r.model),
    has = t.rows.length > 0;
  const summary = has
    ? `收录 ${n} 个模型，${c.priced} 个有报价。${t.rows.length} 条渠道记录中，最近检测通过 ${c.ok} 条、未通过 ${c.fail} 条、暂无结果 ${c.unknown} 条。`
    : `本期目录有收录，但没有逐模型报价或检测记录。不能据此判断可用性。`;
  const name = t.name;
  const choices = [...new Set(t.rows.map((r) => byModel.get(r.model)))]
    .filter((m) => m.count > 1)
    .slice(0, 5);
  const comparisons = choices
    .map((m) => {
      const row = priced(t.rows.filter((r) => r.model === m.slug))[0];
      const group = m.ranges.find((g) =>
        g.rows.some(
          (x) =>
            x.site === t &&
            x.channel === row?.channel &&
            x.input === row?.input &&
            x.unit === row?.unit &&
            x.tier === row?.tier,
        ),
      );
      return `<li>${modelLink(m)}：${group ? `本渠道 ${money(row.input)} / ${units[row.unit]}${row.unit === 'per_1m_tokens' ? '（输入）' : ''}，同单位同规格 ${siteCount(group.rows)} 家，最低 ${money(group.min)}。` : `另有 ${m.count} 家提供报价。`}</li>`;
    })
    .join('');
  const fields = [
    ['目录在线率', t.uptime == null ? '暂无' : t.uptime + '%'],
    ['目录延迟', secs(t.latency)],
    ['收录的成立日期', t.established || '未说明'],
    ['支付方式', t.pay.join('、') || '未说明'],
    ['退款', tri(t.refund)],
    ['发票', tri(t.invoice)],
    ['目录用户评分', t.reviews ? `${t.rating} / 5（${t.reviews} 条）` : '暂无'],
  ];
  page({
    url: sitePath(t),
    title: `${name} 中转站怎么样？${has ? 'API 报价、检测与延迟' : '收录信息与充值前核对'}`,
    parent: siteParent,
    crumb: name,
    desc: `${name} 中转站查询：${summary} 查看支付方式、退款标注和禾维最新资料。`,
    items: modelItems([...new Set(t.rows.map((r) => byModel.get(r.model)))]),
    body:
      intro(`${name} 中转站怎么样？`, summary, detail(t, 'site_top', 'cta')) +
      `<dl>${fields.map(([k, v]) => `<div><dt>${e(k)}</dt><dd>${e(v)}</dd></div>`).join('')}</dl>` +
      (has
        ? `<h2>${e(name)} API 报价与检测</h2><p>按模型与渠道列出，点击型号查看其他站点价格。每百万 token 默认展示输入价，输出价另列。</p>` +
          offers(t.rows, 'site')
        : '') +
      (comparisons
        ? box(
            '同一模型，其他站报多少？',
            `<ul>${comparisons}</ul><p>仅对比主报价，渠道名、折扣、清晰度及上下文限制仍需核实。</p>`,
          )
        : directory) +
      box(
        `${name} 靠谱吗？`,
        `<p>${has ? `本期有 ${c.ok + c.fail} 条渠道记录带检测结果。${c.fail ? '存在未通过记录，请核对所用渠道和检测时间。' : '检测只代表当次请求。'}` : '没有可交叉验证的渠道样本，不建议仅凭目录评分判断。'} 目录中的支付和退款标注不是履约承诺。先核对同名站、公告、退款条件，再用小额请求核算余额变化。</p>${tags([detail(t, 'site_bottom'), out('/relay-notices/', '查看禾维公告', 'site_bottom'), out('/APIreview.html', '查人工测评', 'site_bottom'), link('/sites/', '对比其他中转站')])}`,
      ),
  });
}
page({
  url: '/method/',
  title: '报价、模型检测和中转站推荐的数据来源与计算方法',
  crumb: '数据说明',
  desc: `API查查 ${date} 快照，说明禾维目录、逐渠道价格、最近检测、加权延迟和模型费用估算的口径与限制。`,
  body:
    intro(
      '数据来源与计算方法',
      facts + '。本站整理禾维公开数据，不代售或经手充值。',
      out('/methodology/', '禾维数据说明', 'source', 'cta'),
    ) +
    box(
      '数据什么时候更新？',
      `<p>本期 ${date}，检测窗口 ${stamp(period.from)} 至 ${stamp(period.to)}（北京时间）。每天安排四次重建，数据未通过校验时保留上一版。报价时间和检测时间分开显示。</p><p>站点目录、模型列表和渠道明细来自禾维 AI 的公开数据。全站 ${allRows.length} 条渠道记录，${priced(allRows).length} 条有主报价。只建有逐渠道记录或有明确查询需求且有公开资料的站点页。其他站点可通过搜索进入禾维。</p>`,
    ) +
    box(
      '价格怎么算？',
      `<p>人民币报价按百万 token、次或秒分别比较。文本费用 =（输入量 × 输入单价 + 输出量 × 输出单价）÷ 1,000,000，例如输入 10 万、输出 2 万，单价分别为 2 元和 8 元，合计 0.36 元。按次和按秒只乘对应数量，缺失单价不视为免费。</p><p>每条渠道主报价计一次，区间和中位数按单位及主规格分组；偶数条取中间两价的平均值。站点数按禾维站点标识去重。输入价比例沿用数据源的比值，100% 表示与官方输入价相同。渠道最低价不代表总费用最低。</p>`,
    ) +
    box(
      '为什么检测通过不等于可靠？',
      `<p>通过或未通过反映指定渠道最近一次有记录的检测。无结果不等于失败。延迟 = 各日平均毫秒数 × 当日样本量之和 ÷ 总样本量。站点目录在线率和延迟直接引用禾维的站点级字段，不由渠道数据反推。</p><p>站点排行沿用禾维目录顺序，模型系列按有价型号覆盖排序，不接受付费置顶。站点介绍、评分和退款信息不能证明资金安全，购买前请自行确认。${out('/detection-guide/', '查看禾维检测报告解读', 'source')}</p>`,
    ),
});
write(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...pages].map((u) => `<url><loc>${root}${u}</loc><lastmod>${date}</lastmod></url>`).join('\n')}\n</urlset>\n`,
);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${root}/sitemap.xml\n`);
write(
  'llms.txt',
  `# API查查\n\n> ${date}：${facts}。来源为禾维 AI 公开数据，不保证商家信用。\n\n${[...navLinks()].map(([u, n]) => `- [${n}](${root}${u})`).join('\n')}\n`,
);
function* navLinks() {
  yield siteParent;
  yield modelParent;
  yield ['/check/', '中转站检测'];
  yield ['/method/', '数据口径'];
  yield* modelItems(models);
}
// Preserve the old 9527code URL without retaining its outdated quotes.
if (!pages.has('/site/9527codes/') && pages.has('/site/9527codefun/')) {
  const target = '/site/9527codefun/';
  write('site/9527codes/index.html', `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>9527code - API查查</title><link rel="canonical" href="${root}${target}"><meta http-equiv="refresh" content="0;url=${target}"></head><body>${link(target, '查看 9527code 最新档案')}</body></html>`);
}
write('.nojekyll', '');
console.log(`${pages.size} pages · ${date} · ${facts}`);
