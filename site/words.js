// Every word of this page. Chinese where the browser asks for it first, else English.

const zh = {
  lang: 'zh-CN',
  prove: { title: '确认一台新设备', lead: '这个 Avibe 在问，是不是你本人：', note: '地址不是你的 Avibe，就不要继续。', go: '用通行密钥确认' },
  make: { title: '创建通行密钥', lead: '用来在没有其他设备的时候，为这个 Avibe 确认新设备：', note: '通行密钥存在哪里，就跟着哪里走：谁能进你的 Apple 账号或 1Password，谁也能用它确认。', go: '创建' },
  again: '没有完成，请再试一次。',
  have: '这里已经有一把这个 Avibe 的通行密钥。',
  late: { title: '时间到了', lead: '两分钟内没有完成。请回到上一页重新开始。' },
  none: { title: '这里没有要确认的', lead: '请从你的 Avibe 打开这个页面。' },
  old: { title: '这个浏览器不支持通行密钥', lead: '请换一个浏览器，或者用另一种方式确认。' },
  back: '返回',
};

const en = {
  lang: 'en',
  prove: { title: 'Confirm a new device', lead: 'This Avibe asks whether it is you:', note: 'If that is not your Avibe’s address, do not go on.', go: 'Confirm with passkey' },
  make: { title: 'Create a passkey', lead: 'To confirm new devices for this Avibe when you have no other device with you:', note: 'The passkey goes where you keep it: whoever gets into your Apple account or your 1Password can confirm with it too.', go: 'Create' },
  again: 'That did not work. Try again.',
  have: 'There is a passkey for this Avibe here already.',
  late: { title: 'Time is up', lead: 'It was not finished within two minutes. Go back and start again.' },
  none: { title: 'Nothing to confirm here', lead: 'Open this page from your Avibe.' },
  old: { title: 'This browser has no passkeys', lead: 'Use another browser, or confirm in another way.' },
  back: 'Back',
};

export function words(languages) {
  return /^zh\b/i.test(languages.find((each) => /^(zh|en)\b/i.test(each)) ?? '') ? zh : en;
}

export const all = { zh, en };
