# Advocacia Lassen — site institucional

Site público do escritório: <https://advocacialassen.com>.

HTML estático, sem etapa de build. Cada página é um arquivo `.html` na raiz;
o Vercel serve os arquivos direto e o `vercel.json` cuida das URLs limpas
(`/advogado-criminal-araucaria`, sem `.html`) e do redirecionamento de
`www` para o domínio principal.

Publicar é `git push` na branch `main` — o Vercel faz o deploy sozinho.

---

## Estrutura

```
index.html                                    Home
advogado-criminal-araucaria.html              Área — Criminal
advogado-civel-araucaria.html                 Área — Cível
advogado-familia-araucaria.html               Área — Família e Sucessões
advogado-trabalhista-araucaria.html           Área — Trabalhista
advogado-empresarial-araucaria.html           Área — Empresarial
*-araucaria.html (sem advogado-)              Temas (27 em 21/12/2026), um por assunto
advogado-curitiba-e-regiao.html               Região atendida (sede continua em Araucária)
temas-juridicos.html                          Índice de todos os temas, por área
notas-juridicas.html                          Listagem das notas
nota-*.html                                   Notas Jurídicas (11 em 21/12/2026)
politica-de-privacidade.html                  Política de Privacidade
404.html                                      Página não encontrada (noindex, fora do sitemap)
assets/config.js                              Dados oficiais (fonte única)
assets/site.js                                Comportamento + consentimento + eventos
assets/site.css                               Design system (faixas semânticas)
assets/fonts/                                 Fraunces + Geist, auto-hospedadas (latin)
assets/advocacia-lassen.vcf                   Cartão de contato ("Salvar contato na agenda")
sitemap.xml / robots.txt / vercel.json        SEO técnico e configuração de deploy
```

As pastas `_memoria/`, `identidade/`, `marketing/`, `saidas/`, `scripts/`,
`templates/`, `dados/`, `.claude/` e o `CLAUDE.md` são do workspace interno
de marketing (MazyOS) que vive na mesma pasta. Não fazem parte do site e
estão excluídas do deploy pelo `.vercelignore`.

---

## Como as páginas se ligam

Três níveis, do mais amplo para o mais específico:

```
home  ──►  área (5)  ──►  tema (4)
 ▲          │              │
 └──────────┴──────────────┘   volta para a triagem da home
```

- A home lista as áreas em `#areas` e os temas em `#temas`. **Página de tema
  sem link na home e na área correspondente vira página órfã** — foi o que
  aconteceu com as quatro atuais até 27/08/2026, quando só o `sitemap.xml`
  apontava para elas.
- Cada página de área abre a caixa "Temas desta área" quando existe pelo menos
  um tema dentro dela, e cita o tema no texto corrido da lista de situações
  atendidas. Cível e Empresarial ainda não têm tema — a caixa não aparece.
- O botão secundário das páginas internas leva a `/?triagem=<área>#triagem`.
  O `site.js` lê esse parâmetro e já marca a área no formulário; valor
  desconhecido é ignorado e a triagem abre em branco. As chaves aceitas são
  `criminal`, `familia`, `trabalhista`, `civel` e `empresarial`.
- Ao criar página de tema nova: link na home (`#areas`, dentro da área), link
  na área, item em `temas-juridicos.html` (gerado por `python scripts/gerar-temas.py .`, que lê os temas da home),
  mensagem própria em `LASSEN.mensagens`, entrada no `sitemap.xml` e
  `data-ev-local` próprio nos botões e imagem de compartilhamento
  (`node scripts/gerar-og.mjs .`, que cria `assets/og/<página>.jpg` e troca o
  `og:image`; precisa do Playwright). Depois do commit, rodar
  `python -I -X utf8 scripts/gerar-sitemap-llms.py .`: atualiza o `<lastmod>`
  do sitemap pela data do último commit que mudou o conteúdo de cada página
  (troca só de `?v=` não conta) e regera o `llms.txt` (resumo do escritório e
  lista das páginas para assistentes de IA, só com dados já publicados).
