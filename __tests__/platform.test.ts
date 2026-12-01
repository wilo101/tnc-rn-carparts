import {DatabaseSync} from 'node:sqlite';
import {sqliteCatalog, SqlDb} from '../src/db';
import {TestGateway} from '../src/gateway';
import {makeStore} from '../src/redux';
import {emptyData} from '../src/store';
import {PRODUCTS, setCatalog} from '../src/logic';

const nodeDb = (): SqlDb => {
  const d = new DatabaseSync(':memory:');
  return {run: (sql, p = []) => { d.prepare(sql).run(...p); }, all: (sql, p = []) => d.prepare(sql).all(...p) as any[]};
};
const sample = () => [{id: 'z1', ar: 'فلتر زيت', img: 'oil', oldPrice: 100, discountPct: 10, original: true, stock: 5, fits: ['toyota'], model: 'كورولا', cat: 'oil'}, {id: 'z2', ar: 'تيل فرامل', img: 'brake', oldPrice: 250, discountPct: 0, original: false, stock: 0, fits: ['kia'], model: 'سيراتو', cat: 'brakes'}];
test('catalogue cache round-trips products through a real SQLite table', () => {
  const db = nodeDb(); const c = sqliteCatalog(db);
  expect(c.load()).toEqual([]);
  c.save(sample());
  expect(db.all('SELECT count(*) AS n FROM product')[0].n).toBe(2);
  expect(c.load()).toEqual(sample());
  c.save([sample()[0]]); expect(c.load()).toHaveLength(1);
});
test('a failed save rolls back and keeps the previous catalogue', () => {
  const db = nodeDb(); const c = sqliteCatalog(db); c.save(sample());
  expect(() => c.save([{id: 'bad'} as any])).toThrow();
  expect(c.load()).toEqual(sample());
});
test('a cached catalogue can be loaded back into the app catalogue', () => {
  const before = PRODUCTS.slice();
  try { setCatalog(sqliteCatalog(nodeDb()).load()); expect(PRODUCTS.length).toBe(before.length); } finally { setCatalog(before as any); }
});
test('test gateway approves, declines .13, limits and is idempotent', async () => {
  const g = new TestGateway();
  const a = await g.charge({amountMinor: 2500, methodId: 's', idempotencyKey: 'a'});
  expect(a).toEqual({ok: true, ref: 'test_a'});
  expect(await g.charge({amountMinor: 1013, methodId: 's', idempotencyKey: 'b'})).toMatchObject({ok: false, code: 'declined'});
  expect(await g.charge({amountMinor: 600000, methodId: 's', idempotencyKey: 'c'})).toMatchObject({ok: false, code: 'limit'});
  expect(await g.charge({amountMinor: 1, methodId: 's', idempotencyKey: 'a'})).toEqual(a);
});
test('redux store replaces data through a dispatched action', () => {
  const {store, actions} = makeStore(emptyData());
  store.dispatch(actions.replace({...store.getState().data, seen: true}));
  expect(store.getState().data.seen).toBe(true);
});
