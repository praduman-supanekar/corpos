import type { CSSProperties } from 'react';

/** shades: six signature shades as photo strips with warm or cool tags and from-prices (demo: Rust Riot, Cherry Bruise, Violet Hour, Deep End, Ash Static, Bone Bleach) (animation: scene:shades) */
export default function Shades() {
  return (
    <section id="shades" className="shades" data-8b-section="shades" aria-labelledby="shades-title">
      <div className="shades__stage">
        <div className="shades__head">
          <h2 className="m-text-2 shades__title" id="shades-title">Six shades we're known for</h2>
          <p className="m-text shades__intro">Mixed in-house, toned to your undertone and priced before we start. Every one of them begins with the daylight read.</p>
        </div>
        <ul className="shades__row" data-8b-items=":scope > .shades__strip" data-8b-fixed="6">
          <li className="shades__strip" style={{ '--shades-li-shades-strip-rotate-from': "-6.5deg", '--shades-li-shades-strip-zindex-from': "6", '--shades-li-shades-strip-zindex-to': "6" } as CSSProperties}>
            <figure className="shades__photo">
              <img src="https://images.unsplash.com/photo-1730990712053-a8d89d2ac85a?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8MTJ8fGNvcHBlciUyMGhhaXIlMjBwb3J0cmFpdHxlbnwxfDF8fHwxNzkxMzgxMjA4fDA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=280&amp;q=60" width="1600" height="2400" alt="A woman with bright copper hair falling over one eye" loading="lazy" style={{ objectPosition: "55% 30%" }} />
            </figure>
            {" "}
            <span className="m-badge-3 shades__tone">Warm</span>
            {" "}
            <h3 className="m-text-5 shades__name">Rust Riot</h3>
            <div className="shades__meta">
              <p className="m-text-3 shades__desc">Copper over a rusted root</p>
              <p className="m-text-3 shades__price">From £165</p>
            </div>
          </li>
          <li className="shades__strip" style={{ '--shades-li-shades-strip-rotate-from': "-3.9deg", '--shades-li-shades-strip-zindex-from': "5", '--shades-li-shades-strip-zindex-to': "5" } as CSSProperties}>
            <figure className="shades__photo">
              <img src="https://images.unsplash.com/photo-1710787051760-1bd406b7c535?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8OXx8cGluayUyMGhhaXIlMjBwb3J0cmFpdHxlbnwxfDF8fHwxNzkxMzgxMjA4fDA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=320&amp;q=60" width="1600" height="2018" alt="A man with cherry-red and black hair and a white choker" loading="lazy" style={{ objectPosition: "50% 22%" }} />
            </figure>
            {" "}
            <span className="m-badge-3 shades__tone">Warm</span>
            {" "}
            <h3 className="m-text-5 shades__name">Cherry Bruise</h3>
            <div className="shades__meta">
              <p className="m-text-3 shades__desc">Pink-red over a dark base</p>
              <p className="m-text-3 shades__price">From £150</p>
            </div>
          </li>
          <li className="shades__strip" style={{ '--shades-li-shades-strip-rotate-from': "-1.3deg", '--shades-li-shades-strip-zindex-from': "4", '--shades-li-shades-strip-zindex-to': "4" } as CSSProperties}>
            <figure className="shades__photo">
              <img src="https://images.unsplash.com/photo-1558499720-bbfaebeeea9e?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8Mnx8cHVycGxlJTIwaGFpciUyMHBvcnRyYWl0fGVufDF8MXx8fDE3OTEzODEyMzR8MA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=270&amp;q=60" width="1600" height="2400" alt="A woman with violet hair and green eyeliner" loading="lazy" style={{ objectPosition: "50% 24%" }} />
            </figure>
            {" "}
            <span className="m-badge-2 shades__tone">Cool</span>
            {" "}
            <h3 className="m-text-5 shades__name">Violet Hour</h3>
            <div className="shades__meta">
              <p className="m-text-3 shades__desc">Purple that fades to lilac</p>
              <p className="m-text-3 shades__price">From £170</p>
            </div>
          </li>
          <li className="shades__strip" style={{ '--shades-li-shades-strip-rotate-from': "1.3deg", '--shades-li-shades-strip-zindex-from': "3", '--shades-li-shades-strip-zindex-to': "3" } as CSSProperties}>
            <figure className="shades__photo">
              <img src="https://images.unsplash.com/photo-1692899213302-dc0911eee10a?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8MXx8Ymx1ZSUyMGhhaXIlMjBwb3J0cmFpdHxlbnwxfDF8fHwxNzkxMzgxMjM0fDA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=250&amp;q=60" width="1600" height="2583" alt="The back of a head of wavy electric-blue hair over a floral dress" loading="lazy" style={{ objectPosition: "50% 30%" }} />
            </figure>
            {" "}
            <span className="m-badge-2 shades__tone">Cool</span>
            {" "}
            <h3 className="m-text-5 shades__name">Deep End</h3>
            <div className="shades__meta">
              <p className="m-text-3 shades__desc">Electric blue, ink at the root</p>
              <p className="m-text-3 shades__price">From £185</p>
            </div>
          </li>
          <li className="shades__strip" style={{ '--shades-li-shades-strip-rotate-from': "3.9deg", '--shades-li-shades-strip-zindex-from': "2", '--shades-li-shades-strip-zindex-to': "2" } as CSSProperties}>
            <figure className="shades__photo">
              <img src="https://images.unsplash.com/photo-1674867688577-0ba3be4b7773?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8OHx8c2lsdmVyJTIwZ3JleSUyMGhhaXIlMjBwb3J0cmFpdHxlbnwxfDF8fHwxNzkxMzgxMjM1fDA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=270&amp;q=60" width="1600" height="2400" alt="A woman with a short silver-ash pixie cut" loading="lazy" style={{ objectPosition: "42% 30%" }} />
            </figure>
            {" "}
            <span className="m-badge-2 shades__tone">Cool</span>
            {" "}
            <h3 className="m-text-5 shades__name">Ash Static</h3>
            <div className="shades__meta">
              <p className="m-text-3 shades__desc">Silver for grey you choose</p>
              <p className="m-text-3 shades__price">From £195</p>
            </div>
          </li>
          <li className="shades__strip" style={{ '--shades-li-shades-strip-rotate-from': "6.5deg", '--shades-li-shades-strip-zindex-from': "1", '--shades-li-shades-strip-zindex-to': "1" } as CSSProperties}>
            <figure className="shades__photo">
              <img src="https://images.unsplash.com/photo-1612720779828-8ba209f069ff?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8MTR8fGJsZWFjaGVkJTIwYnV6eiUyMGN1dHxlbnwxfDF8fHwxNzkxMzgxMjM3fDA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=280&amp;q=60" width="1600" height="2400" alt="A man with a bleached platinum crop in a white shirt" loading="lazy" style={{ objectPosition: "50% 20%" }} />
            </figure>
            {" "}
            <span className="m-badge-2 shades__tone">Cool</span>
            {" "}
            <h3 className="m-text-5 shades__name">Bone Bleach</h3>
            <div className="shades__meta">
              <p className="m-text-3 shades__desc">Clean platinum, toned twice</p>
              <p className="m-text-3 shades__price">From £210</p>
            </div>
          </li>
        </ul>
      </div>
    </section>
  );
}
