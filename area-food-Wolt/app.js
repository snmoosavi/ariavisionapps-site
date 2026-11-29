import { discoveryMarkup, collectionPreset } from './discovery.js';
import { products, categories, productById, money } from './menu.js';
import { translate } from './i18n.js';
import { normalizeOptions, unitPrice, optionLabels, addItem, changeQuantity, restoreCart, MAX_QUANTITY } from './order.js';
import { restaurants, demoAreas, restaurantById, restaurantProducts, marketTotals, normalizeArea, restoreHistory } from './market.js';
import { secondaryPage, receiptMarkup } from './secondary.js';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(`area-food-Wolt.${key}`)) ?? fallback; } catch { return fallback; } };
const cleanText = (v, min, max) => typeof v === 'string' && v.trim().length >= min && v.trim().length <= max && !/[<>\x00-\x1f]/.test(v);
let lang = document.documentElement.lang === 'en' ? 'en' : 'de';
let theme = document.documentElement.dataset.theme;
let cartRestaurant = restaurantById(read('restaurant', 'aria-kitchen'))?.id || 'aria-kitchen';
let cart = restoreCart(read('cart', [])).filter(line => restaurantById(cartRestaurant).productIds.includes(line.id));
let area = normalizeArea(read('area', null));
let fulfillment = read('fulfillment', 'delivery') === 'pickup' ? 'pickup' : 'delivery';
let history = restoreHistory(read('history', []));
const storedStamps = read('reward-stamps', 0);
let rewardCount = Math.min(5, Math.max(Number.isInteger(storedStamps) ? storedStamps : 0, history.filter(o => o.status === 3 && !o.cancelled).length));
let promo = ['ARIA10', 'ARIA20'].includes(read('promo', '')) ? read('promo', '') : '';
let promoDraft = promo, promoError = false;
let profile = { name: cleanText(read('profile', {})?.name, 2, 60) ? read('profile', {}).name : '' };
const safeIds = (key, valid) => new Set((Array.isArray(read(key, [])) ? read(key, []) : []).filter(valid));
let saved = safeIds('saved', productById), favoriteRestaurants = safeIds('restaurants-saved', restaurantById);
let reviews = Array.isArray(read('reviews', [])) ? read('reviews', []).filter(r => restaurantById(r?.restaurantId) && Number.isInteger(r.rating) && r.rating >= 1 && r.rating <= 5 && cleanText(r.text, 0, 500)).slice(0, 30) : [];
let activeCollection = 'all';
let marketQuery = '', cuisine = 'all', marketSort = 'best', filters = new Set(), mapVisible = false;
let query = '', diet = 'all', savedOnly = false, sort = 'recommended';
let productState = null, lastOrder = null, pendingAction = null, toastTimer, storageWarned = false;
let groupMembers = [];
const t = (key, values) => translate(key, lang, values);
const price = value => money(value, lang);
const rewardUnlocked = () => rewardCount >= 5;
const route = () => location.hash.slice(1).replace(/^\//, '') || 'home';
const currentRestaurant = () => restaurantById(route().split('/')[1]) || restaurantById(cartRestaurant);
const cartTotals = () => marketTotals(cart, { restaurantId: cartRestaurant, fulfillment, promo, rewardUnlocked: rewardUnlocked() });
const context = () => ({ t, esc, icon, price, lang, history, profile, restaurants, restaurantById, productById, optionLabels, unitPrice, marketTotals, rewardUnlocked: rewardUnlocked(), rewardCount });
const photo = (id, alt = '', eager = false, sizes = '(max-width:699px) 100px, 320px') => `<img src="assets/${id}-480.webp" srcset="assets/${id}-240.webp 240w, assets/${id}-480.webp 480w, assets/${id}-800.webp 800w" sizes="${sizes}" width="480" height="480" alt="${esc(alt)}" loading="${eager ? 'eager' : 'lazy'}" decoding="async">`;
const closeButton = () => `<button class="dialog-close" data-action="close" aria-label="${t('close')}">${icon('close')}</button>`;
const modeButtons = () => ['delivery', 'pickup'].map(mode => `<button data-fulfillment="${mode}" aria-pressed="${fulfillment === mode}">${icon(mode === 'pickup' ? 'bag' : 'bike')}${t(mode)}</button>`).join('');

function write(key, value, raw = false) {
  try { localStorage.setItem(`area-food-Wolt.${key}`, raw ? value : JSON.stringify(value)); }
  catch { if (!storageWarned) { storageWarned = true; toast(t('storageNote')); } }
}
function toast(message) { clearTimeout(toastTimer); $('#toast').textContent = message; $('#toast').classList.add('visible'); toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 3400); }
function closeDialog(dialog) { if (dialog?.open) dialog.close(); }
function showDialog(id) { $$('dialog[open]').forEach(d => { if (d.id !== id) d.close(); }); const dialog = $(`#${id}`); if (!dialog.open) dialog.showModal(); }
function info(title, body) { $('#info-content').innerHTML = `${closeButton()}<div class="dialog-body"><h2 id="info-title">${esc(title)}</h2>${body}</div>`; showDialog('info-dialog'); }
function navigate(path, afterRender) { $$('dialog[open]').forEach(closeDialog); if (route() === path) {renderPage();afterRender?.();} else {if(afterRender)window.addEventListener('hashchange',afterRender,{once:true});location.hash = path;} }
function setTheme(value) { theme = ['light','dark','forest'].includes(value) ? value : 'light'; document.documentElement.dataset.theme = theme; document.documentElement.style.colorScheme = theme === 'dark' ? 'dark' : 'light'; write('theme', theme, true); $$('[data-theme-choice]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.themeChoice === theme))); }
function localize() {
  document.documentElement.lang = lang; document.documentElement.dir = 'ltr';
  document.title = lang === 'de' ? 'Aria Food — Entdecken. Bestellen. Genießen.' : 'Aria Food — Discover. Order. Enjoy.';
  $$('[data-i18n]').forEach(el => el.textContent = t(el.dataset.i18n));
  $$('[data-i18n-aria]').forEach(el => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
  $$('[data-i18n-placeholder]').forEach(el => el.placeholder = t(el.dataset.i18nPlaceholder));
  $$('[data-lang]').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.lang === lang)));
  $$('dialog[open]').forEach(closeDialog); renderPage();
}
function updateDiscoveryNav() {
  $$('.discovery-tabs [data-collection]').forEach(el => el.setAttribute('aria-pressed', String(route() === 'restaurants' && el.dataset.collection === activeCollection)));
  $('.discovery-tabs a').setAttribute('aria-current', route() === 'home' ? 'page' : 'false');
}
function header() {
  updateDiscoveryNav();
  $('.header-location').setAttribute('aria-label', t('chooseArea'));
  $('#header-area').textContent = area ? `${area.postcode} ${area.city}` : t('chooseArea');
  $('#header-fulfillment').innerHTML = modeButtons();
}
function renderPage() {
  const path = route(); header(); document.body.classList.remove('filters-open');
  if (path === 'home') $('#app').innerHTML = homeMarkup();
  else if (path === 'restaurants') renderMarketplace();
  else if (path.startsWith('restaurant/') && restaurantById(path.split('/')[1])) renderRestaurant();
  else if (['orders','profile','help','rewards'].includes(path) || path.startsWith('tracking/')) $('#app').innerHTML = secondaryPage(path, context());
  else $('#app').innerHTML = homeMarkup();
  renderCart(); requestAnimationFrame(updateRails);
}
const categoryPhoto = c => products.find(p => p.category === c.id).image;
function homeMarkup() {
  return discoveryMarkup({ t, esc, icon, photo, categories, categoryPhoto, restaurants, restaurantCard, area, fulfillment, lang });
}
function openCollection(id) {
  const preset = collectionPreset(id);
  activeCollection = id; filters = new Set(preset.filters); marketSort = preset.sort;
  cuisine = 'all'; marketQuery = ''; $('#global-search input').value = '';
  navigate('restaurants');
}
function updateRails() {
  $$('.collection-rail').forEach(rail => {
    const previous = $(`[data-scroll="${rail.id}"][data-direction="-1"]`);
    const next = $(`[data-scroll="${rail.id}"][data-direction="1"]`);
    if(previous) previous.disabled = rail.scrollLeft < 2;
    if(next) next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2;
  });
}
function restaurantCard(r) {
  return `<article class="restaurant-card"><a href="#restaurant/${r.id}" class="restaurant-cover" aria-label="${esc(r.name)}">${photo(r.image, r.name, false, '(max-width:699px) 280px, 400px')}<span class="delivery-time">${r.isOpen ? t('minutes',{min:r.minutes,max:r.minutes+10}) : t('scheduledOnly')}</span></a>${r.offer ? `<span class="restaurant-badge">−10 % · ARIA10</span>` : ''}<button class="restaurant-save" data-save-restaurant="${r.id}" aria-pressed="${favoriteRestaurants.has(r.id)}" aria-label="${t(favoriteRestaurants.has(r.id) ? 'unsave':'save')}: ${esc(r.name)}">${icon('heart')}</button><div class="restaurant-card-body"><div class="restaurant-card-heading"><a class="restaurant-name" href="#restaurant/${r.id}">${esc(r.name)}</a><span class="restaurant-score" aria-label="${t('ratingLabel',{rating:r.rating.toLocaleString(lang)})}">${icon('star')}${r.rating.toLocaleString(lang)}</span></div><p class="restaurant-cuisines">${esc(r.description[lang])}</p><div class="restaurant-meta"><span>${icon(fulfillment === 'pickup' ? 'bag' : 'bike')}${fulfillment === 'pickup' ? t('pickup') : !r.deliveryFee ? t('free') : price(r.deliveryFee)}</span><span>${t('minimum',{amount:price(fulfillment === 'pickup' ? 0 : r.minOrder)})}</span></div><div class="restaurant-offer">${r.distance.toLocaleString(lang)} km · ${r.ratingCount} ${t('reviewsLabel')}</div></div></article>`;
}
function filteredRestaurants() {
  const q = marketQuery.trim().toLocaleLowerCase(lang);
  const list = restaurants.filter(r => (cuisine === 'all' || r.cuisines.includes(cuisine)) && (!q || `${r.name} ${r.description[lang]} ${restaurantProducts(r.id).map(p => p.name[lang] + ' ' + p.description[lang]).join(' ')}`.toLocaleLowerCase(lang).includes(q)) && (!filters.has('free') || fulfillment === 'pickup' || r.deliveryFee === 0) && (!filters.has('offers') || r.offer) && (!filters.has('favorites') || favoriteRestaurants.has(r.id)) && (!filters.has('rating') || r.rating >= 4) && (!filters.has('open') || r.isOpen) && (!filters.has('new') || r.isNew) && (!filters.has('vegan') || restaurantProducts(r.id).some(p => ['burgers','pizza','chicken','wraps','vegan'].includes(p.category) && p.tags.includes('vegan'))) && (!filters.has('vegetarian') || restaurantProducts(r.id).some(p => ['burgers','pizza','chicken','wraps','vegan'].includes(p.category) && (p.tags.includes('vegetarian') || p.tags.includes('vegan')))));
  return list.sort((a,b) => ({rating:b.rating-a.rating,fastest:a.minutes-b.minutes,fee:a.deliveryFee-b.deliveryFee,distance:a.distance-b.distance,minimum:a.minOrder-b.minOrder}[marketSort] || 0));
}
function filterMarkup() { return `<div class="filter-heading"><h2>${t('filter')}</h2><button class="icon-button filter-close" data-action="filters" aria-label="${t('close')}">${icon('close')}</button></div><div class="filter-section">${[['free','freeDeliveryFilter'],['favorites','favoriteRestaurants'],['rating','ratingFilter'],['open','openNow'],['new','newPlaces'],['offers','offers']].map(([id,key]) => `<label class="toggle-row"><span>${t(key)}</span><input type="checkbox" data-filter="${id}" ${filters.has(id) ? 'checked':''}></label>`).join('')}</div><div class="filter-section"><h3>${t('allDiet')}</h3>${['vegetarian','vegan'].map(id => `<label><input type="checkbox" data-filter="${id}" ${filters.has(id) ? 'checked':''}> ${t(id)}</label>`).join('')}</div><button class="text-button" data-action="clear-filters">${t('clearFilters')}</button><p class="demo-notice">${t('demoData')}</p>`; }
function renderMarketplace() {
  $('#app').innerHTML = `<div class="cuisine-strip shell"><button class="cuisine-chip" data-cuisine="all" aria-pressed="${cuisine === 'all'}"><span class="cuisine-all">${icon('grid')}</span><span>${t('all')}</span></button>${categories.map(c => `<button class="cuisine-chip" data-cuisine="${c.id}" aria-pressed="${cuisine === c.id}">${photo(categoryPhoto(c),'')}<span>${esc(c.name[lang])}</span></button>`).join('')}</div><div class="market-layout shell"><aside class="market-filters" aria-label="${t('filter')}">${filterMarkup()}</aside><section class="market-results"><div class="market-toolbar"><label class="market-search">${icon('search')}<input id="market-search" type="search" value="${esc(marketQuery)}" aria-label="${t('searchRestaurants')}" placeholder="${t('searchRestaurants')}"></label><button class="button secondary filter-toggle" data-action="filters">${t('filter')}</button><label class="market-sort"><span class="sr-only">${t('sortRestaurants')}</span><select id="market-sort">${[['best','bestMatch'],['rating','bestRated'],['fastest','fastest'],['fee','deliveryCost'],['distance','distanceLabel'],['minimum','minOrderLabel']].map(([id,key])=>`<option value="${id}" ${marketSort===id?'selected':''}>${t(key)}</option>`).join('')}</select></label><button class="map-toggle icon-button" data-action="map" aria-label="${t(mapVisible?'showList':'showMap')}" aria-pressed="${mapVisible}">${icon(mapVisible?'grid':'map')}</button></div><div class="offer-banner"><div class="offer-copy"><span>ARIA FOOD · ${t('offers')}</span><h2>${t('offerTitle')}</h2><p>${t('offerText')}</p><button data-action="offer" class="button secondary">${t('offerAction')} →</button></div>${photo('chicken-burger','')}</div><div class="market-heading"><h1>${t('restaurants')}${area ? ` · ${esc(area.city)}`:''}</h1><p id="restaurant-count" aria-live="polite"></p></div><div id="restaurant-results"></div></section></div>`;
  renderRestaurantResults();
}
function renderRestaurantResults() {
  const items = filteredRestaurants(); $('#restaurant-count').textContent = t('restaurantCount',{count:items.length});
  $('#restaurant-results').innerHTML = items.length ? `${mapVisible ? `<div class="map-panel"><svg viewBox="0 0 800 300" aria-hidden="true"><rect width="800" height="300" fill="var(--surface-soft)"/><path d="M0 80h800M0 210h800M160 0v300M350 0v300M630 0v300" stroke="var(--surface)" stroke-width="24"/><path d="M0 280 800 20" stroke="var(--line)" stroke-width="18"/></svg>${items.map((r,i) => `<a class="map-pin" href="#restaurant/${r.id}" style="left:${10+(i%4)*24}%;top:${20+Math.floor(i/4)*42}%" aria-label="${esc(r.name)}">${icon('pin')}<span>${esc(r.name)}</span></a>`).join('')}</div><p class="map-label">${t('mapDemo')}</p>`:''}<div class="restaurant-grid">${items.map(restaurantCard).join('')}</div>` : `<div class="empty-state">${icon('search')}<h2>${t('noResultsTitle')}</h2><p>${t('noResultsText')}</p><button class="button secondary" data-action="clear-filters">${t('clearFilters')}</button></div>`;
}
function dishRow(p) { return `<article class="dish-row"><div class="dish-copy"><button class="dish-name" data-product="${p.id}">${esc(p.name[lang])}</button><p class="dish-description">${esc(p.description[lang])}</p><strong class="dish-price">${price(p.price)}</strong><div class="dish-info"><button data-product="${p.id}" aria-label="${t('ingredients')}: ${esc(p.name[lang])}">${icon('info')}</button><button data-save="${p.id}" aria-pressed="${saved.has(p.id)}" aria-label="${t(saved.has(p.id)?'unsave':'save')}: ${esc(p.name[lang])}">${icon('heart')}</button>${p.tags.includes('vegan')?`<span>${t('vegan')}</span>`:p.tags.includes('vegetarian')?`<span>${t('vegetarian')}</span>`:''}${p.tags.includes('spicy')?`<span>${icon('fire')}${t('spicy')}</span>`:''}</div></div><div class="dish-picture">${photo(p.image,p.name[lang])}<button class="add-button" data-quick-add="${p.id}" aria-label="${t('add')}: ${esc(p.name[lang])}">${icon('plus')}</button></div></article>`; }
function renderRestaurant() {
  const r = currentRestaurant();
  const cats = categories.filter(c => restaurantProducts(r.id).some(p => p.category === c.id));
  $('#app').innerHTML = `<div class="restaurant-layout shell"><section class="restaurant-main"><a class="breadcrumbs" href="#restaurants">${icon('back')}${t('backRestaurants')}</a><div class="restaurant-cover-wide">${photo(r.image,r.name,true,'(max-width:899px) 100vw, 850px')}</div><div class="restaurant-summary"><span class="restaurant-avatar" style="--restaurant-color:${r.color}">${esc(r.name.split(' ').map(w=>w[0]).slice(0,2).join(''))}</span><div class="restaurant-title-row"><h1>${esc(r.name)}</h1><button class="icon-button" data-save-restaurant="${r.id}" aria-pressed="${favoriteRestaurants.has(r.id)}" aria-label="${t('save')}: ${esc(r.name)}">${icon('heart')}</button></div><p>${esc(r.description[lang])}</p><div class="restaurant-meta"><button data-review="${r.id}">${icon('star')} ${r.rating.toFixed(1)} (${r.ratingCount})</button><span>${icon('clock')}${t('minutes',{min:r.minutes,max:r.minutes+10})}</span><span>${icon('bike')} ${t('deliveryFrom',{amount:price(r.deliveryFee)})}</span><span>${t('minimum',{amount:price(r.minOrder)})}</span></div><div class="restaurant-actions"><button data-action="restaurant-info">${icon('info')}${t('restaurantInfo')}</button><button data-action="group">${icon('user')}${t('groupOrder')}</button></div><small class="demo-notice">${t('demoData')}${r.isOpen?'':` ${t('scheduledOnly')}`}</small></div><nav class="restaurant-nav" aria-label="${t('categories')}">${cats.map(c=>`<button data-menu-category="${c.id}">${esc(c.name[lang])}</button>`).join('')}</nav><div class="restaurant-tools"><label class="market-search">${icon('search')}<input id="menu-search" type="search" value="${esc(query)}" aria-label="${t('searchMenu')}" placeholder="${t('searchMenu')}"></label><select id="menu-diet" aria-label="${t('allDiet')}">${['all','vegetarian','vegan','spicy'].map(id=>`<option value="${id}" ${diet===id?'selected':''}>${t(id==='all'?'allDiet':id)}</option>`).join('')}</select><select id="menu-sort" aria-label="${t('sort')}">${['recommended','priceLow','priceHigh'].map(id=>`<option value="${id}" ${sort===id?'selected':''}>${t(id)}</option>`).join('')}</select><button class="icon-button" data-action="saved-dishes" aria-label="${t('saved')}" aria-pressed="${savedOnly}">${icon('heart')}</button></div><div class="restaurant-menu" id="restaurant-menu"></div>${r.id==='aria-kitchen'?`<div class="restaurant-promo"><h2>${t('comboTitle')}</h2><p>${t('comboDescription')}</p><button class="button primary" data-action="combo">${t('comboButton')} · ${price(['smash-burger','classic-fries','lemonade'].reduce((sum,id)=>sum+productById(id).price,0))}</button><small>${t('comboFine')}</small></div>`:''}</section><aside class="desktop-cart" id="cart-desktop" aria-label="${t('order')}"></aside></div>`;
  renderMenu();
}
function renderMenu() {
  const q = query.trim().toLocaleLowerCase(lang);
  let items = restaurantProducts(currentRestaurant().id).filter(p => (!q || `${p.name[lang]} ${p.description[lang]} ${p.ingredients[lang]}`.toLocaleLowerCase(lang).includes(q)) && (diet==='all'||p.tags.includes(diet)||(diet==='vegetarian'&&p.tags.includes('vegan'))) && (!savedOnly||saved.has(p.id)));
  if(sort==='priceLow') items.sort((a,b)=>a.price-b.price); if(sort==='priceHigh') items.sort((a,b)=>b.price-a.price);
  $('#restaurant-menu').innerHTML = items.length ? categories.map(c=>{ const list=items.filter(p=>p.category===c.id); return list.length?`<section class="menu-group" id="category-${c.id}"><h2>${esc(c.name[lang])}</h2><p>${esc(c.note[lang])}</p>${list.map(dishRow).join('')}</section>`:''; }).join('') : `<div class="empty-state"><h2>${t('emptyTitle')}</h2><p>${t('emptyDescription')}</p><button class="button secondary" data-action="reset-menu">${t('reset')}</button></div>`;
}
function openProduct(id, options = {}, quantity = 1, editingKey = null, owner = currentRestaurant().id) {
  const product = productById(id);
  if (!product || !restaurantById(owner)?.productIds.includes(id)) return;
  productState = { product, options: normalizeOptions(product, options), quantity, editingKey, owner };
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
  updateProductTotal();
}
function updateProductTotal() {
  if (!productState) return;
  $('#product-error').hidden = true;
  $('#product-quantity').textContent = productState.quantity;
  $('#product-total').textContent = price(unitPrice(productState.product, productState.options) * productState.quantity);
  $('[data-action="product-minus"]').disabled = productState.quantity <= 1;
  $('[data-action="product-plus"]').disabled = productState.quantity >= MAX_QUANTITY;
}

