// Multi-step wizard in React: per-step validation + explicit focus management.
//
// The focus move happens in a layout effect keyed on `step`, so it runs after
// React has swapped the panels but before the browser paints - no flicker, and
// focus is never left on a button that has just been unmounted.

import { useCallback, useLayoutEffect, useRef, useState } from 'react';

const STEPS = [
  { id: 'account', label: 'Account', fields: ['email', 'username'] },
  { id: 'address', label: 'Address', fields: ['street', 'postcode'] },
  { id: 'review', label: 'Review', fields: ['confirm'] },
];

const RULES = {
  email: (v) =>
    !v ? 'Enter your email address.'
    : /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) ? ''
    : 'That does not look like an email address.',
  username: (v) => (!v ? 'Choose a username.' : v.length < 3 ? 'Usernames are at least 3 characters.' : ''),
  street: (v) => (v ? '' : 'Enter your street address.'),
  postcode: (v) => (/^[A-Za-z0-9 -]{3,10}$/.test(v || '') ? '' : 'Enter a valid postcode.'),
  confirm: (v) => (v ? '' : 'Confirm your details before continuing.'),
};

export function useWizard(values) {
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [announcement, setAnnouncement] = useState('');

  const panelRef = useRef(null);
  const formRef = useRef(null);
  // null = "do not touch focus" (first paint, or a re-render for other reasons).
  const focusTarget = useRef(null);

  useLayoutEffect(() => {
    const target = focusTarget.current;
    if (!target) return;
    focusTarget.current = null;
    if (target === 'panel') panelRef.current?.focus();
    else formRef.current?.elements[target]?.focus();
  }, [step, errors]);

  const validateStep = useCallback(
    (index) => {
      const found = {};
      for (const name of STEPS[index].fields) {
        const message = RULES[name](values[name]);
        if (message) found[name] = message;
      }
      setErrors((prev) => {
        // Replace only this step's slice; later steps stay quiet.
        const next = { ...prev };
        for (const name of STEPS[index].fields) delete next[name];
        return { ...next, ...found };
      });
      return found;
    },
    [values],
  );

  const next = useCallback(() => {
    const found = validateStep(step);
    const failed = STEPS[step].fields.filter((n) => found[n]); // DOM order

    if (failed.length) {
      setAnnouncement(`${failed.length} problem${failed.length > 1 ? 's' : ''} on this step.`);
      focusTarget.current = failed[0];
      // errors changed -> the layout effect runs -> focus lands on the field.
      return false;
    }

    setAnnouncement('');
    focusTarget.current = 'panel';
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
    return true;
  }, [step, validateStep]);

  const back = useCallback(() => {
    setAnnouncement('');
    focusTarget.current = 'panel';
    setStep((s) => Math.max(s - 1, 0)); // no validation on the way back
  }, []);

  return { step, errors, announcement, next, back, validateStep, panelRef, formRef };
}

export function Wizard() {
  const [values, setValues] = useState({
    email: '', username: '', street: '', postcode: '', confirm: false,
  });
  const { step, errors, announcement, next, back, panelRef, formRef } = useWizard(values);
  const current = STEPS[step];

  const onChange = (e) => {
    const { name, type, value, checked } = e.target;
    setValues((v) => ({ ...v, [name]: type === 'checkbox' ? checked : value }));
  };

  return (
    <form ref={formRef} noValidate onSubmit={(e) => e.preventDefault()}>
      <ol>
        {STEPS.map((s, i) => (
          <li key={s.id} aria-current={i === step ? 'step' : undefined}>
            {s.label}
          </li>
        ))}
      </ol>

      <p role="status">{announcement}</p>

      {/* key={step} would remount the panel; we keep one node and re-label it
          so the focus target is stable across steps. */}
      <div
        ref={panelRef}
        role="group"
        tabIndex={-1}
        aria-labelledby={`${current.id}-heading`}
        onChange={onChange}
      >
        <h2 id={`${current.id}-heading`}>{current.label}</h2>

        {current.fields.map((name) => (
          <p key={name}>
            <label htmlFor={name}>{name}</label>
            <input
              id={name}
              name={name}
              type={name === 'confirm' ? 'checkbox' : 'text'}
              value={name === 'confirm' ? undefined : values[name]}
              checked={name === 'confirm' ? values[name] : undefined}
              aria-invalid={errors[name] ? true : undefined}
              aria-describedby={`${name}-error`}
              onChange={onChange}
            />
            {/* Rendered unconditionally so aria-describedby is never dangling. */}
            <span id={`${name}-error`}>{errors[name] || ''}</span>
          </p>
        ))}
      </div>

      {step > 0 && <button type="button" onClick={back}>Back</button>}
      {step < STEPS.length - 1 && <button type="button" onClick={next}>Next</button>}
      {step === STEPS.length - 1 && <button type="submit">Create account</button>}
    </form>
  );
}
