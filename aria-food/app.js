import { products, categories, productById, money } from './menu.js';
import { translate } from './i18n.js';
import { normalizeOptions, unitPrice, optionLabels, addItem, changeQuantity, totals, restoreCart, MAX_QUANTITY } from './order.js';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const esc = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(`aria-food.${key}`)) ?? fallback; } catch { return fallback; } };
let lang = document.documentElement.lang === 'en' ? 'en' : 'de';
let theme = document.documentElement.dataset.theme;
let cart = restoreCart(read('cart', []));
let saved = new Set((Array.isArray(read('saved', [])) ? read('saved', []) : []).filter(id => productById(id)));
let fulfillment = read('fulfillment', 'pickup') === 'delivery' ? 'delivery' : 'pickup';
let promo = read('promo', '') === 'ARIA10' ? 'ARIA10' : '';
let promoDraft = promo;
let category = 'all', diet = 'all', savedOnly = false, query = '', sort = 'recommended';
let productState = null, lastOrder = null, toastTimer, promoError = false;
let storageWarned = false;
const t = (key, values) => translate(key, lang, values);
const price = value => money(value, lang);
const cartTotals = () => totals(cart, { fulfillment, promo });
const recommendation = ['smash-burger', 'pepperoni-pizza', 'chicken-wings', 'falafel-wrap', 'loaded-fries', 'vegan-bowl', 'brownie', 'lemonade'];
const recommended = [...recommendation.map(productById), ...products.filter(p => !recommendation.includes(p.id))];

