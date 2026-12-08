// The first screen. `children` is the live opening status, passed in from index.astro.
export default function Hero({ children }) {
  return (
    <section className="hero" id="top">
      <div className="hero-copy">
        <h1>Slow coffee, early mornings.</h1>
        <p className="lead">Single-origin beans from Benguet and Sagada, roasted in small batches every Monday.</p>
        <div className="hero-actions">
          <a className="btn" href="#menu">See the menu</a>
          <a className="btn btn-ghost" href="#order">Order ahead</a>
        </div>
        {children}
      </div>
      <figure className="hero-pic">
        <img
          src="/img/latte-art-3.jpg"
          width="1920"
          height="1277"
          alt="A barista pouring milk into a latte, making a leaf pattern"
          fetchPriority="high"
        />
      </figure>
    </section>
  )
}
