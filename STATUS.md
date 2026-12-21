# Estado técnico — advocacia-lassen

## 21/12/2026 — funil do WhatsApp, 5 páginas novas e capa mais leve (branch funil-paginas-2026-12)
- WhatsApp: em 17 páginas de tema, todos os botões agora levam a mensagem da própria página (antes só o flutuante e a barra). 15 diálogos ganharam `data-area` para o lead chegar ao Hub com a área certa. 2 links da política passaram a ser medidos.
- `contato-whatsapp.js`: se o Hub falhar ou demorar mais de 6 s, o visitante segue para o WhatsApp (antes ficava travado no formulário). O lead leva a origem do anúncio guardada na sessão (utm) e a página do contato. Ref continua fora da mensagem (decisão de 09/12). Eventos novos `contato_registrado` e `contato_sem_registro` no GA4.
- Páginas novas (sitemap, AREA_POR_CAMINHO, chips da home e links das páginas de área): trabalho-sem-carteira, execucao-penal, despejo-e-locacao, contratos-empresariais, nome-negativado (todas -araucaria). Conteúdo informativo com base legal citada, sem promessa de resultado. Gerador em sistema/tmp (scratchpad), molde = horas-extras.
- Capa: faixa com 5 fatos verificáveis (inclui 5 áreas e 2 advogados OAB/PR). Números de processos ou clientes só com dado confirmado pelo dono. Animação de zoom da foto desligada no celular (atrasava o LCP), retratos com `sizes` corretos para 2 colunas, imagens do alerta com lazy.
- Verificado: validar.mjs 0 erros/7 avisos (noindex); 39 páginas em 375 sem erro nem rolagem lateral; diálogo testado com Hub fora do ar e com 201 (origem google/cpc preservada entre páginas).

## 16/12/2026 — desenho "Araucária na névoa" (branch design-araucaria, aguardando aprovação)
- Pedido do dono: o azul passava imagem de site barato. Nova direção: fotografia de araucárias na névoa, verde-pinho e tinta, Hedvig Letters Serif nos títulos e Instrument Sans no texto. 34 páginas.
- Home: capa fotográfica, escritório logo depois da capa, lista de áreas com foto ao passar o mouse. Aviso de cookies à direita, para não cobrir o botão principal.
- Textos, URLs, JSON-LD, eventos e consentimento preservados. Favicons e imagem de compartilhamento refeitos.
- Fotos com licença aberta (Andre Nogueira Thomas, CC BY-SA 4.0; Giuliano Maiolini, CC BY 2.0). O crédito no rodapé é obrigatório. Não afirmar que foram tiradas em Araucária.
- Verificado: 34 páginas em 1440 e 375 sem erro, link quebrado ou rolagem lateral; home de 375 a 1920; menu, triagem, cookies, diálogo do WhatsApp, teclado e movimento reduzido; `validar.mjs` com 0 erros.
- Reverter depois de publicar: `git revert -m 1` do merge (anterior 8ccc3cf).

## 16/12/2026 — novo desenho comercial em azul (PR #4, main 8ccc3cf, publicado)
- `assets/site.css` reescrito: marinho, azul e azul-claro, fonte Archivo, capa com os dois advogados, rodapé novo. 34 páginas.
- Textos, URLs, JSON-LD, eventos e regras de consentimento preservados. Imagem de compartilhamento e favicons refeitos.
- Verificado: 34 páginas em 1440 e 375, estados da home em 820, 1024 e 1280, teclado, movimento reduzido e `validar.mjs` com 0 erros.
- Frase "24h" retirada e no ar (main f3851cb). Substitui a pendência registrada em 15/12.
- Reverter depois de publicar: `git revert -m 1` do merge.

