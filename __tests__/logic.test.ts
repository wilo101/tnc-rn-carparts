import {addToCart, byId, fmt, fmtSAR, forMake, greeting, MAX_QTY, offers, priceOf, setCatalog, PRODUCTS, search, setQty, totals, validEmail, validName, validPhone, MAKES} from '../src/logic';

test('prices come from list price and discount, rounded to whole SAR', () => {
  expect(priceOf(byId('p1')!)).toBe(1500); expect(priceOf(byId('p2')!)).toBe(4200); expect(priceOf(byId('p3')!)).toBe(504); expect(priceOf(byId('p5')!)).toBe(90);
  PRODUCTS.forEach(p => { expect(Number.isInteger(priceOf(p))).toBe(true); expect(priceOf(p)).toBeLessThanOrEqual(p.oldPrice); });
});
test('currency is text with Western digits, no glyph', () => {
  expect(fmt(1234567)).toBe('1,234,567'); expect(fmtSAR(1500)).toBe('1,500 ر.س'); expect(fmtSAR(0)).toBe('0 ر.س'); expect(fmtSAR(504)).not.toMatch(/[\uFDFC\u20C1]/);
});
test('cart: add, increase, limit by stock and max, unknown and out of stock', () => {
  let r = addToCart([], 'p1'); expect(r.cart).toEqual([{id: 'p1', qty: 1}]);
  r = addToCart(r.cart, 'p1', 2); expect(r.cart[0].qty).toBe(3);
  expect(addToCart([], 'zzz').error).toBe('unknown'); expect(addToCart([], 'p6').error).toBe('out');
  const two = addToCart([], 'p2', 2).cart; expect(addToCart(two, 'p2').error).toBe('limit'); // stock is 2
  let c = addToCart([], 'p5', MAX_QTY).cart; expect(addToCart(c, 'p5').error).toBe('limit'); c = setQty(c, 'p5', 99); expect(c[0].qty).toBe(MAX_QTY);
  expect(setQty(c, 'p5', 0)).toEqual([]);
});
test('totals: list, pay, saved and count are consistent', () => {
  const t = totals([{id: 'p1', qty: 1}, {id: 'p3', qty: 2}]);
  expect(t).toEqual({list: 1875 + 1440, pay: 1500 + 1008, saved: 1875 + 1440 - 2508, count: 3}); expect(totals([])).toEqual({list: 0, pay: 0, saved: 0, count: 0});
});
test('catalogue filters and search', () => {
  expect(forMake('all')).toHaveLength(PRODUCTS.length); forMake('bmw').forEach(p => expect(p.fits).toContain('bmw'));
  expect(search('كاوتش').map(p => p.id)).toEqual(['p1', 'p6']); expect(search('')).toHaveLength(PRODUCTS.length); expect(search('لا شيء')).toEqual([]);
  offers().forEach(p => { expect(p.discountPct).toBeGreaterThan(0); expect(p.stock).toBeGreaterThan(0); });
  expect(MAKES.every(m => m.mono.length === 1)).toBe(true);
});
test('validation: phone, email, name; greeting by hour', () => {
  expect(validPhone('0501234567')).toBe(true); expect(validPhone('05 0123 4567')).toBe(true); expect(validPhone('0601234567')).toBe(false); expect(validPhone('050123456')).toBe(false);
  expect(validEmail('a@b.co')).toBe(true); expect(validEmail('a@b')).toBe(false); expect(validName(' م ')).toBe(false); expect(validName('محمد')).toBe(true);
  expect(greeting(9)).toBe('صباح الخير'); expect(greeting(14)).toBe('أهلاً'); expect(greeting(20)).toBe('مساء الخير');
});
test('setCatalog replaces the sample list with the server list and ignores empty input', () => {
  const before = PRODUCTS.length; setCatalog([]); expect(PRODUCTS).toHaveLength(before);
  const keep = PRODUCTS.map(p => ({...p, stock: p.id === 'p1' ? 3 : p.stock})); setCatalog(keep); expect(byId('p1')!.stock).toBe(3); expect(byId('p2')!.photo).toBe(true);
});
