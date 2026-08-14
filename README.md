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
notas-juridicas.html                          Listagem das notas
nota-*.html                                   Notas Jurídicas (6)
politica-de-privacidade.html                  Política de Privacidade
assets/config.js                              Dados oficiais (fonte única)
assets/site.js                                Comportamento + consentimento + eventos
assets/site.css                               Design system (faixas semânticas)
sitemap.xml / robots.txt / vercel.json        SEO técnico e configuração de deploy
```

As pastas `_memoria/`, `identidade/`, `marketing/`, `saidas/`, `scripts/`,
`templates/`, `dados/`, `.claude/` e o `CLAUDE.md` são do workspace interno
de marketing (MazyOS) que vive na mesma pasta. Não fazem parte do site e
estão excluídas do deploy pelo `.vercelignore`.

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

---

## Consentimento e medição

A regra é simples: **antes do aceite, nada de medição.**

- Nenhuma tag do Google está embutida no HTML. O contêiner só é injetado
  por `assets/site.js` depois que o visitante aceita.
- Enquanto não há resposta ao aviso: nenhum script externo de análise,
  nenhuma requisição de métricas, nenhum cookie de análise, nenhum evento.
  A função `track()` é um no-op sem consentimento.
- O Consent Mode v2 nasce com tudo negado (`consent default`) e só é
  atualizado no aceite.
- Ao recusar ou revogar, os cookies `_ga`, `_gid`, `_gat` e `_gcl_*` são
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

Hoje está em `'gtm'`. Nunca colocar os dois: a mesma visita seria contada
duas vezes. Se o GA4 for medido pelo GTM (o caso atual), o `gtag.js`
direto não pode existir. Ferramenta com ID vazio não carrega.

### Eventos

Disparados por `data-ev` no HTML, sempre condicionados ao consentimento:

`whatsapp_click`, `phone_click`, `route_click`, `google_reviews_click`,
`triage_started`, `triage_completed`, `legal_note_read`,
`legal_note_share`, `area_page_view`, `unit_selected`.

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

---

## Regras de conteúdo

Publicidade de advogado tem limite legal (Provimento CFOAB 205/2021 e
Código de Ética). O que **não** pode voltar ao site:

- Números de casos, clientes atendidos ou desempenho ("1k+ casos",
  "500 casos", "1000 clientes").
- Atendimento 24 horas, plantão sete dias por semana ou horário que não
  seja o real (segunda a sexta, das 09h às 17h).
- Curitiba como endereço físico do escritório.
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

- **Link de avaliação direta no Google (sede).** O botão "Avaliar no
  Google" hoje abre o perfil da unidade Costeira
  (`maps?cid=5347423888633444923`), onde a pessoa ainda precisa clicar em
  "Escrever uma avaliação". O link de um clique tem o formato
  `https://search.google.com/local/writereview?placeid=<PLACE_ID>` e exige
  o **Place ID**, que não é derivável do `cid`. Ele aparece no Perfil da
  Empresa no Google, em "Peça avaliações" → copiar link.

  Em 14/08/2026 foram testados os dois identificadores que a ficha pública
  expõe na URL do Maps — o par hexadecimal `0x94dd035b3206066f:0x4a35ddb1e16f3a3b`
  e o `/g/11kpr30xp_` — e o `writereview` devolveu 404 para os dois. Não
  adianta repetir a tentativa: só o Place ID em formato `ChIJ…` serve, e ele
  vem do Perfil da Empresa. A conta `advlassen@gmail.com` não tem acesso a
  esse perfil (`business.google.com/locations` responde "Você não adicionou
  nenhuma empresa"), então o link precisa vir de quem administra a ficha.
- **Perfil público da Unidade Capela Velha.** Enquanto não houver URL
  oficial dessa unidade, o cartão dela exibe apenas "Traçar rota". O
  perfil da sede não pode ser usado como se fosse o da Capela Velha.
- **A propriedade do Analytics precisa passar a ser do escritório.** Em
  14/08/2026 o contêiner `GTM-K7SS4RGS` foi retirado do site e a
  `arquitetura` passou de `'gtm'` para `'ga4'`. O motivo não foi só a
  medição: o contêiner estava vazio *e* não é do escritório.

  ```bash
  curl -s "https://www.googletagmanager.com/gtm.js?id=GTM-K7SS4RGS" | grep -o '"tags":\[[^]]*\]'
  ```

  A resposta era `"tags":[]`. O contêiner existia na versão 2 e não tinha
  nenhuma tag, nem do GA4 `G-S3Q6B2P3VT` nem de qualquer outra coisa: o
  visitante aceitava os cookies, baixava 322 KB de contêiner e nada era
  registrado. Isso explica o teste local anterior, em que o contêiner
  carregava (`gtm.load`) sem gravar `_ga` nem chamar o GA4.

  O problema maior é de segurança. Um contêiner do Tag Manager pode
  publicar tags de HTML personalizado, isto é, JavaScript arbitrário que
  roda no domínio de quem o carrega. Como o contêiner é de terceiro,
  manter o site carregando-o significava dar a alguém de fora um ponto de
  injeção permanente em `advocacialassen.com`, ativado no aceite dos
  cookies. Estar vazio hoje não impede a versão 3 de não estar. O
  `gtag.js` do GA4 não tem essa propriedade: ele só envia medição para uma
  propriedade fixa e não executa código de terceiro.

  A propriedade `G-S3Q6B2P3VT`, essa, está viva e bem configurada. O
  `gtag.js` dela devolve config real, com medição aprimorada (pageview,
  scroll, cliques de saída, download e formulário) e Google Signals
  desativado em todas as regiões. Por isso o site passou a chamá-la
  diretamente: é melhor do que não medir nada, e a página ficou 322 KB
  mais leve para quem aceita.

  **O que ainda falta, e depende do escritório.** Nem o contêiner nem a
  propriedade estão sob a conta do escritório. Verificado em 14/08/2026
  com `iranivitorlassenjunior@gmail.com`, a mesma conta do Search Console:
  `tagmanager.google.com` oferece "Criar conta" (nenhuma conta existente)
  e `analytics.google.com` cai na tela de boas-vindas (nenhuma
  propriedade). Ou seja, os dados que estão sendo coletados hoje vão para
  uma propriedade que o escritório não consegue abrir.

  Caminho recomendado: criar uma propriedade GA4 na conta do próprio
  escritório e trocar `analytics.ga4` em `config.js`. É uma linha. Quem
  cria precisa aceitar os Termos de Serviço do Google Analytics e o termo
  de tratamento de dados em nome do escritório, o que é decisão de sócio e
  não pode ser feito por terceiros. Feito isso, o escritório passa a ser
  dono do histórico a partir daquela data.

  Não repor `'gtm'` em `arquitetura` enquanto o escritório não controlar um
  contêiner próprio. Se um dia houver Google Ads e Meta Ads para gerenciar,
  um contêiner próprio volta a fazer sentido; um contêiner de terceiro,
  nunca.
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
