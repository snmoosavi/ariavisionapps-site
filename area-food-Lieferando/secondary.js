// Pure page and receipt rendering. Navigation and mutations belong to app.js.
const completeStatuses = new Set(['delivered', 'collected']);
const paymentKeys = { card: 'cardDemo', paypal: 'paypalDemo', cash: 'cashDemo' };
const timingKeys = new Set(['asap', 'thirty', 'sixty']);

function helpers(context) {
  const text = (key, values) => context.esc(context.t(key, values));
  const date = value => {
    const parsed = new Date(value);
    return Number.isFinite(parsed.getTime())
      ? context.esc(new Intl.DateTimeFormat(context.lang === 'en' ? 'en-GB' : 'de-DE', { dateStyle: 'medium', timeStyle: 'short' }).format(parsed))
      : '—';
  };
  const restaurant = order => context.restaurantById(order.restaurantId);
  const restaurantName = order => context.esc(restaurant(order)?.name || 'Aria Food');
  const status = order => {
    if (order.cancelled) return 'cancelled';
    const stages = order.fulfillment === 'pickup' ? ['received', 'preparing', 'readyPickup', 'collected'] : ['received', 'preparing', 'onTheWay', 'delivered'];
    return stages[Number.isInteger(order.status) && order.status >= 0 && order.status <= 3 ? order.status : 0];
  };
  return { ...context, text, date, restaurant, restaurantName, status };
}

function pageHeading(title, subtitle, ctx, action = '') {
  return `<header class="page-heading"><div><span class="eyebrow">ARIA FOOD · ${ctx.text('demo')}</span><h1>${ctx.text(title)}</h1>${subtitle ? `<p>${ctx.text(subtitle)}</p>` : ''}</div>${action}</header>`;
}

function emptyOrders(ctx) {
  return `<div class="empty-state">${ctx.icon('bag')}<h2>${ctx.text('history')}</h2><p>${ctx.text('historyEmpty')}</p><a class="button primary" href="#restaurants">${ctx.text('browseRestaurants')}</a></div>`;
}

function profilePage(ctx) {
  const name = typeof ctx.profile?.name === 'string' ? ctx.profile.name : '';
  const historySummary = ctx.history.length ? ctx.text('orderCount', { count: new Intl.NumberFormat(ctx.lang === 'en' ? 'en-GB' : 'de-DE').format(ctx.history.length) }) : ctx.text('historyEmpty');
  return `${pageHeading('profileTitle', 'profileHint', ctx)}<div class="account-grid"><section class="account-card"><span class="eyebrow">${ctx.text('localOnly')}</span><h2>${ctx.esc(name || ctx.t('guest'))}</h2><form id="profile-form" class="profile-form" novalidate><label class="field" for="profile-name">${ctx.text('profileName')}<input id="profile-name" name="name" type="text" value="${ctx.esc(name)}" minlength="2" maxlength="60" autocomplete="nickname" required></label><p id="profile-error" class="form-error" role="alert" hidden></p><div class="history-actions"><button class="button primary" type="submit">${ctx.text('saveProfile')}</button><button class="button secondary" type="button" data-action="clear-profile" ${name ? '' : 'disabled'}>${ctx.text('clearProfile')}</button></div></form></section><section class="account-card"><h2>${ctx.text('history')}</h2><p>${historySummary}</p><a class="button secondary" href="#orders">${ctx.text('viewDetails')}</a><hr><h2>${ctx.text('rewards')}</h2><p>${ctx.text('rewardsDescription')}</p><a class="button secondary" href="#rewards">${ctx.text('rewards')}</a></section><section class="account-card"><h2>${ctx.text('privacy')}</h2><p>${ctx.text('privacyText')}</p><a class="text-button" href="#help">${ctx.text('help')}</a></section></div>`;
}

function rewardsPage(ctx) {
  const earned = ctx.history.filter(order => completeStatuses.has(ctx.status(order))).length;
  const count = Number.isInteger(ctx.rewardCount) ? Math.max(0, Math.min(ctx.rewardCount, 5)) : Math.min(earned, 5);
  return `${pageHeading('rewards', 'rewardsDescription', ctx)}<div class="account-grid"><section class="account-card reward-card"><span class="eyebrow">ARIA FOOD</span><h2>${ctx.text('stampsCount', { count })}</h2><ol class="reward-stamps" aria-label="${ctx.text('stampsCount', { count })}">${Array.from({ length: 5 }, (_, index) => `<li class="reward-stamp${index < count ? ' completed' : ''}" aria-label="${index + 1} ${index < count ? '✓' : '○'}">${index < count ? ctx.icon('check') : `<span>${index + 1}</span>`}</li>`).join('')}</ol><p>${ctx.text(ctx.rewardUnlocked ? 'rewardReady' : 'rewardLocked')}</p>${ctx.rewardUnlocked ? `<div class="reward-code"><strong>ARIA20</strong><span>20 % · ${ctx.text('demo')}</span></div><a class="button primary" href="#restaurants">${ctx.text('browseRestaurants')}</a>` : `<a class="button secondary" href="#restaurants">${ctx.text('browseRestaurants')}</a>`}</section><section class="account-card"><span class="eyebrow">${ctx.text('offers')}</span><h2>${ctx.text('offerTitle')}</h2><p>${ctx.text('offerText')}</p><div class="reward-code"><strong>ARIA10</strong><span>10 % · ${ctx.text('demo')}</span></div><a class="button secondary" href="#restaurants">${ctx.text('offerCopied')}</a></section></div>`;
}

