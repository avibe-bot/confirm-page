// Every word of this page. Chinese where the browser asks for it first, else English.

const zh = {
  lang: 'zh-CN',
  prove: { title: '确认这台设备', lead: '确认后，它可以打开这个 Avibe：', note: '继续之前，请核对这是你自己的 Avibe。', go: '用通行密钥确认', foot: '这一页由 avibe.bot 提供；确认结果由你自己的 Avibe 核对。' },
  count: { title: '启用通行密钥', lead: '启用后，可以用它确认这个 Avibe 的新设备：', note: '继续之前，请核对这是你自己的 Avibe。', go: '启用通行密钥', foot: '这一页由 avibe.bot 提供；确认结果由你自己的 Avibe 核对。' },
  foot: '这一页由 avibe.bot 提供。',
  back: (name) => `正在回到 ${name}…`,
  // At the computer the way back is the computer's own address, whatever stands above: this line names none.
  home: '正在回到 Avibe…',
  again: '没有完成，请再试一次。',
  late: { title: '这个请求已过期。', lead: '请回到上一页，重新开始。' },
  none: { title: '没有可以确认的 Avibe。', lead: '这一页要从你自己的 Avibe 打开。可以关掉它。' },
  old: { title: '这个浏览器不支持通行密钥。', lead: '请换一个浏览器，或者用另一种方式确认。' },
  leave: '返回上一页',
};

const en = {
  lang: 'en',
  prove: { title: 'Confirm this device', lead: 'Once confirmed, it can open this Avibe:', note: 'Before you go on, check that this is your own Avibe.', go: 'Confirm with passkey', foot: 'avibe.bot serves this page. Your own Avibe checks the result.' },
  count: { title: 'Turn on your passkey', lead: 'Once on, it can confirm new devices for this Avibe:', note: 'Before you go on, check that this is your own Avibe.', go: 'Turn on passkey', foot: 'avibe.bot serves this page. Your own Avibe checks the result.' },
  foot: 'avibe.bot serves this page.',
  back: (name) => `Going back to ${name}…`,
  home: 'Going back to Avibe…',
  again: 'That did not work. Try again.',
  late: { title: 'This request has expired.', lead: 'Go back to the previous page and start again.' },
  none: { title: 'Nothing to confirm here.', lead: 'This page has to be opened from your own Avibe. You can close it.' },
  old: { title: 'This browser has no passkeys.', lead: 'Use another browser, or confirm in another way.' },
  leave: 'Back',
};

export function words(languages) {
  return /^zh\b/i.test(languages.find((each) => /^(zh|en)\b/i.test(each)) ?? '') ? zh : en;
}

export const all = { zh, en };
