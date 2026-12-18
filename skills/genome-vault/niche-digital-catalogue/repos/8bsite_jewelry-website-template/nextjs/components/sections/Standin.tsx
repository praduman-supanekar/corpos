/** standin: a tall photo beside a pitch for a silver stand-in ring, three points and a button */
export default function Standin() {
  return (
    <section id="standin" data-8b-section="standin">
      <figure className="m-photo-3 si__photo" data-8b-motion="round">
        <img src="https://images.unsplash.com/photo-1682282423992-033015e1db5a?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8MTF8fGVuZ2FnZW1lbnQlMjByaW5nJTIwaGFuZHxlbnwxfDF8fHwxNzkxNDA3NzkxfDA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=540&amp;q=60" alt="A ring being slipped onto a partner's finger" width="1600" height="2400" loading="lazy" />
      </figure>
      <div className="si__copy">
        <h2 className="m-text-2" data-8b-motion="voices"><span className="v-a">Proposing?</span> <span className="v-b m-text-4">Use A Stand-In.</span></h2>
        <p className="m-text">Not sure what they'd choose? Propose with our silver stand-in ring, then come back together and design the one you'll both remember. Nobody has to guess a ring size in secret.</p>
        <ul className="si__points" data-8b-items=":scope > li">
          <li className="m-fuse-2 si__point" data-8b-motion="bud">
            <span className="m-fuse-2__orb" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <circle cx="12" cy="12" r="8" />
                <circle cx="12" cy="12" r="4.5" />
              </svg>
            </span>
            <span className="m-fuse-2__neck" aria-hidden="true" />
            <div className="m-fuse-2__pill">
              <p className="m-text-6">A silver stand-in, sized on the day</p>
            </div>
          </li>
          <li className="m-fuse-2 si__point" data-8b-motion="bud">
            <span className="m-fuse-2__orb" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            </span>
            <span className="m-fuse-2__neck" aria-hidden="true" />
            <div className="m-fuse-2__pill">
              <p className="m-text-6">Its £60 comes off the real ring</p>
            </div>
          </li>
          <li className="m-fuse-2 si__point" data-8b-motion="bud">
            <span className="m-fuse-2__orb" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M4 19l4-1L19 7l-3-3L5 15l-1 4z" />
              </svg>
            </span>
            <span className="m-fuse-2__neck" aria-hidden="true" />
            <div className="m-fuse-2__pill">
              <p className="m-text-6">Then draw the real one together</p>
            </div>
          </li>
        </ul>
        {" "}
        <a className="m-btn" href="#contact">
          <span className="m-btn__label">Ask About A Stand-In</span>
        </a>
      </div>
    </section>
  );
}
