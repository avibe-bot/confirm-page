// SHA256SUMS holds what this page is: `write` after a change, `check` in CI, `served` against what confirm.avibe.bot hands out.
import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const site = join(root, 'site');
const files = (await readdir(site, { recursive: true, withFileTypes: true })).filter((each) => each.isFile())
  .map((each) => join(each.parentPath, each.name).slice(site.length + 1).replaceAll('\\', '/')).sort();
const line = (name, content) => `${createHash('sha256').update(content).digest('hex')}  ${name}`;
const now = `${(await Promise.all(files.map(async (name) => line(name, await readFile(join(site, name)))))).join('\n')}\n`;
const kept = join(root, 'SHA256SUMS');
const does = process.argv[2];

if (does === 'write') await writeFile(kept, now);
else if (does === 'check') {
  if (await readFile(kept, 'utf8') !== now) throw new Error('SHA256SUMS is not of this site: npm run sums');
} else if (does === 'served') {
  const headers = JSON.parse(await readFile(join(root, 'vercel.json'), 'utf8')).headers[0].headers;
  const wrong = [];
  for (const each of (await readFile(kept, 'utf8')).trim().split('\n')) {
    const name = each.slice(66);
    const response = await fetch(`https://confirm.avibe.bot/${name === 'index.html' ? '' : name}`, { cache: 'no-store', redirect: 'error' });
    if (!response.ok || line(name, Buffer.from(await response.arrayBuffer())) !== each) wrong.push(name);
    for (const { key, value } of headers) if (response.headers.get(key) !== value) wrong.push(`${name}: ${key}`);
  }
  if (wrong.length) throw new Error(`served otherwise: ${wrong.join(', ')}`);
  console.log('served as written');
} else throw new Error('write, check or served');
