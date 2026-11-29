import test from 'node:test';
import assert from 'node:assert/strict';
import { products, categories } from '../menu.js';
import { addItem } from '../order.js';
import { restaurants, demoAreas, restaurantById, restaurantProducts, marketTotals, normalizeArea, restoreHistory } from '../market.js';

const order = (overrides = {}) => ({
  number: 'AF-ABC123', createdAt: '2026-11-29T12:00:00.000Z', restaurantId: 'aria-kitchen',
  cart: addItem([], 'smash-burger'), status: 0, cancelled: false, payment: 'cash',
  fulfillment: 'pickup', timing: 'asap', promo: '', ...overrides
});

test('eight distinct demo venues expose valid localized menus, images and service data', () => {
  assert.equal(restaurants.length, 8);
  assert.equal(new Set(restaurants.map(restaurant => restaurant.id)).size, 8);
  assert.equal(new Set(restaurants.map(restaurant => restaurant.name)).size, 8);
  assert.equal(restaurants.filter(restaurant => !restaurant.isOpen).length, 1);
  assert.ok(restaurants.some(restaurant => restaurant.deliveryFee === 0));
  for (const restaurant of restaurants) {
    assert.ok(products.some(product => product.image === restaurant.image));
    assert.equal(new Set(restaurant.productIds).size, restaurant.productIds.length);
    assert.ok(restaurantProducts(restaurant.id).every(Boolean));
    assert.ok(restaurantProducts(restaurant.id).some(product => product.category === 'sides'));
    assert.ok(restaurantProducts(restaurant.id).some(product => product.category === 'drinks'));
    assert.ok(restaurant.cuisines.every(id => categories.some(category => category.id === id)));
    for (const language of ['de', 'en']) {
      assert.ok(restaurant.description[language]);
      assert.ok(restaurant.opening[language]);
    }
    for (const key of ['deliveryFee', 'minOrder', 'freeFrom', 'minutes', 'ratingCount']) {
      assert.ok(Number.isSafeInteger(restaurant[key]) && restaurant[key] >= 0);
    }
    assert.ok(restaurant.rating >= 0 && restaurant.rating <= 5);
    assert.ok(restaurant.distance > 0);
    assert.match(restaurant.color, /^#[A-Fa-f0-9]{6}$/);
  }
});

test('Aria Food Kitchen preserves all 32 legacy menu items and unknown lookups are safe', () => {
  assert.equal(restaurantById('aria-kitchen').name, 'Aria Food Kitchen');
  assert.deepEqual(restaurantProducts('aria-kitchen').map(product => product.id), products.map(product => product.id));
  assert.equal(restaurantProducts('aria-kitchen').length, 32);
  assert.equal(restaurantById('unknown'), undefined);
  assert.deepEqual(restaurantProducts('unknown'), []);
  assert.throws(() => marketTotals([], { restaurantId: 'unknown' }), /UNKNOWN_RESTAURANT/);
});

test('each venue applies its own delivery fee and minimum after the discount', () => {
  const cart = addItem([], 'smash-burger');
  assert.deepEqual(marketTotals(cart), {
    count: 1, subtotal: 1190, discount: 0, delivery: 0, total: 1190,
    freeDeliveryRemaining: 1810, minimumRemaining: 0
  });
  assert.deepEqual(marketTotals(cart, { fulfillment: 'delivery', promo: ' aria10 ' }), {
    count: 1, subtotal: 1190, discount: 119, delivery: 290, total: 1361,
    freeDeliveryRemaining: 1929, minimumRemaining: 129
  });
  const district = marketTotals(cart, { restaurantId: 'smash-district', fulfillment: 'delivery' });
  assert.equal(district.delivery, 190);
  assert.equal(district.minimumRemaining, 0);
  const wrap = marketTotals(addItem([], 'chicken-wrap'), { restaurantId: 'wrap-yard', fulfillment: 'delivery' });
  assert.equal(wrap.delivery, 149);
  assert.equal(wrap.minimumRemaining, 10);
  assert.equal(marketTotals(cart, { fulfillment: 'pickup', promo: 'ARIA10' }).minimumRemaining, 0);
});

test('free delivery uses the discounted subtotal, exact threshold and empty order behavior', () => {
  const exact = addItem(addItem([], 'cola', {}, 9), 'classic-fries');
  assert.equal(marketTotals(exact).subtotal, 3000);
  assert.equal(marketTotals(exact, { fulfillment: 'delivery' }).delivery, 0);
  assert.equal(marketTotals(exact).freeDeliveryRemaining, 0);
  assert.equal(marketTotals(exact, { fulfillment: 'delivery', promo: 'ARIA10' }).delivery, 290);
  assert.equal(marketTotals(exact, { promo: 'ARIA10' }).freeDeliveryRemaining, 300);
  assert.equal(marketTotals([], { fulfillment: 'delivery' }).delivery, 0);
  const freeVenue = marketTotals(addItem([], 'chicken-tenders'), { restaurantId: 'crunch-club', fulfillment: 'delivery' });
  assert.equal(freeVenue.delivery, 0);
  assert.equal(freeVenue.freeDeliveryRemaining, 0);
  assert.equal(freeVenue.minimumRemaining, 410);
});

test('reward discount requires explicit unlock and cannot bypass delivery minimum', () => {
  const cart = addItem([], 'bbq-burger');
  assert.equal(marketTotals(cart, { promo: 'ARIA20' }).discount, 0);
  assert.equal(marketTotals(cart, { promo: 'ARIA20', rewardUnlocked: 'true' }).discount, 0);
  assert.equal(marketTotals(cart, { promo: 'ARIA20', rewardUnlocked: true }).discount, 258);
  const result = marketTotals(cart, { promo: ' aria20 ', rewardUnlocked: true, fulfillment: 'delivery' });
  assert.equal(result.total, 1322);
  assert.equal(result.minimumRemaining, 168);
  assert.equal(marketTotals(cart, { promo: 'ARIA100', rewardUnlocked: true }).discount, 0);
});

test('current menu customization and venue membership control totals, never stored prices', () => {
  const cart = addItem([], 'smash-burger', { bun: 'sesame', cheese: 'extra', extras: ['bacon', 'jalapenos'] }, 2);
  const snapshot = JSON.stringify(cart);
  const result = marketTotals([...cart, { id: 'fake', quantity: 2, price: -9000 }]);
  assert.equal(result.subtotal, 3000);
  assert.equal(result.count, 2);
  assert.equal(JSON.stringify(cart), snapshot);
  const mixed = addItem(addItem([], 'smash-burger'), 'vegan-bowl');
  const filtered = marketTotals(mixed, { restaurantId: 'green-table' });
  assert.equal(filtered.count, 1);
  assert.equal(filtered.subtotal, 1090);
});

test('area validation accepts four city demos and strips extraneous data', () => {
  assert.deepEqual(demoAreas.map(area => area.id), ['berlin', 'hamburg', 'muenchen', 'koeln']);
  for (const area of demoAreas) assert.deepEqual(normalizeArea(area), { postcode: area.postcode, city: area.city });
  assert.deepEqual(normalizeArea({ postcode: ' 10115 ', city: '  Berlin  Mitte  ', street: 'private', name: 'private' }), { postcode: '10115', city: 'Berlin Mitte' });
  for (const value of [null, [], 'Berlin', { postcode: 10115, city: 'Berlin' }, { postcode: '1011', city: 'Berlin' }, { postcode: '10115', city: 'B' }, { postcode: '10115', city: 'x'.repeat(81) }, { postcode: '10115', city: '<Berlin>' }, { postcode: '10115', city: 'Berlin\nMitte' }, { postcode: '10115', city: 'Berlin\u202e' }]) {
    assert.equal(normalizeArea(value), null);
  }
});

test('history restoration is immutable, canonical and removes PII and untrusted totals', () => {
  const original = order({ payment: 'card', fulfillment: 'delivery', promo: 'ARIA10', timing: 'thirty', status: 2,
    name: 'PRIVATE NAME', email: 'private@example.invalid', address: 'PRIVATE ADDRESS',
    totals: { total: -1000 }, cart: [{ id: 'smash-burger', quantity: 1, options: { cheese: 'extra', injected: 'PRIVATE' }, customer: 'PRIVATE', price: -1000 }]
  });
  const snapshot = JSON.stringify(original);
  const [restored] = restoreHistory([original]);
  assert.equal(JSON.stringify(original), snapshot);
  assert.notEqual(restored.cart, original.cart);
  assert.notEqual(restored.cart[0].options, original.cart[0].options);
  assert.equal(restored.totals.subtotal, 1290);
  assert.equal(restored.totals.total, 1451);
  assert.equal(restored.payment, 'card');
  assert.equal(restored.status, 2);
  assert.equal(restored.timing, 'thirty');
  assert.equal(restored.fulfillment, 'delivery');
  assert.equal(JSON.stringify(restored).includes('PRIVATE'), false);
  assert.equal(restored.name, undefined);
  assert.equal(restored.address, undefined);
});

test('history rejects invalid identities, dates, statuses, venues and empty restaurant carts', () => {
  const invalid = [null, [], {}, order({ number: 'AF-<script>' }), order({ createdAt: 'not a date' }), order({ createdAt: '2026-11-29' }), order({ createdAt: '2026-99-99T99:99:99Z' }), order({ status: -1 }), order({ status: 4 }), order({ status: 1.5 }), order({ restaurantId: 'unknown' }), order({ cart: [] }), order({ restaurantId: 'green-table' })];
  assert.deepEqual(restoreHistory(invalid), []);
  assert.deepEqual(restoreHistory('{}'), []);
  const [restored] = restoreHistory([order({ restaurantId: 'green-table', cart: addItem(addItem([], 'smash-burger'), 'vegan-bowl') })]);
  assert.deepEqual(restored.cart.map(line => line.id), ['vegan-bowl']);
});

test('history keeps bounded unique orders and safely normalizes optional fields', () => {
  const input = Array.from({ length: 30 }, (_, index) => order({ number: `AF-${String(index).padStart(6, '0')}` }));
  assert.equal(restoreHistory(input).length, 20);
  assert.equal(restoreHistory([input[0], input[0], input[1]]).length, 2);
  const [restored] = restoreHistory([order({ payment: '<card>', timing: 'yesterday', fulfillment: 'airdrop', promo: 'FAKE', cancelled: 'true' })]);
  assert.equal(restored.payment, 'cash');
  assert.equal(restored.timing, 'asap');
  assert.equal(restored.fulfillment, 'pickup');
  assert.equal(restored.promo, '');
  assert.equal(restored.cancelled, false);
  const [reward] = restoreHistory([order({ promo: 'ARIA20', cancelled: true, status: 3, payment: 'paypal', timing: 'sixty' })]);
  assert.equal(reward.totals.discount, 238);
  assert.equal(reward.cancelled, true);
  assert.equal(reward.payment, 'paypal');
  assert.equal(reward.timing, 'sixty');
});
