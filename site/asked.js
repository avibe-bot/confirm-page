// What this page is asked, and what the passkey signs. No access to the page or the network here: tests/asked.test.mjs runs it as it is.

export const NAME = 'confirm.avibe.bot';
export const SECONDS = 120;
/** Names under avibe.bot that are no Avibe. */
const NO_AVIBE = new Set(['confirm', 'sandbox', 'www']);
const ADDRESS = /^([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)\.avibe\.bot$/;

export function text(bytes) {
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}

/** Bytes of base64, in either alphabet, or null. */
export function bytes(value) {
  try {
    return Uint8Array.from(atob(value.replaceAll('-', '+').replaceAll('_', '/')), (each) => each.charCodeAt(0));
  } catch {
    return null;
  }
}

/**
 * Reads what stands behind the "#". Anything that is not exactly a question of an Avibe is null, and then there is no button.
 * Where the answer goes is made here from the name that is shown, and never handed in.
 */
export function asked(behind) {
  const given = new URLSearchParams(behind.replace(/^#/, ''));
  const one = (name) => (given.getAll(name).length === 1 ? given.get(name) : null);
  const [does, at, raw] = [one('do'), one('at'), bytes(one('n') ?? '')];
  const match = ADDRESS.exec(at ?? '');
  if (!match || NO_AVIBE.has(match[1]) || raw?.length !== 32) return null;
  if (does === 'prove') return { does, at, raw, to: `https://${at}/new-device/passkey` };
  if (does !== 'make') return null;
  const [port, user] = [one('port') ?? '', bytes(one('user') ?? '')];
  const have = (one('have') ?? '').split(',').filter(Boolean).map(bytes);
  if (!/^[1-9]\d{0,4}$/.test(port) || Number(port) > 65535 || user?.length !== 16 || have.length > 5 || have.includes(null)) return null;
  // Made only at the computer that runs the Avibe: back to that computer itself, whatever name is shown.
  return { does, at, raw, user, have, to: `http://127.0.0.1:${port}/settings/devices/passkey` };
}

/** What the passkey signs: the word, the name that is shown, and the bytes that Avibe made for this one question. */
export async function signs({ does, at, raw }) {
  const said = new TextEncoder().encode(`avibe-confirm:v1:${does}\n${at}\n`);
  const all = new Uint8Array(said.length + raw.length);
  all.set(said);
  all.set(raw, said.length);
  return new Uint8Array(await crypto.subtle.digest('SHA-256', all));
}

/** The answer as Avibe reads it. */
export function answer(credential) {
  const { response } = credential;
  const parts = ['clientDataJSON', 'attestationObject', 'authenticatorData', 'signature', 'userHandle'];
  const said = Object.fromEntries(parts.filter((part) => response[part]?.byteLength).map((part) => [part, text(new Uint8Array(response[part]))]));
  const transports = response.getTransports?.();
  return { type: credential.type, rawId: text(new Uint8Array(credential.rawId)), response: { ...said, ...(transports && { transports }) } };
}
