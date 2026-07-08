import { loadImage, createCanvas } from '@napi-rs/canvas';
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'public', 'images');
mkdirSync(outDir, { recursive: true });

const COL_X_REL = 45;
const COL_W = 450;
const COL_STARTS = [0, 540, 1080];
const ROW_HEIGHT = 180;

const PAGES = [
  {
    file: 'page-1.png',
    startIndex: 1,
    rowTops: [170, 541, 913, 1278, 1644, 2003],
  },
  {
    file: 'page-2.png',
    startIndex: 19,
    rowTops: [65, 441, 835, 1218, 1597, 1983],
  },
];

for (const pageInfo of PAGES) {
  const img = await loadImage(path.join(__dirname, pageInfo.file));
  let q = pageInfo.startIndex;
  for (let row = 0; row < 6; row++) {
    const rowTop = pageInfo.rowTops[row];
    for (let col = 0; col < 3; col++) {
      const x = COL_STARTS[col] + COL_X_REL;
      const y = rowTop;
      const w = COL_W;
      const h = ROW_HEIGHT;
      const canvas = createCanvas(w, h);
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, x, y, w, h, 0, 0, w, h);
      writeFileSync(path.join(outDir, `q${q}.png`), canvas.toBuffer('image/png'));
      q++;
    }
  }
}
console.log('done, wrote', 36, 'images to', outDir);
