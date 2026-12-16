import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../assets/app.js';
import { queryRecords } from './layout.mjs';
import { ranges, siteCount, counts, allRows, sites } from './data.mjs';
const { cost, score, norm } = app;
const values = { tokens: 100000, answer: 20000, calls: 10, seconds: 5 };
test('separate input, output and non-token fees', () => {
  assert.equal(cost({ input: '2', output: '8', unit: 'per_1m_tokens' }, values), 0.36);
  assert.equal(cost({ input: '.2', unit: 'per_second' }, values), 1);
  assert.equal(cost({ input: '.2', unit: 'per_call' }, values), 2);
});
test('missing prices are not free', () => {
  assert.equal(cost({ input: '', unit: 'per_call' }, values), null);
  assert.equal(cost({ input: '2', output: '', unit: 'per_1m_tokens' }, values), null);
  assert.equal(cost({ input: '2', output: '', unit: 'per_1m_tokens' }, { ...values, answer: 0 }), 0.2);
});
test('normalize domains, version punctuation and brand capitalization', () => {
  assert.equal(score(['ToTokens', 'totokenscc'], norm('https://www.ToTokens.cc/')), 0);
  assert.equal(score(['Claude Opus 5.5', 'opus55'], norm('Opus 5.5')), 0);
  assert.equal(score(['RightCode', 'rightcodes'], norm('RightCode')), 0);
});
test('group by unit and resolution without dropping channels', () => {
  const rows = [
    ['per_call', 2],
    ['per_second', 1, '480p'],
    ['per_second', 5, '720p'],
    ['per_call', 1],
    ['per_call', null],
  ].map(([unit, input, tier]) => ({ unit, input, tier, site: { slug: 'same' } }));
  const result = ranges(rows);
  assert.equal(result.length, 3);
  assert.equal(result[0].min, 1);
  assert.equal(result[0].max, 2);
  assert.equal(siteCount(rows), 1);
});
test('all channel records accounted for', () => {
  const c = counts(allRows);
  assert.equal(c.ok + c.fail + c.unknown, allRows.length);
});

test('compact lookup preserves site searches, profile URLs, labels and referrals', () => {
  const records = queryRecords.slice(-sites.length);
  sites.forEach((site, i) => {
    const row = records[i];
    assert.equal(score(row, norm(site.slug)), 0);
    assert.deepEqual(app.result(row), [
      site.name, site.slug, site.rows ? `/site/${site.slug}/` : '',
      site.rows?.length ? `${counts(site.rows).priced} 个有价模型` : '仅目录收录',
      `/sites/${site.slug}/`, '禾维详情',
    ]);
  });
});
