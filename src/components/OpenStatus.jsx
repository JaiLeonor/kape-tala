import { HOURS } from '../data/hours.js'
import { clock } from '../lib/format.js'
import { useManilaNow } from '../lib/manila.js'

function describe(now) {
  const [, opens, closes] = HOURS[now.day]
  if (now.minutes >= opens && now.minutes < closes) {
    return { open: true, text: `Open now, until ${clock(closes)} today` }
  }
  if (now.minutes < opens) {
    return { open: false, text: `Closed now, opens at ${clock(opens)} today` }
  }
  const [nextDay, nextOpens] = HOURS[(now.day + 1) % 7]
  return { open: false, text: `Closed now, opens ${nextDay} at ${clock(nextOpens)}` }
}

// Open or closed right now. The built page shows the weekly hours; once the page loads,
// the browser swaps in the live status.
export default function OpenStatus() {
  const now = useManilaNow()
  const status = now && describe(now)

  return (
    <p className="status" id="status" aria-live="polite" data-open={status ? String(status.open) : undefined}>
      {status ? status.text : 'Open Monday to Saturday 6:30 am – 8 pm, Sunday 7 am – 6 pm'}
    </p>
  )
}