## 15/12/2026 — "no Costeira" no ar e redesenho publicado (PR #3, main e4c37d8)
- PR #2 publicado: o bairro é masculino, "no Costeira", em todas as páginas.
- PR #3 (branch design-costeira), aprovado pelo dono e publicado: camada final "DESIGN (12/2026, segunda rodada)" em assets/site.css, efeito de texto por rolagem removido do site.js, ?v=desenho-2026-12.
- Conferido: 34 páginas em 1440 e 375 sem erro nem estouro; capturas de 390 a 1920. validar.mjs: 68 erros e 41 avisos, iguais aos anteriores (frase "atendimento 24h", decisão do dono).
- No ar: 27 páginas do sitemap com 200 e versão nova; CSS e JS iguais aos da main. Voltar atrás: reverter e4c37d8 (anterior c046497).
- Pendente do dono: frase 24h, Capela Velha no Perfil do Google, redes e anúncios, reenviar sitemap.

## 07/12/2026 — páginas de anúncio Família, Criminal, Consumidor, Imóveis e Empresarial (local, sem commit)

- Verba do Google Ads pausada a pedido do dono (07/12): primeiro montar as páginas, depois religar.
- Novas: familia.html (WhatsApp primeiro, Ref g-ads-familia-araucaria) e criminal.html (ligar primeiro, alerta de prisão, Ref g-ads-criminal-araucaria). noindex, fora do sitemap. Validador: 0 erros. 375px sem rolagem lateral, console limpo, mensagens do WhatsApp conferidas.
- Depois: consumidor.html, imoveis.html (data-area civel) e empresarial.html, mesmo modelo. Validador 0 erros; 375px sem rolagem lateral e sem erro; Ref g-ads-<área>-araucaria conferido nas três. Anúncios das 5 áreas em ../marketing/campanhas/google-ads-2026-12-07/ (CSVs pausados).
- Próximo: push (com ordem do dono) e criar as campanhas com sufixo utm_source=google&utm_medium=cpc&utm_campaign=familia-araucaria / criminal-araucaria.

## 07/12/2026 — publicado (main 81a6582)
- /trabalhista: página de anúncio do Google Ads (noindex, fora do sitemap, body data-area=trabalhista). WhatsApp com "Vim pelo Google, página Trabalhista" + Ref automático. Conferida em 375 px e no ar (200).
- Consent Mode avançado (decisão do dono em 07/12): sem aceite, carrega só o gtag do Google Ads com tudo negado e envia o aviso de conversão sem cookies; GA4, Pixel e Hub seguem só com aceite. Teste local: sem cookies, ping de conversão enviado. Política (seção 6 e 8) e aviso de cookies reescritos; dateModified 2026-12-07.
- 9 páginas temáticas: breadcrumb e mensagem do WhatsApp que diziam "rescisão indireta" corrigidos; temas no AREA_POR_CAMINHO do site.js.
- Validador: 0 erros, 2 avisos (404 e /trabalhista noindex, esperados).
- Pendente no painel do Ads (dono): link final /trabalhista + sufixo utm_source=google&utm_medium=cpc&utm_campaign=trabalhista-araucaria; formulário de leads como secundária; corrigir/remover Contato — Ligação; teste no Tag Assistant.
- Teste ponta a ponta OK (07/12): anúncio simulado → /trabalhista → WhatsApp com Ref: g-ads-trabalhista-araucaria → lead no Hub com a origem certa (confirmado pelo dono). Ads: conversão sem aceite (sem cookies) e com aceite; GA4, Pixel e Hub só com aceite. Painel do Ads ajustado pelo dono. Liberado ligar a verba.
- Fluxo do WhatsApp (roteiro manual alinhado às etapas do Hub) — ver advocacia-lassen/marketing/whatsapp/.

## 04/12/2026 — publicado (main 12edf29)
- Landing pages novas: /divorcio-araucaria, /inventario-araucaria, /usucapiao-araucaria (sitemap 21 URLs, links na home e nas áreas Família/Cível). Falta: reenviar sitemap e pedir indexação no Search Console; revisão jurídica dos textos pelos advogados.
- Visual aprovado: topo "Advocacia completa em Araucária / Cada caso conduzido de perto" (full-service + atendimento individual), paleta preto e branco com dourado só em detalhes, retratos P&B arredondados, selo preto, marca do cabeçalho refinada, rodapé compacto, Método em três linhas tipográficas. Blocos no fim do site.css.

