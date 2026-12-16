import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';

async function download(name, key) {
  for (let attempt = 0; ; attempt++) {
    let status;
    try {
      const response = await fetch(`https://www.hvoyai.com/api/exports/v1/${name}`, {
        headers: { Authorization: `Bearer ${key}`, Accept: 'application/json' },
        redirect: 'error',
        signal: AbortSignal.timeout(45_000),
      });
      status = response.status;
      if (status !== 200 || !response.body) throw new Error();
      const chunks = [];
      let size = 0;
      for await (const chunk of response.body) {
        size += chunk.length;
        if (size > 16_000_000) throw new Error();
        chunks.push(chunk);
      }
      const text = Buffer.concat(chunks).toString('utf8');
      if (text.includes(key)) throw new Error();
      return JSON.parse(text);
    } catch {
      // Never log request details, response bodies or JSON parse errors.
      if (attempt >= 3 || (status && status < 500 && status !== 429)) {
        throw new Error(`Export ${name} failed${status ? ` (HTTP ${status})` : ''}`);
      }
      await delay(1000 * 2 ** attempt);
    }
  }
}

export async function downloadSources(key) {
  assert(key?.trim(), 'Set EXPORT_DATA_API_KEY before syncing');
  const names = ['relay-sites', 'model-leaderboards', 'relay-site-details'];
  const sources = await Promise.all(names.map((name) => download(name, key.trim())));
  // The server replaces files individually. Reject a batch split across two exports.
  const stamp = sources[0]?.generatedAt;
  assert(Number.isFinite(Date.parse(stamp)) && sources.every((s) => s?.generatedAt === stamp), 'Exports out of sync');
  return sources;
}
