import { createStore, $, $$, paintError } from '../_lib/formstate.js';

/**
 * Fields that are always present. Branch fields are deliberately NOT listed
 * here - they only exist in the value map while their branch is visible.
 */
const BASE_FIELDS = ['name', 'country', 'hasDelivery', 'hearAbout'];

/**
 * One declaration per branch: the names it owns, and a predicate over the
 * current values. Nothing else in the file knows which control drives which
 * branch, so adding a branch is one entry, not four edits.
 */
const BRANCHES = [
  {
    id: 'region',
    fields: ['region'],
    // Only the US and Canada have a state/province in this form's model.
    when: (v) => v.country === 'US' || v.country === 'CA',
    label: 'State or province',
  },
  {
    id: 'delivery',
    fields: ['deliveryStreet', 'deliveryCity'],
    when: (v) => v.hasDelivery === true,
    label: 'Delivery address',
  },
  {
    id: 'other',
    fields: ['hearAboutOther'],
    when: (v) => v.hearAbout === 'other',
    label: 'Where you heard about us',
  },
];

/** Rules for every field, branch or not. Only visible fields are ever run. */
const RULES = {
  name: (v) => (v ? '' : 'Enter your full name.'),
  country: (v) => (v ? '' : 'Choose a country.'),
  hasDelivery: () => '',
  hearAbout: (v) => (v ? '' : 'Choose an option.'),
  region: (v) => (v ? '' : 'Choose a state or province.'),
  deliveryStreet: (v) => (v ? '' : 'Enter the delivery street.'),
  deliveryCity: (v) => (v ? '' : 'Enter the delivery city.'),
  hearAboutOther: (v) =>
    !v ? 'Tell us where you heard about us.' : v.trim().length < 3 ? 'Give us a little more than that.' : '',
};

const REGIONS = {
  US: ['California', 'New York', 'Texas', 'Washington'],
  CA: ['Alberta', 'British Columbia', 'Ontario', 'Quebec'],
};

