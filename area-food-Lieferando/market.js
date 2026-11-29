import { products, productById } from './menu.js';
import { restoreCart, unitPrice } from './order.js';

const text = (de, en) => ({ de, en });
const menuIds = category => products.filter(product => product.category === category).map(product => product.id);
const opening = text('Täglich 11:00–23:00 Uhr · Demo', 'Daily 11:00–23:00 · Demo');

// Fictional venues and illustrative service data for this browser-only demo.
export const restaurants = [
  {
    id: 'aria-kitchen', name: 'Aria Food Kitchen',
    description: text('Deine ganze Streetfood-Welt. Burger, Pizza, Bowls und süße Lieblingsstücke.', 'Your whole street-food world. Burgers, pizza, bowls, and sweet favorites.'),
    image: 'smash-burger', cuisines: ['burgers', 'pizza', 'chicken', 'wraps', 'sides', 'vegan', 'desserts', 'drinks'],
    productIds: products.map(product => product.id), minutes: 25, distance: 1.2, deliveryFee: 290, minOrder: 1200, freeFrom: 3000,
    offer: true, rating: 4.8, ratingCount: 246, isNew: false, isOpen: true, color: '#E85024', opening
  },
  {
    id: 'smash-district', name: 'Smash District',
    description: text('Krosse Patties, geschmolzener Cheddar und Pommes zum Teilen.', 'Crisp-edged patties, melted cheddar, and fries made for sharing.'),
    image: 'bbq-burger', cuisines: ['burgers', 'sides', 'desserts', 'drinks'],
    productIds: [...menuIds('burgers'), 'classic-fries', 'loaded-fries', 'onion-rings', 'brownie', 'cola', 'lemonade', 'milkshake'],
    minutes: 20, distance: 0.8, deliveryFee: 190, minOrder: 1000, freeFrom: 2500,
    offer: true, rating: 4.9, ratingCount: 184, isNew: false, isOpen: true, color: '#CF4328', opening
  },
  {
    id: 'forno-otto', name: 'Forno Otto',
    description: text('Goldener Pizzarand, aromatische Tomaten und richtig viel Amore.', 'Golden pizza crust, rich tomatoes, and plenty of amore.'),
    image: 'pepperoni-pizza', cuisines: ['pizza', 'sides', 'desserts', 'drinks'],
    productIds: [...menuIds('pizza'), 'mozzarella-sticks', 'onion-rings', 'cheesecake', 'cola', 'lemonade', 'iced-tea'],
    minutes: 35, distance: 2.4, deliveryFee: 250, minOrder: 1500, freeFrom: 3500,
    offer: false, rating: 4.7, ratingCount: 312, isNew: false, isOpen: true, color: '#A94032', opening
  },
  {
    id: 'crunch-club', name: 'Crunch Club',
    description: text('Wings, Tenders und Chicken-Bites. Für alle, die den Crunch lieben.', 'Wings, tenders, and chicken bites. For everyone who loves the crunch.'),
    image: 'chicken-tenders', cuisines: ['chicken', 'burgers', 'sides', 'drinks'],
    productIds: [...menuIds('chicken'), 'chicken-burger', 'classic-fries', 'loaded-fries', 'onion-rings', 'cola', 'lemonade', 'iced-tea'],
    minutes: 20, distance: 1.5, deliveryFee: 0, minOrder: 1200, freeFrom: 0,
    offer: true, rating: 4.6, ratingCount: 98, isNew: true, isOpen: true, color: '#D5781C', opening
  },
  {
    id: 'wrap-yard', name: 'Wrap Yard',
    description: text('Frisch gerollt, großzügig gefüllt. Dein Lieblingsessen für unterwegs.', 'Freshly rolled and generously filled. Your favorites, all wrapped up.'),
    image: 'chicken-wrap', cuisines: ['wraps', 'vegan', 'sides', 'drinks'],
    productIds: [...menuIds('wraps'), 'vegan-wrap', 'vegan-bowl', 'classic-fries', 'onion-rings', 'cola', 'lemonade', 'iced-tea'],
    minutes: 15, distance: 0.6, deliveryFee: 149, minOrder: 900, freeFrom: 2400,
    offer: false, rating: 4.8, ratingCount: 167, isNew: false, isOpen: true, color: '#B96634', opening
  },
  {
    id: 'green-table', name: 'Green Table',
    description: text('Bunte Bowls, Falafel und pflanzliche Burger. Voller Farbe und Geschmack.', 'Colorful bowls, falafel, and plant-based burgers. Big on color and flavor.'),
    image: 'vegan-bowl', cuisines: ['vegan', 'wraps', 'sides', 'drinks'],
    productIds: [...menuIds('vegan'), 'falafel-wrap', 'classic-fries', 'cola', 'lemonade', 'iced-tea'],
    minutes: 25, distance: 1.8, deliveryFee: 190, minOrder: 1200, freeFrom: 2800,
    offer: true, rating: 4.9, ratingCount: 76, isNew: true, isOpen: true, color: '#5D7950', opening
  },
  {
    id: 'sweet-salty', name: 'Sweet & Salty',
    description: text('Warme Cookies, cremiger Cheesecake und knusprige Snacks für deinen Filmabend.', 'Warm cookies, creamy cheesecake, and crispy snacks for movie night.'),
    image: 'cheesecake', cuisines: ['desserts', 'sides', 'drinks'],
    productIds: [...menuIds('desserts'), ...menuIds('sides'), 'milkshake', 'cola', 'lemonade', 'iced-tea'],
    minutes: 30, distance: 2.1, deliveryFee: 290, minOrder: 1000, freeFrom: 3000,
    offer: false, rating: 4.7, ratingCount: 121, isNew: false, isOpen: false, color: '#A35C79',
    opening: text('Demo: aktuell geschlossen · Vorbestellung möglich', 'Demo: currently closed · Scheduled orders available')
  },
  {
    id: 'flame-street', name: 'Flame Street',
    description: text('Rauchige BBQ-Favoriten, würzige Wraps und ein bisschen extra Feuer.', 'Smoky BBQ favorites, spicy wraps, and a little extra fire.'),
    image: 'chicken-bites', cuisines: ['burgers', 'pizza', 'chicken', 'wraps', 'sides', 'drinks'],
    productIds: ['bbq-burger', 'bbq-pizza', 'chicken-bites', 'chicken-wings', 'beef-wrap', 'loaded-fries', 'classic-fries', 'onion-rings', 'cola', 'lemonade', 'iced-tea'],
    minutes: 30, distance: 2.8, deliveryFee: 349, minOrder: 1500, freeFrom: 3500,
    offer: true, rating: 4.6, ratingCount: 203, isNew: false, isOpen: true, color: '#B84430', opening
  }
];

