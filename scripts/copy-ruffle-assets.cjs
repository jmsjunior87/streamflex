const fs = require('node:fs');
const path = require('node:path');

const packageDirectory = path.resolve(__dirname, '../node_modules/@ruffle-rs/ruffle');
const outputDirectory = path.resolve(__dirname, '../public/ruffle');
const files = fs.readdirSync(packageDirectory);
const assets = files.filter(file => file === 'ruffle.js' || file.endsWith('.wasm'));

if (!assets.includes('ruffle.js') || !assets.some(file => file.endsWith('.wasm'))) {
  throw new Error('Os arquivos do Ruffle não foram encontrados em node_modules/@ruffle-rs/ruffle.');
}

fs.mkdirSync(outputDirectory, { recursive: true });

for (const asset of assets) {
  fs.copyFileSync(path.join(packageDirectory, asset), path.join(outputDirectory, asset));
}