## 03/12/2026 — reforma editorial REVERTIDA a pedido do usuário (achou feia); layout de 7cf4f39 + fontes Libre Caslon/Franklin. Não repetir esse estilo (sumário, rubricas na margem, folha impressa).
### (histórico) reforma editorial (f77c836)
- Home com título "Advogado em Araucária/PR" (7cf4f39) e reforma editorial: Libre Caslon + Libre Franklin em todo o site (Fraunces/Geist saíram), capa de folha impressa, áreas em sumário, rótulos na margem (.rubrica/.secao-grade), sem marquise, selo, órbitas, numeração e animações de enfeite. Camada CSS "Reforma editorial (12/2026)" no fim do site.css.
- Validador: 0 erros. Conferência visual feita pelo usuário no preview (Playwright bloqueado no modo auto).
- Próximo: levar o mesmo estilo às páginas internas (áreas, temas, notas), que só trocaram as fontes.

Atualizado em: 12/11/2026 (Brasília)
Responsável pelo registro: Claude Code, medição (GA4/Consent Mode, UTM + Ref, 5ª pergunta, SEO local, Lassen Hub).
Situação: 8 commits **locais, sem push** sobre `487f6ff` (último publicado). Push na main publica na hora — só com ordem do usuário.

## Objetivo atual

Medir visitas, origem e conversões sem mudar visual nem texto, dentro da LGPD e do Provimento OAB 205/2021. Briefing e decisões do usuário de 10/11/2026: não renomear eventos; nada de dado pessoal ou resposta da triagem em lugar nenhum (exceção aprovada: área + unidade no `triage_completed`); nada a terceiros antes do aceite.

## Commits locais (ordem)

- `a0a2ea2` rollout da remodelação (áreas, temas, notas, política, 404) + limpeza do CSS — era a pendência de 02/11.
- `46b6750` eventos: `triage_completed` só com área/unidade; `page_path`, `area`, `posicao`, `unidade` em todos; `triage_step`.
- `98332b5` origem: UTM de primeiro toque em sessionStorage `lassen_origem`; linha `Ref: <código>` no fim da mensagem do WhatsApp.
- `ea00120` 5ª pergunta da triagem ("Como você conheceu o escritório?"); chamadas "4 perguntas" → "5 perguntas".
- `b13e881` Lassen Hub: `enviarAoHub()` (sendBeacon text/plain) só com aceite e com `LASSENHUB_TRACK_URL`/`LASSENHUB_SITE_ID` preenchidos (hoje vazios = desligado); `/api/cliques` legado passa a exigir aceite.
- `24caa6b` SEO: unidades Costeira e Capela Velha como `LegalService` no JSON-LD da home.
- `43289a0` (12/11) `config.js` aponta para `https://app.lassenhub.tech/api/site/eventos`, site_id `advocacialassen`.
- `9efea7f` `RASTREAMENTO.md` (eventos, UTM, Ref, payload do Hub, testes); `RASTREAMENTO.md` e `STATUS.md` no `.vercelignore`.

- `dcb5026` (12/11) textos aprovados pelo usuário: nota da triagem e política citando o Lassen Hub (Hostinger, Brasil; sem descarte automático por ora).

## Verificações

- `node scripts/validar.mjs .`: 0 erros, 1 aviso (404 noindex, esperado).
- Playwright (scripts no scratchpad da sessão, servidor local com cleanUrls, pedidos externos abortados e registrados): cenários eventos, ref, quinta e hub — TUDO OK (hub repetido 10x). Sem decisão e recusa: zero pedidos externos; aceite: gtag + Pixel + `/api/cliques`; corpo do Hub só com os 11 campos, `text/plain`, sem cookie, sem momento/prazo/5ª resposta; wa.me e número intactos; console limpo; 375 px sem rolagem lateral.
- Title/description/canonical únicos nas 18 páginas indexáveis; sitemap = 18 URLs; robots sem bloqueio.

## Pendências

