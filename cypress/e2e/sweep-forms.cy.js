// Order-ahead form fixes from the 2026-12-07 bug sweep. Each test name starts with its sweep id.
// The clock is frozen at Monday 10:00 Manila time, so the first pickup time is "Today, 10:30 am".

const MON_10AM = Date.UTC(2026, 11, 7, 2, 0) // Monday 7 Dec 2026, 10:00 in Manila (UTC+8)

const form = '#order-form'
const nameField = `${form} input[name=name]`
const phoneField = `${form} input[name=phone]`
const submit = `${form} button[type=submit]`
const plus = (item) => `button[aria-label="One more ${item}"]`
const minus = (item) => `button[aria-label="One less ${item}"]`

function hydrated() {
  cy.get('astro-island[ssr]', { timeout: 15000 }).should('not.exist')
}

function openPage(viewport = [1280, 800]) {
  cy.viewport(...viewport)
  cy.clock(MON_10AM, ['Date'])
  cy.visit('/')
  hydrated()
  cy.get('#pickup option').should('have.length.greaterThan', 0)
}

function fillOrder({ name = 'Ana', phone = '0917 123 4567' } = {}) {
  cy.get(plus('Barako pour-over')).click()
  if (name) cy.get(nameField).type(name)
  if (phone) cy.get(phoneField).type(phone)
}