- Desde 21/12/2026 a home mostra no celular só os 3 primeiros temas de cada
  área e um link "Ver os N temas" para `/temas-juridicos#<área>`. No
  computador a lista aparece inteira. Todas as páginas têm "Todos os temas"
  no rodapé e no menu Áreas do topo.

---

## Dados oficiais ficam em um lugar só

`assets/config.js` é a fonte única de telefone, WhatsApp, e-mail, horário,
endereços das duas unidades, OAB dos advogados, mensagens de WhatsApp por
página e IDs de medição. **Não repetir esses dados manualmente** — mudou o
telefone, muda ali.

O HTML das páginas ainda traz alguns desses valores escritos por extenso
(links `tel:`/`wa.me`, endereços no rodapé, dados estruturados JSON-LD),
porque o site não tem build e não dá para interpolar em tempo de
publicação. Quando um dado oficial mudar, alterar o `config.js` **e**
rodar a busca pelo valor antigo no repositório antes de publicar.

### Mensagens de WhatsApp por página

Cada página abre o WhatsApp com um texto próprio, definido em
`LASSEN.mensagens`. O texto identifica a origem do contato e **não** pede
que a pessoa descreva o caso — o relato acontece na conversa, não na URL.

---

## Retratos em três formatos

Os retratos da capa e da seção de advogados são servidos por `<picture>`,
que oferece AVIF, depois WebP, e cai no JPG em navegador antigo. Cada
retrato existe nos três formatos e em três larguras (420, 640 e 1000 px),
todos versionados em `assets/` — não há etapa de build para gerá-los em
tempo de publicação.

O ganho é grande porque são as imagens mais pesadas do site: os seis JPG
somam 283 KB, os WebP 114 KB e os AVIF 94 KB. Como o navegador escolhe um
formato só, e o Chrome, o Firefox e o Safari 16+ aceitam AVIF, na prática
a capa carrega cerca de um terço do que carregava.

Ao trocar uma fotografia, colocar o JPG novo em `assets/` no padrão
`retrato-<nome>-<largura>.jpg` e gerar os derivados:

```bash
node scripts/gerar-retratos.mjs
```

O script depende do `sharp`, que não é dependência deste repositório (não
há `package.json` aqui). Sem o pacote instalado, ele aceita como argumento
o caminho de um `node_modules/sharp` de outro projeto — foi assim que os
arquivos atuais foram gerados, apontando para o do Lassen Hub:

```bash
node scripts/gerar-retratos.mjs "../../../lassen-hub/node_modules/sharp"
```

As qualidades (AVIF 55, WebP 80) estão escolhidas e comentadas dentro do
script.

O `og-advocacia-lassen.jpg` continua só em JPG de propósito: quem lê a
imagem de compartilhamento é o robô do WhatsApp, do Facebook e do
LinkedIn, e nem todos leem AVIF ou WebP.

Desde 21/12/2026 as páginas de área, de tema, de Curitiba e região e o
índice de temas têm imagem própria em `assets/og/`, no visual das Notas
Jurídicas. A home, as notas, a política e as páginas de anúncio continuam
com as imagens de antes.

---

## Consentimento e medição

A regra é simples: **antes do aceite, nada de medição.**

- Nenhuma tag do Google ou da Meta está embutida no HTML. A medição só é injetada
  por `assets/site.js` depois que o visitante aceita.
- Enquanto não há resposta ao aviso: nenhum script externo de análise,
  nenhuma requisição de métricas, nenhum cookie de análise, nenhum evento.
  A função `track()` é um no-op sem consentimento.
- O Consent Mode v2 nasce com tudo negado (`consent default`) e só é
  atualizado no aceite. O aceite concede `analytics_storage` sempre, e
  `ad_storage`, `ad_user_data` e `ad_personalization` **apenas** quando
  `analytics.googleAds` está preenchido. Sem anúncios configurados o site não
  pede permissão para publicidade, porque nenhum cookie de publicidade seria
  gravado. O texto do aviso e os rótulos dos botões acompanham essa diferença
  sozinhos — o banner só existe via JavaScript, então descreve o que está de
  fato carregado em vez de uma frase fixa.
