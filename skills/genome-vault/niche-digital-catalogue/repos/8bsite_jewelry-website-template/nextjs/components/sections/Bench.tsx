import type { CSSProperties } from 'react';

/** bench: five numbered sittings from sketch to hand-over; each name swells wide and bold as it crosses the reading line and its photo circle grows (animation: scene:bench) */
export default function Bench() {
  return (
    <section id="bench" data-8b-section="bench">
      <div className="bn__head">
        <h2 className="m-text-2" data-8b-motion="voices"><span className="v-a">Five Sittings</span> <span className="v-b m-text-4">From Drawer To Hand</span></h2>
        <p className="m-text">Most commissions take six to eight weeks. You're welcome at all five sittings; most people come to three and leave the rest to us.</p>
      </div>
      <ol className="bn__list" data-8b-items=":scope > li">
        <li className="bn__step">
          <span className="bn__num m-text-5" aria-hidden="true">1</span>
          {" "}
          <h3 className="m-text-8 bn__name" style={{ '--len': "12" } as CSSProperties}>Sit &amp; Sketch</h3>
          <p className="m-text bn__desc">An hour at the bench with the goldsmith who will make your piece. We draw it around your hand, not from a catalogue.</p>
          <figure className="m-photo-2 bn__photo">
            <img src="https://images.unsplash.com/photo-1780241625902-3383df04236f?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8MTB8fGpld2VsbGVyeSUyMHNrZXRjaCUyMGRyYXdpbmd8ZW58MXwwfHx8MTc5MTQwNzc2OXww&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=90&amp;q=60" alt="A hand sketching ring outlines in pencil on paper" width="1600" height="1200" loading="lazy" />
          </figure>
        </li>
        <li className="bn__step">
          <span className="bn__num m-text-5" aria-hidden="true">2</span>
          {" "}
          <h3 className="m-text-8 bn__name" style={{ '--len': "13" } as CSSProperties}>Melt &amp; Refine</h3>
          <p className="m-text bn__desc">Your gold is tested, weighed and melted while you watch, then alloyed to the carat and colour you choose.</p>
          <figure className="m-photo-2 bn__photo">
            <img src="https://images.unsplash.com/photo-1656288187932-5d382f643767?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8NXx8amV3ZWxyeSUyMG1ha2luZyUyMHRvb2xzfGVufDF8MHx8fDE3OTE0MDc3NjZ8MA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=100&amp;q=60" alt="A torch flame heating a glowing bar of gold on a soldering block" width="1600" height="1067" loading="lazy" />
          </figure>
        </li>
        <li className="bn__step">
          <span className="bn__num m-text-5" aria-hidden="true">3</span>
          {" "}
          <h3 className="m-text-8 bn__name" style={{ '--len': "11" } as CSSProperties}>Saw &amp; Forge</h3>
          <p className="m-text bn__desc">The metal is rolled, sawn and forged into shape. Come back and hold it before the stone goes in.</p>
          <figure className="m-photo-2 bn__photo">
            <img src="https://images.unsplash.com/photo-1599071338288-49173359e0fd?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8MXx8cmluZyUyMHBvbGlzaGluZ3xlbnwxfDB8fHwxNzkxNDA3NzY4fDA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=100&amp;q=60" alt="Hands filing a gold band against a wooden bench peg" width="1600" height="1065" loading="lazy" />
          </figure>
        </li>
        <li className="bn__step">
          <span className="bn__num m-text-5" aria-hidden="true">4</span>
          {" "}
          <h3 className="m-text-8 bn__name" style={{ '--len': "13" } as CSSProperties}>Set The Stone</h3>
          <p className="m-text bn__desc">Each claw is raised and closed under the loupe. A solitaire takes our setter most of an afternoon.</p>
          <figure className="m-photo-2 bn__photo">
            <img src="https://images.unsplash.com/photo-1623304741393-54f6c11c0da6?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8OHx8cmluZyUyMHBvbGlzaGluZ3xlbnwxfDB8fHwxNzkxNDA3NzY4fDA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=100&amp;q=60" alt="A setter's hands turning a ring under a lamp" width="1600" height="1067" loading="lazy" />
          </figure>
        </li>
        <li className="bn__step">
          <span className="bn__num m-text-5" aria-hidden="true">5</span>
          {" "}
          <h3 className="m-text-8 bn__name" style={{ '--len': "18" } as CSSProperties}>Polish &amp; Hand Over</h3>
          <p className="m-text bn__desc">Polished, hallmarked and handed to you across the same bench it was made on, with a note of its weight and story.</p>
          <figure className="m-photo-2 bn__photo">
            <img src="https://images.unsplash.com/photo-1589845641474-bc54b83380f5?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8NHx8cmluZyUyMHBvbGlzaGluZ3xlbnwxfDB8fHwxNzkxNDA3NzY4fDA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=80&amp;q=60" alt="A ring held against a spinning polishing wheel" width="1600" height="1280" loading="lazy" />
          </figure>
        </li>
      </ol>
    </section>
  );
}
