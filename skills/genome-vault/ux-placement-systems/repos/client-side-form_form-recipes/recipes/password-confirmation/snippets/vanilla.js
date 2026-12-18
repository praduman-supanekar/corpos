// Cross-field password confirmation.
//
// The two rules that matter:
//   1. The pair check is triggered by *either* field. Wiring it to the
//      confirmation only leaves a stale "matches" verdict the moment someone
//      goes back and edits the password.
//   2. Single-field errors and the pair error live in separate stores and are
//      merged only at paint time, so neither can erase the other.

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

export function createPasswordPair(form) {
  const fieldErrors = { password: '', confirm: '' };
  const touched = { password: false, confirm: false };
  let pairError = '';
  // Sticky: once the confirmation has been blurred, the mismatch message is
  // allowed to appear and from then on it tracks both fields on every keystroke.
  let pairShown = false;

  const valueOf = (name) => form.elements[name].value;

  function paint(name, message) {
    const el = form.elements[name];
    el.toggleAttribute('aria-invalid', Boolean(message));
    form.querySelector(`[data-error-for="${name}"]`).textContent = message || '';
  }

  function render() {
    // Field rule wins the slot: an empty confirmation deserves "confirm your
    // password", not the vaguer "passwords do not match".
    const confirmMessage = fieldErrors.confirm || (pairShown ? pairError : '');
    paint('password', fieldErrors.password);
    paint('confirm', confirmMessage);

    const matches = Boolean(valueOf('password')) && valueOf('password') === valueOf('confirm');
    form.querySelector('[data-match]').hidden = !matches || Boolean(fieldErrors.password);
    return { password: fieldErrors.password, confirm: confirmMessage };
  }

  /** One field, its own rule. Never looks at the other field. */
  function validateField(name) {
    const message = FIELD_RULES[name](valueOf(name));
    // Don't shout at a field the user has not left yet, but do keep updating a
    // message that is already on screen.
    fieldErrors[name] = touched[name] || fieldErrors[name] ? message : '';
    return render();
  }

  /** The pair, both values. Never writes into fieldErrors. */
  function validatePair() {
    pairError = matchRule(valueOf('password'), valueOf('confirm'));
    return render();
  }

  form.addEventListener('input', (e) => {
    const { name } = e.target;
    if (!(name in FIELD_RULES)) return;
    validateField(name);
    validatePair(); // unconditional - this is the fix for the stale verdict
  });

  form.addEventListener('focusout', (e) => {
    const { name } = e.target;
    if (!(name in FIELD_RULES)) return;
    touched[name] = true;
    if (name === 'confirm') pairShown = true;
    validateField(name);
    validatePair();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    touched.password = true;
    touched.confirm = true;
    pairShown = true;
    validateField('password');
    validateField('confirm');
    const errors = validatePair();
    const firstBad = ['password', 'confirm'].find((n) => errors[n]);
    if (firstBad) {
      form.elements[firstBad].focus();
      return;
    }
    form.dispatchEvent(new CustomEvent('password:set', { detail: { password: valueOf('password') } }));
  });

  return { validateField, validatePair };
}
