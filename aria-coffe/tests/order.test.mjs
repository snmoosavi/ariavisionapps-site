import test from 'node:test';
import assert from 'node:assert/strict';
import { productById, products } from '../menu.js';
import { addItem, totals, changeQuantity, restoreCart, unitPrice, normalizeOptions, optionLabels } from '../order.js';
test('extra shot, size, and oat milk are charged exactly', () => {
  const latte = productById('pistachio-latte');
  assert.equal(unitPrice(latte, { size: 'large', milk: 'oat', shot: true }), 910);
  assert.equal(unitPrice(latte, { shot: true }), 750);
  assert.ok(optionLabels(latte, { shot: true }).includes('Extra espresso shot'));
});
test('identical selections merge; different selections stay separate', () => {
  let cart = addItem([], 'pistachio-latte', { shot: true });
  cart = addItem(cart, 'pistachio-latte', { shot: true });
  cart = addItem(cart, 'pistachio-latte');
  assert.equal(cart.length, 2);
  assert.equal(cart[0].quantity, 2);
  assert.deepEqual(totals(cart), { count: 3, amount: 2150 });
});
test('pastry add, quantity increase, decrease, and removal update total', () => {
  let cart = addItem([], 'almond-croissant');
  cart = changeQuantity(cart, cart[0].key, 1);
  assert.deepEqual(totals(cart), { count: 2, amount: 900 });
  cart = changeQuantity(cart, cart[0].key, -1);
  cart = changeQuantity(cart, cart[0].key, -1);
  assert.deepEqual(cart, []);
});
test('irrelevant options cannot add charges to pastries or cold brew', () => {
  const options = { milk: 'oat', shot: true, size: 'unrecognized' };
  assert.equal(unitPrice(productById('almond-croissant'), options), 450);
  assert.equal(unitPrice(productById('cold-brew'), options), 450);
  assert.deepEqual(normalizeOptions(productById('almond-croissant'), options), {});
});
test('stored data cannot override prices, insert missing products, or exceed quantity limits', () => {
  const cart = restoreCart([null, { id: 'unknown', quantity: 1 }, { id: 'cold-brew', quantity: -1 }, { id: 'cold-brew', quantity: 1.5 }, { id: 'flat-white', quantity: 999, price: 1, options: { milk: 'invalid', shot: 'true' } }]);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 20);
  assert.equal(totals(cart).amount, 8400);
  assert.throws(() => addItem(cart, 'flat-white'), /20/);
});
test('restoration merges duplicates and preserves a real cart round trip', () => {
  const original = addItem(addItem([], 'espresso', { shot: true }), 'chocolate-cookie');
  assert.deepEqual(restoreCart(JSON.parse(JSON.stringify(original))), original);
  assert.equal(restoreCart([original[0], original[0]])[0].quantity, 2);
  assert.deepEqual(restoreCart({}), []);
});
test('all menu items have distinct image keys and valid integer prices', () => {
  assert.equal(new Set(products.map(product => product.id)).size, products.length);
  products.forEach(product => { assert.ok(Number.isInteger(product.price) && product.price > 0); assert.ok(product.imageAlt.length > 20); });
});
