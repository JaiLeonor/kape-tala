// Fixes for the gaps marked "fix" on 2026-12-08. Each test name starts with its gap id.

const submit = '#order-form button[type=submit]'
const INK = 'rgb(43, 26, 18)' // --ink, the send button's colour

// Chrome DevTools Protocol calls. Inside cy.then so they run in command order; a bare
// Cypress.automation call starts as soon as the test body is queued.
const cdp = (command, params = {}) => Cypress.automation('remote:debugger:protocol', { command, params })
const inOrder = (command, params) => cy.then(() => cdp(command, params))
// A cached file never reaches cy.intercept, so tests that hold files back turn the cache off.
const cacheOff = (off) =>
  cy.then(() =>
    cdp('Network.enable')
      .then(() => cdp('Network.clearBrowserCache'))
      .then(() => cdp('Network.setCacheDisabled', { cacheDisabled: off })),
  )

function hydrated() {
  cy.get('astro-island[ssr]', { timeout: 15000 }).should('not.exist')
  cy.get(submit, { timeout: 15000 }).should('be.enabled')
}

// Page coordinates mapped to the runner window, which may show the page scaled down.
function toRunner(win, x, y) {
  const frame = win.frameElement || [...window.top.document.querySelectorAll('iframe')].find((f) => f.contentWindow === win)
  const r = frame.getBoundingClientRect()
  const scale = r.width / win.innerWidth
  return { x: r.left + x * scale, y: r.top + y * scale }
}

const style = (el, pseudo) => el.ownerDocument.defaultView.getComputedStyle(el, pseudo)

