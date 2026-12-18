// Multi-step wizard: per-step validation + explicit focus management.
//
// The two rules that make this accessible:
//   1. Next validates ONLY the fields the current step owns.
//   2. Every step change moves focus deliberately - to the new panel on success,
//      to the first invalid control on failure. Never leave it to the browser.

const STEPS = [
  { id: 'account', fields: ['email', 'username'] },
  { id: 'address', fields: ['street', 'postcode'] },
  { id: 'review', fields: ['confirm'] },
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

export function createWizard(form) {
  const panels = [...form.querySelectorAll('[data-step]')];
  const announce = form.querySelector('[data-announce]');
  let step = 0;
  let errors = {};

  const valueOf = (name) => {
    const el = form.elements[name];
    return el.type === 'checkbox' ? el.checked : el.value;
  };

  function paint(name, message) {
    const el = form.elements[name];
    el.toggleAttribute('aria-invalid', Boolean(message));
    form.querySelector(`[data-error-for="${name}"]`).textContent = message || '';
  }

  /** Validate one step in isolation. Returns { field: message } for failures. */
  function validateStep(index) {
    const found = {};
    for (const name of STEPS[index].fields) {
      const message = RULES[name](valueOf(name));
      if (message) found[name] = message;
      paint(name, message);
    }
    // Replace only this step's slice of the error map.
    errors = { ...errors };
    for (const name of STEPS[index].fields) delete errors[name];
    errors = { ...errors, ...found };
    return found;
  }

  function show(index, { focus }) {
    step = index;
    panels.forEach((p, i) => (p.hidden = i !== index));
    form.querySelectorAll('[data-step-dot]').forEach((dot, i) => {
      if (i === index) dot.setAttribute('aria-current', 'step');
      else dot.removeAttribute('aria-current');
    });

    // The panel carries tabindex="-1" and aria-labelledby pointing at its
    // heading, so focusing it announces "Address, group" and nothing else.
    if (focus) panels[index].focus();
  }

  function next() {
    const found = validateStep(step);
    const failed = Object.keys(found);

    if (failed.length) {
      announce.textContent = `${failed.length} problem${failed.length > 1 ? 's' : ''} on this step.`;
      // DOM order, not Object.keys order - the first field the user would reach.
      const firstName = STEPS[step].fields.find((n) => found[n]);
      form.elements[firstName].focus();
      return false;
    }

    announce.textContent = '';
    show(Math.min(step + 1, STEPS.length - 1), { focus: true });
    return true;
  }

  // Back never validates. Reviewing what you already typed is not an error.
  function back() {
    announce.textContent = '';
    show(Math.max(step - 1, 0), { focus: true });
  }

  form.querySelector('[data-next]').addEventListener('click', next);
  form.querySelector('[data-back]').addEventListener('click', back);

  // Re-validate on input only while a message is already showing, so errors
  // clear as soon as they stop being true but never appear mid-typing.
  form.addEventListener('input', (e) => {
    const { name } = e.target;
    if (name && errors[name]) {
      const message = RULES[name](valueOf(name));
      if (message) errors[name] = message;
      else delete errors[name];
      paint(name, message);
    }
  });

  show(0, { focus: false });
  return { next, back, validateStep, get step() { return step; }, get errors() { return errors; } };
}
