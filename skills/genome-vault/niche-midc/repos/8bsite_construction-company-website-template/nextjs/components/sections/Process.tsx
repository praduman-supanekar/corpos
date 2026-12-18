/** process: five work stages laid as blocks of a wall, each with a week range (animation: scene:process-courses) */
export default function Process() {
  return (
    <section id="process" data-8b-section="process" aria-labelledby="process-title">
      <div className="process__stage">
        <div className="process__head l-grid">
          <h2 id="process-title" className="m-text-3" data-8b-motion="rise" data-8b-enter="92%">Built in the order a house is built</h2>
          <p className="process__intro m-text-5" data-8b-motion="rise" data-8b-enter="92%"><span className="chapter m-text-8"><span className="chapter__num">06</span><span className="chapter__label">( Order of work )</span></span>Every job runs the same five stages. You get the schedule on day one and photos every Friday.</p>
        </div>
        <ol className="process__wall" data-8b-items=":scope > .step" data-8b-fixed="5">
          <li className="step m-surface">
            <span className="step__num m-text-4">01</span>
            <h3 className="m-text-7">Survey</h3>
            <p className="m-text">Measured drawings, opening up, one fixed number.</p>
            <p className="step__when m-text-4">Week 0</p>
          </li>
          <li className="step m-surface-3">
            <span className="step__num m-text-4">02</span>
            <h3 className="m-text-7">Strip-out</h3>
            <p className="m-text">Protection first, then everything we said would go, and nothing else.</p>
            <p className="step__when m-text-4">Week 1</p>
          </li>
          <li className="step-blank" aria-hidden="true" />
          <li className="step m-surface-4">
            <span className="step__num m-text-4">03</span>
            <h3 className="m-text-7">Structure</h3>
            <p className="m-text">Steel, joists and walls, checked by the engineer before we close them up.</p>
            <p className="step__when m-text-4">Weeks 2–5</p>
          </li>
          <li className="step-blank" aria-hidden="true" />
          <li className="step m-surface-2">
            <span className="step__num m-text-4">04</span>
            <h3 className="m-text-7">Services</h3>
            <p className="m-text">Our own electricians and plumbers rough in, then the city inspects.</p>
            <p className="step__when m-text-4">Weeks 4–7</p>
          </li>
          <li className="step m-surface">
            <span className="step__num m-text-4">05</span>
            <h3 className="m-text-7">Finish</h3>
            <p className="m-text">Plaster, floors, joinery and paint, then a snag list closed before the last invoice.</p>
            <p className="step__when m-text-4">Weeks 7–12</p>
          </li>
        </ol>
      </div>
    </section>
  );
}
