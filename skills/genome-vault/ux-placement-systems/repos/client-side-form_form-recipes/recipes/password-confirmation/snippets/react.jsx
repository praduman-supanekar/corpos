// Cross-field password confirmation in React.
//
// In React the stale-verdict bug takes a specific shape: people put the match
// check in a `useEffect` with `[confirm]` as the dependency array. Editing the
// password then does not re-run it. Derive the pair error during render from
// both values instead - there is no dependency array to get wrong.

import { useMemo, useState } from 'react';

const FIELD_RULES = {
  password: (v) =>
    !v ? 'Choose a password.'
    : v.length < 8 ? 'Passwords are at least 8 characters.'
    : !/\d/.test(v) ? 'Include at least one digit.'
    : '',
  confirm: (v) => (v ? '' : 'Confirm your password.'),
};

const matchRule = (password, confirm) =>
  !password || !confirm ? '' : password === confirm ? '' : 'Passwords do not match.';

export function usePasswordPair() {
  const [values, setValues] = useState({ password: '', confirm: '' });
  const [touched, setTouched] = useState({ password: false, confirm: false });
  const [submitted, setSubmitted] = useState(false);

  // Derived, not stored. Both values are inputs, so both re-run it.
  const pairError = useMemo(
    () => matchRule(values.password, values.confirm),
    [values.password, values.confirm],
  );

  const show = (name) => touched[name] || submitted;
  // Sticky gate: the mismatch is withheld until the confirmation has been
  // blurred once, then updates live from either field.
  const pairShown = touched.confirm || submitted;

  const fieldErrors = {
    password: show('password') ? FIELD_RULES.password(values.password) : '',
    confirm: show('confirm') ? FIELD_RULES.confirm(values.confirm) : '',
  };

  // Merge only at the end. The two classes never overwrite one another; the
  // field rule simply gets the more specific slot.
  const errors = {
    password: fieldErrors.password,
    confirm: fieldErrors.confirm || (pairShown ? pairError : ''),
  };

  const onChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
  };
  const onBlur = (e) => {
    const { name } = e.target;
    setTouched((t) => ({ ...t, [name]: true }));
  };

  return {
    values, errors, pairError, submitted, setSubmitted,
    matches: Boolean(values.password) && values.password === values.confirm,
    onChange, onBlur,
  };
}

export function PasswordFields() {
  const { values, errors, matches, setSubmitted, onChange, onBlur } = usePasswordPair();

  const onSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true); // opens every gate at once
    // Errors for this render are computed above; re-derive rather than trust
    // the render we are currently in, which predates setSubmitted.
    const blocking =
      FIELD_RULES.password(values.password) ||
      FIELD_RULES.confirm(values.confirm) ||
      matchRule(values.password, values.confirm);
    if (blocking) return;
    // submit for real here
  };

  return (
    <form noValidate onSubmit={onSubmit}>
      <p>
        <label htmlFor="pw">Password</label>
        <input
          id="pw"
          name="password"
          type="password"
          autoComplete="new-password"
          value={values.password}
          onChange={onChange}
          onBlur={onBlur}
          aria-invalid={errors.password ? true : undefined}
          aria-describedby="pw-error"
        />
        {/* Always rendered so the aria-describedby reference never dangles. */}
        <span id="pw-error">{errors.password}</span>
      </p>

      <p>
        <label htmlFor="pw2">Confirm password</label>
        <input
          id="pw2"
          name="confirm"
          type="password"
          autoComplete="new-password"
          value={values.confirm}
          onChange={onChange}
          onBlur={onBlur}
          /* Only the confirmation is marked invalid for a mismatch - the
             password itself may be entirely valid. */
          aria-invalid={errors.confirm ? true : undefined}
          aria-describedby="pw2-error"
        />
        <span id="pw2-error">{errors.confirm}</span>
      </p>

      <p role="status">{matches ? 'Passwords match.' : ''}</p>
      <button type="submit">Set password</button>
    </form>
  );
}
