const test = require('node:test'), assert = require('node:assert'), http = require('http'), {open} = require('../db'), {create} = require('../app');
let srv, base, clock = Date.parse('2026-11-29T10:00:00Z'), db;
test.before(async () => { db = open(); srv = http.createServer(create(db, {now: () => clock}).handle); await new Promise(r => srv.listen(0, '127.0.0.1', r)); base = `http://127.0.0.1:${srv.address().port}`; });
test.after(() => srv.close());
const call = async (m, p, body, tok) => { const r = await fetch(base + p, {method: m, headers: {'content-type': 'application/json', ...(tok ? {authorization: 'Bearer ' + tok} : {})}, body: body === undefined ? undefined : JSON.stringify(body)}); return {s: r.status, j: await r.json()}; };
const reg = async (phone, name = 'سعد') => (await call('POST', '/auth/register', {name, phone, password: 'correct-horse'})).j.token;
const ADDR = {label: 'البيت', city: 'الرياض', line: 'حي النرجس شارع 5', phone: '0555555555'};

test('catalogue is public and prices are computed by the server', async () => {
  const {s, j} = await call('GET', '/catalog'); assert.equal(s, 200); assert.equal(j.products.length, 6); assert.equal(j.products.find(p => p.id === 'p1').price, 1500);
  assert.deepEqual((await call('GET', '/products?make=peugeot')).j.products.map(p => p.id), ['p5']);
  assert.deepEqual((await call('GET', '/products?cat=tyres&q=17')).j.products.map(p => p.id), ['p6']);
});
test('register validates input and stores no plaintext', async () => {
  for (const b of [{name: 'a', phone: '0500000000', password: 'longenough'}, {name: 'سعد', phone: '123', password: 'longenough'}, {name: 'سعد', email: 'x', password: 'longenough'}, {name: 'سعد', phone: '0500000000', password: 'short'}, {name: 'سعد', phone: '0500000000', email: 'a@b.co', password: 'longenough'}, {name: 'سعد', password: 'longenough'}])
    assert.equal((await call('POST', '/auth/register', b)).s, 400);
  assert.equal((await call('POST', '/auth/register', 'nope')).s, 400);
  const ok = await call('POST', '/auth/register', {name: 'سعد', phone: '0501111111', password: 'correct-horse'}); assert.equal(ok.s, 201); assert.match(ok.j.token, /^[0-9a-f]{64}$/);
  assert.equal((await call('POST', '/auth/register', {name: 'سعد', phone: '0501111111', password: 'correct-horse'})).s, 409);
  const row = db.prepare('SELECT * FROM users WHERE phone=?').get('0501111111'); assert.ok(!JSON.stringify(row).includes('correct-horse')); assert.equal(row.salt.length, 32); assert.equal(row.hash.length, 128);
  const t = db.prepare('SELECT token_hash FROM sessions').all().map(r => r.token_hash); assert.ok(!t.includes(ok.j.token));
});
test('login works by phone and email, rejects wrong passwords, and locks after repeated failures', async () => {
  await call('POST', '/auth/register', {name: 'منى', email: 'Mona@Example.com', password: 'correct-horse'});
  assert.equal((await call('POST', '/auth/login', {id: 'mona@example.com', password: 'correct-horse'})).s, 200);
  assert.equal((await call('POST', '/auth/login', {id: 'nobody@example.com', password: 'x'})).s, 401);
  for (let i = 0; i < 5; i++) assert.equal((await call('POST', '/auth/login', {id: 'mona@example.com', password: 'wrong-pass'})).s, 401);
  assert.equal((await call('POST', '/auth/login', {id: 'mona@example.com', password: 'correct-horse'})).s, 429);
  clock += 16 * 60e3; assert.equal((await call('POST', '/auth/login', {id: 'mona@example.com', password: 'correct-horse'})).s, 200);
});
test('protected routes need a valid, unexpired session; logout kills it', async () => {
  for (const [m, p] of [['GET', '/me'], ['GET', '/cart'], ['GET', '/orders'], ['GET', '/addresses'], ['POST', '/orders']]) assert.equal((await call(m, p)).s, 401);
  assert.equal((await call('GET', '/me', undefined, 'f'.repeat(64))).s, 401);
  const t = await reg('0502222222'); assert.equal((await call('GET', '/me', undefined, t)).s, 200);
  assert.equal((await call('POST', '/auth/logout', {}, t)).s, 200); assert.equal((await call('GET', '/me', undefined, t)).s, 401);
  const t2 = await reg('0503333333'); clock += 31 * 24 * 3600e3; assert.equal((await call('GET', '/me', undefined, t2)).s, 401);
});
test('cart validates items and quantities against stock', async () => {
  const t = await reg('0504444444');
  assert.equal((await call('PUT', '/cart', {cart: [{id: 'zz', qty: 1}]}, t)).s, 400); assert.equal((await call('PUT', '/cart', {cart: [{id: 'p1', qty: 0}]}, t)).s, 400);
  assert.equal((await call('PUT', '/cart', {cart: [{id: 'p6', qty: 1}]}, t)).s, 400); assert.equal((await call('PUT', '/cart', {cart: [{id: 'p2', qty: 3}]}, t)).s, 400);
  const ok = await call('PUT', '/cart', {cart: [{id: 'p1', qty: 2}, {id: 'p5', qty: 1}]}, t); assert.equal(ok.s, 200); assert.equal((await call('GET', '/cart', undefined, t)).j.cart.length, 2);
});
test('order uses server prices, needs own address, decrements stock, cancels and restores', async () => {
  const t = await reg('0505555555'), other = await reg('0506666666');
  const addr = (await call('POST', '/addresses', ADDR, t)).j.id; const foreign = (await call('POST', '/addresses', ADDR, other)).j.id;
  assert.equal((await call('POST', '/orders', {addressId: addr, method: 'cod'}, t)).s, 400); // empty cart
  await call('PUT', '/cart', {cart: [{id: 'p1', qty: 2}, {id: 'p3', qty: 1}]}, t);
  assert.equal((await call('POST', '/orders', {addressId: foreign, method: 'cod'}, t)).s, 400);
  assert.equal((await call('POST', '/orders', {addressId: addr, method: 'card'}, t)).s, 400);
  assert.equal((await call('POST', '/orders', {addressId: addr, method: 'test_card'}, t)).s, 400); // test card needs a test reference
  assert.equal((await call('POST', '/orders', {addressId: addr, method: 'test_card', ref: 'live_123456'}, t)).s, 400);
  const o = await call('POST', '/orders', {addressId: addr, method: 'cod', total: 1}, t); assert.equal(o.s, 201); assert.equal(o.j.total, 1500 * 2 + 504); assert.equal((await call('GET', '/orders', undefined, t)).j.orders[0].method, 'cod');
  assert.equal((await call('GET', '/cart', undefined, t)).j.cart.length, 0);
  const stock = id => db.prepare('SELECT stock FROM products WHERE id=?').get(id).stock; assert.equal(stock('p1'), 10);
  assert.equal((await call('GET', '/orders', undefined, other)).j.orders.length, 0); // isolation
  assert.equal((await call('POST', `/orders/${o.j.id}/cancel`, {}, other)).s, 404);
  assert.equal((await call('POST', `/orders/${o.j.id}/cancel`, {}, t)).s, 200); assert.equal(stock('p1'), 12); assert.equal((await call('POST', `/orders/${o.j.id}/cancel`, {}, t)).s, 409);
});
test('stock cannot go negative when two orders race for the last units', async () => {
  const a = await reg('0507777777'), b = await reg('0508888888'); const aa = (await call('POST', '/addresses', ADDR, a)).j.id, ab = (await call('POST', '/addresses', ADDR, b)).j.id;
  await call('PUT', '/cart', {cart: [{id: 'p2', qty: 2}]}, a); await call('PUT', '/cart', {cart: [{id: 'p2', qty: 2}]}, b);
  const r = [await call('POST', '/orders', {addressId: aa, method: 'cod'}, a), await call('POST', '/orders', {addressId: ab, method: 'cod'}, b)];
  assert.deepEqual(r.map(x => x.s).sort(), [201, 409]); assert.equal(db.prepare("SELECT stock FROM products WHERE id='p2'").get().stock, 0);
});
test('addresses and favourites are per user and validated', async () => {
  const t = await reg('0509999999'), o = await reg('0500000001');
  for (const b of [{...ADDR, label: 'a'}, {...ADDR, city: 'باريس'}, {...ADDR, line: 'x'}, {...ADDR, phone: '1'}]) assert.equal((await call('POST', '/addresses', b, t)).s, 400);
  const id = (await call('POST', '/addresses', ADDR, t)).j.id; assert.equal((await call('DELETE', `/addresses/${id}`, undefined, o)).s, 404); assert.equal((await call('DELETE', `/addresses/${id}`, undefined, t)).s, 200);
  assert.equal((await call('PUT', '/favourites/p1', {}, t)).s, 200); assert.deepEqual((await call('GET', '/favourites', undefined, t)).j.ids, ['p1']); assert.deepEqual((await call('GET', '/favourites', undefined, o)).j.ids, []);
  assert.equal((await call('PUT', '/favourites/zz', {}, t)).s, 404); await call('PUT', '/favourites/p1', {on: false}, t); assert.deepEqual((await call('GET', '/favourites', undefined, t)).j.ids, []);
});
test('unknown routes, wrong methods and oversized bodies are rejected', async () => {
  assert.equal((await call('GET', '/nope')).s, 404); assert.equal((await call('DELETE', '/catalog')).s, 405);
  assert.equal((await call('POST', '/auth/login', {id: 'a', password: 'x'.repeat(30000)})).s, 413);
});
test('double submit and replay of an order create one order only', async () => {
  const t = await reg('0510000001'); const a = (await call('POST', '/addresses', ADDR, t)).j.id;
  await call('PUT', '/cart', {cart: [{id: 'p5', qty: 2}]}, t);
  const before = db.prepare('SELECT count(*) c FROM orders').get().c, stock0 = db.prepare("SELECT stock FROM products WHERE id='p5'").get().stock;
  const r = await Promise.all([call('POST', '/orders', {addressId: a, method: 'cod'}, t), call('POST', '/orders', {addressId: a, method: 'cod'}, t)]);
  assert.deepEqual(r.map(x => x.s).sort(), [201, 400]);
  assert.equal(db.prepare('SELECT count(*) c FROM orders').get().c, before + 1); assert.equal(db.prepare("SELECT stock FROM products WHERE id='p5'").get().stock, stock0 - 2);
  assert.equal((await call('POST', '/orders', {addressId: a, method: 'cod'}, t)).s, 400); // replay after success
});
test('a cancelled order cannot be cancelled again or by another user, and stock is restored once', async () => {
  const t = await reg('0510000002'), o = await reg('0510000003'); const a = (await call('POST', '/addresses', ADDR, t)).j.id;
  await call('PUT', '/cart', {cart: [{id: 'p5', qty: 3}]}, t); const s0 = db.prepare("SELECT stock FROM products WHERE id='p5'").get().stock;
  const id = (await call('POST', '/orders', {addressId: a, method: 'cod'}, t)).j.id;
  assert.equal((await call('POST', `/orders/${id}/cancel`, {}, o)).s, 404);
  const rr = await Promise.all([call('POST', `/orders/${id}/cancel`, {}, t), call('POST', `/orders/${id}/cancel`, {}, t)]);
  assert.deepEqual(rr.map(x => x.s).sort(), [200, 409]); assert.equal(db.prepare("SELECT stock FROM products WHERE id='p5'").get().stock, s0);
});
test('tokens are not accepted from another format, and login errors do not reveal whether the account exists', async () => {
  assert.equal((await call('GET', '/me', undefined, 'short')).s, 401);
  await reg('0510000004'); const a = await call('POST', '/auth/login', {id: '0510000004', password: 'nope-nope-1'}), b = await call('POST', '/auth/login', {id: '0510999999', password: 'nope-nope-1'});
  assert.equal(a.s, 401); assert.equal(b.s, 401); assert.equal(a.j.error, b.j.error);
});

test('an order paid through the client test gateway is recorded as test_card with the same server-side price', async () => {
  const t = await reg('0510000099'); const addr = (await call('POST', '/addresses', ADDR, t)).j.id;
  await call('PUT', '/cart', {cart: [{id: 'p1', qty: 1}]}, t);
  const o = await call('POST', '/orders', {addressId: addr, method: 'test_card', ref: 'test_abc123'}, t);
  assert.equal(o.s, 201); assert.equal(o.j.total, 1500);
  assert.equal((await call('GET', '/orders', undefined, t)).j.orders[0].method, 'test_card');
});
