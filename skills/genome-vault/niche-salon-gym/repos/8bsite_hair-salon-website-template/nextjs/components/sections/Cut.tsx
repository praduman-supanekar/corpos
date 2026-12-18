/** cut: "Cut dry. Cut once." heading over one photo sliced by a red line, then four cuts with prices (demo: blunt bob, shag, crop, fringe) (animation: scene:cut) */
export default function Cut() {
  return (
    <section id="cut" className="cut" data-8b-section="cut" aria-labelledby="cut-title">
      <div className="cut__stage">
        <div className="cut__half cut__half--top">
          <img src="https://images.unsplash.com/photo-1678199606078-2c4ae58434eb?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8MTF8fHBsYXRpbnVtJTIwYmxvbmRlJTIwc2hvcnQlMjBoYWlyfGVufDF8MXx8fDE3OTEzODEyMzZ8MA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=600&amp;q=60" width="1600" height="2388" alt="A woman with a platinum blunt bob whose hemline sits exactly at her jaw" loading="lazy" />
        </div>
        <div className="cut__half cut__half--bottom" aria-hidden="true">
          <img src="https://images.unsplash.com/photo-1678199606078-2c4ae58434eb?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8MTF8fHBsYXRpbnVtJTIwYmxvbmRlJTIwc2hvcnQlMjBoYWlyfGVufDF8MXx8fDE3OTEzODEyMzZ8MA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=600&amp;q=60" width="1600" height="2388" alt="" loading="lazy" />
        </div>
        <h2 className="m-text-2 cut__title" id="cut-title"><span className="cut__line cut__line--1">Cut dry.</span> <span className="cut__line cut__line--2">Cut once.</span></h2>
        {" "}
        <span className="cut__rule" aria-hidden="true" />
      </div>
      <div className="cut__body">
        <p className="m-text-4 cut__lede">We cut your hair dry, the way it actually lives — no surprises when it dries at home. One clean line, checked in daylight, and we put the scissors down.</p>
        <ul className="cut__list" data-8b-items=":scope > .cut__item">
          <li className="cut__item">
            <h3 className="m-text-5">The blunt bob</h3>
            <p className="m-text-5">£68</p>
            <p className="m-text">One hard line at the jaw or the collarbone, finished with the razor's edge.</p>
          </li>
          <li className="cut__item">
            <h3 className="m-text-5">The shag</h3>
            <p className="m-text-5">£72</p>
            <p className="m-text">Layers cut into the dry shape, so the movement is there without product.</p>
          </li>
          <li className="cut__item">
            <h3 className="m-text-5">The crop</h3>
            <p className="m-text-5">£42</p>
            <p className="m-text">Clipper and scissor work for short hair, bleached buzz cuts included.</p>
          </li>
          <li className="cut__item">
            <h3 className="m-text-5">The fringe</h3>
            <p className="m-text-5">£18</p>
            <p className="m-text">A ten-minute trim between appointments. Walk-ins welcome before noon.</p>
          </li>
        </ul>
      </div>
    </section>
  );
}
