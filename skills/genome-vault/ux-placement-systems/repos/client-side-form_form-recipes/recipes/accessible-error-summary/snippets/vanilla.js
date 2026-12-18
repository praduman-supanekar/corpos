// Accessible error summary: one box at the top, links that actually focus.
//
// The rules that matter:
//   1. Focus the summary, not the first field. The point of a summary is that
//      the user learns how many problems there are before jumping into one.
//   2. Do not also make it role="alert". An alert announces on insertion and
//      the focus move announces on arrival; together the list is read twice.
//   3. Rebuild the node on every failed submit. focus() on an element that is
//      already focused is a no-op, so an updated-in-place summary goes silent
//      from the second submit onwards.

const LABELS = {
  name: 'Full name',
  email: 'Email address',
  plan: 'Plan',
  contact: 'How should we contact you?',
  terms: 'I accept the terms of service',
};

const RULES = {
  name: (v) => (v && v.trim() ? '' : 'Enter your full name.'),
  email: (v) => (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v || '') ? '' : 'Enter a valid email address.'),
  plan: (v) => (v ? '' : 'Choose a plan.'),
  contact: (v) => (v ? '' : 'Choose how we should contact you.'),
  terms: (v) => (v ? '' : 'You must accept the terms of service.'),
};

export function createErrorSummary(form, slot) {
  /** Names in DOM order. Object.keys(errors) is rule-execution order, which
   *  silently stops matching the page the first time someone moves a field. */
  const fieldsInDomOrder = () => {
    const names = [];
    for (const el of form.querySelectorAll('[name]')) {
      if (el.name && !names.includes(el.name)) names.push(el.name);
    }
    return names;
  };

  /** A radio group has no focusable element of its own - no fieldset, no
   *  legend, takes focus - so aim at the checked radio, or the first one when
   *  none is checked. That is exactly where Tab would have landed anyway. */
  const targetFor = (name) => {
    const all = [...form.querySelectorAll(`[name="${name}"]`)];
    if (all.length > 1 && all[0].type === 'radio') return all.find((r) => r.checked) || all[0];
    return all[0];
  };

  const valueOf = (name) => {
    const all = [...form.querySelectorAll(`[name="${name}"]`)];
    if (all[0].type === 'radio') return all.find((r) => r.checked)?.value || '';
    if (all[0].type === 'checkbox') return all[0].checked;
    return all[0].value;
  };

  function validate() {
    const found = {};
    for (const name of fieldsInDomOrder()) {
      const message = RULES[name](valueOf(name));
      if (message) found[name] = message;
      form.querySelector(`[data-error-for="${name}"]`).textContent = message || '';
      // For a group, aria-invalid belongs on the fieldset, not on three radios.
      const holder = form.querySelector(`fieldset[data-group="${name}"]`) || targetFor(name);
      holder.toggleAttribute('aria-invalid', Boolean(message));
    }
    return found;
  }

  function renderSummary(found, order) {
    slot.textContent = ''; // removed from the DOM, not hidden

    const box = document.createElement('div');
    box.tabIndex = -1;
    box.setAttribute('role', 'group');
    box.setAttribute('aria-labelledby', 'summary-heading');

    const heading = document.createElement('h2');
    heading.id = 'summary-heading';
    heading.textContent =
      order.length === 1 ? 'There is 1 problem with this form' : `There are ${order.length} problems with this form`;

    const ol = document.createElement('ol');
    for (const name of order) {
      const a = document.createElement('a');
      a.href = `#${targetFor(name).id}`; // real href: middle-click, status bar, JS-off fallback
      a.dataset.summaryLink = name;
      a.textContent = `${LABELS[name]}: ${found[name]}`;
      const li = document.createElement('li');
      li.append(a);
      ol.append(li);
    }

    box.append(heading, ol);
    slot.append(box);
    box.focus();
  }

  slot.addEventListener('click', (e) => {
    const link = e.target.closest('[data-summary-link]');
    if (!link) return;
    // The fragment scrolls; it does not reliably focus. Do it by hand.
    e.preventDefault();
    targetFor(link.dataset.summaryLink).focus();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const found = validate();
    const order = fieldsInDomOrder().filter((n) => found[n]);
    if (order.length) renderSummary(found, order);
    else slot.textContent = ''; // valid: the summary goes away entirely
  });

  return { validate, focusField: (name) => targetFor(name).focus() };
}
