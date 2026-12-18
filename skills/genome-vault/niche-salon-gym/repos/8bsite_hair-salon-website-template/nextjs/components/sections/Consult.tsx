import type { CSSProperties } from 'react';

/** consult: free daylight consultation: photo, three numbered steps and an example formula card */
export default function Consult() {
  return (
    <section id="consult" className="consult" data-8b-section="consult" aria-labelledby="consult-title">
      <figure className="consult__photo" data-8b-motion="tear">
        <img src="https://images.unsplash.com/photo-1617311454806-1b8b2b8af811?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8OHx8aGFpciUyMGNvbG9yaXN0JTIwZm9pbHN8ZW58MXwwfHx8MTc5MTM4MTI2Nnww&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=990&amp;q=60" width="1600" height="1200" alt="A woman with long highlighted hair turned towards a white wall in soft daylight" loading="lazy" />
      </figure>
      <div className="consult__body">
        <h2 className="m-text-2 consult__title" id="consult-title">Fifteen minutes at the window</h2>
        <p className="m-text-4 consult__lede">Every first appointment starts with a free consultation in daylight. No mixing bowl comes out until we agree.</p>
        <ol className="consult__steps" data-8b-items=":scope > .consult__step">
          <li className="consult__step">
            <span className="m-text-5 consult__num">1</span>
            <h3 className="m-text-5">Daylight read</h3>
            <p className="m-text">Roots, ends and skin by the window, never under salon bulbs.</p>
          </li>
          <li className="consult__step">
            <span className="m-text-5 consult__num">2</span>
            <h3 className="m-text-5">Strand test</h3>
            <p className="m-text">One strand mixed and timed first, so the result is a fact rather than a guess.</p>
          </li>
          <li className="consult__step">
            <span className="m-text-5 consult__num">3</span>
            <h3 className="m-text-5">Your formula, written</h3>
            <p className="m-text">You take the card home. Any colourist, anywhere, can repeat it.</p>
          </li>
        </ol>
      </div>
      <aside className="m-surface consult__card" data-8b-motion="stamp" aria-label="An example formula card" style={{ '--stamp-rotate-to': "-3deg" } as CSSProperties} data-8b-enter="90%">
        <p className="m-text-3">Formula card · R. Ahmed · 14 March</p>
        <dl className="consult__formula">
          <div>
            <dt className="m-text-3">Base</dt>
            <dd className="m-text-5">6.4 copper</dd>
          </div>
          <div>
            <dt className="m-text-3">Lift</dt>
            <dd className="m-text-5">20 vol · 30 min</dd>
          </div>
          <div>
            <dt className="m-text-3">Toner</dt>
            <dd className="m-text-5">0.34 · 10 min</dd>
          </div>
          <div>
            <dt className="m-text-3">Gloss</dt>
            <dd className="m-text-5">Every 6 weeks</dd>
          </div>
        </dl>
      </aside>
    </section>
  );
}
