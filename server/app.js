const crypto = require('crypto');
const MAX_BODY = 20000, SESSION_MS = 30 * 24 * 3600e3, LOCK_AFTER = 5, LOCK_MS = 15 * 60e3, CITIES = ['الرياض', 'جدة', 'الدمام', 'مكة المكرمة', 'المدينة المنورة'];
const scrypt = (pw, salt) => new Promise((ok, no) => crypto.scrypt(pw, salt, 64, {N: 16384, r: 8, p: 1}, (e, k) => (e ? no(e) : ok(k))));
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const price = p => Math.round((p.old_price * (100 - p.discount_pct)) / 100);
const validPhone = s => /^05\d{8}$/.test(String(s).replace(/\s/g, ''));
const validEmail = s => /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(String(s).trim()) && String(s).length <= 120;
class HttpError extends Error { constructor(code, msg) { super(msg); this.code = code; } }
const bad = m => new HttpError(400, m);

function create(db, {now = () => Date.now(), pwCost} = {}) {
  const q = (s, ...a) => db.prepare(s).get(...a), all = (s, ...a) => db.prepare(s).all(...a), run = (s, ...a) => db.prepare(s).run(...a);
  const tx = fn => { db.exec('BEGIN IMMEDIATE'); try { const r = fn(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; } };
  const pub = p => ({id: p.id, ar: p.ar, img: p.img, oldPrice: p.old_price, discountPct: p.discount_pct, price: price(p), original: !!p.original, stock: p.stock, model: p.model, cat: p.cat, fits: all('SELECT make FROM fits WHERE product_id=?', p.id).map(r => r.make)});
  const userOut = u => ({id: u.id, name: u.name, phone: u.phone, email: u.email});
  const login = u => { const token = crypto.randomBytes(32).toString('hex'); run('INSERT INTO sessions VALUES(?,?,?)', sha(token), u.id, now() + SESSION_MS); return {token, user: userOut(u)}; };
  const auth = req => {
    const h = req.headers.authorization || ''; const m = /^Bearer ([0-9a-f]{64})$/.exec(h); if (!m) throw new HttpError(401, 'سجّل الدخول أولاً.');
    const s = q('SELECT * FROM sessions WHERE token_hash=?', sha(m[1])); if (!s || s.expires < now()) throw new HttpError(401, 'انتهت الجلسة، سجّل الدخول من جديد.');
    return q('SELECT * FROM users WHERE id=?', s.user_id);
  };
  const cartOf = uid => all('SELECT c.product_id id, c.qty FROM carts c WHERE c.user_id=? ORDER BY c.rowid', uid);
  const routes = {
    'GET /health': async () => ({ok: true}),
    'GET /catalog': async () => ({makes: all('SELECT * FROM makes'), cats: all('SELECT * FROM cats'), products: all('SELECT * FROM products ORDER BY id').map(pub)}),
    'GET /products': async (req, u) => {
      const make = u.searchParams.get('make'), cat = u.searchParams.get('q') && null, term = (u.searchParams.get('q') || '').trim(), c = u.searchParams.get('cat');
      return {products: all('SELECT * FROM products ORDER BY id').map(pub).filter(p => (!make || p.fits.includes(make)) && (!c || p.cat === c) && (!term || p.ar.includes(term) || p.model.includes(term)))};
    },
    'POST /auth/register': async (req, u, b) => {
      const name = String(b.name ?? '').trim(), pw = String(b.password ?? '');
      if (name.length < 2 || name.length > 60) throw bad('اكتب اسماً من حرفين على الأقل.');
      const phone = b.phone ? String(b.phone).replace(/\s/g, '') : null, email = b.email ? String(b.email).trim().toLowerCase() : null;
      if (!phone === !email) throw bad('أدخل رقم جوال أو بريداً إلكترونياً واحداً.');
      if (phone && !validPhone(phone)) throw bad('رقم الجوال يبدأ بـ 05 ويتكون من 10 أرقام.');
      if (email && !validEmail(email)) throw bad('البريد الإلكتروني غير صحيح.');
      if (pw.length < 8 || pw.length > 100) throw bad('كلمة المرور 8 أحرف على الأقل.');
      if (phone ? q('SELECT 1 FROM users WHERE phone=?', phone) : q('SELECT 1 FROM users WHERE email=?', email)) throw new HttpError(409, 'هذا الحساب مسجّل من قبل. سجّل الدخول.');
      const salt = crypto.randomBytes(16).toString('hex'), hash = (await scrypt(pw, salt)).toString('hex');
      const r = run('INSERT INTO users(name,phone,email,salt,hash,created) VALUES(?,?,?,?,?,?)', name, phone, email, salt, hash, new Date(now()).toISOString());
      return [201, login(q('SELECT * FROM users WHERE id=?', Number(r.lastInsertRowid)))];
    },
    'POST /auth/login': async (req, u, b) => {
      const id = String(b.id ?? '').replace(/\s/g, '').toLowerCase(), pw = String(b.password ?? '');
      const user = id.includes('@') ? q('SELECT * FROM users WHERE email=?', id) : q('SELECT * FROM users WHERE phone=?', id);
      const fail = new HttpError(401, 'بيانات الدخول غير صحيحة.');
      if (!user) { await scrypt(pw.slice(0, 100), 'x'.repeat(32)); throw fail; }
      if (user.locked_until > now()) throw new HttpError(429, 'تم إيقاف المحاولات مؤقتاً. جرّب بعد قليل.');
      const ok = crypto.timingSafeEqual(await scrypt(pw.slice(0, 100), user.salt), Buffer.from(user.hash, 'hex'));
      if (!ok) { const f = user.fails + 1; run('UPDATE users SET fails=?, locked_until=? WHERE id=?', f >= LOCK_AFTER ? 0 : f, f >= LOCK_AFTER ? now() + LOCK_MS : 0, user.id); throw fail; }
      run('UPDATE users SET fails=0, locked_until=0 WHERE id=?', user.id); return login(user);
    },
    'POST /auth/logout': async req => { const m = /^Bearer ([0-9a-f]{64})$/.exec(req.headers.authorization || ''); auth(req); run('DELETE FROM sessions WHERE token_hash=?', sha(m[1])); return {ok: true}; },
    'GET /me': async req => ({user: userOut(auth(req))}),
    'GET /cart': async req => ({cart: cartOf(auth(req).id)}),
    'PUT /cart': async (req, u, b) => {
      const user = auth(req); if (!Array.isArray(b.cart) || b.cart.length > 50) throw bad('السلة غير صحيحة.');
      return tx(() => { run('DELETE FROM carts WHERE user_id=?', user.id);
        for (const l of b.cart) { const p = q('SELECT * FROM products WHERE id=?', String(l.id)); const n = l.qty;
          if (!p) throw bad('منتج غير موجود.'); if (!Number.isInteger(n) || n < 1 || n > 10) throw bad('الكمية بين 1 و 10.'); if (p.stock < n) throw bad(`المتاح من ${p.ar} ${p.stock} فقط.`);
          run('INSERT OR REPLACE INTO carts VALUES(?,?,?)', user.id, p.id, n); }
        return {cart: cartOf(user.id)}; });
    },
    'GET /favourites': async req => ({ids: all('SELECT product_id id FROM favourites WHERE user_id=?', auth(req).id).map(r => r.id)}),
    'PUT /favourites/:id': async (req, u, b, p) => { const user = auth(req); if (!q('SELECT 1 FROM products WHERE id=?', p.id)) throw new HttpError(404, 'منتج غير موجود.'); if (b.on === false) run('DELETE FROM favourites WHERE user_id=? AND product_id=?', user.id, p.id); else run('INSERT OR IGNORE INTO favourites VALUES(?,?)', user.id, p.id); return {ok: true}; },
    'GET /addresses': async req => ({addresses: all('SELECT id,label,city,line,phone FROM addresses WHERE user_id=? ORDER BY id', auth(req).id)}),
    'POST /addresses': async (req, u, b) => {
      const user = auth(req), label = String(b.label ?? '').trim(), city = String(b.city ?? ''), line = String(b.line ?? '').trim(), phone = String(b.phone ?? '').replace(/\s/g, '');
      if (label.length < 2 || label.length > 30) throw bad('اكتب اسماً للعنوان.'); if (!CITIES.includes(city)) throw bad('اختر المدينة من القائمة.');
      if (line.length < 5 || line.length > 150) throw bad('اكتب العنوان بالتفصيل (5 أحرف على الأقل).'); if (!validPhone(phone)) throw bad('رقم الجوال يبدأ بـ 05 ويتكون من 10 أرقام.');
      if (q('SELECT count(*) c FROM addresses WHERE user_id=?', user.id).c >= 5) throw bad('الحد الأقصى 5 عناوين.');
      const r = run('INSERT INTO addresses(user_id,label,city,line,phone) VALUES(?,?,?,?,?)', user.id, label, city, line, phone); return [201, {id: Number(r.lastInsertRowid)}];
    },
    'DELETE /addresses/:id': async (req, u, b, p) => { const r = run('DELETE FROM addresses WHERE id=? AND user_id=?', Number(p.id), auth(req).id); if (!r.changes) throw new HttpError(404, 'العنوان غير موجود.'); return {ok: true}; },
    'POST /orders': async (req, u, b) => {
      const user = auth(req);
      return tx(() => {
        const a = q('SELECT * FROM addresses WHERE id=? AND user_id=?', Number(b.addressId), user.id); if (!a) throw bad('اختر عنوان التوصيل.');
        if (b.method !== 'cod' && !(b.method === 'test_card' && typeof b.ref === 'string' && /^test_[A-Za-z0-9_-]{4,64}$/.test(b.ref))) throw bad('طريقة الدفع غير متاحة. المتاح: الدفع عند الاستلام أو البطاقة التجريبية.');
        const cart = cartOf(user.id); if (!cart.length) throw bad('السلة فاضية.');
        let total = 0; const lines = [];
        for (const l of cart) { const p = q('SELECT * FROM products WHERE id=?', l.id); if (p.stock < l.qty) throw new HttpError(409, `المتاح من ${p.ar} ${p.stock} فقط. عدّل السلة.`); lines.push([p, l.qty]); total += price(p) * l.qty; }
        const n = q('SELECT count(*) c FROM orders').c + 1, id = 'TNC-' + String(n).padStart(5, '0');
        run('INSERT INTO orders VALUES(?,?,?,?,?,?,?,?,?)', id, user.id, new Date(now()).toISOString(), 'received', total, b.method, a.city, a.line, a.phone);
        for (const [p, n2] of lines) { run('INSERT INTO order_lines VALUES(?,?,?,?)', id, p.id, n2, price(p)); run('UPDATE products SET stock=stock-? WHERE id=?', n2, p.id); }
        run('DELETE FROM carts WHERE user_id=?', user.id); return [201, {id, total}];
      });
    },
    'GET /orders': async req => { const user = auth(req); return {orders: all('SELECT * FROM orders WHERE user_id=? ORDER BY ts DESC, id DESC', user.id).map(o => ({id: o.id, ts: o.ts, status: o.status, total: o.total, method: o.method, city: o.city, line: o.line, phone: o.phone, lines: all('SELECT product_id id, qty, price FROM order_lines WHERE order_id=?', o.id)}))}; },
    'POST /orders/:id/cancel': async (req, u, b, p) => {
      const user = auth(req); return tx(() => { const o = q('SELECT * FROM orders WHERE id=? AND user_id=?', p.id, user.id); if (!o) throw new HttpError(404, 'الطلب غير موجود.'); if (o.status !== 'received') throw new HttpError(409, 'لا يمكن إلغاء هذا الطلب الآن.');
        all('SELECT * FROM order_lines WHERE order_id=?', o.id).forEach(l => run('UPDATE products SET stock=stock+? WHERE id=?', l.qty, l.product_id)); run("UPDATE orders SET status='cancelled' WHERE id=?", o.id); return {ok: true}; });
    },
  };
  const table = Object.entries(routes).map(([k, fn]) => { const [m, path] = k.split(' '); return {m, re: new RegExp('^' + path.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$'), fn}; });
  async function handle(req, res) {
    const send = (code, obj) => { const t = JSON.stringify(obj); res.writeHead(code, {'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'GET,POST,PUT,DELETE,OPTIONS'}); res.end(t); };
    try {
      if (req.method === 'OPTIONS') return send(204, {});
      const u = new URL(req.url, 'http://x'); let chunks = [], size = 0;
      for await (const c of req) { size += c.length; if (size > MAX_BODY) throw new HttpError(413, 'الطلب كبير.'); chunks.push(c); }
      let body = {}; if (size) { try { body = JSON.parse(Buffer.concat(chunks).toString()); } catch { throw bad('صيغة الطلب غير صحيحة.'); } if (!body || typeof body !== 'object' || Array.isArray(body)) throw bad('صيغة الطلب غير صحيحة.'); }
      const path = u.pathname.replace(/\/$/, '') || '/'; let matched = false;
      for (const r of table) { const m = r.re.exec(path); if (!m) continue; matched = true; if (r.m !== req.method) continue;
        let out = await r.fn(req, u, body, m.groups || {}); let code = 200; if (Array.isArray(out)) [code, out] = out; return send(code, out); }
      throw matched ? new HttpError(405, 'الطريقة غير مدعومة.') : new HttpError(404, 'غير موجود.');
    } catch (e) { if (e instanceof HttpError) return send(e.code, {error: e.message}); console.error(e); return send(500, {error: 'حدث خطأ في الخادم.'}); }
  }
  return {handle, db};
}
module.exports = {create};
