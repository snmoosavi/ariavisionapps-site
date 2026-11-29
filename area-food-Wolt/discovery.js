// Independent discovery presentation; all venues and service data are illustrative.
export const discoveryStrings = {
  discover: ['Entdecken', 'Discover'],
  discoveryEyebrow: ['Gutes Essen ist ganz nah.', 'Good food is closer than you think.'],
  discoverSearch: ['Restaurants oder Gerichte suchen', 'Search restaurants or dishes'],
  searchAction: ['Suchen', 'Search'],
  nearby: ['Deine Umgebung wählen', 'Choose your area'],
  seeAll: ['Alle ansehen', 'See all'],
  previousItems: ['Vorherige Restaurants', 'Previous restaurants'],
  nextItems: ['Weitere Restaurants', 'Next restaurants'],
  goodDeals: ['Guter Geschmack. Besserer Deal.', 'Good food. Better deals.'],
  goodDealsNote: ['10 % auf dein Essen mit ARIA10. Entdecke deine nächste Lieblingsbestellung.', 'Save 10% on your food with ARIA10. Meet your next favourite order.'],
  exploreOffers: ['Angebote entdecken', 'Explore offers'],
  rewardsTitle: ['Deine Treue. Dein Extra.', 'Your loyalty. Your little extra.'],
  rewardsNote: ['Fünf abgeschlossene Demo-Bestellungen. 20 % als Dankeschön.', 'Five completed demo orders. A 20% thank-you.'],
  rewardsAction: ['Stempel sammeln', 'Collect your stamps'],
  offersNearby: ['Angebote für dich', 'Offers for you'],
  offersNote: ['Deine Favoriten mit einem kleinen Extra.', 'A little extra with your favourites.'],
  fastDelivery: ['Schnell bei dir', 'At your door, sooner'],
  fastPickup: ['Schnell abholbereit', 'Ready to pick up, sooner'],
  fastNote: ['Wenig warten. Viel genießen.', 'Less waiting. More enjoying.'],
  popularNow: ['Gerade besonders beliebt', 'Popular right now'],
  popularNote: ['Viel Geschmack. Beste Bewertungen in unserer Demo.', 'Big flavour. Top ratings in our demo.'],
  discoverBottomTitle: ['Worauf hast du heute Lust?', 'What are you craving today?'],
  discoverBottomNote: ['8 Restaurants. 32 Gerichte. Dein nächster Food-Moment.', '8 restaurants. 32 dishes. Your next food moment.'],
  ratingLabel: ['Bewertung: {rating} von 5', 'Rating: {rating} out of 5'],
  reviewsLabel: ['Bewertungen', 'reviews'],
  independentDemo: ['Eigenständige Aria-Food-Demo von Aria Vision. Nicht mit Wolt verbunden.', 'An independent Aria Food demo by Aria Vision. Not affiliated with Wolt.'],
};

export function collectionPreset(id) {
  const presets = {
    all: { filters: [], sort: 'best' },
    offers: { filters: ['offers'], sort: 'best' },
    fastest: { filters: ['open'], sort: 'fastest' },
    popular: { filters: [], sort: 'rating' },
    favorites: { filters: ['favorites'], sort: 'best' },
  };
  const preset = presets[id] || presets.all;
  return { filters: [...preset.filters], sort: preset.sort };
}

export function collectionRestaurants(restaurants, id) {
  const list = restaurants.filter(r => id === 'offers' ? r.offer : id === 'fastest' ? r.isOpen : true);
  if (id === 'fastest') list.sort((a, b) => a.minutes - b.minutes);
  if (id === 'popular') list.sort((a, b) => b.rating - a.rating);
  return list;
}

export function discoveryMarkup({ t, esc, icon, photo, categories, categoryPhoto, restaurants, restaurantCard, area, fulfillment, lang }) {
  const collection = (id, title, note) => `<section class="discovery-section" aria-labelledby="heading-${id}">
    <div class="section-heading"><div><h2 id="heading-${id}">${t(title)}</h2><p>${t(note)}</p></div><div class="rail-controls"><button class="text-button" data-collection="${id}">${t('seeAll')} →</button><button class="icon-button rail-prev" data-scroll="collection-${id}" data-direction="-1" aria-label="${t('previousItems')}" disabled>${icon('back')}</button><button class="icon-button rail-next" data-scroll="collection-${id}" data-direction="1" aria-label="${t('nextItems')}">${icon('back')}</button></div></div>
    <div class="collection-rail" id="collection-${id}">${collectionRestaurants(restaurants, id).map(restaurantCard).join('')}</div>
  </section>`;
  return `<div class="discovery-page shell">
    <div class="discovery-heading"><div><p class="eyebrow">${t('discoveryEyebrow')}</p><h1>${t('discover')}</h1></div><button class="location-pill" data-action="address">${icon('pin')}${area ? esc(area.city) : t('nearby')}${icon('chevron')}</button></div>
    <div class="discovery-categories" aria-label="${t('categories')}">${categories.map(c => `<button class="discovery-category" data-cuisine="${c.id}"><span class="category-image">${photo(categoryPhoto(c), '', true, '(max-width:699px) 84px, 140px')}</span><span>${esc(c.name[lang])}</span></button>`).join('')}</div>
    <div class="discovery-promos">
      <button class="promo-tile promo-main" data-collection="offers"><span class="promo-text"><small>ARIA10 · −10 %</small><h2>${t('goodDeals')}</h2><p>${t('goodDealsNote')}</p><span class="promo-link">${t('exploreOffers')} →</span></span>${photo('smash-burger', '', true, '(max-width:699px) 180px, 440px')}</button>
      <button class="promo-tile promo-side" data-nav="rewards"><span class="promo-text"><small>ARIA FOOD CLUB</small><h2>${t('rewardsTitle')}</h2><p>${t('rewardsNote')}</p><span class="promo-link">${t('rewardsAction')} →</span></span>${photo('milkshake', '', true, '(max-width:699px) 160px, 300px')}</button>
    </div>
    ${collection('offers', 'offersNearby', 'offersNote')}
    ${collection('fastest', fulfillment === 'pickup' ? 'fastPickup' : 'fastDelivery', 'fastNote')}
    ${collection('popular', 'popularNow', 'popularNote')}
    <section class="discovery-bottom"><div><h2>${t('discoverBottomTitle')}</h2><p>${t('discoverBottomNote')}</p></div><button class="button primary" data-collection="all">${t('browseRestaurants')} →</button></section>
    <p class="demo-notice">${t('demoData')}</p>
  </div>`;
}
