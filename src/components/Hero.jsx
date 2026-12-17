// The first screen. `children` is the live opening status, and `photo` the sized copies of the
// photo (src, srcSet, width, height), both passed in from index.astro.
export default function Hero({ children, photo }) {
  return (
    <section className="hero">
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
        {/* The largest thing on the first screen, so it's fetched first. Shown width: the whole
            column on phones; above 860 px the photo column is about 41% of the screen, at most
            about 620 px once the content stops at 1,440 px. */}
        <img
          src={photo.src}
          srcSet={photo.srcSet}
          sizes="(max-width: 860px) calc(100vw - 40px), min(41vw, 620px)"
          width={photo.width}
          height={photo.height}
          alt="A barista pouring milk into a latte, making a leaf pattern"
          fetchPriority="high"
        />
      </figure>
    </section>
  )
}
