// Gera a imagem de compartilhamento (og:image, 1200x630) de cada página de área, de tema,
// de Curitiba e região e do índice de temas, no mesmo visual das Notas Jurídicas.
// Grava em assets/og/<pagina>.jpg e atualiza o og:image de cada página.
// Uso: node scripts/gerar-og.mjs .   (precisa do Playwright; se ele estiver em outra pasta,
//      informe com PLAYWRIGHT_DIR=<pasta que contém node_modules/playwright>)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const raiz = path.resolve(process.argv[2] || '.');
const require = createRequire(path.join(process.env.PLAYWRIGHT_DIR || raiz, 'x.js'));
const { chromium } = require('playwright');

const VERSAO = '2026-12t';
const BASE = 'https://advocacialassen.com';

// Nome de cada área como aparece na home
const areas = {};
const home = fs.readFileSync(path.join(raiz, 'index.html'), 'utf8');
for (const m of home.matchAll(/<a class="frente-link" href="\/(advogado-[a-z-]+)"><span>([^<]+)</g)) areas[m[1]] = m[2].trim();

const especiais = {
  'advogado-curitiba-e-regiao': { kicker: 'Atendimento na região', titulo: 'Curitiba e região' },
  'temas-juridicos': { kicker: 'Índice do site', titulo: 'Temas jurídicos' },
  'cobranca-de-dividas-araucaria': { kicker: 'Cível e Empresarial', titulo: 'Cobrança de dívidas' },
};

const paginas = [];
for (const arq of fs.readdirSync(raiz).filter((f) => f.endsWith('.html')).sort()) {
  const slug = arq.slice(0, -5);
  const html = fs.readFileSync(path.join(raiz, arq), 'utf8');
  if (!html.includes('property="og:image"')) continue;
  let card = null;
  if (especiais[slug]) card = especiais[slug];
  else if (areas[slug]) card = { kicker: 'Área de atuação', titulo: areas[slug] };
  else if (slug.endsWith('-araucaria')) {
    const trilha = html.match(/<nav class="breadcrumbs"[\s\S]*?<\/nav>/);
    const pai = trilha && trilha[0].match(/<a href="\/(advogado-[a-z-]+)">/);
    const atual = trilha && trilha[0].match(/<li aria-current="page">([^<]+)<\/li>/);
    if (pai && atual && areas[pai[1]]) card = { kicker: areas[pai[1]], titulo: atual[1].trim() };
  }
  if (card) paginas.push({ arq, slug, html, ...card });
}

const fonte = (f) => 'data:font/woff2;base64,' + fs.readFileSync(path.join(raiz, 'assets/fonts', f)).toString('base64');
const marca = 'data:image/png;base64,' + fs.readFileSync(path.join(raiz, 'assets/marca-branca-192.png')).toString('base64');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const molde = (p) => `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>
@font-face { font-family: Serifa; src: url(${fonte('hedvig-letters-serif-latin.woff2')}); }
@font-face { font-family: Sans; src: url(${fonte('instrument-sans-latin.woff2')}); }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; overflow: hidden; color: #f5f5f5; font-family: Sans;
  background: radial-gradient(120% 90% at 100% 0%, #1f1f1f 0%, #0e0e0e 55%, #0a0a0a 100%); }
.moldura { position: absolute; inset: 32px 62px; border: 1px solid #2a2a2a; padding: 52px 28px 44px; display: flex; flex-direction: column; }
.kicker { font-size: 25px; letter-spacing: .14em; text-transform: uppercase; color: #a3a3a3; }
.fio { width: 76px; height: 2px; background: #e5e5e5; margin: 34px 0 30px; }
h1 { font-family: Serifa; font-weight: 400; line-height: 1.02; letter-spacing: -.01em; max-width: 880px;
  font-size: ${p.titulo.length > 22 ? 84 : 100}px; }
.pe { margin-top: auto; display: flex; align-items: center; gap: 18px; font-size: 25px; letter-spacing: .12em; text-transform: uppercase; color: #a3a3a3; }
.pe img { width: 54px; height: 54px; opacity: .9; }
.selo { position: absolute; right: 70px; bottom: -40px; font-family: Serifa; font-size: 360px; line-height: 1; color: #fff; opacity: .05; }
</style></head><body><div class="selo">§</div><div class="moldura">
<p class="kicker">${esc(p.kicker)}</p><div class="fio"></div><h1>${esc(p.titulo)}</h1>
<p class="pe"><img src="${marca}" alt="">Advocacia Lassen · Araucária/PR</p>
</div></body></html>`;

fs.mkdirSync(path.join(raiz, 'assets/og'), { recursive: true });
const nav = await chromium.launch();
const aba = await nav.newPage({ viewport: { width: 1200, height: 630 } });
for (const p of paginas) {
  await aba.setContent(molde(p), { waitUntil: 'load' });
  await aba.evaluate(() => document.fonts.ready);
  await aba.screenshot({ path: path.join(raiz, 'assets/og', p.slug + '.jpg'), type: 'jpeg', quality: 82 });
  const url = `${BASE}/assets/og/${p.slug}.jpg?v=${VERSAO}`;
  const novo = p.html.replace(/(<meta property="og:image" content=")[^"]*(")/, `$1${url}$2`);
  if (novo !== p.html) fs.writeFileSync(path.join(raiz, p.arq), novo);
  console.log(p.slug.padEnd(36), '|', p.kicker, '|', p.titulo);
}
await nav.close();
console.log(paginas.length, 'imagens');
