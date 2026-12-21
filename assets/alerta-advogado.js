(() => {
  const chave = 'lassen-alerta-falso-advogado';
  const aviso = document.createElement('dialog');
  aviso.className = 'alerta-advogado';
  aviso.setAttribute('aria-labelledby', 'alerta-advogado-titulo');
  aviso.innerHTML = `
    <form method="dialog">
      <button class="alerta-fechar" aria-label="Fechar alerta" autofocus>×</button>
      <header class="alerta-cabecalho">
        <img src="/assets/marca-branca-192.png" width="48" height="48" alt="">
        <div><p>Advocacia Lassen</p><h2 id="alerta-advogado-titulo">Atenção ao golpe do falso advogado</h2></div>
      </header>
      <p>Recebeu uma mensagem pedindo <strong>Pix ou depósito</strong> para liberar valores de um processo? <strong>Só fazemos cobranças pelos números oficiais abaixo.</strong> Antes de pagar ou enviar documentos, confirme o pedido com o escritório.</p>
      <div class="alerta-escritorio">
        <strong>Telefone principal do escritório</strong>
        <div class="alerta-numero"><a href="tel:+554195826841">+55 41 9582-6841</a><small class="alerta-oficial">✓ Oficial</small></div>
      </div>
      <h3>Urgência e prisão em flagrante</h3>
      <div class="alerta-plantoes">
        <a href="tel:+5541991051552">
          <img src="/assets/retrato-vitor-lassen-640.webp" width="68" height="68" alt="" loading="lazy" decoding="async">
          <span><strong>Dr. Vitor Lassen</strong><span class="alerta-numero"><span>+55 41 99105-1552</span><small class="alerta-oficial">✓ Oficial</small></span></span>
        </a>
        <a href="tel:+5541995287559">
          <img src="/assets/retrato-jackson-lassen-640.webp" width="68" height="68" alt="" loading="lazy" decoding="async">
          <span><strong>Dr. Jackson Lassen</strong><span class="alerta-numero"><span>+55 41 99528-7559</span><small class="alerta-oficial">✓ Oficial</small></span></span>
        </a>
      </div>
      <button class="alerta-entendi">Entendi</button>
    </form>`;
  if (typeof aviso.showModal !== 'function') return;
  document.body.append(aviso);

  const abrir = () => {
    if (!aviso.open) aviso.showModal();
  };
  aviso.addEventListener('close', () => {
    try { sessionStorage.setItem(chave, '1'); } catch {}
  });
  const lembrete = document.querySelector('.footer-seguranca');
  if (lembrete) {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'alerta-reabrir';
    botao.textContent = 'Ver números oficiais';
    botao.addEventListener('click', abrir);
    lembrete.append(botao);
  }

  /* Faixa logo abaixo do cabeçalho, no lugar da janela que abria sozinha: o
     Google trata janela que cobre a página na entrada como intrusiva, e ela
     escondia o topo do site. Fica fora do fluxo, então nada pula ao aparecer. */
  try { if (sessionStorage.getItem(chave)) return; } catch {}
  const cabecalho = document.querySelector('.site-header');
  if (!cabecalho) return;
  const faixa = document.createElement('div');
  faixa.className = 'alerta-faixa';
  faixa.setAttribute('role', 'region');
  faixa.setAttribute('aria-label', 'Aviso de segurança');
  faixa.innerHTML = `
    <button type="button" class="alerta-faixa-abrir"><strong>Golpe do falso advogado.</strong> <span>Confira os números<i> oficiais</i></span></button>
    <button type="button" class="alerta-faixa-fechar" aria-label="Dispensar aviso">×</button>`;
  faixa.querySelector('.alerta-faixa-abrir').addEventListener('click', abrir);
  faixa.querySelector('.alerta-faixa-fechar').addEventListener('click', () => {
    try { sessionStorage.setItem(chave, '1'); } catch {}
    faixa.remove();
  });
  aviso.addEventListener('close', () => faixa.remove());
  cabecalho.after(faixa);
  const rolar = () => faixa.classList.toggle('is-rolada', window.scrollY > 8);
  window.addEventListener('scroll', rolar, { passive: true });
  requestAnimationFrame(rolar);
})();
