// Converts photos in public/ to right-sized WebP and records their dimensions.
// Run after adding a new image:  node scripts/optimize-images.mjs
// Posts should reference the .webp file. The size manifest lets the build add
// width/height to every image (no layout shift) without decoding images at build time.
import { readdir, stat, unlink, writeFile, readFile } from 'node:fs/promises';
import { join, extname, basename } from 'node:path';
import sharp from 'sharp';

const PUBLIC = 'public';
const MAX_WIDTH = 1600;
const RASTER = new Set(['.jpg', '.jpeg', '.png']);
const KEEP = new Set(['og_image.png', 'og-image.png', 'avatar.png']); // referenced by social cards / external links
const MANIFEST = 'src/data/image-sizes.json';

const files = await readdir(PUBLIC);
const converted = [];
for (const file of files) {
  const ext = extname(file).toLowerCase();
  if (!RASTER.has(ext) || KEEP.has(file)) continue;
  const src = join(PUBLIC, file);
  const out = join(PUBLIC, basename(file, extname(file)) + '.webp');
  const before = (await stat(src)).size;
  await sharp(src)
    .rotate()
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: 78, effort: 6 })
    .toFile(out);
  const after = (await stat(out)).size;
  await unlink(src);
  converted.push([file, out.slice(PUBLIC.length + 1)]);
  console.log(`${file} ${(before / 1024).toFixed(0)}KB -> ${(after / 1024).toFixed(0)}KB`);
}

// Rewrite post references to the new files.
const postDir = 'src/content/post';
for (const post of await readdir(postDir)) {
  const p = join(postDir, post);
  let text = await readFile(p, 'utf8');
  let changed = false;
  for (const [from, to] of converted) {
    if (text.includes(`(/${from})`)) {
      text = text.split(`(/${from})`).join(`(/${to})`);
      changed = true;
    }
  }
  if (changed) await writeFile(p, text);
}

// Record dimensions of every image in public/.
const sizes = {};
for (const file of (await readdir(PUBLIC)).sort()) {
  if (!/\.(webp|png|jpe?g|avif|gif)$/i.test(file)) continue;
  const { width, height } = await sharp(join(PUBLIC, file)).metadata();
  sizes['/' + file] = [width, height];
}
await writeFile(MANIFEST, JSON.stringify(sizes, null, 2) + '\n');
console.log(`wrote ${MANIFEST} (${Object.keys(sizes).length} images)`);
