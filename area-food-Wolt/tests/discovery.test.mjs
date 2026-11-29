import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { collectionPreset, collectionRestaurants, discoveryMarkup } from '../discovery.js';
import { translate } from '../i18n.js';
import { products, categories } from '../menu.js';
import { restaurants } from '../market.js';

const root = new URL('../', import.meta.url);
const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[character]));

test('discovery collections match their advertised offer, availability, and rating criteria without mutating venues', () => {
  const source = Object.freeze(restaurants.map(restaurant => Object.freeze({ ...restaurant })));
  const originalIds = source.map(restaurant => restaurant.id);
  const offers = collectionRestaurants(source, 'offers');
  assert.ok(offers.length > 0 && offers.length < source.length);
  assert.ok(offers.every(restaurant => restaurant.offer));
  assert.equal(offers.length, source.filter(restaurant => restaurant.offer).length);

  const fastest = collectionRestaurants(source, 'fastest');
  assert.ok(fastest.every(restaurant => restaurant.isOpen));
  assert.equal(fastest.length, source.filter(restaurant => restaurant.isOpen).length);
  assert.ok(fastest.every((restaurant, index) => index === 0 || fastest[index - 1].minutes <= restaurant.minutes));

  const popular = collectionRestaurants(source, 'popular');
  assert.equal(popular.length, source.length);
  assert.ok(popular.every((restaurant, index) => index === 0 || popular[index - 1].rating >= restaurant.rating));
  assert.deepEqual(source.map(restaurant => restaurant.id), originalIds);
  assert.notEqual(collectionRestaurants(source, 'all'), source);
  assert.deepEqual(collectionRestaurants(source, 'unknown').map(restaurant => restaurant.id), originalIds);
});

test('collection navigation preserves its promised filters and does not share mutable preset state', () => {
  assert.deepEqual(collectionPreset('offers'), { filters: ['offers'], sort: 'best' });
  assert.deepEqual(collectionPreset('fastest'), { filters: ['open'], sort: 'fastest' });
  assert.deepEqual(collectionPreset('popular'), { filters: [], sort: 'rating' });
  assert.deepEqual(collectionPreset('favorites'), { filters: ['favorites'], sort: 'best' });
  assert.deepEqual(collectionPreset('unknown'), { filters: [], sort: 'best' });
  const edited = collectionPreset('offers');
  edited.filters.push('favorites');
  edited.sort = 'rating';
  assert.deepEqual(collectionPreset('offers'), { filters: ['offers'], sort: 'best' });
});

test('discovery renders both languages and fulfillment modes with escaped area text and complete local photos', async () => {
  const photos = new Set();
  for (const lang of ['de', 'en']) {
    for (const fulfillment of ['delivery', 'pickup']) {
      const markup = discoveryMarkup({
        lang, fulfillment, area: { city: '<script>Berlin</script>' },
        categories, restaurants,
        t: (key, values) => translate(key, lang, values),
        esc: escape,
        icon: name => `<svg data-icon="${name}"></svg>`,
        categoryPhoto: category => products.find(product => product.category === category.id).image,
        photo: (id, alt) => {
          photos.add(id);
          return `<img src="assets/${id}-480.webp" alt="${escape(alt)}">`;
        },
        restaurantCard: restaurant => `<article data-restaurant="${restaurant.id}">${escape(restaurant.name)}</article>`,
      });
      assert.ok(markup.includes(`<h1>${translate('discover', lang)}</h1>`));
      assert.ok(markup.includes(translate(fulfillment === 'pickup' ? 'fastPickup' : 'fastDelivery', lang)));
      assert.ok(markup.includes('&lt;script&gt;Berlin&lt;/script&gt;'));
      assert.ok(!markup.includes('<script>'));
      assert.ok(!/undefined|\{(?:rating|min|max)\}/.test(markup));
      for (const category of categories) {
        assert.ok(markup.includes(`data-cuisine="${category.id}"`));
        assert.ok(markup.includes(escape(category.name[lang])));
      }
      for (const collection of ['offers', 'fastest', 'popular']) {
        assert.ok(markup.includes(`id="collection-${collection}"`));
        assert.ok(markup.includes(`data-collection="${collection}"`));
        assert.ok(markup.includes(`data-scroll="collection-${collection}" data-direction="1"`));
      }
    }
  }
  for (const id of photos) {
    for (const width of [240, 480, 800]) {
      await fs.access(new URL(`assets/${id}-${width}.webp`, root));
    }
  }
});

test('discovery shell translations and direct local dependencies are complete', async () => {
  const html = await fs.readFile(new URL('index.html', root), 'utf8');
  for (const [, key] of html.matchAll(/data-i18n(?:-aria|-placeholder)?="([^"]+)"/g)) {
    for (const language of ['de', 'en']) assert.ok(translate(key, language), `${key} is missing ${language}`);
  }
  const dependencies = [...html.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)="([^"#]+)"/g)]
    .map(([, asset]) => asset.split('?')[0])
    .filter(asset => !asset.startsWith('/') && !asset.startsWith('https:'));
  for (const dependency of dependencies) await fs.access(new URL(dependency, root));
  for (const filename of ['app.js', 'i18n.js', 'discovery.js', 'secondary.js']) {
    const source = await fs.readFile(new URL(filename, root), 'utf8');
    for (const [, dependency] of source.matchAll(/\bfrom\s+['"](\.\/[^'"]+)['"]/g)) {
      await fs.access(new URL(dependency, root));
    }
  }
});