describe('Kapé Tala gap fixes', () => {
  // S14: every text size follows the browser's default font size, not only the headings.
  // Sizes in px at the standard 16 px default; with a 24 px default each should be 1.5 times.
  const TEXT = [
    ['body', 17],
    ['.concept-bar', 14],
    ['.site-head .logo', 26],
    ['.nav', 15],
    ['.site-head .btn-small', 15],
    ['.hero .lead', 20],
    ['.hero-actions .btn', 16],
    ['#status', 15],
    ['.m-desc', 15],
    ['.stepper button', 20],
    ['.field', 15],
    ['#order-form input[name=name]', 16],
    ['.order-total', 18],
    ['.order-total strong', 28],
    ['.form-error', 15],
    ['.note', 15],
    ['.address', 22],
    ['.address .muted', 14],
    ['.credits ul', 14],
  ]
  const textSizes = (standard, viewport, list) => {
    inOrder('Page.setFontSizes', { fontSizes: { standard } })
    cy.viewport(...viewport)
    cy.visit('/')
    hydrated()
    cy.document().should((doc) => expect(style(doc.documentElement).fontSize, 'browser default size').to.eq(`${standard}px`))
    cy.document().then((doc) => {
      // .note only shows after an order is placed (or with scripts off), so measure a stand-in.
      if (!doc.querySelector('.note')) doc.body.append(Object.assign(doc.createElement('p'), { className: 'note' }))
      for (const [sel, px] of list) {
        const el = doc.querySelector(sel)
        expect(el, sel).to.exist
        expect(parseFloat(style(el).fontSize), sel).to.be.closeTo((px * standard) / 16, 0.01)
      }
    })
  }
  afterEach(() => inOrder('Page.setFontSizes', { fontSizes: { standard: 16 } }))

  it('S14: at the standard 16 px default, text sizes are exactly as before', () => {
    textSizes(16, [1280, 800], TEXT)
  })

  it('S14: with a 24 px default, body text, labels, buttons and fields grow too', () => {
    textSizes(24, [1280, 800], TEXT)
  })

  it('S14: on a phone the smaller lead line grows with the default as well', () => {
    textSizes(24, [390, 844], [['.hero .lead', 18]])
  })

  // S27: on very wide screens the content stops at 1,440 px and sits in the middle, so item names
  // stay near their prices and steppers.
  const LEFT_EDGES = ['.site-head .logo', '.hero h1', '#menu-h', '.order-form', '.visit-text', '.site-foot .logo']

  it('S27: on a 2560 px screen everything lines up on a 1,440 px column in the middle', () => {
    cy.viewport(2560, 1300)
    cy.visit('/')
    cy.document().should((doc) => {
      const width = doc.documentElement.clientWidth
      const left = (width - 1440) / 2
      for (const sel of LEFT_EDGES) {
        expect(doc.querySelector(sel).getBoundingClientRect().left, sel).to.be.closeTo(left, 1)
      }
      expect(doc.querySelector('.order-form').getBoundingClientRect().width, 'order form width').to.be.closeTo(1440, 1)
    })
  })

  it('S27: at 1280 px the side margins are unchanged', () => {
    cy.viewport(1280, 800)
    cy.visit('/')
    cy.window().then((win) => {
      const margin = Math.min(48, Math.max(20, 0.04 * win.innerWidth)) // clamp(20px, 4vw, 48px)
      cy.document().should((doc) => {
        for (const sel of LEFT_EDGES) {
          expect(doc.querySelector(sel).getBoundingClientRect().left, sel).to.be.closeTo(margin, 1)
        }
      })
    })
  })

  // S03: photos come in sized WebP copies, and each screen downloads the one it needs.
  const PHOTOS = ['.hero-pic img', '.menu-pic img', '.story-pic:not(.story-pic-2) img', '.story-pic-2 img']
  const candidates = (img) =>
    img
      .getAttribute('srcset')
      ?.split(',')
      .map((part) => part.trim().split(/\s+/))
      .map(([url, w]) => ({ url: new URL(url, img.baseURI).href, w: parseInt(w, 10) }))
      .sort((a, b) => a.w - b.w) ?? []

  it('S03, N5: each photo offers 640, 960 px and larger WebP copies and says how wide it shows', () => {
    cy.visit('/')
    for (const sel of PHOTOS) {
      cy.get(sel).should(($img) => {
        const list = candidates($img[0])
        expect(list.length, `${sel} copies`).to.be.at.least(3)
        expect(list[0].w, `${sel} smallest copy`).to.eq(640)
        // N5: phones that show a photo about 400 px wide at 1.75-2.6 times the pixels would otherwise jump to 1280.
        expect(list[1].w, `${sel} copy for sharp phone screens`).to.eq(960)
        for (const c of list) expect(c.url, sel).to.match(/\.webp$/)
        expect($img.attr('sizes'), `${sel} sizes`).to.match(/\S/)
        expect(Number($img.attr('width')) / Number($img.attr('height')), `${sel} width/height kept`).to.be.greaterThan(1)
      })
    }
    // Only the first-screen photo is fetched early; the rest wait until they're near the screen.
    cy.get('.hero-pic img').should('have.attr', 'fetchpriority', 'high').and('not.have.attr', 'loading')
    for (const sel of PHOTOS.slice(1)) {
      cy.get(sel).should('have.attr', 'loading', 'lazy').and('not.have.attr', 'fetchpriority')
    }
  })

  for (const [w, h] of [[390, 844], [1440, 900]]) {
    it(`S03: at ${w} px each photo downloads the smallest copy that covers it`, () => {
      cacheOff(true)
      cy.viewport(w, h)
      cy.visit('/')
      for (const sel of PHOTOS) {
        cy.get(sel).then(($img) => $img[0].scrollIntoView({ behavior: 'instant', block: 'center' }))
        cy.get(sel).should(($img) => {
          const img = $img[0]
          expect(img.complete && img.naturalWidth > 0, `${sel} loaded`).to.eq(true)
          const list = candidates(img)
          const shown = img.getBoundingClientRect().width * img.ownerDocument.defaultView.devicePixelRatio
          const enough = list.find((c) => c.w >= shown) ?? list.at(-1)
          const picked = list.find((c) => c.url === img.currentSrc)
          expect(picked, `${sel} shows one of its copies`).to.exist
          expect(picked.w, `${sel} copy width (shown ${Math.round(shown)} px)`).to.eq(enough.w)
        })
      }
      cacheOff(false)
    })
  }

  // S52: the site icon is a real file in three forms, linked from every page.
  for (const path of ['/', '/no-such-page']) {
    it(`S52: ${path === '/' ? 'the home page' : 'the 404 page'} links the icon files, not an inline icon`, () => {
      cy.visit(path, { failOnStatusCode: false })
      cy.get('link[rel=icon][href^="data:"]').should('not.exist')
      cy.get('link[rel=icon][href="/favicon.ico"]').should('have.attr', 'sizes', '48x48')
      cy.get('link[rel=icon][href="/favicon.svg"]').should('have.attr', 'type', 'image/svg+xml')
      cy.get('link[rel=apple-touch-icon]').should('have.attr', 'href', '/apple-touch-icon.png')
    })
  }

  it('S52: the icon files exist: an SVG, a 48 px ICO and an opaque 180 px home-screen icon', () => {
    cy.request('/favicon.svg').then((res) => {
      expect(res.headers['content-type']).to.match(/image\/svg\+xml/)
      expect(res.body).to.include('<svg')
    })
    cy.request({ url: '/favicon.ico', encoding: 'binary' }).then((res) => {
      const b = res.body
      expect([0, 1, 2, 3].map((i) => b.charCodeAt(i)), 'ICO header').to.deep.eq([0, 0, 1, 0])
      expect([b.charCodeAt(6), b.charCodeAt(7)], 'ICO size').to.deep.eq([48, 48])
      expect(b.slice(23, 26), 'PNG inside').to.eq('PNG')
    })
    cy.visit('/')
    // Measured inside onload and resolved as plain numbers: Cypress would wrap a yielded element in jQuery.
    const CORNERS = [[0, 0], [179, 0], [0, 179], [179, 179]]
    cy.window()
      .then(
        (win) =>
          new Cypress.Promise((resolve, reject) => {
            const img = new win.Image()
            img.onload = () => {
              const canvas = win.document.createElement('canvas')
              canvas.width = canvas.height = 180
              const ctx = canvas.getContext('2d')
              ctx.drawImage(img, 0, 0)
              resolve({
                size: [img.naturalWidth, img.naturalHeight],
                alphas: CORNERS.map(([x, y]) => ctx.getImageData(x, y, 1, 1).data[3]),
              })
            }
            img.onerror = reject
            img.src = '/apple-touch-icon.png'
          }),
      )
      .then(({ size, alphas }) => {
        expect(size, 'apple-touch-icon size').to.deep.eq([180, 180])
        // iOS paints transparent corners black, so the corners must be solid.
        expect(alphas, 'corner alpha').to.deep.eq([255, 255, 255, 255])
      })
  })

  // Gap 2: while the order form's script hasn't run, Place order can't be used yet. It is dimmed
  // and shows a turning ring, so it reads as "loading", not as a button that does nothing.
  it('Gap 2: before the form is ready, Place order is dimmed with a turning ring', () => {
    cacheOff(true)
    let block = true
    cy.intercept({ method: 'GET', url: '**/_astro/*.js' }, (req) => (block ? req.destroy() : req.continue()))
    cy.visit('/')
    cy.get('#order').closest('astro-island').should('have.attr', 'ssr')
    cy.get(submit).should('be.disabled')
    cy.get(submit).then(($b) => $b[0].scrollIntoView({ behavior: 'instant', block: 'center' }))
    cy.get(submit).should(($b) => {
      const s = style($b[0])
      expect(s.opacity, 'opacity').to.eq('0.6')
      expect(s.cursor, 'cursor').to.eq('progress')
      const ring = style($b[0], '::before')
      expect(ring.content, 'ring drawn').to.eq('""')
      expect(ring.animationName, 'ring turns').to.eq('btn-spin')
    })

    // Hovering doesn't darken it the way it darkens a working button.
    cy.get(submit).then(($b) => {
      const r = $b[0].getBoundingClientRect()
      const p = toRunner($b[0].ownerDocument.defaultView, r.left + r.width / 2, r.top + r.height / 2)
      return cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y })
    })
    cy.get(submit).should(($b) => {
      expect($b[0].matches(':hover'), 'pointer is over it').to.eq(true)
      // The colour fades over 0.2 s: read it (which starts any fade), wait until no fade is running,
      // then compare, so a fade that hasn't started yet can't pass.
      const bg = style($b[0]).backgroundColor
      expect($b[0].getAnimations().length, 'colour change finished').to.eq(0)
      expect(bg, 'colour on hover').to.eq(INK)
    })
    inOrder('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 0, y: 0 })

    // The ring turns once every 0.8 s. With reduced motion it keeps turning, slowly (once every 6 s),
    // so it still reads as "loading" without the fast motion.
    cy.get(submit).should(($b) => expect(style($b[0], '::before').animationDuration, 'ring speed').to.eq('0.8s'))
    inOrder('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    cy.window().should((win) => expect(win.matchMedia('(prefers-reduced-motion: reduce)').matches, 'reduced motion on').to.eq(true))
    cy.get(submit).should(($b) => {
      const ring = style($b[0], '::before')
      expect(ring.animationName, 'ring with reduced motion').to.eq('btn-spin')
      expect(ring.animationDuration, 'ring speed with reduced motion').to.eq('6s')
    })
    inOrder('Emulation.setEmulatedMedia', { features: [] })

    // Once the script runs, the button looks and works as before.
    cy.then(() => {
      block = false
    })
    cy.visit('/')
    hydrated()
    cy.get(submit).should(($b) => {
      const s = style($b[0])
      expect(s.opacity, 'opacity when ready').to.eq('1')
      expect(s.cursor, 'cursor when ready').to.eq('pointer')
      expect(style($b[0], '::before').content, 'no ring when ready').to.eq('none')
    })
    cacheOff(false)
  })

  // N2: in Windows high-contrast mode the browser paints every border of the ring the same colour, so
  // it becomes a closed circle that reads as an "O". The ring keeps its open side there.
  it('N2: in high-contrast mode the ring keeps its open side', () => {
    cacheOff(true)
    cy.intercept({ method: 'GET', url: '**/_astro/*.js' }, (req) => req.destroy())
    cy.visit('/')
    cy.get('#order').closest('astro-island').should('have.attr', 'ssr')
    cy.get(submit).should('be.disabled')
    inOrder('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value: 'active' }] })
    cy.window().should((win) => expect(win.matchMedia('(forced-colors: active)').matches, 'high contrast on').to.eq(true))
    cy.get(submit).should(($b) => {
      const ring = style($b[0], '::before')
      expect(ring.content, 'ring drawn').to.eq('""')
      expect(ring.forcedColorAdjust, 'ring keeps its own colours').to.eq('none')
      expect(ring.borderRightColor, 'open side').to.eq('rgba(0, 0, 0, 0)')
      expect(ring.borderTopColor, 'drawn side').to.not.eq('rgba(0, 0, 0, 0)')
    })
    inOrder('Emulation.setEmulatedMedia', { features: [] })
    cacheOff(false)
  })

  // N1: with JavaScript off the order form can't work, and the button stays disabled for good. The ring
  // is hidden (it would turn forever), the cursor says the button can't be used, and a note says why.
  // The style sits in a <noscript> in the head, so it only counts when scripts are off.
  it('N1: with scripts off, the ring is hidden, the button reads as unusable and a note explains why', () => {
    cy.request('/')
      .its('body')
      .then((html) => {
        // A parsed document runs no scripts, so it reads <noscript> content the way a browser with scripts off does.
        const doc = new DOMParser().parseFromString(html, 'text/html')
        const css = doc.head.querySelector('noscript > style')
        // Not .to.exist: Cypress reads that as "is it on the page", which a parsed copy's element never is.
        expect(css !== null, 'style for scripts off, in the head').to.eq(true)
        const note = doc.querySelector('#order noscript > .note')
        expect(note?.textContent, 'note in the order section').to.eq('Ordering ahead needs JavaScript turned on.')
        cy.wrap(css.textContent).as('noscriptCss')
      })
    cacheOff(true)
    cy.intercept({ method: 'GET', url: '**/_astro/*.js' }, (req) => req.destroy())
    cy.visit('/')
    cy.get('#order').closest('astro-island').should('have.attr', 'ssr')
    cy.get(submit).should('be.disabled')
    // Put that style in force where it stands in the head, as a browser with scripts off would, so the
    // site's own stylesheet after it can still win where it is stronger.
    cy.get('@noscriptCss').then((text) =>
      cy.document().then((d) => {
        const s = d.createElement('style')
        s.textContent = text
        d.head.querySelector('noscript').replaceWith(s)
      }),
    )
    cy.get(submit).then(($b) => $b[0].scrollIntoView({ behavior: 'instant', block: 'center' }))
    cy.get(submit).then(($b) => {
      const r = $b[0].getBoundingClientRect()
      const p = toRunner($b[0].ownerDocument.defaultView, r.left + r.width / 2, r.top + r.height / 2)
      return cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y })
    })
    cy.get(submit).should(($b) => {
      expect($b[0].matches(':hover'), 'pointer is over it').to.eq(true)
      expect(style($b[0]).cursor, 'cursor').to.eq('not-allowed')
      expect(style($b[0], '::before').display, 'ring').to.eq('none')
    })
    inOrder('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 0, y: 0 })
    cacheOff(false)
  })
})
