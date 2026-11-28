// Cloudflare Worker "webbuilder-tg" (only accepts requests from webbuilder.ro).
//  POST /       {text, buttons}  -> Telegram alert to you.
//  POST /email  {doc, token}     -> order confirmation email to the customer, through Brevo.
// Secrets (set in Cloudflare, never in this file): TG_BOT, TG_CHAT, BREVO_KEY.
//
// The email route can't be used to spam strangers: it reads the order from Firestore with the
// customer's own sign-in token (Firestore rules only let them read their own orders), sends only
// to the email saved on that order, and only within 30 minutes of the order being placed.
const ORIGINS = ['https://webbuilder.ro', 'https://www.webbuilder.ro'];
const PROJECT = 'webbuilder-pro';
const FROM = { name: 'WebBuilder', email: 'webbuilder.pro18@gmail.com' };
const SITE = 'https://webbuilder.ro';
const PAY = {
  iban: 'UA473220010000026207373666957', card: '4874 0700 2104 8713',
  coins: [['BTC', 'Bitcoin', '14iCNQ93kL4k5RboTjpzZrw6htQGcBPeMQ', 'btc'], ['Gram', 'TON', 'UQDx51qCUN_QsyPpwzYoUhPYlXcucLIjcjHetr2oYZVj7Zq6', 'gram'], ['USDT', 'TON', 'UQCfAVSVZIoqr7meA8OqKe1-v1OpV3R9zW8aB5NVTb0XqMa5', 'usdt']]
};
const T = {
  en: { subj: 'Your order {id} – WebBuilder', hi: 'Hi {n},', thanks: 'Thank you for your order! We will call you within 24 hours to talk about it.', id: 'Order ID', plan: 'Plan', sum: 'Amount', how: 'How to pay', after: 'You pay after our call. Write the order ID as the payment reference.', bank: 'Bank transfer (IBAN)', card: 'Card (Monobank)', crypto: 'Crypto', net: 'network', track: 'Follow your order', q: 'Questions? Just reply to this email or write to us on WhatsApp: +40 729 552 767.', m: ' / month', y: ' / year', plans: { basic: 'Start', standard: 'Business', premium: 'Shop', video: 'Video ads' } },
  ro: { subj: 'Comanda ta {id} – WebBuilder', hi: 'Salut {n},', thanks: 'Mulțumim pentru comandă! Te sunăm în 24 de ore să vorbim despre ea.', id: 'ID comandă', plan: 'Pachet', sum: 'Sumă', how: 'Cum plătești', after: 'Plătești după discuția noastră. Scrie ID-ul comenzii ca referință a plății.', bank: 'Transfer bancar (IBAN)', card: 'Card (Monobank)', crypto: 'Crypto', net: 'rețea', track: 'Urmărește comanda', q: 'Întrebări? Răspunde la acest email sau scrie-ne pe WhatsApp: +40 729 552 767.', m: ' / lună', y: ' / an', plans: { basic: 'Start', standard: 'Business', premium: 'Magazin', video: 'Clipuri video' } },
  uk: { subj: 'Ваше замовлення {id} – WebBuilder', hi: 'Вітаємо, {n}!', thanks: 'Дякуємо за замовлення! Ми зателефонуємо вам протягом 24 годин, щоб усе обговорити.', id: 'Номер замовлення', plan: 'Тариф', sum: 'Сума', how: 'Як оплатити', after: 'Оплата після нашої розмови. Вкажіть номер замовлення як призначення платежу.', bank: 'Банківський переказ (IBAN)', card: 'Картка (Monobank)', crypto: 'Крипта', net: 'мережа', track: 'Стежити за замовленням', q: 'Питання? Просто дайте відповідь на цей лист або напишіть нам у WhatsApp: +40 729 552 767.', m: ' / міс', y: ' / рік', plans: { basic: 'Start', standard: 'Business', premium: 'Shop', video: 'Рекламні відео' } }
};
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const val = f => f ? (f.stringValue ?? f.integerValue ?? f.doubleValue ?? f.timestampValue ?? '') : '';

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const cors = { 'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0], 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type' };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST' || !ORIGINS.includes(origin)) return new Response('no', { status: 403, headers: cors });

    let body;
    try { body = await req.json() } catch { return new Response('bad json', { status: 400, headers: cors }) }
    if (new URL(req.url).pathname === '/email') return email(body, env, cors);

    const text = String(body.text || '').slice(0, 3500);
    if (!text) return new Response('empty', { status: 400, headers: cors });
    const kb = Array.isArray(body.buttons) ? body.buttons : [];
    const r = await fetch(`https://api.telegram.org/bot${env.TG_BOT}/sendMessage`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: env.TG_CHAT, text, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: { inline_keyboard: kb } })
    });
    return new Response(r.ok ? 'ok' : 'telegram error', { status: r.ok ? 200 : 502, headers: cors });
  }
};

