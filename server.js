// server.js
// Een heel kleine webserver die de map 'app' laat zien op http://127.0.0.1:<poort>.
// Waarom niet 'python -m http.server'? Die bleef op Windows soms halverwege een pagina hangen
// (bij 1 op de 6 keer), en dan faalden de tests zomaar.
// Gebruik: node server.js 5180
const http = require('http'), fs = require('fs'), path = require('path');

const dir = path.join(__dirname, 'app');
const port = +process.argv[2] || 5180;
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };

http.createServer((req, res) => {
  let file = path.join(dir, decodeURIComponent(req.url.split('?')[0]));
  if (!file.startsWith(dir)) { res.writeHead(403); return res.end(); }   // niet buiten de map 'app' kijken
  if (file.endsWith(path.sep)) file = path.join(file, 'index.html');
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Niet gevonden'); }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
}).listen(port, '127.0.0.1', () => console.log(`De app draait op http://127.0.0.1:${port}`));
