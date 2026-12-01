import {nativeSecrets, Secrets} from './secure';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {createContext, useCallback, useContext, useEffect, useMemo, useRef} from 'react';
import {Provider as ReduxProvider, useSelector} from 'react-redux';
import {makeStore} from './redux';
import {ChargeResult, PaymentGateway, TestGateway} from './gateway';
import {CatalogCache, openNativeDb, sqliteCatalog} from './db';
import {Platform} from 'react-native';
import {cleanBase, defaultBase, FetchLike, makeApi, validBase} from './api';
import {addToCart, Line, Make, Order, setCatalog, setQty, totals} from './logic';

export const KEY = 'tnc.v2';
export type User = {name: string; via: 'phone' | 'email'; contact: string};
export type Address = {id: number; label: string; city: string; line: string; phone: string};
export type Data = {user: User | null; token: string | null; server: string; car: {make: Make; label: string}; cart: Line[]; orders: Order[]; favs: string[]; addresses: Address[]; seen: boolean};
export const emptyData = (): Data => ({user: null, token: null, server: defaultBase(Platform.OS), car: {make: 'toyota', label: 'تويوتا كورولا 2021'}, cart: [], orders: [], favs: [], addresses: [], seen: false});
type Storage = {getItem: (k: string) => Promise<string | null>; setItem: (k: string, v: string) => Promise<void>};
type Err = string | null;
type Ctx = {
  d: Data; now: Date; ready: boolean;
  signUp: (a: {name: string; via: 'phone' | 'email'; contact: string; password: string}) => Promise<Err>;
  signIn: (id: string, password: string) => Promise<Err>; signOut: () => Promise<void>; markSeen: () => void; setMake: (m: Make, label: string) => void;
  add: (id: string, q?: number) => Promise<Err>; qty: (id: string, q: number) => Promise<Err>;
  checkout: (addressId: number, method?: 'cod' | 'card') => Promise<{error?: string; id?: string}>; gatewayLabel: string; cancelOrder: (id: string) => Promise<Err>;
  addAddress: (a: Omit<Address, 'id'>) => Promise<Err>; removeAddress: (id: number) => Promise<Err>; toggleFav: (id: string) => Promise<Err>;
  setServer: (url: string) => Err; ping: () => Promise<Err>; refresh: () => Promise<Err>; reset: () => void;
};
const AppCtx = createContext<Ctx>(null as unknown as Ctx);
export const useApp = () => useContext(AppCtx);
const toUser = (u: any): User => ({name: u.name, via: u.phone ? 'phone' : 'email', contact: u.phone ?? u.email});
const keep = (d: Data) => JSON.stringify({user: d.user, server: d.server, car: d.car, seen: d.seen});

const nativeCatalog = (): CatalogCache | null => { try { return sqliteCatalog(openNativeDb()); } catch { return null; } };

export function Provider({children, clock, storage, secrets, initial, fetchImpl, catalog, gateway}: {children: React.ReactNode; clock?: () => Date; storage?: Storage; secrets?: Secrets; initial?: Data; fetchImpl?: FetchLike; catalog?: CatalogCache | null; gateway?: PaymentGateway}) {
  const rs = useMemo(() => makeStore(initial ?? emptyData()), []); // eslint-disable-line react-hooks/exhaustive-deps
  return <ReduxProvider store={rs.store}><Inner rs={rs} clock={clock} storage={storage} secrets={secrets} fetchImpl={fetchImpl} catalog={catalog} gateway={gateway}>{children}</Inner></ReduxProvider>;
}

