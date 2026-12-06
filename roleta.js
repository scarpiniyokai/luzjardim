(() => {
  'use strict';

  const offer = window.LUZ_DE_JARDIM_OFERTA;
  const query = new URLSearchParams(location.search);
  const preview = query.get('previa-roleta') === '1';
  if (!offer) return;

  const dialog = document.getElementById('wheel-dialog');
  const spin = document.getElementById('spin-wheel');
  const trigger = document.getElementById('wheel-trigger');
  const disc = document.getElementById('wheel-disc');
  const result = document.getElementById('wheel-result');
  const confetti = document.getElementById('wheel-confetti');
  const status = document.getElementById('wheel-status');
  const spinDuration = 6200;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  document.getElementById('wheel-pix-savings').textContent = offer.pixSavings;

  if (preview) {
    document.getElementById('wheel-preview').hidden = false;
    document.getElementById('wheel-result-copy').textContent =
      'Prévia do benefício. O prazo de entrega é estimado.';
  }

  let scrollOrigin = Math.max(0, window.scrollY);
  function openAfterScroll() {
    const scrollY = Math.max(0, window.scrollY);
    scrollOrigin = Math.min(scrollOrigin, scrollY);
    if (scrollY - scrollOrigin < 64 || document.visibilityState !== 'visible') return;
    if (offer.openDialog(dialog)) window.removeEventListener('scroll', openAfterScroll);
  }

  window.addEventListener('pageshow', () => { scrollOrigin = Math.max(0, window.scrollY); }, { once: true });
  window.addEventListener('scroll', openAfterScroll, { passive: true });

  function revealPrize() {
    offer.applyFreeExpress(preview);
    spin.hidden = true;
    result.hidden = false;
    status.textContent = '';
    dialog.classList.add('wheel-won');
    disc.classList.remove('is-spinning');
    document.getElementById('wheel-subtitle').hidden = true;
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

  function spinWheel() {
    if (spin.disabled) return;
    spin.disabled = true;
    trigger.disabled = true;
    spin.textContent = 'Girando…';
    status.textContent = 'A roleta está girando.';
    const duration = reducedMotion.matches ? 0 : spinDuration;
    disc.style.setProperty('--spin-duration', `${duration}ms`);
    disc.classList.add('is-spinning');
    window.setTimeout(revealPrize, duration);
  }

  trigger.addEventListener('click', spinWheel);
  spin.addEventListener('click', spinWheel);

  document.getElementById('close-wheel').addEventListener('click', () => offer.closeDialog(dialog));
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) offer.closeDialog(dialog);
  });
  document.getElementById('keep-wheel').addEventListener('click', () => {
    offer.closeDialog(dialog, () => {
      const actions = document.getElementById('shop-actions');
      actions.querySelector('[data-buy]').focus({ preventScroll: true });
      requestAnimationFrame(() => actions.scrollIntoView({ block: 'start' }));
    });
  });
})();
