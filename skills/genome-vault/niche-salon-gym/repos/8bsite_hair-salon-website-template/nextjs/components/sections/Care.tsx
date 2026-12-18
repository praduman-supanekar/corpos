/** care: aftercare strip held on screen: a marker walks along a copper hair photo from day 0 to week 6 while the colour fades and a gloss brings it back (animation: scene:care) */
export default function Care() {
  return (
    <section id="care" className="care" data-8b-section="care" aria-labelledby="care-title">
      <div className="care__stage">
        <div className="care__head">
          <h2 className="m-text-2 care__title" id="care-title">Keep it loud</h2>
          <p className="m-text-4 care__lede">Vivid colour fades. How fast is up to you: six weeks, five rules, one gloss.</p>
        </div>
        <div className="care__strip">
          <figure className="care__photo">
            <img src="https://images.unsplash.com/photo-1620939391272-b03c1ccdd10c?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8MTB8fGNvcHBlciUyMGhhaXIlMjBwb3J0cmFpdHxlbnwxfDF8fHwxNzkxMzgxMjA4fDA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=1210&amp;q=60" width="1600" height="2400" alt="Close-up of glossy copper curls" loading="lazy" />
          </figure>
          {" "}
          <span className="care__marker" aria-hidden="true" />
        </div>
        <ol className="care__rules" data-8b-items=":scope > .care__rule" data-8b-fixed="5">
          <li className="care__rule">
            <p className="m-text-3 care__week">Day 0</p>
            <p className="m-text">Leave it 72 hours before the first wash.</p>
          </li>
          <li className="care__rule">
            <p className="m-text-3 care__week">Week 1</p>
            <p className="m-text">Wash cool, and half as often as you think.</p>
          </li>
          <li className="care__rule">
            <p className="m-text-3 care__week">Week 2</p>
            <p className="m-text">Sulphate-free shampoo only — we write down which.</p>
          </li>
          <li className="care__rule">
            <p className="m-text-3 care__week">Week 4</p>
            <p className="m-text">Heat protection every time, no exceptions.</p>
          </li>
          <li className="care__rule">
            <p className="m-text-3 care__week">Week 6</p>
            <p className="m-text">Book the twenty-minute gloss. It puts the colour back.</p>
            <span className="m-badge-3 care__badge">Colour back</span>
          </li>
        </ol>
      </div>
    </section>
  );
}
