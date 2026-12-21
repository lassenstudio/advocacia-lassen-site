/* =========================================================================
   ADVOCACIA LASSEN — auditoria estática do site
   -------------------------------------------------------------------------
   Uso:  node scripts/validar.mjs .
   Sai com código 1 se houver qualquer ERRO. AVISOS não reprovam.

   O site não tem build, lint nem framework de teste: este script é a
   verificação que roda antes de publicar. Ele confere metadados, links,
   âncoras, arquivos referenciados, JSON-LD, acessibilidade estrutural,
   ausência de medição embutida no HTML, sitemap e conteúdo proibido pelas
   regras de publicidade da advocacia.
   ========================================================================= */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.argv[2] || '.';

/* Arquivos de verificação de propriedade do Google (`google<hash>.html`) não
   são páginas: têm uma linha de texto, ficam fora do sitemap e não podem ser
   removidos sob pena de perder a verificação no Search Console. */
const VERIFICACAO = /^google[0-9a-f]+\.html$/i;

const files = fs.readdirSync(ROOT)
  .filter(f => f.endsWith('.html') && !VERIFICACAO.test(f));

let erros = 0, avisos = 0;
const fail = (m) => { erros++; console.log('  ERRO   ' + m); };
const warn = (m) => { avisos++; console.log('  AVISO  ' + m); };

const existe = (rel) => fs.existsSync(path.join(ROOT, rel.replace(/^\//, '')));

// Link interno sem extensão (cleanUrls do Vercel).
const resolveInterno = (href) => {
  let h = href.split('#')[0].split('?')[0];
  if (h === '') return true;                  // âncora pura
  if (h === '/') return existe('index.html');
  if (h.startsWith('/')) h = h.slice(1);
  return existe(h) || existe(h + '.html');
};

const titles = new Map(), descs = new Map(), canons = new Map();
const idsPorArquivo = new Map();

for (const f of files) {
  const html = fs.readFileSync(path.join(ROOT, f), 'utf8');
  idsPorArquivo.set(f, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1])));
}

/* ------------------------------------------------------------------ CONFIG */
console.log('=== assets/config.js ===');
const cfg = fs.readFileSync(path.join(ROOT, 'assets/config.js'), 'utf8');
const arquitetura = (cfg.match(/arquitetura:\s*'([^']*)'/) || [])[1];
if (!['gtm', 'ga4', 'null', undefined].includes(arquitetura) && !/arquitetura:\s*null/.test(cfg))
  fail(`analytics.arquitetura inválida: ${arquitetura}`);
