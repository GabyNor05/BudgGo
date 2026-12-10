// Generates PWA / Play Store icons from the Budgie logo. Run: npm run icons
import sharp from 'sharp';
import { readFileSync, mkdirSync } from 'node:fs';
const logo = readFileSync('src/budgie/art/primary.svg');
mkdirSync('public/icons', { recursive: true });
async function make(size, pad, bg, out) {
  const inner = await sharp(logo, { density: 600 }).resize(Math.round(size * (1 - pad * 2))).png().toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: bg } }).composite([{ input: inner, gravity: 'center' }]).png().toFile(out);
}
await make(192, 0.08, '#FAF9F2', 'public/icons/icon-192.png');
await make(512, 0.08, '#FAF9F2', 'public/icons/icon-512.png');
await make(512, 0.18, '#FAF9F2', 'public/icons/maskable-512.png'); // safe zone for Android adaptive icons
await make(1024, 0.12, '#FAF9F2', 'public/icons/store-1024.png');
console.log('icons done');