- O Pixel da Meta não usa o Consent Mode do Google: o próprio script fica
  ausente até o aceite. Correspondência avançada não é usada e nenhum dado
  digitado pelo visitante é enviado pelo site.
- Ao recusar ou revogar, os cookies `_ga`, `_gid`, `_gat`, `_gcl_*`, `_fbp` e `_fbc` são
  apagados — a recusa tem efeito prático, sem exigir limpeza manual do
  navegador.
- A preferência fica no `localStorage` (`lassen_consent`) e pode ser
  trocada pelo link **Preferências de cookies** no rodapé de qualquer
  página.

### Uma arquitetura por vez

`LASSEN.analytics.arquitetura` aceita três valores:

| valor   | o que carrega                                   |
|---------|-------------------------------------------------|
| `'gtm'` | somente o contêiner do Google Tag Manager        |
| `'ga4'` | somente o `gtag.js` do GA4                       |
| `null`  | nada                                             |

Hoje está em `'ga4'`, desde 14/08/2026 — antes disso era `'gtm'`, com o
contêiner vazio, e por isso nada era medido. O motivo da troca e a condição
para desfazê-la estão na pendência do contêiner, mais abaixo.

Nunca colocar os dois: a mesma visita seria contada duas vezes. Se um dia o
GA4 voltar a ser medido pelo GTM, o `gtag.js` direto não pode existir junto.
Ferramenta com ID vazio não carrega.

O Pixel da Meta é independente da arquitetura Google acima. Com
`analytics.metaPixel` preenchido, ele carrega diretamente apenas depois do
aceite, registra `PageView` e transforma somente `whatsapp_click` no evento
padrão `Contact`. A configuração automática de eventos (`autoConfig`) fica
desligada tanto no código quanto no Gerenciador de Eventos, evitando que a
Meta invente eventos pelo texto dos botões.

### Eventos

Disparados por `data-ev` no HTML, sempre condicionados ao consentimento:

`whatsapp_click`, `phone_click`, `route_click`, `google_reviews_click`,
`triage_started`, `triage_completed`, `legal_note_read`,
`legal_note_share`, `area_page_view`, `unit_selected`, `cookie_consent`,
`contact_save`.

`contact_save` (download do cartão de contato) é evento comum de GA4, como os
demais fora de `whatsapp_click` e `phone_click`: não vira conversão.

As fontes ficam em `assets/fonts/` e não dependem do Google Fonts, então nada
é baixado de terceiros antes do aceite. O `vercel.json` guarda esses arquivos
em cache por um ano: para trocar uma fonte, use um nome de arquivo novo.

Desde 21/12/2026 o CSS e o JavaScript de `assets/` também ficam em cache por
um ano e as imagens por 30 dias. Por isso, toda mudança em CSS ou JS exige
trocar o `?v=` em todas as páginas; sem isso, quem já visitou continua vendo a
versão antiga. Imagem trocada no mesmo nome também precisa de `?v=` novo.

Na Meta, o conjunto de dados **Advocacia Lassen - Site** usa o Pixel
`2096482924279267`. Não confundir com o conjunto **Lassen HUB**, que pertence
ao sistema interno e não deve ser instalado neste site.

---

## Google Ads

A conta existe: **890-766-8866**, na `advlassen@gmail.com` (`authuser=1`).
O cadastro foi concluído em **27/08/2026**, a interface completa está ativa e
o faturamento é manual. A campanha de Máximo desempenho criada no fluxo de
entrada permanece pausada; a operação planejada usa campanhas de Pesquisa.

### Medição ativa

Em `assets/config.js`, dentro de `analytics`:

```js
googleAds: 'AW-18353866361',
conversoes: {
  whatsapp_click: 'AW-18353866361/F52MCNywvtccEPmM569E',
  phone_click: 'AW-18353866361/wcxUCLeOgekcEPmM569E'
}
```

O mesmo `gtag.js` configura GA4 e Google Ads depois do aceite do visitante.
Os eventos mapeados disparam `conversion` com o `send_to` correspondente;
eventos fora do mapa continuam sendo apenas eventos do GA4.

