import Wall from '@/components/ui/Wall';

/** opening: first screen: headline, lead, two buttons and a wall of grey blocks; second screen: room photo with a statement panel and three facts (animation: scene:opening) */
export default function Opening() {
  return (
    <section id="opening" data-8b-section="opening" aria-labelledby="opening-title">
      <div className="opening__room">
        <img src="https://images.unsplash.com/photo-1666585607888-3f6fe0b323d8?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8Mnx8YXJjaGl0ZWN0JTIwZGVzaWduZWQlMjBob21lJTIwaW50ZXJpb3J8ZW58MXwwfHx8MTc5MTM2ODA3N3ww&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=1600&amp;q=60" width="1600" height="1067" alt="A renovated open-plan living room with a long window over the city" fetchPriority="high" />
      </div>
      <div className="opening__first">
        <div className="opening__ground" aria-hidden="true" />
        <div className="opening__copy">
          <h1 id="opening-title" className="m-text-2 opening__title"><span className="opening__line">Homes rebuilt</span> <span className="opening__line">in the right</span> <span className="opening__line">order.</span></h1>
          <div>
            <p className="m-text-5 opening__lead"><span className="opening__tag m-text-8">( Ashlar Build )</span>Kitchens, baths, lofts and rear extensions across Brooklyn since 2009. We measure first, price it once and build in the order a house is built.</p>
            <div className="opening__actions">
              <a className="m-btn" href="#contact">
                <span className="m-btn__label">Book a site visit</span>
              </a>
              {" "}
              <a className="m-link" href="#work">See finished rooms</a>
            </div>
          </div>
        </div>
        <Wall>
          <div className="wall__joints" />
          <div className="wall__course">
            <span className="wall__block wall__block--b">
              <i />
            </span>
            <span className="wall__block wall__block--a">
              <i />
            </span>
            <span className="wall__block wall__block--b">
              <i />
            </span>
          </div>
          <div className="wall__course">
            <span className="wall__block wall__block--half wall__block--a">
              <i />
            </span>
            <span className="wall__block wall__block--c">
              <i />
            </span>
            <span className="wall__block wall__block--b">
              <i />
            </span>
            <span className="wall__block wall__block--half wall__block--a">
              <i />
            </span>
          </div>
          <div className="wall__course">
            <span className="wall__block wall__block--c">
              <i />
            </span>
            <span className="wall__block wall__block--b wall__block--loose">
              <i />
            </span>
            <span className="wall__block wall__block--d">
              <i />
            </span>
          </div>
          <div className="wall__course">
            <span className="wall__block wall__block--half wall__block--d">
              <i />
            </span>
            <span className="wall__block wall__block--e">
              <i />
            </span>
            <span className="wall__block wall__block--c">
              <i />
            </span>
            <span className="wall__block wall__block--half wall__block--e">
              <i />
            </span>
          </div>
          <div className="wall__course">
            <span className="wall__block wall__block--e">
              <i />
            </span>
            <span className="wall__block wall__block--d">
              <i />
            </span>
            <span className="wall__block wall__block--e">
              <i />
            </span>
          </div>
          <div className="wall__scan">
            <span className="wall__level" />
          </div>
        </Wall>
      </div>
      <div className="opening__second">
        <div className="opening__panel">
          <h2 className="m-text-3 opening__statement">Fourteen builders, one house at a time.</h2>
          <p className="m-text"><span className="chapter m-text-8"><span className="chapter__num">01</span><span className="chapter__label">( Practice )</span></span>We are a general contractor with our own carpenters, electricians and plumbers on payroll. The person who measures your house runs the site and hands you the keys.</p>
          <ul className="opening__facts m-text-8">
            <li>Licensed home improvement contractor, New York City</li>
            <li>Most jobs between six and twenty weeks</li>
            <li>Based in Brooklyn since 2009</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
