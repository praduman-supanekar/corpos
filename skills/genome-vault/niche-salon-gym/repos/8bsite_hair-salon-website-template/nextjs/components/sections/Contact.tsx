import type { CSSProperties } from 'react';
import ContactForm from '@/components/ui/ContactForm';

/** contact: booking: heading, lede, address, phone, email, opening hours, request form, three rule notes and a studio photo */
export default function Contact() {
  return (
    <section id="contact" className="contact" data-8b-section="contact" aria-labelledby="contact-title">
      <div className="contact__intro">
        <h2 className="m-text-2 contact__title" id="contact-title">Book a chair</h2>
        <p className="m-text-4 contact__lede">Tell us what you want to change and when you're free. We call back within one working day to fix the time and your patch test.</p>
        <address className="contact__details">
          <p className="m-text">Unit 1, 1 Example Street<br />Northern Quarter, Manchester M1 0ZZ</p>
          <p className="m-text">
            <a data-8b-placeholder="phone" className="m-link" href="tel:+441610000000">0161 000 0000</a>
          </p>
          <p className="m-text">
            <a data-8b-placeholder="email" className="m-link" href="mailto:chairs@undertone.example">chairs@undertone.example</a>
          </p>
        </address>
        <dl className="contact__hours">
          <div>
            <dt className="m-text-3">Tue – Wed</dt>
            <dd className="m-text">10am – 7pm</dd>
          </div>
          <div>
            <dt className="m-text-3">Thursday</dt>
            <dd className="m-text">10am – 11pm</dd>
          </div>
          <div>
            <dt className="m-text-3">Friday</dt>
            <dd className="m-text">9am – 6pm</dd>
          </div>
          <div>
            <dt className="m-text-3">Saturday</dt>
            <dd className="m-text">9am – 5pm</dd>
          </div>
          <div>
            <dt className="m-text-3">Sun – Mon</dt>
            <dd className="m-text">Closed</dd>
          </div>
        </dl>
      </div>
      <ContactForm />
      <ul className="contact__rules" data-8b-items=":scope > .contact__rule">
        <li className="m-surface contact__rule" data-8b-motion="stamp" style={{ '--stamp-rotate-to': "-2deg" } as CSSProperties} data-8b-enter="90%">
          <p className="m-text-3">Patch test</p>
          <p className="m-text">48 hours before any colour. Ten minutes, free, at the front desk.</p>
        </li>
        <li className="m-surface contact__rule" data-8b-motion="stamp" style={{ '--stamp-rotate-to': "1.5deg" } as CSSProperties} data-8b-enter="90%">
          <p className="m-text-3">Deposit</p>
          <p className="m-text">£20 holds your chair and comes off the bill.</p>
        </li>
        <li className="m-surface contact__rule" data-8b-motion="stamp" style={{ '--stamp-rotate-to': "-1deg" } as CSSProperties} data-8b-enter="90%">
          <p className="m-text-3">Moving it</p>
          <p className="m-text">Give us 24 hours and it costs nothing.</p>
        </li>
      </ul>
      <figure className="contact__photo" data-8b-motion="tear">
        <img src="https://images.unsplash.com/photo-1746723378067-83a345ff3160?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8NXx8aGFpciUyMHNhbG9uJTIwaW50ZXJpb3J8ZW58MXwwfHx8MTc5MTM4MTI2NHww&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=570&amp;q=60" width="1600" height="1067" alt="The studio: white walls, an arched doorway and shelves of colour behind the front desk" loading="lazy" />
      </figure>
    </section>
  );
}