function helpPage(ctx) {
  return `${pageHeading('help', 'helpIntro', ctx)}<div class="account-grid"><section class="account-card"><details open><summary>${ctx.text('helpOrder')}</summary><p>${ctx.text('helpOrderAnswer')}</p></details><details><summary>${ctx.text('helpPayment')}</summary><p>${ctx.text('helpPaymentAnswer')}</p></details><details><summary>${ctx.text('trackDemo')}</summary><p>${ctx.text('trackingDescription')}</p></details><details><summary>${ctx.text('groupOrder')}</summary><p>${ctx.text('groupDescription')}</p></details><details><summary>${ctx.text('profile')}</summary><p>${ctx.text('profileHint')}</p></details></section><section class="account-card"><h2>${ctx.text('helpBusiness')}</h2><p>${ctx.text('businessText')}</p><a class="button primary" href="https://ariavisionapps.com/#contact">${ctx.text('partnerCta')}</a></section><section class="account-card"><h2>${ctx.text('privacy')}</h2><p>${ctx.text('privacyText')}</p></section></div>`;
}

function lineMarkup(lines, ctx, compact = false) {
  return lines.map(line => {
    const product = ctx.productById(line.id);
    if (!product) return '';
    const labels = ctx.optionLabels(product, line.options, ctx.lang);
    return `<div class="confirmation-line${compact ? ' compact' : ''}"><span>${ctx.esc(line.quantity)} × ${ctx.esc(product.name[ctx.lang])}${!compact && labels.length ? `<small>${labels.map(ctx.esc).join(' · ')}</small>` : ''}</span><strong>${ctx.esc(ctx.price(ctx.unitPrice(product, line.options) * line.quantity))}</strong></div>`;
  }).join('');
}

function orderActions(order, ctx, { tracking = true } = {}) {
  const number = ctx.esc(order.number);
  return `<div class="history-actions">${tracking ? `<button class="button primary" data-track="${number}">${ctx.icon('clock')}${ctx.text('trackOrder')}</button>` : ''}<button class="button secondary" data-receipt="${number}">${ctx.text('receipt')}</button><button class="button secondary" data-reorder="${number}">${ctx.text('reorderOrder')}</button>${completeStatuses.has(ctx.status(order)) ? `<button class="text-button" data-review="${ctx.esc(order.restaurantId)}">${ctx.text('review')}</button>` : ''}</div>`;
}

function valuesFor(order, ctx) {
  // A persisted order's voucher was validated when it was placed. Its receipt
  // must not lose an earned discount when the current rewards screen changes.
  return ctx.marketTotals(order.cart, { restaurantId: order.restaurantId, fulfillment: order.fulfillment, promo: order.promo, rewardUnlocked: true });
}

function historyPage(ctx) {
  const clear = ctx.history.length ? `<button class="text-button" data-action="clear-history">${ctx.text('deleteHistory')}</button>` : '';
  const content = ctx.history.length ? `<div class="history-list">${ctx.history.map(order => {
    const values = valuesFor(order, ctx);
    const currentStatus = ctx.status(order);
    return `<article class="history-card"><div class="history-card-heading"><div><span class="eyebrow">${ctx.esc(order.number)}</span><h2>${ctx.restaurantName(order)}</h2></div><span class="status-label ${ctx.esc(currentStatus)}">${ctx.text(currentStatus)}</span></div><div class="history-meta"><time datetime="${ctx.esc(order.createdAt)}">${ctx.date(order.createdAt)}</time><span>${ctx.text(order.fulfillment === 'delivery' ? 'delivery' : 'pickup')}</span><strong>${ctx.esc(ctx.price(values.total))}</strong><span>${ctx.text('demo')}</span></div><div class="history-items">${lineMarkup(order.cart, ctx, true)}</div>${orderActions(order, ctx)}</article>`;
  }).join('')}</div>` : emptyOrders(ctx);
  return pageHeading('history', 'localOnly', ctx, clear) + content;
}