function productError(message) { const el=$('#product-error'); if(el && $('#product-dialog').open) {el.textContent=message;el.hidden=false;} else toast(message); }
function handleOrderError(error) { productError(t(error.code==='QUANTITY_LIMIT'?'maxItems':'invalidOptions')); }
function commitCart(next) { cart=next; write('cart',cart); write('restaurant',cartRestaurant); renderCart(); }
function withBasket(owner, action, alwaysConfirm=false) {
  if(cart.length && (cartRestaurant!==owner || alwaysConfirm)) {
    pendingAction=()=>{cartRestaurant=owner;cart=[];promo='';promoDraft='';write('promo','');action();};
    info(t('switchRestaurantTitle'),`<p>${t('switchRestaurantText')}</p><button class="button primary full-width" data-action="confirm-switch">${t('switchRestaurantConfirm')}</button><button class="button secondary full-width" data-action="close">${t('keepCart')}</button>`);
  } else {cartRestaurant=owner;action();}
}
function addProduct(id, options={}, quantity=1, owner=currentRestaurant().id, editingKey=null) {
  withBasket(owner,()=>{try {const base=editingKey?cart.filter(line=>line.key!==editingKey):cart;const next=addItem(base,id,options,quantity);commitCart(next);closeDialog($('#product-dialog'));toast(t('added',{name:productById(id).name[lang]}));}catch(error){handleOrderError(error);}});
}
function totalsMarkup(values, mode=fulfillment, code=promo) { return `<div class="totals"><div class="total-row"><span>${t('subtotal')}</span><span>${price(values.subtotal)}</span></div>${values.discount?`<div class="total-row discount"><span>${esc(code)} · ${t('discount')}</span><span>− ${price(values.discount)}</span></div>`:''}${mode==='delivery'?`<div class="total-row"><span>${t('deliveryFee')}</span><span>${values.delivery?price(values.delivery):t('free')}</span></div>`:''}<div class="total-row grand-total"><span>${t('total')}</span><strong>${price(values.total)}</strong></div></div>`; }
function cartMarkup(mobile=false) {
  const values=cartTotals(), owner=restaurantById(cartRestaurant);
  const lines=cart.map((line,i)=>{const p=productById(line.id);return `<article class="cart-line"><div class="cart-line-top"><img src="assets/${p.image}-240.webp" width="48" height="48" alt=""><div class="cart-line-info"><h3>${esc(p.name[lang])}</h3><p class="cart-options">${optionLabels(p,line.options,lang).map(esc).join(' · ')}</p><button class="text-button edit-item" data-edit="${i}">${t('editItem')}</button></div></div><div class="cart-line-bottom"><div class="quantity-control" role="group" aria-label="${t('quantity')}: ${esc(p.name[lang])}"><button data-cart-change="${i}" data-delta="-1" aria-label="${t('decrease')}: ${esc(p.name[lang])}">${icon('minus')}</button><output>${line.quantity}</output><button data-cart-change="${i}" data-delta="1" aria-label="${t('increase')}: ${esc(p.name[lang])}" ${line.quantity>=MAX_QUANTITY?'disabled':''}>${icon('plus')}</button></div><strong>${price(unitPrice(p,line.options)*line.quantity)}</strong><button class="icon-button" data-remove="${i}" aria-label="${t('remove')}: ${esc(p.name[lang])}">${icon('close')}</button></div></article>`;}).join('');
  return `${mobile?closeButton():''}<div class="ticket"><div class="ticket-heading"><h2 ${mobile?'id="mobile-cart-title"':''}>${t('order')}</h2><span class="demo-label">${t('demo')}</span></div>${cart.length?`<a class="cart-owner" href="#restaurant/${owner.id}">${esc(owner.name)}</a>`:''}<div class="fulfillment" role="group" aria-label="${t('fulfillment')}">${modeButtons()}</div>${groupMembers.length?`<div class="group-ticket"><strong>${t('groupShare')}</strong><p>${groupMembers.map(esc).join(' · ')}</p><button class="text-button" data-action="group">${t('groupOrder')}</button></div>`:''}${cart.length?`<div class="cart-lines">${lines}</div>${fulfillment==='delivery'?`<div class="delivery-progress">${values.freeDeliveryRemaining?t('freeDelivery',{amount:price(values.freeDeliveryRemaining)}):t('freeDeliveryReached')}<progress value="${Math.min(owner.freeFrom,values.subtotal-values.discount)}" max="${owner.freeFrom||1}" aria-label="${t('freeDeliveryReached')}"></progress></div>`:''}<form class="promo-form"><input name="promo" value="${esc(promoDraft)}" aria-label="${t('promo')}" placeholder="${t('promoPlaceholder')}" maxlength="20" autocomplete="off"><button type="submit">${t('apply')}</button></form><p class="promo-message ${promoError?'error':''}" ${promoError?'role="alert"':''}>${promoError?t('promoInvalid'):promo?`${esc(promo)} · ${t('discount')} ${promo==='ARIA20'?'20':'10'} %`:t('promoHint')}</p>${totalsMarkup(values)}${values.minimumRemaining?`<p class="form-error">${t('minimumHint',{amount:price(values.minimumRemaining)})}</p>`:''}<button class="button primary ticket-checkout" data-action="checkout" ${values.minimumRemaining?'disabled':''}>${t('checkout')}${icon('bag')}</button>`:`<div class="cart-empty"><span class="empty-bag">${icon('bag')}</span><h3>${t('cartEmptyTitle')}</h3><p>${t('cartEmptyDescription')}</p><button class="text-button" data-action="browse">${t('browse')}</button></div>`}<p class="ticket-footnote">${t('cartDemo')}</p></div>`;
}
function renderCart() {
  const focused=document.activeElement, host=focused?.closest('#cart-desktop,#cart-mobile'), index=focused?.dataset.cartChange, delta=focused?.dataset.delta;
  if($('#cart-desktop')) $('#cart-desktop').innerHTML=cartMarkup();
  $('#cart-mobile').innerHTML=cartMarkup(true);
  const values=cartTotals();$('#header-count').textContent=values.count;$('.header-cart').setAttribute('aria-label',`${t('viewOrder')} · ${values.count} · ${price(values.total)}`);
  $('#mobile-count').textContent=values.count;$('#mobile-total').textContent=price(values.total);$('#mobile-cart').hidden=!values.count;document.body.classList.toggle('has-cart',values.count>0);
  if(host&&index!==undefined) {const replacement=host.querySelector(`[data-cart-change="${index}"][data-delta="${delta}"]`);if(replacement&&!replacement.disabled)replacement.focus({preventScroll:true});else host.querySelector('[data-action="checkout"], [data-action="browse"]')?.focus({preventScroll:true});}
}
function openCart() {renderCart();showDialog('cart-dialog');}
function openCheckout() {
  if(!cart.length) {toast(t('emptyOrderError'));return;}
  const values=cartTotals();if(values.minimumRemaining){toast(t('minimumHint',{amount:price(values.minimumRemaining)}));return;}
  const field=(name,key,attrs='')=>`<label class="field">${t(key)}<input name="${name}" ${attrs}></label>`;
  $('#checkout-content').innerHTML=`${closeButton()}<div class="checkout-body"><span class="eyebrow">${t('checkoutEyebrow')} · ${t('demo')}</span><h2 id="checkout-title">${t('checkoutTitle')}</h2><p class="checkout-description">${esc(restaurantById(cartRestaurant).name)} · ${t(fulfillment)}</p><div class="checkout-summary">${cart.map(line=>`<div class="checkout-summary-line"><span>${line.quantity} × ${esc(productById(line.id).name[lang])}</span><strong>${price(unitPrice(productById(line.id),line.options)*line.quantity)}</strong></div>`).join('')}${totalsMarkup(values)}</div><form id="checkout-form" novalidate>${field('name','name',`value="${esc(profile.name)}" autocomplete="given-name" maxlength="60" required`)}${fulfillment==='delivery'?`${field('street','street','autocomplete="street-address" maxlength="120" required')}<div class="field-row">${field('postcode','postcode',`value="${esc(area?.postcode||'')}" autocomplete="postal-code" inputmode="numeric" maxlength="5" required`)}${field('city','city',`value="${esc(area?.city||'')}" autocomplete="address-level2" maxlength="80" required`)}</div>`:''}<div class="field-row"><label class="field">${t('contactEmail')} (${t('optional')})<input name="email" type="email" autocomplete="email" maxlength="120"></label><label class="field">${t('contactPhone')} (${t('optional')})<input name="phone" type="tel" autocomplete="tel" maxlength="30"></label></div><label class="field">${t('timing')}<select name="timing">${(restaurantById(cartRestaurant).isOpen?['asap','thirty','sixty']:['thirty','sixty']).map(value=>`<option value="${value}">${t(value)}</option>`).join('')}</select></label><label class="field">${t('checkoutNote')}<textarea name="note" maxlength="500" placeholder="${t('notePlaceholder')}"></textarea></label>${fulfillment==='delivery'?`<label class="field">${t('deliveryNote')}<textarea name="deliveryNote" maxlength="300"></textarea></label>`:''}<fieldset class="option-group"><legend>${t('paymentMethod')}</legend>${['cash','card','paypal'].map((value,i)=>`<label class="option-choice"><input type="radio" name="payment" value="${value}" ${i===0?'checked':''}><span>${t(`${value}Demo`)}</span></label>`).join('')}<small>${t('paymentDemo')}</small></fieldset><p class="checkout-disclaimer">${t('checkoutDisclaimer')}</p><p id="checkout-error" class="form-error" role="alert" hidden></p><button class="button primary" type="submit">${t('placeDemo')} · ${price(values.total)}</button><button class="checkout-back" type="button" data-action="cart">${t('backCart')}</button></form></div>`;
  showDialog('checkout-dialog');
}
function formError(form,id,key,fields=[]) {const el=$(`#${id}`);el.hidden=false;el.textContent=t(key);fields.forEach(name=>{form.elements[name]?.setAttribute('aria-invalid','true');form.elements[name]?.setAttribute('aria-describedby',id);});form.elements[fields[0]]?.focus();}
function completeOrder(form) {
  if(promo==='ARIA20'&&!rewardUnlocked()){promo='';promoDraft='';write('promo','');renderCart();openCheckout();return;}
  if(!cart.length||cartTotals().minimumRemaining){openCart();return;}
  const data=Object.fromEntries(new FormData(form));form.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));
  if(!cleanText(data.name,2,60))return formError(form,'checkout-error','nameError',['name']);
  if(fulfillment==='delivery') {const invalid=[];if(!cleanText(data.street,5,120)||!/[0-9]/.test(data.street))invalid.push('street');if(!/^\d{5}$/.test(data.postcode))invalid.push('postcode');if(!cleanText(data.city,2,80))invalid.push('city');if(invalid.length)return formError(form,'checkout-error','addressError',invalid);}
  const invalidContact=[];if(data.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))invalidContact.push('email');if(data.phone&&!/^\+?[\d ()-]{6,30}$/.test(data.phone))invalidContact.push('phone');if(invalidContact.length)return formError(form,'checkout-error','contactError',invalidContact);
  const record={number:`AF-${crypto.randomUUID().replaceAll('-','').slice(0,8).toUpperCase()}`,restaurantId:cartRestaurant,cart:structuredClone(cart),createdAt:new Date().toISOString(),status:0,cancelled:false,fulfillment,promo,timing:['asap','thirty','sixty'].includes(data.timing)?data.timing:'thirty',payment:['cash','card','paypal'].includes(data.payment)?data.payment:'cash'};
  // Only non-personal demo history is persisted. Address/contact fields never leave this page.
  history=restoreHistory([record,...history]);write('history',history);lastOrder={...record,name:data.name.trim(),note:String(data.note||'').slice(0,500),deliveryNote:String(data.deliveryNote||'').slice(0,300),address:fulfillment==='delivery'?`${data.street.trim()}, ${data.postcode} ${data.city.trim()}`:''};
  promo='';promoDraft='';promoError=false;write('promo','');commitCart([]);groupMembers=[];
  $('#confirmation-content').innerHTML=`${closeButton()}<div class="confirmation"><div class="confirmation-mark">${icon('check')}</div><h2 id="confirmation-title">${t('confirmationTitle')}</h2><p>${esc(t('confirmationText',{name:lastOrder.name}))}</p>${receiptMarkup(record,context())}${lastOrder.address?`<p>${esc(lastOrder.address)}</p>`:''}${lastOrder.note?`<p><strong>${t('checkoutNote')}</strong><br>${esc(lastOrder.note)}</p>`:''}${lastOrder.deliveryNote?`<p><strong>${t('deliveryNote')}</strong><br>${esc(lastOrder.deliveryNote)}</p>`:''}<button class="button primary" data-track="${record.number}">${t('trackOrder')}</button><button class="text-button" data-nav="restaurants">${t('backMenu')}</button></div>`;
  showDialog('confirmation-dialog');$('#checkout-content').replaceChildren();
}
function openAddress(value='') {
  const digits=value.match(/\b\d{5}\b/)?.[0]||area?.postcode||'';
  info(t('chooseArea'),`<p>${t('areaHint')}</p><form id="address-form" class="address-dialog-form" novalidate><div class="field-row"><label class="field">${t('postcode')}<input name="postcode" value="${esc(digits)}" inputmode="numeric" maxlength="5" required></label><label class="field">${t('city')}<input name="city" value="${esc(value.replace(/\d/g,'').trim()||area?.city||'')}" maxlength="80" required></label></div><p id="address-error" class="form-error" role="alert" hidden></p><button class="button primary full-width" type="submit">${t('saveArea')}</button></form><div class="area-suggestions">${demoAreas.map(a=>`<button data-area="${a.id}">${esc(a.postcode)} ${esc(a.city)}</button>`).join('')}</div>`);
}
function chooseArea(value) {area=normalizeArea(value);write('area',area);navigate('restaurants');}
function openReviews(id) {
  const r=restaurantById(id);if(!r)return;
  const own=reviews.find(review=>review.restaurantId===id);
  info(t('reviewTitle'),`<p><strong>${esc(r.name)}</strong> · ${r.rating} / 5 <small>(${t('sampleRating')})</small></p><p>${t('reviewDescription')}</p>${own?`<article class="review-card"><strong>${t('yourRating')}: ${own.rating} / 5</strong><p>${esc(own.text)}</p><small>${t('reviewLocal')}</small></article>`:''}<form id="review-form" data-restaurant="${id}" novalidate><fieldset class="rating-stars"><legend>${t('yourRating')}</legend>${[1,2,3,4,5].map(n=>`<label><input type="radio" name="rating" value="${n}" ${own?.rating===n?'checked':''}><span>${n} ${icon('star')}</span></label>`).join('')}</fieldset><label class="field">${t('reviewText')}<textarea name="text" maxlength="500">${esc(own?.text||'')}</textarea></label><p id="review-error" class="form-error" role="alert" hidden></p><button class="button primary full-width" type="submit">${t('review')}</button></form>`);
}
function openGroup() {info(t('groupOrder'),`<p>${t('groupDescription')}</p><h3>${t('groupMembers')}</h3><ul class="group-members">${groupMembers.map((name,i)=>`<li><span>${esc(name)}</span><button class="icon-button" data-remove-member="${i}" aria-label="${t('remove')}: ${esc(name)}">${icon('close')}</button></li>`).join('')}</ul><form id="group-form" novalidate><label class="field">${t('participant')}<input name="name" maxlength="30" autocomplete="off"></label><p id="group-error" class="form-error" role="alert" hidden></p><button class="button primary full-width" type="submit">${t('addParticipant')}</button></form><button class="button secondary full-width" data-action="reset-group">${t('groupReset')}</button><button class="text-button full-width" data-action="cart">${t('groupShare')}</button>`);}
function resetMenu() {query='';diet='all';sort='recommended';savedOnly=false;renderPage();}
function saveHistory() {write('history',history);renderPage();}

