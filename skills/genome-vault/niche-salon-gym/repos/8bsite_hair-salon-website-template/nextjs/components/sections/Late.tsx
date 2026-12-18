import type { CSSProperties } from 'react';

/** late: night scene held on screen: a neon photo seen through the letters of the word "Late", then the Thursday late opening and a button (animation: scene:late) */
export default function Late() {
  return (
    <section id="late" className="late" data-8b-section="late" aria-labelledby="late-title">
      <div className="late__track">
        <div className="late__stage">
          <figure className="late__photo">
            <img src="https://images.unsplash.com/photo-1580975916115-b587adeebc22?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8NHx8bmVvbiUyMGxpZ2h0JTIwcG9ydHJhaXQlMjBoYWlyfGVufDF8MHx8fDE3OTEzODEzOTR8MA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=1600&amp;q=60" width="1600" height="1068" alt="A young woman with long dark hair between glowing pink neon tubes at night" loading="lazy" />
          </figure>
          <div className="late__mask">
            <h2 className="m-text-2 late__word" id="late-title" style={{ '--len': "4" } as CSSProperties}>Late</h2>
          </div>
        </div>
      </div>
      <div className="late__body">
        <p className="m-text-5 late__lede">Thursdays we stay open till 11pm.</p>
        <div className="late__copy">
          <p className="m-text">Colour after work, cuts after dinner. Three late chairs at 7, 8 and 9pm; the playlist is ours, the phones stay in your bag. Same prices as daytime.</p>
          {" "}
          <a className="m-btn-3 late__btn" href="#contact">
            <span className="m-btn-3__label">Book a late chair</span>
          </a>
        </div>
      </div>
    </section>
  );
}
