/*
  Después de seo-pages.mjs: abre cada página de dist/ en Chrome (sin pantalla), espera a que React la pinte
  y copia el contenido dentro de <div id="root"> en su HTML (auditoría 10 Dic 2026).

  Para qué: sin esto el HTML llega vacío (<div id="root"></div>) y los rastreadores de IA que no ejecutan
  JavaScript (GPTBot, ClaudeBot, PerplexityBot…) no ven ni un caso. Con esto ven todo el texto.

  · La copia va en <div data-prerender>. Con JavaScript se oculta (regla en index.html) y React pinta la
    página como siempre: quien visita la web no ve ningún cambio.
  · Se pinta con movimiento reducido, que es la versión con todo el contenido visible.
  · Las copias del carrusel de Experiments (aria-hidden) se quitan: cada experimento sale una sola vez.
  · No carga analítica ni vídeos: el build no cuenta visitas ni descarga megas.
  · Usa el Chrome instalado en el Mac (playwright-core, channel 'chrome').
*/
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import { chromium } from 'playwright-core';

const DIST = 'dist';
const seo = JSON.parse(readFileSync('src/content/seo.json', 'utf8'));
const ROOT_TAG = '<div id="root"></div>';

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.ico': 'image/x-icon', '.webp': 'image/webp' };

// Página → archivo, igual que Netlify: el archivo tal cual, o <ruta>.html, o / → index.html; si no, 404.html
function fileFor(path) {
  const clean = decodeURIComponent(path.split('?')[0]);
  const candidates = clean === '/' ? ['index.html'] : [clean.slice(1), `${clean.slice(1)}.html`];
  for (const c of candidates) {
    const f = join(DIST, c);
    if (existsSync(f) && statSync(f).isFile()) return f;
  }
  return join(DIST, '404.html');
}

const server = createServer((req, res) => {
  const f = fileFor(req.url);
  res.writeHead(f.endsWith('404.html') && !req.url.startsWith('/__404') ? 404 : 200, { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream' });
  res.end(readFileSync(f));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const origin = `http://127.0.0.1:${server.address().port}`;

// Las páginas: las de seo.json y la de 404 (la app la pinta en cualquier ruta que no conoce)
const pages = [
  ...Object.keys(seo.pages).map((p) => ({ url: p, file: p === '/' ? 'dist/index.html' : `dist${p}.html` })),
  { url: '/__404-prerender', file: 'dist/404.html' },
];

let browser;
try {
  browser = await chromium.launch({ channel: 'chrome', headless: true });
} catch (err) {
  server.close();
  throw new Error(`prerender: no puedo abrir Chrome (${err.message.split('\n')[0]}). Hace falta Google Chrome instalado.`);
}
const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
// Nada de analítica, vídeo ni fuentes externas: no cuentan visitas ni hacen falta para el texto
await context.route(/googletagmanager|google-analytics|fonts\.(googleapis|gstatic)\.com|\.(mp4|webm|mov)(\?|$)/, (r) => r.abort());

const snapshots = new Map();
for (const { url, file } of pages) {
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(origin + url, { waitUntil: 'load' });
  await page.waitForSelector('#root > *', { timeout: 15000 });
  // Recorre la página para que se monte lo que aparece al hacer scroll
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 800) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(600);
  const html = await page.evaluate(() => {
    const root = document.getElementById('root').cloneNode(true);
    // Copias del carrusel (aria-hidden) y lo que no aporta texto ni funciona sin JavaScript
    root.querySelectorAll('.lab-wheel__card[aria-hidden="true"], script, template, canvas, dialog').forEach((n) => n.remove());
    // Sin estilos en línea de las animaciones (transform, opacity…): la copia es contenido, no un estado de animación
    root.querySelectorAll('[style]').forEach((n) => n.removeAttribute('style'));
    root.querySelectorAll('video').forEach((v) => { v.removeAttribute('autoplay'); v.setAttribute('preload', 'none'); });
    return root.innerHTML;
  });
  if (errors.length) console.warn(`prerender ${url}: errores en la página\n  ${errors.join('\n  ')}`);
  const words = html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  snapshots.set(file, html);
  console.log(`prerender ${url} → ${file} (${words} palabras)`);
  await page.close();
}
await browser.close();
server.close();

for (const [file, html] of snapshots) {
  const doc = readFileSync(file, 'utf8');
  if (!doc.includes(ROOT_TAG)) throw new Error(`prerender: ${file} no tiene ${ROOT_TAG}`);
  writeFileSync(file, doc.replace(ROOT_TAG, `<div id="root"><div data-prerender>${html}</div></div>`));
}
