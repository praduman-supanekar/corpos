'use client';

import { useState, type FormEvent } from 'react';

const OK = 'Thank you. We will call within one working day to book your survey.';
const ERROR = 'Please add your name and an email or a phone number.';

/** The visit request form. It only checks the fields and shows a line: nothing is sent anywhere yet. */
export default function ContactForm() {
  const [status, setStatus] = useState('');
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const filled = (name: string) => String(data.get(name) || '').trim();
    const valid = filled('name') && (filled('email') || filled('phone'));
    setStatus(valid ? OK : ERROR);
    if (valid) form.reset();
  };
  return (
    <form data-8b-placeholder="form" className="contact__form" action="#" method="post" noValidate onSubmit={submit}>
      <span className="contact__sheet" aria-hidden="true" />
      {" "}
      <div className="m-dim contact__width" data-8b-motion="measure" data-8b-enter="86%" aria-hidden="true">
        <span className="m-dim__line" />
        <span className="m-dim__label">Half a day on site</span>
      </div>
      <div className="m-dim-2 contact__height" data-8b-motion="measure" data-8b-enter="86%" aria-hidden="true">
        <span className="m-dim-2__line" />
        <span className="m-dim-2__label">One fixed number</span>
      </div>
      <div className="contact__pair">
        <label className="m-field">
          <span className="m-field__label">Your name</span>
          <input className="m-field__input" name="name" type="text" autoComplete="name" required />
        </label>
        {" "}
        <label className="m-field">
          <span className="m-field__label">Phone</span>
          <input className="m-field__input" name="phone" type="tel" autoComplete="tel" />
        </label>
      </div>
      {" "}
      <label className="m-field">
        <span className="m-field__label">Email</span>
        <input className="m-field__input" name="email" type="email" autoComplete="email" />
      </label>
      {" "}
      <label className="m-field">
        <span className="m-field__label">Address of the house</span>
        <input className="m-field__input" name="address" type="text" autoComplete="street-address" />
      </label>
      {" "}
      <label className="m-field">
        <span className="m-field__label">Kind of job</span>
        <select className="m-field__input" name="job">
          <option>Kitchen</option>
          <option>Bathroom</option>
          <option>Loft</option>
          <option>Rear extension</option>
          <option>Restoration</option>
          <option>Not sure yet</option>
        </select>
      </label>
      {" "}
      <label className="m-field">
        <span className="m-field__label">Tell us about the house</span>
        <textarea className="m-field__input" name="message" rows={3} />
      </label>
      {" "}
      <div className="contact__send">
        <button className="m-btn" type="submit">
          <span className="m-btn__label">Request a visit</span>
        </button>
        {" "}
        <p className="contact__status m-text" role="status" aria-live="polite">{status}</p>
      </div>
      {" "}
      <template id="contact-ok" dangerouslySetInnerHTML={{ __html: OK }} />
      {" "}
      <template id="contact-error" dangerouslySetInnerHTML={{ __html: ERROR }} />
    </form>
  );
}