- Hub 0.2.87 (build rk6MDSCMVB2Mz20lzqoc2, migration 0367): o envio só é gravado para site **vinculado** em Leads e métricas → Métricas do site → Sites vinculados (chave por escritório, só aceita Origin do domínio cadastrado). A chave `advocacialassen` do config.js NÃO está vinculada (produção tem 7 escritórios; a semente da 0367 não rodou). Falta: admin do escritório vincular o site, trocar `LASSENHUB_SITE_ID` no `assets/config.js` pela chave gerada e publicar. Com confirmação do usuário, remover o `/api/cliques` legado.
- Painel (fora do código): eventos-chave e dimensões personalizadas no GA4, sufixo de URL final no Google Ads, envio do `sitemap.xml` no Search Console, UTMs na bio do Instagram e nos dois perfis do Google.
- Frase "ligue mesmo fora do horário comercial" (criminal e prisão em flagrante) — continua por confirmar com o escritório.

## Hub 0.2.88 (12/11, build WqJ8vUJ5PRGHi5Mx7UCW4, migration 0368)

- Rotina diária `site-eventos` (crontab 08:30 UTC): apaga eventos com mais de 13 meses, avisa admins quando site vinculado completa 7 dias sem enviar, resumo do mês anterior no dia 1. Primeira chamada: HTTP 200, apagados=0.
- Lead aberto de conversa do WhatsApp grava `campanha = ref:<código>` quando a primeira mensagem termina em `Ref:`.
- Aba Métricas: comparação com período anterior, contatos por dia, leads por origem (com convertidos), "último evento há X dias" por site.
- Pacote e reverter: `/root/publicacao-20261112-rotinas-site`.

## Próximo passo

Recebida a chave gerada no painel → trocar `LASSENHUB_SITE_ID` em `assets/config.js` → validar → push → conferir md5 de `assets/config.js` no ar e um evento chegando em Métricas do site.

## 04/12/2026 — menu de Áreas, faixa do Google, auditoria
- No ar: ff10b09 (menu suspenso de Áreas em 22 páginas, faixa "Avaliações no Google" sem nota, seção de áreas dourada) e d5a4134 (contraste + nome acessível da marca).
- Lighthouse celular na home, no ar: desempenho 85, acessibilidade 100, boas práticas 100, SEO 100. Restante: bloqueio da thread principal (~780 ms), provavelmente scripts de medição.
- Pendências: nota/quantidade do Google (só se o dono informar), sitemap no Search Console, revisão jurídica das 3 LPs novas.
- Velocidade no ar (4a216bc): content-visibility nas seções abaixo da capa, órbitas paradas no celular, site.js reposiciona âncoras. Lighthouse celular no ar: 78 (1ª, fria), 94 e 98; acessibilidade 100.
- Internas no ar (0afc070): crédito com nome acessível, h2 oculto nas Notas, logo 80px (6,8 KB). Internas medidas no ar antes: 98-100 em tudo.
- Copy no ar: Usucapião, "Sede no Costeira", CTAs (WhatsApp / 5 perguntas), chamada das Notas trocada.

## 15/12/2026 — topo, movimento, SEO e endereço único (branch topo-seo-motion)
- Cabeçalho e capa redesenhados sobre o layout existente; menu com fio dourado, submenu correto até 1199px e acessível por Tab; movimentos mais curtos, tudo sob prefers-reduced-motion. Camadas no fim de `assets/site.css`.
- Alerta de golpe não abre mais sozinho: virou faixa abaixo do cabeçalho que abre a mesma janela.
- SEO: "em Araucária" no H1 de 8 páginas de tema, og/twitter title da home iguais ao title, `lastmod` das 9 páginas.
- Unidade Capela Velha desativada: removida de páginas, rodapés, política, triagem, JSON-LD, `config.js` e `site.js`. O validador reprova se o endereço voltar.
- Verificado: 34 páginas em 375 e 1440 sem erro de JS, link/âncora/arquivo quebrado ou estouro; triagem completa; menu por teclado.
- `validar.mjs`: 68 erros, todos da frase "24h, todos os dias" (publicada em 09/12). A regra vem do Provimento 205 e NÃO foi afrouxada. Decisão pendente do escritório: manter a frase (e ajustar a regra) ou voltar ao horário. Os dados para o Google seguem 09h–17h.
- Checkout antigo tem alterações não commitadas de outra sessão (advogado-empresarial, criminal, sitemap, página nova de assessoria empresarial): não incluídas aqui.
- Fora do código: conferir Perfil do Google e redes, caso citem a Capela Velha.
