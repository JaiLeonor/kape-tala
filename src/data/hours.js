// Opening hours as [day, opens, closes], in minutes after midnight.
// Sunday comes first to match Date#getDay.
export const HOURS = [
  ['Sunday', 7 * 60, 18 * 60],
  ['Monday', 6 * 60 + 30, 20 * 60],
  ['Tuesday', 6 * 60 + 30, 20 * 60],
  ['Wednesday', 6 * 60 + 30, 20 * 60],
  ['Thursday', 6 * 60 + 30, 20 * 60],
  ['Friday', 6 * 60 + 30, 20 * 60],
  ['Saturday', 6 * 60 + 30, 20 * 60],
]
