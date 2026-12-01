const {DatabaseSync} = require('node:sqlite');
const seed = require('./seed');
function open(file = ':memory:') {
  const db = new DatabaseSync(file);
  db.exec(`PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL;
  CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT UNIQUE, email TEXT UNIQUE, salt TEXT NOT NULL, hash TEXT NOT NULL, created TEXT NOT NULL, fails INTEGER NOT NULL DEFAULT 0, locked_until INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS makes(id TEXT PRIMARY KEY, ar TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS cats(id TEXT PRIMARY KEY, ar TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS products(id TEXT PRIMARY KEY, ar TEXT NOT NULL, img TEXT NOT NULL, old_price INTEGER NOT NULL, discount_pct INTEGER NOT NULL, original INTEGER NOT NULL, stock INTEGER NOT NULL CHECK(stock>=0), model TEXT NOT NULL, cat TEXT NOT NULL REFERENCES cats(id));
  CREATE TABLE IF NOT EXISTS fits(product_id TEXT NOT NULL REFERENCES products(id), make TEXT NOT NULL REFERENCES makes(id), PRIMARY KEY(product_id, make));
  CREATE TABLE IF NOT EXISTS favourites(user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, product_id TEXT NOT NULL REFERENCES products(id), PRIMARY KEY(user_id, product_id));
  CREATE TABLE IF NOT EXISTS addresses(id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, label TEXT NOT NULL, city TEXT NOT NULL, line TEXT NOT NULL, phone TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), ts TEXT NOT NULL, status TEXT NOT NULL, total INTEGER NOT NULL, method TEXT NOT NULL, city TEXT NOT NULL, line TEXT NOT NULL, phone TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS order_lines(order_id TEXT NOT NULL REFERENCES orders(id), product_id TEXT NOT NULL, qty INTEGER NOT NULL, price INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS carts(user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, product_id TEXT NOT NULL REFERENCES products(id), qty INTEGER NOT NULL CHECK(qty>0), PRIMARY KEY(user_id, product_id));`);
  if (!db.prepare('SELECT count(*) c FROM products').get().c) {
    const im = db.prepare('INSERT INTO makes VALUES(?,?)'), ic = db.prepare('INSERT INTO cats VALUES(?,?)');
    seed.makes.forEach(m => im.run(...m)); seed.cats.forEach(c => ic.run(...c));
    const ip = db.prepare('INSERT INTO products VALUES(?,?,?,?,?,?,?,?,?)'), iff = db.prepare('INSERT INTO fits VALUES(?,?)');
    for (const [id, ar, img, old, d, orig, stock, fits, model, cat] of seed.products) { ip.run(id, ar, img, old, d, orig, stock, model, cat); fits.forEach(f => iff.run(id, f)); }
  }
  return db;
}
module.exports = {open};
