(() => {
  'use strict';

  const config = window.LUZ_DE_JARDIM || { checkout: {} };
  const offers = new Map([
    [1, 3990],
    [2, 6990],
    [3, 9990],
  ]);
  const regularUnitPrice = 20559;
  const shipping = new Map([
    ['pac', { name: 'PAC', price: 0 }],
    ['sedex', { name: 'SEDEX', price: 2290 }],
  ]);
  const currencyFormatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const formatPrice = (cents) => currencyFormatter.format(cents / 100);
  const campaignParams = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id', 'fbclid', 'gclid'];
  const cartKey = 'luz-de-jardim:kit';
  const byId = (id) => document.getElementById(id);
  const cart = byId('cart');
  const choices = [...document.querySelectorAll('input[name="kit"]')];
  byId('reclame-aqui-profile').hidden = !config.perfilReclameAqui;
  const checkoutLink = byId('checkout-link');
  const cartKit = byId('cart-kit');
  const cartShipping = byId('cart-shipping');
  const shippingForm = byId('shipping-form');
  const shippingCep = byId('shipping-cep');
  const shippingResults = byId('shipping-results');
  const shippingStatus = byId('shipping-status');
  const shippingInputs = [...shippingResults.querySelectorAll('input[name="shipping"]')];
  let shippingMode = 'pac';
  let quotedCep = '';
  let freeExpress = false;
  let previewExpress = false;

  const dialogs = [...document.querySelectorAll('dialog')];
  const dialogStateKey = 'lojaDialog';
  let afterBack = null;
  let closingDialog = false;

  if (history.state?.[dialogStateKey]) {
    history.replaceState(null, '');
  }

  function openDialog(dialog) {
    if (closingDialog || dialogs.some((layer) => layer.open)) return false;
    dialog.showModal();
    history.pushState({ ...history.state, [dialogStateKey]: dialog.id }, '');
    return true;
  }

  function closeDialog(dialog, then) {
    if (!dialog.open) return;
    dialog.close();
    if (history.state?.[dialogStateKey] === dialog.id) {
      closingDialog = true;
      afterBack = then;
      history.back();
    } else {
      then?.();
    }
  }

  window.addEventListener('popstate', (event) => {
    const selectedDialog = dialogs.find((layer) => layer.id === event.state?.[dialogStateKey]);
    dialogs.forEach((layer) => { if (layer !== selectedDialog && layer.open) layer.close(); });
    if (selectedDialog && !selectedDialog.open) selectedDialog.showModal();
    const next = afterBack;
    closingDialog = false;
    afterBack = null;
    next?.();
  });

  dialogs.forEach((dialog) => dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeDialog(dialog);
  }));

  function savedKit() {
    try {
      const quantity = Number(localStorage.getItem(cartKey));
      return offers.has(quantity) ? quantity : 0;
    } catch {
      return 0;
    }
  }

  let cartQuantity = savedKit();

  function checkoutUrl(value) {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && !url.username && !url.password ? url : null;
    } catch {
      return null;
    }
  }

  const expressKits = [...offers.keys()].filter((kit) => checkoutUrl(config.checkoutSedexGratis?.[kit]));

  document.querySelectorAll('[data-stock-kit]').forEach((badge) => {
    const kit = Number(badge.dataset.stockKit);
    if (!checkoutUrl(config.checkout?.[kit]) && !expressKits.includes(kit)) {
      badge.textContent = 'Checkout em breve';
      badge.classList.add('is-coming-soon');
    } else if (config.ultimasUnidades?.includes(kit)) {
      badge.textContent = 'Últimas unidades';
      badge.classList.add('is-low-stock');
    }
  });

  function expressPrice(quantity) {
    const includedInCheckout = expressKits.includes(quantity) &&
      checkoutUrl(config.checkout?.[quantity])?.href === checkoutUrl(config.checkoutSedexGratis[quantity]).href;
    return freeExpress || includedInCheckout ? 0 : shipping.get('sedex').price;
  }

  function selectedKit() {
    return Number(choices.find((choice) => choice.checked).value);
  }

  function updateExpressQuote(quantity) {
    const price = expressPrice(quantity);
    byId('sedex-quote-price').textContent = price ? formatPrice(price) : 'Grátis';
    byId('shipping-perk').hidden = !freeExpress;
  }

  function checkoutFor(quantity, deliveryMode) {
    const redeem = deliveryMode === 'sedex' && freeExpress;
    if (redeem && previewExpress) return null;
    const links = redeem ? config.checkoutSedexGratis : config.checkout;
    const url = checkoutUrl(links?.[quantity]);
    if (!url) return null;

    const campaign = new URLSearchParams(location.search);
    for (const name of campaignParams) {
      if (campaign.has(name) && !url.searchParams.has(name)) {
        url.searchParams.set(name, campaign.get(name));
      }
    }
    return url.href;
  }

  function selectOffer(quantity) {
    const choice = choices.find((option) => Number(option.value) === quantity);
    choice.checked = true;
    const currentPrice = formatPrice(offers.get(quantity));
    byId('headline-price').textContent = currentPrice;
    const regularPrice = regularUnitPrice * quantity;
    byId('headline-anchor').textContent = formatPrice(regularPrice);
    byId('installment-price').textContent = `3x de ${formatPrice(regularPrice / 3)}`;
    byId('mobile-price').textContent = currentPrice;
    updateExpressQuote(quantity);
  }

  function renderCart() {
    const hasKit = offers.has(cartQuantity);
    const count = byId('cart-counter');
    count.textContent = cartQuantity;
    count.hidden = !hasKit;
    document.querySelector('[data-open-cart]').setAttribute(
      'aria-label', hasKit ? `Abrir carrinho, ${cartQuantity} ${cartQuantity === 1 ? 'painel' : 'painéis'}` : 'Abrir carrinho',
    );
    byId('cart-empty').hidden = hasKit;
    byId('cart-content').hidden = !hasKit;
    byId('cart-title').textContent = hasKit ? 'Resumo do pedido' : 'Seu carrinho';
    if (!hasKit) return;

    cartKit.value = String(cartQuantity);
    const productPrice = offers.get(cartQuantity);
    const canSelectDelivery = Boolean(quotedCep || freeExpress);
    const selectedMode = canSelectDelivery ? shippingMode : 'pac';
    const delivery = shipping.get(selectedMode);
    const sedexPrice = expressPrice(cartQuantity);
    const shippingPrice = selectedMode === 'sedex' ? sedexPrice : delivery.price;
    cartShipping.value = selectedMode;
    byId('cart-sedex-option').textContent = `SEDEX ${sedexPrice ? formatPrice(sedexPrice) : 'grátis'} · 3 a 5 dias úteis`;
    byId('cart-delivery-prompt').hidden = canSelectDelivery;
    byId('cart-delivery-option').hidden = !canSelectDelivery;
    byId('cart-shipping-label').textContent = `Frete via ${delivery.name}`;
    byId('cart-shipping-price').textContent = shippingPrice ? formatPrice(shippingPrice) : 'Grátis';
    byId('cart-subtotal').textContent = formatPrice(productPrice);
    byId('cart-total').textContent = formatPrice(productPrice + shippingPrice);
    const url = checkoutFor(cartQuantity, selectedMode);
    if (url) {
      checkoutLink.href = url;
      checkoutLink.removeAttribute('aria-disabled');
    } else {
      checkoutLink.removeAttribute('href');
      checkoutLink.setAttribute('aria-disabled', 'true');
    }
    byId('cart-notice').hidden = Boolean(url);
  }

  function selectShipping(mode) {
    if (!shipping.has(mode)) return;
    shippingMode = mode;
    shippingInputs.forEach((input) => { input.checked = input.value === mode; });
    renderCart();
  }

  function showCepError(show) {
    byId('shipping-error').hidden = !show;
    if (show) shippingCep.setAttribute('aria-invalid', 'true');
    else shippingCep.removeAttribute('aria-invalid');
  }

  shippingCep.addEventListener('input', () => {
    const digits = shippingCep.value.replace(/\D/g, '').slice(0, 8);
    shippingCep.value = digits.replace(/^(\d{5})(\d)/, '$1-$2');
    showCepError(false);
    if (quotedCep && quotedCep !== shippingCep.value) {
      quotedCep = '';
      shippingResults.hidden = true;
      shippingStatus.textContent = '';
      selectShipping(freeExpress ? 'sedex' : 'pac');
    }
  });

  shippingForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!/^\d{5}-?\d{3}$/.test(shippingCep.value)) {
      showCepError(true);
      shippingCep.focus();
      return;
    }

    showCepError(false);
    quotedCep = shippingCep.value.replace(/^(\d{5})(\d{3})$/, '$1-$2');
    shippingCep.value = quotedCep;
    byId('shipping-legend').textContent = `Opções para o CEP ${quotedCep}`;
    shippingResults.hidden = false;
    shippingStatus.textContent = `PAC grátis de 5 a 7 dias úteis ou SEDEX ${expressPrice(selectedKit()) ? 'a 22 reais e 90 centavos' : 'grátis'} de 3 a 5 dias úteis.`;
    renderCart();
  });

  shippingInputs.forEach((input) => input.addEventListener('change', () => selectShipping(input.value)));
  cartShipping.addEventListener('change', () => selectShipping(cartShipping.value));
  byId('cart-cep-button').addEventListener('click', () => {
    closeDialog(cart, () => {
      shippingCep.focus({ preventScroll: true });
      byId('entrega').scrollIntoView({ block: 'center' });
    });
  });

  function setCart(quantity) {
    cartQuantity = quantity;
    try {
      if (quantity) localStorage.setItem(cartKey, String(quantity));
      else localStorage.removeItem(cartKey);
    } catch {
      // The cart is still available for this page when storage is blocked.
    }
    renderCart();
  }

  function openCart() {
    openDialog(cart);
  }

  function addSelectedKit() {
    setCart(selectedKit());
    openCart();
  }

  choices.forEach((choice) => choice.addEventListener('change', () => selectOffer(Number(choice.value))));
  document.querySelector('[data-open-cart]').addEventListener('click', openCart);
  document.querySelector('[data-add]').addEventListener('click', addSelectedKit);
  document.querySelector('[data-buy]').addEventListener('click', addSelectedKit);
  document.querySelectorAll('[data-close-cart]').forEach((button) => button.addEventListener('click', () => closeDialog(cart)));

  cartKit.addEventListener('change', () => {
    const quantity = Number(cartKit.value);
    if (!offers.has(quantity)) return;
    setCart(quantity);
    selectOffer(quantity);
  });
  byId('remove-item').addEventListener('click', () => {
    setCart(0);
    byId('cart-empty').querySelector('button').focus();
  });
  cart.addEventListener('click', (event) => {
    if (event.target === cart) closeDialog(cart);
  });

  selectOffer(cartQuantity || selectedKit());
  renderCart();

  const photos = [
    { file: 'treno', label: 'Trenó e renas', alt: 'Painel LED com trenó e renas iluminando a frente de uma casa', mobile: 'treno-mobile' },
    { file: 'neve', label: 'Boneco de neve', alt: 'Painel LED de boneco de neve e ajudante do Papai Noel' },
    { file: 'papai-noel', label: 'Papai Noel', alt: 'Papai Noel em LED, com uma caixa e um saco de presentes' },
    { file: 'arvore-de-natal', label: 'Árvore de Natal', alt: 'Painel LED com árvore de Natal e presentes montado no jardim' },
    { file: 'painel-recursos', label: 'Recursos do painel', alt: 'Cenas personalizáveis, controle remoto incluso, energia solar, controle pelo app e uso em áreas externas' },
    { file: 'conteudo-do-kit', label: 'O que vem no kit', alt: 'Painel de Natal LED com duas hastes, controle remoto e manual de instruções. Demonstração do aplicativo em um celular que não acompanha o kit.' },
  ];
  const stage = byId('gallery-stage');
  const fullImage = byId('gallery-image');
  const mobileSource = byId('gallery-mobile');
  const thumbnails = [...document.querySelectorAll('[data-photo]')];
  const lightbox = byId('lightbox');
  const lightboxImage = byId('lightbox-image');
  let activePhoto = 0;
  let touchStart;

  function updateGalleryBackdrop() {
    if (fullImage.currentSrc) stage.style.setProperty('--gallery-backdrop', `url("${fullImage.currentSrc}")`);
  }

  fullImage.addEventListener('load', updateGalleryBackdrop);
  if (fullImage.complete) updateGalleryBackdrop();

  function showPhoto(index) {
    activePhoto = (index + photos.length) % photos.length;
    const photo = photos[activePhoto];
    mobileSource.srcset = `assets/${photo.mobile || photo.file}.webp`;
    fullImage.src = `assets/${photo.file}.webp`;
    fullImage.alt = photo.alt;
    stage.classList.toggle('gallery-kit', photo.file === 'conteudo-do-kit');
    byId('photo-label').textContent = photo.label;
    byId('photo-count').textContent = `${activePhoto + 1} / ${photos.length}`;
    byId('gallery-status').textContent = `${activePhoto + 1} de ${photos.length}. ${photo.label}.`;
    thumbnails.forEach((button, i) => button.setAttribute('aria-pressed', i === activePhoto ? 'true' : 'false'));
  }

  thumbnails.forEach((button, index) => button.addEventListener('click', () => showPhoto(index)));
  document.querySelectorAll('[data-gallery-step]').forEach((button) =>
    button.addEventListener('click', () => showPhoto(activePhoto + Number(button.dataset.galleryStep))),
  );
  stage.addEventListener('touchstart', (event) => {
    const touch = event.touches[0];
    touchStart = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
  }, { passive: true });
  stage.addEventListener('touchend', (event) => {
    if (!touchStart) return;
    const touch = event.changedTouches[0];
    const x = touch.clientX - touchStart.x;
    const y = touch.clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(x) > 48 && Math.abs(x) > 1.5 * Math.abs(y)) showPhoto(activePhoto + (x < 0 ? 1 : -1));
  }, { passive: true });
  stage.addEventListener('touchcancel', () => { touchStart = null; }, { passive: true });

  function openPhoto(src, description) {
    lightboxImage.src = src;
    lightboxImage.alt = description;
    openDialog(lightbox);
  }

  byId('zoom-button').addEventListener('click', () => {
    const photo = photos[activePhoto];
    openPhoto(`assets/${photo.file}.webp`, photo.alt);
  });

  const reviewList = byId('review-list');
  const reviewCards = [...reviewList.querySelectorAll('.review-card')];
  const reviewFilters = [...document.querySelectorAll('[data-review-filter]')];
  const reviewMore = byId('review-more');
  const firstReviews = 3;
  let reviewFilter = 'all';
  let reviewLimit = firstReviews;

  function renderReviews() {
    let matches = 0;
    reviewCards.forEach((card) => {
      const matchesFilter = reviewFilter === 'all' || card.querySelector('[data-review-photo]');
      if (matchesFilter) matches += 1;
      card.hidden = !matchesFilter || matches > reviewLimit;
    });
    const shown = Math.min(matches, reviewLimit);
    byId('review-count').textContent = `${shown} depoimentos exibidos`;
    reviewMore.hidden = shown === matches;
    reviewFilters.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.reviewFilter === reviewFilter)));
  }

  reviewFilters.forEach((button) => button.addEventListener('click', () => {
    if (button.dataset.reviewFilter === reviewFilter) return;
    reviewFilter = button.dataset.reviewFilter;
    reviewLimit = firstReviews;
    renderReviews();
  }));
  reviewMore.addEventListener('click', () => {
    const previouslyHidden = reviewCards.find((card) =>
      card.hidden && (reviewFilter === 'all' || card.querySelector('[data-review-photo]')));
    reviewLimit += firstReviews;
    renderReviews();
    previouslyHidden?.querySelector('h3').focus();
  });

  renderReviews();
  byId('review-filters').hidden = false;

  reviewList.addEventListener('click', (event) => {
    const button = event.target.closest('[data-review-photo]');
    if (!button) return;
    const photo = button.querySelector('img');
    openPhoto(photo.currentSrc || photo.src, photo.alt);
  });

  byId('close-lightbox').addEventListener('click', () => closeDialog(lightbox));
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) closeDialog(lightbox);
  });

  const countdown = byId('christmas-countdown');
  const countdownLabel = byId('countdown-label');
  const countdownUnits = [...countdown.querySelectorAll('[data-countdown]')];
  const christmasTime = Date.parse(countdown.dateTime);

  function renderCountdown() {
    const seconds = Math.max(0, Math.ceil((christmasTime - Date.now()) / 1000));
    if (seconds === 0) {
      countdown.hidden = true;
      countdownLabel.textContent = 'Feliz Natal!';
      byId('launch-copy').textContent = 'Promoção de lançamento';
      return false;
    }

    const units = [
      Math.floor(seconds / 86400),
      Math.floor(seconds / 3600) % 24,
      Math.floor(seconds / 60) % 60,
      seconds % 60,
    ];
    countdownUnits.forEach((unit, index) => {
      unit.textContent = String(units[index]).padStart(2, '0');
    });
    return true;
  }

  if (renderCountdown()) {
    const countdownInterval = setInterval(() => {
      if (!renderCountdown()) clearInterval(countdownInterval);
    }, 1000);
  }

  const menuButton = byId('menu-button');
  const menuDrawer = byId('menu-drawer');
  menuButton.addEventListener('click', () => {
    if (openDialog(menuDrawer)) menuButton.setAttribute('aria-expanded', 'true');
  });
  menuDrawer.addEventListener('click', (event) => {
    const target = event.target;
    const link = target.closest('.menu-nav a');
    if (link) {
      event.preventDefault();
      closeDialog(menuDrawer, () => { location.hash = link.hash; });
    } else if (target === menuDrawer || target.closest('[data-close-menu]')) {
      closeDialog(menuDrawer);
    }
  });
  menuDrawer.addEventListener('close', () => {
    menuButton.setAttribute('aria-expanded', 'false');
  });

  window.LUZ_DE_JARDIM_OFERTA = {
    openDialog,
    closeDialog,
    pixSavings: formatPrice(regularUnitPrice - offers.get(1)),
    applyFreeExpress(preview) {
      freeExpress = true;
      previewExpress = preview;
      if (preview) byId('shipping-perk-text').textContent = 'Prévia da entrega com SEDEX grátis.';
      updateExpressQuote(selectedKit());
      selectShipping('sedex');
    },
  };

  const stickyBar = byId('mobile-buy');
  const cta = byId('shop-actions');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      stickyBar.hidden = entry.isIntersecting || entry.boundingClientRect.bottom > 0;
    }).observe(cta);
  }

})();
