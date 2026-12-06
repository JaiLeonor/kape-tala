# Kapé Tala (concept café site)

A concept website for a made-up café in Baguio City that roasts beans from Benguet and Sagada every Monday. Kapé Tala is not a real business; the menu, address and prices are sample content. Designed and built by Jairus Leonor (whimsicalcoda) as a portfolio piece.

## What it does

- Shows whether the café is open right now, in Philippine time, wherever the visitor is.
- A weekly menu with prices, and an order-ahead form built from that menu: quantities, running total, pickup times in 15-minute steps that respect opening hours.
- Opening hours with today marked, and a map of Session Road.

Forms show a confirmation only; nothing is sent, because there is no café.

## Run it

Plain HTML, CSS and JavaScript, no build step. Open `index.html`, or serve the folder:

```bash
python -m http.server 8000
```

Photo credits are in the page footer and in `img/credits.json`.
