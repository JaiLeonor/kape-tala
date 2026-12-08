export default function Story() {
  return (
    <section className="story" id="story" aria-labelledby="story-h">
      <figure className="story-pic">
        <img
          src="/img/fresh-coffee-beans-roasting-machine.webp"
          width="1024"
          height="768"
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
          src="/img/manual-drip-pour-over-coffee.jpg"
          width="1920"
          height="1278"
          alt="Hot water poured over coffee grounds in a paper filter"
          loading="lazy"
          decoding="async"
        />
      </figure>
    </section>
  )
}
