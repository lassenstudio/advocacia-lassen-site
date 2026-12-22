/* =========================================================================
   ADVOCACIA LASSEN — comportamento do site
   JavaScript mínimo: navegação, revelação suave, FAQ nativo (details),
   triagem que apenas monta uma mensagem de WhatsApp, consentimento de
   cookies e eventos de medição.
   Com o aceite, os eventos anônimos também vão ao Lassen Hub
   (formato em RASTREAMENTO.md).
   ========================================================================= */
(function () {
  'use strict';

  var CFG = window.LASSEN || {};
  var CONTATO = CFG.contato || {};
  var ANALYTICS = CFG.analytics || {};
  var MENSAGENS = CFG.mensagens || {};
  var WA = CONTATO.whatsapp || '554195826841';

  /* --- Contexto anônimo dos eventos ----------------------------------------
     Parâmetros que descrevem a página e o botão, nunca o visitante. As
     páginas de área trazem data-area no <body>; as de tema são ligadas à
     área pelo caminho, para não precisar mexer no HTML. */
  var AREA_POR_CAMINHO = {
    'advogado-criminal-araucaria': 'criminal',
    'prisao-em-flagrante-araucaria': 'criminal',
    'advogado-familia-araucaria': 'familia-sucessoes',
    'pensao-alimenticia-araucaria': 'familia-sucessoes',
    'uniao-estavel-araucaria': 'familia-sucessoes',
    'advogado-trabalhista-araucaria': 'trabalhista',
    'rescisao-indireta-araucaria': 'trabalhista',
    'trabalhista': 'trabalhista',
    'guarda-dos-filhos-araucaria': 'familia-sucessoes',
    'partilha-de-bens-araucaria': 'familia-sucessoes',
    'horas-extras-araucaria': 'trabalhista',
    'acidente-de-trabalho-araucaria': 'trabalhista',
    'inquerito-policial-araucaria': 'criminal',
    'cobranca-de-dividas-araucaria': 'civel',
    'divorcio-araucaria': 'familia-sucessoes',
    'inventario-araucaria': 'familia-sucessoes',
    'usucapiao-araucaria': 'civel',
    'advogado-civel-araucaria': 'civel',
    'advogado-empresarial-araucaria': 'empresarial',
    'trabalho-sem-carteira-araucaria': 'trabalhista',
    'execucao-penal-araucaria': 'criminal',
    'despejo-e-locacao-araucaria': 'civel',
    'nome-negativado-araucaria': 'civel',
    'contratos-empresariais-araucaria': 'empresarial',
    'tribunal-do-juri-araucaria': 'criminal',
    'testamento-araucaria': 'familia-sucessoes',
    'justa-causa-araucaria': 'trabalhista',
    'habeas-corpus-araucaria': 'criminal',
    'assedio-moral-araucaria': 'trabalhista',
    'lei-maria-da-penha-araucaria': 'criminal',
    'plano-de-saude-araucaria': 'civel',
    'voo-atrasado-cancelado-araucaria': 'civel',
    'revisao-de-juros-araucaria': 'civel'
  };
  var AREA_PAGINA = document.body.getAttribute('data-area') ||
    AREA_POR_CAMINHO[window.location.pathname.replace(/^\/+|\.html$/g, '')] || null;

  /* data-ev-local continua com o detalhe de sempre (série histórica no GA4);
     "posicao" agrupa esses valores em poucas categorias comparáveis. */
  function posicaoDe(local) {
    if (local === 'cabecalho' || local === 'hero') return 'topo';
    if (local === 'flutuante' || local === 'barra-mobile') return 'flutuante';
    if (local === 'rodape') return 'rodape';
    if (local === 'triagem') return 'triagem';
    return AREA_PAGINA ? 'pagina_area' : 'conteudo';
  }

  // Unidade a que um link de rota ou de perfil no Google se refere.
  function unidadeDoLink(href) {
    if (/Manoel\+Ribas|cid=5347423888633444923|g\.page\/r\/CTs6b-Gx3TVKEBM/i.test(href)) return 'costeira';
    return null;
  }

  /* --- Origem do contato ---------------------------------------------------
     Os utm_* da primeira página da visita ficam no sessionStorage: só neste
     navegador, apagados ao fechar a aba, nunca enviados a ninguém por si sós.
     O código curto de origem é usado na medição do site.
     Convenção completa em RASTREAMENTO.md. */
  var CHAVE_ORIGEM = 'lassen_origem';
  var ABREV_FONTE = { instagram: 'ig', facebook: 'fb', google: 'g', whatsapp: 'wa', youtube: 'yt', tiktok: 'tt', linkedin: 'li' };
  var MEIOS_PAGOS = /^(cpc|ppc|paid|ads)$/;

  function rotulo(valor) {
    var limpo = String(valor || '').toLowerCase();
    if (limpo.normalize) limpo = limpo.normalize('NFD').replace(/[̀-ͯ]/g, '');
    return limpo.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || null;
  }

  var ORIGEM = (function () {
    try {
      var salva = JSON.parse(sessionStorage.getItem(CHAVE_ORIGEM) || 'null');
      if (salva && typeof salva === 'object') return salva;
    } catch (e) {}
    var busca = new URLSearchParams(window.location.search);
    var nova = {
      utm_source: rotulo(busca.get('utm_source')),
      utm_medium: rotulo(busca.get('utm_medium')),
      utm_campaign: rotulo(busca.get('utm_campaign'))
    };
    try { sessionStorage.setItem(CHAVE_ORIGEM, JSON.stringify(nova)); } catch (e) {}
    return nova;
  })();

  var REF = (function (o) {
    if (!o.utm_source) return 'site';
    var fonte = ABREV_FONTE[o.utm_source] || o.utm_source;
    var meio = o.utm_medium;
    var campanha = o.utm_campaign ? '-' + o.utm_campaign : '';
    if (meio === 'gbp') return ('gbp' + campanha).slice(0, 40);
    if (meio && MEIOS_PAGOS.test(meio)) return (fonte + '-ads' + campanha).slice(0, 40);
    return (meio ? fonte + '-' + meio : fonte).slice(0, 40);
  })(ORIGEM);

  function abrirWhatsappComOrigem(mensagem, resumoTriagem) {
    var destino = 'https://wa.me/' + WA;
    var url = destino + '?text=' + encodeURIComponent(mensagem);
    if (!document.dispatchEvent(new CustomEvent('lassen:contato-whatsapp', {
      cancelable: true, detail: resumoTriagem ? { url: url, resumoTriagem: resumoTriagem } : url
    }))) return;
    var aba = window.open(url, '_blank');
    if (aba) aba.opener = null;
    else window.location.href = url;
  }

  /* =======================================================================
     1. CONSENTIMENTO
     -----------------------------------------------------------------------
     Regra: nada de medição antes da manifestação do visitante. Nenhum script
     externo, nenhuma requisição, nenhum cookie de análise e nenhum evento.
     A preferência fica apenas no localStorage do próprio navegador — não é
     transmitida ao escritório.
     ======================================================================= */
  var CHAVE = 'lassen_consent';
  var ACEITO = 'aceito';
  var REJEITADO = 'rejeitado';

  function lerPreferencia() {
    try { return localStorage.getItem(CHAVE); } catch (e) { return null; }
  }

  function gravarPreferencia(valor) {
    try { localStorage.setItem(CHAVE, valor); } catch (e) {}
  }

  var preferencia = lerPreferencia();
  var medicaoAtiva = false;

  // Fila do Consent Mode: precisa existir antes de qualquer tag do Google
  // para que o contêiner já nasça com o consentimento negado por padrão.
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function () { window.dataLayer.push(arguments); };
  }

  function consentPadrao() {
    window.gtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied',
      functionality_storage: 'granted',
      security_storage: 'granted'
    });
  }

  function consentConcedido() {
    var atualizacao = { analytics_storage: 'granted' };
    /* Os sinais de publicidade só são concedidos quando existe de fato uma
       ferramenta de anúncios configurada. Com ANALYTICS.googleAds vazio nada
       de Ads é carregado e nenhum cookie de publicidade é gravado — conceder
       esses sinais seria pedir permissão para algo que não acontece. Ao
       preencher o ID, o aviso de cookies e a política passam a falar de
       publicidade sozinhos; ver o texto do banner mais abaixo. */
    if (ANALYTICS.googleAds) {
      atualizacao.ad_storage = 'granted';
      atualizacao.ad_user_data = 'granted';
      atualizacao.ad_personalization = 'granted';
    }
    window.gtag('consent', 'update', atualizacao);
  }

  function injetarScript(src) {
    var s = document.createElement('script');
    s.async = true;
    s.src = src;
    var primeiro = document.getElementsByTagName('script')[0];
    if (primeiro && primeiro.parentNode) primeiro.parentNode.insertBefore(s, primeiro);
    else document.head.appendChild(s);
  }

  /* O Pixel da Meta é carregado diretamente, sem GTM, e somente depois do
     aceite. Não usamos correspondência avançada nem enviamos dados digitados
     pelo visitante: apenas PageView e o evento Contact descrito em track(). */
  function carregarMetaPixel() {
    var id = ANALYTICS.metaPixel;
    if (!id || typeof window.fbq === 'function') return;

    var fbq = window.fbq = function () {
      if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments);
      else fbq.queue.push(arguments);
    };
    if (!window._fbq) window._fbq = fbq;
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = '2.0';
    fbq.queue = [];

    injetarScript('https://connect.facebook.net/en_US/fbevents.js');
    /* Bloqueia a inferência automática de eventos pelo texto dos botões. Sem
       isso a Meta pode classificar um clique no WhatsApp como "Subscribe" e
       poluir a otimização com um evento que não representa o que aconteceu. */
    fbq('set', 'autoConfig', false, String(id));
    fbq('init', String(id));
    fbq('track', 'PageView');
  }

  /* Consent Mode avançado (decisão do escritório em 07/12/2026).
     Sem aceite, carrega SÓ o gtag.js com o destino do Google Ads, com todos os
     sinais negados: o Google não grava cookies e recebe apenas avisos sem
     identificador (cookieless pings), usados para estimar conversões. GA4,
     Pixel da Meta e Lassen Hub continuam dependendo do aceite. */
  var gtagCarregado = false;
  function carregarGtag(id) {
    if (gtagCarregado) return;
    gtagCarregado = true;
    injetarScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id));
    window.gtag('js', new Date());
  }
  var adsSemCookies = false;
  function carregarAdsSemCookies() {
    if (adsSemCookies || ANALYTICS.arquitetura !== 'ga4' || !ANALYTICS.googleAds) return;
    adsSemCookies = true;
    carregarGtag(ANALYTICS.googleAds);
    window.gtag('config', ANALYTICS.googleAds);
  }

  /* Sem aceite, o gtag.js do Ads só entra depois que a página terminou de
     carregar e o navegador ficou livre: o visitante vê o conteúdo antes e o
     script do Google sai do caminho crítico. Um clique que vira conversão
     antes disso carrega o script na hora (ver track()). */
  function adiarAdsSemCookies() {
    function ir() { carregarAdsSemCookies(); }
    function quandoLivre() {
      if ('requestIdleCallback' in window) window.requestIdleCallback(ir, { timeout: 2500 });
      else window.setTimeout(ir, 1200);
    }
    if (document.readyState === 'complete') quandoLivre();
    else window.addEventListener('load', quandoLivre, { once: true });
  }

  /* Carrega EXATAMENTE UMA arquitetura de medição. Nunca GTM e GA4 direto
     ao mesmo tempo: isso contabilizaria a mesma visita duas vezes. O Pixel da
     Meta é independente dessa escolha, mas obedece ao mesmo consentimento. */
  function carregarMedicao() {
    if (medicaoAtiva) return;
    var modo = ANALYTICS.arquitetura;
    var id = modo === 'gtm' ? ANALYTICS.gtm : (modo === 'ga4' ? ANALYTICS.ga4 : null);
    var temGoogle = Boolean(modo && id);
    var temMeta = Boolean(ANALYTICS.metaPixel);
    if (!temGoogle && !temMeta) return;        // nenhum provedor configurado
    medicaoAtiva = true;
    consentConcedido();

    if (temGoogle && modo === 'gtm') {
      window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
      injetarScript('https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(id));
    } else if (temGoogle) {
      carregarGtag(id);
      /* Os links internos repassam os utm_*, mas se o aceite vier numa página
         sem eles, a origem da primeira página segue para o GA4 — só agora,
         depois do aceite. */
      var configGa = {};
      if (!/[?&]utm_source=/.test(window.location.search) && ORIGEM.utm_source) {
        configGa.campaign_source = ORIGEM.utm_source;
        if (ORIGEM.utm_medium) configGa.campaign_medium = ORIGEM.utm_medium;
        if (ORIGEM.utm_campaign) configGa.campaign_name = ORIGEM.utm_campaign;
      }
      window.gtag('config', id, configGa);
      /* O mesmo gtag.js atende mais de um destino: não é preciso carregar um
         segundo script para o Google Ads. Sem ID configurado, nada disso roda,
         e o site continua medindo só a audiência. */
      if (ANALYTICS.googleAds && !adsSemCookies) window.gtag('config', ANALYTICS.googleAds);
    }

    carregarMetaPixel();
  }

  /* Apaga os cookies que Google e Meta costumam gravar no domínio. Usado ao
     revogar o consentimento, para que a recusa tenha efeito prático e não
     dependa de o visitante limpar o navegador manualmente. */
  function limparCookiesDeMedicao() {
    var alvos = /^(_ga|_gid|_gat|_gcl_|_fbp$|_fbc$)/;
    var host = window.location.hostname;
    var dominios = [host, '.' + host];
    var partes = host.split('.');
    if (partes.length > 2) dominios.push('.' + partes.slice(-2).join('.'));
    document.cookie.split(';').forEach(function (bruto) {
      var nome = bruto.split('=')[0].trim();
      if (!nome || !alvos.test(nome)) return;
      dominios.forEach(function (d) {
        document.cookie = nome + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=' + d;
      });
      document.cookie = nome + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    });
  }

  consentPadrao();
  if (preferencia === ACEITO) carregarMedicao();
  else adiarAdsSemCookies();
  if (preferencia === REJEITADO && ANALYTICS.ga4) {
    window['ga-disable-' + ANALYTICS.ga4] = true;
  }

  /* --- Medição ------------------------------------------------------------
     Só envia quando existe consentimento válido. Sem aceite, a função é um
     no-op: nada é enfileirado, nada é guardado.
     ---------------------------------------------------------------------- */
  /* --- Lassen Hub -----------------------------------------------------------
     Cópia anônima dos eventos para a medição própria do escritório. Formato
     em RASTREAMENTO.md. Sem URL ou sem site_id no config, não faz nada.
     Corpo JSON enviado como text/plain: é o único tipo que o sendBeacon manda
     a outro domínio sem a checagem prévia de CORS, que ele não sabe fazer.
     Nada de IP, user agent, nome, telefone, texto livre ou resposta da
     triagem além de área e unidade — e só depois do aceite (track()). */
  var EVENTOS_HUB = {
    whatsapp_click: 1, phone_click: 1, triage_started: 1, triage_step: 1,
    triage_completed: 1, route_click: 1, google_reviews_click: 1, legal_note_read: 1
  };
  var AREA_TRIAGEM = {
    'Criminal': 'criminal', 'Família e Sucessões': 'familia-sucessoes', 'Trabalhista': 'trabalhista',
    'Cível': 'civel', 'Empresarial': 'empresarial', 'Ainda não sei': 'nao-sei'
  };
  var UNIDADE_TRIAGEM = {
    'No escritório, no Costeira': 'costeira', 'Atendimento digital': 'digital'
  };

  function enviarAoHub(evento, dados) {
    var destinoHub = ANALYTICS.LASSENHUB_TRACK_URL;
    var siteId = ANALYTICS.LASSENHUB_SITE_ID;
    if (!destinoHub || !siteId || !EVENTOS_HUB[evento]) return;
    try {
      var corpo = JSON.stringify({
        site_id: String(siteId),
        event: evento,
        page_path: window.location.pathname,
        area: dados.area ? (AREA_TRIAGEM[dados.area] || rotulo(dados.area)) : null,
        unidade: dados.unidade ? (UNIDADE_TRIAGEM[dados.unidade] || rotulo(dados.unidade)) : null,
        step: evento === 'triage_step' ? dados.step : null,
        utm_source: ORIGEM.utm_source || null,
        utm_medium: ORIGEM.utm_medium || null,
        utm_campaign: ORIGEM.utm_campaign || null,
        ref: REF,
        timestamp: new Date().toISOString()
      });
      var enviado = false;
      if (navigator.sendBeacon && window.Blob) {
        try {
          enviado = navigator.sendBeacon(destinoHub, new Blob([corpo], { type: 'text/plain;charset=UTF-8' }));
        } catch (e) { enviado = false; }
      }
      if (!enviado && window.fetch) {
        window.fetch(destinoHub, {
          method: 'POST', body: corpo, keepalive: true, credentials: 'omit', mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=UTF-8' }
        }).catch(function () {});
      }
    } catch (e) { /* medição nunca pode quebrar a página */ }
  }

  function track(evento, params) {
    if (lerPreferencia() !== ACEITO) {
      /* Sem aceite: só o aviso de conversão do Ads, sem cookies e sem dados
         do visitante (Consent Mode avançado). Nada vai ao GA4, à Meta ou ao Hub. */
      var semAceite = (ANALYTICS.conversoes || {})[evento];
      if (semAceite && !adsSemCookies) carregarAdsSemCookies();
      if (semAceite && adsSemCookies) {
        try { window.gtag('event', 'conversion', { send_to: semAceite }); } catch (e) {}
      }
      return;
    }
    var dados = {};
    var origemParams = params || {};
    for (var p in origemParams) {
      if (Object.prototype.hasOwnProperty.call(origemParams, p)) dados[p] = origemParams[p];
    }
    // Só o caminho: a query string pode trazer gclid/fbclid e não segue adiante.
    if (!dados.page_path) dados.page_path = window.location.pathname;
    if (!('area' in dados) && AREA_PAGINA) dados.area = AREA_PAGINA;
    enviarAoHub(evento, dados);
    try {
      /* Para a Meta, só um contato efetivo é sinal de conversão. Não enviamos
         texto, telefone, e-mail, área jurídica ou qualquer outro dado pessoal. */
      if (ANALYTICS.metaPixel && typeof window.fbq === 'function' && evento === 'whatsapp_click') {
        window.fbq('track', 'Contact');
      }

      /* Cada arquitetura tem a sua sintaxe, e elas não são intercambiáveis.
         O gtag.js só reconhece comandos na forma gtag('event', nome, params);
         um objeto {event: nome} solto no dataLayer é sintaxe de GTM e seria
         silenciosamente ignorado. O contrário também vale: o GTM dispara pelo
         objeto no dataLayer, não pelo comando. */
      if (ANALYTICS.arquitetura === 'ga4') {
        window.gtag('event', evento, dados);
        /* Conversão do Google Ads. O evento do GA4 sozinho não chega à
           campanha: o Ads só aprende com o que recebe como conversão. O
           rótulo vem do config, no formato AW-XXXXXXXXX/RotuloDaConversao;
           evento sem rótulo mapeado continua sendo só evento. */
        var conversao = (ANALYTICS.conversoes || {})[evento];
        if (conversao) window.gtag('event', 'conversion', { send_to: conversao });
        return;
      }
      window.dataLayer = window.dataLayer || [];
      var payload = { event: evento };
      for (var k in dados) { if (Object.prototype.hasOwnProperty.call(dados, k)) payload[k] = dados[k]; }
      window.dataLayer.push(payload);
    } catch (e) { /* medição nunca pode quebrar a página */ }
  }
  window.lassenTrack = track;

  // Eventos declarativos: qualquer elemento com data-ev dispara ao ser clicado.
  document.addEventListener('click', function (e) {
    var alvo = e.target.closest ? e.target.closest('[data-ev]') : null;
    if (!alvo) return;
    var params = {};
    if (alvo.dataset.evLabel) params.label = alvo.dataset.evLabel;
    if (alvo.dataset.evLocal) params.local = alvo.dataset.evLocal;
    params.posicao = posicaoDe(alvo.dataset.evLocal || '');
    var unidade = alvo.href ? unidadeDoLink(alvo.href) : null;
    if (unidade) params.unidade = unidade;
    track(alvo.dataset.ev, params);
  });

  document.addEventListener('click', function (e) {
    var link = e.target.closest ? e.target.closest('a[href*="wa.me/"]') : null;
    if (!link || e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    var url;
    try { url = new URL(link.href); } catch (erro) { return; }
    if (url.hostname !== 'wa.me' || url.pathname !== '/' + WA) return;
    e.preventDefault();
    abrirWhatsappComOrigem(url.searchParams.get('text') || MENSAGENS.home || 'Olá! Vim pelo site da Advocacia Lassen.');
  });

  /* =======================================================================
     2. AVISO DE COOKIES
     -----------------------------------------------------------------------
     Faixa discreta no rodapé da janela, não modal: não prende o foco, não
     escurece a página e não impede a leitura. Aceitar e recusar têm o mesmo
     peso visual. O link "Preferências de cookies" do rodapé reabre a faixa.
     ======================================================================= */
  var banner = document.getElementById('cookie-banner');

  /* O aviso só chega à tela com JavaScript ligado — no HTML ele nasce oculto.
     Isso permite que o texto descreva o que está de fato configurado, em vez
     de uma frase genérica que envelhece. Com Google Ads ou Meta ativos, o
     aceite inclui medição publicitária, e quem decide precisa ler isso antes
     de clicar. Sem esses IDs, vale o texto escrito no HTML, que fala apenas de
     métricas de audiência. */
  if (banner && (ANALYTICS.googleAds || ANALYTICS.metaPixel)) {
    var textoBanner = banner.querySelector('p');
    if (textoBanner) {
      var provedores = ANALYTICS.googleAds && ANALYTICS.metaPixel ? 'Google e da Meta' :
        (ANALYTICS.googleAds ? 'Google' : 'Meta');
      textoBanner.innerHTML = 'Métricas de audiência e de anúncios do ' + provedores +
        ' só funcionam <strong>se você aceitar</strong>. Sem aceite, o Google Ads recebe apenas avisos ' +
        'anônimos de conversão, sem cookies, e o site funciona igual. <a href="/politica-de-privacidade">Política de Privacidade</a>.';
    }
    var rotulos = { aceito: 'Aceitar', rejeitado: 'Recusar' };
    Array.prototype.forEach.call(banner.querySelectorAll('[data-consent]'), function (b) {
      if (rotulos[b.dataset.consent]) b.textContent = rotulos[b.dataset.consent];
    });
  }

  /* O foco só é movido quando o próprio visitante abre o aviso pelo link do
     rodapé. Na primeira visita o aviso apenas aparece: roubar o foco de quem
     está lendo seria o comportamento intrusivo que o aviso deve evitar. */
  function abrirBanner(comFoco) {
    if (!banner) return;
    banner.hidden = false;
    banner.classList.add('is-open');
    document.body.classList.add('consent-aberto');
    if (!comFoco) return;
    var primeiro = banner.querySelector('[data-consent]');
    if (primeiro) primeiro.focus();
  }

  function fecharBanner() {
    if (!banner) return;
    banner.classList.remove('is-open');
    banner.hidden = true;
    document.body.classList.remove('consent-aberto');
  }

  /* Quando aparecer.
     No desktop o aviso fica no canto inferior direito, longe do conteúdo da
     capa, e pode surgir logo. No celular ele ocupa a largura da tela, no mesmo
     lugar onde estão os botões da capa — então espera a pessoa passar da capa
     para aparecer, em vez de cobrir "Iniciar uma conversa" e "Ligar em caso de
     urgência". Nada é medido nesse meio-tempo, e o link do rodapé abre o aviso
     a qualquer momento. */
  function agendarBanner() {
    var barraAtiva = window.matchMedia('(max-width: 1199px)').matches;
    if (!barraAtiva) {
      window.setTimeout(function () { abrirBanner(false); }, 800);
      return;
    }
    // A altura da capa só é medida na primeira rolagem: medir no carregamento
    // força o navegador a recalcular o layout antes da hora.
    var limite = null;
    var aoRolar = function () {
      if (limite === null) {
        var hero = document.querySelector('.hero, .capa');
        limite = hero ? Math.round(hero.offsetHeight * 0.6) : 320;
      }
      if (window.scrollY < limite) return;
      window.removeEventListener('scroll', aoRolar);
      abrirBanner(false);
    };
    window.addEventListener('scroll', aoRolar, { passive: true });
    window.requestAnimationFrame(function () { if (window.scrollY > 0) aoRolar(); });  // página aberta já rolada
  }

  if (banner) {
    if (!preferencia) agendarBanner();

    banner.addEventListener('click', function (e) {
      var botao = e.target.closest ? e.target.closest('[data-consent]') : null;
      if (!botao) return;
      var valor = botao.dataset.consent;
      var anterior = lerPreferencia();
      gravarPreferencia(valor);
      fecharBanner();

      if (valor === ACEITO) {
        carregarMedicao();
        track('cookie_consent', { label: ACEITO });
        return;
      }

      // Recusa. Se algo já havia sido carregado nesta visita, a única forma
      // honesta de interromper é recarregar a página sem a medição.
      if (ANALYTICS.ga4) window['ga-disable-' + ANALYTICS.ga4] = true;
      limparCookiesDeMedicao();
      if (anterior === ACEITO || medicaoAtiva) window.location.reload();
    });

    banner.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') fecharBanner();
    });
  }

  document.addEventListener('click', function (e) {
    var link = e.target.closest ? e.target.closest('[data-cookie-prefs]') : null;
    if (!link) return;
    e.preventDefault();
    abrirBanner(true);
  });

  /* =======================================================================
     3. NAVEGAÇÃO
     ======================================================================= */
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('nav-principal');

  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* --- Parallax discreto dos arcos da capa --------------------------------
     Só desloca os anéis decorativos, em fração da rolagem, para que o fundo
     da capa continue se movendo enquanto a página desce. Fica fora do celular
     (onde os arcos quase não aparecem) e é desligado por completo quando o
     sistema pede menos movimento. O valor sai em --py e o CSS o soma ao
     translate de centralização; assim o JavaScript nunca escreve transform.
     ---------------------------------------------------------------------- */
  var decor = document.querySelector('.hero-decor');
  var menosMovimento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (decor && !menosMovimento) {
    var quadro = 0;
    var aplicarParallax = function () {
      quadro = 0;
      if (window.innerWidth < 901) { decor.style.removeProperty('--py'); return; }
      var y = Math.min(window.scrollY || window.pageYOffset || 0, 900);
      decor.style.setProperty('--py', (y * 0.11).toFixed(1) + 'px');
    };
    var agendarParallax = function () {
      if (!quadro) quadro = window.requestAnimationFrame(aplicarParallax);
    };
    aplicarParallax();
    window.addEventListener('scroll', agendarParallax, { passive: true });
    window.addEventListener('resize', agendarParallax);
  }

  function fecharMenu() {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', 'false');
    nav.setAttribute('data-open', 'false');
    document.body.style.overflow = '';
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var aberto = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!aberto));
      nav.setAttribute('data-open', String(!aberto));
      document.body.style.overflow = aberto ? '' : 'hidden';
      /* O botão vem depois dos links no HTML: sem isto, quem navega pelo
         teclado abriria o painel e o Tab seguiria para a página. */
      var primeiro = !aberto && nav.querySelector('a');
      if (primeiro) primeiro.focus();
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') fecharMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var focoNoMenu = nav.contains(document.activeElement);
      fecharMenu();
      if (focoNoMenu) toggle.focus();
    });
    window.addEventListener('resize', function () {
      /* Mesmo corte do CSS: acima dele o menu volta a ser barra e o painel
         não pode continuar aberto. */
      if (window.innerWidth > 1199) fecharMenu();
    });
  }

  /* --- Revelação suave --------------------------------------------------- */
  var reveals = document.querySelectorAll('.reveal');
  if (reveals.length && 'IntersectionObserver' in window) {
    var ro = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
          entrada.target.classList.add('is-visible');
          ro.unobserve(entrada.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    Array.prototype.forEach.call(reveals, function (el) { ro.observe(el); });
  } else {
    Array.prototype.forEach.call(reveals, function (el) { el.classList.add('is-visible'); });
  }

  /* --- Carrosséis no celular --------------------------------------------- *
   * A linha do tempo e as notas viram faixas roláveis no celular (só CSS).
   * Enquanto rolam, ganham foco pelo teclado e nome para leitor de tela;
   * quando voltam a ser grade, perdem os dois para não poluir a navegação. */
  var carrosseis = document.querySelectorAll('[data-carrossel]');
  function ajustarCarrosseis() {
    Array.prototype.forEach.call(carrosseis, function (el) {
      if (el.scrollWidth > el.clientWidth + 1) {
        el.setAttribute('tabindex', '0');
        el.setAttribute('role', 'region');
        el.setAttribute('aria-label', el.getAttribute('data-carrossel'));
      } else {
        el.removeAttribute('tabindex');
        el.removeAttribute('role');
        el.removeAttribute('aria-label');
      }
    });
  }
  if (carrosseis.length) {
    ajustarCarrosseis();
    var esperaCarrossel;
    window.addEventListener('resize', function () {
      window.clearTimeout(esperaCarrossel);
      esperaCarrossel = window.setTimeout(ajustarCarrosseis, 150);
    });
  }

  /* =======================================================================
     4. CAMPANHAS
     -----------------------------------------------------------------------
     Quando o visitante chega com parâmetros de campanha, eles são repassados
     aos links internos para que a origem não se perca na navegação. Nada é
     gravado: os parâmetros são lidos da própria URL a cada carregamento.

     Nos links de WhatsApp só seguem os `utm_*`, que são rótulos definidos pelo
     próprio escritório. Os identificadores de clique (`gclid`, `fbclid`) ficam
     restritos à navegação interna: são identificadores de uma pessoa
     específica e não têm por que ser repassados a terceiros.
     ======================================================================= */
  (function propagarCampanha() {
    var busca = window.location.search;
    if (!busca || busca.length < 2) return;
    var origem = new URLSearchParams(busca);
    var manter = new URLSearchParams();
    var utms = new URLSearchParams();
    origem.forEach(function (valor, chave) {
      if (/^utm_/i.test(chave)) { manter.append(chave, valor); utms.append(chave, valor); return; }
      if (chave === 'gclid' || chave === 'fbclid') manter.append(chave, valor);
    });
    if (!manter.toString()) return;

    Array.prototype.forEach.call(document.querySelectorAll('a[href]'), function (a) {
      var href = a.getAttribute('href');
      if (!href || href.charAt(0) === '#') return;
      var url;
      try { url = new URL(href, window.location.href); } catch (e) { return; }

      if (url.origin !== window.location.origin) {
        /* No WhatsApp o `text` é concatenado como texto, sem reescrever a URL:
           reserializar transformaria os %20 da mensagem em "+", e a saudação
           chegaria com sinais de mais no lugar dos espaços. */
        var sufixo = utms.toString();
        if (url.hostname !== 'wa.me' || !sufixo) return;
        if (/[?&]utm_/i.test(href)) return;
        a.setAttribute('href', href + (href.indexOf('?') === -1 ? '?' : '&') + sufixo);
        return;
      }

      manter.forEach(function (valor, chave) {
        if (!url.searchParams.has(chave)) url.searchParams.append(chave, valor);
      });
      a.setAttribute('href', url.pathname + url.search + url.hash);
    });
  })();

  /* =======================================================================
     5. PÁGINAS DE ÁREA E NOTAS
     ======================================================================= */
  var tipoPagina = document.body.getAttribute('data-pagina');
  if (tipoPagina === 'area') {
    track('area_page_view', { label: document.body.getAttribute('data-area') || '' });
  }

  var marcoLeitura = document.getElementById('nota-fim');
  if (marcoLeitura && 'IntersectionObserver' in window) {
    var lo = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
          var slugNota = document.body.getAttribute('data-nota') || '';
          track('legal_note_read', { label: slugNota, nota: slugNota });
          lo.disconnect();
        }
      });
    }, { threshold: 0.4 });
    lo.observe(marcoLeitura);
  }

  var blocoShare = document.querySelector('[data-share]');
  if (blocoShare) {
    var url = window.location.href.split('#')[0];
    var titulo = document.title;
    var mapa = {
      whatsapp: 'https://wa.me/?text=' + encodeURIComponent(titulo + '\n' + url),
      linkedin: 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(url),
      email: 'mailto:?subject=' + encodeURIComponent(titulo) + '&body=' + encodeURIComponent(url)
    };
    Array.prototype.forEach.call(blocoShare.querySelectorAll('[data-share-rede]'), function (a) {
      var rede = a.getAttribute('data-share-rede');
      if (mapa[rede]) a.setAttribute('href', mapa[rede]);
    });
  }

  /* Filtro da lista de notas: orientação × posicionamentos. Sem JavaScript
     a lista aparece inteira e os botões nem chegam a ser exibidos. */
  var filtroNotas = document.querySelector('[data-filtro-notas]');
  if (filtroNotas) {
    var cartoesNotas = document.querySelectorAll('.notes [data-frente]');
    var statusFiltro = document.querySelector('[data-filtro-status]');
    filtroNotas.hidden = false;
    filtroNotas.addEventListener('click', function (e) {
      var botao = e.target.closest ? e.target.closest('button[data-frente-filtro]') : null;
      if (!botao) return;
      var frente = botao.getAttribute('data-frente-filtro');
      var visiveis = 0;
      Array.prototype.forEach.call(filtroNotas.querySelectorAll('button'), function (b) {
        b.setAttribute('aria-pressed', b === botao ? 'true' : 'false');
      });
      Array.prototype.forEach.call(cartoesNotas, function (c) {
        var mostra = frente === 'todas' || c.getAttribute('data-frente') === frente;
        c.hidden = !mostra;
        if (mostra) visiveis++;
      });
      if (statusFiltro) statusFiltro.textContent = visiveis + (visiveis === 1 ? ' nota exibida' : ' notas exibidas');
    });
  }

  /* TRIAGEM — um cartão por pergunta, com percurso adaptado à resposta. */
  var triagem = document.getElementById('triagem');
  if (triagem) {
    var previa = document.getElementById('triagem-previa');
    var enviar = document.getElementById('triagem-enviar');
    var voltar = document.getElementById('triagem-voltar');
    var reiniciar = document.getElementById('triagem-reiniciar');
    var contador = document.getElementById('triagem-contador');
    var progresso = document.getElementById('triagem-progresso');
    var urgente = document.getElementById('triagem-urgente');
    var perguntaPrazo = document.getElementById('triagem-prazo-pergunta');
    var atual = 'area';
    var historico = [];
    var iniciada = false;
    var passos = ['area', 'momento', 'prazo', 'unidade', 'conheceu', 'resumo'];

    function valorDe(nome) {
      var campo = triagem.querySelector('input[name="' + nome + '"]:checked');
      return campo ? campo.value : '';
    }
    function respostasDaTriagem() {
      var partes = [];
      var area = valorDe('area'), momento = valorDe('momento'), prazo = valorDe('prazo'), unidade = valorDe('unidade');
      if (area) partes.push('Assunto: ' + area);
      if (momento) partes.push('Momento: ' + momento);
      if (momento !== 'Busco planejamento preventivo' && prazo) partes.push('Prazo, audiência ou urgência: ' + prazo);
      if (unidade) partes.push('Preferência de atendimento: ' + unidade);
      var conheceu = valorDe('conheceu');
      if (conheceu) partes.push('Como conheceu o escritório: ' + conheceu);
      return partes;
    }
    function montarMensagem(respostas) {
      var saudacao = MENSAGENS.home || 'Olá! Vim pelo site da Advocacia Lassen e gostaria de organizar um primeiro contato.';
      return [saudacao].concat(respostas).join('\n');
    }
    function exibir(nome) {
      atual = nome;
      triagem.querySelectorAll('.triage-step').forEach(function (step) {
        var ativo = step.getAttribute('data-step') === nome;
        step.hidden = !ativo;
        step.classList.toggle('is-active', ativo);
      });
      var indice = passos.indexOf(nome);
      var preventivo = valorDe('momento') === 'Busco planejamento preventivo';
      // Quem busca planejamento preventivo pula a pergunta do prazo.
      var total = preventivo ? 4 : 5;
      var posicao = indice + 1 - (preventivo && indice > passos.indexOf('prazo') ? 1 : 0);
      contador.textContent = nome === 'resumo' ? 'Revise suas respostas' : 'Pergunta ' + posicao + ' de ' + total;
      progresso.style.width = (nome === 'resumo' ? 100 : posicao / (total + 1) * 100) + '%';
      voltar.hidden = historico.length === 0;
      reiniciar.hidden = nome !== 'resumo';
      if (nome === 'prazo') {
        perguntaPrazo.textContent = valorDe('area') === 'Criminal'
          ? 'Há prisão, audiência ou prazo próximo?'
          : 'Existe prazo, audiência ou outra urgência?';
        urgente.hidden = valorDe('prazo') !== 'Sim';
      }
      if (nome === 'resumo') previa.textContent = montarMensagem(respostasDaTriagem());
    }
    function proximo(nome) { historico.push(atual); exibir(nome); }

    var alvo = (location.search.match(/[?&]triagem=([^&]*)/) || [])[1];
    if (alvo) {
      var areaPorChave = { criminal: 'Criminal', familia: 'Família e Sucessões', trabalhista: 'Trabalhista', civel: 'Cível', empresarial: 'Empresarial' };
      var areaAlvo = areaPorChave[decodeURIComponent(alvo).toLowerCase()];
      if (areaAlvo) {
        var preselecionada = triagem.querySelector('input[name="area"][value="' + areaAlvo + '"]');
        if (preselecionada) { preselecionada.checked = true; historico.push('area'); atual = 'momento'; }
      }
    }
    exibir(atual);

    triagem.addEventListener('change', function (e) {
      if (!e.target || e.target.type !== 'radio') return;
      if (!iniciada) { iniciada = true; track('triage_started'); }
      var nome = e.target.name;
      /* Só o número da pergunta respondida. A resposta nunca vai junto. */
      var etapa = passos.indexOf(nome) + 1;
      if (etapa > 0) track('triage_step', { step: etapa });
      if (nome === 'area') proximo('momento');
      else if (nome === 'momento') {
        if (e.target.value === 'Busco planejamento preventivo') {
          triagem.querySelectorAll('input[name="prazo"]').forEach(function (input) { input.checked = false; });
          proximo('unidade');
        } else proximo('prazo');
      }
      else if (nome === 'prazo') {
        urgente.hidden = e.target.value !== 'Sim';
        if (e.target.value === 'Sim') {
          window.setTimeout(function () { if (atual === 'prazo') proximo('unidade'); }, 1100);
        } else proximo('unidade');
      }
      else if (nome === 'unidade') {
        track('unit_selected', { label: e.target.value, local: 'triagem', posicao: 'triagem' });
        proximo('conheceu');
      }
      else if (nome === 'conheceu') proximo('resumo');
    });
    voltar.addEventListener('click', function () { if (historico.length) exibir(historico.pop()); });
    reiniciar.addEventListener('click', function () {
      triagem.querySelectorAll('input[type="radio"]').forEach(function (input) { input.checked = false; });
      historico = []; exibir('area');
    });
    if (enviar) enviar.addEventListener('click', function () {
      if (atual !== 'resumo') return;
      /* Apenas área e unidade. Momento, prazo (urgência, prisão, audiência) e
         as demais respostas ficam só na mensagem que o próprio visitante envia. */
      track('triage_completed', { area: valorDe('area'), unidade: valorDe('unidade') });
      track('whatsapp_click', { local: 'triagem', posicao: 'triagem' });
      var respostas = respostasDaTriagem();
      abrirWhatsappComOrigem(montarMensagem(respostas), respostas.join('\n'));
    });
  }

  /* =======================================================================
     6. MOVIMENTO
     -----------------------------------------------------------------------
     Entradas por rolagem, títulos palavra a palavra, cabeçalho que sai da
     frente na descida, parallax dos retratos da capa, trajetória desenhada
     pela rolagem e ímã no botão principal. O CSS só esconde algo sob .mov,
     e .mov só nasce aqui: sem JavaScript, sem IntersectionObserver ou com
     menos movimento, a página fica parada e inteira.
     ======================================================================= */
  (function () {
    if (menosMovimento || !('IntersectionObserver' in window)) return;
    document.documentElement.classList.add('mov');

    var cada = function (seletor, fn) {
      Array.prototype.forEach.call(document.querySelectorAll(seletor), fn);
    };

    /* Quebra o texto em palavras sem perder <em>. O leitor de tela ouve uma
       cópia inteira em .sr-only; as palavras soltas ficam aria-hidden. O
       espaço rígido (&nbsp;) não é ponto de quebra. */
    var envolverPalavras = function (el) {
      var copia = document.createElement('span');
      copia.className = 'sr-only';
      copia.textContent = el.textContent.replace(/\s+/g, ' ').trim();
      var visual = document.createElement('span');
      visual.setAttribute('aria-hidden', 'true');
      var n = 0;
      var copiar = function (origem, destino) {
        Array.prototype.forEach.call(origem.childNodes, function (no) {
          if (no.nodeType === 1) {
            var clone = no.cloneNode(false);
            clone.removeAttribute('id');
            copiar(no, clone);
            destino.appendChild(clone);
            return;
          }
          if (no.nodeType !== 3) return;
          no.textContent.split(/([ \t\r\n]+)/).forEach(function (parte) {
            if (!parte) return;
            if (/^[ \t\r\n]+$/.test(parte)) { destino.appendChild(document.createTextNode(' ')); return; }
            var palavra = document.createElement('span');
            var dentro = document.createElement('span');
            palavra.className = 'sw';
            dentro.className = 'sw-i';
            dentro.style.setProperty('--w', String(n));
            dentro.textContent = parte;
            palavra.appendChild(dentro);
            n++;
            destino.appendChild(palavra);
          });
        });
      };
      copiar(el, visual);
      el.textContent = '';
      el.appendChild(copia);
      el.appendChild(visual);
    };

    /* Seções sem marcação própria ganham a mesma entrada: títulos palavra a
       palavra, listas em sequência, rótulos e faixas subindo. Nada que já
       esteja dentro de outro bloco animado é marcado de novo. */
    var dentroDeOutro = function (el) {
      var pai = el.parentElement;
      return !!(pai && pai.closest('[data-revela], [data-stagger], [data-split]'));
    };
    var marcar = function (seletor, atributo) {
      cada(seletor, function (el) {
        if (el.hasAttribute('data-revela') || el.hasAttribute('data-stagger') || el.hasAttribute('data-split')) return;
        if (dentroDeOutro(el)) return;
        el.setAttribute(atributo, '');
      });
    };
    /* Listas longas de notas: cada cartão entra quando chega. */
    marcar('main .notes:not(.notas-home) > .note-card', 'data-revela');
    marcar('main h2[class*="-titulo"]:not(.sr-only)', 'data-split');
    marcar('main .tema-indice-area, main .area-grupo-rotulo, main .google-faixa-grade, main .leitura-mais h2', 'data-revela');
    marcar('main :is(.tema-lista, .tema-indice-lista, .conversa-links, .fatos-lista, .notas-home, .situacoes, .checklist, .unidades, .frentes-chips, .area-mais)', 'data-stagger');
    marcar('main .leitura-mais ul, main .leitura-mais ol', 'data-stagger');
    cada('main .capa-acoes .btn--wa, main .area-final .btn--wa, main .google-faixa .btn', function (el) { el.setAttribute('data-ima', ''); });

    cada('[data-split]', function (el) { envolverPalavras(el); });

    /* Ordem de entrada dos filhos; a âncora antiga não conta. */
    cada('[data-stagger]', function (el) {
      var i = 0;
      Array.prototype.forEach.call(el.children, function (filho) {
        if (filho.classList.contains('anchor-alias')) return;
        filho.style.setProperty('--i', String(i++));
      });
    });

    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) return;
        entrada.target.classList.add('is-visible');
        io.unobserve(entrada.target);
      });
    }, { threshold: 0, rootMargin: '0px 0px -10% 0px' });
    cada('[data-revela], [data-stagger], [data-split]', function (el) { io.observe(el); });

    /* --- Rolagem: um quadro por vez ------------------------------------- */
    var paralaxes = document.querySelectorAll('[data-paralaxe]');
    var progressos = document.querySelectorAll('[data-progresso]');
    var naNota = document.body.getAttribute('data-pagina') === 'nota';
    var ultimoY = window.scrollY || 0;
    var pedido = 0;

    /* Quem navega pelo teclado não perde o cabeçalho de vista. */
    var focoNoCabecalho = function () {
      var ativo = document.activeElement;
      if (!ativo || !header || !header.contains(ativo)) return false;
      try { return ativo.matches(':focus-visible'); } catch (erro) { return true; }
    };
    if (header) header.addEventListener('focusin', function () { header.classList.remove('is-oculto'); });

    var limitar = function (v) { return v < 0 ? 0 : (v > 1 ? 1 : v); };

    var atualizar = function () {
      pedido = 0;
      var y = window.scrollY || window.pageYOffset || 0;
      var vh = window.innerHeight || 800;

      /* Cabeçalho: some na descida, volta na subida. A leitura das notas
         tem o próprio ritmo e fica com o cabeçalho fixo. */
      if (header && !naNota) {
        var menuAberto = nav && nav.getAttribute('data-open') === 'true';
        var delta = y - ultimoY;
        if (y <= 480 || menuAberto || focoNoCabecalho()) header.classList.remove('is-oculto');
        else if (delta > 6) header.classList.add('is-oculto');
        else if (delta < -6) header.classList.remove('is-oculto');
        if (Math.abs(delta) > 6 || y <= 480) ultimoY = y;
      }

      /* Parallax dos retratos e das órbitas, só fora do celular. */
      var largo = window.innerWidth > 900;
      Array.prototype.forEach.call(paralaxes, function (el) {
        if (!largo) { el.style.removeProperty('--py'); return; }
        var fator = parseFloat(el.getAttribute('data-paralaxe')) || 0;
        el.style.setProperty('--py', (Math.min(y, 1100) * fator).toFixed(1) + 'px');
      });

      /* Trajetória: o fio cresce e os marcos acendem na passagem. */
      Array.prototype.forEach.call(progressos, function (el) {
        var r = el.getBoundingClientRect();
        var p = limitar((vh * 0.88 - r.top) / (vh * 0.33 + r.height));
        el.style.setProperty('--p', p.toFixed(3));
        var itens = el.querySelectorAll('li');
        Array.prototype.forEach.call(itens, function (li, i) {
          li.classList.toggle('on', p >= i / itens.length + 0.01);
        });
      });
    };
    var pedir = function () { if (!pedido) pedido = window.requestAnimationFrame(atualizar); };
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    atualizar();

    /* --- Ponteiro fino: brilho da capa e ímã ---------------------------- */
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var capa = document.querySelector('.capa');
    if (capa) capa.addEventListener('pointermove', function (ev) {
      var r = capa.getBoundingClientRect();
      capa.style.setProperty('--gx', ((ev.clientX - r.left) / r.width * 100).toFixed(1) + '%');
      capa.style.setProperty('--gy', ((ev.clientY - r.top) / r.height * 100).toFixed(1) + '%');
    });
    cada('[data-ima]', function (el) {
      el.addEventListener('pointermove', function (ev) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--ix', ((ev.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + 'px');
        el.style.setProperty('--iy', ((ev.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + 'px');
      });
      el.addEventListener('pointerleave', function () {
        el.style.removeProperty('--ix');
        el.style.removeProperty('--iy');
      });
    });
  })();

  /* --- Ano corrente no rodapé -------------------------------------------- */
  var ano = document.getElementById('ano-corrente');
  if (ano) ano.textContent = String(new Date().getFullYear());
})();

/* Âncoras: com content-visibility as seções fora da tela têm altura estimada; depois que montam, reposiciona no alvo */
(function(){
  function ajustar(){
    var id = decodeURIComponent(location.hash.slice(1)); if(!id) return;
    var el = document.getElementById(id); if(!el) return;
    [60, 350, 900].forEach(function(t){ setTimeout(function(){ el.scrollIntoView({block:"start", behavior:"instant"}); }, t); });
  }
  window.addEventListener("hashchange", ajustar);
  if (document.readyState === "complete") ajustar(); else window.addEventListener("load", ajustar);
})();
