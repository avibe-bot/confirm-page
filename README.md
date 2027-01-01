# confirm-page

The page at `confirm.avibe.bot`. It asks for the passkey its owner signs in to avibe.bot with, only for confirming the sign-in of a new device to an Avibe. It makes no passkey, and it has nothing to do with the Vault's sandbox and the Vault's passkey.

Public so that anyone can read what it does. `site/` is served as it lies here: no build, no variables, no server functions, no cookies, no connections, nothing from elsewhere.

## What it does

1. An Avibe opens the page with a question behind the `#`, so no server and no log sees it: what to do, that Avibe's name, and 32 random bytes good once. The page takes it out of the address bar before anything else.
2. It shows the name, large, and one button.
3. The passkey signs `SHA-256("avibe-confirm:v1:" + word + "\n" + name + "\n" + bytes)`, the word being `prove` at a device that waits, or `count` in the settings of the Avibe, where its owner turns this way on. The name that is read is the name that is signed.
4. The answer goes back behind the `#`, to one fixed place: `https://<name>/new-device/passkey` for `prove`, `https://<name>/settings/devices/passkey` for `count`, or `http://127.0.0.1:<port>/settings/devices/passkey` where that was asked at the computer that runs the Avibe. No address is ever handed in.

The Avibe itself judges the answer: the bytes are its own, unused, in time and for that browser; the name is its own; the page was not framed; the person was verified; the signature is by a public key of its owner's. The page decides nothing, and avibe.bot takes no answer that was made here for a sign-in: it was made on another page than its own.

Anything that is not exactly such a question shows a sentence and no button. The page cannot be shown inside another one.

| File | |
| --- | --- |
| `site/asked.js` | reads the question, makes what is signed and the answer; no access to the page |
| `site/page.js` | shows it, and asks the browser for the passkey |
| `site/words.js` | every word, English and Chinese |
| `site/mark.png` | Avibe's mark, the only picture |
| `vercel.json` | the headers it is served with |
| `SHA256SUMS` | what `site/` is |

## Working on it

```sh
npm ci --ignore-scripts
npx playwright install chromium
npm test          # the question and the samples; the page in a browser with a key made of software
npm run sums      # after a change in site/
npm run served    # whether confirm.avibe.bot hands out exactly this, headers included
```

`tests/signs.json` lies in the tests of [Avibe](https://github.com/avibe-bot/avibe) as well: change what is signed in both or not at all.
