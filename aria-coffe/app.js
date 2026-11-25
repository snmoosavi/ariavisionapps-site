import { categories, products, productById, milkOptions, money } from './menu.js';
import { addItem, changeQuantity, totals, unitPrice, optionLabels, restoreCart, normalizeOptions, MAX_QUANTITY } from './order.js';

const $ = selector => document.querySelector(selector);
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#icon-${name}"/></svg>`;
const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const STORAGE_KEY = 'aria-coffe.cart.v1';
let cart = [];
let activeProduct = null;
let toastTimer;
let scrollFrame;
let storageAvailable = true;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let revealObserver;
try { cart = restoreCart(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')); } catch { storageAvailable = false; }

function imageMarkup(product, extra = '') {
  return `<img src="assets/${product.id}-480.webp" srcset="assets/${product.id}-240.webp 240w, assets/${product.id}-480.webp 480w, assets/${product.id}-800.webp 800w" sizes="(max-width: 599px) 88px, (max-width: 899px) 44vw, (max-width: 1100px) 29vw, 440px" width="800" height="533" loading="lazy" decoding="async" alt="${escape(product.imageAlt)}" ${extra}>`;
}

function renderMenu() {
  revealObserver?.disconnect();
  const query = $('#search').value.trim().toLowerCase();
  const filtered = products.filter(product => `${product.name} ${product.note} ${product.description}`.toLowerCase().includes(query));
  $('#clear-search').hidden = !query;
  $('#search-status').textContent = query ? `${filtered.length} menu ${filtered.length === 1 ? 'item' : 'items'} found.` : '';
  $('#menu-sections').innerHTML = categories.map(category => {
    const items = filtered.filter(product => product.category === category.id);
    if (!items.length) return '';
    return `<section class="menu-section" id="category-${category.id}" aria-labelledby="heading-${category.id}"><div class="section-heading"><h2 id="heading-${category.id}">${category.name}</h2><p>${category.note}</p></div><div class="product-grid">${items.map(product => `<article class="product-card" data-product-id="${product.id}"><div class="product-image">${imageMarkup(product)}</div>${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}<div class="product-body"><button class="product-name" data-product="${product.id}" aria-label="${product.sizes ? 'Customize' : 'Add'} ${product.name}">${product.name}</button><p class="product-note">${product.note}</p><span class="product-price">${money(product.price)}</span><button class="add-button" data-product="${product.id}" aria-label="${product.sizes ? 'Customize' : 'Add'} ${product.name}">${icon('plus')}</button></div></article>`).join('')}</div></section>`;
  }).join('');
  $('#empty-search').hidden = filtered.length > 0;
  if (filtered.length) setActiveCategory(filtered[0].category);
  else {
    document.querySelectorAll('.category-link').forEach(link => { link.classList.remove('active'); link.removeAttribute('aria-current'); });
    $('#category-indicator').hidden = true;
  }
  if (!query && !reducedMotion.matches && 'IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('card-reveal');
        revealObserver.unobserve(entry.target);
      }
    }, { threshold: .08 });
    document.querySelectorAll('.product-card').forEach((card, index) => {
      card.style.setProperty('--reveal-delay', `${index % 2 * 65}ms`);
      card.addEventListener('animationend', () => card.classList.remove('card-reveal'), { once: true });
      revealObserver.observe(card);
    });
  }
}

function updateScrollCategory() {
  const sections = [...document.querySelectorAll('.menu-section')];
  if (!sections.length) return;
  const atBottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 6;
  const current = atBottom ? sections.at(-1) : sections.filter(section => section.getBoundingClientRect().top <= 150).at(-1) || sections[0];
  setActiveCategory(current.id.replace('category-', ''));
}

window.addEventListener('scroll', () => {
  cancelAnimationFrame(scrollFrame);
  scrollFrame = requestAnimationFrame(updateScrollCategory);
}, { passive: true });

function setActiveCategory(id) {
  if ($('.category-link.active')?.dataset.category === id) return;
  document.querySelectorAll('.category-link').forEach(link => {
    const active = link.dataset.category === id;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
  });
  positionCategoryIndicator();
}

function positionCategoryIndicator() {
  const active = $('.category-link.active');
  const indicator = $('#category-indicator');
  indicator.hidden = !active;
  if (!active) return;
  indicator.style.width = `${active.offsetWidth}px`;
  indicator.style.transform = `translateX(${active.offsetLeft}px)`;
}