Só entram como conversão os eventos que representam contato real. Contar
`area_page_view` ou `legal_note_read` como conversão ensina a campanha a
comprar tráfego que lê e vai embora.

`triage_completed` não é conversão do Ads: a conclusão da triagem também
dispara `whatsapp_click` ao abrir o WhatsApp. Mapear os dois duplicaria o mesmo
contato e contaminaria a otimização dos lances.

### Não importar eventos-chave do GA4 para o Ads

Existem dois caminhos para uma conversão chegar ao Google Ads: direto do site
pelo `gtag`, como descrito acima, ou marcada como evento-chave no GA4 e depois
importada no Ads. Este site usa o primeiro. Fazer os dois ao mesmo tempo conta
o mesmo contato duas vezes, e o lance automático passa a mirar um número
inflado.

Então, ao criar a ação de conversão no Ads, escolher "Site" e não "Importar
do Google Analytics". Os eventos-chave que já existem na propriedade
(`ads_conversion_Enviar_formul_rio_de_le_1`, `close_convert_lead`, `purchase`,
`qualify_lead`) são padrões da própria plataforma, nenhum vem do site, e
nenhum deve ser importado. O GA4 continua registrando `whatsapp_click`,
`phone_click` e os demais como eventos comuns, que é o suficiente para
análise.

### O que esperar da contagem

A medição só carrega depois do aceite de cookies, então quem recusa ou ignora
o aviso não é contabilizado. As conversões do Ads vão ficar abaixo do número
real de contatos, e isso é consequência da decisão de LGPD deste site, não um
defeito. O Consent Mode v2 já está implementado, com tudo negado por padrão e
atualização no aceite, que é justamente o que permite ao Google modelar parte
do que não foi observado. Ao comparar com o volume de conversas no WhatsApp,
contar com essa diferença.

As duas cópias que existiam no Netlify passaram a redirecionar 301 para o
domínio oficial em 15/08/2026 (ver Pendências), então não há mais endereço
paralelo capaz de receber anúncio por engano. Ainda assim, anúncio e conta do
Ads apontam para `https://advocacialassen.com/` — nunca para um
`*.netlify.app`, que continua sendo redirecionamento e cobraria um salto a
mais por clique.

---

## Search Console

Propriedade de **prefixo de URL**: `https://advocacialassen.com/`, criada e
verificada em 12/08/2026 na conta `iranivitorlassenjunior@gmail.com`. É essa
conta que passa a receber avisos de cobertura e de ações manuais.

Verificada pelo método **Tag HTML** — a metatag no `<head>` do `index.html`:

```html
<meta name="google-site-verification" content="IWtv7UftiQMiH0m1oDo5f7IDvi61IxppXZEwuwYHuBU">
```

Existe também o arquivo `googlef86775a75e3a9f65.html` na raiz, que é o método
"Arquivo HTML" da mesma propriedade. Ele **não** funciona sozinho: com
`cleanUrls: true` o Vercel responde 308 de `/googlef86775a75e3a9f65.html` para
`/googlef86775a75e3a9f65`, e o verificador do Google não segue esse
redirecionamento de forma confiável. Fica como reserva.

**Nenhum dos dois pode ser removido.** Apagar a metatag ou o arquivo derruba a
verificação e a propriedade volta a ficar inacessível.

O método "Domínio" exigiria um registro TXT no painel da Wix (ver pendência de
DNS abaixo). Os métodos "Google Analytics" e "Google Tag Manager" nunca vão
funcionar aqui: o Google procura a tag no HTML servido, e por decisão de LGPD
este site não embute nenhuma tag antes do consentimento.

### Situação em 14/08/2026

A migração de `www` para o apex terminou. Na inspeção da home o Google
responde "O URL está no Google", com **canônico selecionado igual ao URL
inspecionado** (`https://advocacialassen.com/`) e último rastreamento em
**13/08/2026**. A `/politica-de-privacidade` também já consta como indexada,
sem precisar do pedido manual que tinha ficado de fora da cota diária.

