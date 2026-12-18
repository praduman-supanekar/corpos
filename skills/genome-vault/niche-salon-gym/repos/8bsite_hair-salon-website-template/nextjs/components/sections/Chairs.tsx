import type { CSSProperties } from 'react';

/** chairs: four stylists as large name rows with role and years, a short bio, a booking link, a portrait and a specialism badge (demo: Ama, Jess, Theo, Dez) */
export default function Chairs() {
  return (
    <section id="chairs" className="chairs" data-8b-section="chairs" aria-labelledby="chairs-title">
      <div className="chairs__head">
        <h2 className="m-text-2 chairs__title" id="chairs-title">Four chairs</h2>
        <p className="m-text-4 chairs__lede">Four stylists, four specialisms and one rule: nobody leaves with a colour they didn't choose.</p>
      </div>
      <ul className="chairs__list" data-8b-items=":scope > .chairs__row">
        <li className="chairs__row">
          <h3 className="m-text-2 chairs__name">Ama</h3>
          <div className="chairs__info">
            <p className="m-text-3 chairs__role">Head colourist · 11 years</p>
            <p className="m-text">Copper, rust and every red that has to survive Manchester rain. Reads undertones for the whole team.</p>
            {" "}
            <a className="m-link" href="#contact">Book with Ama</a>
          </div>
          <figure className="chairs__photo" data-8b-motion="tear tint">
            <img src="https://images.unsplash.com/photo-1633985918830-5a112c01cbd7?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8Mjl8fGhhaXIlMjBzdHlsaXN0JTIwcG9ydHJhaXR8ZW58MXwxfHx8MTc5MTM4MTI2NXww&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=230&amp;q=60" width="1600" height="2400" alt="Ama, smiling, with a full head of copper curls and a denim jacket" loading="lazy" style={{ objectPosition: "50% 30%" }} />
          </figure>
          {" "}
          <span className="m-badge-3 chairs__badge" data-8b-motion="stamp" style={{ '--stamp-rotate-to': "-5deg" } as CSSProperties} data-8b-enter="90%">Warm reds</span>
        </li>
        <li className="chairs__row">
          <h3 className="m-text-2 chairs__name">Jess</h3>
          <div className="chairs__info">
            <p className="m-text-3 chairs__role">Cutting lead · 8 years</p>
            <p className="m-text">Blunt bobs, shags and fringes, all cut dry. Will talk you out of a fringe if your cowlick disagrees.</p>
            {" "}
            <a className="m-link" href="#contact">Book with Jess</a>
          </div>
          <figure className="chairs__photo" data-8b-motion="tear tint">
            <img src="https://images.unsplash.com/photo-1631198824665-9872caf6c6ae?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8Nnx8d29tYW4lMjBob2xkaW5nJTIwc2Npc3NvcnN8ZW58MXwxfHx8MTc5MTM4MTI5OHww&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=230&amp;q=60" width="1600" height="1999" alt="Jess, with blonde hair and tattooed arms, holding open scissors across her face" loading="lazy" style={{ objectPosition: "50% 30%" }} />
          </figure>
          {" "}
          <span className="m-badge chairs__badge" data-8b-motion="stamp" style={{ '--stamp-rotate-to': "-5deg" } as CSSProperties} data-8b-enter="90%">Dry cuts</span>
        </li>
        <li className="chairs__row">
          <h3 className="m-text-2 chairs__name">Theo</h3>
          <div className="chairs__info">
            <p className="m-text-3 chairs__role">Vivid colourist · 6 years</p>
            <p className="m-text">Violet, cherry, blue and the toners that keep them honest. Wears his own work, currently pink.</p>
            {" "}
            <a className="m-link" href="#contact">Book with Theo</a>
          </div>
          <figure className="chairs__photo" data-8b-motion="tear tint">
            <img src="https://images.unsplash.com/photo-1714132948890-ccc911d5b02e?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8NXx8Y29sb3VyZnVsJTIwaGFpciUyMG1hbiUyMHBvcnRyYWl0fGVufDF8MXx8fDE3OTEzODEyOTl8MA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=230&amp;q=60" width="1600" height="2400" alt="Theo, with pink-dyed hair and a striped open shirt, against a green wall" loading="lazy" style={{ objectPosition: "50% 26%" }} />
          </figure>
          {" "}
          <span className="m-badge-2 chairs__badge" data-8b-motion="stamp" style={{ '--stamp-rotate-to': "-5deg" } as CSSProperties} data-8b-enter="90%">Cool vivids</span>
        </li>
        <li className="chairs__row">
          <h3 className="m-text-2 chairs__name">Dez</h3>
          <div className="chairs__info">
            <p className="m-text-3 chairs__role">Crops and fades · 9 years</p>
            <p className="m-text">Clipper work, skin fades and bleached buzz cuts. Thursdays he takes the late chairs.</p>
            {" "}
            <a className="m-link" href="#contact">Book with Dez</a>
          </div>
          <figure className="chairs__photo" data-8b-motion="tear tint">
            <img src="https://images.unsplash.com/photo-1585581905588-9e91f63bdd47?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8MTN8fGJhcmJlciUyMHBvcnRyYWl0fGVufDF8MXx8fDE3OTEzNjU2ODR8MA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=230&amp;q=60" width="1600" height="2400" alt="Dez, in a black cap, holding clippers up to the camera" loading="lazy" style={{ objectPosition: "50% 40%" }} />
          </figure>
          {" "}
          <span className="m-badge chairs__badge" data-8b-motion="stamp" style={{ '--stamp-rotate-to': "-5deg" } as CSSProperties} data-8b-enter="90%">Late chairs</span>
        </li>
      </ul>
    </section>
  );
}