window.addEventListener('resize', positionCategoryIndicator, { passive: true });
document.fonts.ready.then(positionCategoryIndicator);
reducedMotion.addEventListener('change', () => {
  if (!reducedMotion.matches) return;
  revealObserver?.disconnect();
  document.querySelectorAll('.card-reveal, .cart-pop').forEach(element => element.classList.remove('card-reveal', 'cart-pop'));
});

function toast(message) {
  clearTimeout(toastTimer);
  $('#toast').textContent = message;
  $('#toast').classList.add('show');
  toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 2900);
}

function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); }
  catch { if (storageAvailable) toast('Your order works here, but cannot be saved on this browser.'); storageAvailable = false; }
}

function renderTicket(mobile = false) {
  const { count, amount } = totals(cart);
  return `<div class="ticket"><div class="ticket-header">${mobile ? `<button class="dialog-close" data-action="close" aria-label="Close order">${icon('close')}</button>` : ''}${icon('cup')}<span class="ticket-cafe">Aria Coffe</span><p>A LITTLE MOMENT, JUST FOR YOU</p><h2 id="${mobile ? 'mobile-ticket-title' : 'desktop-ticket-title'}">Your order</h2></div><div class="ticket-mode"><span>Pickup order</span><span>Demo experience</span></div>${count ? `<div class="ticket-items">${cart.map((line, index) => {
    const product = productById(line.id);
    return `<div class="ticket-line"><div class="line-top"><span>${product.name}</span><strong>${money(unitPrice(product, line.options) * line.quantity)}</strong></div><p class="line-options">${optionLabels(product, line.options).join(' · ') || 'Fresh from the bakery'}</p><div class="line-bottom"><div class="quantity" aria-label="Quantity for ${product.name}"><button data-action="decrement" data-index="${index}" aria-label="Decrease ${product.name} quantity">${icon('minus')}</button><span aria-live="polite">${line.quantity}</span><button data-action="increment" data-index="${index}" aria-label="Increase ${product.name} quantity" ${line.quantity >= MAX_QUANTITY ? 'disabled' : ''}>${icon('plus')}</button></div><button class="remove-line" data-action="remove" data-index="${index}" aria-label="Remove ${product.name}">Remove</button></div></div>`;
  }).join('')}</div><div class="ticket-total"><span>Total <small style="font-size:11px;font-weight:400">USD</small></span><span>${money(amount)}</span></div><p class="ticket-fineprint">${count} ${count === 1 ? 'item' : 'items'} · No payment collected</p><button class="primary" data-action="checkout">Continue to checkout</button><p class="demo-note">A demo order. A taste of the experience.</p>` : `<div class="empty-cart">${icon('bag')}<h3>A little empty, for now.</h3><p>Your next favorite is on the menu. Let’s find it.</p></div><div class="ticket-empty-footer">Good things are worth a little pause.</div>`}</div>`;
}

function renderCart(focus = null) {
  $('#cart-desktop').innerHTML = renderTicket();
  $('#cart-mobile').innerHTML = renderTicket(true);
  const { count, amount } = totals(cart);
  $('#header-count').textContent = count;
  $('.header-order').setAttribute('aria-label', `View order, ${count} ${count === 1 ? 'item' : 'items'}, ${money(amount)}`);
  $('#mobile-count').textContent = count;
  $('#mobile-total').textContent = money(amount);
  $('#mobile-cart').hidden = count === 0;
  document.body.classList.toggle('has-cart', count > 0);
  if (focus) {
    const container = $('#cart-dialog').open ? $('#cart-mobile') : $('#cart-desktop');
    const target = container.querySelector(`[data-action="${focus.action}"][data-index="${focus.index}"]:not(:disabled)`) || container.querySelector('[data-action="checkout"]') || container.querySelector('button');
    (target || $('.header-order')).focus({ preventScroll: true });
  }
}

function openDialog(dialog) {
  document.querySelectorAll('dialog[open]').forEach(open => open.close());
  dialog.showModal();
  document.body.classList.add('modal-open');
}

