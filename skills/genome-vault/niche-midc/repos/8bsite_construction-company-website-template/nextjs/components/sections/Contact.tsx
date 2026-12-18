import ContactForm from '@/components/ui/ContactForm';

/** contact: site-visit request: address, phone, email, hours, a photo and a form (placeholders) (animation: scene:contact-lines) */
export default function Contact() {
  return (
    <section id="contact" data-8b-section="contact" aria-labelledby="contact-title">
      <h2 id="contact-title" className="contact__title m-text-2"><span className="contact__line contact__line--a">Book a</span> <span className="contact__line contact__line--b">site visit</span></h2>
      <div className="contact__grid l-grid">
        <div className="contact__info">
          <p className="m-text-5"><span className="chapter m-text-8"><span className="chapter__num">11</span><span className="chapter__label">( Visit )</span></span>Tell us about the house and we will call within one working day to book the survey.</p>
          <dl className="contact__details">
            <dt className="m-text-8">Office</dt>
            <dd className="m-text">100 Example Street, Brooklyn, NY 11217</dd>
            <dt className="m-text-8">Phone</dt>
            <dd className="m-text">
              <a data-8b-placeholder="phone" className="m-link" href="tel:+17180000000">(718) 000-0000</a>
            </dd>
            <dt className="m-text-8">Email</dt>
            <dd className="m-text">
              <a data-8b-placeholder="email" className="m-link" href="mailto:hello@ashlarbuild.example">hello@ashlarbuild.example</a>
            </dd>
            <dt className="m-text-8">Hours</dt>
            <dd className="m-text">Monday to Friday, 7:30–17:00. Saturdays by appointment.</dd>
          </dl>
          <figure className="contact__photo" data-8b-motion="frame">
            <img src="https://images.unsplash.com/photo-1649560065937-8405481a53d8?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8MXx8YnJvb2tseW4lMjBicm93bnN0b25lfGVufDF8MXx8fDE3OTEzNjU4NDd8MA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=690&amp;q=60" width="1600" height="2591" alt="A row of Brooklyn brownstones with bay windows and stoops" loading="lazy" />
          </figure>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