if (arquitetura === 'gtm' && !/gtm:\s*'GTM-/.test(cfg)) fail('arquitetura "gtm" sem ID de contêiner');
if (arquitetura === 'ga4' && !/ga4:\s*'G-/.test(cfg)) fail('arquitetura "ga4" sem ID de medição');
if (!/metaPixel:\s*(?:null|'\d{10,20}')/.test(cfg)) fail('analytics.metaPixel deve ser null ou um ID numérico');
for (const chave of ['telefoneExibicao', 'whatsapp', 'email', 'horario', 'urgencia'])
  if (!new RegExp(chave + ':').test(cfg)) fail(`config.js sem contato.${chave}`);
for (const chave of ['home', 'criminal', 'familia', 'trabalhista', 'civel'])
  if (!new RegExp('\\b' + chave + ":\\s*'").test(cfg)) fail(`config.js sem mensagens.${chave}`);
if (/(senha|password|secret|api[_-]?key|token)\s*:/i.test(cfg)) fail('config.js parece conter credencial');

/* ------------------------------------------------------------------ PÁGINAS */
for (const f of files) {
  console.log('\n=== ' + f + ' ===');
  const html = fs.readFileSync(path.join(ROOT, f), 'utf8');

  /* --- metadados --- */
  const title = (html.match(/<title>([\s\S]*?)<\/title>/) || [])[1];
  if (!title) fail('sem <title>');
  else {
    if (titles.has(title)) fail(`<title> duplicado com ${titles.get(title)}`);
    titles.set(title, f);
    if (title.length > 70) warn(`<title> com ${title.length} caracteres (>70)`);
  }

  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1];
  if (!desc) fail('sem meta description');
  else {
    if (descs.has(desc)) fail(`meta description duplicada com ${descs.get(desc)}`);
    descs.set(desc, f);
    if (desc.length > 165) warn(`meta description com ${desc.length} caracteres (>165)`);
  }

  const canon = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
  if (!canon) fail('sem canonical');
  else {
    if (!canon.startsWith('https://advocacialassen.com')) fail('canonical fora do domínio oficial: ' + canon);
    if (/\.html/.test(canon)) fail('canonical com .html: ' + canon);
    if (/^https:\/\/www\./.test(canon)) fail('canonical em www: ' + canon);
    if (canons.has(canon)) fail(`canonical duplicado com ${canons.get(canon)}`);
    canons.set(canon, f);
  }

  const robots = (html.match(/<meta name="robots" content="([^"]+)"/) || [])[1];
  const indexavel = !(robots && /noindex/.test(robots));

  if (!/<meta property="og:title"/.test(html)) fail('sem og:title');
  if (!/<meta property="og:image"/.test(html)) fail('sem og:image');
  if (!/<html lang="pt-BR">/.test(html)) fail('sem lang="pt-BR"');
  if (!/<meta name="viewport"/.test(html)) fail('sem viewport');

  /* --- estrutura --- */
  const h1s = [...html.matchAll(/<h1[^>]*>/g)];
  if (h1s.length !== 1) fail(`${h1s.length} elementos <h1> (esperado 1)`);
  if (!/class="skip-link"/.test(html)) fail('sem skip link');
  if (!/id="conteudo"/.test(html)) fail('sem alvo #conteudo');

  /* --- JSON-LD --- */
  const blocos = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (!blocos.length) fail('sem JSON-LD');
  for (const [, raw] of blocos) {
    let dados;
    try { dados = JSON.parse(raw); }
    catch (e) { fail('JSON-LD inválido: ' + e.message); continue; }

    const texto = JSON.stringify(dados);
    if (/"priceRange"/.test(texto)) fail('JSON-LD com priceRange');

    // Todo @id citado por referência precisa apontar para o domínio oficial.
    for (const m of texto.matchAll(/"@id":"([^"]+)"/g))
      if (!m[1].startsWith('https://advocacialassen.com')) fail('@id fora do domínio oficial: ' + m[1]);

    // Article precisa de autor nomeado (exigência do Google).
    const nos = dados['@graph'] || [dados];
    for (const no of nos) {
      if (!no || !/Article/.test(no['@type'] || '')) continue;
      const autor = no.author;
      if (!autor) { fail('Article sem author'); continue; }
      if (!autor.name) fail('Article com author sem name');
      if (!autor['@id']) fail('Article com author sem @id');
      else if (!/#(vitor|jackson)-lassen$/.test(autor['@id']))
        fail('author @id não aponta para uma Person: ' + autor['@id']);
      if (!no.datePublished) fail('Article sem datePublished');
      if (!no.dateModified) fail('Article sem dateModified');
    }
  }

  /* --- medição: nada embutido no HTML ---
     A arquitetura só pode ser injetada por site.js depois do aceite. */
  if (/googletagmanager\.com/.test(html)) fail('tag do Google embutida no HTML (deve carregar só após o aceite)');
  if (/gtag\(\s*'config'/.test(html)) fail("gtag('config') embutido no HTML");
  if (/GTM-[A-Z0-9]+/.test(html)) fail('ID de GTM embutido no HTML — pertence ao config.js');
  if (/G-[A-Z0-9]{8,}/.test(html)) fail('ID de GA4 embutido no HTML — pertence ao config.js');
  if (/connect\.facebook\.net|fbq\(/.test(html)) fail('Meta Pixel embutido no HTML');

  /* --- consentimento presente em todas as páginas --- */
  if (!/id="cookie-banner"/.test(html)) fail('sem aviso de cookies');
  if (!/data-consent="aceito"/.test(html) || !/data-consent="rejeitado"/.test(html))
    fail('aviso de cookies sem os dois botões');
  if (!/data-cookie-prefs/.test(html)) fail('sem link "Preferências de cookies" no rodapé');

  /* --- links --- */
  const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
  for (const h of hrefs) {
    if (/^(https?:|mailto:|tel:|#)/.test(h)) {
      if (h.startsWith('#') && h.length > 1) {
        const id = h.slice(1);
        if (!idsPorArquivo.get(f).has(id)) fail(`âncora inexistente nesta página: ${h}`);
      }
      continue;
    }
    if (!resolveInterno(h)) fail(`link quebrado: ${h}`);
    const [alvo, frag] = h.split('#');
    if (frag) {
      let arq = alvo.replace(/^\//, '');
      if (arq === '') arq = 'index.html';
      if (!arq.endsWith('.html')) arq += '.html';
      const ids = idsPorArquivo.get(arq);
      if (ids && !ids.has(frag)) fail(`âncora inexistente em ${arq}: #${frag}`);
    }
  }

  // Toda aba nova precisa de noopener e noreferrer (tokens extras são livres).
  for (const [tag] of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/gs)) {
    const rel = (tag.match(/rel="([^"]*)"/) || [])[1] || '';
    const tokens = rel.split(/\s+/);
    if (!tokens.includes('noopener') || !tokens.includes('noreferrer'))
      fail('target="_blank" sem noopener/noreferrer: ' + tag.replace(/\s+/g, ' ').slice(0, 100));
  }

  // WhatsApp: número oficial e mensagem já codificada.
  // encodeURIComponent preserva ! ' ( ) * - . _ ~ — o que não pode sobrar é
  // espaço bruto ou caractere acentuado.
  for (const [, url] of html.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)) {
    if (!url.startsWith('https://wa.me/554195826841')) fail('WhatsApp com número diferente do oficial: ' + url);
    if (!/\?text=/.test(url)) fail('link de WhatsApp sem mensagem: ' + url);
    else if (/[\sÀ-ɏ]/.test(url.split('?text=')[1])) fail('mensagem de WhatsApp não codificada: ' + url);
  }

  /* --- assets locais --- */
  const srcs = [...html.matchAll(/(?:src|href)="((?:assets\/|\.\/)?[^":]+\.(?:png|jpg|jpeg|webp|avif|svg|css|js|ico))"/g)].map(m => m[1]);
  /* srcset de <img> e de <source>: cada candidato é "caminho descritor". */
  for (const [, lista] of html.matchAll(/srcset="([^"]+)"/g)) {
    for (const item of lista.split(',')) {
      const caminho = item.trim().split(/\s+/)[0];
      if (caminho) srcs.push(caminho);
    }
  }
  for (const s of srcs) {
    if (/^https?:/.test(s)) continue;
    if (!existe(s)) fail(`arquivo inexistente: ${s}`);
  }

  /* --- imagens --- */
  for (const [img] of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt=/.test(img)) fail('img sem alt: ' + img.slice(0, 90));
    if (!/\bwidth=/.test(img) || !/\bheight=/.test(img)) warn('img sem width/height: ' + img.slice(0, 90));
  }

  /* --- conteúdo proibido ---
     Comentários HTML ficam de fora: registram decisão e pendência para quem
     mantém o código, não são conteúdo publicado. */
  const publicado = html.replace(/<!--[\s\S]*?-->/g, '');
  const proibido = [
    [/\b1k\+/i, 'contador "1k+"'],
    [/500\s*casos/i, '"500 casos"'],
    [/1000\+/, '"1000+"'],
    [/casos\s+conclu/i, '"casos concluídos"'],
    // "+1.000 clientes atendidos" na faixa da home: liberado por decisão do escritório (21/12/2026).
    // "24 horas" é legítimo como prazo legal (audiência de custódia).
    // Proibido apenas como promessa de disponibilidade do escritório.
    [/(atendimento|plant[ãa]o|dispon[íi]v|suporte|whatsapp|respondemos)[^.<]{0,40}24\s*h/i, 'atendimento 24h'],
    [/24\s*h(oras)?[^.<]{0,30}(por dia|todos os dias|atendimento|plant[ãa]o)/i, 'atendimento 24h'],
    [/7\s*dias\s*por\s*semana/i, 'urgência 7 dias'],
    [/08h\s*(às|as)\s*18h/i, 'horário 08h-18h'],
    // Curitiba pode aparecer como região atendida (decisão do escritório em
    // 21/12/2026, página /advogado-curitiba-e-regiao), nunca como endereço.
    [/"addressLocality"\s*:\s*"Curitiba/i, 'Curitiba como endereço (JSON-LD)'],
    [/<address\b(?:(?!<\/address>)[\s\S])*Curitiba/i, 'Curitiba como endereço'],
    [/Curitiba\s*[\/-]\s*PR/i, 'Curitiba/PR como localização'],
    [/(escrit[óo]rio|sede|unidade|filial)\s+(em|de|no centro de)\s+Curitiba/i, 'escritório em Curitiba'],
    [/Capela\W+Velha|Avestruz/i, 'endereço desativado (Capela Velha)'],
    [/B\.?\s?F\.?\s?B\.?/, 'iniciais B.F.B.'],
    [/★|⭐|nota\s*5[,.]0|5\s*estrelas/i, 'estrelas fixas / nota 5'],
    [/perfil\s+verificado/i, '"perfil verificado"'],
    [/\d+\s+avalia[çc][õo]es/i, 'quantidade de avaliações'],
    [/agende\s+agora/i, '"Agende agora"'],
    [/contrate\s+agora/i, '"Contrate agora"'],
    [/urg[êe]ncia:\s*ligar\s+agora/i, '"Urgência: ligar agora"'],
    [/advogado\s+s[êe]nior/i, '"Advogado Sênior"'],
    [/especialista\s+em\s+direito/i, '"Especialista em Direito"'],
    [/nota\s+à\s+imprensa/i, '"Nota à Imprensa"'],
    [/agende\s+sua\s+consulta/i, '"Agende sua Consulta"'],
    [/garantimos\s+(o\s+)?resultado|resultado\s+garantido|solu[çc][ãa]o\s+garantida/i, 'promessa de resultado'],
    [/pendente\s+de\s+aprova[çc][ãa]o/i, 'conteúdo pendente de aprovação'],
    [/desconfie\s+de/i, 'recomendação para desconfiar de terceiros'],
    [/chatgpt\.site/i, 'domínio do projeto de referência'],
    [/PLACE_ID|COLOQUE_AQUI|TODO:/,'placeholder exposto ao público'],
  ];
  for (const [re, nome] of proibido) {
    const m = publicado.match(re);
    if (m) fail(`conteúdo proibido — ${nome} → "${m[0]}"`);
  }

  /* --- dados oficiais obrigatórios --- */
  if (!/554195826841/.test(html)) fail('sem link de WhatsApp');
  if (!/09h\s*(às|as)\s*17h/.test(html)) warn('não menciona o horário 09h às 17h');

  if (!indexavel) warn('página marcada como noindex — conferir se está fora do sitemap');
}

/* ------------------------------------------------------------------ SITEMAP */
console.log('\n=== sitemap.xml / robots.txt / vercel.json ===');
const sm = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
for (const loc of locs) {
  const slug = loc.replace('https://advocacialassen.com/', '');
  const arq = slug === '' ? 'index.html' : slug + '.html';
  if (!existe(arq)) fail(`sitemap aponta para página inexistente: ${loc}`);
  if (/\.html/.test(loc)) fail(`sitemap com .html: ${loc}`);
}
for (const f of files) {
  const html = fs.readFileSync(path.join(ROOT, f), 'utf8');
  const robots = (html.match(/<meta name="robots" content="([^"]+)"/) || [])[1];
  const slug = f === 'index.html' ? '' : f.replace(/\.html$/, '');
  const url = 'https://advocacialassen.com/' + slug;
  const noindex = robots && /noindex/.test(robots);
  if (!noindex && !locs.includes(url)) fail(`página indexável fora do sitemap: ${f}`);
  if (noindex && locs.includes(url)) fail(`página noindex presente no sitemap: ${f}`);
}

const rb = fs.readFileSync(path.join(ROOT, 'robots.txt'), 'utf8');
if (!/Sitemap: https:\/\/advocacialassen\.com\/sitemap\.xml/.test(rb)) fail('robots.txt sem referência ao sitemap');
if (/Disallow:\s*\/(assets|.*\.(css|js|png|jpg))/i.test(rb)) fail('robots.txt bloqueia CSS/JS/imagens');

const vc = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
if (vc.cleanUrls !== true) fail('vercel.json sem cleanUrls');
if (vc.trailingSlash !== false) fail('vercel.json sem trailingSlash: false');
const redir = (vc.redirects || []).find(r => JSON.stringify(r.has || '').includes('www.advocacialassen.com'));
if (!redir) fail('vercel.json sem redirecionamento de www para o domínio principal');
else if (redir.permanent !== true) fail('redirecionamento de www não é 301');

console.log(`\n──────────────\nERROS: ${erros}   AVISOS: ${avisos}\n`);
process.exit(erros ? 1 : 0);
