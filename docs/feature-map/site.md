# Kapé Tala site (one page, plus a 404)

## How to reach it

- Run: `npm install`, then `npm run dev` (http://localhost:4321), or
  `npm run build && npm run preview` (http://localhost:4321, the built site).
- No login. One page; sections `#menu`, `#order`, `#visit`, `#story`. The logo links to
  `#top`, which no element has, so it scrolls to the very top of the page.
- Any other address shows `dist/404.html` with a 404 status ("Page not found"); its
  header links point to `/#menu` and so on.

## How to drive it

- Opening status: `#status` gets `data-open="true|false"` once the page is running;
  before that it shows the weekly hours.
- Order ahead: `+`/`−` buttons are named "One more <item>" / "One less <item>"
  (0 to 9 each; at a limit the button stays focusable with `aria-disabled="true"`);
  the total is `#total`. "Place order" is disabled until the form's script runs;
  meanwhile it is dimmed with a turning ring (slow, one turn per 6 s, under reduced
  motion; open-sided in high contrast). With JavaScript off the ring is hidden, the
  cursor shows "not allowed", and a note under the button says ordering needs JavaScript.
  It checks, in order: at least one item, then name, then mobile number (10 to 13
  digits after dropping spaces, dots, dashes and brackets, optional leading `+`),
  then that the chosen pickup time is still on offer. The message is in
  `#order-error`; the field it's about gets `aria-invalid="true"` and focus (the
  "no items" message leaves focus on Place order). Editing anything clears the message.
  On success `#order-done` appears (the form is removed) and "Start a new order"
  brings it back.
- Pickup option values are `<day>-<minutes>` (day 0 = Sunday), e.g. `1-630` is
  Monday 10:30 am. When today has no times left, tomorrow's start at opening time.
- Hours: `.hours tr.today` marks today, Monday first.
- Map: the embedded map ignores the pointer (so swipes scroll the page); the
  "Open the map" link under it opens OpenStreetMap.
- Photos live in `src/assets/img`; `src/pages/index.astro` makes 640 / 960 / 1280 / 1920 px
  WebP copies at build time and passes them to the components, whose `<img>` has a
  hand-written `sizes` (the S03 tests check them at 390 and 1440). Only the hero photo
  has `fetchpriority="high"`. `public/img/credits.json` is the credits record.
- Text sizes are in rem, so the browser's text size setting scales them. On screens wider
  than about 1,540 px the content stays a 1,440 px column in the middle (`--m`).
- Icons: `public/favicon.ico` (48 px), `favicon.svg`, `apple-touch-icon.png` (180 px,
  opaque), linked in `src/layouts/Layout.astro`.

## Tests

- Cypress: `npm run build`, `npm run preview`, then in another terminal
  `npx cypress run` (from a Claude shell in VS Code:
  `env -u ELECTRON_RUN_AS_NODE -u CHROME_CRASHPAD_PIPE_NAME npx cypress run`).
  Specs: `cypress/e2e/sweep-forms.cy.js`, `sweep-clock.cy.js`, `sweep-layout.cy.js`,
  and `gaps.cy.js` for the gaps fixed on 2026-12-08 (S14 text size, S27 wide screens,
  S03 and N5 photos, S52 icons, gap 2 loading look, N2 high contrast, N1 JavaScript off).

## Known traps

- Status, pickup times and "today" come from the current Manila time and are filled
  in after load, then read again every minute and when the tab becomes visible.
  How many pickup times exist changes through the day. Tests must read counts from
  the page or freeze the clock.
- With `cy.clock`, fake only `['Date', 'setInterval', 'clearInterval']`: faking
  `setTimeout` stops the islands hydrating.
- Wait for `.status[data-open]`, `#pickup option` and `.hours tr.today` before
  acting. `astro-island` losing its `ssr` attribute comes a moment before React
  starts listening; the order form and hours table run only once the browser is
  idle (`client:idle`).
- Fonts are served by the site (Astro Fonts API). Their size-matched fallbacks are
  written by hand in `global.css` (Astro's own were mis-sized); if the fonts change,
  recompute them from the latin font files, and re-run the S94 test.
- JavaScript off can't be switched on and off inside Cypress (the runner needs it). The N1
  test reads the served page with `DOMParser` (which treats `<noscript>` the way a browser
  with scripts off does) and swaps the head's `<noscript>` for its style in place. Don't
  check an element from a parsed copy with `.to.exist`: Cypress reads that as "is it on
  the page" and fails.
