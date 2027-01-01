// The page as it is served, in a real browser with a key made of software, at avibe.bot as in life. Whatever it asks for beyond its own files is an error.
import assert from 'node:assert/strict';
import { createHash, createPrivateKey, createPublicKey, verify } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { after, before, beforeEach, afterEach, test } from 'node:test';
import { chromium } from 'playwright';

import { bytes, signs, text } from '../site/asked.js';
import { all } from '../site/words.js';

const HOME = 'https://confirm.avibe.bot';
const served = Object.fromEntries(JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8')).headers[0].headers.map(({ key, value }) => [key, value]));
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png' };
let browser, context, page, went, asked, errors, key;

before(async () => { browser = await chromium.launch(); });
after(() => browser.close());

beforeEach(async () => {
  context = await browser.newContext({ locale: 'en-US', viewport: { width: 390, height: 780 } });
  [went, asked, errors] = [[], [], []];
  await context.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    asked.push(url.href);
    if (url.origin === HOME) {
      const name = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
      const body = await readFile(new URL(`../site/${name}`, import.meta.url)).catch(() => null);
      return route.fulfill(body ? { body, headers: { ...served, 'Content-Type': types[name.split('.').pop()] ?? 'application/json' } } : { status: 404, body: '' });
    }
    return route.fulfill({ body: '<!doctype html><title>elsewhere</title>', contentType: 'text/html' });
  });
  page = await context.newPage();
  page.on('framenavigated', (frame) => { if (frame === page.mainFrame()) went.push(frame.url()); });
  page.on('console', (said) => { if (said.type() === 'error') errors.push(said.text()); });
  page.on('pageerror', (error) => errors.push(String(error)));
  const devtools = await context.newCDPSession(page);
  await devtools.send('WebAuthn.enable');
  key = { devtools, ...await devtools.send('WebAuthn.addVirtualAuthenticator', { options: {
    protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } }) };
});
afterEach(async () => {
  assert.deepEqual(errors, []);
  await context.close();
});

const raw = crypto.getRandomValues(new Uint8Array(32));
const open = (given) => page.goto(`${HOME}/#${new URLSearchParams(given)}`);
const count = { do: 'count', at: 'alex-app.avibe.bot', n: text(raw) };
const prove = { do: 'prove', at: 'alex-app.avibe.bot', n: text(raw) };
const go = (name) => page.getByRole('button', { name, exact: true });
const landed = async (at) => {
  await page.waitForURL((url) => url.href.startsWith(at));
  return JSON.parse(Buffer.from(bytes(new URL(page.url()).hash.slice(1))).toString());
};
/** The passkey of his account, as avibe.bot makes it. */
async function account() {
  await page.goto('https://avibe.bot/');
  await page.evaluate(() => navigator.credentials.create({ publicKey: {
    challenge: new Uint8Array(32), rp: { id: 'avibe.bot', name: 'avibe.bot' }, user: { id: new TextEncoder().encode('his-number'), name: 'max@example.test', displayName: 'max' },
    pubKeyCredParams: [{ type: 'public-key', alg: -7 }], authenticatorSelection: { residentKey: 'required', userVerification: 'required' } } }));
  const { credentials: [held] } = await key.devtools.send('WebAuthn.getCredentials', { authenticatorId: key.authenticatorId });
  return held;
}
const client = (said) => JSON.parse(Buffer.from(bytes(said.response.clientDataJSON)).toString());

test('asks for the passkey of his account, and brings back what it signed for this one Avibe', async () => {
  const held = await account();
  const its = createPublicKey({ key: createPrivateKey({ key: Buffer.from(held.privateKey, 'base64'), format: 'der', type: 'pkcs8' }) });
  for (const [given, back] of [[prove, 'https://alex-app.avibe.bot/new-device/passkey#'], [count, 'https://alex-app.avibe.bot/settings/devices/passkey#'],
    [{ ...count, port: '5123' }, 'http://127.0.0.1:5123/settings/devices/passkey#']]) {
    await open(given);
    await page.getByText('alex-app.avibe.bot', { exact: true }).waitFor();
    assert.equal(await page.locator('#note').textContent(), all.en[given.do].note);
    await go(all.en[given.do].go).click();
    const said = await landed(back);
    const told = client(said);
    assert.deepEqual(Object.keys(said.response).sort(), ['authenticatorData', 'clientDataJSON', 'signature'], 'nothing else of the key, and not whose it is');
    assert.deepEqual([told.type, told.origin, told.crossOrigin, told.challenge], ['webauthn.get', HOME, false, text(await signs({ does: given.do, at: given.at, raw }))]);
    const [data, sent] = [bytes(said.response.authenticatorData), bytes(said.response.clientDataJSON)];
    assert.deepEqual([Buffer.from(data.slice(0, 32)).toString('hex'), data[32] & 5], [createHash('sha256').update('avibe.bot').digest('hex'), 5]);
    assert.ok(verify('sha256', Buffer.concat([data, createHash('sha256').update(sent).digest()]), its, bytes(said.response.signature)));
  }
});

test('makes no key: the browser does not let it', async () => {
  await open(count);
  await go(all.en.count.go).waitFor();
  const tried = await page.evaluate(() => navigator.credentials.create({ publicKey: { challenge: new Uint8Array(32), rp: { id: 'avibe.bot', name: 'x' },
    user: { id: new Uint8Array(1), name: 'x', displayName: 'x' }, pubKeyCredParams: [{ type: 'public-key', alg: -7 }] } }).then(() => 'made', (error) => error.name));
  assert.equal(tried, 'NotAllowedError');
});

