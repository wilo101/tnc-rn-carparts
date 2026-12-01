import React from 'react';
import {createRoot} from 'react-dom/client';
import {View} from 'react-native';
import {Shell} from '../App';
import {Provider, emptyData} from '../src/store';
const q = new URLSearchParams(location.search);
const NOW = q.get('now') ? new Date(q.get('now')!) : new Date();
const route = (q.get('r') || 'splash').split('|').map(x => { const i = x.indexOf(':'); const n = i < 0 ? x : x.slice(0, i); const p = i < 0 ? '' : x.slice(i + 1); return {n, p: p ? JSON.parse(p) : undefined}; });
const mem: Record<string, string> = {};
const storage = {getItem: async (k: string) => mem[k] ?? null, setItem: async (k: string, v: string) => {mem[k] = v;}} as any;
const base = emptyData();
const SERVER = q.get('server') || 'http://127.0.0.1:8787';
const initial = q.get('token') ? {...base, token: q.get('token')!, server: SERVER, seen: true} : q.get('guest') ? {...base, server: SERVER} : {...base, server: SERVER, seen: true};
createRoot(document.getElementById('root')!).render(
  <View style={{width: '100%', height: '100%', overflow: 'hidden', backgroundColor: '#fff'}}>
    <Provider clock={() => NOW} storage={storage} initial={initial}><Shell initial={route} /></Provider>
  </View>,
);
