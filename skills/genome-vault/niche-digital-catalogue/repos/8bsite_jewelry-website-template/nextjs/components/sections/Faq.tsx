/** faq: five questions and answers (native details) with a phone line */
export default function Faq() {
  return (
    <section id="faq" data-8b-section="faq">
      <div className="fq__head">
        <h2 className="m-text-2" data-8b-motion="voices"><span className="v-a">Asked At</span> <span className="v-b m-text-4">The Counter</span></h2>
        <p className="m-text">Something else? Call the studio on <a data-8b-placeholder="phone" href="tel:+441310000000">0131 000 0000</a> and Morag will answer.</p>
      </div>
      <div className="fq__list" data-8b-items=":scope > details">
        <details className="fq__item">
          <summary className="fq__q m-text-6">How long does a commission take?</summary>
          <p className="m-text fq__a">Six to eight weeks from the first sketch for most rings; wedding bands about four. If there's a date, tell us at the first sitting and we'll plan backwards from it.</p>
        </details>
        <details className="fq__item">
          <summary className="fq__q m-text-6">What if my gold isn't enough for the piece?</summary>
          <p className="m-text fq__a">We weigh it at the valuation and top it up with recycled gold. You pay only for the difference, priced per gram on the day.</p>
        </details>
        <details className="fq__item">
          <summary className="fq__q m-text-6">Will my piece be hallmarked?</summary>
          <p className="m-text fq__a">Yes. Everything over the legal weight is sent to the Edinburgh Assay Office and comes back with its hallmark before you collect it.</p>
        </details>
        <details className="fq__item">
          <summary className="fq__q m-text-6">Do you buy gold too?</summary>
          <p className="m-text fq__a">We do, at the day's rate, and we'll always give you the figure in writing. Most people decide to remake instead once they've seen the sketches.</p>
        </details>
        <details className="fq__item">
          <summary className="fq__q m-text-6">Can I see the work in progress?</summary>
          <p className="m-text fq__a">Every commission includes a visit to approve the wax model and another before the stone is set. Many clients drop in more often; the kettle's always on.</p>
        </details>
      </div>
    </section>
  );
}