async function email(body, env, cors) {
  const doc = String(body.doc || ''), token = String(body.token || '');
  if (!/^[A-Za-z0-9]{10,40}$/.test(doc) || !token || !env.BREVO_KEY) return new Response('bad', { status: 400, headers: cors });
  // read the order as the customer (Firestore rules decide if they may)
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/orders/${doc}`, { headers: { Authorization: 'Bearer ' + token } });
  if (!r.ok) return new Response('no order', { status: 403, headers: cors });
  const f = (await r.json()).fields || {};
  const to = val(f.customer_email), ts = Date.parse(val(f.timestamp));
  if (!to || !(Date.now() - ts < 30 * 60e3)) return new Response('too late', { status: 403, headers: cors });

  const x = T[val(f.language)] || T.en, id = val(f.order_id) || doc, name = val(f.customer_name) || '';
  const per = val(f.billing) === 'yearly' ? x.y : val(f.billing) === 'monthly' ? x.m : '';
  const amount = val(f.service_type) === 'video' ? val(f.total_local)
    : val(f.total_uah) ? Number(val(f.total_uah)).toLocaleString('uk-UA') + ' грн' + per : '€' + val(f.total_price) + per;
  const row = (k, v) => `<tr><td style="padding:8px 0;color:#6b7280;font-size:14px">${k}</td><td style="padding:8px 0;font-weight:700;font-size:15px;text-align:right">${esc(v)}</td></tr>`;
  const box = (k, v) => `<div style="background:#f5f3ff;border-radius:12px;padding:12px 14px;margin:8px 0"><div style="font-size:12px;color:#6b7280;font-weight:700;text-transform:uppercase;letter-spacing:.04em">${k}</div><div style="font-size:15px;font-weight:700;word-break:break-all;margin-top:2px">${esc(v)}</div></div>`;
  const html = `<!doctype html><html><body style="margin:0;background:#f5f3ff;font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#1e1b4b">
<div style="max-width:520px;margin:0 auto;padding:24px 16px">
 <div style="text-align:center;padding:8px 0 18px"><img src="${SITE}/apple-touch-icon.png" width="48" height="48" alt="" style="border-radius:12px"><div style="font-weight:800;font-size:18px;margin-top:6px">WebBuilder</div></div>
 <div style="background:#fff;border-radius:20px;padding:24px;border:1px solid #ece9fb">
  <p style="margin:0 0 6px;font-size:16px">${esc(x.hi.replace('{n}', name.split(' ')[0] || ''))}</p>
  <p style="margin:0 0 16px;font-size:15px;line-height:1.5;color:#374151">${x.thanks}</p>
  <table style="width:100%;border-collapse:collapse;border-top:1px solid #ece9fb;border-bottom:1px solid #ece9fb">${row(x.id, id)}${row(x.plan, x.plans[val(f.service_type)] || val(f.service_type))}${row(x.sum, amount)}</table>
  <h3 style="margin:20px 0 4px;font-size:16px">${x.how}</h3>
  <p style="margin:0 0 8px;font-size:14px;color:#6b7280;line-height:1.5">${x.after}</p>
  ${box(x.bank, PAY.iban)}${box(x.card, PAY.card)}
  <div style="font-size:12px;color:#6b7280;font-weight:700;text-transform:uppercase;letter-spacing:.04em;margin:14px 0 2px">${x.crypto}</div>
  ${PAY.coins.map(([c, n, a]) => box(`${c} · ${n} ${x.net}`, a)).join('')}
  <div style="text-align:center;margin-top:20px"><a href="${SITE}/account.html" style="display:inline-block;background:linear-gradient(135deg,#6366f1,#a855f7);color:#fff;text-decoration:none;font-weight:700;padding:13px 26px;border-radius:99px">${x.track}</a></div>
 </div>
 <p style="text-align:center;font-size:13px;color:#6b7280;line-height:1.5;margin:16px 8px">${x.q}</p>
</div></body></html>`;

  const s = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST', headers: { 'api-key': env.BREVO_KEY, 'Content-Type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({ sender: FROM, replyTo: FROM, to: [{ email: to, name: name || to }], subject: x.subj.replace('{id}', id), htmlContent: html })
  });
  return new Response(s.ok ? 'ok' : 'email error', { status: s.ok ? 200 : 502, headers: cors });
}
