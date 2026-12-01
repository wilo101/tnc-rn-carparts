/** Pure rules for the local parts catalogue. Money is whole SAR (integers); no real merchant, stock or payment. */
export type Make = 'toyota' | 'hyundai' | 'kia' | 'nissan' | 'bmw' | 'mercedes' | 'skoda' | 'peugeot';
export type Product = {id: string; ar: string; img: 'tyre' | 'radiator' | 'filter' | 'engine' | 'disc'; oldPrice: number; discountPct: number; original: boolean; stock: number; fits: Make[]; model: string; cat: 'engine' | 'brakes' | 'cooling' | 'tyres' | 'filters'; photo?: boolean};
export const MAKES: {id: Make; ar: string; mono: string}[] = [
  {id: 'toyota', ar: 'تويوتا', mono: 'T'}, {id: 'hyundai', ar: 'هيونداي', mono: 'H'}, {id: 'kia', ar: 'كيا', mono: 'K'}, {id: 'nissan', ar: 'نيسان', mono: 'N'},
  {id: 'bmw', ar: 'بي إم دبليو', mono: 'B'}, {id: 'mercedes', ar: 'مرسيدس', mono: 'M'}, {id: 'skoda', ar: 'سكودا', mono: 'S'}, {id: 'peugeot', ar: 'بيجو', mono: 'P'},
];
export const CATS: {id: Product['cat']; ar: string}[] = [{id: 'engine', ar: 'محركات'}, {id: 'brakes', ar: 'فرامل'}, {id: 'cooling', ar: 'تبريد'}, {id: 'tyres', ar: 'كاوتش'}, {id: 'filters', ar: 'فلاتر'}];
export const PRODUCTS: Product[] = [
  {id: 'p1', ar: 'كاوتش مقاس 18', img: 'tyre', oldPrice: 1875, discountPct: 20, original: true, stock: 12, fits: ['toyota', 'hyundai', 'kia', 'bmw', 'mercedes'], model: 'مقاس 18', cat: 'tyres'},
  {id: 'p2', ar: 'كتلة محرك V8', img: 'engine', oldPrice: 6000, discountPct: 30, original: true, stock: 2, fits: ['mercedes', 'bmw'], model: 'V8', cat: 'engine', photo: true},
  {id: 'p3', ar: 'ردياتير دورة مياه', img: 'radiator', oldPrice: 720, discountPct: 30, original: true, stock: 7, fits: ['toyota', 'hyundai', 'kia', 'nissan'], model: 'ألومنيوم', cat: 'cooling'},
  {id: 'p4', ar: 'قرص فرامل مثقب', img: 'disc', oldPrice: 900, discountPct: 15, original: true, stock: 9, fits: ['bmw', 'mercedes', 'skoda'], model: 'أمامي', cat: 'brakes', photo: true},
  {id: 'p5', ar: 'فلتر هواء', img: 'filter', oldPrice: 90, discountPct: 0, original: false, stock: 40, fits: ['toyota', 'hyundai', 'kia', 'nissan', 'peugeot'], model: 'عام', cat: 'filters'},
  {id: 'p6', ar: 'كاوتش مقاس 17', img: 'tyre', oldPrice: 1400, discountPct: 10, original: false, stock: 0, fits: ['toyota', 'nissan', 'kia'], model: 'مقاس 17', cat: 'tyres'},
];
/** Replace the bundled sample catalogue (used until the first server response) with the server's list. Photos flags stay local. */
export function setCatalog(list: any[]) {
  if (!Array.isArray(list) || !list.length) return;
  const photo = new Set(PRODUCTS.filter(p => p.photo).map(p => p.id));
  PRODUCTS.splice(0, PRODUCTS.length, ...list.map(x => ({id: x.id, ar: x.ar, img: x.img, oldPrice: x.oldPrice, discountPct: x.discountPct, original: x.original, stock: x.stock, fits: x.fits, model: x.model, cat: x.cat, photo: photo.has(x.id)} as Product)));
}
export const priceOf = (p: Product) => Math.round((p.oldPrice * (100 - p.discountPct)) / 100);
export const byId = (id: string) => PRODUCTS.find(p => p.id === id);
export const forMake = (m: Make | 'all') => (m === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.fits.includes(m)));
export const search = (q: string) => { const n = q.trim(); return n ? PRODUCTS.filter(p => p.ar.includes(n) || p.model.includes(n)) : PRODUCTS; };
export const offers = () => PRODUCTS.filter(p => p.discountPct > 0 && p.stock > 0);

export type Line = {id: string; qty: number};
export const MAX_QTY = 10;
export function addToCart(cart: Line[], id: string, qty = 1): {cart: Line[]; error?: 'unknown' | 'out' | 'limit'} {
  const p = byId(id); if (!p) return {cart, error: 'unknown'}; if (p.stock <= 0) return {cart, error: 'out'};
  const cur = cart.find(l => l.id === id)?.qty ?? 0; const next = cur + qty;
  if (next > Math.min(MAX_QTY, p.stock)) return {cart, error: 'limit'};
  return {cart: cur ? cart.map(l => (l.id === id ? {...l, qty: next} : l)) : [...cart, {id, qty}]};
}
export function setQty(cart: Line[], id: string, qty: number): Line[] {
  const p = byId(id); if (!p) return cart; if (qty <= 0) return cart.filter(l => l.id !== id);
  return cart.map(l => (l.id === id ? {...l, qty: Math.min(qty, MAX_QTY, p.stock)} : l));
}
export function totals(cart: Line[]) {
  let list = 0, pay = 0, count = 0; cart.forEach(l => { const p = byId(l.id); if (!p) return; list += p.oldPrice * l.qty; pay += priceOf(p) * l.qty; count += l.qty; });
  return {list, pay, saved: list - pay, count};
}
export type Order = {id: string; ts: string; status: 'received' | 'cancelled'; lines: {id: string; qty: number; price: number}[]; total: number; city: string; line: string; phone: string; method: string};
/** Western digits with thousands separator, currency as text: "1,500 ر.س". */
export const fmt = (n: number) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
export const fmtSAR = (n: number) => `${fmt(n)} ر.س`;
export const validPhone = (s: string) => /^05\d{8}$/.test(s.replace(/\s/g, ''));
export const validEmail = (s: string) => /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(s.trim());
export const validName = (s: string) => s.trim().length >= 2;
export const greeting = (h: number) => (h < 12 ? 'صباح الخير' : h < 18 ? 'أهلاً' : 'مساء الخير');
export const CITIES = ['الرياض', 'جدة', 'الدمام', 'مكة المكرمة', 'المدينة المنورة'];
export const STATUS_AR: Record<string, string> = {received: 'تم استلام الطلب', cancelled: 'ملغي'};
