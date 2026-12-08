import { useEffect, useRef, useState } from 'react'
import { MENU_ITEMS } from '../data/menu.js'
import { HOURS } from '../data/hours.js'
import { clock, peso } from '../lib/format.js'
import { manilaNow, pageLoadNow, useManilaNow } from '../lib/manila.js'

const MAX_QTY = 9
const BAD_NUMBER = 'Please enter a mobile number, like 0917 123 4567.'

// Pickup times as { day, mins }: every 15 minutes from 20 minutes from now until 30 minutes
// before closing. When today has no times left, tomorrow's, from opening time.
function pickupSlots(now) {
  const [, opens, closes] = HOURS[now.day]
  const slots = []
  const start = Math.ceil(Math.max(opens, now.minutes + 20) / 15) * 15
  for (let m = start; m <= closes - 30; m += 15) slots.push({ day: now.day, mins: m })
  if (slots.length) return slots

  const day = (now.day + 1) % 7
  const [, nextOpens, nextCloses] = HOURS[day]
  for (let m = nextOpens; m <= nextCloses - 30; m += 15) slots.push({ day, mins: m })
  return slots
}

// A slot's value names the day and time, so it stays the same slot after midnight.
const slotValue = (slot) => `${slot.day}-${slot.mins}`
// "Today" or the day's name, worked out from the current time so the labels never go stale.
const slotDay = (slot, now) => (slot.day === now.day ? 'today' : HOURS[slot.day][0])
const slotLabel = (slot, now) => {
  const day = slotDay(slot, now)
  return `${day[0].toUpperCase()}${day.slice(1)}, ${clock(slot.mins)}`
}

const noItems = () => Object.fromEntries(MENU_ITEMS.map((item) => [item.id, 0]))