test('keeps the question out of the address bar and the history, and asks nobody else for anything', async () => {
  await page.goto('https://alex-app.avibe.bot/');
  await open(prove);
  await go(all.en.prove.go).waitFor();
  assert.equal(page.url(), `${HOME}/`);
  assert.deepEqual([...new Set(asked.map((each) => new URL(each).origin))].sort(), ['https://alex-app.avibe.bot', HOME]);
  assert.ok(asked.every((each) => !each.includes(text(raw))));
  assert.deepEqual([await context.cookies(), await page.evaluate(() => [localStorage.length, sessionStorage.length])], [[], [0, 0]]);
  await page.goBack();
  assert.equal(page.url(), 'https://alex-app.avibe.bot/');
});

test('has no button and no link where nothing of an Avibe is asked', async () => {
  for (const given of [{}, { ...prove, at: 'evil.example' }, { ...prove, at: '<img src=x>' }, { ...prove, n: 'x' }]) {
    await page.goto('about:blank');
    await open(given);
    await page.getByRole('heading', { name: all.en.none.title }).waitFor();
    assert.equal(await page.locator('button:visible, a').count(), 0);
    assert.equal(await page.locator('#foot').innerText(), all.en.foot);
    assert.ok(!(await page.locator('main').innerText()).includes('evil'));
  }
});

test('says so when it was not finished, and takes another press', async () => {
  await key.devtools.send('WebAuthn.setUserVerified', { authenticatorId: key.authenticatorId, isUserVerified: false });
  await open(prove);
  await go(all.en.prove.go).click();
  await page.getByRole('status').filter({ hasText: all.en.again }).waitFor();
  assert.ok(await go(all.en.prove.go).isEnabled());
  assert.equal(page.url(), `${HOME}/`);
});

test('says where it goes back to, and has no button any more', async () => {
  await account();
  const told = [];
  page.on('console', (said) => { if (said.type() === 'info') told.push(said.text()); });
  for (const [given, line] of [[prove, all.en.back('alex-app.avibe.bot')], [{ ...count, port: '5123' }, all.en.home]]) {
    await open(given);
    await go(all.en[given.do].go).waitFor();
    // Told by the page itself: it is gone before anybody could look.
    await page.evaluate(() => new MutationObserver(() => console.info(
      [...document.querySelectorAll('button')].every((each) => each.hidden) ? document.getElementById('said').textContent : '',
    )).observe(document.body, { subtree: true, childList: true, attributes: true }));
    await go(all.en[given.do].go).click();
    await landed(given.port ? 'http://127.0.0.1:5123/' : 'https://alex-app.avibe.bot/new-device/passkey#');
    assert.ok(told.includes(line), told.join('|'));
  }
});

test('is over after two minutes, and the only button is the way back', async () => {
  await page.clock.install();
  await page.goto('https://alex-app.avibe.bot/');
  await open(prove);
  await go(all.en.prove.go).waitFor();
  await page.clock.fastForward(121_000);
  await page.getByRole('heading', { name: all.en.late.title }).waitFor();
  assert.equal(await page.evaluate(() => document.activeElement.id), 'title', 'read out, for the button is gone');
  assert.deepEqual(await page.locator('button:visible').allInnerTexts(), [all.en.leave]);
  await go(all.en.leave).click();
  await page.waitForURL('https://alex-app.avibe.bot/');
});

test('loaded again it has no question any more, and says where to go', async () => {
  await page.goto('https://alex-app.avibe.bot/');
  await open(prove);
  await go(all.en.prove.go).waitFor();
  for (const _again of [1, 2]) {
    await page.reload();
    await page.getByRole('heading', { name: all.en.late.title }).waitFor();
    assert.deepEqual(await page.locator('button:visible').allInnerTexts(), [all.en.leave]);
  }
  assert.equal(await page.evaluate(() => history.state), 'asked');
  await go(all.en.leave).click();
  await page.waitForURL('https://alex-app.avibe.bot/');
});

test('is not shown inside another page', async () => {
  await context.route('https://alex-app.avibe.bot/frames', (route) => route.fulfill({ contentType: 'text/html', body: `<!doctype html><iframe src="${HOME}/#${new URLSearchParams(prove)}"></iframe>` }));
  await page.goto('https://alex-app.avibe.bot/frames');
  await page.waitForTimeout(500);
  const inside = page.frames().find((frame) => frame !== page.mainFrame());
  assert.equal(await inside.locator('#go').count(), 0);
  errors.length = 0; // The browser says that it refused.
});

test('speaks Chinese to who reads it', async () => {
  const other = await browser.newContext({ locale: 'zh-CN' });
  const own = await other.newPage();
  await own.route('**/*', async (route) => {
    const name = new URL(route.request().url()).pathname.slice(1) || 'index.html';
    await route.fulfill({ body: await readFile(new URL(`../site/${name}`, import.meta.url)), headers: { ...served, 'Content-Type': types[name.split('.').pop()] } });
  });
  await own.goto(`${HOME}/#${new URLSearchParams(prove)}`);
  await own.getByRole('button', { name: all.zh.prove.go, exact: true }).waitFor();
  assert.equal(await own.locator('html').getAttribute('lang'), 'zh-CN');
  await other.close();
});
