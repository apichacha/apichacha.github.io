import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkTracked, validIndex, verifyPages } from './pages.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const output = path.join(root, 'dist');
const index = JSON.parse(fs.readFileSync(path.join(output, 'assets/lookup.json')));

test('only the public index schema is allowed', () => {
  assert(validIndex(index));
  assert(!validIndex({ sites: index }));
  assert(!validIndex([['Site', 'site', [{ private: true }]]]));
  assert(!validIndex([[...index[0], 'extra']]));
});

test('reject staged snapshots anywhere in the repository', () => {
  checkTracked(['assets/lookup.json', 'scripts/build.mjs']);
  for (const file of ['data.json', 'raw/snapshot.json', 'assets/DATA.JSON', 'snapshot.tmp', 'data.json.tmp', 'channel-details.json']) {
    assert.throws(() => checkTracked([file]), /Private build input tracked/);
  }
});

test('reject private, renamed, linked and unexpected files before Pages upload', t => {
  const dir = fs.mkdtempSync(path.join(root, '.pages-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const verify = () => verifyPages(dir, ['index.html']);
  const link = path.join(dir, 'index.html');
  fs.symlinkSync('missing', link);
  assert.throws(verify, /Unexpected Pages file/);
  fs.unlinkSync(link);
  for (const body of ['/api/exports/v1/example', 'snapshot.json', JSON.stringify({ sites: [] })]) {
    fs.writeFileSync(link, body);
    assert.throws(verify, /Private data reference/);
  }
  fs.unlinkSync(link);
  for (const file of ['data.json', 'snapshot.json', 'extra.txt', 'debug.js']) {
    const target = path.join(dir, file);
    fs.writeFileSync(target, '{}');
    assert.throws(verify, /Unexpected Pages file/);
    fs.unlinkSync(target);
  }
});
