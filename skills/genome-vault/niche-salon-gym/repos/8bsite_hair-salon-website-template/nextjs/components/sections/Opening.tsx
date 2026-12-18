/** opening: red first screen: statement "We start with the grey", paragraph, Book a chair button, a copper hair photo and two undertone badges (animation: scene:opening) */
export default function Opening() {
  return (
    <section id="opening" className="opening" data-8b-section="opening" aria-labelledby="opening-title">
      <div className="opening__screen opening__screen--2">
        <h1 className="m-text-2 opening__statement" id="opening-title">We start with the grey</h1>
        <div className="opening__body">
          <p className="m-text opening__para">Every head carries an undertone — warm, cool, or somewhere loud in between. Before we mix a single gram we sit you at the window and read it in daylight: roots, ends, skin, the box dye from 2019. Then we choose a colour that belongs to you rather than to this season.</p>
          <div className="opening__actions">
            <a className="m-btn-3" href="#contact">
              <span className="m-btn-3__label">Book a chair</span>
            </a>
          </div>
        </div>
        <figure className="opening__close">
          <img fetchPriority="high" src="https://images.unsplash.com/photo-1595966211451-135760c0e4b6?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8MTF8fGR5ZWQlMjBoYWlyJTIwY2xvc2UlMjB1cHxlbnwxfDF8fHwxNzkxMzgxMjA5fDA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=570&amp;q=60" width="1600" height="2400" alt="Close-up of copper hair strands lit against a soft pink light" />
        </figure>
        <dl className="opening__tones">
          <div className="opening__tone">
            <dt className="m-badge">Warm</dt>
            <dd className="m-text">Copper, rust, cherry, honey — for skin with gold in it.</dd>
          </div>
          <div className="opening__tone">
            <dt className="m-badge-2">Cool</dt>
            <dd className="m-text">Ash, violet, ice, ink — for skin with pink or blue in it.</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