export default function OrderAhead() {
  const now = useManilaNow()
  const [ready, setReady] = useState(false)
  const [qty, setQty] = useState(noItems)
  const [slots, setSlots] = useState([])
  const [pickup, setPickup] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')
  const [tries, setTries] = useState(0)
  const [badField, setBadField] = useState('')
  const [placed, setPlaced] = useState(null)

  const listRef = useRef(null)
  const pickupRef = useRef(null)
  const nameRef = useRef(null)
  const phoneRef = useRef(null)
  const doneRef = useRef(null)
  const startingAgain = useRef(false)

  const firstAddButton = () => listRef.current.querySelector('button[data-step="1"]')
  const total = MENU_ITEMS.reduce((sum, item) => sum + qty[item.id] * item.price, 0)

  // Pickup times depend on the clock, so they're worked out in the browser, never at build time.
  function refreshTimes(reading) {
    const fresh = pickupSlots(reading)
    setSlots(fresh)
    setPickup(fresh[0] ? slotValue(fresh[0]) : '')
  }

  // Once the island is running: keep anything typed before it started, fill in the pickup
  // times from the page's shared clock reading, and only then let Place order submit.
  useEffect(() => {
    setName(nameRef.current.value)
    setPhone(phoneRef.current.value)
    refreshTimes(pageLoadNow())
    setReady(true)
  }, [])

  // Move focus to the confirmation once it shows, and back to the first item after "start a new order".
  useEffect(() => {
    if (placed) {
      doneRef.current.focus()
    } else if (startingAgain.current) {
      startingAgain.current = false
      firstAddButton().focus()
    }
  }, [placed])

  // Any change can fix what the message was about, so it goes; Place order checks everything again.
  function edited() {
    setError('')
    setBadField('')
  }

  function step(id, change) {
    setQty((q) => ({ ...q, [id]: Math.max(0, Math.min(MAX_QTY, q[id] + change)) }))
    edited()
  }

  // One shared message line (kept on purpose). The field it's about is marked invalid and
  // pointed at the message; the counter puts a fresh node in the alert so a repeat is read again.
  function fail(message, field, ref) {
    setError(message)
    setTries((n) => n + 1)
    setBadField(field)
    ref?.current.focus()
  }

  function placeOrder(e) {
    e.preventDefault()
    const chosen = MENU_ITEMS.filter((item) => qty[item.id] > 0)
    if (!chosen.length) {
      // Focus stays on Place order, right under the message.
      fail('Add at least one item to your order.', '')
      return
    }
    const missing = [
      [name, 'your name', 'name', nameRef],
      [phone, 'your mobile number', 'phone', phoneRef],
    ].find(([value]) => !value.trim())
    if (missing) {
      fail(`Please fill in ${missing[1]}.`, missing[2], missing[3])
      return
    }
    if (!/^\+?\d{10,13}$/.test(phone.replace(/[\s().-]/g, ''))) {
      fail(BAD_NUMBER, 'phone', phoneRef)
      return
    }
    // The page may have been open a while: check the chosen time is still on offer.
    const reading = manilaNow()
    const fresh = pickupSlots(reading)
    const slot = fresh.find((s) => slotValue(s) === pickup)
    if (!slot) {
      setSlots(fresh)
      setPickup(fresh[0] ? slotValue(fresh[0]) : '')
      fail('That pickup time has passed. Please choose another.', 'pickup', pickupRef)
      return
    }
    edited()
    const items = chosen.map((item) => `${qty[item.id]} × ${item.name}`).join(', ')
    const when = `${slotDay(slot, reading)} at ${clock(slot.mins)}`
    setPlaced({ name: name.trim(), summary: `${items}. Total ${peso(total)}, ready ${when}.` })
  }

  function startAgain() {
    setQty(noItems())
    setName('')
    setPhone('')
    refreshTimes(manilaNow())
    startingAgain.current = true
    setPlaced(null)
  }

  const labelNow = now ?? (slots.length ? pageLoadNow() : null)
  const invalid = (field) => badField === field

  return (
    <section className="order" id="order" aria-labelledby="order-h">
      <div className="section-head">
        <h2 id="order-h">Order ahead</h2>
        <p>Pick what you'd like and when you'll come by. It's ready at the counter under your name.</p>
      </div>

      {placed ? (
        <div className="order-done" id="order-done" tabIndex={-1} ref={doneRef}>
          <h3>Thanks, <span id="done-name">{placed.name}</span>.</h3>
          <p id="done-summary">{placed.summary}</p>
          <p className="note">This is a concept site, so no order was sent. On the real site this goes straight to the café.</p>
          <button className="btn btn-ghost" type="button" id="order-again" onClick={startAgain}>Start a new order</button>
        </div>
      ) : (
        <form className="order-form" id="order-form" noValidate onSubmit={placeOrder}>
          <fieldset className="order-items">
            <legend>Your order</legend>
            <ul id="order-list" ref={listRef}>
              {MENU_ITEMS.map((item) => (
                <li className="order-row" key={item.id}>
                  <span>{item.name}</span>
                  <span className="o-price">{peso(item.price)}</span>
                  <span className="stepper" role="group" aria-label={`${item.name} quantity`}>
                    {/* aria-disabled, not disabled: a disabled button loses keyboard focus the
                        moment it reaches its limit. step() already keeps the count within 0-9. */}
                    <button
                      type="button"
                      data-step="-1"
                      aria-label={`One less ${item.name}`}
                      aria-disabled={qty[item.id] === 0}
                      onClick={() => step(item.id, -1)}
                    >
                      −
                    </button>
                    <output aria-live="polite">{qty[item.id]}</output>
                    <button
                      type="button"
                      data-step="1"
                      aria-label={`One more ${item.name}`}
                      aria-disabled={qty[item.id] >= MAX_QTY}
                      onClick={() => step(item.id, 1)}
                    >
                      +
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          </fieldset>
          <div className="order-side">
            <label className="field">
              <span>Pickup time</span>
              <select
                id="pickup"
                name="pickup"
                required
                ref={pickupRef}
                aria-invalid={invalid('pickup')}
                aria-describedby={invalid('pickup') ? 'order-error' : undefined}
                value={pickup}
                onChange={(e) => {
                  setPickup(e.target.value)
                  edited()
                }}
              >
                {labelNow &&
                  slots.map((slot) => (
                    <option key={slotValue(slot)} value={slotValue(slot)}>{slotLabel(slot, labelNow)}</option>
                  ))}
              </select>
            </label>
            <label className="field">
              <span>Your name</span>
              <input
                name="name"
                required
                autoComplete="given-name"
                ref={nameRef}
                aria-invalid={invalid('name')}
                aria-describedby={invalid('name') ? 'order-error' : undefined}
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  edited()
                }}
              />
            </label>
            <label className="field">
              <span id="phone-label">Mobile number</span>
              <input
                name="phone"
                type="tel"
                required
                autoComplete="tel"
                inputMode="tel"
                aria-labelledby="phone-label"
                aria-describedby={invalid('phone') ? 'phone-hint order-error' : 'phone-hint'}
                aria-invalid={invalid('phone')}
                ref={phoneRef}
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value)
                  edited()
                }}
              />
              <small id="phone-hint">We'll text you when it's ready.</small>
            </label>
            <div className="order-total" aria-live="polite" aria-atomic="true">
              <span>Total</span>
              <strong id="total">{peso(total)}</strong>
            </div>
            <p className="form-error" id="order-error" role="alert">{error && <span key={tries}>{error}</span>}</p>
            {/* Disabled until the island runs, so an early tap or Enter can't send the form to the address bar. */}
            <button className="btn btn-block" type="submit" disabled={!ready}>Place order</button>
            <noscript><p className="note">Ordering ahead needs JavaScript turned on.</p></noscript>
          </div>
        </form>
      )}
    </section>
  )
}
