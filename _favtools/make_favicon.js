const fs = require('fs');
const path = require('path');
const sharp = require(path.join(__dirname, 'node_modules', 'sharp'));

const SRC = 'C:/Users/Administrator/AppData/Roaming/Qoder/SharedClientCache/cache/images/d630e37c/89d4a6da-8208-4c78-a9ee-1cc3b719c308-79198ea1.png';
const OUT = path.join(__dirname, 'favicon.webp');
const INDEX = 'c:/Users/Administrator/Desktop/lycee-ainouch-hadjila/index.html';
const SIZE = 256;

(async () => {
  let img = sharp(SRC, { failOn: 'none' }).trim({ threshold: 12 });
  const meta = await img.metadata();
  console.log('after trim:', meta.width, 'x', meta.height);

  const side = Math.min(meta.width, meta.height);
  const circleMask = Buffer.from(
    `<svg width="${SIZE}" height="${SIZE}" xmlns="http://www.w3.org/2000/svg"><circle cx="${SIZE / 2}" cy="${SIZE / 2}" r="${SIZE / 2}" fill="#000"/></svg>`
  );

  const webp = await sharp(SRC, { failOn: 'none' })
    .trim({ threshold: 12 })
    .resize(SIZE, SIZE, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .composite([{ input: circleMask, blend: 'dest-in' }])
    .webp({ quality: 90 })
    .toBuffer();

  fs.writeFileSync(OUT, webp);
  console.log('webp bytes:', webp.length);

  let html = fs.readFileSync(INDEX, 'utf8');
  if (/rel=["']icon["']/.test(html)) {
    html = html.replace(/<link rel=["']icon["'][^>]*>\s*/, '');
    console.log('removed old icon link');
  }
  const link = `<link rel="icon" type="image/webp" href="data:image/webp;base64,${webp.toString('base64')}" />\n`;
  const anchor = /(<meta name="theme-color"[^>]*>\n)/;
  if (!anchor.test(html)) throw new Error('theme-color anchor not found');
  html = html.replace(anchor, '$1' + link);
  fs.writeFileSync(INDEX, html, 'utf8');
  console.log('favicon embedded, index.html size:', fs.statSync(INDEX).size);
})().catch(e => { console.error(e); process.exit(1); });
