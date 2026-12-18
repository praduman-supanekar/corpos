/** gold: where the metal comes from: an intro and three rows, each a round photo fused to a pill */
export default function Gold() {
  return (
    <section id="gold" data-8b-section="gold">
      <div className="gd__intro">
        <h2 className="m-text-2" data-8b-motion="voices"><span className="v-a">Where Our Metal</span> <span className="v-b m-text-4">Comes From</span></h2>
        <p className="m-text">Every gram we work has been gold before. We would rather refine a ring you'll never wear again than buy metal fresh from the ground — and we can show you the paper trail for every stone we set.</p>
        {" "}
        <a className="m-btn-2" href="#faq">
          <span className="m-btn-2__label">Read Our Questions</span>
        </a>
      </div>
      <ul className="gd__list" data-8b-items=":scope > li">
        <li className="m-fuse-2 gd__row" data-8b-motion="bud">
          <span className="m-fuse-2__orb">
            <img src="https://images.unsplash.com/photo-1775327589376-f94584330dba?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8NXx8Z29sZCUyMGdyYW51bGVzfGVufDF8MHx8fDE3OTE0MDc3OTZ8MA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=140&amp;q=60" alt="Open hands holding small gold and silver pieces brought in for remaking" width="1600" height="1060" loading="lazy" />
          </span>
          {" "}
          <span className="m-fuse-2__neck" aria-hidden="true" />
          {" "}
          <div className="m-fuse-2__pill">
            <h3 className="m-text-6">Your Own Gold</h3>
            <p className="m-text-5">Tested and refined in our studio, alloyed back to 9, 14 or 18 carat. You get your own metal back, not an equivalent.</p>
          </div>
        </li>
        <li className="m-fuse-2 gd__row" data-8b-motion="bud">
          <span className="m-fuse-2__orb">
            <img src="https://images.unsplash.com/photo-1737815914093-becb6c9ac064?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8M3x8Z29sZCUyMGdyYW51bGVzfGVufDF8MHx8fDE3OTE0MDc3OTZ8MA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=160&amp;q=60" alt="Small pieces of recycled gold grain on a dark wooden table" width="1600" height="914" loading="lazy" />
          </span>
          {" "}
          <span className="m-fuse-2__neck" aria-hidden="true" />
          {" "}
          <div className="m-fuse-2__pill">
            <h3 className="m-text-6">Recycled Bullion</h3>
            <p className="m-text-5">When yours runs short, we top it up with recycled grain from a British refiner, hallmarked at the Edinburgh Assay Office.</p>
          </div>
        </li>
        <li className="m-fuse-2 gd__row" data-8b-motion="bud">
          <span className="m-fuse-2__orb">
            <img src="https://images.unsplash.com/photo-1631832724508-ea8df04ad455?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8MTd8fHJvdWdoJTIwZ2Vtc3RvbmVzfGVufDF8MHx8fDE3OTE0MDc3OTZ8MA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=140&amp;q=60" alt="Rough uncut gemstones scattered on black" width="1600" height="1067" loading="lazy" />
          </span>
          {" "}
          <span className="m-fuse-2__neck" aria-hidden="true" />
          {" "}
          <div className="m-fuse-2__pill">
            <h3 className="m-text-6">Traceable Stones</h3>
            <p className="m-text-5">Diamonds and sapphires with a record back to the mine, or the stones you bring, re-cut only if they need it.</p>
          </div>
        </li>
      </ul>
    </section>
  );
}
