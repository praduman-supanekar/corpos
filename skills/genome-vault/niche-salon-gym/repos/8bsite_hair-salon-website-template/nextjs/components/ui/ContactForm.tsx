'use client';

import { useState, type FormEvent } from 'react';

const SENT = "Thank you — we'll call you back within one working day.";
const MISSING = 'Please add your name and a phone number or email.';

/** The booking form. It only checks the two required fields and shows a line: nothing is sent anywhere yet. */
export default function ContactForm() {
  const [status, setStatus] = useState<string | null>(null);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const missing = [...form.querySelectorAll<HTMLInputElement>('[required]')].some(field => !field.value.trim());
    setStatus(missing ? MISSING : SENT);
    if (!missing) form.reset();
  };
  return (
    <form data-8b-placeholder="form" className="contact__form" action="#" method="post" noValidate onSubmit={submit}>
      <label className="m-field">
        <span className="m-field__label">Your name</span>
        <input className="m-field__input" name="name" type="text" autoComplete="name" required />
      </label>
      {" "}
      <label className="m-field">
        <span className="m-field__label">Phone or email</span>
        <input className="m-field__input" name="contact" type="text" autoComplete="email" required />
      </label>
      {" "}
      <label className="m-field">
        <span className="m-field__label">What are we doing?</span>
        {" "}
        <select className="m-field__input" name="service">
          {" "}
          <option>Cut</option>
          {" "}
          <option>Colour</option>
          {" "}
          <option>Lightening</option>
          {" "}
          <option>Transformation day</option>
          {" "}
          <option>Not sure yet — consultation</option>
          {" "}
        </select>
        {" "}
      </label>
      {" "}
      <label className="m-field">
        <span className="m-field__label">Best day</span>
        {" "}
        <select className="m-field__input" name="day">
          {" "}
          <option>Any day</option>
          {" "}
          <option>Tuesday</option>
          {" "}
          <option>Wednesday</option>
          {" "}
          <option>Thursday late</option>
          {" "}
          <option>Friday</option>
          {" "}
          <option>Saturday</option>
          {" "}
        </select>
        {" "}
      </label>
      {" "}
      <label className="m-field contact__wide">
        <span className="m-field__label">Anything we should know</span>
        <textarea className="m-field__input" name="note" rows={4} />
      </label>
      {" "}
      <button className="m-btn-3 contact__submit" type="submit">
        <span className="m-btn-3__label">Request a chair</span>
      </button>
      {" "}
      <p className="m-text-4 contact__status" role="status" hidden={status === null} data-sent={SENT} data-missing={MISSING}>{status}</p>
    </form>
  );
}
