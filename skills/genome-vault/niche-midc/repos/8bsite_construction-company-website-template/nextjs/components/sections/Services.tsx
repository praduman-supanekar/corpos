/** services: list of services with duration and starting price beside a sticky photo frame (demo: kitchens, bathrooms, lofts, extensions, restoration) (animation: scene:services-index) */
export default function Services() {
  return (
    <section id="services" className="l-grid" data-8b-section="services" aria-labelledby="services-title">
      <div className="services__head">
        <h2 id="services-title" className="m-text-3" data-8b-motion="rise" data-8b-enter="92%">Five kinds of job, one way of working</h2>
        <p className="m-text-5"><span className="chapter m-text-8"><span className="chapter__num">02</span><span className="chapter__label">( Services )</span></span>We only take on what our own crew can build well, start to finish.</p>
      </div>
      <div className="services__frame" data-8b-items=":scope > img" data-8b-fixed="5">
        <img src="https://images.unsplash.com/photo-1638541363822-6f4c189b5cf7?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8OHx8bW9kZXJuJTIwa2l0Y2hlbiUyMGludGVyaW9yJTIwd2hpdGV8ZW58MXwwfHx8MTc5MTM2NTgyMHww&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=840&amp;q=60" width="1600" height="1067" alt="A white kitchen with flat cabinets, a stone worktop and steel appliances" loading="lazy" />
        {" "}
        <img src="https://images.unsplash.com/photo-1691036365036-71da57ac5919?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8Nnx8YmF0aHJvb20lMjB0aWxlcyUyMGludGVyaW9yfGVufDF8MXx8fDE3OTEzNjU4MjF8MA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=570&amp;q=60" width="1600" height="2000" alt="A narrow bathroom with plaster-pink walls, a ribbed door and black fittings" loading="lazy" />
        {" "}
        <img src="https://images.unsplash.com/photo-1723257124316-e1795861c8c8?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8MXx8bG9mdCUyMGNvbnZlcnNpb24lMjBiZWRyb29tfGVufDF8MHx8fDE3OTEzNjU4NDZ8MA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=840&amp;q=60" width="1600" height="1067" alt="An attic bedroom under a sloping ceiling with a skylight" loading="lazy" />
        {" "}
        <img src="https://images.unsplash.com/photo-1754063257992-bb9eabdbdd86?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8Mnx8Z2xhc3MlMjByZWFyJTIwZXh0ZW5zaW9uJTIwaG91c2V8ZW58MXwwfHx8MTc5MTM2NTgyMnww&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=710&amp;q=60" width="1600" height="1272" alt="A white rear extension with wide glass doors on to a paved yard" loading="lazy" />
        {" "}
        <img src="https://images.unsplash.com/photo-1556971014-c739dd2a762f?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8OHx8YnJvd25zdG9uZSUyMGludGVyaW9yJTIwc3RhaXJjYXNlfGVufDF8MXx8fDE3OTEzNjU4MjN8MA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=570&amp;q=60" width="1600" height="2133" alt="A restored curved staircase with a dark green wall and a tall window" loading="lazy" />
      </div>
      <ul className="services__list" data-8b-items=":scope > li">
        <li className="svc">
          <h3 className="m-text-7">Kitchens</h3>
          <p className="m-text">Layouts that move plumbing and walls, not just doors. Cabinetry made in our own shop in Gowanus.</p>
          <p className="svc__meta m-text-8">
            <span>8–12 weeks</span>
            <span>From $68,000</span>
          </p>
        </li>
        <li className="svc">
          <h3 className="m-text-7">Bathrooms</h3>
          <p className="m-text">Waterproofed to the studs, tiled by the same two people every time, with heated floors as standard.</p>
          <p className="svc__meta m-text-8">
            <span>4–6 weeks</span>
            <span>From $34,000</span>
          </p>
        </li>
        <li className="svc">
          <h3 className="m-text-7">Lofts</h3>
          <p className="m-text">Attic and top-floor conversions with dormers, skylights and a stair that meets code without eating a bedroom.</p>
          <p className="svc__meta m-text-8">
            <span>10–14 weeks</span>
            <span>From $95,000</span>
          </p>
        </li>
        <li className="svc">
          <h3 className="m-text-7">Rear extensions</h3>
          <p className="m-text">One- and two-storey additions with steel, glazing and every permit filed and followed by us.</p>
          <p className="svc__meta m-text-8">
            <span>16–24 weeks</span>
            <span>From $180,000</span>
          </p>
        </li>
        <li className="svc">
          <h3 className="m-text-7">Restoration</h3>
          <p className="m-text">Brownstone and frame-house repair: plaster, stairs, sash windows and cornices, kept rather than replaced.</p>
          <p className="svc__meta m-text-8">
            <span>Length set by the survey</span>
            <span>Priced per room</span>
          </p>
        </li>
      </ul>
    </section>
  );
}
