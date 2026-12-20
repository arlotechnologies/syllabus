/** Turn files the user picks into something the AI can read. Everything happens in the browser. */
export const MAX_FILES = 4;
export const MAX_DOC_CHARS = 20_000;
export type Attachment = { id: string; name: string; kind: 'doc' | 'image'; text?: string; image?: string; note?: string };

const TEXT_EXT = /\.(txt|md|markdown|csv|tsv|json|xml|yaml|yml|html?|css|js|jsx|ts|tsx|py|java|c|h|cpp|cs|go|rs|rb|php|kt|swift|sql|sh|log|ini|toml)$/i;

async function loadScript(src: string): Promise<void> {
  if (document.querySelector(`script[src="${src}"]`)) { return; }
  await new Promise<void>((ok, bad) => { const s = document.createElement('script'); s.src = src; s.onload = () => ok(); s.onerror = () => bad(new Error('Could not load the file reader.')); document.head.appendChild(s); });
}

async function pdfText(file: File): Promise<string> {
  const lib = await import(/* webpackIgnore: true */ 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.7.76/build/pdf.min.mjs' as string) as { getDocument: (o: unknown) => { promise: Promise<{ numPages: number; getPage: (n: number) => Promise<{ getTextContent: () => Promise<{ items: { str?: string }[] }> }> }> }; GlobalWorkerOptions: { workerSrc: string } };
  lib.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.7.76/build/pdf.worker.min.mjs';
  const pdf = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  let out = '';
  for (let p = 1; p <= pdf.numPages && out.length < MAX_DOC_CHARS; p++) {
    const c = await (await pdf.getPage(p)).getTextContent();
    out += `${c.items.map((i) => i.str ?? '').join(' ')}\n`;
  }
  return out;
}

async function docxText(file: File): Promise<string> {
  await loadScript('https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js');
  const m = (window as unknown as { mammoth: { extractRawText: (o: { arrayBuffer: ArrayBuffer }) => Promise<{ value: string }> } }).mammoth;
  return (await m.extractRawText({ arrayBuffer: await file.arrayBuffer() })).value;
}

/** Shrinks a picture to at most 1024px and re-encodes as JPEG so it stays small. Returns base64 without the prefix. */
async function imageData(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1024 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  const g = c.getContext('2d'); if (!g) { throw new Error('Could not read the image.'); }
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.82).split(',')[1];
}

export async function readFile(file: File): Promise<Attachment> {
  const id = Math.random().toString(36).slice(2, 9);
  if (file.size > 15 * 1024 * 1024) { throw new Error(`${file.name} is larger than 15 MB.`); }
  if (file.type.startsWith('image/')) { return { id, name: file.name, kind: 'image', image: await imageData(file) }; }
  let text: string;
  if (/\.pdf$/i.test(file.name) || file.type === 'application/pdf') { text = await pdfText(file); }
  else if (/\.docx$/i.test(file.name)) { text = await docxText(file); }
  else if (TEXT_EXT.test(file.name) || file.type.startsWith('text/')) { text = await file.text(); }
  else { throw new Error(`${file.name}: this file type is not supported. Use PDF, DOCX, images or text and code files.`); }
  text = text.replace(/\u0000/g, '').trim();
  if (!text) { throw new Error(`${file.name} has no readable text (a scanned PDF? Upload it as an image instead).`); }
  const cut = text.length > MAX_DOC_CHARS;
  return { id, name: file.name, kind: 'doc', text: text.slice(0, MAX_DOC_CHARS), note: cut ? `Only the first ${MAX_DOC_CHARS.toLocaleString()} characters were read.` : undefined };
}
