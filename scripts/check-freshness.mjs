import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { date, period, stamp } from './data.mjs';
import { root } from './layout.mjs';

function timestamps(html) {
  const match = html.match(/快照 (\d{4}-\d\d-\d\d) · 检测窗口 [\d :\-]+ 至 (\d{4}-\d\d-\d\d \d\d:\d\d)/);
  assert(match, 'Missing snapshot or measurement window');
  return match.slice(1);
}

const response = await fetch(`${root}/?check=${Date.now()}`, { signal: AbortSignal.timeout(20000) });
assert(response.ok, `Live homepage HTTP ${response.status}`);
const [liveDate, liveEnd] = timestamps(await response.text());
const built = timestamps(await readFile(new URL('../dist/index.html', import.meta.url), 'utf8'));
const end = stamp(period.to);
assert.deepEqual(built, [date, end]);
assert(date >= liveDate && end >= liveEnd, `Refusing ${date} / ${end}; live ${liveDate} / ${liveEnd}`);
const now = Date.now();
assert(date <= stamp(now).slice(0, 10) && Date.parse(period.to) <= now, 'Future snapshot');
if (now - Date.parse(period.to) > 36 * 3600000) console.warn(`::warning::Measurement window is stale: ${end}`);
console.log(`Verified ${date}, window through ${end} (UTC+8)`);
