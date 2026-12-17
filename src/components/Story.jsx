// `roast` and `pourOver` are the sized copies of the two photos, passed in from index.astro.
// Shown widths: the whole column on phones; above 860 px the first and third columns of the
// 1fr 1fr 0.8fr grid, about 36% and 29% of the screen, at most about 480 and 390 px.
export default function Story({ roast, pourOver }) {
  return (
    <section className="story" id="story" aria-labelledby="story-h">
      <figure className="story-pic">
        <img
          src={roast.src}
          srcSet={roast.srcSet}
          sizes="(max-width: 860px) calc(100vw - 40px), min(36vw, 480px)"
          width={roast.width}
          height={roast.height}
          alt="Coffee beans turning in a roaster's cooling tray"
          loading="lazy"
          decoding="async"
        />
      </figure>
      <div className="story-text">
        <h2 id="story-h">Roasted on Mondays</h2>
        <p>
          Every Monday the shop smells like a bakery. We roast one small batch from Benguet and one from Sagada, rest
          them a day, and brew them all week. When a batch runs out, it's gone until the next Monday.
        </p>
        <p>We buy straight from two farming families we visit every harvest, and pay before the beans leave the mountain.</p>
      </div>
      <figure className="story-pic story-pic-2">
        <img
          src={pourOver.src}
          srcSet={pourOver.srcSet}
          sizes="(max-width: 860px) calc(100vw - 40px), min(29vw, 390px)"
          width={pourOver.width}
          height={pourOver.height}
          alt="Hot water poured over coffee grounds in a paper filter"
          loading="lazy"
          decoding="async"
        />
      </figure>
    </section>
  )
}
