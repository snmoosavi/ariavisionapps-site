# Aria Food — marketplace edition

A bilingual restaurant marketplace demo at **https://ariavisionapps.com/area-food-Lieferando/**, built to showcase a complete customer ordering journey to prospective clients. The address-first discovery layout, orange-and-white visual direction, restaurant cards, filters, and menu/basket arrangement follow the public Lieferando Germany customer experience, while the identity, fictional venues, copy, recipes, and generated photos belong to Aria Food.

German is the default language. English is available throughout the menu, options, cart, checkout, validation messages, and confirmation. Both languages use a left-to-right layout. Three themes are available: Original, Midnight, and Botanical.

The site runs as a static directory in the existing Aria Vision Cloudflare Pages repository. It needs no build step, package installation, separate service, or login. The root `_redirects` file sends `/area-food-Lieferando` to `/area-food-Lieferando/` with a permanent 301 redirect. The page declares the same trailing-slash canonical URL and uses `/area-food-Lieferando/` as its asset base.

## Run locally

Serve the repository root so the absolute base URL resolves correctly:

```powershell
cd D:\Projects\ariavisionapps-site
python -m http.server 4181 --bind 127.0.0.1
```

Open `http://127.0.0.1:4181/area-food-Lieferando/`.

## Menu and configuration

The menu contains 32 dishes in eight categories: burgers, pizza, chicken, wraps, sides, plant-based food, desserts, and drinks. Prices are illustrative EUR amounts stored as integer cents. Ingredients, allergens, and calorie estimates describe sample recipes and require restaurant approval before real-world use.

- `menu.js` defines bilingual categories, product copy, prices, image IDs, dietary tags, and customization groups. Single-choice options use a choice ID; multiple-choice options use an array of choice IDs. Default selections match each displayed starting price.
- `order.js` validates choices, merges identical configurations, and enforces a maximum quantity of 20 per configuration. Stored prices are never trusted. Its original single-menu totals remain covered by regression tests.
- `market.js` defines eight fictional restaurants, four suggested city areas, venue-specific delivery fees/free thresholds/minimums, and sanitized history. The Aria Food Kitchen venue preserves all 32 original products. Minimums and free-delivery thresholds apply after discount; pickup is free. `ARIA10` gives 10% off; five completed tracking simulations unlock the independent Aria `ARIA20` 20% demo reward.
- `i18n.js` and `market-i18n.js` own interface translations and interpolation tokens. German and English strings use matching tokens.
- `preferences.js` restores the selected language and theme before the first paint, with German and Original as first-visit defaults.
- `app.js` connects address selection, restaurant/menu search, filters, sorting, favorites, options, basket ownership, editing, coupons, scheduling, checkout, local reviews/profile/group basket, history, and simulated tracking. It guards basket replacement when changing restaurant or reordering. Dietary restaurant filters require suitable main dishes, not merely drinks.
- `secondary.js` renders profile, history, receipts, rewards, help, and tracking screens without mutating state.
- `styles.css` preserves the existing ordering components; `market.css` supplies the marketplace layout, three themes, responsive breakpoints, and restrained motion. Reduced-motion preferences disable animation.
- `index.html` provides the page structure, metadata, canonical URL, and accessible controls.

Language, theme, favorites, basket, city/postcode, optional display-name profile, local reviews, reward stamps, and the last 20 demo orders use browser local storage. Earned stamps are capped at five and retained when older history is trimmed. Checkout name, street address, email, phone, and notes remain only in page memory and are excluded from persisted history. Group participant names last only for the open session. No order or review is transmitted.

Hash routes (`#home`, `#restaurants`, `#restaurant/aria-kitchen`, `#orders`, `#tracking/AF-…`, `#profile`, `#rewards`, `#help`) support browser back/forward navigation and direct links without server route rewrites.

## Demo checkout

The final action is explicitly **Demo-Bestellung aufgeben** / **Place demo order**. It produces a local demo confirmation. No payment is collected, no real order is submitted, and no food is prepared or delivered. Pickup and delivery choices demonstrate the intended experience.

Before enabling real orders, connect a restaurant-approved ordering and payment backend, validate product IDs, options, prices, fulfillment, and availability on the server, and replace the illustrative menu, recipes, and policies with approved business information.

