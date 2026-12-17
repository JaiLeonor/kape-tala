// 390 -> "6:30 am", 1200 -> "8 pm"
export function clock(mins) {
  const h = Math.floor(mins / 60) % 24
  const m = mins % 60
  const suffix = h < 12 ? 'am' : 'pm'
  const h12 = h % 12 || 12
  return m ? `${h12}:${String(m).padStart(2, '0')} ${suffix}` : `${h12} ${suffix}`
}

export const peso = (n) => '₱' + n.toLocaleString('en-PH')
