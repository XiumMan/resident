const fs = require('node:fs');
const path = require('node:path');

const REQUIRED_FILES = [
  'public/index.html',
  'public/styles.css',
  'public/data.js',
  'public/app.js',
  'public/media-assets.js',
  'public/assets/resident-logo.svg',
  'public/assets/cxr-case.png',
  'public/assets/lecture-pv-loop.png',
];

let failed = false;

for (const relPath of REQUIRED_FILES) {
  const fullPath = path.resolve(__dirname, '..', relPath);
  if (!fs.existsSync(fullPath)) {
    console.error(`Missing required file: ${relPath}`);
    failed = true;
    continue;
  }
  const stats = fs.statSync(fullPath);
  if (stats.size === 0) {
    console.error(`Empty required file: ${relPath}`);
    failed = true;
  }
}

if (failed) {
  process.exit(1);
}

console.log('Build verified: public/ assets ready.');
