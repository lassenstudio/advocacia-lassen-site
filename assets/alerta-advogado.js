(() => {
  const chave = 'lassen-alerta-falso-advogado';
  const aviso = document.createElement('dialog');
  aviso.className = 'alerta-advogado';
  aviso.setAttribute('aria-labelledby', 'alerta-advogado-titulo');
  aviso.innerHTML = `
    <form method="dialog">
      <button class="alerta-fechar" aria-label="Fechar alerta" autofocus>×</button>
      <header class="alerta-cabecalho">
        <img src="/assets/marca-al-80.png" width="48" height="48" alt="">
        <div><p>Advocacia Lassen</p><h2 id="alerta-advogado-titulo">Atenção ao golpe do falso advogado</h2></div>
      </header>
      <p>Recebeu uma mensagem pedindo Pix ou depósito para liberar valores de um processo? Antes de pagar ou enviar documentos, confirme o pedido por um dos nossos três números oficiais.</p>
      <div class="alerta-escritorio">
        <strong>Escritório</strong>
        <a href="tel:+554195826841">+55 41 9582-6841</a>
        <span>Atendimento 24h, todos os dias</span>
      </div>
      <h3>Urgência e prisão em flagrante</h3>
      <div class="alerta-plantoes">
        <a href="tel:+5541991051552">
          <img src="/assets/retrato-vitor-lassen-420.webp" width="52" height="52" alt="">
          <span><strong>Dr. Vitor Lassen</strong><span>+55 41 99105-1552</span></span>
        </a>
        <a href="tel:+5541995287559">
          <img src="/assets/retrato-jackson-lassen-420.webp" width="52" height="52" alt="">
          <span><strong>Dr. Jackson Lassen</strong><span>+55 41 99528-7559</span></span>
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
    lembrete.after(botao);
  }
  try { if (sessionStorage.getItem(chave)) return; } catch {}
  abrir();
})();
