/** survey: how quoting works: a measured photo with red dimension lines and four numbered notes */
export default function Survey() {
  return (
    <section id="survey" className="l-grid" data-8b-section="survey" aria-labelledby="survey-title">
      <div className="survey__head">
        <h2 id="survey-title" className="m-text-3" data-8b-motion="rise" data-8b-enter="92%">A fixed price, from a measured survey.</h2>
        <p className="survey__intro m-text-5" data-8b-motion="rise" data-8b-enter="92%"><span className="chapter m-text-8"><span className="chapter__num">03</span><span className="chapter__label">( Survey )</span></span>Before we quote, two of us spend half a day in your house. What follows is a drawing, a schedule and one number.</p>
      </div>
      <figure className="survey__drawing">
        <div className="survey__zone">
          <span className="survey__x survey__x--tl" aria-hidden="true" />
          {" "}
          <span className="survey__x survey__x--tr" aria-hidden="true" />
          {" "}
          <span className="survey__x survey__x--bl" aria-hidden="true" />
          {" "}
          <span className="survey__x survey__x--br" aria-hidden="true" />
          {" "}
          <div className="m-dim survey__width" data-8b-motion="measure" data-8b-enter="86%">
            <span className="m-dim__line" />
            <span className="m-dim__label">Width 15′ 10″</span>
          </div>
          <div className="m-dim-2 survey__height" data-8b-motion="measure" data-8b-enter="86%">
            <span className="m-dim-2__line" />
            <span className="m-dim-2__label">Height 9′ 8″</span>
          </div>
          <div className="survey__photo" data-8b-motion="frame">
            <img src="https://images.unsplash.com/photo-1656733911001-16912b79d2bf?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8Nnx8aG91c2UlMjByZW5vdmF0aW9uJTIwaW50ZXJpb3IlMjBndXR0ZWR8ZW58MXwwfHx8MTc5MTM2NTg0N3ww&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=990&amp;q=60" width="1600" height="1069" alt="A parlour floor stripped back to its joists and old brick before the work begins" loading="lazy" />
          </div>
        </div>
        <figcaption className="m-text-8">( Parlour floor, Clinton Hill — the day of the survey )</figcaption>
      </figure>
      <ol className="survey__notes" data-8b-items=":scope > li">
        <li data-8b-motion="rise" data-8b-enter="92%">
          <p className="note__label m-text-8">
            <span>01</span>
            <span>( Measure )</span>
          </p>
          <p className="m-text">Every wall, opening and floor level, drawn to the quarter inch and sent to you as a PDF.</p>
        </li>
        <li data-8b-motion="rise" data-8b-enter="92%">
          <p className="note__label m-text-8">
            <span>02</span>
            <span>( Open up )</span>
          </p>
          <p className="m-text">With your permission we lift a board or two: joists and wiring decide the price, not guesses.</p>
        </li>
        <li data-8b-motion="rise" data-8b-enter="92%">
          <p className="note__label m-text-8">
            <span>03</span>
            <span>( Price )</span>
          </p>
          <p className="m-text">One number per room, itemised and valid for sixty days. Changes are priced before they are built.</p>
        </li>
        <li data-8b-motion="rise" data-8b-enter="92%">
          <p className="note__label m-text-8">
            <span>04</span>
            <span>( Cost )</span>
          </p>
          <p className="m-text">The survey costs $450 and comes off the job if you go ahead with us.</p>
        </li>
      </ol>
    </section>
  );
}
