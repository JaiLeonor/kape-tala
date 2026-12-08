# Kapé Tala (concept café site)

A concept website for a made-up café in Baguio City that roasts beans from Benguet and Sagada every Monday. Kapé Tala is not a real business; the menu, address and prices are sample content. Designed and built by Jairus Leonor (whimsicalcoda) as a portfolio piece.

## What it does

- Shows whether the café is open right now, in Philippine time, wherever the visitor is.
- A weekly menu with prices, and an order-ahead form built from that menu: quantities, running total, pickup times in 15-minute steps that respect opening hours.
- Opening hours with today marked, and a map of Session Road.

Forms show a confirmation only; nothing is sent, because there is no café.

## How it's built

React components, built into a static site with [Astro](https://astro.build). The page arrives as finished HTML, so the menu and prices show up for search engines and link previews. Only the parts that depend on the clock or respond to taps (opening status, order form, hours table) run React in the browser.

- `src/pages/index.astro`: the page, assembled from the components
- `src/components/`: one React component per section
- `src/data/`: the menu and opening hours, shared by every section that shows them

## Run it

Needs Node.js 22.23 or newer.

```bash
npm install
npm run dev       # http://localhost:4321, reloads as you edit
npm run build     # writes the finished site to dist/
npm run preview   # serves dist/ the way visitors get it
```

Photo credits are in the page footer and in `public/img/credits.json`. The photos are in `src/assets/img`; the build makes 640, 960, 1280 and 1920 px WebP copies of each (never wider than the original).
