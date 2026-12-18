// Accessible error summary in React.
//
// The rules that matter:
//   1. Focus the summary, not the first invalid field. The user should learn
//      there are four problems before being dropped into one of them.
//   2. role="alert" AND a focus move = the list announced twice. Pick the focus
//      move: it serves sighted keyboard users too, and it leaves the user with
//      the links one Tab away.
//   3. Re-focus on EVERY failed submit, not just the first. In React that means
//      keying the effect on a submit counter - `errors` may be deep-equal on the
//      second attempt, and focus() on an already-focused node does nothing.

import { useLayoutEffect, useRef, useState } from 'react';

const FIELDS = [
  { name: 'name', label: 'Full name', kind: 'text' },
  { name: 'email', label: 'Email address', kind: 'email' },
  { name: 'plan', label: 'Plan', kind: 'select' },
  { name: 'contact', label: 'How should we contact you?', kind: 'radio' },
  { name: 'terms', label: 'I accept the terms of service', kind: 'checkbox' },
]; // declaration order == DOM order, so this list is the summary's order

const RULES = {
  name: (v) => (v && v.trim() ? '' : 'Enter your full name.'),
  email: (v) => (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v || '') ? '' : 'Enter a valid email address.'),
  plan: (v) => (v ? '' : 'Choose a plan.'),
  contact: (v) => (v ? '' : 'Choose how we should contact you.'),
  terms: (v) => (v ? '' : 'You must accept the terms of service.'),
};

const CONTACT_OPTIONS = ['email', 'phone', 'post'];

export function SignupForm() {
  const [values, setValues] = useState({ name: '', email: '', plan: '', contact: '', terms: false });
  const [errors, setErrors] = useState({});
  const [submitCount, setSubmitCount] = useState(0);
  const [failedAt, setFailedAt] = useState(0); // submitCount of the last failure

  const formRef = useRef(null);
  const summaryRef = useRef(null);

  // Keyed on failedAt, so submit #2 with identical errors still moves focus.
  useLayoutEffect(() => {
    if (failedAt > 0) summaryRef.current?.focus();
  }, [failedAt]);

  /** A radio group has no focusable element of its own; target the checked
   *  radio, or the first when none is checked - where Tab would land anyway. */
  const targetFor = (name) => {
    const el = formRef.current?.elements[name];
    if (el instanceof RadioNodeList) return [...el].find((r) => r.checked) || el[0];
    return el;
  };

  const order = FIELDS.map((f) => f.name).filter((n) => errors[n]);

  function onSubmit(e) {
    e.preventDefault();
    const found = {};
    for (const { name } of FIELDS) {
      const message = RULES[name](values[name]);
      if (message) found[name] = message;
    }
    setErrors(found);
    setSubmitCount((c) => c + 1);
    if (Object.keys(found).length) setFailedAt(submitCount + 1);
    else setFailedAt(0); // valid: the summary unmounts on the next render
  }

  const set = (name) => (e) =>
    setValues((v) => ({ ...v, [name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit}>
      {failedAt > 0 && order.length > 0 && (
        // No role="alert" - see the note at the top. Unmounted (not hidden)
        // when the form validates, so it cannot be tabbed to or found in a
        // heading list while stale.
        <div ref={summaryRef} tabIndex={-1} role="group" aria-labelledby="summary-heading">
          <h2 id="summary-heading">
            {order.length === 1
              ? 'There is 1 problem with this form'
              : `There are ${order.length} problems with this form`}
          </h2>
          <ol>
            {order.map((name) => (
              <li key={name}>
                <a
                  href={`#${targetFor(name)?.id ?? name}`}
                  onClick={(e) => {
                    // The fragment scrolls but does not reliably focus.
                    e.preventDefault();
                    targetFor(name)?.focus();
                  }}
                >
                  {FIELDS.find((f) => f.name === name).label}: {errors[name]}
                </a>
              </li>
            ))}
          </ol>
        </div>
      )}

      <p>
        <label htmlFor="f-name">Full name</label>
        <input id="f-name" name="name" value={values.name} onChange={set('name')}
          aria-invalid={errors.name ? true : undefined} aria-describedby="f-name-err" />
        <span id="f-name-err">{errors.name || ''}</span>
      </p>

      <p>
        <label htmlFor="f-email">Email address</label>
        <input id="f-email" name="email" type="email" value={values.email} onChange={set('email')}
          aria-invalid={errors.email ? true : undefined} aria-describedby="f-email-err" />
        <span id="f-email-err">{errors.email || ''}</span>
      </p>

      <p>
        <label htmlFor="f-plan">Plan</label>
        <select id="f-plan" name="plan" value={values.plan} onChange={set('plan')}
          aria-invalid={errors.plan ? true : undefined} aria-describedby="f-plan-err">
          <option value="">Choose a plan</option>
          <option value="free">Free</option>
          <option value="team">Team</option>
        </select>
        <span id="f-plan-err">{errors.plan || ''}</span>
      </p>

      {/* aria-invalid and aria-describedby go on the fieldset: the message is
          about the group, and repeating it on each radio is pure noise. */}
      <fieldset aria-invalid={errors.contact ? true : undefined} aria-describedby="f-contact-err">
        <legend>How should we contact you?</legend>
        {CONTACT_OPTIONS.map((opt) => (
          <label key={opt} htmlFor={`f-contact-${opt}`}>
            <input id={`f-contact-${opt}`} type="radio" name="contact" value={opt}
              checked={values.contact === opt} onChange={set('contact')} />
            {opt}
          </label>
        ))}
      </fieldset>
      <span id="f-contact-err">{errors.contact || ''}</span>

      <p>
        <label htmlFor="f-terms">
          <input id="f-terms" name="terms" type="checkbox" checked={values.terms} onChange={set('terms')}
            aria-invalid={errors.terms ? true : undefined} aria-describedby="f-terms-err" />
          I accept the terms of service
        </label>
        <span id="f-terms-err">{errors.terms || ''}</span>
      </p>

      <button type="submit">Create account</button>
    </form>
  );
}
