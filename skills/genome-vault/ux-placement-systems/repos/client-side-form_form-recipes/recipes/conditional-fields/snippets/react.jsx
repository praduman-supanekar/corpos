// Conditional fields in React.
//
// In React the branch fields are simply not rendered, so `disabled` is moot -
// but the state is still yours to clean up, and that is where it goes wrong:
//   1. Derive the visible field list from the values; never keep a parallel
//      `showDelivery` boolean that can disagree with `hasDelivery`.
//   2. Prune errors and values for fields that are no longer visible, or submit
//      keeps failing on an error attached to a field that is not on screen.

import { useCallback, useMemo, useRef, useState } from 'react';

const BASE_FIELDS = ['name', 'country', 'hasDelivery', 'hearAbout'];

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

const REGIONS = { US: ['California', 'New York', 'Texas'], CA: ['Alberta', 'Ontario', 'Quebec'] };

/** Visible names, in the order they are rendered. Single source of truth. */
function visibleFieldsFor(values) {
  const names = [...BASE_FIELDS];
  for (const b of BRANCHES) if (b.when(values)) names.push(...b.fields);
  return names;
}

export function ShippingForm() {
  const formRef = useRef(null);
  const [values, setValues] = useState({ name: '', country: '', hasDelivery: false, hearAbout: '' });
  const [errors, setErrors] = useState({});

  const visible = useMemo(() => visibleFieldsFor(values), [values]);
  const isVisible = useCallback((name) => visible.includes(name), [visible]);

  const onChange = (e) => {
    const { name, type, value, checked } = e.target;
    const next = { ...values, [name]: type === 'checkbox' ? checked : value };

    // Prune in the same update that closed the branch, so there is never a
    // render in which a hidden field still holds a value. Computed here rather
    // than inside a setState updater: updaters must stay pure, and StrictMode
    // runs them twice.
    const stillVisible = new Set(visibleFieldsFor(next));
    for (const key of Object.keys(next)) {
      if (!stillVisible.has(key)) delete next[key];
    }
    for (const key of stillVisible) {
      if (!(key in next)) next[key] = ''; // a re-opened branch opens empty
    }

    setValues(next);
    setErrors((prev) => {
      const kept = {};
      for (const [key, message] of Object.entries(prev)) {
        if (stillVisible.has(key)) kept[key] = message;
      }
      return kept;
    });
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const found = {};
    // Only visible fields are validated - a branch's rules switch off with it.
    for (const name of visible) {
      const message = RULES[name] ? RULES[name](values[name]) : '';
      if (message) found[name] = message;
    }
    setErrors(found);
    const failed = visible.filter((n) => found[n]);
    if (failed.length) {
      formRef.current?.elements[failed[0]]?.focus();
      return;
    }
    console.log(values);
  };

  const field = (name, label, node) => (
    <p key={name}>
      <label htmlFor={name}>{label}</label>
      {node}
      {/* Rendered unconditionally within its branch, so aria-describedby on a
          field that is on screen always resolves. */}
      <span id={`${name}-error`}>{errors[name] || ''}</span>
    </p>
  );

  const text = (name) => (
    <input
      id={name}
      name={name}
      value={values[name] ?? ''}
      onChange={onChange}
      aria-invalid={errors[name] ? true : undefined}
      aria-describedby={`${name}-error`}
    />
  );

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit}>
      {field('name', 'Full name', text('name'))}

      {field('country', 'Country',
        <select id="country" name="country" value={values.country} onChange={onChange}
                aria-describedby="country-error" aria-controls="branch-region">
          <option value="">Choose a country</option>
          <option value="US">United States</option>
          <option value="CA">Canada</option>
          <option value="GB">United Kingdom</option>
        </select>)}

      {isVisible('region') && (
        <fieldset id="branch-region">
          <legend>Region</legend>
          {field('region', 'State or province',
            <select id="region" name="region" value={values.region ?? ''} onChange={onChange}
                    aria-describedby="region-error">
              <option value="">Choose a state or province</option>
              {REGIONS[values.country].map((r) => <option key={r} value={r}>{r}</option>)}
            </select>)}
        </fieldset>
      )}

      <p>
        <label>
          <input type="checkbox" name="hasDelivery" checked={values.hasDelivery} onChange={onChange}
                 aria-controls="branch-delivery" aria-expanded={values.hasDelivery} />
          Ship to a different address
        </label>
      </p>

      {isVisible('deliveryStreet') && (
        <fieldset id="branch-delivery">
          <legend>Delivery address</legend>
          {field('deliveryStreet', 'Street', text('deliveryStreet'))}
          {field('deliveryCity', 'City', text('deliveryCity'))}
        </fieldset>
      )}

      <button type="submit">Save shipping details</button>
    </form>
  );
}
