/** stories: three remade pieces as stacking cards, each with the story, a quote and a came-in and came-out photo pair (animation: scene:stories) */
export default function Stories() {
  return (
    <section id="stories" data-8b-section="stories">
      <div className="sr__head">
        <h2 className="m-text-2" data-8b-motion="voices"><span className="v-a">Three Pieces</span> <span className="v-b m-text-4">That Came Back Different</span></h2>
        <p className="m-text">What people carried in, and what they wore home.</p>
      </div>
      <ol className="sr__list" data-8b-items=":scope > li" data-8b-fixed="3">
        <li className="m-surface sr__card">
          <div className="sr__text">
            <h3 className="m-text-6">Three Grandmothers, <span className="m-text-4">One Band</span></h3>
            <p className="m-text-5">Three worn wedding rings from three generations, melted together and forged into one wide band with a sculpted top. The three golds still show as faint stripes when it catches the light.</p>
            <p className="m-text sr__quote">“It's the first ring all three of them have been in at once.” — Eilidh, Portobello</p>
          </div>
          <div className="sr__in">
            <figure className="m-photo-2">
              <img src="https://images.unsplash.com/photo-1625908734887-10fa8521253b?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8N3x8dmludGFnZSUyMGdvbGQlMjByaW5nc3xlbnwxfDJ8fHwxNzkxNDA3NzQ0fDA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=190&amp;q=60" alt="Old gold wedding rings laid over a vintage photograph" width="1600" height="1600" loading="lazy" />
            </figure>
            <p className="m-text-5">Came in</p>
          </div>
          <figure className="m-photo sr__out">
            <img src="https://images.unsplash.com/photo-1723802205505-2f88b2227718?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8MXx8Z29sZCUyMHdlZGRpbmclMjBiYW5kc3xlbnwxfDF8fHwxNzkxNDA3NzkyfDA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=530&amp;q=60" alt="Two sculpted gold rings on a white dish" width="1600" height="2400" loading="lazy" />
          </figure>
        </li>
        <li className="m-surface-2 sr__card">
          <div className="sr__text">
            <h3 className="m-text-6">A Necklace <span className="m-text-4">With A Broken Clasp</span></h3>
            <p className="m-text-5">A pearl necklace that had sat in a drawer for twenty years became two pairs of pearl drops — one for each daughter — and the clasp's gold became their hooks.</p>
            <p className="m-text sr__quote">“They wore them to their mum's seventieth. Nobody guessed.” — Graham, Stockbridge</p>
          </div>
          <div className="sr__in">
            <figure className="m-photo-2">
              <img src="https://images.unsplash.com/photo-1647524648025-0477089d1312?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8MTB8fHBlYXJsJTIwbmVja2xhY2V8ZW58MXwxfHx8MTc5MTQwNzc5NHww&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=190&amp;q=60" alt="A pearl on a fine chain lying on white lace" width="1600" height="2133" loading="lazy" />
            </figure>
            <p className="m-text-5">Came in</p>
          </div>
          <figure className="m-photo sr__out">
            <img src="https://images.unsplash.com/photo-1701087217697-3bf348cda440?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8OHx8cGVhcmwlMjBlYXJyaW5ncyUyMHBpbmt8ZW58MXwwfHx8MTc5MTQwNzc0M3ww&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=680&amp;q=60" alt="A pair of pearl drop earrings on dark cloth" width="1600" height="1067" loading="lazy" />
          </figure>
        </li>
        <li className="m-surface-4 sr__card">
          <div className="sr__text">
            <h3 className="m-text-6">An Engagement Ring <span className="m-text-4">From 1962</span></h3>
            <p className="m-text-5">The band had worn paper-thin. We saved the old diamond, cut two small ones to sit beside it, and set all three in a new gold band of the same pattern.</p>
            <p className="m-text sr__quote">“Same stone my gran said yes to, on a ring that'll last me.” — Priya, Leith</p>
          </div>
          <div className="sr__in">
            <figure className="m-photo-2">
              <img src="https://images.unsplash.com/photo-1634390756696-505390283f61?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8NHx8dmludGFnZSUyMGdvbGQlMjByaW5nc3xlbnwxfDJ8fHwxNzkxNDA3NzQ0fDA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=190&amp;q=60" alt="A worn gold ring resting on an old printed page" width="1600" height="1600" loading="lazy" />
            </figure>
            <p className="m-text-5">Came in</p>
          </div>
          <figure className="m-photo sr__out">
            <img src="https://images.unsplash.com/photo-1728381137374-4aa8f5c45ecb?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8OXx8dmludGFnZSUyMGdvbGQlMjByaW5nc3xlbnwxfDJ8fHwxNzkxNDA3NzQ0fDA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=530&amp;q=60" alt="A gold ring with three clusters of diamonds on a pale lilac ground" width="1600" height="1600" loading="lazy" />
          </figure>
        </li>
      </ol>
    </section>
  );
}
