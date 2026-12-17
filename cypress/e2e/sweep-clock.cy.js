// Clock fixes from the 2026-12-07 bug sweep: one Manila clock for the whole page that is read
// again every minute and when the tab comes back, and pickup times checked again on Place order.
// Times are Manila (UTC+8). 6 Dec 2026 is a Sunday, 7 Dec a Monday.

const at = (day, h, m) => Date.UTC(2026, 11, day, h - 8, m) // Manila wall time -> UTC ms
const SUN_2355 = at(6, 23, 55)
const SUN_2359 = at(6, 23, 59)
const MON_0005 = at(7, 0, 5)
const MON_1000 = at(7, 10, 0)
const MON_1959 = at(7, 19, 59)
const MINUTE = 60 * 1000
// Fake the date and the page's one-minute timer only. Faking setTimeout as well stops the
// islands from hydrating, so those stay real.
const TICKING = ['Date', 'setInterval', 'clearInterval']

const form = '#order-form'
const submit = `${form} button[type=submit]`

function hydrated() {
  cy.get('astro-island[ssr]', { timeout: 15000 }).should('not.exist')
}

describe('Kapé Tala clock', () => {
  it('S15: the open status changes when closing time passes, without a reload', () => {
    cy.clock(MON_1959, TICKING).as('clock')
    cy.visit('/')
    hydrated()
    cy.get('#status').should('have.text', 'Open now, until 8 pm today').and('have.attr', 'data-open', 'true')
    cy.tick(MINUTE)
    cy.get('#status').should('have.text', 'Closed now, opens Tuesday at 6:30 am').and('have.attr', 'data-open', 'false')
  })

  it('S15: coming back to the tab re-reads the clock', () => {
    cy.clock(MON_1959, TICKING).as('clock')
    cy.visit('/')
    hydrated()
    cy.get('#status').should('have.text', 'Open now, until 8 pm today')
    // The hours table hydrates on idle, and React starts listening a moment after Astro marks it
    // hydrated. Today's row appears in the same step, so wait for it before the tab comes back.
    cy.get('.hours tr.today th').should('have.text', 'Monday (today)')
    cy.get('@clock').invoke('setSystemTime', at(8, 7, 0))
    cy.document().then((doc) => doc.dispatchEvent(new Event('visibilitychange')))
    cy.get('#status').should('have.text', 'Open now, until 8 pm today')
    cy.get('.hours tr.today th').should('have.text', 'Tuesday (today)')
  })

  it('S15: a pickup time that has passed is refused and the next free time is offered', () => {
    cy.clock(MON_1000, TICKING).as('clock')
    cy.visit('/')
    hydrated()
    cy.get('#pickup option').first().should('have.text', 'Today, 10:30 am')
    cy.get('button[aria-label="One more Salabat"]').click()
    cy.get(`${form} input[name=name]`).type('Ana')
    cy.get(`${form} input[name=phone]`).type('0917 123 4567')
    cy.tick(35 * MINUTE)
    cy.get(submit).click()
    cy.get('#order-error').should('have.text', 'That pickup time has passed. Please choose another.')
    cy.get('#pickup option:checked').should('have.text', 'Today, 11 am')
    cy.focused().should('have.id', 'pickup')
    cy.get(submit).click()
    cy.get('#done-summary').should('contain.text', 'ready today at 11 am.')
  })

  it('S25: status, hours table and pickup list agree before and after midnight', () => {
    cy.clock(SUN_2359, TICKING).as('clock')
    cy.visit('/')
    hydrated()
    cy.get('#status').should('have.text', 'Closed now, opens Monday at 6:30 am')
    cy.get('.hours tr.today th').should('have.text', 'Sunday (today)')
    cy.get('#pickup option').first().should('have.text', 'Monday, 6:30 am')
    cy.tick(MINUTE)
    cy.get('#status').should('have.text', 'Closed now, opens at 6:30 am today')
    cy.get('.hours tr.today th').should('have.text', 'Monday (today)')
    cy.get('#pickup option').first().should('have.text', 'Today, 6:30 am')
  })

  it('S23: the first morning pickup is at opening time on both sides of midnight', () => {
    cy.clock(SUN_2355, ['Date'])
    cy.visit('/')
    hydrated()
    cy.get('#pickup option').first().should('have.text', 'Monday, 6:30 am')
  })

  it('S23: just after midnight the first pickup is still 6:30 am', () => {
    cy.clock(MON_0005, ['Date'])
    cy.visit('/')
    hydrated()
    cy.get('#pickup option').first().should('have.text', 'Today, 6:30 am')
  })

  it("S17: today's row in the opening hours has at least 4.5:1 text contrast", () => {
    cy.clock(MON_1000, ['Date'])
    cy.visit('/')
    hydrated()
    cy.get('.hours tr.today th').should('have.text', 'Monday (today)')
    cy.get('body').then(($body) => {
      const bg = getComputedStyle($body[0]).backgroundColor
      cy.get('.hours tr.today th, .hours tr.today td').each(($cell) => {
        expect(contrast(getComputedStyle($cell[0]).color, bg)).to.be.at.least(4.5)
      })
    })
  })
})

function contrast(a, b) {
  const lum = (s) => {
    const c = s.match(/[\d.]+/g).slice(0, 3).map((v) => {
      v = Number(v) / 255
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
  }
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
