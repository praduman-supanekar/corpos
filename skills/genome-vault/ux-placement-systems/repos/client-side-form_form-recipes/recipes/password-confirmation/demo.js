import { createStore, $, paintError } from '../_lib/formstate.js';

/**
 * Single-field rules. These look at one value and nothing else, which is
 * exactly why they can never answer "do the two passwords match?".
 */
const FIELD_RULES = {
  password: (v) => {
    if (!v) return 'Choose a password.';
    if (v.length < 8) return 'Passwords are at least 8 characters.';
    if (!/\d/.test(v)) return 'Include at least one digit.';
    return '';
  },
  // The confirmation's own rule is only about emptiness. Whether it *agrees*
  // with the password is the pair's business, below.
  confirm: (v) => (v ? '' : 'Confirm your password.'),
};

/** The cross-field rule. Takes both values because it is about both values. */
function matchRule(password, confirm) {
  if (!password || !confirm) return '';
  return password === confirm ? '' : 'Passwords do not match.';
}

export function mount(root) {
  const form = $('[data-pwpair]', root);
  const announce = $('[data-announce]', root);
  const badge = $('[data-match]', root);

  const store = createStore(
    { password: '', confirm: '' },
    { matches: false, pairShown: false, submitted: false },
  );

  // Two error *classes*, held apart on purpose.
  //   fieldErrors - produced by FIELD_RULES, one per field
  //   pairError   - produced by matchRule, belongs to neither field alone
  // Keeping them in separate variables is the whole trick: a pair check can
  // never blank out a strength error, and a strength check can never blank out
  // a mismatch. Merging them into one `errors[name] = msg` map is how the
  // stale-state bugs get in.
  /** @type {Record<string, string>} */
  let fieldErrors = { password: '', confirm: '' };
  let pairError = '';

  /**
   * The mismatch message stays hidden until the confirmation has been blurred
   * once - before that, "does not match" only means "you are still typing".
   * After the first blur the gate is permanently open and the message tracks
   * both fields live.
   */
  function pairVisible() {
    return Boolean(store.getMeta().pairShown);
  }

  function render() {
    const showPair = pairVisible();
    // Precedence inside the confirmation slot: its own rule first. An empty
    // confirmation should say "confirm your password", not "does not match".
    const confirmMessage = fieldErrors.confirm || (showPair ? pairError : '');

    paintError(root, 'password', fieldErrors.password);
    paintError(root, 'confirm', confirmMessage);

    // A mismatch does not make the *password* invalid - it may be a perfectly
    // good password. Only the confirmation gets aria-invalid for the pair.
    const { password, confirm } = store.getValues();
    const matches = Boolean(password) && password === confirm && !fieldErrors.password;

    badge.hidden = !matches;
    if (matches !== store.getMeta().matches) {
      store.setMeta({ matches });
      announce.textContent = matches ? 'Passwords match.' : '';
    }

    store.setErrors({ password: fieldErrors.password, confirm: confirmMessage });
  }

  /** Validate one field against its own rule. Does not touch `pairError`. */
  function validateField(name) {
    const rule = FIELD_RULES[name];
    if (!rule) return '';
    // Suppress a field's own message until it has been blurred, unless it is
    // already showing - the usual "don't shout mid-typing" rule.
    const wasShowing = Boolean(fieldErrors[name]);
    const message = rule(store.getValue(name));
    fieldErrors[name] = store.snapshot().touched[name] || wasShowing ? message : '';
    render();
    return fieldErrors[name];
  }

  /** Validate the pair. Does not touch `fieldErrors`. */
  function validatePair() {
    const { password, confirm } = store.getValues();
    pairError = matchRule(password, confirm);
    render();
    return pairError;
  }

  // --- wiring ---------------------------------------------------------------

  function onInput(e) {
    const el = e.target;
    if (!el.name || !(el.name in FIELD_RULES)) return;
    store.setValue(el.name, el.value);

    validateField(el.name);
    // Unconditional, on input from *either* field. This one line is the fix:
    // key the pair check to the pair, not to whichever input fired.
    validatePair();
  }

  function onBlur(e) {
    const el = e.target;
    if (!el.name || !(el.name in FIELD_RULES)) return;
    store.setTouched(el.name);
    if (el.name === 'confirm') store.setMeta({ pairShown: true });
    validateField(el.name);
    validatePair();
  }

  function onSubmit(e) {
    e.preventDefault();
    // On submit every gate opens: touch both fields, force both classes.
    store.setTouched('password');
    store.setTouched('confirm');
    store.setMeta({ pairShown: true });
    fieldErrors = {
      password: FIELD_RULES.password(store.getValue('password')),
      confirm: FIELD_RULES.confirm(store.getValue('confirm')),
    };
    validatePair();

    const firstBad = ['password', 'confirm'].find(
      (n) => store.getErrors()[n], // DOM order, and render() has just filled this in
    );
    if (firstBad) {
      root.querySelector(`[name="${firstBad}"]`)?.focus();
      announce.textContent = 'Fix the highlighted field.';
      return;
    }
    store.setMeta({ submitted: true });
    announce.textContent = 'Password set.';
  }

  form.addEventListener('input', onInput);
  form.addEventListener('focusout', onBlur);
  form.addEventListener('submit', onSubmit);

  render();

  return {
    store,
    // exposed for tests and for the gallery's inspector
    api: { validateField, validatePair },
    destroy() {
      form.removeEventListener('input', onInput);
      form.removeEventListener('focusout', onBlur);
      form.removeEventListener('submit', onSubmit);
      store.destroy();
    },
  };
}
