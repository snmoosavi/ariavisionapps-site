// Illustrative EUR menu for the Aria Food demo. Nutrition values are estimates.
const t = (de, en) => ({ de, en });
const choice = (id, de, en, price = 0) => ({ id, name: t(de, en), price });
const single = (id, de, en, choices) => ({ id, name: t(de, en), type: 'single', required: true, choices });
const multiple = (id, de, en, choices, max = 2) => ({ id, name: t(de, en), type: 'multiple', max, choices });

export const categories = [
  { id: 'burgers', name: t('Burger', 'Burgers'), note: t('Saftig. Knusprig. Auf den Punkt.', 'Juicy. Crispy. Built to crave.'), icon: 'burger' },
  { id: 'pizza', name: t('Pizza', 'Pizza'), note: t('Goldener Rand. Große Gefühle.', 'Golden crust. Big feelings.'), icon: 'pizza' },
  { id: 'chicken', name: t('Chicken', 'Chicken'), note: t('Ein Biss. Extra viel Crunch.', 'One bite. All the crunch.'), icon: 'chicken' },
  { id: 'wraps', name: t('Wraps', 'Wraps'), note: t('Voll gepackt mit guten Zutaten.', 'Good things, all wrapped up.'), icon: 'wrap' },
  { id: 'sides', name: t('Sides & Snacks', 'Sides & Snacks'), note: t('Kleine Extras. Große Liebe.', 'Small extras. Big love.'), icon: 'fries' },
  { id: 'vegan', name: t('Pflanzlich', 'Plant-based'), note: t('Pflanzlich. Bunt. Voller Geschmack.', 'Plants with plenty of personality.'), icon: 'leaf' },
  { id: 'desserts', name: t('Desserts', 'Desserts'), note: t('Für den süßen Abschluss.', 'Always save a little room.'), icon: 'dessert' },
  { id: 'drinks', name: t('Drinks', 'Drinks'), note: t('Eiskalt zum Lieblingsessen.', 'Something cool for every craving.'), icon: 'drink' }
];

const burgerOptions = [
  single('bun', 'Dein Bun', 'Your bun', [choice('brioche', 'Brioche-Bun', 'Brioche bun'), choice('sesame', 'Sesam-Bun', 'Sesame bun')]),
  single('cheese', 'Käse', 'Cheese', [choice('original', 'Wie im Rezept', 'As on the menu'), choice('extra', 'Extra Cheddar', 'Extra cheddar', 100), choice('none', 'Ohne Käse', 'No cheese')]),
  multiple('extras', 'Noch ein bisschen mehr', 'Make it extra', [choice('jalapenos', 'Jalapeños', 'Jalapeños', 60), choice('onions', 'Röstzwiebeln', 'Crispy onions', 50), choice('bacon', 'Knuspriger Bacon', 'Crispy bacon', 150)])
];
const vegetarianBurgerOptions = [burgerOptions[0], burgerOptions[1], multiple('extras', 'Deine Extras', 'Your extras', [choice('jalapenos', 'Jalapeños', 'Jalapeños', 60), choice('onions', 'Röstzwiebeln', 'Crispy onions', 50), choice('avocado', 'Avocado', 'Avocado', 150)])];
const pizzaOptions = [
  single('size', 'Größe', 'Size', [choice('regular', 'Ø 28 cm', 'Ø 28 cm'), choice('large', 'Ø 36 cm', 'Ø 36 cm', 350)]),
  multiple('toppings', 'Deine Extras', 'Your extras', [choice('mozzarella', 'Extra Mozzarella', 'Extra mozzarella', 150), choice('mushrooms', 'Champignons', 'Mushrooms', 100), choice('jalapenos', 'Jalapeños', 'Jalapeños', 60)], 3)
];
const sauceOptions = [single('sauce', 'Dein Dip', 'Your dip', [choice('bbq', 'Smoky BBQ', 'Smoky BBQ'), choice('garlic', 'Knoblauch-Dip', 'Garlic dip'), choice('chili', 'Sweet Chili', 'Sweet chili')])];
const wrapOptions = [single('sauce', 'Deine Sauce', 'Your sauce', [choice('original', 'Wie im Rezept', 'As on the menu'), choice('garlic', 'Knoblauch-Sauce', 'Garlic sauce'), choice('chili', 'Sweet Chili', 'Sweet chili')]), multiple('extras', 'Deine Extras', 'Your extras', [choice('avocado', 'Avocado', 'Avocado', 150), choice('jalapenos', 'Jalapeños', 'Jalapeños', 60)])];
const friesOptions = [single('size', 'Portion', 'Portion', [choice('regular', 'Normal', 'Regular'), choice('large', 'Groß', 'Large', 150)]), single('sauce', 'Dein Dip', 'Your dip', [choice('ketchup', 'Ketchup', 'Ketchup'), choice('mayo', 'Mayonnaise', 'Mayonnaise'), choice('chili', 'Sweet Chili', 'Sweet chili')])];
const veganOptions = [multiple('extras', 'Pflanzliche Extras', 'Plant-based extras', [choice('avocado', 'Avocado', 'Avocado', 150), choice('jalapenos', 'Jalapeños', 'Jalapeños', 60), choice('hummus', 'Extra Hummus', 'Extra hummus', 100)])];
const drinkOptions = [single('size', 'Größe', 'Size', [choice('regular', '0,3 l', '300 ml'), choice('large', '0,5 l', '500 ml', 100)]), single('ice', 'Eiswürfel', 'Ice', [choice('regular', 'Mit Eis', 'With ice'), choice('none', 'Ohne Eis', 'No ice')])];

