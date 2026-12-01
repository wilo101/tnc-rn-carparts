const http = require('http'), {open} = require('./db'), {create} = require('./app');
const port = Number(process.env.PORT || 8787), file = process.env.TNC_DB || 'tnc.db';
const app = create(open(file));
http.createServer(app.handle).listen(port, process.env.HOST || '127.0.0.1', () => console.log(`TNC API on http://${process.env.HOST || '127.0.0.1'}:${port} (db ${file})`));