function openProduct(id) {
  const product = productById(id);
  if (!product) return;
  if (!product.sizes) return addToCart(id);
  activeProduct = product;
  $('#customize-content').innerHTML = `<form id="customize-form"><div class="dialog-image"><img src="assets/${product.id}-800.webp" width="800" height="533" alt="${escape(product.imageAlt)}"><button type="button" class="dialog-close" data-action="close" aria-label="Close customization">${icon('close')}</button></div><div class="dialog-main"><h2 id="customize-title">${product.name}</h2><p class="dialog-description">${product.description}</p><p class="allergens">${product.allergens}</p><fieldset class="option-group"><legend>Size</legend><div class="option-choices">${product.sizes.map((size, index) => `<label class="option-choice"><input type="radio" name="size" value="${size.id}" ${index === 0 ? 'checked' : ''}><span>${size.name}<small>${size.detail}${size.price ? ` · +${money(size.price)}` : ''}</small></span></label>`).join('')}</div></fieldset>${product.milk ? `<fieldset class="option-group"><legend>Milk</legend><div class="option-choices">${milkOptions.map((milk, index) => `<label class="option-choice"><input type="radio" name="milk" value="${milk.id}" ${index === 0 ? 'checked' : ''}><span>${milk.name}<small>${milk.price ? '+' + money(milk.price) : 'Included'}</small></span></label>`).join('')}</div></fieldset>` : ''}${product.shot ? `<label class="shot-choice"><input type="checkbox" name="shot"><span>Extra espresso shot</span><strong>+${money(100)}</strong></label>` : ''}</div><div class="dialog-actions"><button type="submit" class="primary"><span>Add to order</span><span id="customize-total" aria-live="polite">${money(product.price)}</span></button></div></form>`;
  openDialog($('#customize-dialog'));
}

function selectedOptions() {
  const data = new FormData($('#customize-form'));
  return normalizeOptions(activeProduct, { size: data.get('size'), milk: data.get('milk'), shot: data.has('shot') });
}

function addToCart(id, options = {}) {
  try {
    cart = addItem(cart, id, options);
    persist();
    renderCart();
    if (!reducedMotion.matches) {
      document.querySelectorAll('#header-count, #mobile-count').forEach(element => {
        element.classList.add('cart-pop');
        setTimeout(() => element.classList.remove('cart-pop'), 450);
      });
    }
    $('#customize-dialog').close();
    toast(`${productById(id).name} added to your order`);
  } catch (error) { toast(error.message); }
}

function openCheckout() {
  if (!cart.length) return toast('Add something to your order first.');
  const { amount } = totals(cart);
  $('#checkout-content').innerHTML = `<div class="checkout-inner"><button class="dialog-close" data-action="close" aria-label="Close checkout">${icon('close')}</button><span class="eyebrow">ONE MORE LITTLE THING</span><h2 id="checkout-title">Make it yours.</h2><p>A name for your cup, and you’re all set.</p><div class="checkout-summary">${cart.map(line => `<div class="line-top"><span>${line.quantity} × ${productById(line.id).name}</span><strong>${money(unitPrice(productById(line.id), line.options) * line.quantity)}</strong></div><p class="line-options">${optionLabels(productById(line.id), line.options).join(' · ')}</p>`).join('')}<div class="ticket-total"><span>Total <small style="font-size:11px">USD</small></span><span>${money(amount)}</span></div></div><form id="checkout-form" novalidate><label class="field-label" for="customer-name">Name for the order</label><input class="text-input" id="customer-name" name="customer" placeholder="Your first name" autocomplete="given-name" maxlength="60" required aria-describedby="name-hint checkout-error"><p class="field-hint" id="name-hint">Use 2–60 characters.</p><div class="checkout-info"><strong>Demo pickup order</strong><br>This is a preview of the ordering experience. No payment will be taken and no order will be sent to the café.</div><p class="error-message" id="checkout-error" role="alert" hidden></p><button class="primary" type="submit">Place demo order <span>${money(amount)}</span></button></form><button class="remove-line" data-action="cart" style="display:block;margin:14px auto 0">Back to your order</button></div>`;
  openDialog($('#checkout-dialog'));
}