The city selector does not geocode or confirm serviceability. The map is a labeled schematic, ratings/availability/times are sample data, payment choices collect no payment credentials, the profile is not authentication, reviews are local, and group ordering is a shared basket on one device without invitations. Tracking changes only when the user advances the simulation. This is not the operational Lieferando network: merchant onboarding, real accounts, card processing, refunds, live courier dispatch, cross-device group orders, notifications, geocoding, and real reviews require backend services and business agreements.

Reference pages inspected on 2026-11-29: [Lieferando home](https://www.lieferando.de/), [Berlin restaurant discovery](https://www.lieferando.de/lieferservice/essen/berlin-10115), [restaurant menu](https://www.lieferando.de/speisekarte/sando-street-burger-berlin-gotzskowsky-strasse), and [Food Tracker explanation](https://www.lieferando.de/kundenservice/artikel/was-ist-der-food-tracker). No Lieferando logo, proprietary photography, or restaurant customer data is included.

## Local assets

Original AI-generated food photography is included locally in `assets/`. Each product has its own image ID and responsive WebP variants; the featured burger also has a larger hero image. Photos and fonts do not require third-party runtime requests. The local DM Sans font includes its SIL Open Font License in `assets/dm-sans-LICENSE.txt`.

## Validation

No dependency installation is needed. From this directory, run the data, order logic, and localization tests:

```powershell
node --test tests/*.test.mjs
```

From the repository root, check the existing and new routes:

```powershell
node scripts/route-audit.mjs
```

The tests cover menu and translation completeness, unique product image IDs, default prices, customization, quantity limits, deterministic cart merging, discounts, delivery thresholds, and untrusted stored data. Browser layout, image loading, interactions, and deployment must also be checked on the completed site; unit and route tests alone do not verify those behaviors.

### Release checks — 2026-11-28

- All 11 automated tests and the repository route audit passed.
- Browser layout checked at 360 × 800, 768 × 1024, and 1440 × 1000, with no horizontal overflow. Original, Midnight, and Botanical themes were visually inspected.
- Completed German delivery and English mobile pickup demo orders. Verified paid cheese/bacon extras, quantity changes, ARIA10 discount, delivery threshold, name validation, order notes, and numbered confirmation receipts.
- Verified search, category navigation, vegan filtering, price sorting, favorites, option limits, and preference/cart persistence after reload. Browser console had no warnings or errors during these flows.
- The last menu item remained reachable above the fixed mobile cart; the page reserves 100px plus the safe-area inset when the cart is active.
- All 106 public local assets responded with HTTP 200 and matched their file sizes, including 97 WebP variants (6,524,026 bytes total), scripts, CSS, the local font, and favicon.

Photo prompts and generation provenance are recorded in `assets/PHOTO-SOURCES-A.md` and `assets/PHOTO-SOURCES-B.md`.

### Marketplace release checks — 2026-11-29

- 21 automated tests pass, including 10 new tests for restaurant coverage, delivery/minimum calculations, discount eligibility, area validation, and history sanitization. Route audit: 48 valid routes, four redirects, three deliberately invalid routes.
- Browser checked at 360 × 800, 768 × 1024, and 1440 × 1000 without horizontal page overflow. A fresh browser origin defaults to German, left-to-right, Original theme. All three themes inspected.
- Verified restaurant search/no-results, open-now and vegan-main filters, map/list switching, mobile filter dismissal, all 32 menu items, customization, extra cheese pricing, quantity changes, item editing, and basket ownership confirmation/keep/switch.
- Completed German pickup/delivery and English pickup checkouts. Verified name/address errors, delivery minimum blocking, scheduled time, separate preparation/delivery notes, all three demo payment choices, ARIA10, and detailed receipts.
- Verified tracking completion/cancellation, history/reorder, local profile, group participants, and local reviews. Completed five tracking simulations to unlock ARIA20, reloaded, then verified EUR 10.90 − EUR 2.18 = EUR 8.72.
- Mobile cart reserves bottom space; the final menu item can be opened while the cart bar is visible. Browser console was free of errors/warnings during tested flows.
- All 97 local WebP files decoded successfully (6,524,026 bytes). Product images loaded in tested views. No new external photo/font requests or package dependencies were introduced.

## Independent edition

This edition is published at `/area-food-Lieferando/`, independently of `/aria-food/`. Its assets and browser-storage namespace are separate. It retains the Aria Food brand and is not affiliated with Lieferando.