document.addEventListener('click',event=>{
  const target=event.target.closest('button,a');if(!target)return;
  if(target.classList.contains('skip-link')){event.preventDefault();$('#app').focus();$('#app').scrollIntoView({block:'start'});return;}
  if(target.dataset.lang){lang=target.dataset.lang;write('lang',lang,true);localize();}
  if(target.dataset.themeChoice){setTheme(target.dataset.themeChoice);$('#theme-menu').hidden=true;$('#theme-toggle').setAttribute('aria-expanded','false');$('#theme-toggle').focus();}
  if(target.id==='theme-toggle'){$('#theme-menu').hidden=!$('#theme-menu').hidden;target.setAttribute('aria-expanded',String(!$('#theme-menu').hidden));}
  if(target.dataset.nav)navigate(target.dataset.nav);
  if(target.dataset.collection)openCollection(target.dataset.collection);
  if(target.dataset.scroll){const rail=document.getElementById(target.dataset.scroll);rail?.scrollBy({left:rail.clientWidth*.9*Number(target.dataset.direction),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
  if(target.getAttribute('href')?.startsWith('#'))$$('dialog[open]').forEach(closeDialog);
  if(target.dataset.area){const selected=demoAreas.find(a=>a.id===target.dataset.area);if(selected)chooseArea(selected);}
  if(target.dataset.cuisine){activeCollection='';filters.clear();marketQuery='';$('#global-search input').value='';cuisine=target.dataset.cuisine;navigate('restaurants');}
  if(target.dataset.saveRestaurant){const id=target.dataset.saveRestaurant;favoriteRestaurants.has(id)?favoriteRestaurants.delete(id):favoriteRestaurants.add(id);write('restaurants-saved',[...favoriteRestaurants]);$$(`[data-save-restaurant="${id}"]`).forEach(b=>{b.setAttribute('aria-pressed',String(favoriteRestaurants.has(id)));b.setAttribute('aria-label',`${t(favoriteRestaurants.has(id)?'unsave':'save')}: ${restaurantById(id).name}`);});if(filters.has('favorites')&&route()==='restaurants')renderRestaurantResults();}
  if(target.dataset.menuCategory){const el=$(`#category-${target.dataset.menuCategory}`);if(el){el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});$$('[data-menu-category]').forEach(b=>b.setAttribute('aria-current',String(b===target)));}else{resetMenu();$(`#category-${target.dataset.menuCategory}`)?.scrollIntoView();}}
  if(target.dataset.product)openProduct(target.dataset.product);
  if(target.dataset.quickAdd){const p=productById(target.dataset.quickAdd);if(p.optionGroups.length)openProduct(p.id);else addProduct(p.id);}
  if(target.dataset.save){const id=target.dataset.save;saved.has(id)?saved.delete(id):saved.add(id);write('saved',[...saved]);renderMenu();$(`[data-save="${id}"]`)?.focus({preventScroll:true});toast(t(saved.has(id)?'savedToast':'unsavedToast'));}
  if(target.dataset.cartChange!==undefined){const line=cart[Number(target.dataset.cartChange)];if(line)try{commitCart(changeQuantity(cart,line.key,Number(target.dataset.delta)));}catch(error){handleOrderError(error);}}
  if(target.dataset.remove!==undefined){commitCart(cart.filter((_,i)=>i!==Number(target.dataset.remove)));}
  if(target.dataset.edit!==undefined){const line=cart[Number(target.dataset.edit)];if(line)openProduct(line.id,line.options,line.quantity,line.key,cartRestaurant);}
  if(target.dataset.fulfillment){fulfillment=target.dataset.fulfillment;write('fulfillment',fulfillment);header();renderCart();if(route()==='restaurants')renderRestaurantResults();if(route()==='home'){$('#app').innerHTML=homeMarkup();requestAnimationFrame(updateRails);}}
  if(target.dataset.track)navigate(`tracking/${target.dataset.track}`);
  if(target.dataset.receipt){const order=history.find(o=>o.number===target.dataset.receipt);if(order)info(t('receipt'),receiptMarkup(order,context()));}
  if(target.dataset.advance){const order=history.find(o=>o.number===target.dataset.advance);if(order&&!order.cancelled&&order.status<3){order.status++;if(order.status===3){rewardCount=Math.min(5,rewardCount+1);write('reward-stamps',rewardCount);}saveHistory();}}
  if(target.dataset.cancel){const order=history.find(o=>o.number===target.dataset.cancel);if(order&&!order.cancelled&&order.status<3){order.cancelled=true;saveHistory();toast(t('orderCancelled'));}}
  if(target.dataset.reorder){const order=history.find(o=>o.number===target.dataset.reorder);if(order)withBasket(order.restaurantId,()=>{fulfillment=order.fulfillment;write('fulfillment',fulfillment);promo='';promoDraft='';write('promo','');commitCart(restoreCart(order.cart));navigate(`restaurant/${order.restaurantId}`,openCart);},true);}
  if(target.dataset.review)openReviews(target.dataset.review);
  if(target.dataset.removeMember!==undefined){groupMembers.splice(Number(target.dataset.removeMember),1);openGroup();renderCart();}
  switch(target.dataset.action){
    case 'close':closeDialog(target.closest('dialog'));break;
    case 'address':openAddress();break;
    case 'cart':openCart();break;
    case 'checkout':openCheckout();break;
    case 'browse':navigate(`restaurant/${cartRestaurant}`);break;
    case 'filters':if($('#info-dialog').open)closeDialog($('#info-dialog'));else info(t('filter'),`<div class="mobile-filter-content">${filterMarkup()}</div>`);break;
    case 'clear-filters':closeDialog($('#info-dialog'));openCollection('all');break;
    case 'map':mapVisible=!mapVisible;renderMarketplace();break;
    case 'offer':promo='ARIA10';promoDraft=promo;promoError=false;write('promo',promo);renderCart();toast(t('promoApplied'));break;
    case 'saved-dishes':savedOnly=!savedOnly;target.setAttribute('aria-pressed',String(savedOnly));renderMenu();break;
    case 'reset-menu':resetMenu();break;
    case 'product-minus':if(productState){productState.quantity=Math.max(1,productState.quantity-1);updateProductTotal();}break;
    case 'product-plus':if(productState){productState.quantity=Math.min(MAX_QUANTITY,productState.quantity+1);updateProductTotal();}break;
    case 'add-product':if(productState){const s=productState;addProduct(s.product.id,s.options,s.quantity,s.owner,s.editingKey);}break;
    case 'confirm-switch':{const action=pendingAction;pendingAction=null;closeDialog($('#info-dialog'));action?.();break;}
    case 'combo':withBasket(currentRestaurant().id,()=>{try{let next=cart;for(const id of ['smash-burger','classic-fries','lemonade'])next=addItem(next,id);commitCart(next);toast(t('comboAdded'));}catch(error){handleOrderError(error);}});break;
    case 'restaurant-info':{const r=currentRestaurant();info(t('restaurantInfo'),`<h3>${esc(r.name)}</h3><p>${esc(r.description[lang])}</p><h3>${t('restaurantHours')}</h3><p>${esc(r.opening[lang])}</p><p>${t('minimum',{amount:price(r.minOrder)})} · ${t('deliveryFrom',{amount:price(r.deliveryFee)})}</p><p>${t('freeDelivery',{amount:price(r.freeFrom)})}</p><p class="demo-notice">${t('demoData')}</p><button class="button secondary" data-review="${r.id}">${t('review')}</button>`);break;}
    case 'group':openGroup();break;
    case 'reset-group':groupMembers=[];openGroup();renderCart();break;
    case 'account':info(profile.name||t('guest'),`<p>${t('profileHint')}</p><nav class="account-menu">${[['profile','user'],['orders','ticket'],['rewards','spark'],['help','info']].map(([path,symbol])=>`<a href="#${path}">${icon(symbol)}${t(path==='orders'?'history':path)}</a>`).join('')}<button data-action="favorites">${icon('heart')}${t('favoriteRestaurants')}</button></nav>`);break;
    case 'favorites':openCollection('favorites');break;
    case 'privacy':info(t('privacy'),`<p>${t('privacyText')}</p>`);break;
    case 'clear-profile':profile={name:''};write('profile',profile);renderPage();break;
    case 'clear-history':pendingAction=()=>{history=[];write('history',history);if(promo==='ARIA20'){promo='';promoDraft='';write('promo','');}renderPage();toast(t('historyCleared'));};info(t('deleteHistory'),`<p>${t('confirmClearHistory')}</p><button class="button primary full-width" data-action="confirm-switch">${t('deleteHistory')}</button><button class="button secondary full-width" data-action="close">${t('close')}</button>`);break;
  }
});
document.addEventListener('input',event=>{const el=event.target;if(el.id==='market-search'){marketQuery=el.value;$('#global-search input').value=marketQuery;activeCollection='';updateDiscoveryNav();renderRestaurantResults();}if(el.id==='menu-search'){query=el.value;renderMenu();}if(el.name==='promo')promoDraft=el.value;});
document.addEventListener('change',event=>{
  const el=event.target;
  if(el.dataset.filter){activeCollection='';updateDiscoveryNav();el.checked?filters.add(el.dataset.filter):filters.delete(el.dataset.filter);renderRestaurantResults();}
  if(el.id==='market-sort'){activeCollection='';updateDiscoveryNav();marketSort=el.value;renderRestaurantResults();}
  if(el.id==='menu-diet'){diet=el.value;renderMenu();}
  if(el.id==='menu-sort'){sort=el.value;renderMenu();}
  if(el.dataset.optionGroup&&productState){const group=productState.product.optionGroups.find(g=>g.id===el.dataset.optionGroup);if(group.type==='multiple'){const values=$$(`[data-option-group="${group.id}"]:checked`).map(input=>input.value);if(values.length>group.max){el.checked=false;productError(t('optionLimit',{count:group.max}));return;}productState.options[group.id]=values;}else productState.options[group.id]=el.value;updateProductTotal();}
});
document.addEventListener('submit',event=>{
  const form=event.target;event.preventDefault();const data=Object.fromEntries(new FormData(form));
  if(form.id==='global-search'){activeCollection='';filters.clear();cuisine='all';marketSort='best';marketQuery=String(data.q||'').trim();navigate('restaurants');}
  if(form.id==='home-address'){const value=String(data.area||'').trim();const match=demoAreas.find(a=>value&&(a.postcode===value||a.city.toLocaleLowerCase(lang)===value.toLocaleLowerCase(lang)));if(match)chooseArea(match);else openAddress(value);}
  if(form.id==='address-form'){const selected=normalizeArea(data);if(selected)chooseArea(selected);else formError(form,'address-error','areaError',['postcode','city']);}
  if(form.classList.contains('promo-form')){const value=String(data.promo).trim().toUpperCase();if(value==='ARIA10'||(value==='ARIA20'&&rewardUnlocked())){promo=value;promoDraft=value;promoError=false;write('promo',promo);}else promoError=true;renderCart();}
  if(form.id==='checkout-form')completeOrder(form);
  if(form.id==='profile-form'){if(!cleanText(data.name,2,60))return formError(form,'profile-error','nameError',['name']);profile={name:data.name.trim()};write('profile',profile);renderPage();toast(t('profileSaved'));}
  if(form.id==='review-form'){const rating=Number(data.rating);if(!Number.isInteger(rating)||rating<1||rating>5)return formError(form,'review-error','reviewError');if(!cleanText(data.text,0,500))return formError(form,'review-error','reviewTextError',['text']);reviews=[{restaurantId:form.dataset.restaurant,rating,text:data.text.trim()},...reviews.filter(r=>r.restaurantId!==form.dataset.restaurant)].slice(0,30);write('reviews',reviews);openReviews(form.dataset.restaurant);toast(t('reviewSaved'));}
  if(form.id==='group-form'){if(!cleanText(data.name,2,30))return formError(form,'group-error','groupNameError',['name']);if(groupMembers.length>=8||groupMembers.some(n=>n.toLowerCase()===data.name.trim().toLowerCase()))return formError(form,'group-error','groupLimit',['name']);groupMembers.push(data.name.trim());openGroup();renderCart();}
});
document.addEventListener('scroll',event=>{if(event.target.classList?.contains('collection-rail'))updateRails();},true);
window.addEventListener('resize',updateRails);
$$('dialog').forEach(dialog=>dialog.addEventListener('click',event=>{if(event.target===dialog){const bounds=dialog.getBoundingClientRect();if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom)dialog.close();}}));
document.addEventListener('click',event=>{if(!event.target.closest('.theme-picker')){$('#theme-menu').hidden=true;$('#theme-toggle').setAttribute('aria-expanded','false');}});
document.addEventListener('keydown',event=>{if(event.key==='Escape'){$('#theme-menu').hidden=true;$('#theme-toggle').setAttribute('aria-expanded','false');document.body.classList.remove('filters-open');}});
window.addEventListener('hashchange',()=>{$$('dialog[open]').forEach(closeDialog);query='';diet='all';savedOnly=false;sort='recommended';renderPage();window.scrollTo({top:0,behavior:'instant'});$('#app').focus({preventScroll:true});});
window.addEventListener('storage',event=>{if(!event.key?.startsWith('area-food-Wolt.'))return;if(['area-food-Wolt.cart','area-food-Wolt.restaurant','area-food-Wolt.promo','area-food-Wolt.fulfillment','area-food-Wolt.history','area-food-Wolt.reward-stamps'].includes(event.key)){cartRestaurant=restaurantById(read('restaurant','aria-kitchen'))?.id||'aria-kitchen';cart=restoreCart(read('cart',[])).filter(line=>restaurantById(cartRestaurant).productIds.includes(line.id));history=restoreHistory(read('history',[]));const stamps=read('reward-stamps',0);rewardCount=Math.min(5,Math.max(rewardCount,Number.isInteger(stamps)?stamps:0,history.filter(o=>o.status===3&&!o.cancelled).length));promo=['ARIA10','ARIA20'].includes(read('promo',''))?read('promo',''):'';if(promo==='ARIA20'&&!rewardUnlocked())promo='';promoDraft=promo;fulfillment=read('fulfillment','delivery')==='pickup'?'pickup':'delivery';$$('dialog[open]').forEach(closeDialog);renderPage();toast(t('cartUpdated'));}});
if(promo==='ARIA20'&&!rewardUnlocked()){promo='';promoDraft='';}
setTheme(theme);localize();write('reward-stamps',rewardCount);