O sitemap foi lido em 13/08/2026, status **Processado**, com as 14 URLs
encontradas. O relatório de Indexação das páginas ainda mostra "Dados em
processamento" — ele leva cerca de um dia a mais que a inspeção individual.

Solicitar indexação manualmente só faz sentido depois de publicar uma
alteração de conteúdo, e a cota diária fica em torno de 10 a 12 URLs.

Publicada a revisão de texto de 14/08/2026, foi pedido rastreamento
prioritário para as 7 URLs de maior peso — a home, as 5 páginas de área e
`/notas-juridicas` —, todas com a resposta "Indexação solicitada". As 6
Notas Jurídicas e a Política de Privacidade ficaram de fora de propósito:
elas são recuperadas pelo `lastmod` do sitemap, e a fila manual não muda a
posição de nada que já esteja indexado.

### Situação em 27/08/2026

Publicada a ligação interna das páginas de tema. **As quatro páginas
estrearam em produção nesta data** — o commit que as criou estava parado na
`main` local, sem push, então até aqui elas não existiam no site publicado,
só no repositório. O sitemap passou de 14 para **18 URLs**.

Receberam `lastmod` de 27/08/2026 dez URLs: a home, as 5 páginas de área e
as 4 de tema.

Pedido de rastreamento prioritário ainda **não** foi feito — ver a pendência
correspondente. Quando for, a ordem que faz sentido é as 4 páginas de tema
primeiro (são novas, nunca foram rastreadas) e a home depois (ganhou a faixa
`#temas`). As páginas de área mudaram pouco: uma linha de expectativa, um
botão e um link no texto — o `lastmod` do sitemap dá conta delas.

Depois disso saiu uma revisão de SEO no mesmo dia, com quatro mudanças
pequenas e nenhuma reescrita de conteúdo:

- Três `meta description` passavam de 155 caracteres e eram cortadas com
  reticências na busca (`notas-juridicas`, `prisao-em-flagrante-araucaria`,
  `rescisao-indireta-araucaria`). Foram encurtadas mantendo o gancho no
  começo. **Regra:** description acima de 155 caracteres não é erro de
  validador, mas some da SERP — conferir ao criar página nova.
- `hasMap` entrou no nó `#escritorio` do JSON-LD da home, apontando para o
  perfil no Google Maps (`cid=5347423888633444923`). É o campo que amarra
  o `LocalBusiness` do site à ficha real do escritório.
- Duas notas ganharam o box "Temas relacionados" no `aside`
  (`nota-guarda-compartilhada` → pensão alimentícia,
  `nota-rescisao-contrato-de-trabalho` → rescisão indireta). O link existia
  só no sentido tema → nota; agora vai nos dois.
- `lastmod` das três páginas alteradas subiu para 27/08/2026 no sitemap.

**Duas coisas que ficaram de fora de propósito**, para não serem "corrigidas"
depois por engano:

- **`dateModified` das notas não foi mexido.** As notas declaram 11 e 12/08;
  o git registra alteração em 14/08, mas aquele commit era a reformulação dos
  travessões — estilo, não conteúdo. `dateModified` é data de mudança de
  conteúdo; `lastmod` do sitemap é data de mudança de arquivo. Divergirem é
  correto, e subir data por edição cosmética é exatamente o que a orientação
  do Google desaconselha.
- **`nota-alegacoes-abuso-de-autoridade-araucaria` continua sem link para
  página de área ou de tema.** É a única nota sem esses links, e é de
  propósito: trata de caso em curso com alegação de tortura e abuso de
  autoridade, escrita como posicionamento institucional. Pendurar "Advogado
  criminal em Araucária" ali aproxima o texto de captação de causa. A
  ausência de link é decisão, não esquecimento.

Falta `geo` (latitude e longitude) no `LocalBusiness`. Não foi adicionado
porque exige a coordenada real da sede — dado inventado não entra no site.

---

## Perfil da Empresa no Google

Fica na conta do escritório — a mesma que tem o Tag Manager e o Analytics,
**não** a `iranivitorlassenjunior@gmail.com` do Search Console. No navegador
ela responde em `?authuser=1`. Uma empresa só cadastrada: a sede, validada,
código de estabelecimento `07385559341019191327`.