export const products = [
  {
    id: 'smash-burger', category: 'burgers', name: t('Double Smash', 'Double Smash'),
    description: t('Zwei kross gebratene Beef-Patties, geschmolzener Cheddar und unsere Burgersauce.', 'Two crisp-edged beef patties, melted cheddar, and our signature burger sauce.'),
    ingredients: t('Rindfleisch, Brioche-Bun, Cheddar, Gewürzgurke, Zwiebel, Burgersauce.', 'Beef, brioche bun, cheddar, pickle, onion, burger sauce.'),
    allergens: t('Weizen (Gluten), Milch, Ei, Senf. Sesam bei Sesam-Bun.', 'Wheat (gluten), milk, egg, mustard. Sesame with sesame bun.'),
    price: 1190, image: 'smash-burger', tags: ['popular'], kcal: 780, spice: 0, badge: t('Signature', 'Signature'), optionGroups: burgerOptions
  },
  {
    id: 'bbq-burger', category: 'burgers', name: t('Smoky BBQ', 'Smoky BBQ'),
    description: t('Saftiges Beef, knuspriger Bacon und rauchige BBQ-Sauce. Ein echter Klassiker.', 'Juicy beef, crisp bacon, and smoky BBQ sauce. A proper crowd favorite.'),
    ingredients: t('Rindfleisch, Brioche-Bun, Bacon, Cheddar, panierter Zwiebelring, BBQ-Sauce.', 'Beef, brioche bun, bacon, cheddar, battered onion ring, BBQ sauce.'),
    allergens: t('Weizen (Gluten), Milch, Ei, Senf. Sesam bei Sesam-Bun.', 'Wheat (gluten), milk, egg, mustard. Sesame with sesame bun.'),
    price: 1290, image: 'bbq-burger', tags: ['popular'], kcal: 820, spice: 0, optionGroups: burgerOptions
  },
  {
    id: 'chicken-burger', category: 'burgers', name: t('Crispy Chicken Burger', 'Crispy Chicken Burger'),
    description: t('Goldbraunes Chicken, knackiger Salat und eine cremige Pfeffer-Mayo.', 'Golden chicken, crunchy lettuce, and a creamy pepper mayo.'),
    ingredients: t('Hähnchen, Brioche-Bun, Blattsalat, Gewürzgurke, Pfeffer-Mayonnaise.', 'Chicken, brioche bun, lettuce, pickle, pepper mayonnaise.'),
    allergens: t('Weizen (Gluten), Milch, Ei, Senf. Sesam bei Sesam-Bun.', 'Wheat (gluten), milk, egg, mustard. Sesame with sesame bun.'),
    price: 1090, image: 'chicken-burger', tags: [], kcal: 710, spice: 0, optionGroups: burgerOptions
  },
  {
    id: 'veggie-burger', category: 'burgers', name: t('Garden Crunch Burger', 'Garden Crunch Burger'),
    description: t('Würziges Bohnen-Gemüse-Patty, Avocado und frische Kräuter-Joghurt-Sauce.', 'A savory bean and vegetable patty, avocado, and fresh herb yogurt sauce.'),
    ingredients: t('Bohnen-Gemüse-Patty, Brioche-Bun, Avocado, Salat, Tomate, eingelegte rote Zwiebel, Kräuter-Joghurt-Sauce.', 'Bean and vegetable patty, brioche bun, avocado, lettuce, tomato, pickled red onion, herb yogurt sauce.'),
    allergens: t('Weizen (Gluten), Milch, Ei. Sesam bei Sesam-Bun.', 'Wheat (gluten), milk, egg. Sesame with sesame bun.'),
    price: 1090, image: 'veggie-burger', tags: ['vegetarian'], kcal: 690, spice: 0, optionGroups: vegetarianBurgerOptions
  },
  {
    id: 'margherita-pizza', category: 'pizza', name: t('Margherita', 'Margherita'),
    description: t('Fruchtige Tomate, cremiger Mozzarella und duftendes Basilikum.', 'Rich tomato, creamy mozzarella, and fragrant basil.'),
    ingredients: t('Weizenteig, Tomatensauce, Mozzarella, Basilikum, Olivenöl.', 'Wheat dough, tomato sauce, mozzarella, basil, olive oil.'),
    allergens: t('Weizen (Gluten), Milch.', 'Wheat (gluten), milk.'), price: 990, image: 'margherita-pizza', tags: ['vegetarian'], kcal: 870, spice: 0, optionGroups: pizzaOptions
  },
  {
    id: 'pepperoni-pizza', category: 'pizza', name: t('Hot Salami', 'Hot Pepperoni'),
    description: t('Würzige Salami, Mozzarella und ein Hauch Chili auf knusprigem Boden.', 'Spicy pepperoni, mozzarella, and a touch of chili on a crisp crust.'),
    ingredients: t('Weizenteig, Tomatensauce, Mozzarella, Salami, Chiliflocken.', 'Wheat dough, tomato sauce, mozzarella, pepperoni, chili flakes.'),
    allergens: t('Weizen (Gluten), Milch.', 'Wheat (gluten), milk.'), price: 1190, image: 'pepperoni-pizza', tags: ['spicy', 'popular'], kcal: 1060, spice: 1, badge: t('Unser Tipp', 'Our pick'), optionGroups: pizzaOptions
  },
  {
    id: 'bbq-pizza', category: 'pizza', name: t('BBQ Chicken Pizza', 'BBQ Chicken Pizza'),
    description: t('Zartes Hähnchen, rote Zwiebel und rauchige BBQ-Sauce unter goldenem Käse.', 'Tender chicken, red onion, and smoky BBQ sauce beneath golden cheese.'),
    ingredients: t('Weizenteig, BBQ-Sauce, Hähnchen, Mozzarella, rote Zwiebel, Koriander.', 'Wheat dough, BBQ sauce, chicken, mozzarella, red onion, coriander.'),
    allergens: t('Weizen (Gluten), Milch, Senf.', 'Wheat (gluten), milk, mustard.'), price: 1290, image: 'bbq-pizza', tags: [], kcal: 1040, spice: 0, optionGroups: pizzaOptions
  },
  {
    id: 'veggie-pizza', category: 'pizza', name: t('Garden Pizza', 'Garden Pizza'),
    description: t('Bunte Paprika, Champignons und Oliven. Frisch, herzhaft und voller Farbe.', 'Colorful peppers, mushrooms, and olives. Fresh, savory, and full of color.'),
    ingredients: t('Weizenteig, Tomatensauce, Mozzarella, Paprika, Zucchini, Champignons, Kirschtomaten, Oliven.', 'Wheat dough, tomato sauce, mozzarella, peppers, courgette, mushrooms, cherry tomatoes, olives.'),
    allergens: t('Weizen (Gluten), Milch.', 'Wheat (gluten), milk.'), price: 1140, image: 'veggie-pizza', tags: ['vegetarian'], kcal: 920, spice: 0, optionGroups: pizzaOptions
  },
  {
    id: 'chicken-wings', category: 'chicken', name: t('Buffalo Wings · 6 Stück', 'Buffalo Wings · 6 pieces'),
    description: t('Sechs saftige Wings mit würziger Buffalo-Glasur und einem Dip deiner Wahl.', 'Six juicy wings with a spicy Buffalo glaze and your choice of dip.'),
    ingredients: t('Hähnchenflügel, Chilisauce, Butter, Gewürze, Schnittlauch, Dip.', 'Chicken wings, chili sauce, butter, spices, chives, dip.'),
    allergens: t('Milch. Je nach Dip zusätzlich Ei und Senf.', 'Milk. Egg and mustard depending on dip.'), price: 890, image: 'chicken-wings', tags: ['popular', 'spicy'], kcal: 620, spice: 1, optionGroups: sauceOptions
  },
  {
    id: 'chicken-tenders', category: 'chicken', name: t('Crispy Tenders · 4 Stück', 'Crispy Tenders · 4 pieces'),
    description: t('Vier zarte Hähnchenstreifen in einer extra knusprigen Gewürzpanade.', 'Four tender chicken strips in an extra crunchy seasoned coating.'),
    ingredients: t('Hähnchenbrust, Weizenpanade, Buttermilch, Gewürze, Dip.', 'Chicken breast, wheat coating, buttermilk, spices, dip.'),
    allergens: t('Weizen (Gluten), Milch, Ei, Senf.', 'Wheat (gluten), milk, egg, mustard.'), price: 790, image: 'chicken-tenders', tags: [], kcal: 540, spice: 0, optionGroups: sauceOptions
  },
  {
    id: 'chicken-nuggets', category: 'chicken', name: t('Golden Nuggets · 8 Stück', 'Golden Nuggets · 8 pieces'),
    description: t('Acht goldene Nuggets mit feinem Crunch. Perfekt zum Dippen und Teilen.', 'Eight golden nuggets with a delicate crunch. Made for dipping and sharing.'),
    ingredients: t('Hähnchenfleisch, Weizenpanade, Gewürze, Dip.', 'Chicken, wheat coating, spices, dip.'),
    allergens: t('Weizen (Gluten), Ei. Je nach Dip Milch und Senf.', 'Wheat (gluten), egg. Milk and mustard depending on dip.'), price: 690, image: 'chicken-nuggets', tags: [], kcal: 480, spice: 0, optionGroups: sauceOptions
  },
  {
    id: 'chicken-bites', category: 'chicken', name: t('Korean BBQ Bites', 'Korean BBQ Bites'),
    description: t('Knusprige Chicken-Bites, scharf-süße BBQ-Glasur und gerösteter Sesam.', 'Crunchy chicken bites, a sweet-hot Korean-style BBQ glaze, and toasted sesame.'),
    ingredients: t('Hähnchen, Weizenpanade, Sojasauce, Chili, Zucker, Sesam, Frühlingszwiebel, Dip.', 'Chicken, wheat coating, soy sauce, chili, sugar, sesame, spring onion, dip.'),
    allergens: t('Weizen (Gluten), Ei, Soja, Sesam. Je nach Dip Milch und Senf.', 'Wheat (gluten), egg, soy, sesame. Milk and mustard depending on dip.'), price: 890, image: 'chicken-bites', tags: ['spicy'], kcal: 610, spice: 2, badge: t('Hot!', 'Hot!'), optionGroups: sauceOptions
  },
  {
    id: 'chicken-wrap', category: 'wraps', name: t('Grilled Chicken Wrap', 'Grilled Chicken Wrap'),
    description: t('Gegrilltes Hähnchen, knackiger Romana und Knoblauch-Sauce in einer warmen Tortilla.', 'Grilled chicken, crisp romaine, and garlic sauce in a warm tortilla.'),
    ingredients: t('Weizentortilla, Hähnchen, Romanasalat, Tomate, Gurke, Knoblauch-Sauce.', 'Wheat tortilla, chicken, romaine, tomato, cucumber, garlic sauce.'),
    allergens: t('Weizen (Gluten), Milch, Ei, Senf.', 'Wheat (gluten), milk, egg, mustard.'), price: 890, image: 'chicken-wrap', tags: [], kcal: 620, spice: 0, optionGroups: wrapOptions
  },
  {
    id: 'falafel-wrap', category: 'wraps', name: t('Falafel & Hummus', 'Falafel & Hummus'),
    description: t('Krosse Falafel, cremiger Hummus und eingelegter Rotkohl mit Zitronen-Tahini.', 'Crisp falafel, creamy hummus, and pickled red cabbage with lemon tahini.'),
    ingredients: t('Weizentortilla, Kichererbsen-Falafel, Hummus, Rotkohl, Gurke, Tomate, Tahini.', 'Wheat tortilla, chickpea falafel, hummus, red cabbage, cucumber, tomato, tahini.'),
    allergens: t('Weizen (Gluten), Sesam.', 'Wheat (gluten), sesame.'), price: 840, image: 'falafel-wrap', tags: ['vegan', 'vegetarian'], kcal: 570, spice: 0, optionGroups: veganOptions
  },
  {
    id: 'beef-wrap', category: 'wraps', name: t('Spicy Beef Wrap', 'Spicy Beef Wrap'),
    description: t('Gegrillte Rindfleischstreifen, Paprika und rote Zwiebel mit rauchiger Chipotle-Sauce.', 'Grilled beef strips, peppers, and red onion with smoky chipotle sauce.'),
    ingredients: t('Weizentortilla, Rindfleisch, Paprika, rote Zwiebel, Blattsalat, Chipotle-Mayonnaise.', 'Wheat tortilla, beef, peppers, red onion, lettuce, chipotle mayonnaise.'),
    allergens: t('Weizen (Gluten), Ei, Senf. Milch bei Knoblauch-Sauce.', 'Wheat (gluten), egg, mustard. Milk with garlic sauce.'), price: 990, image: 'beef-wrap', tags: ['spicy'], kcal: 740, spice: 2, optionGroups: wrapOptions
  },
  {
    id: 'halloumi-wrap', category: 'wraps', name: t('Halloumi Garden Wrap', 'Halloumi Garden Wrap'),
    description: t('Warmer Halloumi, gegrillte Zucchini und frischer Rucola mit Kräuterjoghurt.', 'Warm halloumi, grilled courgette, and fresh rocket with herb yogurt.'),
    ingredients: t('Weizentortilla, Halloumi, Zucchini, Rucola, Tomate, Kräuterjoghurt.', 'Wheat tortilla, halloumi, courgette, rocket, tomato, herb yogurt.'),
    allergens: t('Weizen (Gluten), Milch. Ei und Senf bei Knoblauch-Sauce.', 'Wheat (gluten), milk. Egg and mustard with garlic sauce.'), price: 890, image: 'halloumi-wrap', tags: ['vegetarian'], kcal: 650, spice: 0, optionGroups: wrapOptions
  },
  {
    id: 'classic-fries', category: 'sides', name: t('Golden Fries', 'Golden Fries'),
    description: t('Außen knusprig, innen weich. Mit Meersalz und deinem Lieblingsdip.', 'Crisp outside, fluffy inside. Sea salt and your favorite dip.'),
    ingredients: t('Kartoffeln, Pflanzenöl, Meersalz, Dip.', 'Potatoes, vegetable oil, sea salt, dip.'),
    allergens: t('Keine kennzeichnungspflichtigen Allergene im Standardrezept mit Ketchup. Senf bei veganer Mayo.', 'No declarable allergens in the standard recipe with ketchup. Mustard with vegan mayo.'), price: 390, image: 'classic-fries', tags: ['vegan', 'vegetarian'], kcal: 370, spice: 0, optionGroups: [friesOptions[0], single('sauce', 'Dein Dip', 'Your dip', [choice('ketchup', 'Ketchup', 'Ketchup'), choice('vegan-mayo', 'Vegane Mayo', 'Vegan mayo'), choice('chili', 'Sweet Chili', 'Sweet chili')])]
  },
  {
    id: 'loaded-fries', category: 'sides', name: t('Cheesy Loaded Fries', 'Cheesy Loaded Fries'),
    description: t('Goldene Pommes mit warmer Käsesauce, Jalapeños und Röstzwiebeln.', 'Golden fries with warm cheese sauce, jalapeños, and crispy onions.'),
    ingredients: t('Kartoffeln, Cheddar-Sauce, Jalapeños, Röstzwiebeln, Frühlingszwiebel.', 'Potatoes, cheddar sauce, jalapeños, crispy onions, spring onion.'),
    allergens: t('Weizen (Gluten), Milch. Ei und Senf bei Mayonnaise.', 'Wheat (gluten), milk. Egg and mustard with mayonnaise.'), price: 590, image: 'loaded-fries', tags: ['vegetarian', 'spicy'], kcal: 590, spice: 1, optionGroups: friesOptions
  },
  {
    id: 'onion-rings', category: 'sides', name: t('Onion Rings · 8 Stück', 'Onion Rings · 8 pieces'),
    description: t('Acht süße Zwiebelringe in goldener Panade. Dip rein, glücklich sein.', 'Eight sweet onion rings in a golden coating. Dip, crunch, repeat.'),
    ingredients: t('Zwiebeln, Weizenpanade, Gewürze, Dip.', 'Onions, wheat coating, spices, dip.'),
    allergens: t('Weizen (Gluten), Ei. Je nach Dip Milch und Senf.', 'Wheat (gluten), egg. Milk and mustard depending on dip.'), price: 490, image: 'onion-rings', tags: ['vegetarian'], kcal: 410, spice: 0, optionGroups: sauceOptions
  },
  {
    id: 'mozzarella-sticks', category: 'sides', name: t('Mozzarella Sticks', 'Mozzarella Sticks'),
    description: t('Knusprige Sticks mit herrlich ziehendem Mozzarella im Inneren.', 'Crunchy sticks with beautifully stretchy mozzarella inside.'),
    ingredients: t('Mozzarella, Weizenpanade, Ei, Kräuter, Dip.', 'Mozzarella, wheat coating, egg, herbs, dip.'),
    allergens: t('Weizen (Gluten), Milch, Ei. Senf bei BBQ-Dip.', 'Wheat (gluten), milk, egg. Mustard with BBQ dip.'), price: 590, image: 'mozzarella-sticks', tags: ['vegetarian'], kcal: 460, spice: 0, optionGroups: sauceOptions
  },
  {
    id: 'vegan-bowl', category: 'vegan', name: t('Rainbow Bowl', 'Rainbow Bowl'),
    description: t('Quinoa, geröstete Kichererbsen, Avocado und knackiges Gemüse mit Tahini.', 'Quinoa, roasted chickpeas, avocado, and crunchy vegetables with tahini.'),
    ingredients: t('Quinoa, Avocado, Rotkohl, Gurke, Kirschtomaten, Kichererbsen, Kräuter, Tahini.', 'Quinoa, avocado, red cabbage, cucumber, cherry tomatoes, chickpeas, herbs, tahini.'),
    allergens: t('Sesam.', 'Sesame.'), price: 1090, image: 'vegan-bowl', tags: ['vegan', 'vegetarian', 'popular'], kcal: 590, spice: 0, badge: t('Veganer Favorit', 'Plant favorite'), optionGroups: veganOptions
  },
  {
    id: 'vegan-burger', category: 'vegan', name: t('Green Smash', 'Green Smash'),
    description: t('Würziges Erbsenprotein-Patty, Avocado und vegane Burgersauce mit eingelegter roter Zwiebel.', 'A savory pea-protein patty, avocado, and vegan burger sauce with pickled red onion.'),
    ingredients: t('Erbsenprotein-Patty, veganes Sesam-Bun, Avocado, Salat, Tomate, eingelegte rote Zwiebel, vegane Sauce.', 'Pea-protein patty, vegan sesame bun, avocado, lettuce, tomato, pickled red onion, vegan sauce.'),
    allergens: t('Weizen (Gluten), Sesam, Senf.', 'Wheat (gluten), sesame, mustard.'), price: 1140, image: 'vegan-burger', tags: ['vegan', 'vegetarian'], kcal: 650, spice: 0, optionGroups: veganOptions
  },
  {
    id: 'vegan-wrap', category: 'vegan', name: t('Falafel Avocado Wrap', 'Falafel Avocado Wrap'),
    description: t('Knusprige Falafel, Avocado und cremiger Hummus mit buntem Gemüse.', 'Crisp falafel, avocado, and creamy hummus with colorful vegetables.'),
    ingredients: t('Weizentortilla, Kichererbsen-Falafel, Hummus, Avocado, Rotkohl, Paprika, Gurke, Blattsalat.', 'Wheat tortilla, chickpea falafel, hummus, avocado, red cabbage, peppers, cucumber, lettuce.'),
    allergens: t('Weizen (Gluten), Sesam.', 'Wheat (gluten), sesame.'), price: 890, image: 'vegan-wrap', tags: ['vegan', 'vegetarian'], kcal: 610, spice: 0, optionGroups: veganOptions
  },
  {
    id: 'vegan-salad', category: 'vegan', name: t('Crunchy Garden Salad', 'Crunchy Garden Salad'),
    description: t('Bunter Blattsalat, Avocado und geröstete Süßkartoffel mit Zitronen-Dressing.', 'Mixed greens, avocado, and roasted sweet potato with lemon dressing.'),
    ingredients: t('Blattsalat, Avocado, Süßkartoffel, Gurke, Kirschtomaten, Kürbiskerne, Zitrone, Olivenöl.', 'Mixed leaves, avocado, sweet potato, cucumber, cherry tomatoes, pumpkin seeds, lemon, olive oil.'),
    allergens: t('Keine kennzeichnungspflichtigen Allergene im Standardrezept. Sesam bei extra Hummus.', 'No declarable allergens in the standard recipe. Sesame with extra hummus.'), price: 940, image: 'vegan-salad', tags: ['vegan', 'vegetarian'], kcal: 420, spice: 0, optionGroups: veganOptions
  },
  {
    id: 'brownie', category: 'desserts', name: t('Fudgy Chocolate Brownie', 'Fudgy Chocolate Brownie'),
    description: t('Intensiv schokoladig, mit weichem Kern und einer feinen Prise Meersalz.', 'Deeply chocolatey, with a soft center and a delicate pinch of sea salt.'),
    ingredients: t('Dunkle Schokolade, Butter, Zucker, Weizenmehl, Ei, Meersalz.', 'Dark chocolate, butter, sugar, wheat flour, egg, sea salt.'),
    allergens: t('Weizen (Gluten), Milch, Ei, Soja.', 'Wheat (gluten), milk, egg, soy.'), price: 450, image: 'brownie', tags: ['vegetarian'], kcal: 390, spice: 0, optionGroups: []
  },
  {
    id: 'cheesecake', category: 'desserts', name: t('Berry Cheesecake', 'Berry Cheesecake'),
    description: t('Cremiger Cheesecake auf knusprigem Keksboden mit fruchtigem Beeren-Topping.', 'Creamy cheesecake on a crisp biscuit base with a bright berry topping.'),
    ingredients: t('Frischkäse, Sahne, Weizenkeksboden, Ei, Zucker, Beeren.', 'Cream cheese, cream, wheat biscuit base, egg, sugar, berries.'),
    allergens: t('Weizen (Gluten), Milch, Ei.', 'Wheat (gluten), milk, egg.'), price: 520, image: 'cheesecake', tags: ['vegetarian'], kcal: 440, spice: 0, optionGroups: []
  },
  {
    id: 'churros', category: 'desserts', name: t('Churros & Schokolade', 'Churros & Chocolate'),
    description: t('Warme Churros in Zimtzucker mit einem samtigen Schokoladen-Dip.', 'Warm cinnamon-sugar churros with a velvety chocolate dip.'),
    ingredients: t('Weizenmehl, Butter, Ei, Zucker, Zimt, Schokolade, Sahne.', 'Wheat flour, butter, egg, sugar, cinnamon, chocolate, cream.'),
    allergens: t('Weizen (Gluten), Milch, Ei, Soja.', 'Wheat (gluten), milk, egg, soy.'), price: 490, image: 'churros', tags: ['vegetarian'], kcal: 460, spice: 0, optionGroups: []
  },
  {
    id: 'cookie', category: 'desserts', name: t('Chocolate Chunk Cookie', 'Chocolate Chunk Cookie'),
    description: t('Goldener Rand, weiche Mitte und großzügige Stücke dunkler Schokolade.', 'Golden edges, a soft middle, and generous chunks of dark chocolate.'),
    ingredients: t('Weizenmehl, Butter, brauner Zucker, Ei, dunkle Schokolade.', 'Wheat flour, butter, brown sugar, egg, dark chocolate.'),
    allergens: t('Weizen (Gluten), Milch, Ei, Soja.', 'Wheat (gluten), milk, egg, soy.'), price: 320, image: 'cookie', tags: ['vegetarian'], kcal: 320, spice: 0, optionGroups: []
  },
  {
    id: 'cola', category: 'drinks', name: t('Classic Cola', 'Classic Cola'),
    description: t('Der prickelnde Klassiker auf Eis. Passt zu allem, was du liebst.', 'The sparkling classic over ice. Goes with everything you love.'),
    ingredients: t('Cola, Zitrone, Eiswürfel. Enthält Koffein.', 'Cola, lemon, ice. Contains caffeine.'),
    allergens: t('Keine kennzeichnungspflichtigen Allergene im Standardrezept.', 'No declarable allergens in the standard recipe.'), price: 290, image: 'cola', tags: ['vegan', 'vegetarian'], kcal: 126, spice: 0, optionGroups: drinkOptions
  },
  {
    id: 'lemonade', category: 'drinks', name: t('Zitrone & Minze', 'Lemon & Mint'),
    description: t('Spritzige Zitronenlimonade mit frischer Minze und viel Eis.', 'Sparkling lemon lemonade with fresh mint and plenty of ice.'),
    ingredients: t('Mineralwasser, Zitronensaft, Zucker, Minze, Eiswürfel.', 'Sparkling water, lemon juice, sugar, mint, ice.'),
    allergens: t('Keine kennzeichnungspflichtigen Allergene im Standardrezept.', 'No declarable allergens in the standard recipe.'), price: 390, image: 'lemonade', tags: ['vegan', 'vegetarian'], kcal: 105, spice: 0, optionGroups: drinkOptions
  },
  {
    id: 'iced-tea', category: 'drinks', name: t('Pfirsich-Eistee', 'Peach Iced Tea'),
    description: t('Milder Schwarztee mit sonnigem Pfirsich und frischer Minze.', 'Mellow black tea with sunny peach and fresh mint.'),
    ingredients: t('Schwarztee, Pfirsichsaft, Zucker, Pfirsichstücke, Minze, Eiswürfel. Enthält Koffein.', 'Black tea, peach juice, sugar, peach slices, mint, ice. Contains caffeine.'),
    allergens: t('Keine kennzeichnungspflichtigen Allergene im Standardrezept.', 'No declarable allergens in the standard recipe.'), price: 350, image: 'iced-tea', tags: ['vegan', 'vegetarian'], kcal: 90, spice: 0, optionGroups: drinkOptions
  },
  {
    id: 'milkshake', category: 'drinks', name: t('Chocolate Milkshake', 'Chocolate Milkshake'),
    description: t('Cremiges Vanilleeis, Schokolade und Milch. Mit Sahne und feinen Schokospänen.', 'Creamy vanilla ice cream, chocolate, and milk. Finished with cream and fine chocolate shavings.'),
    ingredients: t('Milch, Vanilleeis, Schokoladensauce, Schlagsahne, Schokospäne.', 'Milk, vanilla ice cream, chocolate sauce, whipped cream, chocolate shavings.'),
    allergens: t('Milch, Ei, Soja.', 'Milk, egg, soy.'), price: 490, image: 'milkshake', tags: ['vegetarian'], kcal: 390, spice: 0, optionGroups: [single('size', 'Größe', 'Size', [choice('regular', '0,3 l', '300 ml'), choice('large', '0,5 l', '500 ml', 150)])]
  }
];

export const productById = id => products.find(product => product.id === id);
export const money = (cents, lang = 'de') => new Intl.NumberFormat(lang === 'en' ? 'en-IE' : 'de-DE', { style: 'currency', currency: 'EUR' }).format(cents / 100);
