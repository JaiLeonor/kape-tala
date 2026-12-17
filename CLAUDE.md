# Kapé Tala: notes for Claude

A concept site for a made-up café (sample content, always labelled "concept"). Astro 7 + React 19,
JavaScript, static output. The README covers what the site does and how to run it.

## Run and test

- `npm run build`, then `npx astro preview --port 4321 --host 127.0.0.1` (the port is fixed in
  `cypress.config.js`), then `npx cypress run`.
- From a Claude shell in VS Code, unset `ELECTRON_RUN_AS_NODE` and `CHROME_CRASHPAD_PIPE_NAME` before
  running Cypress.
- `astro preview` keeps the file list it saw at start: restart it after every build.

- Writing Cypress tests (lessons from the 2026-12-07 sweep):
  - On an Astro page, fake only what the test needs: `cy.clock(t0, ['Date', 'setInterval',
    'clearInterval'])`, or `['Date']` for a frozen date. A bare `cy.clock(t0)` fakes `setTimeout`
    too, and the islands never hydrate.
  - `cy.clock` goes back to its start time on every page load. Alias it, and after `cy.reload()`
    call `cy.get('@clock').invoke('setSystemTime', t0 + elapsed)`. One big `cy.tick` also runs
    every timer the page starts along the way.
  - `astro-island[ssr]` going away doesn't mean the island's effects have run. `hydrated()` must
    wait for a marker an effect sets, and before moving the clock or firing an event, assert the
    clock-driven render of every island the test checks afterwards.
  - Cypress scrolls the target to the top edge: in on-screen checks act with
    `{ scrollBehavior: 'center' }`. `html { scroll-behavior: smooth }` animates `scrollIntoView`,
    so use `{ behavior: 'instant' }` before measuring.
  - Cypress's Electron on Windows draws a ~15 px scrollbar: use
    `document.documentElement.clientWidth` for the layout width, not `innerWidth`.
  - For `clamp()` and `min()` sizes, work out every term at the real root size and width (rem
    terms grow with text size), then measure in the browser before claiming a size.
  - Make sure a red-first run fails for the bug's reason, not at a position or timing check.

## Decisions (don't re-ask)

- The opening status, pickup times and today's row in the hours depend on the clock, so they are
  worked out in the browser after load, never at build time. Manila time is shown on purpose,
  wherever the visitor is.
- The order form has one shared error line, not a message under each field (decided 2026-12-07). The
  field in error is marked invalid and linked to that line, and focus stays next to it.
- React's ~72 KB (gzipped) in the browser is accepted. Only the opening status, the order form and
  the hours table run React; everything else is plain HTML.
- Fonts come from Astro's Fonts API, served by the site. The size-matched fallback faces are written
  by hand in `global.css` (`optimizedFallbacks: false`), because Astro measured the latin-ext file
  (no a-z) and made them too wide, so the page jumped when the fonts arrived.
- Photos live in `src/assets/img`; their credits are in `public/img/credits.json` and the footer. The
  build makes 640, 960, 1280 and 1920 px WebP copies (never wider than the original); each `img`
  says how wide it shows (`sizes`), and only the first-screen photo is fetched early. The 960 copy
  is for sharp phone screens, which would otherwise jump from 640 to 1280 (on a 412 px phone at
  1.75x the four photos went from 406 to 260 KiB).
- Text sizes are in rem, so they follow the browser's default font size. Spacing and media queries
  stay in px. Never set a root font-size.
- On screens wider than about 1,540 px the content stays a 1,440 px column in the middle (`--m` in
  `global.css`).
- Place order is disabled until the order form's script runs. Meanwhile it is dimmed with a turning
  ring, so it reads as "loading", not broken.
  - With reduced motion the ring turns slowly (once every 6 s) instead of stopping, as a still ring
    stops reading as "loading". This follows the spinner guidance: slow the animation down rather
    than stop it.
  - In Windows high contrast the ring keeps its open side (`forced-color-adjust: none`, drawn in
    `GrayText`); otherwise all four borders get one colour and it reads as an "O".
  - With JavaScript off the form never becomes ready: a `<noscript>` style in the head hides the
    ring and shows a "not allowed" cursor, and a note under the button says ordering needs
    JavaScript. The style's rules start with `html` so they outweigh `global.css`, which loads
    after it.

## Gaps marked "fine as it is" (2026-12-08)

- **The map's + and − buttons don't respond.** The map ignores the pointer (`pointer-events: none`) so
  a one-finger swipe or the mouse wheel scrolls the page instead of being caught by the map. The
  "Open the map" link under it opens the full, movable map.
- **On 390–430 px phones with text at 150%, the hero headline is smaller** (60 px instead of 72 px).
  It is capped at 15% of the screen width so "mornings." never breaks in the middle of the word.
- **The icon files can't be re-made from the repo.** The script that drew them is gone. They're
  finished files in `public/`; a new icon would be drawn fresh.
- **The site doesn't follow a phone's own text-size setting.** It follows the browser's default
  font size (rem). Following the phone's setting needs a new tag plus breakpoints in text units,
  and only Chrome/Edge 146 support it so far.
- **A 0.006 layout shift when the open/closed line updates after load.** Well under the 0.1 that
  counts as poor, and the line has to be worked out in the browser (it depends on the clock).
