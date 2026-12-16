import fs from 'node:fs';
export const {
  date,
  window: period,
  models,
  sites,
} = JSON.parse(fs.readFileSync(new URL('../snapshot.json', import.meta.url)));
export const full = sites.filter((t) => t.rows);
export const measured = full.filter((t) => t.rows.length);
export const allRows = measured.flatMap((t) => t.rows.map((r) => ({ ...r, site: t })));
export const byModel = new Map(models.map((m) => [m.slug, m]));
export const bySite = new Map(full.map((t) => [t.slug, t]));
export const groups = {
  anthropic: [
    'claude',
    'Claude',
    'Opus、Sonnet 和 Fable 的渠道不通用。写代码时先核对模型全名和输出价，再确认工具调用与长上下文的计费规则。',
  ],
  openai: [
    'gpt',
    'GPT',
    'ChatGPT 会员与 OpenAI API 分开计费。写代码按输入和输出 token 估算；GPT Image 生图有按次和按量两种报价，不宜直接比较。',
  ],
  google: [
    'gemini',
    'Gemini',
    '查文字对话先看 Gemini 文本型号；生图查 Nano Banana，视频查 Veo。即使名称相近，预览版和正式版的渠道也可能不同。',
  ],
  deepseek: [
    'deepseek',
    'DeepSeek',
    '长文输入多，可以先对比输入单价。若主要用来生成代码或长回答，应按输出量重新计算。这里不预扣缓存命中优惠。',
  ],
  xai: [
    'grok',
    'Grok',
    'Grok 对话和 Imagine 图像、视频采用不同计价方式。按次报价要确认一次可返回几张图，按秒报价需核对实际时长。',
  ],
  zhipu: [
    'glm',
    'GLM',
    'Flash 与标准型号分别比价。先确认应用请求的模型 ID，再用同一组输入量和输出量比较不同渠道。',
  ],
  moonshot: [
    'kimi',
    'Kimi',
    '长文档问答可按每次文档输入量乘以月请求次数估算，再单独加入回答用量。缓存和长上下文阶梯价需向服务方核实。',
  ],
  bytedance: [
    'seedance',
    'Seedance',
    '豆包 Seedance 视频按秒、按次或按 token 收费。先对齐清晰度和时长，参考视频、音轨及重试可能另外计价。',
  ],
  minimax: [
    'minimax',
    'MiniMax',
    '对比视频生成先选清晰度，再按秒数估算。按次报价要确认单次时长，不能当成每秒价格。',
  ],
};
export const families = Object.entries(groups).filter(([p]) => models.some((m) => m.provider === p));
export const family = (m) => groups[m.provider]?.[1] || m.provider;
export const types = { text: '文本', image: '图片', video: '视频' };
export const units = { per_1m_tokens: '百万 token', per_call: '次', per_second: '秒' };
export const money = (v) => (v == null ? '—' : `¥${Number(v.toFixed(6))}`);
export const secs = (v) => (v == null ? '—' : `${(v / 1000).toFixed(2)} 秒`);
export const stamp = (s) =>
  s ? new Date(new Date(s).valueOf() + 8 * 3600000).toISOString().slice(0, 16).replace('T', ' ') : '—';
export const priced = (rows) => rows.filter((r) => r.input != null);
export const distinct = (rows, key) => new Set(rows.map(key)).size;
export const siteCount = (rows) => distinct(rows, (r) => r.site.slug);
export function counts(rows) {
  const ok = rows.filter((r) => r.test === 'pass').length,
    fail = rows.filter((r) => r.test === 'fail').length;
  return { ok, fail, unknown: rows.length - ok - fail, priced: distinct(priced(rows), (r) => r.model) };
}
export function ranges(rows) {
  const map = new Map();
  for (const r of priced(rows)) {
    const key = r.unit + '_' + (r.tier || '');
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(r);
  }
  return [...map.values()]
    .map((a) => {
      a.sort((a, b) => a.input - b.input);
      const { unit, tier, input: min } = a[0],
        max = a.at(-1).input;
      const label =
        (unit === 'per_1m_tokens' ? '输入 ' : '') +
        money(min) +
        (max === min ? '' : ' – ' + money(max)) +
        ' / ' +
        units[unit] +
        (tier ? ' · ' + tier : '');
      return { label, rows: a, unit, min, max };
    })
    .sort((a, b) => b.rows.length - a.rows.length);
}
export const shortName = (m) => (m.provider === 'anthropic' ? `Claude ${m.name}` : m.name);
for (const m of models) {
  m.rows = allRows.filter((r) => r.model === m.slug);
  m.ranges = ranges(m.rows);
  m.lead = m.ranges[0]?.label || '暂无公开报价';
  m.count = siteCount(priced(m.rows));
}
const priority = [
  'opus55',
  'gptimage2',
  'gpt62astra',
  'gemini4carbon',
  'deepseekv41flash',
  'sonnet55',
  'gpt62sol',
  'gemini-3-1-flash-image',
  'seedance20',
  'grok47',
  'kimik3',
  'glm53',
];
const order = (m) => (priority.includes(m.slug) ? priority.indexOf(m.slug) : 100);
models.sort((a, b) => order(a) - order(b) || b.count - a.count);
const boards = new Set(
  'opus55 gpt63astra gpt62astra gpt6astra gpt62sol deepseekv41flash gpt61sol gpt6sol gemini4carbon gemini4neon gpt61terra gptimage2 fable52 fable51 sonnet55 seedance20 doubao-seedance-2-5 grok47 glm53flash kimik3 glm53'.split(
    ' ',
  ),
);
const profiles = new Set(
  'gemini-3-1-flash-lite-image gemini-3-pro-image gemini-3-pro-image-preview gemini-2-5-flash-image gemini-3-1-flash-image nano-banana veo-3-1-fast-generate-preview veo-3-1-generate-preview gemini-nano-banana-2-1 grok-imagine-image grok-imagine-image-2-0 grok-imagine-image-quality seedance-2-0-mini gemini-omni-flash-preview minimax-h3 grok-imagine-video-1-5-lite seedance-2-0-fast gemini-omni-1-1-flash grok-imagine-video-1-5'.split(
    ' ',
  ),
);
export function destination(m) {
  if (boards.has(m.slug)) return [`/leaderboard/${m.slug}/`, '禾维模型榜'];
  if (profiles.has(m.slug)) return [`/models/${m.slug}/`, '禾维模型页'];
  return groups[m.provider]
    ? [`/sites/provider/${m.provider}/`, '禾维厂商榜']
    : ['/leaderboard/', '禾维总榜'];
}
export const modelPath = (m) => `/model/${m.slug}/`;
export const sitePath = (t) => `/site/${t.slug}/`;
export const aliases = (m) =>
  [
    m.name,
    m.slug,
    m.provider,
    family(m),
    types[m.type],
    m.provider === 'openai' ? 'chatgpt' : '',
    m.slug === 'gptimage2' ? 'image2 生图' : '',
    m.provider === 'bytedance' ? '豆包' : '',
  ].join(' ');