function trackingPage(number, ctx) {
  const order = ctx.history.find(item => item.number === number);
  if (!order) return `${pageHeading('trackDemo', 'trackingDescription', ctx)}${emptyOrders(ctx)}`;
  const currentStatus = ctx.status(order);
  const steps = order.fulfillment === 'pickup' ? ['received', 'preparing', 'readyPickup', 'collected'] : ['received', 'preparing', 'onTheWay', 'delivered'];
  const current = steps.indexOf(currentStatus);
  const terminal = currentStatus === 'cancelled' || completeStatuses.has(currentStatus);
  const glyphs = order.fulfillment === 'pickup' ? ['check', 'clock', 'bag', 'check'] : ['check', 'clock', 'bike', 'check'];
  return `${pageHeading('trackDemo', 'trackingDescription', ctx, `<a class="text-button" href="#orders">${ctx.text('history')}</a>`)}<article class="history-card"><div class="history-card-heading"><div><span class="eyebrow">${ctx.esc(order.number)}</span><h2>${ctx.restaurantName(order)}</h2></div><span class="status-label ${ctx.esc(currentStatus)}">${ctx.text(currentStatus)}</span></div><div class="history-meta"><time datetime="${ctx.esc(order.createdAt)}">${ctx.date(order.createdAt)}</time><span>${ctx.text(order.fulfillment === 'delivery' ? 'delivery' : 'pickup')}</span><span>${ctx.text('demo')}</span></div>${currentStatus === 'cancelled' ? `<div class="tracking-cancelled"><p>${ctx.text('orderCancelled')}</p></div>` : `<ol class="tracking-steps" aria-label="${ctx.text('trackDemo')}">${steps.map((step, index) => `<li class="tracking-step${index < current ? ' completed' : ''}${index === current ? ' active' : ''}"${index === current ? ' aria-current="step"' : ''}><span class="tracking-step-icon">${ctx.icon(index < current ? 'check' : glyphs[index])}</span><span>${ctx.text(step)}</span></li>`).join('')}</ol>`}${!terminal ? `<div class="history-actions"><button class="button primary" data-advance="${ctx.esc(order.number)}">${ctx.text('advanceDemo')}</button><button class="button secondary" data-cancel="${ctx.esc(order.number)}">${ctx.text('cancelDemo')}</button></div>` : ''}${orderActions(order, ctx, { tracking: false })}</article>`;
}

export function secondaryPage(view, context) {
  const ctx = helpers(context);
  const render = { orders: historyPage, profile: profilePage, help: helpPage, rewards: rewardsPage }[view];
  const content = view.startsWith('tracking/') ? trackingPage(view.slice('tracking/'.length), ctx) : (render || historyPage)(ctx);
  return `<section class="page-shell shell">${content}</section>`;
}

export function receiptMarkup(order, context) {
  const ctx = helpers(context);
  const values = valuesFor(order, ctx);
  const status = ctx.status(order);
  const payment = paymentKeys[order.payment] || 'cardDemo';
  const timing = timingKeys.has(order.timing) ? order.timing : 'asap';
  return `<div class="receipt-content"><span class="eyebrow">${ctx.text('receipt')} · ${ctx.text('demo')}</span><h2>${ctx.esc(order.number)}</h2><p>${ctx.restaurantName(order)}</p><div class="history-meta"><time datetime="${ctx.esc(order.createdAt)}">${ctx.date(order.createdAt)}</time><span>${ctx.text(order.fulfillment === 'delivery' ? 'delivery' : 'pickup')}</span><span>${ctx.text(status)}</span></div><div class="confirmation-ticket">${lineMarkup(order.cart, ctx)}<div class="totals"><div class="total-row"><span>${ctx.text('subtotal')}</span><span>${ctx.esc(ctx.price(values.subtotal))}</span></div>${values.discount ? `<div class="total-row discount"><span>${ctx.esc(order.promo)} · ${ctx.text('discount')}</span><span>− ${ctx.esc(ctx.price(values.discount))}</span></div>` : ''}${order.fulfillment === 'delivery' ? `<div class="total-row"><span>${ctx.text('deliveryFee')}</span><span>${values.delivery ? ctx.esc(ctx.price(values.delivery)) : ctx.text('free')}</span></div>` : ''}<div class="total-row grand-total"><span>${ctx.text('total')}</span><strong>${ctx.esc(ctx.price(values.total))}</strong></div></div></div><dl class="receipt-meta"><div><dt>${ctx.text('paymentMethod')}</dt><dd>${ctx.text(payment)}</dd></div><div><dt>${ctx.text('timing')}</dt><dd>${ctx.text(timing)}</dd></div></dl><p class="checkout-disclaimer">${ctx.text('cartDemo')}</p></div>`;
}
