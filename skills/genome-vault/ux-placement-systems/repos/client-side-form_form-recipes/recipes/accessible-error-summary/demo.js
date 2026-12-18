import { createStore, $, $$, paintError } from '../_lib/formstate.js';

/** Visible label text per field. The summary link repeats it verbatim, so a
 *  user who hears "Email address" in the summary finds "Email address" on the
 *  control they land on. Paraphrasing here is how summaries stop matching. */
const LABELS = {
  name: 'Full name',
  email: 'Email address',
  plan: 'Plan',
  contact: 'How should we contact you?',
  terms: 'I accept the terms of service',
};

const RULES = {
  name: (v) => (v && v.trim() ? '' : 'Enter your full name.'),
  email: (v) =>
    !v ? 'Enter your email address.'
    : /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) ? ''
    : 'That does not look like an email address.',
  plan: (v) => (v ? '' : 'Choose a plan.'),
  contact: (v) => (v ? '' : 'Choose how we should contact you.'),
  terms: (v) => (v ? '' : 'You must accept the terms of service.'),
};

/**
 * @param {HTMLElement} root
 * @param {{ latency?: number }} [options] - unused today; kept so the mount
 *   signature matches the other recipes and stays extensible.
 */
export function mount(root, options = {}) {
  void options;

  const form = $('[data-summary-form]', root);
  const slot = $('[data-summary-slot]', root);
  const announce = $('[data-announce]', root);

  const store = createStore(
    { name: '', email: '', plan: '', contact: '', terms: false },
    { errorCount: 0, submitCount: 0 },
  );

  /**
   * Field names in DOM order, read off the document rather than hard-coded.
   * Object.keys(errors) is insertion order, which is whatever order the rules
   * happened to run in - it drifts from the visual order the moment someone
   * reorders the markup. Walking the controls cannot drift.
   */
  function fieldsInDomOrder() {
    const seen = [];
    for (const el of $$('[name]', form)) {
      if (el.name && !seen.includes(el.name)) seen.push(el.name);
    }
    return seen;
  }

  /**
   * The element a summary link should focus.
   *
   * A radio group has no focusable element of its own - the fieldset is not
   * focusable and a legend cannot take focus - so the link targets the checked
   * radio, or the first one when nothing is checked. That is also where the
   * browser's own roving tabindex would put focus, so the user is not dropped
   * somewhere the keyboard would never have taken them. The fieldset/legend
   * pair supplies the group context, which is announced along with the option.
   */
  function targetFor(name) {
    const all = $$(`[name="${name}"]`, form);
    if (all.length > 1 && all[0].type === 'radio') {
      return all.find((r) => r.checked) || all[0];
    }
    return all[0] || null;
  }

  function valueOf(name) {
    const all = $$(`[name="${name}"]`, form);
    if (!all.length) return '';
    if (all[0].type === 'radio') return all.find((r) => r.checked)?.value || '';
    if (all[0].type === 'checkbox') return all[0].checked;
    return all[0].value;
  }

  // --- validation -----------------------------------------------------------

  function validate() {
    /** @type {Record<string,string>} */
    const found = {};
    for (const name of fieldsInDomOrder()) {
      const value = valueOf(name);
      store.setValue(name, value, { silent: true });
      const msg = RULES[name](value);
      if (msg) found[name] = msg;
      paintError(root, name, msg);
    }
    // The fieldset, not the individual radios, carries aria-invalid for a group.
    const fieldset = $('[data-group="contact"]', form);
    if (fieldset) {
      if (found.contact) fieldset.setAttribute('aria-invalid', 'true');
      else fieldset.removeAttribute('aria-invalid');
    }
    store.setErrors(found);
    store.setMeta({ errorCount: Object.keys(found).length });
    return found;
  }

  // --- the summary ----------------------------------------------------------

  function clearSummary() {
    // Removed, not hidden. A `hidden` summary left in the tree still turns up
    // in a screen reader's heading list on some combinations, and a stale
    // "3 problems" heading is worse than no heading.
    slot.textContent = '';
  }

  /**
   * Build a brand new summary node and focus it.
   *
   * The node is rebuilt rather than updated in place because focus() on an
   * element that already has focus does nothing at all - no event, no
   * announcement. Submit twice with the same three errors and the second
   * attempt would be silent. A fresh node means focus genuinely moves.
   */
  function renderSummary(found, order) {
    clearSummary();

    const box = document.createElement('div');
    box.className = 'rx-panel';
    box.dataset.summary = '';
    box.tabIndex = -1;
    box.setAttribute('role', 'group');
    box.setAttribute('aria-labelledby', 'esum-summary-heading');

    // No role="alert" here on purpose. An alert region announces its contents
    // the moment they appear; moving focus into the box announces them again.
    // Doing both means the user hears the whole list twice. We keep the focus
    // move because it also helps sighted keyboard users, who get nothing at
    // all from a live region, and because it leaves the user *inside* the
    // summary with the links one Tab away.
    const heading = document.createElement('h4');
    heading.id = 'esum-summary-heading';
    const n = order.length;
    heading.textContent = n === 1 ? 'There is 1 problem with this form' : `There are ${n} problems with this form`;

    const ol = document.createElement('ol');
    for (const name of order) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      const target = targetFor(name);
      // A real href, so the link behaves like a link: middle-click, focus ring,
      // status bar, and a usable fallback if the JS handler never runs.
      a.href = `#${target ? target.id : ''}`;
      a.dataset.summaryLink = name;
      a.textContent = `${LABELS[name]}: ${found[name]}`;
      li.append(a);
      ol.append(li);
    }

    box.append(heading, ol);
    slot.append(box);
    box.focus();
  }

  // --- actions --------------------------------------------------------------

  /** Focus a field by name. Public because tests and the summary both need it. */
  function focusField(name) {
    const target = targetFor(name);
    target?.focus();
    return target;
  }

  function submit() {
    const found = validate();
    store.setMeta({ submitCount: store.getMeta().submitCount + 1 });

    const order = fieldsInDomOrder().filter((n) => found[n]);
    if (order.length) {
      // Runs on the first failed submit and on every one after it.
      renderSummary(found, order);
      // The status region stays empty on failure: writing the count here would
      // announce it a second time, on top of the focused summary.
      announce.textContent = '';
      return false;
    }

    clearSummary();
    announce.textContent = 'Account created.';
    return true;
  }

  // --- wiring ---------------------------------------------------------------

  function onSummaryClick(e) {
    const link = e.target.closest('[data-summary-link]');
    if (!link) return;
    // The fragment alone scrolls the control into view without focusing it in
    // every browser except when the target is already focusable *and* the
    // browser chooses to. Do it explicitly and there is no ambiguity.
    e.preventDefault();
    focusField(link.dataset.summaryLink);
  }

  function onInput(e) {
    const el = e.target;
    if (!el.name) return;
    const value = valueOf(el.name);
    store.setValue(el.name, value);
    if (!store.getErrors()[el.name]) return;

    // A field that was complaining and is now happy clears immediately, and the
    // summary shrinks with it. If that empties the summary, take it out of the
    // DOM - but never re-focus it here; the user is mid-typing.
    const msg = RULES[el.name](value);
    store.setError(el.name, msg);
    paintError(root, el.name, msg);
    const errors = store.getErrors();
    store.setMeta({ errorCount: Object.keys(errors).length });

    const remaining = fieldsInDomOrder().filter((n) => errors[n]);
    if (!slot.firstChild) return;
    if (!remaining.length) clearSummary();
    else {
      const links = $$('[data-summary-link]', slot);
      for (const link of links) {
        if (!errors[link.dataset.summaryLink]) link.closest('li').remove();
      }
      const heading = $('#esum-summary-heading', slot);
      if (heading) {
        heading.textContent =
          remaining.length === 1
            ? 'There is 1 problem with this form'
            : `There are ${remaining.length} problems with this form`;
      }
    }
  }

  function onSubmitEvent(e) {
    e.preventDefault();
    submit();
  }

  form.addEventListener('submit', onSubmitEvent);
  form.addEventListener('input', onInput);
  form.addEventListener('change', onInput);
  slot.addEventListener('click', onSummaryClick);

  return {
    store,
    api: { validate, submit, focusField },
    destroy() {
      form.removeEventListener('submit', onSubmitEvent);
      form.removeEventListener('input', onInput);
      form.removeEventListener('change', onInput);
      slot.removeEventListener('click', onSummaryClick);
      clearSummary();
      store.destroy();
    },
  };
}
