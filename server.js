// Zero-dependency Node server: static files + registration API.
const http = require('http'), fs = require('fs'), path = require('path');
const PORT = process.env.PORT || 3000;
const PUB = path.join(__dirname, 'public'), DB = path.join(__dirname, 'data', 'registrations.json');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };
const hits = new Map(); // ip -> timestamps, simple rate limit

const read = () => { try { return JSON.parse(fs.readFileSync(DB, 'utf8')); } catch { return []; } };
const send = (res, code, obj) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(obj)); };
const limited = ip => {
  const now = Date.now(), recent = (hits.get(ip) || []).filter(t => now - t < 60000);
  recent.push(now); hits.set(ip, recent); return recent.length > 5;
};

http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/api/count') return send(res, 200, { count: read().length });
  if (req.method === 'POST' && req.url === '/api/register') {
    if (limited(req.socket.remoteAddress)) return send(res, 429, { error: 'Too many attempts. Wait a minute.' });
    let body = '';
    req.on('data', c => { body += c; if (body.length > 2000) req.destroy(); });
    req.on('end', () => {
      let d; try { d = JSON.parse(body); } catch { return send(res, 400, { error: 'Invalid request.' }); }
      const name = String(d.name || '').trim().slice(0, 80), email = String(d.email || '').trim().toLowerCase().slice(0, 120);
      if (name.length < 2) return send(res, 400, { error: 'Enter your name.' });
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return send(res, 400, { error: 'Enter a valid email.' });
      const all = read();
      if (all.some(r => r.email === email)) return send(res, 409, { error: 'This email is already registered.' });
      all.push({ name, email, at: new Date().toISOString() });
      fs.writeFileSync(DB, JSON.stringify(all, null, 2));
      send(res, 201, { ok: true });
    });
    return;
  }
  const file = path.join(PUB, req.url === '/' ? 'index.html' : path.normalize(req.url.split('?')[0]));
  if (!file.startsWith(PUB)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, buf) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' }); res.end(buf);
  });
}).listen(PORT, () => console.log('Techfest running at http://localhost:' + PORT));
