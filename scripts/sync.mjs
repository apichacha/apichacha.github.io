// Keep only public fields needed by the site. Never execute downloaded content.
import fs from 'node:fs';
import { downloadSources } from './exports.mjs';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('..', import.meta.url)));
const args = process.argv.slice(2);
assert(!args.length || args.length === 3);
const [dir, board, details] = args.length
  ? args.map((file) => JSON.parse(fs.readFileSync(file, 'utf8')))
  : await downloadSources(process.env.EXPORT_DATA_API_KEY);
assert.equal(board.schemaVersion, 1);
assert.equal(details.schemaVersion, 1);
assert.equal(board.generatedAt, details.generatedAt);
assert.deepEqual(board.measurementWindow, details.measurementWindow);
assert(Math.abs(Date.parse(dir.generatedAt) - Date.parse(board.generatedAt)) < 3600000);
const slugOK = (s) => typeof s === 'string' && /^[a-z0-9][a-z0-9-]*$/.test(s);
const models = Object.values(board.models).map(({ slug, name, provider, modelType, offers }) => {
  assert(slugOK(slug) && name && provider && ['text', 'image', 'video'].includes(modelType) && offers.length);
  return { slug, name, provider: provider.toLowerCase(), type: modelType };
});
const ids = new Set(models.map((m) => m.slug));
const sites = dir.sites.map((t) => {
  const slug = t.url.split('/').at(-2);
  assert(slugOK(slug) && t.url === `https://www.hvoyai.com/sites/${slug}/` && t.name);
  const v = details.sites[slug];
  const base = { slug, name: t.name };
  if (!v && !['rightcodes', 'subrouterai', 'claudecntop', 'kapibalaasia', 'codexyme'].includes(slug)) return base;
  const rows = (v?.models || []).map((r) => {
    assert(ids.has(r.modelSlug) && r.currency === 'CNY' && ['pass', 'fail', null].includes(r.lastTestResult));
    const unit = r.billingUnit,
      price = r.unitPrice;
    assert(['per_1m_tokens', 'per_call', 'per_second', null].includes(unit));
    const input = unit === 'per_1m_tokens' ? (price?.input ?? null) : price;
    const output = price?.output ?? null;
    for (const n of [input, output]) assert(n === null || (unit && Number.isFinite(n) && n >= 0));
    const samples = r.latencyHistory.reduce((s, d) => s + d.sampleCount, 0);
    const ms = samples
      ? Math.round(r.latencyHistory.reduce((s, d) => s + d.avgLatencyMs * d.sampleCount, 0) / samples)
      : null;
    return {
      model: r.modelSlug,
      channel: r.channel,
      unit,
      input,
      output,
      tier: r.priceTier,
      variants: r.priceVariants?.length
        ? r.priceVariants.map((p) => [p.resolution, p.unitPriceCny])
        : undefined,
      ratio: r.officialPriceRatio?.input,
      observed: r.observedAt,
      test: r.lastTestResult,
      at: r.lastTestedAt,
      ms,
      samples,
    };
  });
  const mentions = ['Claude Code', 'Codex'].filter((k) =>
    new RegExp(k.replace(' ', '\\s*'), 'i').test(t.description),
  );
  return {
    ...base,
    rows,
    mentions,
    uptime: t.uptime,
    latency: t.latencyMs,
    rank: t.rank,
    pay: t.paymentMethods,
    refund: t.supportsRefund,
    invoice: t.supportsInvoice,
    established: t.establishedDate,
    rating: t.userRating,
    reviews: t.ratingCount,
  };
});
assert.equal(new Set(sites.map((t) => t.slug)).size, sites.length);
assert(sites.length >= 500 && models.length >= 20 && sites.filter((t) => t.rows?.length).length >= 50);
const rows = sites.flatMap((t) => t.rows || []);
for (const m of models)
  assert.equal(rows.filter((r) => r.model === m.slug).length, board.models[m.slug].offers.length, m.slug);
const snapshot = { date: dir.updatedDate, window: board.measurementWindow, models, sites };
assert(/^\d{4}-\d{2}-\d{2}$/.test(snapshot.date));
if (fs.existsSync('snapshot.json'))
  assert(snapshot.date >= JSON.parse(fs.readFileSync('snapshot.json')).date, 'source date regressed');
fs.writeFileSync('snapshot.tmp', JSON.stringify(snapshot));
fs.renameSync('snapshot.tmp', 'snapshot.json');
console.log(snapshot.date, sites.length, 'sites,', models.length, 'models,', rows.length, 'records');
