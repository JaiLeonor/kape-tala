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

// One reading for the whole page load, shared by every island, so the open status, the hours
// table and the pickup list can't disagree about the time when the page opens (the islands
// start at different moments).
let pageNow
export function pageLoadNow() {
  return (pageNow ??= manilaNow())
}

// The current Manila day and time, or null until the page is running in the browser.
// The built HTML must not depend on the time it was built, so the clock is read only after load:
// first the shared page-load reading, then again every minute and whenever the tab comes back.
export function useManilaNow() {
  const [now, setNow] = useState(null)
  useEffect(() => {
    setNow(pageLoadNow())
    const tick = () => setNow(manilaNow())
    const timer = setInterval(tick, 60 * 1000)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [])
  return now
}
