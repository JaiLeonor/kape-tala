export default function SiteHeader() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>

      <p className="concept-bar">
        Concept site: Kapé Tala is a made-up café. Designed and built by <a href="https://github.com/JaiLeonor">Jairus Leonor</a>.
      </p>

      <header className="site-head">
        <a className="logo" href="#top">Kapé Tala</a>
        <nav aria-label="Main">
          <ul className="nav">
            <li><a href="#menu">Menu</a></li>
            <li><a href="#order">Order</a></li>
            <li><a href="#visit">Visit</a></li>
            <li><a href="#story">Story</a></li>
          </ul>
        </nav>
        <a className="btn btn-small" href="#order">Order ahead</a>
      </header>
    </>
  )
}
