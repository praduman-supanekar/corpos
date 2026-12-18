// 200 fields without input jank, in plain DOM.
//
// The two rules that make the difference:
//   1. The DOM owns the values. Never write `input.value = state[name]` on every
//      keystroke - that is a synchronous style/layout invalidation per field,
//      and it also fights the caret.
//   2. One delegated listener, and a handler that touches exactly one error
//      node. Anything O(number of fields) per character will be felt.

const MIN_LENGTH = 3;
const ruleFor = (v) => (!v ? '' : v.trim().length < MIN_LENGTH ? `At least ${MIN_LENGTH} characters.` : '');

export function createLargeForm(form, fieldCount = 200) {
  // Derived state only. The values live in the inputs.
  const dirty = new Set();
  const errors = new Map();
  const nodes = new Map();
  const subscribers = new Set();

  let notifyQueued = false;
  function notify() {
    // Batch into a microtask so a bulk update (a reset, a server prefill) costs
    // one summary render instead of 200.
    if (notifyQueued) return;
    notifyQueued = true;
    queueMicrotask(() => {
      notifyQueued = false;
      const snapshot = { dirtyCount: dirty.size, errorCount: errors.size };
      for (const fn of subscribers) fn(snapshot);
    });
  }

  /** Build off-document, insert once. 200 live appendChild calls cost 200 layouts. */
  function build() {
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < fieldCount; i += 1) {
      const name = `f${i}`;
      const wrap = document.createElement('div');

      const label = document.createElement('label');
      label.htmlFor = name;
      label.textContent = `Field ${i + 1}`;

      const input = document.createElement('input');
      input.id = name;
      input.name = name;
      input.setAttribute('aria-describedby', `${name}-err`);

      const slot = document.createElement('p');
      slot.id = `${name}-err`;

      wrap.append(label, input, slot);
      fragment.append(wrap);
      nodes.set(name, { input, slot });
    }
    form.querySelector('[data-fields]').append(fragment);
  }

  /** O(1) in the field count: one lookup, one conditional write. */
  function updateOne(name) {
    const { input, slot } = nodes.get(name);
    const value = input.value;

    if (value === '') dirty.delete(name);
    else dirty.add(name);

    const message = ruleFor(value);
    const previous = errors.get(name) || '';
    if (message === previous) return notify(); // nothing to paint

    if (message) errors.set(name, message);
    else errors.delete(name);
    slot.textContent = message;
    input.toggleAttribute('aria-invalid', Boolean(message));
    notify();
  }

  build();

  // One listener. Two hundred `input.addEventListener` calls also means two
  // hundred closures the GC has to keep alive for as long as the form exists.
  const onInput = (e) => {
    const t0 = performance.now();
    if (nodes.has(e.target.name)) updateOne(e.target.name);
    // Close the measurement after paint, not after the handler, or the number
    // flatters you by exactly the part that hurts.
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => report(performance.now() - t0));
    } else {
      report(performance.now() - t0);
    }
  };
  form.addEventListener('input', onInput);

  const samples = [];
  function report(ms) {
    samples.push(ms);
    if (samples.length > 20) samples.shift();
    const avg = samples.reduce((a, b) => a + b, 0) / samples.length;
    form.querySelector('[data-stat="lastMs"]').textContent = `${ms.toFixed(2)} ms`;
    form.querySelector('[data-stat="avgMs"]').textContent = `${avg.toFixed(2)} ms`;
  }

  return {
    /** The summary subscribes here instead of re-reading 200 controls. */
    subscribe(fn) {
      subscribers.add(fn);
      fn({ dirtyCount: dirty.size, errorCount: errors.size });
      return () => subscribers.delete(fn);
    },
    /** Values are read on demand - at submit - not mirrored on every keystroke. */
    getValues: () => Object.fromEntries(new FormData(form)),
    getDirtyCount: () => dirty.size,
    destroy() {
      form.removeEventListener('input', onInput);
      subscribers.clear();
      nodes.clear();
    },
  };
}
