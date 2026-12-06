// Kapé Tala: opening status, hours table and order ahead. No libraries.

const HOURS = [
  // [day, opens (minutes after midnight), closes]; Sunday first, like Date#getDay
  ['Sunday', 7 * 60, 18 * 60],
  ['Monday', 6 * 60 + 30, 20 * 60],
  ['Tuesday', 6 * 60 + 30, 20 * 60],
  ['Wednesday', 6 * 60 + 30, 20 * 60],
  ['Thursday', 6 * 60 + 30, 20 * 60],
  ['Friday', 6 * 60 + 30, 20 * 60],
  ['Saturday', 6 * 60 + 30, 20 * 60],
]

// The café is in Baguio, so opening hours follow Philippine time wherever the visitor is.
function manilaNow() {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Manila', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date())
      .map((p) => [p.type, p.value]),
  )
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday)
  return { day, minutes: Number(parts.hour) * 60 + Number(parts.minute) }
}

function clock(mins) {
  const h = Math.floor(mins / 60) % 24
  const m = mins % 60
  const suffix = h < 12 ? 'am' : 'pm'
  const h12 = h % 12 || 12
  return m ? `${h12}:${String(m).padStart(2, '0')} ${suffix}` : `${h12} ${suffix}`
}

const peso = (n) => '₱' + n.toLocaleString('en-PH')

// Opening status and hours
const now = manilaNow()
const [, opens, closes] = HOURS[now.day]
const status = document.getElementById('status')
const isOpen = now.minutes >= opens && now.minutes < closes
status.dataset.open = String(isOpen)
if (isOpen) {
  status.textContent = `Open now, until ${clock(closes)} today`
} else if (now.minutes < opens) {
  status.textContent = `Closed now, opens at ${clock(opens)} today`
} else {
  const next = HOURS[(now.day + 1) % 7]
  status.textContent = `Closed now, opens ${next[0]} at ${clock(next[1])}`
}

const hoursBody = document.getElementById('hours')
HOURS.forEach(([day, o, c], i) => {
  const tr = document.createElement('tr')
  if (i === now.day) tr.className = 'today'
  tr.innerHTML = `<th scope="row">${day}${i === now.day ? ' (today)' : ''}</th><td>${clock(o)} – ${clock(c)}</td>`
  hoursBody.append(tr)
})
// Monday first reads more naturally in the table.
hoursBody.append(hoursBody.firstElementChild)

// Order ahead: built from the menu on the page, so prices never disagree.
const items = [...document.querySelectorAll('[data-item]')].map((li) => ({
  id: li.dataset.item,
  name: li.querySelector('.m-name').textContent,
  price: Number(li.dataset.price),
  qty: 0,
}))

const list = document.getElementById('order-list')
const totalEl = document.getElementById('total')

function renderOrder() {
  list.innerHTML = ''
  items.forEach((it) => {
    const li = document.createElement('li')
    li.className = 'order-row'
    li.innerHTML = `
      <span>${it.name}</span>
      <span class="o-price">${peso(it.price)}</span>
      <span class="stepper" role="group" aria-label="${it.name} quantity">
        <button type="button" data-step="-1" aria-label="One less ${it.name}" ${it.qty === 0 ? 'disabled' : ''}>−</button>
        <output aria-live="polite">${it.qty}</output>
        <button type="button" data-step="1" aria-label="One more ${it.name}" ${it.qty >= 9 ? 'disabled' : ''}>+</button>
      </span>`
    li.querySelectorAll('button').forEach((b) =>
      b.addEventListener('click', () => {
        it.qty = Math.max(0, Math.min(9, it.qty + Number(b.dataset.step)))
        renderOrder()
        list.querySelector(`[aria-label="${b.getAttribute('aria-label')}"]`)?.focus()
      }),
    )
    list.append(li)
  })
  totalEl.textContent = peso(items.reduce((s, it) => s + it.qty * it.price, 0))
}
renderOrder()

// Pickup times: every 15 minutes from 20 minutes from now until 30 minutes before closing.
const pickup = document.getElementById('pickup')
function fillPickup() {
  pickup.innerHTML = ''
  const t = manilaNow()
  const [, o, c] = HOURS[t.day]
  let start = Math.max(o, t.minutes + 20)
  start = Math.ceil(start / 15) * 15
  const slots = []
  for (let m = start; m <= c - 30; m += 15) slots.push(m)
  if (slots.length) {
    slots.forEach((m) => pickup.add(new Option(`Today, ${clock(m)}`, `Today ${clock(m)}`)))
  } else {
    const nd = (t.day + 1) % 7
    const [name, no, nc] = HOURS[nd]
    for (let m = no + 30; m <= nc - 30; m += 15) pickup.add(new Option(`${name}, ${clock(m)}`, `${name} ${clock(m)}`))
  }
}
fillPickup()

const form = document.getElementById('order-form')
const error = document.getElementById('order-error')
const done = document.getElementById('order-done')

form.addEventListener('submit', (e) => {
  e.preventDefault()
  const chosen = items.filter((it) => it.qty > 0)
  if (!chosen.length) {
    error.textContent = 'Add at least one item to your order.'
    list.querySelector('button[data-step="1"]').focus()
    return
  }
  const bad = [...form.querySelectorAll('input')].find((i) => !i.value.trim())
  if (bad) {
    error.textContent = `Please fill in ${bad.closest('label').querySelector('span').textContent.toLowerCase()}.`
    bad.focus()
    return
  }
  error.textContent = ''
  const data = new FormData(form)
  const total = chosen.reduce((s, it) => s + it.qty * it.price, 0)
  document.getElementById('done-name').textContent = data.get('name').trim()
  document.getElementById('done-summary').textContent =
    `${chosen.map((it) => `${it.qty} × ${it.name}`).join(', ')}. Total ${peso(total)}, ready ${data.get('pickup')}.`
  form.hidden = true
  done.hidden = false
  done.focus()
})

document.getElementById('order-again').addEventListener('click', () => {
  items.forEach((it) => (it.qty = 0))
  form.reset()
  renderOrder()
  fillPickup()
  done.hidden = true
  form.hidden = false
  list.querySelector('button[data-step="1"]').focus()
})
