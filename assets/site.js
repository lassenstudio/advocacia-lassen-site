/* =========================================================================
   ADVOCACIA LASSEN — comportamento do site
   JavaScript mínimo: navegação, revelação suave, FAQ nativo (details),
   triagem que apenas monta uma mensagem de WhatsApp e eventos de medição.
   Nenhum dado do visitante é armazenado ou enviado a servidores próprios.
   ========================================================================= */
(function () {
  'use strict';

  var CFG = window.LASSEN || {};
  var CONTATO = CFG.contato || {};
  var WA = CONTATO.whatsapp || '5541995826841';

  /* ---------------------------------------------------------------------
     Medição — envia para o dataLayer (GTM) e, quando presente, para o gtag.
     Os IDs ficam em assets/config.js. Nenhum script novo de medição é
     carregado aqui: GTM e GA4 já estão instalados no <head>.
     --------------------------------------------------------------------- */
  function track(evento, params) {
    var dados = params || {};
    try {
      window.dataLayer = window.dataLayer || [];
      var payload = { event: evento };
      for (var k in dados) { if (Object.prototype.hasOwnProperty.call(dados, k)) payload[k] = dados[k]; }
      window.dataLayer.push(payload);
      if (typeof window.gtag === 'function') window.gtag('event', evento, dados);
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
    track(alvo.dataset.ev, params);
  });

  /* --- Cabeçalho e menu -------------------------------------------------- */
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
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') fecharMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') fecharMenu();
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

  /* --- Consentimento de cookies ------------------------------------------ */
  var banner = document.getElementById('cookie-banner');
  if (banner) {
    var consentimento = null;
    try { consentimento = localStorage.getItem('lassen_consent'); } catch (e) {}
    if (!consentimento) {
      window.setTimeout(function () { banner.classList.add('is-open'); }, 900);
    }
    banner.addEventListener('click', function (e) {
      var botao = e.target.closest ? e.target.closest('[data-consent]') : null;
      if (!botao) return;
      var valor = botao.dataset.consent;
      try { localStorage.setItem('lassen_consent', valor); } catch (err) {}
      banner.classList.remove('is-open');
      if (valor === 'rejeitado' && CFG.analytics && CFG.analytics.ga4) {
        window['ga-disable-' + CFG.analytics.ga4] = true;
      }
      track('cookie_consent', { label: valor });
    });
  }

  /* --- Página de área: evento de visualização ---------------------------- */
  var tipoPagina = document.body.getAttribute('data-pagina');
  if (tipoPagina === 'area') {
    track('area_page_view', { label: document.body.getAttribute('data-area') || '' });
  }

  /* --- Nota jurídica: leitura e compartilhamento ------------------------- */
  var marcoLeitura = document.getElementById('nota-fim');
  if (marcoLeitura && 'IntersectionObserver' in window) {
    var lo = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
          track('legal_note_read', { label: document.body.getAttribute('data-nota') || '' });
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
      whatsapp: 'https://wa.me/?text=' + encodeURIComponent(titulo + ' — ' + url),
      linkedin: 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(url),
      email: 'mailto:?subject=' + encodeURIComponent(titulo) + '&body=' + encodeURIComponent(url)
    };
    Array.prototype.forEach.call(blocoShare.querySelectorAll('[data-share-rede]'), function (a) {
      var rede = a.getAttribute('data-share-rede');
      if (mapa[rede]) a.setAttribute('href', mapa[rede]);
    });
  }

  /* --- Triagem ------------------------------------------------------------
     Nada é armazenado nem enviado: as escolhas apenas montam o texto inicial
     da conversa no WhatsApp.
     ---------------------------------------------------------------------- */
  var triagem = document.getElementById('triagem');
  if (triagem) {
    var previa = document.getElementById('triagem-previa');
    var enviar = document.getElementById('triagem-enviar');
    var iniciada = false;

    function valorDe(nome) {
      var campo = triagem.querySelector('input[name="' + nome + '"]:checked');
      return campo ? campo.value : '';
    }

    function montarMensagem() {
      var partes = ['Olá! Vim pelo site da Advocacia Lassen e gostaria de conversar.'];
      var area = valorDe('area');
      var momento = valorDe('momento');
      var prazo = valorDe('prazo');
      var unidade = valorDe('unidade');
      if (area) partes.push('Assunto: ' + area);
      if (momento) partes.push('Momento: ' + momento);
      if (prazo) partes.push('Prazo, audiência ou urgência: ' + prazo);
      if (unidade) partes.push('Preferência de atendimento: ' + unidade);
      return partes.join('\n');
    }

    function atualizar() {
      if (previa) previa.textContent = montarMensagem();
    }

    triagem.addEventListener('change', function (e) {
      if (!iniciada) {
        iniciada = true;
        track('triage_started');
      }
      if (e.target && e.target.name === 'unidade') {
        track('unit_selected', { label: e.target.value, local: 'triagem' });
      }
      atualizar();
    });

    atualizar();

    if (enviar) {
      enviar.addEventListener('click', function () {
        track('triage_completed', {
          area: valorDe('area'),
          momento: valorDe('momento'),
          prazo: valorDe('prazo'),
          unidade: valorDe('unidade')
        });
        track('whatsapp_click', { local: 'triagem' });
        window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(montarMensagem()), '_blank', 'noopener');
      });
    }
  }

  /* --- Ano corrente no rodapé -------------------------------------------- */
  var ano = document.getElementById('ano-corrente');
  if (ano) ano.textContent = String(new Date().getFullYear());

  /* --- Selo de tempo de atuação -------------------------------------------
     Derivado de "atuação desde 2014", que é informação já publicada. Fica no
     JavaScript para não envelhecer no HTML na virada de cada ano.
     ---------------------------------------------------------------------- */
  var anos = document.getElementById('anos-atuacao');
  if (anos) anos.textContent = String(new Date().getFullYear() - 2014);
})();
