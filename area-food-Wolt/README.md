# Aria Food — Wolt-inspired edition

An independent restaurant discovery and ordering demo at **https://ariavisionapps.com/area-food-Wolt/**. Its design takes inspiration from Wolt's public customer experience while retaining the Aria Food identity, original food photography, and fictional restaurants. It is not affiliated with Wolt.

German is the default language. English is available throughout discovery, menu options, basket, checkout, validation, and confirmation. Both languages use a left-to-right layout. Three themes provide light, dark, and botanical appearances, with reduced-motion support.

## Independent publication

This static directory is deployed through the existing Aria Vision Cloudflare Pages repository. No build step, package installation, separate service, or login is required. The canonical URL and asset base are `/area-food-Wolt/`. The root `_redirects` file permanently redirects `/area-food-Wolt`, `/area-food-wolt`, and `/area-food-wolt/` to that canonical route.

The original Aria Food experience remains at `/aria-food/`. The Lieferando-inspired edition remains at `/area-food-Lieferando/`. Each edition has separate assets and browser-storage namespaces; this edition uses `area-food-Wolt.` for its preferences, basket, favorites, profile, rewards, and order history.

## Run locally

Serve the repository root so the absolute asset base resolves correctly:

```powershell
cd D:\Projects\ariavisionapps-site
python -m http.server 4181 --bind 127.0.0.1
```

Open `http://127.0.0.1:4181/area-food-Wolt/`.

## Menu and customer journey

The sample menu contains 32 dishes across eight categories: burgers, pizza, chicken, wraps, sides, plant-based food, desserts, and drinks. Eight fictional venues demonstrate restaurant discovery. Prices are illustrative EUR amounts stored as integer cents. Ingredients, allergens, calorie estimates, ratings, delivery areas, and opening times are demonstration data.

The ordering journey supports city/postcode selection, restaurant and dish search, categories, filters, sorting, favorites, configurable products, quantity controls, basket ownership, item editing, coupons, pickup or delivery, scheduled orders, checkout validation, numbered receipts, order history, reordering, local reviews, a local profile, group participant names, rewards, and simulated tracking.

`ARIA10` gives a 10% demo discount. Five completed tracking simulations unlock the independent `ARIA20` reward. Delivery fees, minimums, and free-delivery thresholds are venue-specific; minimums and free-delivery thresholds apply after discounts. Pickup is free. Prices and choices are recalculated from the current menu when restoring stored baskets or history.

## Source structure

- `index.html` provides the accessible shell, metadata, and route-specific base and canonical URL.
- `menu.js` defines the bilingual categories, recipes, prices, food imagery, dietary tags, and customization choices.
- `order.js` validates choices, calculates product prices, merges matching basket lines, and enforces quantity limits.
- `market.js` defines the fictional venues and demonstration delivery areas, calculates venue totals, and sanitizes order history.
- `app.js` coordinates discovery, navigation, ordering, local persistence, and interactive controls.
- `discovery.js` renders curated restaurant collections, cuisine shortcuts, and promotional cards, with independent collection presets and bilingual discovery copy.
- `i18n.js` and `market-i18n.js` provide German and English interface translations.
- `preferences.js` restores language and theme before the first paint.
- `secondary.js` renders profiles, history, receipts, rewards, help, and tracking screens.
- `wolt.css` supplies the independent cyan-led discovery layout, restaurant cards, responsive ordering presentation, themes, and restrained motion; `styles.css` and `market.css` retain shared ordering foundations within this edition.
- `tests/` covers menu completeness, localization, basket calculations, and stored-data validation.

Hash routes support browser back/forward navigation and direct links without server route rewrites.

## Demo checkout and storage

The final action is explicitly **Demo-Bestellung aufgeben** / **Place demo order**. It produces a local confirmation. No payment is collected, no real order is submitted, and no food is prepared or delivered. Payment selections do not request card or account credentials.

Language, theme, favorites, basket, selected area, optional display-name profile, local reviews, reward stamps, and the last 20 demo orders use browser local storage. Checkout name, street address, email, phone, and notes stay in page memory and are excluded from persisted history. Group participant names last only for the open session. No order or review is transmitted.

The city selector does not geocode or confirm serviceability. Any map is a labeled schematic. Profiles are not real authentication, reviews are local, group ordering uses one device, and tracking advances only when the user operates the simulation. A production service requires an approved ordering backend, server-validated menus and prices, genuine availability, payment processing, accounts, and courier integration.

## Included assets

Original AI-generated food photography is bundled in `assets/`. Every product has a distinct image and responsive WebP variants; the featured burger also has a larger image. All 97 WebP files are local. The DM Sans font is included with its SIL Open Font License. The site does not depend on third-party photo or font requests.

Photo prompts and provenance are recorded in `assets/PHOTO-SOURCES-A.md` and `assets/PHOTO-SOURCES-B.md`. No Wolt logo, proprietary Wolt photography, or real customer data is included.

## Validation

No dependency installation is needed. From this directory, run:

```powershell
node --test tests/*.test.mjs
```

From the repository root, validate canonical routes, redirects, sitemap entries, and storage separation:

```powershell
node scripts/route-audit.mjs
```

Unit and route tests cover source behavior. Browser layout, responsive images, themes, ordering interactions, and the deployed URL must also be verified before reporting a release as published.
