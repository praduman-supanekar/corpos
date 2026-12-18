import type { CSSProperties } from 'react';

/** transform: transformation days: a spray-painted word "Louder" across the width above a portrait, a short pitch, a from-price with deposit and a button (animation: scene:transform) */
export default function Transform() {
  return (
    <section id="transform" className="transform" data-8b-section="transform" aria-labelledby="transform-title">
      <div className="transform__stage">
        <p className="m-text-2 transform__spray" aria-hidden="true" style={{ '--len': "6" } as CSSProperties}>Louder</p>
        <figure className="transform__photo">
          <img src="https://images.unsplash.com/photo-1600456553180-755a72445743?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8MTJ8fGJsZWFjaGVkJTIwYnV6eiUyMGN1dHxlbnwxfDF8fHwxNzkxMzgxMjM3fDA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=330&amp;q=60" width="1600" height="2000" alt="A woman with a freshly shaved head and teal eye make-up against a yellow wall" loading="lazy" />
        </figure>
      </div>
      <div className="transform__body">
        <h2 className="m-text-2 transform__title" id="transform-title">Transformation days</h2>
        <div className="transform__copy">
          <p className="m-text-4">Box black to platinum. Brunette to violet. Grown-out to buzz.</p>
          <p className="m-text">Big changes take an afternoon, not a lunch break. One stylist, one chair, five hours, lunch brought in — and a gloss two weeks later, on us.</p>
          <p className="m-text-5 transform__price">From £320 · £60 deposit</p>
          {" "}
          <a className="m-btn" href="#contact">
            <span className="m-btn__label">Plan a transformation</span>
          </a>
        </div>
      </div>
    </section>
  );
}
