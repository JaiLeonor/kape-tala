// Address, directions and the map. `children` is the hours table, passed in from index.astro.
export default function Visit({ children }) {
  return (
    <section className="visit" id="visit" aria-labelledby="visit-h">
      <div className="visit-text">
        <h2 id="visit-h">Come by</h2>
        <p className="address">
          Upper Session Road, Baguio City<br />
          <span className="muted">Sample address for this concept</span>
        </p>
        <p>A short walk up from the Session Road jeepney stops. Street parking after 6 pm; bikes inside by the counter.</p>
        {children}
      </div>
      <div className="map">
        <iframe
          title="Map of Session Road, Baguio City"
          src="https://www.openstreetmap.org/export/embed.html?bbox=120.5925%2C16.4080%2C120.6025%2C16.4160&layer=mapnik"
          loading="lazy"
        />
        <a className="map-link" href="https://www.openstreetmap.org/?mlat=16.412&mlon=120.5975#map=17/16.412/120.5975">Open the map</a>
      </div>
    </section>
  )
}
