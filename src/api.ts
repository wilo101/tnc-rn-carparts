/** Thin client for the TNC API (see server/). Every failure comes back as an Arabic message, never as a thrown error. */
export type Res<T> = {ok: true; data: T} | {ok: false; error: string; status: number};
export type FetchLike = (url: string, init?: any) => Promise<{status: number; json: () => Promise<any>}>;
export const defaultBase = (os: string) => (os === 'android' ? 'http://10.0.2.2:8787' : 'http://127.0.0.1:8787');
export const cleanBase = (s: string) => s.trim().replace(/\/+$/, '');
export const validBase = (s: string) => /^https?:\/\/[^\s/]+(:\d+)?$/.test(cleanBase(s));
export function makeApi(base: () => string, token: () => string | null, f: FetchLike) {
  return async function call<T = any>(method: string, path: string, body?: unknown): Promise<Res<T>> {
    const headers: Record<string, string> = {'content-type': 'application/json'}; const tk = token(); if (tk) headers.authorization = 'Bearer ' + tk;
    try {
      const r = await f(base() + path, {method, headers, body: body === undefined ? undefined : JSON.stringify(body)});
      let j: any = null; try { j = await r.json(); } catch { j = null; }
      if (r.status >= 200 && r.status < 300) return {ok: true, data: j as T};
      return {ok: false, status: r.status, error: (j && j.error) || 'حدث خطأ غير متوقع.'};
    } catch {
      return {ok: false, status: 0, error: `تعذّر الاتصال بالخادم (${base()}). تأكد أنه يعمل وأن العنوان صحيح.`};
    }
  };
}
