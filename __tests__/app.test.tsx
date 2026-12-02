import React from 'react';
import renderer, {act} from 'react-test-renderer';
import {Shell} from '../App';
import {emptyData, Provider, useApp} from '../src/store';

const mem: Record<string, string> = {};
const storage = {getItem: async (k: string) => mem[k] ?? null, setItem: async (k: string, v: string) => {mem[k] = v;}};

type Call = {method: string; path: string; body: any};
function fakeFetch(handlers: Record<string, (b: any) => [number, any]> = {}) {
  const calls: Call[] = [];
  const f: any = async (url: string, init: any) => {
    const path = url.replace(/^https?:\/\/[^/]+/, ''); const body = init.body ? JSON.parse(init.body) : undefined; calls.push({method: init.method, path, body});
    const h = handlers[`${init.method} ${path}`]; const [status, json] = h ? h(body) : path === '/catalog' ? [200, {products: []}] : [404, {error: 'x'}];
    return {status, json: async () => json};
  };
  f.calls = calls; return f;
}
beforeEach(() => { Object.keys(mem).forEach(k => delete mem[k]); });
const texts = (t: renderer.ReactTestRenderer) => JSON.stringify(t.toJSON());
const mount = async (initial: any, route: any[], f: any = fakeFetch()) => { let t!: renderer.ReactTestRenderer; await act(async () => { t = renderer.create(<Provider storage={storage} secrets={{get: async () => null, set: async () => {}}} initial={initial} fetchImpl={f}><Shell initial={route} /></Provider>); }); return t; };
const press = async (t: renderer.ReactTestRenderer, label: string) => { const n = t.root.findAll(x => x.props.accessibilityLabel === label && typeof x.props.onPress === 'function')[0]; await act(async () => { n.props.onPress(); }); };
const user = {name: 'محمد', via: 'phone' as const, contact: '0501234567'};
const signed = {...emptyData(), user, token: 't', seen: true, server: 'http://127.0.0.1:8787'};
const ADDR = {id: 1, label: 'البيت', city: 'الرياض', line: 'حي النرجس شارع 5', phone: '0555555555'};
const type = async (t: renderer.ReactTestRenderer, label: string, v: string) => { await act(async () => { t.root.findAll(x => x.props.accessibilityLabel === label && typeof x.props.onChangeText === 'function')[0].props.onChangeText(v); }); };