describe('Kapé Tala order form', () => {
  it('S01: what a visitor types before the scripts load is kept', () => {
    cy.intercept({ method: 'GET', url: '**/_astro/*.js' }, (req) => {
      req.on('response', (res) => res.setDelay(3000))
    })
    cy.clock(MON_10AM, ['Date'])
    cy.visit('/')
    cy.get('#order').closest('astro-island').should('have.attr', 'ssr')
    cy.get(nameField).type('Ana')
    cy.get(phoneField).type('0917 123 4567')
    hydrated()
    cy.get(nameField).should('have.value', 'Ana')
    cy.get(plus('Barako pour-over')).click()
    cy.get(submit).click()
    cy.get('#done-name').should('have.text', 'Ana')
    cy.get('#order-error').should('not.exist')
  })

  it('S02: Place order does nothing before the scripts load, so name and phone never go into the address', () => {
    cy.intercept({ method: 'GET', url: '**/_astro/*.js' }, (req) => {
      req.on('response', (res) => res.setDelay(3000))
    })
    cy.visit('/')
    cy.get('#order').closest('astro-island').should('have.attr', 'ssr')
    cy.get(submit).should('be.disabled')
    cy.get(nameField).type('Ana{enter}')
    cy.location('search').should('eq', '')
    hydrated()
    cy.get(submit).should('be.enabled')
    cy.location('search').should('eq', '')
  })

  it('S07: the same error twice in a row is put into the alert again', () => {
    openPage()
    cy.get(submit).click()
    cy.get('#order-error').should('have.text', 'Add at least one item to your order.')
    cy.get('#order-error').then(($p) => {
      const first = $p[0].firstChild
      cy.get(submit).click()
      cy.get('#order-error').should('have.text', 'Add at least one item to your order.')
      cy.get('#order-error').should(($again) => {
        expect($again[0].firstChild, 'a fresh node in the live region').not.to.equal(first)
      })
    })
  })

  it('S08: the field in error is marked invalid and linked to the message, and cleared when edited', () => {
    openPage()
    cy.get(nameField).should('have.attr', 'aria-invalid', 'false')
    cy.get(plus('Barako pour-over')).click()
    cy.get(submit).click()
    cy.get(nameField).should('have.attr', 'aria-invalid', 'true')
    cy.get(nameField).invoke('attr', 'aria-describedby').should('contain', 'order-error')
    cy.get(phoneField).should('have.attr', 'aria-invalid', 'false')
    cy.get(nameField).type('Ana')
    cy.get(nameField).should('have.attr', 'aria-invalid', 'false')
    cy.get(nameField).should('not.have.attr', 'aria-describedby')
    cy.get(submit).click()
    cy.get(phoneField).should('have.attr', 'aria-invalid', 'true')
    cy.get(phoneField).invoke('attr', 'aria-describedby').should('contain', 'order-error').and('contain', 'phone-hint')
  })

  it('S09: a mobile number that is not a number is refused, real numbers are accepted', () => {
    openPage()
    fillOrder({ phone: 'abc' })
    cy.get(submit).click()
    cy.get('#order-error').should('have.text', 'Please enter a mobile number, like 0917 123 4567.')
    cy.focused().should('have.attr', 'name', 'phone')
    cy.get(phoneField).clear().type('1')
    cy.get(submit).click()
    cy.get('#order-error').should('have.text', 'Please enter a mobile number, like 0917 123 4567.')
    cy.get(phoneField).clear().type('+63 917 123 4567')
    cy.get(submit).click()
    cy.get('#order-done').should('be.visible')
  })

  it('S09: a blank mobile number still gets the fill-in message, and 0917 123 4567 is accepted', () => {
    openPage()
    fillOrder({ phone: '' })
    cy.get(submit).click()
    cy.get('#order-error').should('have.text', 'Please fill in your mobile number.')
    cy.get(phoneField).type('0917 123 4567')
    cy.get(submit).click()
    cy.get('#order-done').should('be.visible')
  })

  it('S18: keyboard focus stays on a stepper button when it reaches 0 or 9', () => {
    openPage()
    cy.get(plus('Salabat')).click()
    cy.get(minus('Salabat')).click()
    cy.focused().should('have.attr', 'aria-label', 'One less Salabat')
    cy.get(minus('Salabat')).should('have.attr', 'aria-disabled', 'true').and('not.be.disabled')
    cy.get(minus('Salabat')).click()
    cy.get(minus('Salabat')).siblings('output').should('have.text', '0')
    for (let i = 0; i < 9; i++) cy.get(plus('Salabat')).click()
    cy.focused().should('have.attr', 'aria-label', 'One more Salabat')
    cy.get(plus('Salabat')).should('have.attr', 'aria-disabled', 'true')
    cy.get(plus('Salabat')).click()
    cy.get(plus('Salabat')).siblings('output').should('have.text', '9')
  })

  it('S19: on a phone, Place order with no items keeps the error message on screen', () => {
    openPage([390, 844])
    cy.get(nameField).type('Ana')
    cy.get(phoneField).type('0917 123 4567')
    // A plain click() scrolls the button to the very top of the screen first, which would hide
    // the message above it however the page behaves. Centre it, as when a visitor taps it.
    cy.get(submit).click({ scrollBehavior: 'center' })
    cy.get('#order-error').should('have.text', 'Add at least one item to your order.')
    cy.focused().should('have.text', 'Place order')
    cy.window().then((win) => {
      cy.get('#order-error').should(($p) => {
        const r = $p[0].getBoundingClientRect()
        expect(r.top, 'top inside the screen').to.be.at.least(0)
        expect(r.bottom, 'bottom inside the screen').to.be.at.most(win.innerHeight)
      })
    })
  })

  it('S22: the error clears once the visitor changes what it was about', () => {
    openPage()
    cy.get(submit).click()
    cy.get('#order-error').should('have.text', 'Add at least one item to your order.')
    cy.get(plus('Barako pour-over')).click()
    cy.get('#order-error').should('have.text', '')
    cy.get(submit).click()
    cy.get('#order-error').should('have.text', 'Please fill in your name.')
    cy.get(nameField).type('A')
    cy.get('#order-error').should('have.text', '')
    cy.get(submit).click()
    cy.get('#order-error').should('have.text', 'Please fill in your mobile number.')
    cy.get(phoneField).type('0')
    cy.get('#order-error').should('have.text', '')
  })

  it('S26: the confirmation reads "ready today at 10:30 am."', () => {
    openPage()
    cy.get('#pickup option').first().should('have.text', 'Today, 10:30 am')
    fillOrder()
    cy.get(submit).click()
    cy.get('#done-summary').should('have.text', '1 × Barako pour-over. Total ₱160, ready today at 10:30 am.')
  })

  it('S28: the mobile field is named "Mobile number" and its hint is only the description', () => {
    openPage()
    cy.get(phoneField).invoke('attr', 'aria-labelledby').then((ids) => {
      expect(ids, 'aria-labelledby').to.be.a('string')
      const text = ids.split(' ').map((id) => Cypress.$(`#${id}`).text()).join(' ')
      expect(text).to.eq('Mobile number')
    })
    cy.get(phoneField).should('have.attr', 'aria-describedby', 'phone-hint')
  })

  it('S29: the total is a live region that is read with its label', () => {
    openPage()
    cy.get('.order-total').should('have.attr', 'aria-live', 'polite').and('have.attr', 'aria-atomic', 'true')
    cy.get(plus('Barako pour-over')).click()
    cy.get('.order-total').should('contain.text', 'Total').and('contain.text', '₱160')
  })

  it('S05: a long name with no spaces wraps inside the confirmation on a 320 px phone', () => {
    openPage([320, 700])
    fillOrder({ name: 'ana.delacruz.longname@example.com' })
    cy.get(submit).click()
    cy.get('#order-done').should('be.visible')
    cy.window().then((win) => {
      for (const sel of ['#order-done', '#done-name', '#done-summary']) {
        cy.get(sel).should(($el) => {
          expect($el[0].getBoundingClientRect().right, `${sel} right edge`).to.be.at.most(win.innerWidth)
        })
      }
    })
  })
})
