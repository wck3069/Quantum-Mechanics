const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const HTML_PAGES = new Set([
  'index.html',
  'chapter1.html',
  'chapter2.html',
  'orbitals.html',
  'radial.html',
  'levels.html',
  'theory.html',
]);

app.use('/assets', express.static(path.join(__dirname, 'assets')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/:page', (req, res, next) => {
  if (HTML_PAGES.has(req.params.page)) {
    return res.sendFile(path.join(__dirname, req.params.page));
  }
  return next();
});

app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