test('home shows RTL sections and the four-tab nav, with no study or simulation copy', async () => {
  const t = await mount(signed, [{n: 'home'}]); const s = texts(t);
  expect(s).toContain('خصومات الأسبوع'); expect(s).toContain('اختر ماركة سيارتك'); expect(s).not.toContain('الدراسة'); expect(s).not.toContain('محاكاة محلية');
  ['الرئيسية', 'الأقسام', 'السلة', 'حسابي'].forEach(l => expect(t.root.findAll(x => x.props.accessibilityLabel === l).length).toBeGreaterThan(0));
});
test('profile has no study card and credits the designer in one line', async () => {
  const s = texts(await mount(signed, [{n: 'profile'}])); expect(s).not.toContain('عن هذه الدراسة'); expect(s).toContain('تصميم الواجهة: محمد مشهور');
});
test('add to cart goes through the server and shows its answer', async () => {
  const f = fakeFetch({'PUT /cart': b => [200, {cart: b.cart}]});
  const t = await mount(signed, [{n: 'home'}, {n: 'product', p: {id: 'p3'}}], f); await press(t, 'أضف إلى السلة');
  expect(texts(t)).toContain('تمت الإضافة إلى السلة'); expect(f.calls.find((c: Call) => c.path === '/cart' && c.method === 'PUT').body.cart).toEqual([{id: 'p3', qty: 1}]);
});
test('server refusal is shown, and a dead server says it cannot connect', async () => {
  const f = fakeFetch({'PUT /cart': () => [400, {error: 'المتاح من ردياتير 1 فقط.'}]});
  let t = await mount(signed, [{n: 'home'}, {n: 'product', p: {id: 'p3'}}], f); await press(t, 'أضف إلى السلة'); expect(texts(t)).toContain('المتاح من ردياتير 1 فقط.');
  const down: any = async () => { throw new Error('net'); };
  t = await mount(signed, [{n: 'home'}, {n: 'product', p: {id: 'p3'}}], down); await press(t, 'أضف إلى السلة'); expect(texts(t)).toContain('تعذّر الاتصال بالخادم');
});
test('signed-out add asks to sign in without calling the server', async () => {
  const f = fakeFetch(); const t = await mount({...signed, token: null, user: null}, [{n: 'home'}, {n: 'product', p: {id: 'p3'}}], f); await press(t, 'أضف إلى السلة');
  expect(texts(t)).toContain('سجّل الدخول أولاً'); expect(f.calls.filter((c: Call) => c.method === 'PUT')).toHaveLength(0);
});
test('checkout needs an address, then places the order and shows the honest receipt', async () => {
  const f = fakeFetch({'POST /orders': b => [201, {id: 'TNC-00001', total: 1500}], 'GET /orders': () => [200, {orders: [{id: 'TNC-00001', ts: '2026-11-29T10:00:00Z', status: 'received', total: 1500, method: 'cod', city: 'الرياض', line: ADDR.line, phone: ADDR.phone, lines: [{id: 'p1', qty: 1, price: 1500}]}]}]});
  let t = await mount({...signed, cart: [{id: 'p1', qty: 1}]}, [{n: 'cart'}], f); await press(t, 'تأكيد الطلب'); expect(texts(t)).toContain('أضف عنوان التوصيل أولاً'); expect(f.calls.filter((c: Call) => c.path === '/orders' && c.method === 'POST')).toHaveLength(0);
  expect(texts(t)).toContain('الدفع بالبطاقة الحقيقية غير متاح'); expect(texts(t)).toContain('1,500 ر.س');
  t = await mount({...signed, cart: [{id: 'p1', qty: 1}], addresses: [ADDR]}, [{n: 'cart'}], f); await press(t, 'تأكيد الطلب');
  const s = texts(t); expect(s).toContain('TNC-00001'); expect(s).toContain('لا يوجد تاجر حقيقي'); expect(f.calls.find((c: Call) => c.path === '/orders' && c.method === 'POST').body).toEqual({addressId: 1, method: 'cod'});
});
test('server error at checkout (stock) stays on the cart with the message', async () => {
  const f = fakeFetch({'POST /orders': () => [409, {error: 'المتاح من كتلة محرك V8 0 فقط. عدّل السلة.'}]});
  const t = await mount({...signed, cart: [{id: 'p2', qty: 1}], addresses: [ADDR]}, [{n: 'cart'}], f); await press(t, 'تأكيد الطلب'); expect(texts(t)).toContain('عدّل السلة');
});
test('orders list shows status and cancel calls the server', async () => {
  const o = {id: 'TNC-00002', ts: '2026-11-29T10:00:00Z', status: 'received', total: 504, method: 'cod', city: 'جدة', line: 'x', phone: '0555555555', lines: [{id: 'p3', qty: 1, price: 504}]};
  const f = fakeFetch({'POST /orders/TNC-00002/cancel': () => [200, {ok: true}]});
  const t = await mount({...signed, orders: [o]}, [{n: 'orders'}], f); expect(texts(t)).toContain('تم استلام الطلب'); await press(t, 'إلغاء الطلب');
  expect(f.calls.some((c: Call) => c.path === '/orders/TNC-00002/cancel')).toBe(true);
});
test('sign-up validates locally, then registers with the server and lands on home', async () => {
  const f = fakeFetch({'GET /me': () => [200, {user: {id: 1, name: 'محمد', phone: '0501234567', email: null}}], 'GET /cart': () => [200, {cart: []}], 'GET /orders': () => [200, {orders: []}], 'GET /favourites': () => [200, {ids: []}], 'GET /addresses': () => [200, {addresses: []}], 'POST /auth/register': () => [201, {token: 'a'.repeat(64), user: {id: 1, name: 'محمد', phone: '0501234567', email: null}}]});
  const t = await mount({...emptyData(), seen: true}, [{n: 'welcome'}, {n: 'signin', p: {via: 'phone'}}], f);
  await press(t, 'متابعة'); expect(texts(t)).toContain('اكتب اسمك');
  await type(t, 'الاسم', 'محمد'); await type(t, 'بيانات التواصل', '123'); await press(t, 'متابعة'); expect(texts(t)).toContain('رقم جوال سعودي صحيح');
  await type(t, 'بيانات التواصل', '0501234567'); await press(t, 'متابعة'); expect(texts(t)).toContain('كلمة المرور 8 أحرف');
  await type(t, 'كلمة المرور', 'correct-horse'); await press(t, 'متابعة'); expect(texts(t)).toContain('خصومات الأسبوع');
  expect(f.calls.find((c: Call) => c.path === '/auth/register').body).toEqual({name: 'محمد', phone: '0501234567', password: 'correct-horse'});
});
test('login shows the server error for wrong credentials', async () => {
  const f = fakeFetch({'POST /auth/login': () => [401, {error: 'بيانات الدخول غير صحيحة.'}]});
  const t = await mount({...emptyData(), seen: true}, [{n: 'welcome'}, {n: 'signin', p: {via: 'email'}}], f); await press(t, 'لدي حساب');
  await type(t, 'بيانات التواصل', 'a@b.co'); await type(t, 'كلمة المرور', 'wrong-password'); await press(t, 'متابعة'); expect(texts(t)).toContain('بيانات الدخول غير صحيحة');
});
test('Apple and Google say they are unavailable instead of pretending', async () => {
  const t = await mount(emptyData(), [{n: 'welcome'}]); await press(t, 'جوجل'); expect(texts(t)).toContain('غير متاح حالياً');
});
test('server settings reject a bad address and accept a good one', async () => {
  const f = fakeFetch({'GET /health': () => [200, {ok: true}]}); const t = await mount(emptyData(), [{n: 'welcome'}, {n: 'server'}], f);
  await type(t, 'عنوان الخادم', 'not a url'); await press(t, 'حفظ واختبار الاتصال'); expect(texts(t)).toContain('اكتب عنواناً مثل');
  await type(t, 'عنوان الخادم', 'http://192.168.1.5:8787'); await press(t, 'حفظ واختبار الاتصال'); expect(texts(t)).toContain('تم الاتصال بالخادم');
});
test('address form validates and posts', async () => {
  const f = fakeFetch({'POST /addresses': () => [201, {id: 3}], 'GET /addresses': () => [200, {addresses: [ADDR]}]});
  const t = await mount(signed, [{n: 'profile'}, {n: 'address'}], f); await press(t, 'حفظ العنوان'); expect(texts(t)).toContain('اكتب اسماً للعنوان');
  await type(t, 'اسم العنوان', 'البيت'); await type(t, 'العنوان بالتفصيل', 'حي النرجس شارع 5'); await type(t, 'جوال العنوان', '12'); await press(t, 'حفظ العنوان'); expect(texts(t)).toContain('رقم جوال سعودي صحيح');
  await type(t, 'جوال العنوان', '0555555555'); await press(t, 'حفظ العنوان'); expect(f.calls.find((c: Call) => c.path === '/addresses' && c.method === 'POST').body).toEqual({label: 'البيت', city: 'الرياض', line: 'حي النرجس شارع 5', phone: '0555555555'});
});
test('favourite toggles through the server and shows on the favourites screen', async () => {
  const f = fakeFetch({'PUT /favourites/p3': () => [200, {ok: true}]});
  let t = await mount(signed, [{n: 'home'}, {n: 'product', p: {id: 'p3'}}], f); await press(t, 'أضف إلى المفضلة'); expect(texts(t)).toContain('إزالة من المفضلة');
  Object.keys(mem).forEach(k => delete mem[k]); t = await mount({...signed, favs: ['p3']}, [{n: 'favs'}]); expect(texts(t)).toContain('ردياتير');
});
test('bell opens notifications built from orders; empty state otherwise', async () => {
  let t = await mount(signed, [{n: 'home'}]); await press(t, 'التنبيهات'); expect(texts(t)).toContain('لا توجد تنبيهات');
  const o = {id: 'TNC-00009', ts: '2026-11-29T10:00:00Z', status: 'cancelled', total: 90, method: 'cod', city: 'جدة', line: 'x', phone: '0555555555', lines: []};
  Object.keys(mem).forEach(k => delete mem[k]); t = await mount({...signed, orders: [o]}, [{n: 'home'}]); await press(t, 'التنبيهات'); expect(texts(t)).toContain('تم إلغاء الطلب TNC-00009');
});
test('car picker validates and updates the label on home', async () => {
  const t = await mount(signed, [{n: 'home'}, {n: 'car'}]); await type(t, 'اسم السيارة', 'x'); await press(t, 'حفظ'); expect(texts(t)).toContain('3 أحرف على الأقل');
  await press(t, 'كيا'); await type(t, 'اسم السيارة', 'كيا سبورتاج 2022'); await press(t, 'حفظ'); expect(texts(t)).toContain('كيا سبورتاج 2022');
});
test('price lookup finds catalogue items and says when nothing matches', async () => {
  const t = await mount(signed, [{n: 'home'}, {n: 'quote'}]); await type(t, 'اسم القطعة', 'كاوتش'); expect(texts(t)).toContain('1,500 ر.س');
  await type(t, 'اسم القطعة', 'زززز'); expect(texts(t)).toContain('لا توجد قطعة بهذا الاسم');
});
test('session token goes to the secure store and never into plain storage', async () => {
  const sec: Record<string, string | null> = {}; const plain: Record<string, string> = {};
  const st = {getItem: async (k: string) => plain[k] ?? null, setItem: async (k: string, v: string) => { plain[k] = v; }};
  const f = fakeFetch({'POST /auth/login': () => [200, {token: 'tok-secret-123', user: {name: 'م', phone: '0501234567'}}]});
  let ctx: any; const Grab = () => { ctx = useApp(); return null; };
  await act(async () => { renderer.create(<Provider storage={st as any} secrets={{get: async () => sec.t ?? null, set: async v => { sec.t = v; }}} initial={emptyData()} fetchImpl={f}><Grab /></Provider>); });
  await act(async () => { await ctx.signIn('0501234567', 'correct-horse'); });
  await act(async () => { await new Promise<void>(r => setTimeout(() => r(), 5)); });
  expect(sec.t).toBe('tok-secret-123');
  expect(Object.values(plain).join('')).not.toContain('tok-secret-123');
  await act(async () => { await ctx.signOut(); }); await act(async () => { await new Promise<void>(r => setTimeout(() => r(), 5)); });
  expect(sec.t).toBeNull();
});

