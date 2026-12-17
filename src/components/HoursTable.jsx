import { HOURS } from '../data/hours.js'
import { clock } from '../lib/format.js'
import { useManilaNow } from '../lib/manila.js'

// Monday first reads more naturally than Date's Sunday-first order.
const MONDAY_FIRST = [1, 2, 3, 4, 5, 6, 0]

// The weekly hours, with today marked once the page is running in the browser.
export default function HoursTable() {
  const today = useManilaNow()?.day

  return (
    <table className="hours">
      <caption>Opening hours</caption>
      <tbody id="hours">
        {MONDAY_FIRST.map((i) => {
          const [day, opens, closes] = HOURS[i]
          const isToday = i === today
          return (
            <tr key={day} className={isToday ? 'today' : undefined}>
              <th scope="row">{isToday ? `${day} (today)` : day}</th>
              <td>{`${clock(opens)} – ${clock(closes)}`}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