function write(key, value, raw = false) {
  try { localStorage.setItem(`aria-food.${key}`, raw ? value : JSON.stringify(value)); }
  catch { if (!storageWarned) { storageWarned = true; toast(t('storageNote')); } }
}
function toast(message) {
  clearTimeout(toastTimer);
  $('#toast').textContent = message;
  $('#toast').classList.add('visible');
  toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 3400);
}
function productError(message) {
  const feedback = $('#product-error');
  if (feedback && $('#product-dialog').open) { feedback.textContent = message; feedback.hidden = false; }
  else toast(message);
}
function handleOrderError(error) { productError(t(error.code === 'QUANTITY_LIMIT' ? 'maxItems' : 'invalidOptions')); }
function commitCart(next) {
  cart = next;
  write('cart', cart);
  renderCart();
}
function closeDialog(dialog) { if (dialog?.open) dialog.close(); }
function showDialog(id) {
  const dialog = $(`#${id}`);
  $$('dialog[open]').forEach(open => { if (open !== dialog) open.close(); });
  if (!dialog.open) dialog.showModal();
  document.body.classList.add('modal-open');
  dialog.scrollTop = 0;
}
function closeButton() { return `<button class="icon-button dialog-close" data-action="close" aria-label="${esc(t('close'))}">${icon('close')}</button>`; }
function setTheme(value) {
  if (!['light', 'dark', 'forest'].includes(value)) return;
  theme = value;
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme === 'dark' ? 'dark' : 'light';
  $('meta[name="theme-color"]').content = ({ light: '#f8f7f3', dark: '#151916', forest: '#f1f3e8' })[theme];
  $$('[data-theme-choice]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.themeChoice === theme)));
  write('theme', value, true);
}
function localize() {
  document.documentElement.lang = lang;
  document.documentElement.dir = 'ltr';
  document.title = lang === 'de' ? 'Aria Food — Großer Geschmack. Dein Moment.' : 'Aria Food — Big on flavour. All yours.';
  $$('[data-i18n]').forEach(el => el.textContent = t(el.dataset.i18n));
  $$('[data-i18n-aria]').forEach(el => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
  $$('[data-i18n-placeholder]').forEach(el => el.placeholder = t(el.dataset.i18nPlaceholder));
  $$('[data-lang]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === lang)));
  $('#hero-price').textContent = price(productById('smash-burger').price);
  $('#hero-image').alt = productById('smash-burger').description[lang];
  $('#combo-image').alt = productById('classic-fries').description[lang];
  $('#combo-price').textContent = price(['smash-burger', 'classic-fries', 'lemonade'].reduce((sum, id) => sum + productById(id).price, 0));
  renderFilters(); renderProducts(); renderCart();
}
function renderFilters() {
  $('#categories').innerHTML = [{ id: 'all', name: { de: t('all'), en: t('all') }, icon: 'grid' }, ...categories].map(item => `<button class="category-button" data-category="${item.id}" aria-pressed="${category === item.id}">${icon(item.icon)}<span>${esc(item.name[lang])}</span></button>`).join('');
  $('#diet-filters').innerHTML = [['all', 'allDiet', ''], ['vegetarian', 'vegetarian', 'leaf'], ['vegan', 'vegan', 'leaf'], ['spicy', 'spicy', 'fire']].map(([id, key, glyph]) => `<button class="diet-chip" data-diet="${id}" aria-pressed="${diet === id}">${glyph ? icon(glyph) : ''}${esc(t(key))}</button>`).join('');
  $('#saved-filter').setAttribute('aria-pressed', String(savedOnly));
  $('#saved-count').textContent = saved.size;
}
function filteredProducts() {
  const search = query.trim().toLocaleLowerCase(lang);
  const result = recommended.filter(product => (category === 'all' || product.category === category)
    && (diet === 'all' || product.tags.includes(diet) || (diet === 'vegetarian' && product.tags.includes('vegan')))
    && (!savedOnly || saved.has(product.id))
    && (!search || [product.name.de, product.name.en, product.description[lang], product.ingredients[lang]].join(' ').toLocaleLowerCase(lang).includes(search)));
  if (sort !== 'recommended') result.sort((a, b) => sort === 'low' ? a.price - b.price : b.price - a.price);
  return result;
}
function productCard(product) {
  const isSaved = saved.has(product.id);
  return `<article class="product-card" data-id="${product.id}">
    <button class="product-photo" data-product="${product.id}" aria-label="${esc(t('details'))}: ${esc(product.name[lang])}"><img src="assets/${product.image}-480.webp" srcset="assets/${product.image}-240.webp 240w, assets/${product.image}-480.webp 480w, assets/${product.image}-800.webp 800w" sizes="(max-width:699px) 46vw, (max-width:899px) 30vw, (max-width:1199px) 31vw, 22vw" width="480" height="480" loading="lazy" decoding="async" alt="${esc(product.name[lang])}"></button>
    ${product.badge ? `<span class="product-badge">${esc(product.badge[lang])}</span>` : ''}
    <button class="save-button" data-save="${product.id}" aria-pressed="${isSaved}" aria-label="${esc(t(isSaved ? 'unsave' : 'save'))}: ${esc(product.name[lang])}">${icon('heart')}</button>
    <div class="product-body"><button class="product-name" data-product="${product.id}">${esc(product.name[lang])}</button><p class="product-description">${esc(product.description[lang])}</p><div class="product-bottom"><span class="product-price">${price(product.price)}</span><button class="add-button" data-quick-add="${product.id}" aria-label="${esc(t(product.optionGroups.length ? 'customize' : 'add'))}: ${esc(product.name[lang])}">${icon('plus')}</button></div></div></article>`;
}
function renderProducts() {
  const items = filteredProducts();
  $('#products').innerHTML = items.map(productCard).join('');
  const name = category === 'all' ? '' : `${categories.find(item => item.id === category).name[lang]} · `;
  $('#result-heading').textContent = name + t(items.length === 1 ? 'result' : 'results', { count: items.length });
  $('#empty-state').hidden = items.length > 0;
  if (!items.length) $('#empty-state').innerHTML = `${icon(savedOnly ? 'heart' : 'search')}<h3>${t('emptyTitle')}</h3><p>${t(savedOnly && !saved.size ? 'emptySaved' : 'emptyDescription')}</p><button class="button secondary" data-action="reset">${t('reset')}</button>`;
  $('#clear-search').hidden = !query;
}
function resetFilters() {
  category = 'all'; diet = 'all'; query = ''; savedOnly = false; sort = 'recommended';
  $('#search').value = ''; $('#sort').value = sort;
  renderFilters(); renderProducts();
}
function openProduct(id) {
  const product = productById(id);
  if (!product) return;
  productState = { product, options: normalizeOptions(product), quantity: 1 };
  const groups = product.optionGroups.map(group => `<fieldset class="option-group"><legend>${esc(group.name[lang])}${group.type === 'multiple' ? `<small>${t('chooseUpTo', { count: group.max })}</small>` : ''}</legend>${group.choices.map(choice => {
    const selected = productState.options[group.id];
    const checked = Array.isArray(selected) ? selected.includes(choice.id) : selected === choice.id;
    return `<label class="option-choice"><input type="${group.type === 'multiple' ? 'checkbox' : 'radio'}" name="option-${group.id}" data-option-group="${group.id}" value="${choice.id}" ${checked ? 'checked' : ''}><span>${esc(choice.name[lang])}</span><small>${choice.price ? `+ ${price(choice.price)}` : t('included')}</small></label>`;
  }).join('')}</fieldset>`).join('');
  $('#product-dialog-content').innerHTML = `${closeButton()}<div class="product-detail"><div class="detail-visual"><img src="assets/${product.image}-800.webp" srcset="assets/${product.image}-480.webp 480w, assets/${product.image}-800.webp 800w" sizes="(max-width:699px) 100vw, 300px" width="800" height="800" alt="${esc(product.name[lang])}"><div class="detail-ingredients"><h3>${t('ingredients')}</h3><p>${esc(product.ingredients[lang])}</p><h3>${t('allergens')}</h3><p>${esc(product.allergens[lang])}</p><p>${t('nutrition', { kcal: product.kcal })}</p><small>${t('allergenNote')}</small></div></div><div class="detail-copy"><span class="eyebrow">${t('makeYours')}</span><h2 id="product-title">${esc(product.name[lang])}</h2><p class="detail-description">${esc(product.description[lang])}</p><p class="detail-base-price">${price(product.price)}</p>${groups}<div class="detail-footer"><div class="quantity-control" role="group" aria-label="${t('quantity')}"><button data-action="product-minus" aria-label="${t('decrease')}" disabled>${icon('minus')}</button><output id="product-quantity">1</output><button data-action="product-plus" aria-label="${t('increase')}">${icon('plus')}</button></div><button class="button primary" data-action="add-product"><span>${t('addOrder')}</span><strong id="product-total">${price(product.price)}</strong></button></div></div></div>`;
  const feedback = document.createElement('p');
  feedback.id = 'product-error'; feedback.className = 'form-error'; feedback.hidden = true; feedback.setAttribute('role', 'alert');
  $('#product-dialog .detail-footer').prepend(feedback);
  showDialog('product-dialog');
}
function updateProductTotal() {
  if (!productState) return;
  $('#product-error').hidden = true;
  $('#product-quantity').textContent = productState.quantity;
  $('#product-total').textContent = price(unitPrice(productState.product, productState.options) * productState.quantity);
  $('[data-action="product-minus"]').disabled = productState.quantity <= 1;
  $('[data-action="product-plus"]').disabled = productState.quantity >= MAX_QUANTITY;
}
function addProduct(id, options = {}, quantity = 1) {
  try { commitCart(addItem(cart, id, options, quantity)); toast(t('added', { name: productById(id).name[lang] })); return true; }
  catch (error) { handleOrderError(error); return false; }
}
function totalsMarkup(values) {
  return `<div class="totals"><div class="total-row"><span>${t('subtotal')}</span><span>${price(values.subtotal)}</span></div>${values.discount ? `<div class="total-row discount"><span>ARIA10 · ${t('discount')}</span><span>− ${price(values.discount)}</span></div>` : ''}${fulfillment === 'delivery' ? `<div class="total-row"><span>${t('deliveryFee')}</span><span>${values.delivery ? price(values.delivery) : t('free')}</span></div>` : ''}<div class="total-row grand-total"><span>${t('total')}</span><strong>${price(values.total)}</strong></div></div>`;
}
function cartMarkup(mobile = false) {
  const values = cartTotals();
  const lines = cart.map((line, index) => {
    const product = productById(line.id);
    return `<article class="cart-line"><div class="cart-line-top"><img src="assets/${product.image}-240.webp" width="48" height="48" alt=""><div class="cart-line-info"><h3>${esc(product.name[lang])}</h3><p class="cart-options">${optionLabels(product, line.options, lang).map(esc).join(' · ')}</p></div></div><div class="cart-line-bottom"><div class="quantity-control" role="group" aria-label="${t('quantity')}: ${esc(product.name[lang])}"><button data-cart-change="${index}" data-delta="-1" aria-label="${t('decrease')}: ${esc(product.name[lang])}">${icon('minus')}</button><output>${line.quantity}</output><button data-cart-change="${index}" data-delta="1" aria-label="${t('increase')}: ${esc(product.name[lang])}" ${line.quantity >= MAX_QUANTITY ? 'disabled' : ''}>${icon('plus')}</button></div><strong class="line-price">${price(unitPrice(product, line.options) * line.quantity)}</strong></div><button class="remove-button" data-remove="${index}" aria-label="${t('remove')}: ${esc(product.name[lang])}">${t('remove')}</button></article>`;
  }).join('');
  return `${mobile ? closeButton() : ''}<div class="ticket"><div class="ticket-heading"><h2 ${mobile ? 'id="mobile-cart-title"' : ''}>${t('order')}</h2><span class="demo-label">${t('demo')}</span></div><div class="fulfillment" role="group" aria-label="${t('fulfillment')}">${['pickup', 'delivery'].map(mode => `<button data-fulfillment="${mode}" aria-pressed="${fulfillment === mode}">${icon(mode === 'pickup' ? 'bag' : 'bike')}${t(mode)}</button>`).join('')}</div>${cart.length ? `<div class="cart-lines">${lines}</div>${fulfillment === 'delivery' ? `<div class="delivery-progress">${values.freeDeliveryRemaining ? t('freeDelivery', { amount: price(values.freeDeliveryRemaining) }) : t('freeDeliveryReached')}<progress value="${Math.min(3000, values.subtotal - values.discount)}" max="3000" aria-label="${t('freeDeliveryReached')}"></progress></div>` : ''}<form class="promo-form"><input name="promo" value="${esc(promoDraft)}" aria-label="${t('promo')}" placeholder="${t('promoPlaceholder')}" maxlength="20" autocomplete="off"><button type="submit">${t('apply')}</button></form><p class="promo-message ${promoError ? 'error' : ''}" ${promoError ? 'role="alert"' : ''}>${t(promoError ? 'promoInvalid' : promo ? 'promoApplied' : 'promoHint')}</p>${totalsMarkup(values)}<button class="button primary ticket-checkout" data-action="checkout">${t('checkout')}${icon('bag')}</button>` : `<div class="cart-empty"><span class="empty-bag">${icon('bag')}</span><h3>${t('cartEmptyTitle')}</h3><p>${t('cartEmptyDescription')}</p><button class="text-button" data-action="browse">${t('browse')}</button></div>`}<p class="ticket-footnote">${t('cartDemo')}</p></div>`;
}
function renderCart() {
  // Preserve keyboard position when a quantity control causes the ticket to redraw.
  const focused = document.activeElement;
  const focusHost = focused?.closest('#cart-desktop, #cart-mobile');
  const focusIndex = focused?.dataset.cartChange;
  const focusDelta = focused?.dataset.delta;
  $('#cart-desktop').innerHTML = cartMarkup();
  $('#cart-mobile').innerHTML = cartMarkup(true);
  const values = cartTotals();
  $('#header-count').textContent = values.count;
  $('.header-cart').setAttribute('aria-label', `${t('viewOrder')} · ${values.count} · ${price(values.total)}`);
  $('#mobile-count').textContent = values.count;
  $('#mobile-total').textContent = price(values.total);
  $('#mobile-cart').hidden = !values.count;
  document.body.classList.toggle('has-cart', values.count > 0);
  if (focusHost && focusIndex !== undefined) {
    const replacement = focusHost.querySelector(`[data-cart-change="${focusIndex}"][data-delta="${focusDelta}"]`);
    if (replacement && !replacement.disabled) replacement.focus({ preventScroll: true });
    else focusHost.querySelector('[data-action="checkout"], [data-action="browse"]')?.focus({ preventScroll: true });
  }
}
function openCart() { renderCart(); showDialog('cart-dialog'); }
function openCheckout() {
  if (!cart.length) { toast(t('emptyOrderError')); return; }
  const values = cartTotals();
  $('#checkout-content').innerHTML = `${closeButton()}<div class="checkout-body"><span class="eyebrow">${t('checkoutEyebrow')} · ${t('demo')}</span><h2 id="checkout-title">${t('checkoutTitle')}</h2><p class="checkout-description">${t('checkoutDescription')}</p><div class="checkout-summary">${cart.map(line => `<div class="checkout-summary-line"><span>${line.quantity} × ${esc(productById(line.id).name[lang])}</span><strong>${price(unitPrice(productById(line.id), line.options) * line.quantity)}</strong></div>`).join('')}${totalsMarkup(values)}</div><form id="checkout-form" novalidate><label class="field">${t('name')}<input name="name" autocomplete="given-name" maxlength="60" placeholder="${t('namePlaceholder')}" required></label>${fulfillment === 'delivery' ? `<label class="field">${t('street')}<input name="street" autocomplete="street-address" maxlength="120" required></label><div class="field-row"><label class="field">${t('postcode')}<input name="postcode" autocomplete="postal-code" inputmode="numeric" maxlength="5" pattern="[0-9]{5}" required></label><label class="field">${t('city')}<input name="city" autocomplete="address-level2" maxlength="80" required></label></div>` : ''}<label class="field">${t('timing')} · ${t(fulfillment)}<select name="timing"><option value="asap">${t('asap')}</option><option value="thirty">${t('thirty')}</option><option value="sixty">${t('sixty')}</option></select></label><label class="field">${t('checkoutNote')}<textarea name="note" maxlength="500" placeholder="${t('notePlaceholder')}"></textarea></label><p class="checkout-disclaimer">${t('checkoutDisclaimer')}</p><p id="checkout-error" class="form-error" role="alert" hidden></p><button class="button primary" type="submit">${t('placeDemo')} · ${price(values.total)}</button><button class="checkout-back" type="button" data-action="cart">${t('backCart')}</button></form></div>`;
  showDialog('checkout-dialog');
}
function completeOrder(form) {
  if (!cart.length) { toast(t('emptyOrderError')); closeDialog($('#checkout-dialog')); return; }
  const data = Object.fromEntries(new FormData(form));
  form.querySelectorAll('[aria-invalid]').forEach(input => input.removeAttribute('aria-invalid'));
  const cleanText = (value, min, max) => typeof value === 'string' && value.trim().length >= min && value.trim().length <= max && !/[<>\x00-\x1f]/.test(value);
  let invalid = [];
  if (!cleanText(data.name, 2, 60)) invalid = ['name'];
  else if (fulfillment === 'delivery') {
    if (!cleanText(data.street, 5, 120) || !/\d/.test(data.street)) invalid.push('street');
    if (!/^\d{5}$/.test(data.postcode)) invalid.push('postcode');
    if (!cleanText(data.city, 2, 80)) invalid.push('city');
  }
  if (invalid.length) {
    $('#checkout-error').hidden = false;
    $('#checkout-error').textContent = t(invalid[0] === 'name' ? 'nameError' : 'addressError');
    invalid.forEach(name => { form.elements[name].setAttribute('aria-invalid', 'true'); form.elements[name].setAttribute('aria-describedby', 'checkout-error'); });
    form.elements[invalid[0]].focus();
    return;
  }
  lastOrder = { cart: structuredClone(cart), values: cartTotals(), fulfillment, promo, name: data.name.trim(), note: String(data.note || '').trim().slice(0, 500), address: fulfillment === 'delivery' ? `${data.street.trim()}, ${data.postcode} ${data.city.trim()}` : '', timing: data.timing, number: `AF-${crypto.randomUUID().slice(0, 6).toUpperCase()}`, date: new Date() };
  // The demo deliberately never transmits or persists customer names or addresses.
  cart = []; promo = ''; promoDraft = ''; promoError = false;
  write('cart', cart); write('promo', promo); renderCart();
  renderConfirmation();
  showDialog('confirmation-dialog');
  $('#checkout-content').replaceChildren();
}
function renderConfirmation() {
  const order = lastOrder;
  const date = new Intl.DateTimeFormat(lang === 'de' ? 'de-DE' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }).format(order.date);
  $('#confirmation-content').innerHTML = `${closeButton()}<div class="confirmation"><div class="confirmation-mark">${icon('check')}</div><h2 id="confirmation-title">${t('confirmationTitle')}</h2><p>${esc(t('confirmationText', { name: order.name }))}</p><div class="confirmation-ticket"><div class="confirmation-number"><small>${t('orderNumber')}</small><strong>${order.number}</strong><span>${date} · ${t(order.fulfillment)}</span></div>${order.cart.map(line => `<div class="confirmation-line"><span>${line.quantity} × ${esc(productById(line.id).name[lang])}<small>${optionLabels(productById(line.id), line.options, lang).map(esc).join(' · ')}</small></span><strong>${price(unitPrice(productById(line.id), line.options) * line.quantity)}</strong></div>`).join('')}${totalsMarkup(order.values)}<p class="promo-message">${t(order.timing)}</p>${order.address ? `<p class="promo-message">${esc(order.address)}</p>` : ''}${order.note ? `<p class="receipt-note"><strong>${t('checkoutNote')}</strong><br>${esc(order.note)}</p>` : ''}</div><p>${t('confirmationNote')}</p><button class="button primary" data-action="continue">${t('backMenu')}</button><button class="text-button" data-action="reorder">${t('reorder')}</button></div>`;
}

document.addEventListener('click', event => {
  const target = event.target.closest('button, a');
  if (!target) return;
  if (target.dataset.lang) { lang = target.dataset.lang; write('lang', lang, true); localize(); }
  if (target.dataset.themeChoice) { setTheme(target.dataset.themeChoice); $('#theme-menu').hidden = true; $('#theme-toggle').setAttribute('aria-expanded', 'false'); $('#theme-toggle').focus(); }
  if (target.id === 'theme-toggle') { $('#theme-menu').hidden = !$('#theme-menu').hidden; target.setAttribute('aria-expanded', String(!$('#theme-menu').hidden)); }
  if (target.dataset.category) { category = target.dataset.category; renderFilters(); renderProducts(); document.querySelector(`[data-category="${category}"]`)?.focus({ preventScroll: true }); $('.category-nav').scrollIntoView({ behavior: 'auto', block: 'start' }); }
  if (target.dataset.diet) { diet = target.dataset.diet; renderFilters(); renderProducts(); document.querySelector(`[data-diet="${diet}"]`)?.focus({ preventScroll: true }); }
  if (target.id === 'saved-filter') { savedOnly = !savedOnly; renderFilters(); renderProducts(); }
  if (target.dataset.save) {
    const id = target.dataset.save;
    saved.has(id) ? saved.delete(id) : saved.add(id);
    write('saved', [...saved]); renderFilters(); renderProducts();
    (document.querySelector(`[data-save="${id}"]`) || $('#saved-filter')).focus({ preventScroll: true });
    toast(t(saved.has(id) ? 'savedToast' : 'unsavedToast'));
  }
  if (target.dataset.product) openProduct(target.dataset.product);
  if (target.dataset.quickAdd) {
    const product = productById(target.dataset.quickAdd);
    if (product.optionGroups.length) openProduct(product.id); else addProduct(product.id);
  }
  if (target.dataset.cartChange !== undefined) {
    const key = cart[Number(target.dataset.cartChange)]?.key;
    if (key) try { commitCart(changeQuantity(cart, key, Number(target.dataset.delta))); } catch (error) { handleOrderError(error); }
  }
  if (target.dataset.remove !== undefined) { const index = Number(target.dataset.remove); const host = target.closest('#cart-desktop, #cart-mobile'); commitCart(cart.filter((_, i) => i !== index)); host.querySelector('[data-action="checkout"], [data-action="browse"]')?.focus({ preventScroll: true }); }
  if (target.dataset.fulfillment) { const host = target.closest('#cart-desktop, #cart-mobile'); fulfillment = target.dataset.fulfillment; write('fulfillment', fulfillment); renderCart(); host.querySelector(`[data-fulfillment="${fulfillment}"]`)?.focus({ preventScroll: true }); }
  if (target.id === 'clear-search') { query = ''; $('#search').value = ''; renderProducts(); $('#search').focus(); }
  switch (target.dataset.action) {
    case 'close': closeDialog(target.closest('dialog')); break;
    case 'cart': openCart(); break;
    case 'checkout': openCheckout(); break;
    case 'browse': closeDialog($('#cart-dialog')); $('#menu').scrollIntoView(); break;
    case 'reset': resetFilters(); break;
    case 'product-minus': productState.quantity = Math.max(1, productState.quantity - 1); updateProductTotal(); break;
    case 'product-plus': productState.quantity = Math.min(MAX_QUANTITY, productState.quantity + 1); updateProductTotal(); break;
    case 'add-product': if (productState && addProduct(productState.product.id, productState.options, productState.quantity)) closeDialog($('#product-dialog')); break;
    case 'combo': {
      try { let next = cart; for (const id of ['smash-burger', 'classic-fries', 'lemonade']) next = addItem(next, id); commitCart(next); toast(t('comboAdded')); } catch (error) { handleOrderError(error); }
      break;
    }
    case 'continue': closeDialog($('#confirmation-dialog')); $('#menu').scrollIntoView(); break;
    case 'reorder': if (lastOrder) { fulfillment = lastOrder.fulfillment; promo = lastOrder.promo; promoDraft = promo; promoError = false; write('fulfillment', fulfillment); write('promo', promo); commitCart(restoreCart(lastOrder.cart)); openCart(); } break;
  }
});
document.addEventListener('click', event => {
  if (!event.target.closest('.theme-picker')) { $('#theme-menu').hidden = true; $('#theme-toggle').setAttribute('aria-expanded', 'false'); }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !$('#theme-menu').hidden) { $('#theme-menu').hidden = true; $('#theme-toggle').setAttribute('aria-expanded', 'false'); $('#theme-toggle').focus(); }
});
$('#search').addEventListener('input', event => { query = event.target.value; renderProducts(); });
$('#sort').addEventListener('change', event => { sort = event.target.value; renderProducts(); });
document.addEventListener('input', event => { if (event.target.matches('.promo-form input')) promoDraft = event.target.value; });
document.addEventListener('change', event => {
  const input = event.target;
  if (!input.dataset.optionGroup || !productState) return;
  const group = productState.product.optionGroups.find(item => item.id === input.dataset.optionGroup);
  if (group.type === 'multiple') {
    const checked = $$(`#product-dialog input[data-option-group="${group.id}"]:checked`).map(item => item.value);
    if (checked.length > group.max) { input.checked = false; productError(t('optionLimit', { count: group.max })); return; }
    productState.options[group.id] = checked;
  } else productState.options[group.id] = input.value;
  updateProductTotal();
});
document.addEventListener('submit', event => {
  if (event.target.matches('.promo-form')) {
    event.preventDefault();
    const value = String(new FormData(event.target).get('promo')).trim().toUpperCase();
    promoDraft = value;
    promoError = value !== 'ARIA10' && value !== '';
    if (!promoError) { promo = value; write('promo', promo); }
    const host = event.target.closest('#cart-desktop, #cart-mobile');
    renderCart();
    host.querySelector('.promo-form input')?.focus({ preventScroll: true });
  }
  if (event.target.id === 'checkout-form') { event.preventDefault(); completeOrder(event.target); }
});
$$('dialog').forEach(dialog => {
  dialog.addEventListener('close', () => { if (!$('dialog[open]')) document.body.classList.remove('modal-open'); });
  let outsideStart = false;
  dialog.addEventListener('pointerdown', event => { const r = dialog.getBoundingClientRect(); outsideStart = event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom; });
  dialog.addEventListener('click', event => { if (event.target === dialog && outsideStart) closeDialog(dialog); });
});
window.addEventListener('storage', event => {
  if (event.key === 'aria-food.cart' || event.key === null) {
    cart = restoreCart(read('cart', []));
    closeDialog($('#checkout-dialog')); $('#checkout-content').replaceChildren();
    renderCart(); toast(t('cartUpdated'));
  }
});
setTheme(theme);
localize();
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } }), { threshold: .08 });
  $$('.combo, .how-section, .faq-section, .business-section').forEach(el => { el.classList.add('reveal'); observer.observe(el); });
}
