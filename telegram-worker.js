// Cloudflare Worker: receives an order alert from webbuilder.ro and forwards it to Telegram.
// The bot token and chat id are NOT in this file: set them in Cloudflare as secrets
// TG_BOT (the token from @BotFather) and TG_CHAT (your chat id).
const ORIGINS = ['https://webbuilder.ro', 'https://www.webbuilder.ro'];

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const cors = { 'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0], 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Allow-Headers': 'Content-Type' };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST' || !ORIGINS.includes(origin)) return new Response('no', { status: 403, headers: cors });

    let body;
    try { body = await req.json() } catch { return new Response('bad json', { status: 400, headers: cors }) }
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
