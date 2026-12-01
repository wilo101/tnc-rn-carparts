// On-device SQLite catalogue cache: the last catalogue the server returned, so parts can be browsed with no connection.
// The cart, orders, addresses and favourites live on the server and are not cached here. The SQLite file is not encrypted.
// The native module is required lazily so Jest can inject Node SQLite.
type P = (string | number | null)[];
export type SqlDb = {run(sql: string, params?: P): void; all(sql: string, params?: P): Record<string, any>[]};
export type CatalogCache = {load(): any[]; save(list: any[]): void};

export function openNativeDb(): SqlDb {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const {open} = require('@op-engineering/op-sqlite');
  const db = open({name: 'tnc.db'});
  return {run: (sql, p) => { db.executeSync(sql, p); }, all: (sql, p) => (db.executeSync(sql, p).rows ?? []) as Record<string, any>[]};
}
export function sqliteCatalog(db: SqlDb): CatalogCache {
  db.run('CREATE TABLE IF NOT EXISTS product (pos INTEGER PRIMARY KEY, id TEXT NOT NULL, ar TEXT NOT NULL, old_price INTEGER NOT NULL, discount_pct INTEGER NOT NULL, stock INTEGER NOT NULL, body TEXT NOT NULL)');
  return {
    load: () => db.all('SELECT body FROM product ORDER BY pos').map(r => JSON.parse(String(r.body))),
    save(list) {
      db.run('BEGIN');
      try {
        db.run('DELETE FROM product');
        list.forEach((p, i) => db.run('INSERT INTO product (pos,id,ar,old_price,discount_pct,stock,body) VALUES (?,?,?,?,?,?,?)', [i, p.id, p.ar, p.oldPrice, p.discountPct, p.stock, JSON.stringify(p)]));
        db.run('COMMIT');
      } catch (e) { db.run('ROLLBACK'); throw e; }
    },
  };
}