test('card via the test gateway charges first, then posts a test_card order; a declined charge posts nothing', async () => {
  const f = fakeFetch({'POST /orders': b => [201, {id: 'TNC-00002', total: 1500}], 'GET /orders': () => [200, {orders: []}]});
  const t = await mount({...signed, cart: [{id: 'p1', qty: 1}], addresses: [ADDR]}, [{n: 'cart'}], f);
  await press(t, 'بطاقة (بوابة تجريبية)'); expect(texts(t)).toContain('لا يتم أي خصم حقيقي');
  await press(t, 'تأكيد الطلب');
  const body = f.calls.find((c: Call) => c.path === '/orders' && c.method === 'POST').body;
  expect(body.method).toBe('test_card'); expect(body.ref).toMatch(/^test_/);
  const f2 = fakeFetch({'POST /orders': b => [201, {id: 'x', total: 1}]});
  const decline = {mode: 'test', label: 'x', charge: async () => ({ok: false, code: 'declined', message: 'رُفضت العملية التجريبية.'})} as any;
  let t2!: renderer.ReactTestRenderer;
  await act(async () => { t2 = renderer.create(<Provider storage={storage} secrets={{get: async () => null, set: async () => {}}} initial={{...signed, cart: [{id: 'p1', qty: 1}], addresses: [ADDR]}} fetchImpl={f2} gateway={decline}><Shell initial={[{n: 'cart'}]} /></Provider>); });
  await press(t2, 'بطاقة (بوابة تجريبية)'); await press(t2, 'تأكيد الطلب');
  expect(texts(t2)).toContain('رُفضت العملية التجريبية.'); expect(f2.calls.filter((c: Call) => c.path === '/orders' && c.method === 'POST')).toHaveLength(0);
});