function placeOrder() {
  const name = $('#customer-name').value.trim().replace(/\s+/g, ' ');
  const error = $('#checkout-error');
  if (name.length < 2 || name.length > 60 || /[\u0000-\u001f\u007f<>]/.test(name)) {
    error.hidden = false;
    error.textContent = 'Please enter a name with 2–60 characters, without angle brackets.';
    $('#customer-name').setAttribute('aria-invalid', 'true');
    $('#customer-name').focus();
    return;
  }
  if (!cart.length) { error.hidden = false; error.textContent = 'Your order is empty. Please add an item first.'; return; }
  const order = { number: `AC-${crypto.randomUUID().slice(0, 6).toUpperCase()}`, name, lines: structuredClone(cart), ...totals(cart), date: new Date().toISOString() };
  $('#confirmation-content').innerHTML = `<div class="confirmation-ticket"><div class="confirmation-check">${icon('check')}</div><span class="eyebrow" style="justify-content:center">ARIA COFFE</span><h2 id="confirmation-title">Demo order placed.</h2><p>A little good coffee moment, ${escape(order.name)}.</p><span class="order-number-label">YOUR ORDER NUMBER</span><strong class="order-number">${order.number}</strong><div class="confirmation-meta">${new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(order.date))} · Demo pickup</div><div class="confirmation-lines">${order.lines.map(line => `<div class="ticket-line"><div class="line-top"><span>${line.quantity} × ${productById(line.id).name}</span><strong>${money(unitPrice(productById(line.id), line.options) * line.quantity)}</strong></div><p class="line-options">${optionLabels(productById(line.id), line.options).join(' · ')}</p></div>`).join('')}<div class="ticket-total"><span>Total <small style="font-size:11px">USD</small></span><span>${money(order.amount)}</span></div></div><p style="font-size:12px">This was a demo. No payment was collected<br>and no order was sent to the café.</p><button class="primary" data-action="finish">Back to the menu</button></div>`;
  cart = [];
  persist();
  renderCart();
  openDialog($('#confirmation-dialog'));
}

const categoryIcons = { hot: 'cup', iced: 'ice', other: 'leaf', bakery: 'pastry' };
$('#categories').innerHTML = '<span class="category-indicator" id="category-indicator" aria-hidden="true"></span>' + categories.map(category => `<a class="category-link" href="#category-${category.id}" data-category="${category.id}">${icon(categoryIcons[category.id])}${category.name}<span>${products.filter(product => product.category === category.id).length}</span></a>`).join('');
$('#search').addEventListener('input', renderMenu);
$('#clear-search').addEventListener('click', () => { $('#search').value = ''; renderMenu(); $('#search').focus(); });
$('#customize-dialog').addEventListener('change', () => { $('#customize-total').textContent = money(unitPrice(activeProduct, selectedOptions())); });
document.addEventListener('submit', event => {
  if (event.target.id === 'customize-form') { event.preventDefault(); addToCart(activeProduct.id, selectedOptions()); }
  if (event.target.id === 'checkout-form') { event.preventDefault(); placeOrder(); }
});
document.addEventListener('click', event => {
  const productButton = event.target.closest('[data-product]');
  if (productButton) return openProduct(productButton.dataset.product);
  const category = event.target.closest('[data-category]');
  if (category) {
    event.preventDefault();
    if ($('#search').value) { $('#search').value = ''; renderMenu(); }
    const id = category.dataset.category;
    setActiveCategory(id);
    $(`#category-${id}`).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
    return;
  }
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'close') button.closest('dialog').close();
  if (action === 'cart') { renderCart(); openDialog($('#cart-dialog')); }
  if (action === 'checkout') openCheckout();
  if (['increment', 'decrement', 'remove'].includes(action)) {
    const index = Number(button.dataset.index);
    const line = cart[index];
    if (!line) return;
    cart = action === 'remove' ? cart.filter(item => item.key !== line.key) : changeQuantity(cart, line.key, action === 'increment' ? 1 : -1);
    persist(); renderCart({ index, action });
  }
  if (action === 'clear-search') { $('#search').value = ''; renderMenu(); $('#search').focus(); }
  if (action === 'finish') { $('#confirmation-dialog').close(); $('#search').value = ''; renderMenu(); $('#menu').scrollIntoView(); $('.header-order').focus({ preventScroll: true }); }
});
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.addEventListener('close', () => document.body.classList.toggle('modal-open', !!document.querySelector('dialog[open]')));
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
  });
});
// Refresh another open tab's cart without interrupting an in-progress checkout.
window.addEventListener('storage', event => {
  if (event.key !== STORAGE_KEY) return;
  try {
    cart = restoreCart(JSON.parse(event.newValue || '[]'));
    renderCart();
    if ($('#checkout-dialog').open) { $('#checkout-dialog').close(); toast('Your order changed in another tab. Please review it before checkout.'); openDialog($('#cart-dialog')); }
  } catch { /* Ignore malformed external storage; keep the current order. */ }
});
renderMenu();
renderCart();
