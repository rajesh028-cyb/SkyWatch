const http = require('http'), fs = require('fs'), path = require('path');
const { getFlights } = require('./flights');
const root = path.join(__dirname, '../public');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const port = process.env.PORT || 3000;

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/api/flights') {
    const lat = parseFloat(url.searchParams.get('lat')), lon = parseFloat(url.searchParams.get('lon'));
    const send = (code, body) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(body)); };
    if (!(Math.abs(lat) <= 85 && Math.abs(lon) <= 180)) return send(400, { error: 'Invalid position' });
    try { return send(200, await getFlights(lat, lon, url.searchParams.get('demo') === '1')); }
    catch (e) { return send(502, { error: e.message }); }
  }
  const file = path.join(root, url.pathname === '/' ? 'index.html' : url.pathname);
  if (!file.startsWith(root + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'text/plain' });
    res.end(data);
  });
}).listen(port, () => console.log('Open http://localhost:' + port));
