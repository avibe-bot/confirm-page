import { NAME, SECONDS, answer, asked, signs, text } from './asked.js';
import { words } from './words.js';

const say = words(navigator.languages ?? [navigator.language]);
document.documentElement.lang = say.lang;
const at = (id) => document.getElementById(id);
const show = (id, said) => {
  (at(id).querySelector('span') ?? at(id)).textContent = said ?? '';
  at(id).hidden = !said;
};

// Out of the address bar and the history before anything else.
const question = asked(window.location.hash);
// Loaded again, it has no question any more. That there was one is all that stays.
const gone = !window.location.hash && window.history.state === 'asked';
window.history.replaceState(question || gone ? 'asked' : null, '', '/');
// Made before the press: Safari shows its sheet only where nothing stands between the two.
const challenge = question && await signs(question);

function over(title, lead, leave) {
  show('title', title);
  show('lead', lead);
  for (const id of ['address', 'note', 'go', 'said']) show(id);
  // The only button there may be: the browser's own way back. No address that was handed in is ever a link.
  show('leave', leave && window.history.length > 1 ? say.leave : undefined);
  show('foot', say.foot);
}

/** No key is named here, in neither case: one that is not found at home would not be found on the road either. */
const touch = () => navigator.credentials.get({ publicKey: { challenge, rpId: NAME, userVerification: 'required', timeout: SECONDS * 1000 } });

function ask() {
  const own = say[question.does];
  show('title', own.title);
  show('lead', own.lead);
  show('address', question.at);
  // A long name breaks before `.avibe.bot`.
  const dot = question.at.indexOf('.');
  at('address').replaceChildren(question.at.slice(0, dot), document.createElement('wbr'), question.at.slice(dot));
  show('note', own.note);
  show('go', own.go);
  show('foot', own.foot);
  let done = false;
  const late = window.setTimeout(() => {
    if (done) return;
    done = true;
    over(say.late.title, say.late.lead, true);
    // The button he stood on is gone: what is read out next is why.
    at('title').tabIndex = -1;
    at('title').focus();
  }, SECONDS * 1000);
  at('go').addEventListener('click', async () => {
    at('go').disabled = true;
    show('said');
    try {
      const said = answer(await touch());
      if (done) return;
      done = true;
      window.clearTimeout(late);
      show('go');
      at('said').className = 'calm';
      show('said', question.does === 'count' ? say.home : say.back(question.at));
      window.location.replace(`${question.to}#${text(new TextEncoder().encode(JSON.stringify(said)))}`);
    } catch {
      if (done) return;
      at('go').disabled = false;
      show('said', say.again);
    }
  });
}

at('leave').addEventListener('click', () => window.history.back());
if (window.top !== window.self) over(say.none.title, say.none.lead);
else if (gone) over(say.late.title, say.late.lead, true);
else if (!question) over(say.none.title, say.none.lead);
else if (!window.PublicKeyCredential) over(say.old.title, say.old.lead, true);
else ask();
document.querySelector('main').hidden = false;
