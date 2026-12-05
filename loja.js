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

  function savedKit() {
    try {
      const quantity = Number(localStorage.getItem(cartKey));
      return offers.has(quantity) ? quantity : 0;
    } catch {
      return 0;
    }
  }

  let cartQuantity = savedKit();

  function checkoutFor(quantity) {
    try {
      const url = new URL(config.checkout[quantity]);
      if (url.protocol !== 'https:' || url.username || url.password) return null;

      const campaign = new URLSearchParams(location.search);
      for (const name of campaignParams) {
        if (campaign.has(name) && !url.searchParams.has(name)) {
          url.searchParams.set(name, campaign.get(name));
        }
      }
      return url.href;
    } catch {
      return null;
    }
  }

  function selectOffer(quantity) {
    const choice = choices.find((option) => Number(option.value) === quantity);
    choice.checked = true;
    const currentPrice = formatPrice(offers.get(quantity));
    byId('headline-price').textContent = currentPrice;
    byId('headline-anchor').textContent = formatPrice(regularUnitPrice * quantity);
    byId('mobile-price').textContent = currentPrice;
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
    if (!hasKit) return;

    cartKit.value = String(cartQuantity);
    const productPrice = offers.get(cartQuantity);
    const delivery = shipping.get(shippingMode);
    cartShipping.value = shippingMode;
    byId('cart-delivery-prompt').hidden = Boolean(quotedCep);
    byId('cart-delivery-option').hidden = !quotedCep;
    byId('cart-shipping-label').textContent = `Frete via ${delivery.name}`;
    byId('cart-shipping-price').textContent = delivery.price ? formatPrice(delivery.price) : 'Grátis';
    byId('cart-subtotal').textContent = formatPrice(productPrice);
    byId('cart-total').textContent = formatPrice(productPrice + delivery.price);
    const url = checkoutFor(cartQuantity);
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
      selectShipping('pac');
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
    shippingStatus.textContent = 'PAC grátis de 4 a 7 dias úteis ou SEDEX a 22 reais e 90 centavos de 3 a 5 dias úteis.';
    renderCart();
  });

  shippingInputs.forEach((input) => input.addEventListener('change', () => selectShipping(input.value)));
  cartShipping.addEventListener('change', () => selectShipping(cartShipping.value));
  byId('cart-cep-button').addEventListener('click', () => {
    cart.close();
    shippingCep.focus();
    byId('entrega').scrollIntoView({ block: 'center' });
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
    if (!cart.open) cart.showModal();
  }

  function addSelectedKit(skipCart) {
    const selected = choices.find((option) => option.checked);
    const quantity = Number(selected.value);
    setCart(quantity);

    const url = skipCart ? checkoutFor(quantity) : null;
    if (url) location.assign(url);
    else openCart();
  }

  choices.forEach((choice) => choice.addEventListener('change', () => selectOffer(Number(choice.value))));
  document.querySelector('[data-open-cart]').addEventListener('click', openCart);
  document.querySelector('[data-add]').addEventListener('click', () => addSelectedKit(false));
  document.querySelector('[data-buy]').addEventListener('click', () => addSelectedKit(true));
  document.querySelectorAll('[data-close-cart]').forEach((button) => button.addEventListener('click', () => cart.close()));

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
    if (event.target === cart) cart.close();
  });

  if (cartQuantity) selectOffer(cartQuantity);
  renderCart();

  if (config.atendimento && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.atendimento)) {
    const support = byId('support-link');
    support.href = `mailto:${config.atendimento}`;
    support.hidden = false;
  }

  const photos = [
    { file: 'treno', label: 'Trenó e renas', alt: 'Painel LED com trenó e renas iluminando a frente de uma casa', mobile: 'treno-mobile' },
    { file: 'neve', label: 'Boneco de neve', alt: 'Painel LED de boneco de neve e ajudante do Papai Noel' },
    { file: 'papai-noel', label: 'Papai Noel', alt: 'Papai Noel em LED, com uma caixa e um saco de presentes', contain: true },
    { file: 'arvore-de-natal', label: 'Árvore de Natal', alt: 'Painel LED com árvore de Natal e presentes montado no jardim' },
  ];
  const stage = byId('gallery-stage');
  const fullImage = byId('gallery-image');
  const mobileSource = byId('gallery-mobile');
  const thumbnails = [...document.querySelectorAll('[data-photo]')];
  const lightbox = byId('lightbox');
  const lightboxImage = byId('lightbox-image');
  let activePhoto = 0;
  let touchStart;

  function showPhoto(index) {
    activePhoto = (index + photos.length) % photos.length;
    const photo = photos[activePhoto];
    mobileSource.srcset = `assets/${photo.mobile || photo.file}.webp`;
    fullImage.src = `assets/${photo.file}.webp`;
    fullImage.alt = photo.alt;
    stage.classList.toggle('gallery-contain', Boolean(photo.contain));
    byId('photo-label').textContent = photo.label;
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

  byId('zoom-button').addEventListener('click', () => {
    const photo = photos[activePhoto];
    lightboxImage.src = `assets/${photo.file}.webp`;
    lightboxImage.alt = photo.alt;
    lightbox.showModal();
  });
  byId('close-lightbox').addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) lightbox.close();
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
    menuDrawer.showModal();
    menuButton.setAttribute('aria-expanded', 'true');
  });
  menuDrawer.addEventListener('click', (event) => {
    if (event.target === menuDrawer || event.target.closest('[data-close-menu], a')) {
      menuDrawer.close();
    }
  });
  menuDrawer.addEventListener('close', () => {
    menuButton.setAttribute('aria-expanded', 'false');
  });

  const stickyBar = byId('mobile-buy');
  const cta = byId('shop-actions');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      stickyBar.hidden = entry.isIntersecting || entry.boundingClientRect.bottom > 0;
    }).observe(cta);
  }

})();
