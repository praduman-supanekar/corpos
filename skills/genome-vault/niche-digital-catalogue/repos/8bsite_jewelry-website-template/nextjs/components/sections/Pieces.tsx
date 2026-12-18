/** pieces: a held screen where five tall piece frames travel sideways as one strand, curving up in the middle (animation: scene:pieces) */
export default function Pieces() {
  return (
    <section id="pieces" data-8b-section="pieces">
      <div className="pc__stage">
        <div className="pc__head">
          <h2 className="m-text-2"><span>What Leaves Our Bench</span> <span className="m-text-4">Most Weeks</span></h2>
          <p className="m-text">Five kinds of piece, each drawn for one person. Prices are for new recycled gold; remaking your own usually brings them down.</p>
        </div>
        <ul className="pc__track" data-8b-items=":scope > li">
          <li className="pc__item">
            <figure className="m-photo-3 pc__frame">
              <img src="https://images.unsplash.com/photo-1686538246844-f3ca82434d95?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8OHx8ZW5nYWdlbWVudCUyMHJpbmclMjBoYW5kfGVufDF8MXx8fDE3OTE0MDc3OTF8MA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=480&amp;q=60" alt="A gold solitaire ring on a woman's hand resting on white linen" width="1600" height="2400" loading="lazy" style={{ objectPosition: "50% 45%" }} />
            </figure>
            <div className="pc__text">
              <h3 className="m-text-6">Engagement Rings</h3>
              <p className="m-text-5">Drawn around a stone you choose, or the one you already have.</p>
              <p className="m-text-5 pc__price">From £1,450</p>
            </div>
          </li>
          <li className="pc__item">
            <figure className="m-photo-3 pc__frame">
              <img src="https://images.unsplash.com/photo-1772286372295-0381010dfae0?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8M3x8Z29sZCUyMHdlZGRpbmclMjBiYW5kc3xlbnwxfDF8fHwxNzkxNDA3NzkyfDA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=570&amp;q=60" alt="Two plain gold wedding bands lying on green satin" width="1600" height="2400" loading="lazy" />
            </figure>
            <div className="pc__text">
              <h3 className="m-text-6">Wedding Bands</h3>
              <p className="m-text-5">Forged as a pair, often from both families' old gold.</p>
              <p className="m-text-5 pc__price">From £420</p>
            </div>
          </li>
          <li className="pc__item">
            <figure className="m-photo-3 pc__frame">
              <img src="https://images.unsplash.com/photo-1727990864588-757416bf8062?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8NXx8Z29sZCUyMGVhcnJpbmdzJTIwZWFyfGVufDF8MXx8fDE3OTE0MDc3OTV8MA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=590&amp;q=60" alt="A pair of polished gold drop earrings on white cloth" width="1600" height="2400" loading="lazy" />
            </figure>
            <div className="pc__text">
              <h3 className="m-text-6">Earrings</h3>
              <p className="m-text-5">Drops, hoops and studs, sized to how you wear your hair.</p>
              <p className="m-text-5 pc__price">From £260</p>
            </div>
          </li>
          <li className="pc__item">
            <figure className="m-photo-3 pc__frame">
              <img src="https://images.unsplash.com/photo-1695222508573-5fd70be4c7c1?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8MTJ8fHNpZ25ldCUyMHJpbmd8ZW58MXwxfHx8MTc5MTQwNzc5M3ww&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=590&amp;q=60" alt="A gold signet ring with a black stone on a stone plinth" width="1600" height="2196" loading="lazy" />
            </figure>
            <div className="pc__text">
              <h3 className="m-text-6">Signet Rings</h3>
              <p className="m-text-5">Cut and engraved by hand at the bench, never by laser.</p>
              <p className="m-text-5 pc__price">From £680</p>
            </div>
          </li>
          <li className="pc__item">
            <figure className="m-photo-3 pc__frame">
              <img src="https://images.unsplash.com/photo-1682629846138-7db022565bd5?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8M3x8cGVhcmwlMjBuZWNrbGFjZXxlbnwxfDF8fHwxNzkxNDA3Nzk0fDA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=590&amp;q=60" alt="A pearl pendant on a fine gold chain against black" width="1600" height="2400" loading="lazy" />
            </figure>
            <div className="pc__text">
              <h3 className="m-text-6">Pendants</h3>
              <p className="m-text-5">A stone or pearl from an old piece, given a new setting.</p>
              <p className="m-text-5 pc__price">From £340</p>
            </div>
          </li>
        </ul>
      </div>
    </section>
  );
}
