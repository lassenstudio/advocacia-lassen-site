# Rastreamento — advocacialassen.com

Como o site mede visitas, origem e contatos. Código em `assets/site.js`;
IDs e endereços em `assets/config.js`. Este arquivo fica fora do deploy
(`.vercelignore`).

## 1. Regra de ouro: consentimento

| Situação | O que acontece |
|---|---|
| Sem decisão no banner | Nada sai do navegador. Nenhum script de terceiro, nenhum evento enfileirado. |
| "Recusar" | Igual a sem decisão. Gravado `lassen_consent = rejeitado` no localStorage. |
| "Aceitar" | Carrega gtag.js (GA4 + Google Ads) e o Pixel da Meta; eventos passam a ir ao GA4, ao Ads (só conversões), à Meta (só `Contact`) e ao Lassen Hub. |

Consent Mode v2 começa com tudo `denied`; o aceite concede. A escolha pode
ser revista em "Preferências de cookies", no rodapé.

Nunca é enviado nem guardado: nome, telefone, e-mail, texto digitado, relato
do caso, e as respostas de **momento**, **prazo** e **como conheceu** da triagem.

## 2. Eventos

Todos recebem automaticamente `page_path` (só o caminho, sem query string) e
`area` (da página; ausente fora das páginas de área/tema).

| Evento | Quando | Parâmetros próprios | GA4 | Ads | Meta | Hub |
|---|---|---|---|---|---|---|
| `whatsapp_click` | clique em qualquer link do WhatsApp; envio da triagem | `local`, `posicao` | ✔ | conversão | `Contact` | ✔ |
| `phone_click` | clique em `tel:` | `local`, `posicao` | ✔ | conversão | — | ✔ |
| `route_click` | "Traçar rota" | `local`, `posicao`, `unidade` | ✔ | — | — | ✔ |
| `google_reviews_click` | "Abrir no Google" / "Avaliar no Google" | `local`, `posicao`, `unidade` | ✔ | — | — | ✔ |
| `triage_started` | primeira resposta da triagem | — | ✔ | — | — | ✔ |
| `triage_step` | cada resposta da triagem | `step` (1–5) | ✔ | — | — | ✔ |
| `triage_completed` | "Conversar no WhatsApp" na triagem | `area`, `unidade` (só isso) | ✔ | — | — | ✔ |
| `legal_note_read` | leitor chega ao fim de uma nota jurídica | `label`, `nota` (slug) | ✔ | — | — | ✔ |
| `unit_selected` | escolha de unidade na triagem | `label`, `local`, `posicao` | ✔ | — | — | — |
| `area_page_view` | abertura de página de área | `label` | ✔ | — | — | — |
| `legal_note_share`, `contact_save` | compartilhar nota / salvar contato | `local`, `posicao` | ✔ | — | — | — |
| `cookie_consent` | aceite | `label` | ✔ | — | — | — |

`triage_completed` **não** é conversão no Ads: a triagem também dispara
`whatsapp_click`, e contar os dois duplicaria o contato.

### `local` e `posicao`

`local` é o `data-ev-local` exato do botão (ex.: `rodape`, `hero`,
`area-familia-destaque`, `faq-cta`, `nota-guarda`). `posicao` agrupa:

| `posicao` | `local` de origem |
|---|---|
| `topo` | `cabecalho`, `hero` |
| `flutuante` | `flutuante`, `barra-mobile` |
| `rodape` | `rodape` |
| `triagem` | triagem da home |
| `pagina_area` | demais botões dentro de página de área/tema |
| `conteudo` | demais botões fora delas |

### `area` e `unidade`

`area`: `criminal`, `familia-sucessoes`, `trabalhista`, `civel`,
`empresarial` (na triagem, também `nao-sei` — no GA4 a triagem envia o rótulo
como aparece na tela; no Hub, o slug). Páginas de tema herdam a área:
prisão em flagrante → criminal; pensão alimentícia e união estável →
familia-sucessoes; rescisão indireta → trabalhista.

`unidade`: `costeira`, `capela-velha` (pelo link de rota/Google) ou, na
triagem, `costeira`, `capela-velha`, `digital`.

## 3. Origem do contato (UTM e "Ref")

Na **primeira página** da visita, o site lê `utm_source`, `utm_medium` e
`utm_campaign`, normaliza (minúsculas, sem acento, só `a-z0-9-`) e guarda em
`sessionStorage` (`lassen_origem`). Vale o primeiro toque: some ao fechar a
aba e não muda se o visitante clicar em outro link com UTM na mesma aba.

No clique do WhatsApp, a mensagem ganha **uma linha no fim**:

```
Olá! Vim pelo site da Advocacia Lassen e gostaria de organizar um primeiro contato.

Ref: ig-bio
```