export const demoAreas = [
  { id: 'berlin', postcode: '10115', city: 'Berlin', district: 'Mitte' },
  { id: 'hamburg', postcode: '20095', city: 'Hamburg', district: 'Altstadt' },
  { id: 'muenchen', postcode: '80331', city: 'München', district: 'Altstadt-Lehel' },
  { id: 'koeln', postcode: '50667', city: 'Köln', district: 'Altstadt-Nord' }
];

export const restaurantById = id => restaurants.find(restaurant => restaurant.id === id);
export const restaurantProducts = id => (restaurantById(id)?.productIds ?? []).map(productById);

export function marketTotals(cart, { restaurantId = 'aria-kitchen', fulfillment = 'pickup', promo = '', rewardUnlocked = false } = {}) {
  const restaurant = restaurantById(restaurantId);
  if (!restaurant) throw new Error('UNKNOWN_RESTAURANT');
  const allowed = new Set(restaurant.productIds);
  const lines = restoreCart(cart).filter(line => allowed.has(line.id));
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = lines.reduce((sum, line) => sum + unitPrice(productById(line.id), line.options) * line.quantity, 0);
  const code = typeof promo === 'string' ? promo.trim().toUpperCase() : '';
  const rate = code === 'ARIA10' ? 0.1 : code === 'ARIA20' && rewardUnlocked === true ? 0.2 : 0;
  const discount = Math.round(subtotal * rate);
  const discounted = subtotal - discount;
  const delivery = fulfillment === 'delivery' && count > 0 && discounted < restaurant.freeFrom ? restaurant.deliveryFee : 0;
  return {
    count, subtotal, discount, delivery, total: discounted + delivery,
    freeDeliveryRemaining: restaurant.deliveryFee === 0 ? 0 : Math.max(0, restaurant.freeFrom - discounted),
    minimumRemaining: fulfillment === 'delivery' ? Math.max(0, restaurant.minOrder - discounted) : 0
  };
}

export function normalizeArea(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  if (typeof value.postcode !== 'string' || typeof value.city !== 'string') return null;
  if (/[<>\p{Cc}\p{Cf}]/u.test(value.city) || /[\p{Cc}\p{Cf}]/u.test(value.postcode)) return null;
  const postcode = value.postcode.trim();
  const city = value.city.trim().replace(/\s+/gu, ' ');
  if (!/^\d{5}$/.test(postcode) || city.length < 2 || city.length > 80) return null;
  return { postcode, city };
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/;

// Persist only allowlisted, normalized demo order data. Personal checkout fields
// and prices from storage never enter a restored record.
export function restoreHistory(raw) {
  if (!Array.isArray(raw)) return [];
  const result = [];
  const seen = new Set();
  for (const entry of raw.slice(0, 200)) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
    if (typeof entry.number !== 'string' || !/^AF-[A-Z0-9]{6,10}$/.test(entry.number) || seen.has(entry.number)) continue;
    if (typeof entry.createdAt !== 'string' || !ISO_DATE.test(entry.createdAt) || !Number.isFinite(Date.parse(entry.createdAt))) continue;
    if (!Number.isInteger(entry.status) || entry.status < 0 || entry.status > 3) continue;
    const restaurant = restaurantById(entry.restaurantId);
    if (!restaurant) continue;
    const allowed = new Set(restaurant.productIds);
    const cart = restoreCart(entry.cart).filter(line => allowed.has(line.id));
    if (!cart.length) continue;
    const fulfillment = entry.fulfillment === 'delivery' ? 'delivery' : 'pickup';
    const promo = ['ARIA10', 'ARIA20'].includes(entry.promo) ? entry.promo : '';
    const restored = {
      number: entry.number, createdAt: new Date(entry.createdAt).toISOString(),
      restaurantId: restaurant.id, cart, status: entry.status, cancelled: entry.cancelled === true,
      payment: ['cash', 'card', 'paypal'].includes(entry.payment) ? entry.payment : 'cash',
      fulfillment, timing: ['asap', 'thirty', 'sixty'].includes(entry.timing) ? entry.timing : 'asap', promo,
      totals: marketTotals(cart, { restaurantId: restaurant.id, fulfillment, promo, rewardUnlocked: promo === 'ARIA20' })
    };
    result.push(restored);
    seen.add(entry.number);
    if (result.length === 20) break;
  }
  return result;
}
