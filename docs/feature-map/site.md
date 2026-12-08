# Kapé Tala site (one page)

## How to reach it

- Run: `npm install`, then `npm run dev` (http://localhost:4321), or
  `npm run build && npm run preview` (http://localhost:4321, the built site).
- No login. One page; sections `#top` (hero), `#menu`, `#order`, `#visit`, `#story`.

## How to drive it

- Opening status: `#status` gets `data-open="true|false"` once the page is running;
  before that it shows the weekly hours.
- Order ahead: `+`/`−` buttons are named "One more <item>" / "One less <item>"
  (0 to 9 each); the total is `#total`. "Place order" checks, in order: at least one
  item, then name, then mobile number, with the message in `#order-error`. On success
  `#order-done` appears (the form is removed) and "Start a new order" brings it back.
- Hours: `.hours tr.today` marks today, Monday first.

## Known traps

- Status, pickup times and "today" come from the current Manila time and are filled
  in after load. How many pickup times exist changes through the day (none left
  after about 5:10 pm on Sunday, so it offers Monday's). Tests must read counts from
  the page or freeze the clock.
- Wait for `.status[data-open]` and for `#pickup option` before acting; the order
  form runs React only once the browser is idle (`client:idle`).
