import { NAME, SECONDS, answer, asked, signs, text } from './asked.js';
import { words } from './words.js';

const say = words(navigator.languages ?? [navigator.language]);
document.documentElement.lang = say.lang;
const at = (id) => document.getElementById(id);
const show = (id, said) => {
  at(id).textContent = said ?? '';
  at(id).hidden = !said;
};

// Out of the address bar and the history before anything else.
const question = asked(window.location.hash);
window.history.replaceState(null, '', '/');
// Made before the press: Safari shows its sheet only where nothing stands between the two.
const challenge = question && await signs(question);

function over(title, lead, back) {
  show('title', title);
  show('lead', lead);
  for (const id of ['address', 'note', 'go', 'said']) show(id);
  // The only button there may be: the browser's own way back. No address that was handed in is ever a link.
  show('back', back && window.history.length > 1 ? say.back : undefined);
}

function touch() {
  if (question.does === 'prove') {
    return navigator.credentials.get({ publicKey: { challenge, rpId: NAME, userVerification: 'required', timeout: SECONDS * 1000 } });
  }
  return navigator.credentials.create({
    publicKey: {
      challenge, rp: { id: NAME, name: 'Avibe' }, user: { id: question.user, name: question.at, displayName: question.at },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { residentKey: 'required', requireResidentKey: true, userVerification: 'required' },
      excludeCredentials: question.have.map((id) => ({ type: 'public-key', id })), attestation: 'none', timeout: SECONDS * 1000,
    },
  });
}

function ask() {
  const own = say[question.does];
  show('title', own.title);
  show('lead', own.lead);
  show('address', question.at);
  show('note', own.note);
  show('go', own.go);
  let done = false;
  const late = window.setTimeout(() => {
    if (!done) over(say.late.title, say.late.lead, true);
    done = true;
  }, SECONDS * 1000);
  at('go').addEventListener('click', async () => {
    at('go').disabled = true;
    show('said');
    try {
      const said = answer(await touch());
      if (done) return;
      done = true;
      window.clearTimeout(late);
      window.location.replace(`${question.to}#${text(new TextEncoder().encode(JSON.stringify(said)))}`);
    } catch (error) {
      if (done) return;
      at('go').disabled = false;
      show('said', error?.name === 'InvalidStateError' ? say.have : say.again);
    }
  });
}

at('back').addEventListener('click', () => window.history.back());
if (window.top !== window.self) over(say.none.title, say.none.lead);
else if (!question) over(say.none.title, say.none.lead);
else if (!window.PublicKeyCredential) over(say.old.title, say.old.lead, true);
else ask();
document.querySelector('main').hidden = false;