function Inner({children, clock, storage, secrets, fetchImpl, catalog, gateway, rs}: {children: React.ReactNode; clock?: () => Date; storage?: Storage; secrets?: Secrets; fetchImpl?: FetchLike; catalog?: CatalogCache | null; gateway?: PaymentGateway; rs: ReturnType<typeof makeStore>}) {
  const store = storage ?? (AsyncStorage as unknown as Storage);
  // Catalogue cache: SQLite on a device. Tests inject one; the web preview has none.
  const cache = useMemo(() => (catalog !== undefined ? catalog : Platform.OS === 'web' ? null : nativeCatalog()), [catalog]);
  const gw = useRef<PaymentGateway>(gateway ?? new TestGateway());
  const vault = secrets ?? nativeSecrets;
  const savedTok = useRef<string | null>(null);
  const clockRef = useRef(clock ?? (() => new Date()));
  const d = useSelector((x: {data: Data}) => x.data);
  const ref = useRef(d);
  ref.current = d;
  const [ready, setReady] = React.useState(false);
  const commit = useCallback((n: Data) => { ref.current = n; rs.store.dispatch(rs.actions.replace(n)); store.setItem(KEY, keep(n)).catch(() => {}); if (n.token !== savedTok.current) { savedTok.current = n.token; vault.set(n.token).catch(() => {}); } }, [store, vault]);
  const api = useRef(makeApi(() => ref.current.server, () => ref.current.token, (fetchImpl ?? (globalThis as any).fetch) as FetchLike)).current;
  const loadAll = useCallback(async (): Promise<Err> => {
    const cat = await api('GET', '/catalog'); if (cat.ok) { setCatalog((cat.data as any).products); try { cache?.save((cat.data as any).products); } catch { /* cache is best effort */ } }
    if (!ref.current.token) return cat.ok ? null : cat.error;
    const [me, cart, orders, favs, addr] = await Promise.all([api('GET', '/me'), api('GET', '/cart'), api('GET', '/orders'), api('GET', '/favourites'), api('GET', '/addresses')]);
    if (!me.ok) { if (me.status === 401) commit({...ref.current, user: null, token: null, cart: [], orders: [], favs: [], addresses: []}); return me.error; }
    commit({...ref.current, user: toUser((me.data as any).user), cart: cart.ok ? (cart.data as any).cart : ref.current.cart, orders: orders.ok ? (orders.data as any).orders : ref.current.orders, favs: favs.ok ? (favs.data as any).ids : ref.current.favs, addresses: addr.ok ? (addr.data as any).addresses : ref.current.addresses});
    return null;
  }, [api, commit]);
  useEffect(() => {
    try { const c = cache?.load(); if (c && c.length) setCatalog(c); } catch { /* unreadable cache: use the built-in catalogue */ }
    store.getItem(KEY).then(v => { if (v) { try { const o = JSON.parse(v); if (o && typeof o === 'object') { const legacy = typeof o.token === 'string' ? o.token : null; delete o.token; const n = {...ref.current, ...o, cart: [], orders: [], favs: [], addresses: []}; ref.current = n; rs.store.dispatch(rs.actions.replace(n)); if (legacy) { savedTok.current = legacy; const m = {...n, token: legacy}; ref.current = m; rs.store.dispatch(rs.actions.replace(m)); store.setItem(KEY, keep(m)).catch(() => {}); vault.set(legacy).catch(() => {}); } } } catch {} } }).catch(() => {}).then(() => vault.get()).then(t => { if (t && !ref.current.token) { savedTok.current = t; const n = {...ref.current, token: t}; ref.current = n; rs.store.dispatch(rs.actions.replace(n)); } }).catch(() => {}).catch(() => {})
      .finally(() => { setReady(true); loadAll().catch(() => {}); });
  }, [store, loadAll]);
  const session = async (r: any): Promise<Err> => { if (!r.ok) return r.error; commit({...ref.current, token: r.data.token, user: toUser(r.data.user)}); await loadAll(); return null; };
  const syncCart = async (cart: Line[]): Promise<Err> => { const r = await api('PUT', '/cart', {cart}); if (!r.ok) return r.error; commit({...ref.current, cart: (r.data as any).cart}); return null; };
  const ctx: Ctx = {
    d, now: clockRef.current(), ready, gatewayLabel: gw.current.label,
    signUp: async a => session(await api('POST', '/auth/register', {name: a.name, [a.via]: a.contact, password: a.password})),
    signIn: async (id, password) => session(await api('POST', '/auth/login', {id, password})),
    signOut: async () => { if (ref.current.token) await api('POST', '/auth/logout', {}); commit({...ref.current, user: null, token: null, cart: [], orders: [], favs: [], addresses: []}); },
    markSeen: () => commit({...ref.current, seen: true}),
    setMake: (m, label) => commit({...ref.current, car: {make: m, label}}),
    add: async (id, q = 1) => { if (!ref.current.token) return 'سجّل الدخول أولاً.'; const r = addToCart(ref.current.cart, id, q); if (r.error) return r.error === 'out' ? 'out' : r.error === 'limit' ? 'limit' : 'unknown'; return syncCart(r.cart); },
    qty: async (id, q) => syncCart(setQty(ref.current.cart, id, q)),
    checkout: async (addressId, method = 'cod') => {
      let body: Record<string, unknown> = {addressId, method: 'cod'};
      if (method === 'card') { const t = totals(ref.current.cart); const c = await gw.current.charge({amountMinor: t.pay * 100, methodId: 'sample', idempotencyKey: 'tnc-' + addressId + '-' + t.pay + '-' + t.count}); if (!c.ok) return {error: c.message}; body = {addressId, method: 'test_card', ref: c.ref}; }
      const r = await api('POST', '/orders', body); if (!r.ok) return {error: r.error}; await loadAll(); return {id: (r.data as any).id}; },
    cancelOrder: async id => { const r = await api('POST', `/orders/${id}/cancel`, {}); if (!r.ok) return r.error; return loadAll(); },
    addAddress: async a => { const r = await api('POST', '/addresses', a); if (!r.ok) return r.error; return loadAll(); },
    removeAddress: async id => { const r = await api('DELETE', `/addresses/${id}`); if (!r.ok) return r.error; return loadAll(); },
    toggleFav: async id => { const on = !ref.current.favs.includes(id); const r = await api('PUT', `/favourites/${id}`, {on}); if (!r.ok) return r.error; commit({...ref.current, favs: on ? [...ref.current.favs, id] : ref.current.favs.filter(x => x !== id)}); return null; },
    setServer: url => { if (!validBase(url)) return 'اكتب عنواناً مثل http://192.168.1.5:8787'; commit({...ref.current, server: cleanBase(url), user: null, token: null, cart: [], orders: [], favs: [], addresses: []}); return null; },
    ping: async () => { const r = await api('GET', '/health'); return r.ok ? null : r.error; },
    refresh: loadAll,
    reset: () => commit({...emptyData(), server: ref.current.server, seen: true}),
  };
  return <AppCtx.Provider value={ctx}>{children}</AppCtx.Provider>;
}
