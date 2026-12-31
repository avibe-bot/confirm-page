import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

import { asked, bytes, signs, text } from '../site/asked.js';
import { all, words } from '../site/words.js';

const n = text(new Uint8Array(32).fill(7));
const user = text(new Uint8Array(16).fill(9));
const prove = { do: 'prove', at: 'alex-app.avibe.bot', n };
const make = { do: 'make', at: 'alex-app.avibe.bot', n, port: '5123', user };
const read = (given) => asked(`#${new URLSearchParams(given)}`);

test('a question of an Avibe goes back to that Avibe, and to one place there', () => {
  assert.equal(read(prove).to, 'https://alex-app.avibe.bot/new-device/passkey');
  assert.equal(read(make).to, 'http://127.0.0.1:5123/settings/devices/passkey');
  assert.deepEqual(read({ ...make, have: `${text(new Uint8Array(20).fill(251))},+/+/` }).have.map((each) => each.length), [20, 3]);
});

test('what is no question of an Avibe is none', () => {
  for (const at of ['', 'avibe.bot', 'a.b.avibe.bot', 'evil.example', 'alex-app.avibe.bot.evil.example', 'alex-app.avibe.bot:443', 'x@alex-app.avibe.bot',
    'alex-app.avibe.bot/', 'ALEX-app.avibe.bot', '-a-app.avibe.bot', 'confirm.avibe.bot', 'sandbox.avibe.bot', 'dl.avibe.bot',
    'docs.avibe.bot', 'api.avibe.bot', 'app.avibe.bot', '-app.avibe.bot', 'alex.avibe.bot', 'аlex-app.avibe.bot', 'alex-app.avibe.bot\n', `${'a'.repeat(60)}-app.avibe.bot`]) {
    assert.equal(read({ ...prove, at }), null, at);
  }
  for (const wrong of [{ n: '' }, { n: `${n}AA` }, { n: '%%' }, { do: 'sign' }, { do: '' }]) assert.equal(read({ ...prove, ...wrong }), null, JSON.stringify(wrong));
  for (const wrong of [{ port: '0' }, { port: '70000' }, { port: '80@evil.example' }, { port: '' }, { user: '' }, { user: n }, { have: '%%' }, { have: 'AAAA,AAAA,AAAA,AAAA,AAAA,AAAA' }]) {
    assert.equal(read({ ...make, ...wrong }), null, JSON.stringify(wrong));
  }
  assert.equal(asked(`#${new URLSearchParams(prove)}&at=evil-app.avibe.bot`), null, 'named twice');
  assert.equal(asked(''), null);
});

test('what is signed is what Avibe expects: the same samples lie in its tests', async () => {
  for (const each of JSON.parse(await readFile(new URL('signs.json', import.meta.url), 'utf8'))) {
    assert.equal(Buffer.from(await signs({ does: each.word, at: each.name, raw: bytes(each.bytes) })).toString('hex'), each.signs);
  }
});

test('both languages say the same things, and Chinese comes only where it is wanted first', () => {
  const shape = (value) => (typeof value === 'string' ? '' : Object.fromEntries(Object.keys(value).sort().map((key) => [key, shape(value[key])])));
  assert.deepEqual(shape(all.zh), shape(all.en));
  assert.deepEqual([['zh-CN'], ['zh-Hant-TW', 'en'], ['en-GB', 'zh'], ['de', 'zh'], ['de'], []].map((each) => words(each).lang), ['zh-CN', 'zh-CN', 'en', 'zh-CN', 'en', 'en']);
});
