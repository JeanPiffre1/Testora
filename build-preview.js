const fs = require('fs');
const path = require('path');

const root = __dirname;
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const js = fs.readFileSync(path.join(root, 'app.js'), 'utf8');

const filenames = [
  'Dos vu 3_4(2).jpg', 'Broderie(2).jpg', "Vue d'ensemble.jpg",
  'Dos vu 3_4.jpg', "Vue d'ensemble.png", 'Dos vu 3_4(1).jpg',
  "Vue d'ensemble(1).png", 'Dos vu 3_4.png', "Vue d'ensemble(2).png",
  'Dos vu 3_4(1).png', "Vue d'ensemble(3).png", 'IMG_6331.png',
  'IMG_6334.png', 'IMG_6498.png', 'IMG_6499.png', 'IMG_6500.png',
  'IMG_6501.png', 'IMG_7426.jpeg'
  ,'cutouts/nocturne.png','cutouts/celeste.png','cutouts/grenat.png',
  'cutouts/sienne.png','cutouts/petale.png','cutouts/emeraude.png',
  'cutouts/terre.png','cutouts/mirage.png','cutouts/riviera.png',
  'cutouts/horizon.png','cutouts/oasis.png','cutouts/azur.png'
];

const assets = Object.fromEntries(filenames.map(filename => {
  const data = fs.readFileSync(path.join(root, 'preview-assets', `${filename}.webp`)).toString('base64');
  return [filename, `data:image/webp;base64,${data}`];
}));

html = html
  .replace(/\s*<link rel="preconnect"[^>]*>/g, '')
  .replace(/\s*<link href="https:\/\/fonts\.googleapis\.com[^>]*>/g, '')
  .replace('  <link rel="stylesheet" href="styles.css" />', `<style>${css}</style>`)
  .replace(/src="assets\/([^"]+)"/g, (_, filename) => `src="${assets[filename] || `assets/${filename}`}"`)
  .replace('  <script src="app.js"></script>', `<script>window.__ORA_ASSETS=${JSON.stringify(assets)};<\/script><script>${js}<\/script>`);

fs.writeFileSync(path.join(root, 'ORA-preview-autonome.html'), html);
