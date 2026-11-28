import test from 'node:test';
import assert from 'node:assert/strict';
import { products, categories, productById, money } from '../menu.js';
import { normalizeOptions, optionLabels, unitPrice, lineKey, addItem, changeQuantity, totals, restoreCart, MAX_QUANTITY } from '../order.js';
import { strings, translate } from '../i18n.js';

test('menu contains 32 distinct bilingual products in eight balanced categories', () => {
  assert.equal(products.length, 32);
  assert.equal(categories.length, 8);
  assert.equal(new Set(products.map(product => product.id)).size, 32);
  assert.equal(new Set(products.map(product => product.image)).size, 32);
  categories.forEach(category => {
    assert.equal(products.filter(product => product.category === category.id).length, 4);
    for (const language of ['de', 'en']) {
      assert.ok(category.name[language]);
      assert.ok(category.note[language]);
    }
  });
  for (const product of products) {
    assert.ok(Number.isInteger(product.price) && product.price > 0);
    assert.equal(product.image, product.id);
    for (const field of ['name', 'description', 'ingredients', 'allergens']) {
      assert.ok(product[field].de.length > 2, `${product.id}: missing German ${field}`);
      assert.ok(product[field].en.length > 2, `${product.id}: missing English ${field}`);
    }
    assert.equal(new Set(product.optionGroups.map(group => group.id)).size, product.optionGroups.length);
    for (const group of product.optionGroups) {
      assert.ok(group.choices.length);
      assert.equal(new Set(group.choices.map(value => value.id)).size, group.choices.length);
      assert.ok(group.name.de && group.name.en);
      group.choices.forEach(value => {
        assert.ok(Number.isInteger(value.price) && value.price >= 0);
        assert.ok(value.name.de && value.name.en);
      });
      if (group.type === 'single') assert.equal(group.choices[0].price, 0);
      else assert.ok(Number.isInteger(group.max) && group.max > 0 && group.max <= group.choices.length);
    }
    assert.equal(unitPrice(product), product.price, `${product.id}: displayed starting price matches default selection`);
  }
});

test('burger options and pizza size add exact current menu prices', () => {
  assert.equal(unitPrice(productById('smash-burger')), 1190);
  assert.equal(unitPrice(productById('smash-burger'), { bun: 'sesame', cheese: 'extra', extras: ['bacon', 'jalapenos'] }), 1500);
  assert.equal(unitPrice(productById('margherita-pizza'), { size: 'large', toppings: ['mozzarella', 'mushrooms'] }), 1590);
  assert.equal(unitPrice(productById('milkshake'), { size: 'large' }), 640);
});

test('invalid or irrelevant options cannot change prices; multiselect is bounded and deduplicated', () => {
  const burger = productById('smash-burger');
  assert.deepEqual(normalizeOptions(burger, { cheese: 'fake', bun: 'fake', extras: ['bacon', 'bacon', 'fake', 'onions', 'jalapenos'], injected: -999 }), {
    bun: 'brioche', cheese: 'original', extras: ['bacon', 'jalapenos']
  });
  assert.deepEqual(normalizeOptions(burger, null), normalizeOptions(burger));
  assert.equal(unitPrice(productById('brownie'), { size: 'large', extras: ['bacon'] }), 450);
  assert.deepEqual(normalizeOptions(productById('brownie'), { size: 'large' }), {});
});

test('sorted selection keys merge identical customization independent of selection order', () => {
  const optionsA = { bun: 'sesame', extras: ['bacon', 'jalapenos'], cheese: 'extra' };
  const optionsB = { cheese: 'extra', extras: ['jalapenos', 'bacon'], bun: 'sesame' };
  assert.equal(lineKey('smash-burger', optionsA), lineKey('smash-burger', optionsB));
  let cart = addItem([], 'smash-burger', optionsA, 2);
  cart = addItem(cart, 'smash-burger', optionsB);
  cart = addItem(cart, 'smash-burger');
  assert.equal(cart.length, 2);
  assert.equal(cart[0].quantity, 3);
  assert.equal(totals(cart).subtotal, 5690);
});

test('quantity changes and removal are immutable and enforce the same limit as add', () => {
  const initial = addItem([], 'brownie');
  const increased = changeQuantity(initial, initial[0].key, 2);
  assert.equal(initial[0].quantity, 1);
  assert.equal(increased[0].quantity, 3);
  assert.equal(totals(increased).total, 1350);
  assert.deepEqual(changeQuantity(increased, increased[0].key, -3), []);
  const full = addItem([], 'brownie', {}, MAX_QUANTITY);
  assert.throws(() => addItem(full, 'brownie'), { code: 'QUANTITY_LIMIT' });
  assert.throws(() => changeQuantity(full, full[0].key, 1), { code: 'QUANTITY_LIMIT' });
  assert.throws(() => addItem([], 'brownie', {}, 0), { code: 'INVALID_QUANTITY' });
  assert.throws(() => changeQuantity(full, full[0].key, 0.5), { code: 'INVALID_QUANTITY' });
  assert.throws(() => addItem([], 'unknown'), { code: 'UNKNOWN_PRODUCT' });
});

