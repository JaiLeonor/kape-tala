import { useEffect, useState } from 'react'

// The café is in Baguio, so opening hours follow Philippine time wherever the visitor is.
export function manilaNow() {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Manila', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date())
      .map((p) => [p.type, p.value]),
  )
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday)
  return { day, minutes: Number(parts.hour) * 60 + Number(parts.minute) }
}

// The current Manila day and time, or null until the page is running in the browser.
// The built HTML must not depend on the time it was built, so the clock is read only after load.
export function useManilaNow() {
  const [now, setNow] = useState(null)
  useEffect(() => setNow(manilaNow()), [])
  return now
}
