/** reviews: four client quotes on grey-to-black cards that stack as you scroll (animation: scene:reviews-stack) */
export default function Reviews() {
  return (
    <section id="reviews" data-8b-section="reviews" aria-labelledby="reviews-title">
      <div className="reviews__head l-grid">
        <h2 id="reviews-title" className="m-text-3" data-8b-motion="rise" data-8b-enter="92%">What people say after handover</h2>
        <p className="reviews__intro m-text-5" data-8b-motion="rise" data-8b-enter="92%"><span className="chapter m-text-8"><span className="chapter__num">09</span><span className="chapter__label">( Reviews )</span></span>Four clients from the last two years, in their own words.</p>
      </div>
      <ul className="reviews__stack" data-8b-items=":scope > li" data-8b-fixed="4">
        <li className="review m-surface">
          <blockquote className="review__body">
            <p className="review__quote m-text-3">“They told us the week the floor would go down, and that is the week it went down. Nobody had ever done that to us.”</p>
            <p className="review__who">
              <span className="m-text-7">Priya and Sam Okafor</span>
              <span className="m-text-4">Rear extension · Ditmas Park · 2025</span>
            </p>
          </blockquote>
        </li>
        <li className="review m-surface-2">
          <blockquote className="review__body">
            <p className="review__quote m-text-3">“Joe answered every text before nine at night. The snag list had four items and they were gone in two days.”</p>
            <p className="review__who">
              <span className="m-text-7">Hannah Lowe</span>
              <span className="m-text-4">Kitchen · Park Slope · 2024</span>
            </p>
          </blockquote>
        </li>
        <li className="review m-surface-3">
          <blockquote className="review__body">
            <p className="review__quote m-text-3">“We kept the 1890 stair and the plaster cornice. Three other builders wanted to rip them out.”</p>
            <p className="review__who">
              <span className="m-text-7">Daniel Reyes</span>
              <span className="m-text-4">Restoration · Crown Heights · 2024</span>
            </p>
          </blockquote>
        </li>
        <li className="review m-surface-4">
          <blockquote className="review__body">
            <p className="review__quote m-text-3">“The final invoice matched the survey to the dollar. I checked it twice.”</p>
            <p className="review__who">
              <span className="m-text-7">Margaret Chen</span>
              <span className="m-text-4">Two bathrooms · Cobble Hill · 2025</span>
            </p>
          </blockquote>
        </li>
      </ul>
    </section>
  );
}
