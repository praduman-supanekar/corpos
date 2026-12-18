/** opening: one big rounded coral panel: a heading in two voices, a paragraph, six badges, a valuation button and a photo of an old jewellery box with a caption pill (animation: scene:opening) */
export default function Opening() {
  return (
    <section id="opening" data-8b-section="opening" aria-labelledby="opening-title">
      <div className="op__two">
        <div className="m-surface-3 op__panel">
          <div className="op__panel-copy">
            <h1 className="m-text-2" id="opening-title"><span>Every Drawer Holds A Ring</span> <span className="m-text-4">Waiting To Be Made.</span></h1>
            <p className="m-text">Bring what you no longer wear — in a pocket, a pouch or a biscuit tin. We test each piece in front of you, weigh it, and tell you what it could become and what it is worth. The valuation is free and nothing leaves your sight.</p>
            <ul className="op__bring" data-8b-items=":scope > li" aria-label="What to bring">
              <li className="m-badge">Wedding bands</li>
              <li className="m-badge">Broken chains</li>
              <li className="m-badge">Single earrings</li>
              <li className="m-badge">Signet rings</li>
              <li className="m-badge">Old sovereigns</li>
              <li className="m-badge">Charms &amp; lockets</li>
            </ul>
            <div>
              <a className="m-btn-3" href="#contact">
                <span className="m-btn-3__label">Book A Free Valuation</span>
                <span className="m-btn-3__neck" aria-hidden="true" />
                <span className="m-btn-3__orb" aria-hidden="true">
                  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M4 10h12M11 5l5 5-5 5" />
                  </svg>
                </span>
              </a>
            </div>
          </div>
          <div className="op__drawer">
            <figure className="m-photo-2 op__circle">
              <img fetchPriority="high" src="https://images.unsplash.com/photo-1775135946288-ab8f63edff52?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8Nnx8cGVhcmwlMjBlYXJyaW5ncyUyMHBpbmt8ZW58MXwwfHx8MTc5MTQwNzc0M3ww&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=680&amp;q=60" alt="An open jewellery box of old gold earrings, pearls and brooches" width="1600" height="1200" />
            </figure>
            <div className="m-fuse op__caption">
              <span className="m-fuse__orb" aria-hidden="true">
                <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="10" cy="10" r="7.5" />
                  <path d="M10 5.5V10l3 2" />
                </svg>
              </span>
              <span className="m-fuse__neck" aria-hidden="true" />
              <span className="m-fuse__pill">Valued in about twenty minutes</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
