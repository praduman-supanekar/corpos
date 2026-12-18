import type { CSSProperties } from 'react';

/** promise: guarantees: one huge condensed word and three written promises (animation: scene:promise-stack) */
export default function Promise() {
  return (
    <section id="promise" data-8b-section="promise" aria-labelledby="promise-title">
      <div className="promise__type">
        <span className="promise__copy m-text-6" style={{ '--len': "5" } as CSSProperties} aria-hidden="true">Fixed</span>
        {" "}
        <span className="promise__copy m-text-6" style={{ '--len': "5" } as CSSProperties} aria-hidden="true">Fixed</span>
        {" "}
        <span className="promise__copy m-text-6" style={{ '--len': "5" } as CSSProperties} aria-hidden="true">Fixed</span>
        {" "}
        <span className="promise__copy m-text-6" style={{ '--len': "5" } as CSSProperties} aria-hidden="true">Fixed</span>
        {" "}
        <h2 id="promise-title" className="promise__word m-text-6" style={{ '--len': "5" } as CSSProperties}>Fixed</h2>
      </div>
      <div className="promise__body l-grid">
        <p className="promise__intro m-text-5"><span className="chapter m-text-8"><span className="chapter__num">07</span><span className="chapter__label">( Promise )</span></span>Three things we put in writing and sign with the contract.</p>
        <ul className="promise__list" data-8b-items=":scope > li">
          <li>
            <span className="promise__rule" aria-hidden="true" />
            <h3 className="m-text-7">Fixed price</h3>
            <p className="m-text">The number on your survey is the number on the last invoice, unless you change the plan.</p>
          </li>
          <li>
            <span className="promise__rule" aria-hidden="true" />
            <h3 className="m-text-7">Fixed date</h3>
            <p className="m-text">You get a handover date before we start. If we miss it, we pay you $250 for every working day.</p>
          </li>
          <li>
            <span className="promise__rule" aria-hidden="true" />
            <h3 className="m-text-7">Ten years</h3>
            <p className="m-text">Structure and waterproofing are guaranteed for ten years, and the guarantee moves with the house if you sell.</p>
          </li>
        </ul>
      </div>
    </section>
  );
}