| Origem | Ref |
|---|---|
| sem `utm_source` (inclui anúncio só com `gclid`) | `site` |
| `utm_medium=gbp` | `gbp-<campanha>` |
| `utm_medium` = `cpc`, `ppc`, `paid` ou `ads` | `<fonte>-ads-<campanha>` |
| qualquer outro | `<fonte>-<meio>` |

Fonte abreviada: instagram→`ig`, facebook→`fb`, google→`g`, whatsapp→`wa`,
youtube→`yt`, tiktok→`tt`, linkedin→`li`; outras ficam como vieram. Máximo
de 40 caracteres.

Limites: o Ref só entra no clique esquerdo simples com JavaScript ativo
(Ctrl+clique, botão do meio ou JS desligado abrem o link original, sem Ref).
O link `wa.me/554195826841` e o texto base não mudam. `gclid`/`fbclid` nunca
vão para a mensagem.

## 4. Convenção de UTM e links prontos

Sempre minúsculas, sem acento, palavras separadas por hífen.

| Onde | `utm_source` | `utm_medium` | `utm_campaign` |
|---|---|---|---|
| Bio do Instagram | `instagram` | `bio` | `perfil` |
| Stories | `instagram` | `stories` | tema ou mês (`guarda-2026-11`) |
| Post/Reels (link na legenda não clica; usar só em link de stories/bio) | `instagram` | `post` | tema |
| Perfil do Google — Costeira | `google` | `gbp` | `costeira` |
| Perfil do Google — Capela Velha | `google` | `gbp` | `capela-velha` |
| Google Ads | `google` | `cpc` | nome da campanha |
| Meta Ads | `instagram` ou `facebook` | `paid` | nome da campanha |
| Status do WhatsApp | `whatsapp` | `status` | tema |

| Link | URL | Ref |
|---|---|---|
| Bio do Instagram | `https://advocacialassen.com/?utm_source=instagram&utm_medium=bio&utm_campaign=perfil` | `ig-bio` |
| Stories (exemplo) | `https://advocacialassen.com/?utm_source=instagram&utm_medium=stories&utm_campaign=guarda-2026-11` | `ig-stories` |
| GBP Costeira (campo "Site") | `https://advocacialassen.com/?utm_source=google&utm_medium=gbp&utm_campaign=costeira` | `gbp-costeira` |
| GBP Capela Velha (campo "Site") | `https://advocacialassen.com/?utm_source=google&utm_medium=gbp&utm_campaign=capela-velha` | `gbp-capela-velha` |
| Google Ads (exemplo) | URL final da página + sufixo abaixo | `g-ads-trabalhista-araucaria` |
| Meta Ads (exemplo) | `https://advocacialassen.com/advogado-familia-araucaria?utm_source=instagram&utm_medium=paid&utm_campaign=familia-2026-11` | `ig-ads-familia-2026-11` |

Stories e links de página interna também funcionam: troque a home pela página
(ex.: `/pensao-alimenticia-araucaria?utm_source=...`).

**Google Ads:** o `gclid` sozinho dá `Ref: site`. Em cada campanha, preencher
**Configurações → Opções de URL da campanha → Sufixo do URL final** com, por
exemplo, `utm_source=google&utm_medium=cpc&utm_campaign=trabalhista-araucaria`.
Mantenha a codificação automática (gclid) ligada: as duas coisas convivem.

## 5. Lassen Hub — formato do envio

Ativação em `assets/config.js` (os dois vazios = nada é enviado):

```js
LASSENHUB_TRACK_URL: 'https://app.lassenhub.tech/api/<rota-do-receptor>',
LASSENHUB_SITE_ID: '<id-do-site-no-hub>'
```

Só eventos marcados "Hub" na tabela da seção 2, e só com aceite. Envio por
`navigator.sendBeacon`; se o navegador recusar, `fetch` com `keepalive`,
`mode: 'no-cors'` e `credentials: 'omit'`. Uma requisição por evento.

**Requisição**

```
POST <LASSENHUB_TRACK_URL>
Content-Type: text/plain;charset=UTF-8

{"site_id":"advocacialassen","event":"triage_completed","page_path":"/","area":"familia-sucessoes","unidade":"capela-velha","step":null,"utm_source":"google","utm_medium":"gbp","utm_campaign":"capela-velha","ref":"gbp-capela-velha","timestamp":"2026-11-10T21:22:41.193Z"}
```

O corpo é JSON, mas vai como `text/plain`: é o único tipo que o sendBeacon
manda a outro domínio sem preflight de CORS. O receptor deve ler o corpo
como texto e fazer `JSON.parse`.

