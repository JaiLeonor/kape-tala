// Layout, contrast and page-level fixes from the 2026-12-07 bug sweep.

function hydrated() {
  cy.get('astro-island[ssr]', { timeout: 15000 }).should('not.exist')
}

function ratio($img) {
  const r = $img[0].getBoundingClientRect()
  return r.height / r.width
}

describe('Kapé Tala layout', () => {
  it('S16: menu and story photos keep their shape on desktop', () => {
    cy.viewport(1440, 900)
    cy.visit('/')
    cy.get('.menu-pic img').should(($img) => expect(ratio($img)).to.be.closeTo(5 / 4, 0.02))
    cy.get('.story-pic:not(.story-pic-2) img').should(($img) => expect(ratio($img)).to.be.closeTo(5 / 4, 0.02))
    cy.get('.story-pic-2 img').should(($img) => expect(ratio($img)).to.be.closeTo(1, 0.02))
  })

  it('S16: on a phone the same photos are 16:10 strips, not 1,000 px towers', () => {
    cy.viewport(390, 844)
    cy.visit('/')
    for (const sel of ['.menu-pic img', '.story-pic:not(.story-pic-2) img', '.story-pic-2 img']) {
      cy.get(sel).should(($img) => {
        expect(ratio($img), sel).to.be.closeTo(10 / 16, 0.02)
        expect($img[0].getBoundingClientRect().height, sel).to.be.below(300)
      })
    }
  })

  it('S04: the name and mobile fields have a border of at least 3:1 against the field and the panel', () => {
    cy.visit('/')
    hydrated()
    cy.get('.order-side').then(($side) => {
      const panel = getComputedStyle($side[0]).backgroundColor
      cy.get('#order-form input[name=name], #order-form input[name=phone], #pickup').each(($field) => {
        const s = getComputedStyle($field[0])
        expect(contrast(s.borderTopColor, panel), 'border vs panel').to.be.at.least(3)
        expect(contrast(s.borderTopColor, s.backgroundColor), 'border vs field').to.be.at.least(3)
      })
    })
  })

  it('S20: at 320 px the order form fits the screen with a gutter', () => {
    cy.viewport(320, 700)
    cy.visit('/')
    hydrated()
    cy.window().then((win) => {
      cy.get('.order-side').should(($el) => expect($el[0].getBoundingClientRect().right).to.be.at.most(win.innerWidth))
      cy.get('#order-list button[data-step="1"]').each(($btn) => {
        expect($btn[0].getBoundingClientRect().right, 'plus button right edge').to.be.at.most(win.innerWidth - 16)
      })
    })
  })

  it('S21: with a larger default font, the hero headline is not cut off on a 320 px screen', () => {
    cy.viewport(320, 700)
    cy.visit('/', {
      onBeforeLoad(win) {
        const style = win.document.createElement('style')
        style.textContent = 'html { font-size: 150%; }'
        win.document.documentElement.appendChild(style)
      },
    })
    cy.window().then((win) => {
      cy.get('.hero h1').should(($h1) => {
        expect($h1[0].getBoundingClientRect().right, 'headline box').to.be.at.most(win.innerWidth)
        expect($h1[0].scrollWidth, 'headline text').to.be.at.most($h1[0].clientWidth)
        // The headline shrinks rather than splitting its longest word across two lines.
        const text = $h1[0].firstChild
        const start = text.textContent.indexOf('mornings.')
        const word = $h1[0].ownerDocument.createRange()
        word.setStart(text, start)
        word.setEnd(text, start + 'mornings.'.length)
        expect(word.getClientRects().length, '"mornings." on one line').to.eq(1)
      })
      cy.get('.hero .lead').should(($p) => expect($p[0].getBoundingClientRect().right).to.be.at.most(win.innerWidth))
    })
  })

  it('S13: the logo goes to the very top, with the concept bar and menu showing', () => {
    cy.visit('/')
    cy.scrollTo('bottom')
    cy.window().its('scrollY').should('be.greaterThan', 1000)
    cy.get('.site-head .logo').click()
    cy.window().its('scrollY').should('eq', 0)
    cy.get('.concept-bar').should('be.visible')
  })

  it('S12: "Photo credits" shows the open/closed marker and keeps a 44 px tap height', () => {
    cy.visit('/')
    cy.get('.credits summary').should(($s) => {
      expect(getComputedStyle($s[0]).display).to.eq('list-item')
      expect($s[0].getBoundingClientRect().height).to.be.at.least(44)
    })
    cy.get('.credits summary').click()
    cy.get('.credits').should('have.attr', 'open')
    cy.get('.credits li').should('have.length', 5)
  })

  it('S78: the header button is hidden when it would wrap onto its own row (580 px)', () => {
    cy.viewport(580, 800)
    cy.visit('/')
    cy.get('.site-head .btn-small').should('not.be.visible')
    cy.get('.hero-actions a[href="#order"]').should('be.visible')
  })

  it('S78: at 660 px the header button shows, on the same row as the logo', () => {
    cy.viewport(660, 800)
    cy.visit('/')
    cy.get('.site-head .btn-small').should('be.visible')
    cy.get('.site-head .logo').then(($logo) => {
      cy.get('.site-head .btn-small').should(($btn) => {
        expect(Math.abs($btn[0].getBoundingClientRect().top - $logo[0].getBoundingClientRect().top)).to.be.below(30)
      })
    })
  })

  it('S71: a plain link under the map opens the full map', () => {
    cy.visit('/')
    cy.get('.map a.map-link')
      .should('have.text', 'Open the map')
      .and('have.attr', 'href')
      .and('match', /^https:\/\/www\.openstreetmap\.org\/\?mlat=16\.412&mlon=120\.5975#map=17\/16\.412\/120\.5975$/)
  })

  it('S72 and S73: the map does not catch scrolling, on touch screens or with a mouse wheel', () => {
    for (const size of [[390, 844], [1440, 900]]) {
      cy.viewport(...size)
      cy.visit('/')
      cy.get('.map iframe').should(($f) => expect(getComputedStyle($f[0]).pointerEvents).to.eq('none'))
    }
  })

  it('S10: fonts are served by the site itself and preloaded, not from Google', () => {
    cy.visit('/')
    cy.get('link[href*="fonts.googleapis.com"]').should('not.exist')
    cy.get('link[rel="preload"][as="font"]').should('have.length.at.least', 2).each(($l) => {
      expect($l.attr('href')).to.match(/^\//)
    })
  })

  // The fallback fonts are sized to take the same room as the web fonts, so the page looks the
  // same with the fonts blocked as with them loaded. Widths are where the sweep saw jumps.
  // Earlier tests leave the fonts in the browser cache, and a cached file never reaches
  // cy.intercept, so the cache is turned off for these (Chromium browsers, Cypress's default).
  // Inside cy.then so it runs in command order; a bare Cypress.automation starts when queued.
  const cdp = (command, params = {}) => Cypress.automation('remote:debugger:protocol', { command, params })
  const cacheOff = (off) =>
    cy.then(() =>
      cdp('Network.enable')
        .then(() => cdp('Network.clearBrowserCache'))
        .then(() => cdp('Network.setCacheDisabled', { cacheDisabled: off })),
    )
  for (const width of [430, 552, 600]) {
    it(`S94: nothing above the menu moves when the web fonts arrive (${width} px)`, () => {
      cacheOff(true)
      const layout = (doc) =>
        ['.concept-bar', '.site-head', '.hero h1', '.lead', '.hero-pic', '#menu'].map((sel) => {
          const r = doc.querySelector(sel).getBoundingClientRect()
          return `${sel} top ${Math.round(r.top)} height ${Math.round(r.height)}`
        })
      // Web font faces only: the local "... fallback" faces count as loaded too.
      const webFontsLoaded = (doc) =>
        [...doc.fonts].filter((f) => !/fallback/.test(f.family) && f.status === 'loaded').length
      let block = true
      cy.intercept('**/_astro/fonts/**', (req) => (block ? req.destroy() : req.continue()))
      cy.intercept('https://fonts.gstatic.com/**', (req) => (block ? req.destroy() : req.continue()))
      cy.viewport(width, 900)

      cy.visit('/')
      // Measure both loads with the live open status in place: the built page's weekly-hours
      // text is longer, so measuring one load before the island runs would compare different text.
      cy.get('#status').should('have.attr', 'data-open')
      cy.document().should((doc) => {
        expect(doc.fonts.status).to.eq('loaded')
        expect(webFontsLoaded(doc), 'web fonts loaded while blocked').to.eq(0)
      })
      cy.document().then((doc) => {
        const withFallbacks = layout(doc)
        block = false
        cy.visit('/')
        cy.get('#status').should('have.attr', 'data-open')
        cy.document().should((d) => {
          expect(d.fonts.status).to.eq('loaded')
          expect(webFontsLoaded(d), 'web fonts loaded').to.be.at.least(2)
        })
        cy.document().then((d) => expect(layout(d)).to.deep.eq(withFallbacks))
      })
      cacheOff(false)
    })
  }

  it('S11: an unknown address gets a real 404 with a branded page and a way home', () => {
    cy.request({ url: '/no-such-page', failOnStatusCode: false }).then((res) => {
      expect(res.status).to.eq(404)
      expect(res.body).to.include('Page not found · Kapé Tala (concept)')
    })
    cy.visit('/no-such-page', { failOnStatusCode: false })
    cy.get('h1').should('have.text', 'Page not found')
    cy.contains('a', 'Go to the home page').should('have.attr', 'href', '/')
    // The header's section links lead back to the home page, not to this address.
    cy.get('.site-head .logo').should('have.attr', 'href', '/')
    cy.contains('.nav a', 'Menu').should('have.attr', 'href', '/#menu')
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
