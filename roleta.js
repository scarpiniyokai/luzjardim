(() => {
  'use strict';

  const offer = window.LUZ_DE_JARDIM_OFERTA;
  const query = new URLSearchParams(location.search);
  const preview = query.get('previa-roleta') === '1';
  if (!offer || (!offer.expressKits.length && !preview)) return;

  const dialog = document.getElementById('wheel-dialog');
  const spin = document.getElementById('spin-wheel');
  const disc = document.getElementById('wheel-disc');
  const result = document.getElementById('wheel-result');
  const confetti = document.getElementById('wheel-confetti');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  document.getElementById('wheel-pix-savings').textContent = offer.pixSavings;

  if (preview) {
    document.getElementById('wheel-preview').hidden = false;
    document.getElementById('wheel-result-copy').textContent =
      'Prévia do benefício. O prazo de entrega é estimado.';
  } else if (offer.expressKits.length === 1) {
    const quantity = offer.expressKits[0];
    const kit = quantity === 1 ? '1 painel' : `${quantity} painéis`;
    document.getElementById('wheel-disclosure').textContent =
      `O desconto no Pix já está no preço. Gire para liberar o SEDEX grátis no kit com ${kit}.`;
    document.getElementById('wheel-result-copy').textContent =
      `Benefício aplicado ao kit com ${kit}. Prazo estimado de entrega.`;
  }

  const timer = setInterval(() => {
    if (document.visibilityState === 'visible' && offer.openDialog(dialog)) clearInterval(timer);
  }, 5000);

  function revealPrize() {
    offer.applyFreeExpress(preview);
    spin.hidden = true;
    result.hidden = false;
    dialog.classList.add('wheel-won');
    document.getElementById('wheel-title').textContent = 'Seu presente de Natal';
    document.getElementById('wheel-disclosure').hidden = true;
    dialog.setAttribute('aria-describedby', 'wheel-result-copy');
    if (dialog.open) document.getElementById('keep-wheel').focus();
    if (reducedMotion.matches || !dialog.open) return;

    for (let index = 0; index < 22; index += 1) {
      const spark = document.createElement('i');
      spark.style.setProperty('--direction', `${index * (360 / 22)}deg`);
      spark.style.setProperty('--distance', `${90 + Math.random() * 106}px`);
      spark.style.setProperty('--spark-delay', `${Math.random() * 120}ms`);
      confetti.append(spark);
    }
  }

  spin.addEventListener('click', () => {
    spin.disabled = true;
    spin.textContent = 'Girando…';
    disc.classList.add('is-spinning');
    window.setTimeout(revealPrize, reducedMotion.matches ? 0 : 3300);
  });

  document.getElementById('close-wheel').addEventListener('click', () => offer.closeDialog(dialog));
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) offer.closeDialog(dialog);
  });
  document.getElementById('keep-wheel').addEventListener('click', () => {
    offer.closeDialog(dialog, () => {
      document.getElementById('entrega').scrollIntoView({ block: 'center' });
      document.getElementById('shipping-cep').focus({ preventScroll: true });
    });
  });
})();