A ficha é a origem de três dados usados pelo site:

| dado | valor |
|------|-------|
| `cid` (perfil público) | `5347423888633444923` |
| Place ID | `ChIJbwYGMlsD3ZQROzpv4bHdNUo` |
| Link de avaliação | `https://g.page/r/CTs6b-Gx3TVKEBM/review` |

Os três descrevem a mesma ficha. O trecho `CTs6b-Gx3TVKEBM` é base64url de
um protobuf cujo primeiro campo é o `cid` em 64 bits little-endian — dá para
conferir a transcrição do link sem depender de leitura visual.

O botão "Avaliar no Google" da home usa a forma curta, que abre o formulário
em um clique. Ela é preferível ao `writereview?placeid=…` porque continua
valendo se o Place ID mudar. O link sai do próprio painel, em "Obtenha mais
críticas" → "Link de crítica"; não é derivável do `cid`, e tentar montá-lo
com o par hexadecimal `0x94dd035b3206066f:0x4a35ddb1e16f3a3b` ou com o
`/g/11kpr30xp_` devolve 404 (testado em 14/08/2026).

Em 14/08/2026 a ficha marcava 5,0 com 1 comentário e 276 interações. Nada
disso é reproduzido no site: nota, estrela e contagem só entram se vierem do
perfil público, e o site opta por não exibi-las.

### Correções feitas em 15/08/2026

Duas divergências entre a ficha e o site foram corrigidas no painel, ambas em
verificação pelo Google (o aviso fala em até dez minutos, mas pode demorar
mais):

- **Horário.** A ficha trazia segunda a sexta das 09:00 às 18:00. O horário
  real é das 09:00 às 17:00, que é o que o site publica. Sábado e domingo
  seguem fechados. Horário divergente na ficha aparece como "Aberto agora" em
  hora que ninguém atende, e o Ads usa esse mesmo dado nas extensões.
- **Website.** A ficha apontava para `https://www.advocacialassen.com/`.
  Passou para `https://advocacialassen.com/`, o apex, pela mesma razão da
  página de destino do anúncio: o `www` responde 308 e cada clique pagava um
  redirecionamento a mais.

Quando a ficha for vinculada ao Google Ads, conferir que os dois campos já
saíram de "pendente" — a vinculação copia o que estiver publicado.

---

## Regras de conteúdo

Publicidade de advogado tem limite legal (Provimento CFOAB 205/2021 e
Código de Ética). O que **não** pode voltar ao site:

