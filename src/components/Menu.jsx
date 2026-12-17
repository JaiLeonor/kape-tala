import { Fragment } from 'react'
import { MENU } from '../data/menu.js'
import { peso } from '../lib/format.js'

// `photo` is the sized copies of the ensaymada photo, passed in from index.astro.
export default function Menu({ photo }) {
  return (
    <section className="menu" id="menu" aria-labelledby="menu-h">
      <div className="section-head">
        <h2 id="menu-h">This week</h2>
        <p>Brewed from the Monday roast. Prices include everything; no service charge.</p>
      </div>
      <div className="menu-groups">
        {MENU.map((column) => (
          <div className="menu-group" key={column[0].title}>
            {column.map((group) => (
              <Fragment key={group.title}>
                <h3>{group.title}</h3>
                <ul>
                  {group.items.map((item) => (
                    <li key={item.id}>
                      <span className="m-name">{item.name}</span>
                      <span className="m-price">{peso(item.price)}</span>
                      <span className="m-desc">{item.desc}</span>
                    </li>
                  ))}
                </ul>
              </Fragment>
            ))}
          </div>
        ))}
        <figure className="menu-pic">
          {/* Shown width: the whole column on phones; above 860 px the third menu column, about
              31% of the screen and at most about 420 px. */}
          <img
            src={photo.src}
            srcSet={photo.srcSet}
            sizes="(max-width: 860px) calc(100vw - 40px), min(31vw, 420px)"
            width={photo.width}
            height={photo.height}
            alt="Two sugar-topped ensaymada on a white plate"
            loading="lazy"
            decoding="async"
          />
        </figure>
      </div>
    </section>
  )
}
