// Illustrative menu and USD prices. Replace here with the café's approved menu.
export const CAFE = { name: 'Aria Coffe', currency: 'USD', locale: 'en-US', demo: true };
export const categories = [
  { id: 'hot', name: 'Hot Coffee', note: 'Comfort in a cup. Made just for you.' },
  { id: 'iced', name: 'Iced Coffee', note: 'A refreshing take on your daily ritual.' },
  { id: 'other', name: 'Other Drinks', note: 'A little something beyond coffee.' },
  { id: 'bakery', name: 'Bakery', note: 'Flaky, golden, and very good with coffee.' }
];
export const milkOptions = [
  { id: 'whole', name: 'Whole milk', price: 0 },
  { id: 'oat', name: 'Oat milk', price: 60 },
  { id: 'almond', name: 'Almond milk', price: 60 }
];
export const products = [
  { id: 'flat-white', name: 'Flat White', category: 'hot', price: 420, note: 'Velvety microfoam. Rich double espresso.', description: 'A double espresso wrapped in silky steamed milk, finished with a delicate rosetta.', imageAlt: 'Ivory ceramic cup of flat white with crisp rosetta latte art, viewed from above.', sizes: [{ id: 'regular', name: 'Regular', detail: '6 oz', price: 0 }], milk: true, shot: true, allergens: 'Milk. Prepared in a kitchen that handles nuts and gluten.' },
  { id: 'espresso', name: 'Double Espresso', category: 'hot', price: 300, note: 'Bold, golden, and beautifully balanced.', description: 'A concentrated double shot with a golden crema and deep chocolate notes.', imageAlt: 'Small ceramic espresso cup with golden crema on a walnut counter.', sizes: [{ id: 'double', name: 'Double', detail: '2 oz', price: 0 }], shot: true, allergens: 'Prepared in a kitchen that handles milk, nuts, and gluten.' },
  { id: 'pistachio-latte', name: 'Pistachio Iced Latte', category: 'iced', price: 650, note: 'Nutty, creamy, a little extraordinary.', description: 'Double espresso, pistachio cream, and cold milk over ice.', imageAlt: 'Pistachio iced latte with espresso swirling through milk, clear ice, and condensation.', sizes: [{ id: 'regular', name: 'Regular', detail: '12 oz', price: 0 }, { id: 'large', name: 'Large', detail: '16 oz', price: 100 }], milk: true, shot: true, badge: 'Barista’s pick', allergens: 'Pistachios and milk in the pistachio cream. Changing milk does not make this drink dairy-free.' },
  { id: 'cold-brew', name: 'Cold Brew', category: 'iced', price: 450, note: 'Slow-steeped. Smooth. Naturally sweet.', description: 'Slow-steeped coffee served over clear ice, with mellow cocoa notes and a clean finish.', imageAlt: 'Backlit amber cold brew with clear ice in a glass on a walnut counter.', sizes: [{ id: 'regular', name: 'Regular', detail: '12 oz', price: 0 }, { id: 'large', name: 'Large', detail: '16 oz', price: 80 }], shot: false, allergens: 'Prepared in a kitchen that handles milk, nuts, and gluten.' },
  { id: 'matcha-latte', name: 'Iced Matcha Latte', category: 'other', price: 550, note: 'Earthy matcha meets creamy milk.', description: 'Smooth green matcha whisked and poured over cold milk and ice.', imageAlt: 'Jade-green iced matcha blending into cold milk in a clear glass.', sizes: [{ id: 'regular', name: 'Regular', detail: '12 oz', price: 0 }, { id: 'large', name: 'Large', detail: '16 oz', price: 100 }], milk: true, allergens: 'Milk by default. Almond milk contains nuts. Shared preparation equipment.' },
  { id: 'hot-chocolate', name: 'Hot Chocolate', category: 'other', price: 480, note: 'Deep cocoa. A silky, warming sip.', description: 'Rich cocoa and steamed milk, finished with delicate dark chocolate shavings.', imageAlt: 'Silky hot chocolate in an ivory ceramic cup with chocolate shavings.', sizes: [{ id: 'regular', name: 'Regular', detail: '8 oz', price: 0 }, { id: 'large', name: 'Large', detail: '12 oz', price: 80 }], milk: true, allergens: 'Milk, including in the chocolate. Changing milk does not make this drink dairy-free.' },
  { id: 'almond-croissant', name: 'Almond Croissant', category: 'bakery', price: 450, note: 'Golden layers. Soft almond filling.', description: 'Buttery, flaky pastry with almond frangipane and toasted sliced almonds.', imageAlt: 'Golden almond croissant broken open to show its filling, with toasted almonds on top.', allergens: 'Wheat, milk, eggs, and almonds.' },
  { id: 'chocolate-cookie', name: 'Chocolate Chunk Cookie', category: 'bakery', price: 350, note: 'Crisp edges. A soft, chocolatey center.', description: 'A generous cookie with dark chocolate chunks and a touch of flaky sea salt.', imageAlt: 'Golden chocolate chunk cookie with glossy chocolate pools and a broken edge.', allergens: 'Wheat, milk, eggs, and soy. May contain nuts.' }
];
export const money = cents => new Intl.NumberFormat(CAFE.locale, { style: 'currency', currency: CAFE.currency }).format(cents / 100);
export const productById = id => products.find(product => product.id === id);
