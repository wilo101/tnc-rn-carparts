/* global Buffer */
// usage: node preview/shoot.js "name=query" ...   (real-time wait so animations finish; 390x844 @2x)
const {spawn} = require('child_process'); const http = require('http'); const WebSocket = require('ws'); const fs = require('fs');
const jobs = process.argv.slice(2).map(a => [a.slice(0, a.indexOf('=')), a.slice(a.indexOf('=') + 1)]);
const ch = spawn('google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--remote-debugging-port=9335', 'about:blank'], {stdio: 'ignore'});
const get = u => new Promise((res, rej) => http.get(u, r => {let d = ''; r.on('data', c => d += c); r.on('end', () => res(JSON.parse(d)));}).on('error', rej));
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  let tabs; for (let i = 0; i < 40; i++) {try {tabs = await get('http://127.0.0.1:9335/json'); break;} catch (e) {await sleep(250);}}
  const ws = new WebSocket(tabs.find(t => t.type === 'page').webSocketDebuggerUrl); await new Promise(r => ws.on('open', r));
  let id = 0; const pend = {}; ws.on('message', m => {const d = JSON.parse(m); if (d.id && pend[d.id]) pend[d.id](d.result);});
  const send = (method, params = {}) => new Promise(r => {const i = ++id; pend[i] = r; ws.send(JSON.stringify({id: i, method, params}));});
  await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', {width: +(process.env.W||390), height: +(process.env.H||844), deviceScaleFactor: 2, mobile: false});
  for (const [name, q] of jobs) {
    await send('Page.navigate', {url: 'file://' + process.cwd() + '/preview/out/index.html?' + q}); await sleep(2200);
    if (process.env.ACT) { await send('Runtime.evaluate', {expression: process.env.ACT}); await sleep(+(process.env.ACTWAIT||1800)); }
    if (process.env.SCROLL) { await send('Runtime.evaluate', {expression: "document.querySelectorAll('*').forEach(e=>{if(e.scrollHeight>e.clientHeight+20&&/auto|scroll/.test(getComputedStyle(e).overflowY)){e.scrollTop=e.scrollHeight}})"}); await sleep(600); }
    const r = await send('Page.captureScreenshot', {format: 'png', captureBeyondViewport: false}); fs.writeFileSync(`docs/screens/${name}.png`, Buffer.from(r.data, 'base64'));
  }
  ws.close(); ch.kill(); process.exit(0);
})();
