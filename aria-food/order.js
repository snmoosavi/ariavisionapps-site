import { productById } from './menu.js';

export const MAX_QUANTITY = 20;
const DELIVERY_FEE = 290;
const FREE_DELIVERY_THRESHOLD = 3000;

function orderError(code) {
  const error = new Error(code);
  error.code = code;
  return error;
}

function requireProduct(product) {
  if (!product) throw orderError('UNKNOWN_PRODUCT');
  return product;
}

// Persisted options are treated as untrusted. Unknown groups and choices never
// become order data, and every price comes from the current menu.
export function normalizeOptions(product, input = {}) {
  requireProduct(product);
  const source = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const options = {};
  for (const group of [...product.optionGroups].sort((a, b) => a.id.localeCompare(b.id))) {
    const allowed = group.choices.map(value => value.id);
    if (group.type === 'multiple') {
      const values = Array.isArray(source[group.id]) ? source[group.id] : [];
      const selected = [...new Set(values.filter(value => allowed.includes(value)))].sort();
      options[group.id] = selected.slice(0, group.max ?? allowed.length);
    } else {
      options[group.id] = allowed.includes(source[group.id]) ? source[group.id] : allowed[0];
    }
  }
  return options;
}

export function optionLabels(product, options = {}, lang = 'de') {
  const normalized = normalizeOptions(product, options);
  const language = lang === 'en' ? 'en' : 'de';
  return product.optionGroups.flatMap(group => group.choices
    .filter(value => Array.isArray(normalized[group.id]) ? normalized[group.id].includes(value.id) : normalized[group.id] === value.id)
    .map(value => value.name[language]));
}

export function unitPrice(product, options = {}) {
  const normalized = normalizeOptions(product, options);
  return product.price + product.optionGroups.reduce((sum, group) => sum + group.choices.reduce((extra, value) =>
    extra + ((Array.isArray(normalized[group.id]) ? normalized[group.id].includes(value.id) : normalized[group.id] === value.id) ? value.price : 0), 0), 0);
}

export function lineKey(id, options = {}) {
  return `${id}:${JSON.stringify(normalizeOptions(requireProduct(productById(id)), options))}`;
}

export function addItem(cart, id, options = {}, quantity = 1) {
  const product = requireProduct(productById(id));
  if (!Number.isSafeInteger(quantity) || quantity < 1) throw orderError('INVALID_QUANTITY');
  const normalized = normalizeOptions(product, options);
  const key = lineKey(id, normalized);
  const existing = cart.find(line => line.key === key);
  if (quantity > MAX_QUANTITY || (existing?.quantity ?? 0) + quantity > MAX_QUANTITY) throw orderError('QUANTITY_LIMIT');
  return existing
    ? cart.map(line => line.key === key ? { ...line, quantity: line.quantity + quantity } : line)
    : [...cart, { key, id, options: normalized, quantity }];
}

export function changeQuantity(cart, key, delta) {
  if (!Number.isSafeInteger(delta)) throw orderError('INVALID_QUANTITY');
  const existing = cart.find(line => line.key === key);
  if (existing && existing.quantity + delta > MAX_QUANTITY) throw orderError('QUANTITY_LIMIT');
  return cart.map(line => line.key === key ? { ...line, quantity: line.quantity + delta } : line).filter(line => line.quantity > 0);
}

export function totals(cart, { fulfillment = 'pickup', promo = '' } = {}) {
  const values = cart.reduce((sum, line) => ({
    count: sum.count + line.quantity,
    subtotal: sum.subtotal + unitPrice(requireProduct(productById(line.id)), line.options) * line.quantity
  }), { count: 0, subtotal: 0 });
  const discount = String(promo).trim().toUpperCase() === 'ARIA10' ? Math.round(values.subtotal * 0.1) : 0;
  const discounted = values.subtotal - discount;
  const delivery = fulfillment === 'delivery' && values.count > 0 && discounted < FREE_DELIVERY_THRESHOLD ? DELIVERY_FEE : 0;
  return { ...values, discount, delivery, total: discounted + delivery, freeDeliveryRemaining: Math.max(0, FREE_DELIVERY_THRESHOLD - discounted) };
}

export function restoreCart(raw) {
  if (!Array.isArray(raw)) return [];
  const result = [];
  for (const line of raw.slice(0, 200)) {
    if (!line || typeof line !== 'object' || !productById(line.id) || !Number.isSafeInteger(line.quantity) || line.quantity < 1) continue;
    const options = normalizeOptions(productById(line.id), line.options);
    const key = lineKey(line.id, options);
    const existing = result.find(item => item.key === key);
    if (existing) existing.quantity = Math.min(MAX_QUANTITY, existing.quantity + line.quantity);
    else result.push({ key, id: line.id, options, quantity: Math.min(MAX_QUANTITY, line.quantity) });
  }
  return result;
}
