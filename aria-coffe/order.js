import { productById, milkOptions } from './menu.js';
export const MAX_QUANTITY = 20;
export function normalizeOptions(product, input = {}) {
  const options = {};
  if (product.sizes) options.size = product.sizes.some(size => size.id === input.size) ? input.size : product.sizes[0].id;
  if (product.milk) options.milk = milkOptions.some(milk => milk.id === input.milk) ? input.milk : 'whole';
  if (product.shot) options.shot = input.shot === true;
  return options;
}
export function unitPrice(product, options = {}) {
  const normalized = normalizeOptions(product, options);
  return product.price + (product.sizes?.find(size => size.id === normalized.size)?.price || 0) + (product.milk ? milkOptions.find(milk => milk.id === normalized.milk).price : 0) + (normalized.shot ? 100 : 0);
}
export function optionLabels(product, options) {
  const value = normalizeOptions(product, options);
  return [product.sizes?.find(size => size.id === value.size)?.name, product.milk ? milkOptions.find(milk => milk.id === value.milk).name : null, value.shot ? 'Extra espresso shot' : null].filter(Boolean);
}
export const lineKey = (id, options) => `${id}:${JSON.stringify(normalizeOptions(productById(id), options))}`;
export function addItem(cart, id, input = {}) {
  const product = productById(id);
  if (!product) throw new Error('This item is no longer available.');
  const options = normalizeOptions(product, input);
  const key = lineKey(id, options);
  const existing = cart.find(line => line.key === key);
  if (existing?.quantity >= MAX_QUANTITY) throw new Error('You can add up to 20 of each item.');
  return existing ? cart.map(line => line.key === key ? { ...line, quantity: line.quantity + 1 } : line) : [...cart, { key, id, options, quantity: 1 }];
}
export function changeQuantity(cart, key, delta) {
  return cart.map(line => line.key === key ? { ...line, quantity: Math.min(MAX_QUANTITY, line.quantity + delta) } : line).filter(line => line.quantity > 0);
}
export const totals = cart => cart.reduce((total, line) => ({ count: total.count + line.quantity, amount: total.amount + unitPrice(productById(line.id), line.options) * line.quantity }), { count: 0, amount: 0 });
export function restoreCart(input) {
  if (!Array.isArray(input)) return [];
  const result = [];
  for (const line of input.slice(0, 100)) {
    if (!line || !productById(line.id) || !Number.isInteger(line.quantity) || line.quantity < 1) continue;
    const options = normalizeOptions(productById(line.id), line.options || {});
    const key = lineKey(line.id, options);
    const existing = result.find(item => item.key === key);
    if (existing) existing.quantity = Math.min(MAX_QUANTITY, existing.quantity + line.quantity);
    else result.push({ key, id: line.id, options, quantity: Math.min(MAX_QUANTITY, line.quantity) });
  }
  return result;
}