test('promo discounts, rounding, pickup, and delivery totals use integer cents', () => {
  const cart = addItem([], 'smash-burger');
  assert.deepEqual(totals(cart), { count: 1, subtotal: 1190, discount: 0, delivery: 0, total: 1190, freeDeliveryRemaining: 1810 });
  assert.deepEqual(totals(cart, { fulfillment: 'delivery', promo: ' aria10 ' }), { count: 1, subtotal: 1190, discount: 119, delivery: 290, total: 1361, freeDeliveryRemaining: 1929 });
  assert.equal(totals(cart, { promo: 'INVALID' }).discount, 0);
  assert.equal(totals(addItem([], 'classic-fries', {}, 3), { promo: 'ARIA10' }).discount, 117);
  assert.equal(totals([], { fulfillment: 'delivery' }).delivery, 0);
});

test('free delivery applies at exactly EUR 30 after discounts, never before', () => {
  // Six EUR 4.50 brownies and a EUR 3.20 cookie = EUR 30.20.
  const above = addItem(addItem([], 'brownie', {}, 6), 'cookie');
  assert.equal(totals(above, { fulfillment: 'delivery' }).delivery, 0);
  assert.equal(totals(above, { fulfillment: 'delivery', promo: 'ARIA10' }).delivery, 290);
  // Nine EUR 2.90 colas and one EUR 3.90 fries = exactly EUR 30.00.
  const exact = addItem(addItem([], 'cola', {}, 9), 'classic-fries');
  assert.equal(totals(exact).subtotal, 3000);
  assert.equal(totals(exact, { fulfillment: 'delivery' }).delivery, 0);
  assert.equal(totals(exact).freeDeliveryRemaining, 0);
  const below = addItem([], 'margherita-pizza', {}, 3);
  assert.equal(totals(below, { fulfillment: 'delivery' }).delivery, 290);
  assert.equal(totals(below).freeDeliveryRemaining, 30);
});

test('untrusted storage cannot introduce prices, missing products, invalid quantities, or excess choices', () => {
  const restored = restoreCart([null, { id: 'missing', quantity: 2 }, { id: 'cola', quantity: -1 }, { id: 'cola', quantity: 1.5 }, { id: 'cola', quantity: Infinity }, { id: 'smash-burger', quantity: 999, key: 'fake', price: 1, options: { cheese: 'made-up', extras: ['bacon', 'bacon'] } }]);
  assert.equal(restored.length, 1);
  assert.equal(restored[0].quantity, MAX_QUANTITY);
  assert.equal(restored[0].price, undefined);
  assert.equal(totals(restored).subtotal, 26800);
  assert.equal(restored[0].key, lineKey('smash-burger', restored[0].options));
  assert.deepEqual(restoreCart({}), []);
});

test('restoration preserves a valid cart round trip and merges duplicate stored lines', () => {
  const original = addItem(addItem([], 'margherita-pizza', { size: 'large', toppings: ['mushrooms'] }, 2), 'brownie');
  assert.deepEqual(restoreCart(JSON.parse(JSON.stringify(original))), original);
  assert.equal(restoreCart([original[0], original[0]])[0].quantity, 4);
});

test('option labels and currency follow German default and English selection', () => {
  const product = productById('smash-burger');
  assert.ok(optionLabels(product, { extras: ['bacon'] }).includes('Knuspriger Bacon'));
  assert.ok(optionLabels(product, { extras: ['bacon'] }, 'en').includes('Crispy bacon'));
  assert.match(money(1190), /11,90/);
  assert.match(money(1190, 'en'), /11\.90/);
});

test('every frontend string is bilingual and keeps identical interpolation tokens', () => {
  const tokens = value => [...value.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort();
  for (const [key, pair] of Object.entries(strings)) {
    assert.equal(pair.length, 2, `${key}: expected a DE/EN pair`);
    assert.ok(pair.every(value => typeof value === 'string' && value.trim().length > 0), `${key}: missing translation`);
    assert.deepEqual(tokens(pair[0]), tokens(pair[1]), `${key}: translated placeholders differ`);
  }
  assert.equal(translate('added', 'de', { name: 'Double Smash' }), 'Double Smash ist in deiner Bestellung.');
  assert.equal(translate('added', 'en', { name: 'Double Smash' }), 'Double Smash added to your order.');
  assert.equal(translate('menu'), 'Speisekarte');
});