- Números de casos ou desempenho ("1k+ casos", "500 casos", "casos
  concluídos"). Exceção decidida pelo escritório em 21/12/2026: "+1.000
  clientes atendidos" na faixa de fatos da home.
- Atendimento 24 horas, plantão sete dias por semana ou horário que não
  seja o real (segunda a sexta, das 09h às 17h).
- Curitiba como endereço físico do escritório. Desde 21/12/2026 a cidade
  pode aparecer como região atendida (página `/advogado-curitiba-e-regiao`).
- "Advogado Sênior"; "Especialista" onde o correto é pós-graduado.
- Estrelas, nota ou quantidade de avaliações que não venham do perfil
  público do Google.
- Promessa de resultado, linguagem comercial agressiva, popup de captação
  ou recomendação para "desconfiar" de outros profissionais.

Fatos que o escritório não confirmou não entram no site — nem datas,
número de processo, órgão, providências, identidade de pessoa assistida
ou desfecho de caso.

---

## Testes antes de publicar

Não há framework de teste, lint ou build neste repositório: é HTML
estático servido direto. A verificação é o script de auditoria
`scripts/validar.mjs`, que percorre todas as páginas e falha quando
encontra link quebrado, âncora inexistente, arquivo ausente (inclusive
os caminhos dentro de `srcset`), JSON-LD inválido,
`title`/`description`/canonical duplicado, imagem sem `alt`, tag de
medição embutida no HTML, página fora do sitemap ou conteúdo proibido
pela lista acima.

```bash
node scripts/validar.mjs .
```

Além disso, antes de cada publicação:

- Abrir o site com a aba **Network** e confirmar que nada de
  `googletagmanager.com` carrega antes do aceite.
- Aceitar, recusar e revogar pelo link do rodapé, conferindo o efeito.
- Percorrer a página inteira só com o teclado (`Tab`), verificando o
  skip link e o foco visível.
- Conferir 360, 375, 390, 430, 768, 1024, 1366 e 1440 px, sem rolagem
  horizontal e com o banner de cookies fora dos CTAs e da barra inferior.

---

## Pendências

Dependem de informação ou acesso do escritório. Enquanto não forem
resolvidas, o site funciona — nenhum placeholder aparece para o público.

- **Rastreamento pedido em 27/08/2026 — falta o Google responder.** As 5 URLs
  entraram na fila de rastreamento prioritário na propriedade
  `https://advocacialassen.com/`: as 4 páginas de tema e a home. As quatro de
  tema voltaram "O Google não reconhece o URL" na inspeção, o esperado para
  página que estreou no mesmo dia; a home já estava indexada e foi reenviada
  por ter ganhado a faixa `#temas`. O `sitemap.xml` também foi reenviado no
  mesmo dia — ele constava como processado, mas a última leitura era de
  19/08 e registrava 14 páginas, ou seja, ainda a versão anterior às páginas
  de tema. Conferir daqui a alguns dias se a leitura do sitemap passou a
  registrar 18 páginas e se as 4 saíram de "não indexada".
- **Horário e website do Perfil da Empresa: corrigidos, aguardando o Google.**
  Em 15/08/2026 a ficha passou a segunda a sexta das 09:00 às 17:00 e o campo
  Website passou ao apex. As duas edições ficaram como "pendente" no painel,
  que é o comportamento normal de alteração em ficha validada. Conferir a
  ficha pública depois; se em alguns dias continuarem pendentes, reenviar.
  Detalhe na seção Perfil da Empresa no Google.
- **Endereço único desde 15/12/2026.** A unidade Capela Velha foi desativada
  e saiu de todas as páginas, dos dados para o Google e da triagem. O
  escritório atende na sede, Rua Manoel Ribas, 3416, Costeira.
- **As cópias antigas no Netlify: redirecionadas em 15/08/2026.** Eram
  **duas**, as duas no time `advlassen` da conta `advlassen@gmail.com`
  (login pelo Google):

  | projeto | endereço | o que servia |
  |---------|----------|--------------|
  | `advocacialassen` | `advocacialassen.netlify.app` | 115 KB da versão anterior, `<title>` citando **Curitiba** |
  | `glowing-duckanoo-29807b` | `glowing-duckanoo-29807b.netlify.app` | 73 KB de uma versão ainda mais antiga, `<title>` "Lassen Advogados Associados — Assessoria Jurídica de Excelência" |

  Nenhuma das duas tinha `noindex`, e o `/robots.txt` das duas dava 404 —
  eram rastreáveis. A primeira ainda carregava `gtag/js?id=G-S3Q6B2P3VT`
  direto, e era de lá que vinham os eventos que apareciam na propriedade
  enquanto o site oficial não media nada.

  As duas receberam por Netlify Drop um deploy de dois arquivos: um
  `_redirects` com `/* https://advocacialassen.com/:splat 301!` e um
  `index.html` de fallback com `noindex` e `canonical` para o apex. Verificado
  na mesma data: as duas respondem `301` com `Location:
  https://advocacialassen.com/`. Os deploys antigos continuam no histórico do
  Netlify, então nada foi perdido; se um dia forem republicados por engano, o
  conteúdo velho volta ao ar.

  Apagar os dois projetos resolveria em definitivo e é decisão do escritório —
  em Project configuration → General → Danger zone → Delete project. O
  redirecionamento já elimina o problema público; a exclusão só encerra o
  risco de republicação.

  Um resíduo a conhecer: o projeto `advocacialassen` ainda tem
  `www.advocacialassen.com` cadastrado como domínio próprio no Netlify. Não
  tem efeito nenhum enquanto o DNS do `www` apontar para
  `cname.vercel-dns.com`, que é o caso.

- **O contêiner do GTM está vazio.** Em 14/08/2026 a `arquitetura` passou
  de `'gtm'` para `'ga4'` por causa disso.

  ```bash
  curl -s "https://www.googletagmanager.com/gtm.js?id=GTM-K7SS4RGS" | grep -o '"tags":\[[^]]*\]'
  ```

  A resposta era `"tags":[]`. O contêiner existia na versão 2 e não tinha
  nenhuma tag, nem do GA4 `G-S3Q6B2P3VT` nem de qualquer outra coisa: o
  visitante aceitava os cookies, baixava 322 KB de contêiner e nada era
  registrado. Isso explica o teste local anterior, em que o contêiner
  carregava (`gtm.load`) sem gravar `_ga` nem chamar o GA4.

  **O contêiner e a propriedade são do escritório.** Ficam na conta
  "Advocacia Lassen", em uma segunda conta Google logada no navegador, não
  na `iranivitorlassenjunior@gmail.com` do Search Console. No Tag Manager,
  o acesso está em `?authuser=1`; a propriedade do Analytics é a
  `a393757027p536376817`, e o stream `14820788051` é o que carrega o
  `G-S3Q6B2P3VT`. Vale registrar porque a conta padrão do navegador mostra
  "Criar conta" nos dois serviços, o que já levou ao diagnóstico errado de
  que os IDs seriam de terceiros.

  A URL do stream apontava para o Netlify e foi corrigida em 15/08/2026 para
  `https://advocacialassen.com`. Fica um cuidado permanente: como as duas
  hospedagens alimentaram a mesma propriedade, relatório que cruze esse
  período precisa separar por `hostname`.

  Repor `'gtm'` em `arquitetura` só junto com uma tag de configuração do
  GA4 publicada dentro do contêiner. Uma coisa não vale sem a outra: com
  `'gtm'` e contêiner vazio, o site volta a não medir nada.

  **Google Ads não é motivo para voltar ao GTM.** O mesmo `gtag.js` carrega o
  GA4 e o Ads em um único script, e o suporte a conversão já está no código
  (ver a seção Google Ads). O contêiner passa a fazer sentido quando houver
  ferramenta de terceiro que não seja do Google — o Meta Pixel, por exemplo —
  ou quando alguém que não mexe no repositório precisar criar tags sozinho.
- **IDs de medição ficam visíveis no `config.js`.** Sem etapa de build não
  existe variável de ambiente no navegador. IDs de GTM/GA4 são públicos
  por natureza e não são segredo; qualquer credencial de verdade (chave de
  API, token) **não** pode ser colocada aqui.
- **Formulário de leads removido.** A versão anterior enviava dados para
  `https://lassen-os.vercel.app/api/leads/public`. A triagem atual roda só
  no navegador e não envia nada. Confirmar que essa mudança é definitiva
  antes de descontinuar o endpoint do outro lado.
- **Ainda há uma entrada `www` residual no índice.** Em 14/08/2026 a busca
  por `site:advocacialassen.com` traz todos os resultados no domínio apex,
  com os títulos e descrições atuais. Só ao pedir os resultados omitidos
  (`&filter=0`) aparece uma linha de `https://www.advocacialassen.com` com
  o texto do site anterior. É resíduo de índice: o 308 de `www` para o apex
  já responde, e o Google descarta essa URL sozinho na próxima varredura.
  Nada a fazer, e nada que possa ser feito por aqui — a ferramenta de
  Remoções só age dentro da propriedade verificada, e `www` não é (nem pode
  ser, já que o 308 impede servir o token de verificação nesse host).
- **DNS do domínio está na Wix.** Os nameservers são `ns14/ns15.wixdns.net`
  — o apex aponta para o Vercel (`76.76.21.21`) e o `www` para
  `cname.vercel-dns.com`, mas qualquer registro novo (TXT de verificação,
  e-mail, etc.) se cria no painel da Wix, não no Vercel nem na Hostinger.
