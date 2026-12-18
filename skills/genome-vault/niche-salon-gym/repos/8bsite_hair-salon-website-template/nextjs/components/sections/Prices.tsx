/** prices: full price list in three groups with a note and a photo (demo: Cut, Colour, Lightening) */
export default function Prices() {
  return (
    <section id="prices" className="prices" data-8b-section="prices" aria-labelledby="prices-title">
      <div className="prices__head">
        <h2 className="m-text-2 prices__title" id="prices-title">Prices</h2>
        <p className="m-text prices__note">Every price includes the daylight consultation, the strand test, toner and a finish. Very long or very thick hair can add up to 20% — we tell you before we start, never after.</p>
        <figure className="prices__photo" data-8b-motion="tint">
          <img src="https://images.unsplash.com/photo-1712213396688-c6f2d536671f?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8Mnx8aGFpciUyMGNvbG9yaXN0JTIwZm9pbHN8ZW58MXwwfHx8MTc5MTM4MTI2Nnww&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=570&amp;q=60" width="1600" height="1067" alt="A colourist brushing colour onto a section of hair laid over foil" loading="lazy" />
        </figure>
      </div>
      <div className="prices__chart">
        <div className="prices__group">
          <h3 className="m-text-5 prices__group-title">Cut</h3>
          {" "}
          <span className="prices__band prices__band--cut" aria-hidden="true" />
          {" "}
          <ul data-8b-items=":scope > .prices__item">
            <li className="prices__item">
              <span className="m-text">Restyle, any length</span>
              <span className="m-text-5 prices__price">£85</span>
            </li>
            <li className="prices__item">
              <span className="m-text">Blunt bob</span>
              <span className="m-text-5 prices__price">£68</span>
            </li>
            <li className="prices__item">
              <span className="m-text">Shag</span>
              <span className="m-text-5 prices__price">£72</span>
            </li>
            <li className="prices__item">
              <span className="m-text">Crop or buzz</span>
              <span className="m-text-5 prices__price">£42</span>
            </li>
            <li className="prices__item">
              <span className="m-text">Fringe trim</span>
              <span className="m-text-5 prices__price">£18</span>
            </li>
          </ul>
        </div>
        <div className="prices__group">
          <h3 className="m-text-5 prices__group-title">Colour</h3>
          {" "}
          <span className="prices__band prices__band--colour" aria-hidden="true" />
          {" "}
          <ul data-8b-items=":scope > .prices__item">
            <li className="prices__item">
              <span className="m-text">Root colour</span>
              <span className="m-text-5 prices__price">£75</span>
            </li>
            <li className="prices__item">
              <span className="m-text">Full colour</span>
              <span className="m-text-5 prices__price">£95</span>
            </li>
            <li className="prices__item">
              <span className="m-text">Signature shade</span>
              <span className="m-text-5 prices__price">from £150</span>
            </li>
            <li className="prices__item">
              <span className="m-text">Gloss, twenty minutes</span>
              <span className="m-text-5 prices__price">£45</span>
            </li>
            <li className="prices__item">
              <span className="m-text">Colour correction</span>
              <span className="m-text-5 prices__price">by consultation</span>
            </li>
          </ul>
        </div>
        <div className="prices__group">
          <h3 className="m-text-5 prices__group-title">Lightening</h3>
          {" "}
          <span className="prices__band prices__band--light" aria-hidden="true" />
          {" "}
          <ul data-8b-items=":scope > .prices__item">
            <li className="prices__item">
              <span className="m-text">Root bleach</span>
              <span className="m-text-5 prices__price">£120</span>
            </li>
            <li className="prices__item">
              <span className="m-text">Babylights</span>
              <span className="m-text-5 prices__price">£160</span>
            </li>
            <li className="prices__item">
              <span className="m-text">Balayage</span>
              <span className="m-text-5 prices__price">£180</span>
            </li>
            <li className="prices__item">
              <span className="m-text">Full bleach and tone</span>
              <span className="m-text-5 prices__price">£210</span>
            </li>
            <li className="prices__item">
              <span className="m-text">Bond treatment</span>
              <span className="m-text-5 prices__price">£35</span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
