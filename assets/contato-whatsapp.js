(() => {
  const dialog = document.querySelector('#contato-whatsapp');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  const form = dialog.querySelector('form');
  const status = dialog.querySelector('[role="status"]');
  const submit = form.querySelector('[type="submit"]');
  const close = form.querySelector('[data-fechar]');
  let whatsappUrl;
  let resumoTriagem;

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link || !/^https:\/\/wa\.me\/554195826841(?:\?|$)/.test(link.href) ||
        event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    whatsappUrl = link.href;
    resumoTriagem = undefined;
    dialog.showModal();
  }, true);

  document.addEventListener('lassen:contato-whatsapp', (event) => {
    event.preventDefault();
    // Aceita o formato anterior durante a atualização do cache do site.
    if (typeof event.detail === 'string') {
      whatsappUrl = event.detail;
      resumoTriagem = undefined;
    } else {
      ({ url: whatsappUrl, resumoTriagem } = event.detail);
    }
    if (!dialog.open) dialog.showModal();
  });

  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('cancel', (event) => {
    if (submit.disabled) event.preventDefault();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submit.disabled || !whatsappUrl) return;

    const fields = new FormData(form);
    const nome = fields.get('nome').trim();
    const telefone = fields.get('telefone').trim();
    if (nome.length < 2 || !/^\+?[\d().\s-]+$/.test(telefone) ||
        telefone.replace(/\D/g, '').length < 10 || telefone.replace(/\D/g, '').length > 15) {
      status.textContent = 'Confira o nome e o telefone com DDD.';
      return;
    }

    const busca = new URLSearchParams(window.location.search);
    let origem = {};
    try { origem = JSON.parse(sessionStorage.getItem('lassen_origem') || 'null') || {}; } catch {}
    const fonte = busca.get('utm_source') || origem.utm_source;
    const siteAnterior = document.referrer ? new URL(document.referrer).hostname : '';
    const veioDoChatGPT = /^chatgpt(?:\.com)?$/i.test(fonte || '') ||
      /^(?:www\.)?chatgpt\.com$/i.test(siteAnterior);
    const campanhaVisita = !veioDoChatGPT && origem.utm_source &&
      [origem.utm_source, origem.utm_medium, origem.utm_campaign].filter(Boolean).join(' / ');

    const descricaoInicial = [
      veioDoChatGPT && 'Origem da visita: ChatGPT',
      campanhaVisita && 'Origem da visita: ' + campanhaVisita,
      'Página do contato: ' + window.location.pathname,
      resumoTriagem && 'Respostas da triagem do site\n' + resumoTriagem,
    ].filter(Boolean).join('\n\n');

    const medir = (evento) => {
      try {
        window.lassenTrack?.(evento, {
          area: dialog.dataset.area || 'geral', campanha: dialog.dataset.campanha || 'site',
        });
      } catch {}
    };

    submit.disabled = true;
    close.disabled = true;
    status.textContent = 'Abrindo o WhatsApp…';
    try {
      const response = await fetch('https://app.lassenhub.tech/api/leads/public', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome, telefone, area: dialog.dataset.area, assunto: dialog.dataset.assunto,
          campanha: dialog.dataset.campanha,
          descricaoInicial,
          consentimentoLgpd: fields.has('consentimento'),
          hp: fields.get('empresa'),
        }),
        signal: AbortSignal.timeout(6000),
      });
      medir(response.status === 201 ? 'contato_registrado' : 'contato_sem_registro');
    } catch {
      medir('contato_sem_registro');
    }
    // O visitante nunca fica preso no formulário: se o registro falhar,
    // segue para o WhatsApp do mesmo jeito e a equipe atende por lá.
    window.location.assign(whatsappUrl);
    dialog.close();
    form.reset();
    status.textContent = '';
    submit.disabled = false;
    close.disabled = false;
  });
})();
