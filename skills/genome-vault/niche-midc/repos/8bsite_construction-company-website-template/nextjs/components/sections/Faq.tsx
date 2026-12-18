/** faq: questions and answers (native <details>) */
export default function Faq() {
  return (
    <section id="faq" data-8b-section="faq" aria-labelledby="faq-title">
      <div className="faq__head l-grid">
        <h2 id="faq-title" className="m-text-3" data-8b-motion="rise" data-8b-enter="92%">Before you call</h2>
        <p className="faq__intro m-text-5" data-8b-motion="rise" data-8b-enter="92%"><span className="chapter m-text-8"><span className="chapter__num">10</span><span className="chapter__label">( Questions )</span></span>The six things people ask us first.</p>
      </div>
      <div className="faq__list" data-8b-items=":scope > details">
        <details className="faq__item" data-8b-motion="rise" data-8b-enter="92%">
          <summary className="faq__q">
            <span className="faq__label m-text-8">( Area )</span>
            <span className="m-text-7">Where do you work?</span>
            <span className="faq__sign" aria-hidden="true" />
          </summary>
          <div className="faq__a">
            <p className="m-text">Brooklyn and the western half of Queens. For a whole-house job we also travel to Manhattan and Jersey City.</p>
          </div>
        </details>
        <details className="faq__item" data-8b-motion="rise" data-8b-enter="92%">
          <summary className="faq__q">
            <span className="faq__label m-text-8">( Size )</span>
            <span className="m-text-7">What is the smallest job you take?</span>
            <span className="faq__sign" aria-hidden="true" />
          </summary>
          <div className="faq__a">
            <p className="m-text">A single bathroom. We do not take repairs or handyman work; we are not set up to do them well.</p>
          </div>
        </details>
        <details className="faq__item" data-8b-motion="rise" data-8b-enter="92%">
          <summary className="faq__q">
            <span className="faq__label m-text-8">( Permits )</span>
            <span className="m-text-7">Who deals with permits and inspections?</span>
            <span className="faq__sign" aria-hidden="true" />
          </summary>
          <div className="faq__a">
            <p className="m-text">We do. Our expediter files the drawings, books every inspection and keeps the permit in your window.</p>
          </div>
        </details>
        <details className="faq__item" data-8b-motion="rise" data-8b-enter="92%">
          <summary className="faq__q">
            <span className="faq__label m-text-8">( Living in )</span>
            <span className="m-text-7">Can we stay in the house?</span>
            <span className="faq__sign" aria-hidden="true" />
          </summary>
          <div className="faq__a">
            <p className="m-text">For kitchens and bathrooms, usually yes. We seal off the work area with dust walls and leave you a temporary sink.</p>
          </div>
        </details>
        <details className="faq__item" data-8b-motion="rise" data-8b-enter="92%">
          <summary className="faq__q">
            <span className="faq__label m-text-8">( Payment )</span>
            <span className="m-text-7">How do payments work?</span>
            <span className="faq__sign" aria-hidden="true" />
          </summary>
          <div className="faq__a">
            <p className="m-text">A ten percent deposit, then a payment as each stage passes inspection. Never ahead of the work.</p>
          </div>
        </details>
        <details className="faq__item" data-8b-motion="rise" data-8b-enter="92%">
          <summary className="faq__q">
            <span className="faq__label m-text-8">( Start )</span>
            <span className="m-text-7">How soon can you start?</span>
            <span className="faq__sign" aria-hidden="true" />
          </summary>
          <div className="faq__a">
            <p className="m-text">Surveys within two weeks of your call. Building usually starts six to ten weeks after you sign.</p>
          </div>
        </details>
      </div>
    </section>
  );
}