| Campo | Tipo | Valores |
|---|---|---|
| `site_id` | string | valor de `LASSENHUB_SITE_ID` |
| `event` | string | `whatsapp_click`, `phone_click`, `triage_started`, `triage_step`, `triage_completed`, `route_click`, `google_reviews_click`, `legal_note_read` |
| `page_path` | string | caminho, sem query string (ex.: `/advogado-criminal-araucaria`) |
| `area` | string \| null | slug da seção 2 ou `nao-sei` |
| `unidade` | string \| null | `costeira`, `capela-velha`, `digital` |
| `step` | number \| null | 1–5, só em `triage_step` (acrescentado ao contrato: sem ele o evento não diz nada) |
| `utm_source`, `utm_medium`, `utm_campaign` | string \| null | já normalizados, até 60 caracteres |
| `ref` | string | mesmo código da mensagem do WhatsApp (`site` quando sem UTM) |
| `timestamp` | string | ISO 8601 em UTC, relógio do navegador |

Não há identificador de visitante, de sessão nem de dispositivo.

**O receptor deve:**

- aceitar `POST` com `text/plain` e responder `204` (o site não lê a resposta);
- validar `site_id`, aceitar só os 8 nomes de evento, rejeitar corpo acima de
  ~1 KB e campos fora da lista ou acima de 60 caracteres;
- **não gravar IP nem user agent**, e não registrá-los em log: desligar o
  access log da rota no proxy (nginx: `access_log off;` no `location`, ou
  formato sem `$remote_addr`/`$http_user_agent`) e não logar headers na app;
- ignorar cookies (o sendBeacon pode levar cookies `SameSite=None` do domínio
  do Hub; não usar para nada);
- preferir a hora do servidor para ordenação; `timestamp` é só referência;
- se quiser limite de taxa, fazê-lo em memória e por janela curta, sem gravar.

### Envio legado (`/api/cliques`)

Continua ativo até o receptor novo estar no ar e o dono confirmar a remoção.
Desde o commit `b13e881`, também só sai com aceite. Dispara no clique do
WhatsApp com `{ pagina, gclid, fbclid, utmSource, utmMedium, utmCampaign,
utmTerm, utmContent }` em JSON para `https://app.lassenhub.tech/api/cliques`.

## 6. GA4, Ads e Search Console — configuração no painel

GA4 (`G-S3Q6B2P3VT`):

1. **Administrador → Eventos-chave:** marcar `whatsapp_click`, `phone_click` e
   `triage_completed`.
2. **Administrador → Definições personalizadas → Dimensões** (escopo evento):
   `area`, `local`, `posicao`, `unidade`, `step`, `nota`, `page_path`. Sem
   isso, os parâmetros aparecem no DebugView mas não nos relatórios.
3. **Vinculações de produtos:** Google Ads e Search Console.

Google Ads (`AW-18353866361`): `whatsapp_click` e `phone_click` já chegam como
conversão pela própria tag. **Não importar** os eventos-chave do GA4 como
conversão também — contaria duas vezes.

Search Console: a propriedade já está verificada (meta tag na home e
`googlef86775a75e3a9f65.html` — não remover nenhum dos dois). Falta:
**Sitemaps → enviar `sitemap.xml`**, inspecionar a home e pedir indexação, e
vincular ao GA4 (item 3 acima).

## 7. Roteiro de testes

Em janela anônima, com DevTools aberto (aba Rede, filtro
`google|facebook|lassenhub`):

1. **Sem decisão:** navegar, clicar em WhatsApp, fazer a triagem → nenhuma
   linha na Rede. Console sem erro.
2. **Recusar:** mesma coisa → nenhuma linha. Reabrir "Preferências de
   cookies" no rodapé e conferir que a escolha foi lembrada.
3. **Aceitar:** aparecem `gtag/js`, `fbevents.js` e, ao clicar no WhatsApp,
   `/api/cliques` (e o Hub, quando configurado).
4. **Tag Assistant** (tagassistant.google.com): conectar ao site, aceitar
   cookies e conferir GA4 + Ads disparando; no GA4, **DebugView** mostra
   cada evento com `page_path`, `area`, `local`, `posicao`.
5. **Triagem:** responder as 5 perguntas (ou 4 no caminho preventivo); no
   DebugView, `triage_step` 1–5 e `triage_completed` só com `area`,
   `unidade` e `page_path`.
6. **Ref:** abrir a URL da bio do Instagram, clicar no WhatsApp → mensagem
   termina em `Ref: ig-bio`; link continua `wa.me/554195826841`.
7. **Celular (375 px):** banner aparece depois de rolar a capa, botões
   "Aceitar" e "Recusar" alcançáveis, barra inferior e flutuante abrem o
   WhatsApp com Ref, sem rolagem lateral.
