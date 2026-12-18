// Conditional fields: hide a branch and its state goes with it.
//
// The two rules that keep this from rotting:
//   1. Hiding a branch deletes its values AND its errors. An error left behind
//      on a hidden field blocks submit with a message nobody can see.
//   2. Hidden controls must be `disabled`, not just `hidden`. Only `disabled`
//      keeps them out of `new FormData(form)`.

const BRANCHES = [
  { id: 'region', fields: ['region'], when: (v) => v.country === 'US' || v.country === 'CA' },
  { id: 'delivery', fields: ['deliveryStreet', 'deliveryCity'], when: (v) => v.hasDelivery === true },
  { id: 'other', fields: ['hearAboutOther'], when: (v) => v.hearAbout === 'other' },
];

const RULES = {
  name: (v) => (v ? '' : 'Enter your full name.'),
  country: (v) => (v ? '' : 'Choose a country.'),
  hearAbout: (v) => (v ? '' : 'Choose an option.'),
  region: (v) => (v ? '' : 'Choose a state or province.'),
  deliveryStreet: (v) => (v ? '' : 'Enter the delivery street.'),
  deliveryCity: (v) => (v ? '' : 'Enter the delivery city.'),
  hearAboutOther: (v) => (v && v.trim().length >= 3 ? '' : 'Tell us where you heard about us.'),
};

const BASE_FIELDS = ['name', 'country', 'hasDelivery', 'hearAbout'];

export function createConditionalForm(form) {
  const values = { name: '', country: '', hasDelivery: false, hearAbout: '' };
  let errors = {};
  const shown = new Map(BRANCHES.map((b) => [b.id, false]));

  const panel = (id) => form.querySelector(`[data-branch="${id}"]`);
  const controls = (id) => [...panel(id).querySelectorAll('input, select, textarea')];

  function paint(name, message) {
    const slot = form.querySelector(`[data-error-for="${name}"]`);
    if (slot) slot.textContent = message || '';
    const el = form.elements[name];
    if (el && !el.disabled) el.toggleAttribute('aria-invalid', Boolean(message));
  }

  /** Names that exist right now. Everything downstream iterates this, not RULES. */
  function visibleFields() {
    const names = [...BASE_FIELDS];
    for (const b of BRANCHES) if (shown.get(b.id)) names.push(...b.fields);
    const order = [...form.querySelectorAll('[name]')].map((el) => el.name);
    return names.sort((a, b) => order.indexOf(a) - order.indexOf(b));
  }

  function sync() {
    for (const branch of BRANCHES) {
      const show = Boolean(branch.when(values));
      if (show === shown.get(branch.id)) continue;
      shown.set(branch.id, show);
      panel(branch.id).hidden = !show;

      for (const el of controls(branch.id)) {
        el.disabled = !show;
        // Re-showing starts clean. Restoring the previous answers silently is a
        // good way to submit data the user stopped agreeing with.
        if (el.type === 'checkbox') el.checked = false;
        else el.value = '';
      }

      for (const name of branch.fields) {
        if (show) {
          values[name] = '';
        } else {
          delete values[name];
          delete errors[name]; // the orphan-error fix, in one line
          paint(name, '');
        }
      }
    }
    form.querySelector('[name="hasDelivery"]').setAttribute('aria-expanded', String(shown.get('delivery')));
  }

  /** Rules for a branch apply only while the branch is on screen. */
  function validate() {
    const found = {};
    for (const name of visibleFields()) {
      const message = RULES[name] ? RULES[name](values[name]) : '';
      if (message) found[name] = message;
      paint(name, message);
    }
    errors = found;
    return found;
  }

  form.addEventListener('input', (e) => {
    const el = e.target;
    if (!el.name) return;
    values[el.name] = el.type === 'checkbox' ? el.checked : el.value;
    if (errors[el.name]) {
      const message = RULES[el.name](values[el.name]);
      if (message) errors[el.name] = message;
      else delete errors[el.name];
      paint(el.name, message);
    }
    sync();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const found = validate();
    const failed = visibleFields().filter((n) => found[n]);
    if (failed.length) {
      // A disabled control cannot take focus, so the visible-only list is not
      // a nicety - focusing a hidden field would silently do nothing.
      form.elements[failed[0]].focus();
      return;
    }
    // Contains exactly the visible fields, because the rest are disabled.
    console.log(Object.fromEntries(new FormData(form)));
  });

  sync();
  return { validate, visibleFields, values, get errors() { return errors; } };
}
