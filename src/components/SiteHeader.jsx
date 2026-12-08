// `home` is '' on the home page, so the links jump within it, and '/' on other pages
// (the 404), so they lead back to the home page's sections.
export default function SiteHeader({ home = '' }) {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>

      <p className="concept-bar">
        Concept site: Kapé Tala is a made-up café. Designed and built by <a href="https://github.com/JaiLeonor">Jairus Leonor</a>.
      </p>

      <header className="site-head">
        <a className="logo" href={home || '#top'}>Kapé Tala</a>
        <nav aria-label="Main">
          <ul className="nav">
            <li><a href={`${home}#menu`}>Menu</a></li>
            <li><a href={`${home}#order`}>Order</a></li>
            <li><a href={`${home}#visit`}>Visit</a></li>
            <li><a href={`${home}#story`}>Story</a></li>
          </ul>
        </nav>
        <a className="btn btn-small" href={`${home}#order`}>Order ahead</a>
      </header>
    </>
  )
}
