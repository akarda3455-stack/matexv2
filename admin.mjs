import { createHmac, timingSafeEqual } from 'node:crypto';

// Credentials and signing key must be supplied as Vercel environment variables.
const cookieName = 'matex_admin';
function equal(a, b) {
    const aa = Buffer.from(String(a)), bb = Buffer.from(String(b));
    return aa.length === bb.length && timingSafeEqual(aa, bb);
}
function signature(payload, secret) { return createHmac('sha256', secret).update(payload).digest('base64url'); }
function checkToken(value, secret) {
    if (!value) return false;
    const parts = value.split('.');
    if (parts.length !== 2 || !equal(parts[1], signature(parts[0], secret))) return false;
    const expiration = Number(parts[0]);
    return Number.isSafeInteger(expiration) && expiration > Date.now() && expiration < Date.now() + 86401000;
}
export default async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    const send = (status, data) => { res.statusCode = status; res.end(JSON.stringify(data)); };
    const origin = req.headers.origin;
    if (origin) {
        try { if (new URL(origin).host !== (req.headers['x-forwarded-host'] || req.headers.host)) return send(403, { hata:'İstek reddedildi.' }); }
        catch { return send(403, { hata:'İstek reddedildi.' }); }
    }
    const secret = process.env.ADMIN_SESSION_SECRET;
    const key1 = process.env.ADMIN_KEY_1, key2 = process.env.ADMIN_KEY_2;
    if (!secret || secret.length < 32 || !key1 || !key2 || key1 === key2) return send(503, { hata:'Admin kurulumu tamamlanmamış. KURULUM.txt dosyasını inceleyin.' });
    const tokens = Object.fromEntries((req.headers.cookie || '').split(';').map(s => s.trim().split('=')));
    if (req.method === 'GET') return send(200, { admin: checkToken(tokens[cookieName], secret) });
    if (req.method !== 'POST') return send(405, { hata:'İstek kabul edilmedi.' });
    let data = req.body;
    try {
        if (data === undefined) { let s=''; for await (const c of req) { s += c; if (s.length > 4096) return send(413, { hata:'İstek çok büyük.' }); } data = JSON.parse(s); }
        else if (typeof data === 'string') data = JSON.parse(data);
    } catch { return send(400, { hata:'Geçersiz istek.' }); }
    if (data?.action === 'logout') {
        res.setHeader('Set-Cookie', `${cookieName}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`);
        return send(200, { admin:false });
    }
    if (data?.action !== 'login' || typeof data.key !== 'string' || data.key.length > 200) return send(400, { hata:'Geçersiz istek.' });
    const ok = equal(data.key, key1) || equal(data.key, key2);
    if (!ok) return send(401, { hata:'Anahtar yanlış.' });
    const exp = String(Date.now() + 8*60*60*1000);
    res.setHeader('Set-Cookie', `${cookieName}=${exp}.${signature(exp, secret)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800`);
    return send(200, { admin:true });
}
