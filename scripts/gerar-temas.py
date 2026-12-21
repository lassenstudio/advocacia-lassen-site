# Gera temas-juridicos.html a partir de notas-juridicas.html (cabeçalho e rodapé) e dos temas da home.
# Uso: python -X utf8 scripts/gerar-temas.py .
import os, re, sys, json, html
os.chdir(sys.argv[1])
BASE = 'https://advocacialassen.com'
src = open('notas-juridicas.html', encoding='utf8', newline='').read()
assert '\r\n' not in src
idx = open('index.html', encoding='utf8').read()

# Áreas e temas na mesma ordem e com os mesmos nomes da home
areas = []
for m in re.finditer(r'<li class="frente">\s*<h3><a class="frente-link" href="(/advogado-[a-z-]+)"><span>([^<]+)</span></a></h3>.*?<p class="frente-temas">(.*?)</p>', idx, re.S):
    temas = re.findall(r'<a class="chip" href="(/[a-z0-9-]+)">([^<]+)</a>', m.group(3))
    areas.append((m.group(1), m.group(2), temas))
assert len(areas) == 5, len(areas)

def ancora(href):
    return href.replace('/advogado-', '').replace('-araucaria', '')

def desc(href):
    h = open(href[1:] + '.html', encoding='utf8').read()
    return html.unescape(re.search(r'<meta property="og:description" content="([^"]*)"', h).group(1))

titulo = 'Temas jurídicos atendidos em Araucária/PR | Advocacia Lassen'
descricao = 'Todos os temas com página própria no site da Advocacia Lassen, organizados por área: criminal, família, trabalhista, cível e empresarial. Araucária/PR.'
url = BASE + '/temas-juridicos'

# <head>
s = src
s = s.replace('<title>Notas Jurídicas | Advocacia Lassen</title>', f'<title>{titulo}</title>')
s = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{descricao}">', s, count=1)
s = s.replace(f'href="{BASE}/notas-juridicas"', f'href="{url}"', 1)
s = s.replace(f'<meta property="og:url" content="{BASE}/notas-juridicas">', f'<meta property="og:url" content="{url}">')
s = s.replace('<meta property="og:title" content="Notas Jurídicas | Advocacia Lassen">', f'<meta property="og:title" content="{titulo}">')
s = re.sub(r'<meta property="og:description" content="[^"]*">', '<meta property="og:description" content="Os temas com página própria, organizados por área, para encontrar a orientação certa antes do primeiro contato.">', s, count=1)
s = re.sub(r'<meta property="og:image" content="[^"]*">', f'<meta property="og:image" content="{BASE}/assets/og/temas-juridicos.jpg?v=2026-12t">', s, count=1)  # imagem própria, de scripts/gerar-og.mjs

itens = []
pos = 1
for href, nome, temas in areas:
    for th, tn in temas:
        itens.append({"@type": "ListItem", "position": pos, "name": tn, "url": BASE + th}); pos += 1
ld = {"@context": "https://schema.org", "@graph": [
    {"@type": "BreadcrumbList", "@id": url + "#breadcrumb", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Início", "item": BASE + "/"},
        {"@type": "ListItem", "position": 2, "name": "Temas jurídicos"}]},
    {"@type": "CollectionPage", "@id": url + "#pagina", "name": titulo, "url": url, "description": descricao,
     "isPartOf": {"@id": BASE + "/#website"}, "publisher": {"@id": BASE + "/#escritorio"},
     "mainEntity": {"@type": "ItemList", "numberOfItems": len(itens), "itemListElement": itens}}]}
s = re.sub(r'<script type="application/ld\+json">.*?</script>',
           '<script type="application/ld+json">\n' + json.dumps(ld, ensure_ascii=False, indent=2) + '\n</script>', s, count=1, flags=re.S)

# <main>
blocos = []
for href, nome, temas in areas:
    lis = '\n'.join(
        f'          <li><a class="situacao situacao--link tema-indice-link" href="{th}"><span>{tn}<small>{html.escape(desc(th))}</small></span></a></li>'
        for th, tn in temas)
    blocos.append(f'''        <h2 id="{ancora(href)}" class="area-grupo-rotulo tema-indice-area">{nome}</h2>
        <p class="tema-indice-ver"><a class="link-arrow" href="{href}">Ver a área de {nome}</a></p>
        <ul class="situacoes tema-indice-lista">
{lis}
        </ul>''')
atalhos = ' '.join(f'<a class="chip" href="#{ancora(h)}">{n}</a>' for h, n, _ in areas)
main = f'''<main id="conteudo">

  <!-- ================= CAPA ================= -->
  <section class="band-dark area-capa capa-simples" aria-labelledby="temas-titulo">

    <div class="wrap">
      <div class="area-capa-texto">
        <nav class="breadcrumbs" aria-label="Trilha de navegação">
          <ol>
            <li><a href="/">Início</a></li>
            <li aria-current="page">Temas jurídicos</li>
          </ol>
        </nav>
        <h1 id="temas-titulo" class="area-titulo">
          <span class="cl"><span>Todos os temas,</span></span>
          <span class="cl cl--ouro"><span>organizados por área.</span></span>
        </h1>
        <p class="capa-lead">Cada tema tem uma página com o que a lei prevê, os documentos que
          ajudam na primeira conversa e as dúvidas mais comuns. Se o seu caso não estiver aqui,
          fale com o escritório pelo WhatsApp.</p>
        <p class="frente-temas tema-indice-atalhos">{atalhos}</p>
      </div>
    </div>
  </section>

  <section class="band-light" aria-label="Temas por área">
    <div class="wrap tema-indice">
{chr(10).join(blocos)}

      <div class="tema-indice-ajuda">
        <h2 class="area-grupo-rotulo">Não encontrou o seu caso?</h2>
        <p>Responda às perguntas da triagem ou envie uma mensagem. O escritório indica se pode ajudar e qual área cuida do assunto.</p>
        <p class="btn-row"><a class="btn" href="/#triagem">Responder às perguntas</a>
          <a class="btn btn--line" href="https://wa.me/554195826841?text=Ol%C3%A1!%20Vim%20pelo%20site%20da%20Advocacia%20Lassen%20e%20gostaria%20de%20organizar%20um%20primeiro%20contato." target="_blank" rel="noopener noreferrer" data-ev="whatsapp_click" data-ev-local="temas-indice">Conversar pelo WhatsApp</a></p>
      </div>

      <div class="disclaimer disclaimer--largo">
        <p>Conteúdo informativo. Cada caso depende de análise individual e nenhuma página promete
          resultado. Publicidade profissional de caráter informativo.</p>
      </div>
    </div>
  </section>

</main>'''
s = re.sub(r'<main id="conteudo">.*?</main>', lambda m: main, s, count=1, flags=re.S)
for a, b in [('<body data-pagina="notas">', '<body data-pagina="temas">'),
             ('<a href="/notas-juridicas" aria-current="page">Notas Jurídicas</a>', '<a href="/notas-juridicas">Notas Jurídicas</a>'),
             ('data-assunto="Notas Jurídicas" data-campanha="notas-juridicas"', 'data-assunto="Temas jurídicos" data-campanha="temas-juridicos"')]:
    assert s.count(a) == 1, a
    s = s.replace(a, b)
assert 'notas-titulo' not in s and 'note-card' not in s
open('temas-juridicos.html', 'w', encoding='utf8', newline='').write(s)
print('temas', len(itens), 'areas', len(areas))