export function mount(root) {
  const form = $('[data-conditional]', root);
  const announce = $('[data-announce]', root);
  const payload = $('[data-payload]', root);
  const regionSelect = $('[name="region"]', root);
  const deliveryToggle = $('[name="hasDelivery"]', root);

  const store = createStore(
    { name: '', country: '', hasDelivery: false, hearAbout: '' },
    { visible: [...BASE_FIELDS], errorCount: 0 },
  );

  /** Every branch starts hidden, so every branch starts disabled. */
  const branchState = new Map(BRANCHES.map((b) => [b.id, false]));

  // --- branch plumbing ------------------------------------------------------

  const branchEl = (id) => $(`[data-branch="${id}"]`, root);
  const controlsOf = (id) => $$('input, select, textarea', branchEl(id));

  /**
   * The whole point of the recipe.
   *
   * (a) Hiding a branch calls `store.removeValues()`, which deletes the values
   *     AND the errors AND the touched flags in one operation. Leave the error
   *     behind and the next submit fails on a message rendered inside a hidden
   *     container: the form refuses to submit and nothing is highlighted.
   * (b) Hidden controls are `disabled`, not merely `hidden`. `hidden` is a
   *     presentation hint; `new FormData(form)` still picks the control up.
   *     `disabled` is the thing that actually removes it from the payload.
   * (c) A branch that comes back comes back empty. Restoring old values behind
   *     the user's back submits data they last looked at three answers ago.
   */
  function syncBranches() {
    const values = store.getValues();
    const changes = [];

    for (const branch of BRANCHES) {
      const shouldShow = Boolean(branch.when(values));
      if (shouldShow === branchState.get(branch.id)) continue;

      branchState.set(branch.id, shouldShow);
      const el = branchEl(branch.id);
      el.hidden = !shouldShow;

      for (const control of controlsOf(branch.id)) {
        control.disabled = !shouldShow;
        // (c) reset the DOM control either way, so showing is always clean.
        if (control.type === 'checkbox' || control.type === 'radio') control.checked = false;
        else control.value = '';
      }

      if (shouldShow) {
        if (branch.id === 'region') fillRegions(values.country);
        // Seed empty values so the branch's fields exist in the snapshot while
        // it is on screen - the inspector should show them as present-and-blank,
        // not absent.
        store.setValues(Object.fromEntries(branch.fields.map((n) => [n, ''])));
      } else {
        // (a) values, errors and touched flags leave together.
        store.removeValues(branch.fields);
        for (const name of branch.fields) paintError(root, name, '');
      }

      changes.push(`${branch.label} ${shouldShow ? 'added' : 'removed'}`);
    }

    if (deliveryToggle) {
      deliveryToggle.setAttribute('aria-expanded', String(branchState.get('delivery')));
    }

    if (changes.length) {
      // One polite region for the whole form. A live region per branch would
      // announce every toggle three times over.
      announce.textContent = `${changes.join('. ')}.`;
    }

    store.setMeta({ visible: visibleFields(), errorCount: Object.keys(store.getErrors()).length });
    renderPayload();
  }

  function fillRegions(country) {
    regionSelect.innerHTML = '';
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = 'Choose a state or province';
    regionSelect.append(placeholder);
    for (const name of REGIONS[country] || []) {
      const option = document.createElement('option');
      option.value = name;
      option.textContent = name;
      regionSelect.append(option);
    }
  }

  /** Field names that currently exist, in DOM order. */
  function visibleFields() {
    const names = [...BASE_FIELDS];
    for (const branch of BRANCHES) {
      if (branchState.get(branch.id)) names.push(...branch.fields);
    }
    // Sort into DOM order so error focus lands on the first field the user
    // would actually reach by tabbing, not the first key we happened to push.
    const order = $$('[name]', form).map((el) => el.name);
    return names.slice().sort((a, b) => order.indexOf(a) - order.indexOf(b));
  }

  // --- validation -----------------------------------------------------------

  /**
   * (d) Rules apply only while their branch is on screen. Iterating
   * `visibleFields()` rather than `Object.keys(RULES)` is what makes that true.
   */
  function validate() {
    /** @type {Record<string,string>} */
    const found = {};
    for (const name of visibleFields()) {
      const message = RULES[name](store.getValue(name));
      if (message) found[name] = message;
    }
    store.setErrors(found);
    for (const name of visibleFields()) paintError(root, name, found[name] || '');
    store.setMeta({ errorCount: Object.keys(found).length });
    return found;
  }

  // --- payload preview ------------------------------------------------------

  function renderPayload() {
    payload.innerHTML = '';
    // Read the real thing rather than the store, because the disabled-vs-hidden
    // distinction is only observable here.
    for (const [key, value] of new FormData(form).entries()) {
      const dt = document.createElement('dt');
      dt.textContent = key;
      const dd = document.createElement('dd');
      dd.textContent = value === '' ? '—' : String(value);
      payload.append(dt, dd);
    }
  }

  // --- wiring ---------------------------------------------------------------

  function onInput(e) {
    const el = e.target;
    if (!el.name) return;
    const value = el.type === 'checkbox' ? el.checked : el.value;
    store.setValue(el.name, value);

    // Clear a message as soon as it stops being true; never raise a new one
    // mid-typing on a field that was clean.
    if (store.getErrors()[el.name]) {
      const message = RULES[el.name](value);
      store.setError(el.name, message);
      paintError(root, el.name, message);
      store.setMeta({ errorCount: Object.keys(store.getErrors()).length });
    }

    syncBranches();
  }

  function onBlur(e) {
    if (e.target.name) store.setTouched(e.target.name);
  }

  function submit() {
    const found = validate();
    const names = visibleFields().filter((n) => found[n]);

    if (names.length) {
      announce.textContent =
        names.length === 1 ? '1 problem to fix.' : `${names.length} problems to fix. Focus moved to the first.`;
      // Only visible controls are candidates: a disabled control cannot take
      // focus, and focusing a hidden one strands the user.
      root.querySelector(`[name="${names[0]}"]`)?.focus();
      return false;
    }

    announce.textContent = 'Shipping details saved.';
    store.setMeta({ submitted: true });
    renderPayload();
    return true;
  }

  function onSubmit(e) {
    e.preventDefault();
    submit();
  }

  form.addEventListener('input', onInput);
  form.addEventListener('change', onInput);
  form.addEventListener('focusout', onBlur);
  form.addEventListener('submit', onSubmit);

  // Establish the initial disabled/hidden state from the declarations rather
  // than trusting the markup to have got it right.
  for (const branch of BRANCHES) {
    for (const control of controlsOf(branch.id)) control.disabled = true;
  }
  syncBranches();

  return {
    store,
    api: { validate, submit, visibleFields },
    destroy() {
      form.removeEventListener('input', onInput);
      form.removeEventListener('change', onInput);
      form.removeEventListener('focusout', onBlur);
      form.removeEventListener('submit', onSubmit);
      store.destroy();
    },
  };
}
