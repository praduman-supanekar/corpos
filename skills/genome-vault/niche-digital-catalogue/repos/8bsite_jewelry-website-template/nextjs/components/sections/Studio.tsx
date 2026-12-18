/** studio: four makers and an empty seat for the visitor: round portraits start as a small cluster and spread into a row (animation: scene:studio) */
export default function Studio() {
  return (
    <section id="studio" data-8b-section="studio">
      <div className="st__stage">
        <div className="st__head">
          <h2 className="m-text-2"><span>Four At The Bench</span> <span className="m-text-4">And A Seat For You</span></h2>
          <p className="m-text">Oriel is four people and one long bench under the window. Whoever draws your piece makes it.</p>
        </div>
        <ul className="st__people" data-8b-items=":scope > li">
          <li className="st__person st__person--you">
            <div className="st__circle st__circle--you">
              <span className="m-text-6">You</span>
            </div>
            <p className="m-text-6 st__name">Your Seat</p>
            <p className="m-text-5 st__role">Bring a sketch, a stone or nothing at all</p>
          </li>
          <li className="st__person">
            <figure className="m-photo-2 st__circle">
              <img src="https://images.unsplash.com/photo-1772442125299-dc4d557ec273?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8OHx8amV3ZWxlciUyMHBvcnRyYWl0fGVufDF8MXx8fDE3OTE0MDc4MTd8MA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=60&amp;q=60" alt="Isla Gowan at her jeweller's bench" width="1600" height="2134" style={{ objectPosition: "50% 24%" }} />
            </figure>
            <p className="m-text-6 st__name">Isla Gowan</p>
            <p className="m-text-5 st__role">Goldsmith and founder, draws every commission</p>
          </li>
          <li className="st__person">
            <figure className="m-photo-2 st__circle">
              <img src="https://images.unsplash.com/photo-1764760214881-69e2a3198c11?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8M3x8Z29sZHNtaXRoJTIwd29ya2JlbmNofGVufDF8MHx8fDE3OTE0MDc3NjV8MA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=90&amp;q=60" alt="Tam Rennie in his workshop wearing magnifying glasses" width="1600" height="1067" loading="lazy" style={{ objectPosition: "52% 30%" }} />
            </figure>
            <p className="m-text-6 st__name">Tam Rennie</p>
            <p className="m-text-5 st__role">Stone setter, thirty years under the loupe</p>
          </li>
          <li className="st__person">
            <figure className="m-photo-2 st__circle">
              <img src="https://images.unsplash.com/photo-1783953589389-d9f4ebfaa49b?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8M3x8d29tYW4lMjBwb3J0cmFpdCUyMG5hdHVyYWwlMjBsaWdodHxlbnwxfDJ8fHwxNzkxNDA3ODIwfDA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=60&amp;q=60" alt="Morag Baird smiling in the studio" width="1600" height="1600" loading="lazy" style={{ objectPosition: "50% 30%" }} />
            </figure>
            <p className="m-text-6 st__name">Morag Baird</p>
            <p className="m-text-5 st__role">Pearls, restringing and the front desk</p>
          </li>
          <li className="st__person">
            <figure className="m-photo-2 st__circle">
              <img src="https://images.unsplash.com/photo-1786840320404-4c1c26980075?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8MXx8Z29sZHNtaXRoJTIwd29ya2JlbmNofGVufDF8MHx8fDE3OTE0MDc3NjV8MA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=90&amp;q=60" alt="Calum Shaw sawing metal at the bench" width="1600" height="1067" loading="lazy" style={{ objectPosition: "62% 30%" }} />
            </figure>
            <p className="m-text-6 st__name">Calum Shaw</p>
            <p className="m-text-5 st__role">Apprentice goldsmith, in his third year</p>
          </li>
        </ul>
      </div>
    </section>
  );
}
