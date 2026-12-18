import { createStore, $, $$, paintError } from '../_lib/formstate.js';

/** Each step owns a set of field names. `Next` validates only those. */
const STEPS = [
  { fields: ['email', 'username'] },
  { fields: ['street', 'postcode'] },
  { fields: ['confirm'] },
];

const RULES = {
  email: (v) => (!v ? 'Enter your email address.' : /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) ? '' : 'That does not look like an email address.'),
  username: (v) => (!v ? 'Choose a username.' : v.length < 3 ? 'Usernames are at least 3 characters.' : ''),
  street: (v) => (!v ? 'Enter your street address.' : ''),
  postcode: (v) => (!v ? 'Enter your postcode.' : /^[A-Za-z0-9 -]{3,10}$/.test(v) ? '' : 'Postcodes are 3-10 letters, digits, spaces or hyphens.'),
  confirm: (v) => (v ? '' : 'Confirm your details before continuing.'),
};

export function mount(root) {
  const form = $('[data-wizard]', root);
  const announce = $('[data-announce]', root);
  const backBtn = $('[data-back]', root);
  const nextBtn = $('[data-next]', root);
  const submitBtn = $('[data-submit]', root);
  const panels = $$('[data-step]', root);
  const dots = $$('[data-step-dot]', root);

  const store = createStore(
    { email: '', username: '', street: '', postcode: '', confirm: false },
    { step: 0, furthestStep: 0, submitted: false },
  );

  // --- validation -----------------------------------------------------------

  function validateStep(index) {
    /** @type {Record<string,string>} */
    const found = {};
    for (const name of STEPS[index].fields) {
      const msg = RULES[name](store.getValue(name));
      if (msg) found[name] = msg;
    }
    // Only this step's errors are replaced; other steps keep whatever they had.
    const next = { ...store.getErrors() };
    for (const name of STEPS[index].fields) delete next[name];
    store.setErrors({ ...next, ...found });
    for (const name of STEPS[index].fields) paintError(root, name, found[name] || '');
    return found;
  }

  // --- rendering ------------------------------------------------------------

  function renderStep({ focus }) {
    const step = store.getMeta().step;

    panels.forEach((p, i) => {
      p.hidden = i !== step;
    });
    dots.forEach((d, i) => {
      const state = i === step ? 'current' : i < step ? 'done' : 'todo';
      d.dataset.state = state;
      if (i === step) d.setAttribute('aria-current', 'step');
      else d.removeAttribute('aria-current');
    });

    backBtn.hidden = step === 0;
    nextBtn.hidden = step === STEPS.length - 1;
    submitBtn.hidden = step !== STEPS.length - 1;

    if (step === STEPS.length - 1) renderReview();

    // Focus is moved explicitly. The browser would otherwise drop it on <body>
    // as soon as the button that was clicked gets hidden.
    if (focus) panels[step].focus();
  }

  function renderReview() {
    const dl = $('[data-review]', root);
    const v = store.getValues();
    dl.innerHTML = '';
    for (const [label, value] of [
      ['Email', v.email],
      ['Username', v.username],
      ['Street', v.street],
      ['Postcode', v.postcode],
    ]) {
      const dt = document.createElement('dt');
      dt.textContent = label;
      const dd = document.createElement('dd');
      dd.textContent = value || '—';
      dl.append(dt, dd);
    }
  }

  // --- navigation -----------------------------------------------------------

  function goNext() {
    const step = store.getMeta().step;
    const found = validateStep(step);
    const names = Object.keys(found);

    if (names.length) {
      announce.textContent =
        names.length === 1
          ? '1 problem on this step. Focus moved to it.'
          : `${names.length} problems on this step. Focus moved to the first.`;
      // First invalid *in DOM order*, not in object-key order.
      const first = STEPS[step].fields.find((n) => found[n]);
      root.querySelector(`[name="${first}"]`)?.focus();
      return;
    }

    announce.textContent = '';
    const next = Math.min(step + 1, STEPS.length - 1);
    store.setMeta({ step: next, furthestStep: Math.max(next, store.getMeta().furthestStep) });
    renderStep({ focus: true });
  }

  function goBack() {
    // Deliberately no validation: moving backwards through your own data
    // should never produce a new complaint.
    announce.textContent = '';
    store.setMeta({ step: Math.max(store.getMeta().step - 1, 0) });
    renderStep({ focus: true });
  }

  // --- wiring ---------------------------------------------------------------

  function onInput(e) {
    const el = e.target;
    if (!el.name) return;
    const value = el.type === 'checkbox' ? el.checked : el.value;
    store.setValue(el.name, value);
    // Re-validate a field that is already showing an error, so the message
    // clears as soon as it stops being true. Never validate a clean field
    // mid-typing.
    if (store.getErrors()[el.name]) {
      const msg = RULES[el.name](value);
      store.setError(el.name, msg);
      paintError(root, el.name, msg);
    }
  }

  function onBlur(e) {
    const el = e.target;
    if (!el.name) return;
    store.setTouched(el.name);
  }

  function onSubmit(e) {
    e.preventDefault();
    const found = validateStep(STEPS.length - 1);
    if (Object.keys(found).length) {
      root.querySelector(`[name="${Object.keys(found)[0]}"]`)?.focus();
      return;
    }
    store.setMeta({ submitted: true });
    announce.textContent = 'Account created.';
  }

  form.addEventListener('input', onInput);
  form.addEventListener('change', onInput);
  form.addEventListener('focusout', onBlur);
  form.addEventListener('submit', onSubmit);
  nextBtn.addEventListener('click', goNext);
  backBtn.addEventListener('click', goBack);

  renderStep({ focus: false });

  return {
    store,
    // exposed for tests and for the gallery's inspector
    api: { goNext, goBack, validateStep },
    destroy() {
      form.removeEventListener('input', onInput);
      form.removeEventListener('change', onInput);
      form.removeEventListener('focusout', onBlur);
      form.removeEventListener('submit', onSubmit);
      nextBtn.removeEventListener('click', goNext);
      backBtn.removeEventListener('click', goBack);
      store.destroy();
    },
  };
}
