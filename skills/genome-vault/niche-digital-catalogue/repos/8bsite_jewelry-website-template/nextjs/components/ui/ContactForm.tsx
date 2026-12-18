'use client';

import { useState, type FormEvent } from 'react';

const ERROR = 'Please add your name and a valid email so we can reply.';
const DONE = 'Thank you — Morag will email you within a working day with two or three times to choose from.';

/**
 * The booking form. It only checks the name and email and shows a line: nothing is sent anywhere yet.
 * To receive requests, post new FormData(form) to your endpoint inside submit(), or remove the form.
 */
export default function ContactForm() {
  const [status, setStatus] = useState('');
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get('name') ?? '');
    const email = String(data.get('email') ?? '');
    const ok = name.trim() !== '' && /\S+@\S+\.\S+/.test(email);
    setStatus(ok ? DONE : ERROR);
    if (ok) form.reset();
  };
  return (
    <form data-8b-placeholder="form" className="m-surface-2 ct__form" action="#" method="post" noValidate onSubmit={submit}>
      <h3 className="m-text-6">Book A Visit</h3>
      {" "}
      <label className="m-field">
        <span className="m-field__label">Your name</span>
        <input className="m-field__input" name="name" type="text" autoComplete="name" required />
      </label>
      {" "}
      <label className="m-field">
        <span className="m-field__label">Email</span>
        <input className="m-field__input" name="email" type="email" autoComplete="email" required />
      </label>
      {" "}
      <label className="m-field">
        <span className="m-field__label">Phone (optional)</span>
        <input className="m-field__input" name="phone" type="tel" autoComplete="tel" />
      </label>
      {" "}
      <label className="m-field">
        <span className="m-field__label">What would you like to make?</span>
        {" "}
        <select className="m-field__input" name="topic">
          {" "}
          <option>Remake gold I already own</option>
          {" "}
          <option>An engagement ring</option>
          {" "}
          <option>Wedding bands</option>
          {" "}
          <option>A stand-in ring for a proposal</option>
          {" "}
          <option>Repair or care</option>
          {" "}
          <option>Something else</option>
          {" "}
        </select>
        {" "}
      </label>
      {" "}
      <label className="m-field ct__wide">
        <span className="m-field__label">Anything we should know</span>
        <textarea className="m-field__input" name="message" rows={4} />
      </label>
      {" "}
      <div className="ct__send">
        <button className="m-btn" type="submit">
          <span className="m-btn__label">Request A Time</span>
        </button>
        {" "}
        <p className="m-text-5 ct__status" role="status" aria-live="polite" data-error={ERROR} data-done={DONE}>{status}</p>
      </div>
    </form>
  );
}
