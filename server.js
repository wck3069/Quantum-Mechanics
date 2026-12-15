const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

// Serve pre-vendored Three.js if present, falling back to node_modules/three in dev
const vendorThree = path.join(__dirname, 'vendor', 'three');
const nodeModulesThree = path.join(__dirname, 'node_modules', 'three');
if (fs.existsSync(vendorThree)) {
  app.use('/vendor/three', express.static(vendorThree));
} else if (fs.existsSync(nodeModulesThree)) {
  app.use('/vendor/three', express.static(nodeModulesThree));
}

app.use(express.static(__dirname, { extensions: ['html'] }));

app.use((req, res) => {
  const acceptsHtml = req.accepts('html') && !/\.(?:js|mjs|css|json|svg|png|jpg|jpeg|webp|ico|woff2?|map|pdf)$/i.test(req.path);
  if (acceptsHtml) {
    res.status(404).sendFile(path.join(__dirname, 'index.html'));
  } else {
    res.status(404).type('text/plain; charset=utf-8').send('Not Found: ' + req.path);
  }
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
