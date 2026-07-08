import { createCanvas } from '@napi-rs/canvas';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');

class NodeCanvasFactory {
  create(width, height) {
    const canvas = createCanvas(width, height);
    const context = canvas.getContext('2d');
    return { canvas, context };
  }
  reset(canvasAndContext, width, height) {
    canvasAndContext.canvas.width = width;
    canvasAndContext.canvas.height = height;
  }
  destroy(canvasAndContext) {
    canvasAndContext.canvas.width = 0;
    canvasAndContext.canvas.height = 0;
  }
}

const data = new Uint8Array(readFileSync(path.join(root, 'data', 'question.pdf')));
const loadingTask = pdfjsLib.getDocument({
  data,
  canvasFactory: new NodeCanvasFactory(),
  disableFontFace: true,
});
const doc = await loadingTask.promise;
console.log('pages:', doc.numPages);

for (let pageNum = 1; pageNum <= doc.numPages; pageNum++) {
  const page = await doc.getPage(pageNum);
  const scale = 3;
  const viewport = page.getViewport({ scale });
  const canvasFactory = new NodeCanvasFactory();
  const canvasAndContext = canvasFactory.create(viewport.width, viewport.height);
  const renderContext = {
    canvasContext: canvasAndContext.context,
    viewport,
    canvasFactory,
  };
  await page.render(renderContext).promise;
  const outPath = path.join(root, 'scripts', `page-${pageNum}.png`);
  const buf = canvasAndContext.canvas.toBuffer('image/png');
  writeFileSync(outPath, buf);
  console.log('wrote', outPath, viewport.width, viewport.height);
}
