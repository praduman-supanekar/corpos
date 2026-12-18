/** materials: five material strips with a photo, name and use (demo: plaster, oak, marble, slate, steel) (animation: scene:materials-fan) */
export default function Materials() {
  return (
    <section id="materials" data-8b-section="materials" aria-labelledby="materials-title">
      <div className="materials__head l-grid">
        <h2 id="materials-title" className="m-text-3" data-8b-motion="rise" data-8b-enter="92%">Five materials we keep coming back to</h2>
        <p className="materials__intro m-text-5" data-8b-motion="rise" data-8b-enter="92%"><span className="chapter m-text-8"><span className="chapter__num">05</span><span className="chapter__label">( Materials )</span></span>A small palette on purpose: fewer suppliers, fewer joints, and a house that reads as one piece.</p>
      </div>
      <ul className="materials__strips" data-8b-items=":scope > li" data-8b-fixed="5">
        <li className="mat">
          <figure>
            <div className="mat__photo">
              <img src="https://images.unsplash.com/photo-1708894462826-ba3fa93b41b7?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8MXx8bGltZSUyMHBsYXN0ZXIlMjB3YWxsJTIwdGV4dHVyZXxlbnwxfDF8fHwxNzkxMzY1ODc1fDA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=270&amp;q=60" width="1600" height="2844" alt="Smooth grey lime plaster with soft trowel marks" loading="lazy" />
            </div>
            <figcaption>
              <h3 className="m-text-7">Lime plaster</h3>
              <p className="m-text">Walls and ceilings in old brick houses. It breathes, so damp can leave.</p>
            </figcaption>
          </figure>
          <span className="mat__tone" aria-hidden="true" />
        </li>
        <li className="mat">
          <figure>
            <div className="mat__photo">
              <img src="https://images.unsplash.com/photo-1785333765025-3796bb7d1ce2?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8NXx8b2FrJTIwZmxvb3IlMjBpbnRlcmlvciUyMGRldGFpbHxlbnwxfDF8fHwxNzkxMzY1ODQ4fDA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=360&amp;q=60" width="1600" height="2133" alt="White oak boards with a strong grain in late sun" loading="lazy" />
            </div>
            <figcaption>
              <h3 className="m-text-7">White oak</h3>
              <p className="m-text">Floors and stair treads, oiled not lacquered, so a scratch sands out.</p>
            </figcaption>
          </figure>
          <span className="mat__tone" aria-hidden="true" />
        </li>
        <li className="mat">
          <figure>
            <div className="mat__photo">
              <img src="https://images.unsplash.com/photo-1789302557782-6c7be5165e06?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8MTV8fG1hcmJsZSUyMHRleHR1cmUlMjB3aGl0ZXxlbnwxfDF8fHwxNzkxMzY1ODc2fDA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=320&amp;q=60" width="1600" height="2400" alt="White marble tiles with grey veins laid in a grid" loading="lazy" />
            </div>
            <figcaption>
              <h3 className="m-text-7">Marble</h3>
              <p className="m-text">Bathroom walls and worktops, honed so it wears evenly.</p>
            </figcaption>
          </figure>
          <span className="mat__tone" aria-hidden="true" />
        </li>
        <li className="mat">
          <figure>
            <div className="mat__photo">
              <img src="https://images.unsplash.com/photo-1668316429902-887bf2dcb8eb?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8MTJ8fHNsYXRlJTIwc3RvbmUlMjB0ZXh0dXJlfGVufDF8MXx8fDE3OTEzNjU4NzV8MA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=270&amp;q=60" width="1600" height="2845" alt="Blue-grey slate pieces fitted together with dark joints" loading="lazy" />
            </div>
            <figcaption>
              <h3 className="m-text-7">Slate</h3>
              <p className="m-text">Thresholds, hearths and yard steps that take the weather.</p>
            </figcaption>
          </figure>
          <span className="mat__tone" aria-hidden="true" />
        </li>
        <li className="mat">
          <figure>
            <div className="mat__photo">
              <img src="https://images.unsplash.com/photo-1641060689303-c345fbd1f98a?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8MTB8fGJsYWNrZW5lZCUyMHN0ZWVsJTIwdGV4dHVyZXxlbnwxfDF8fHwxNzkxMzY1ODc3fDA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=320&amp;q=60" width="1600" height="2400" alt="A dark textured metal surface catching a band of light" loading="lazy" />
            </div>
            <figcaption>
              <h3 className="m-text-7">Blackened steel</h3>
              <p className="m-text">Exposed beams, stair stringers, shelving and window frames.</p>
            </figcaption>
          </figure>
          <span className="mat__tone" aria-hidden="true" />
        </li>
      </ul>
    </section>
  );
}
