import { createStore, $, $$ } from '../_lib/formstate.js';

/**
 * Large-form performance: uncontrolled fields plus a subscription.
 *
 * The architecture in one sentence: the DOM owns the *values*, the store owns
 * the *derived* state (dirty set, error map, counts), and the summary UI
 * subscribes to the store rather than re-reading 200 controls per keystroke.
 *
 * `mount(root, { fieldCount })` - the field count is overridable so tests can
 * build 5 fields instead of 200 and still exercise every path.
 */

const MIN_LENGTH = 3;
const SAMPLE_WINDOW = 20; // rolling average window, in keystrokes

/** Deliberately trivial. A rule this cheap makes the *rendering* cost visible. */
function ruleFor(value) {
  if (!value) return '';
  return value.trim().length < MIN_LENGTH ? `At least ${MIN_LENGTH} characters.` : '';
}

const now = () =>
  typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now();

export function mount(root, options = {}) {
  const { fieldCount = 200 } = options;

  const form = $('[data-perf]', root);
  const fieldsHost = $('[data-fields]', root);
  const announce = $('[data-announce]', root);
  const modeToggle = $('[data-mode-toggle]', root);
  const fillBtn = $('[data-fill]', root);
  const resetBtn = $('[data-reset]', root);

  const store = createStore(
    {},
    { fieldCount, dirtyCount: 0, errorCount: 0, mode: 'subscription', lastMs: 0, avgMs: 0 },
  );

  /**
   * Derived state only. Note what is NOT here: the 200 values. Keeping them in
   * a state object is what forces the full re-render in the first place.
   */
  const dirty = new Set();
  const errors = new Map();
  const samples = [];

  /** @type {Map<string, {input: HTMLInputElement, slot: HTMLElement}>} */
  const nodes = new Map();
  let rafId = null;
  let unsubscribe = () => {};

  // --- build ----------------------------------------------------------------

  /**
   * One insertion. 200 `appendChild` calls against the live DOM invalidate
   * layout 200 times; a fragment is assembled off-document and costs one.
   */
  function buildFields() {
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < fieldCount; i += 1) {
      const name = `f${i}`;
      const id = `perf-${name}`;

      const wrap = document.createElement('div');
      wrap.className = 'rx-field';

      const label = document.createElement('label');
      label.setAttribute('for', id);
      label.textContent = `Field ${i + 1}`;

      const input = document.createElement('input');
      input.id = id;
      input.name = name;
      input.setAttribute('aria-describedby', `${id}-err`);

      const slot = document.createElement('p');
      slot.className = 'rx-error';
      slot.id = `${id}-err`;
      slot.dataset.errorFor = name;

      wrap.append(label, input, slot);
      fragment.append(wrap);
      nodes.set(name, { input, slot });
    }
    fieldsHost.append(fragment);
  }

  // --- the fast path --------------------------------------------------------

  /**
   * Touch exactly one field. Everything here is O(1) in the number of fields:
   * one map lookup, at most one textContent write, at most one attribute write.
   */
  function updateOne(name) {
    const entry = nodes.get(name);
    if (!entry) return;
    const value = entry.input.value;

    if (value === '') dirty.delete(name);
    else dirty.add(name);

    const message = ruleFor(value);
    const previous = errors.get(name) || '';
    if (message !== previous) {
      // Only repaint when the message actually changed. Writing the same string
      // back into textContent every keystroke is a wasted paint.
      if (message) errors.set(name, message);
      else errors.delete(name);
      entry.slot.textContent = message;
      if (message) entry.input.setAttribute('aria-invalid', 'true');
      else entry.input.removeAttribute('aria-invalid');
    }
  }

  // --- the slow path, for contrast -----------------------------------------

  /**
   * The naive mode people actually ship: re-read every control, recompute every
   * message, write every error node whether or not it changed, and rebuild the
   * summary from scratch. Correct, and O(n) per character.
   */
  function updateEverything() {
    dirty.clear();
    errors.clear();
    for (const [name, entry] of nodes) {
      const value = entry.input.value;
      if (value !== '') dirty.add(name);
      const message = ruleFor(value);
      if (message) errors.set(name, message);
      // Unconditional writes - this is the point of the comparison.
      entry.slot.textContent = message;
      if (message) entry.input.setAttribute('aria-invalid', 'true');
      else entry.input.removeAttribute('aria-invalid');
    }
    // And the summary is thrown away and rebuilt rather than patched.
    rebuildReadout();
  }

  const STATS = [
    ['fieldCount', 'Fields'],
    ['dirtyCount', 'Dirty'],
    ['errorCount', 'Errors'],
    ['mode', 'Mode'],
    ['lastMs', 'Last keystroke'],
    ['avgMs', 'Rolling average'],
  ];

  /** Destroy-and-recreate. Cheap for six rows; ruinous if it were 200. */
  function rebuildReadout() {
    const readout = $('[data-readout]', root);
    readout.textContent = '';
    for (const [key, label] of STATS) {
      const dt = document.createElement('dt');
      dt.textContent = label;
      const dd = document.createElement('dd');
      dd.dataset.stat = key;
      dd.textContent = '—';
      readout.append(dt, dd);
    }
  }

  // --- measurement ----------------------------------------------------------

  /**
   * Close the measurement in a `requestAnimationFrame` so the number includes
   * the paint the handler caused, not just the JavaScript. jsdom provides rAF,
   * but the guard keeps this honest under any host that does not.
   *
   * Read the number with its floor in mind: keystroke-to-paint can never be
   * lower than the time to the next frame boundary, so a healthy value sits at
   * roughly one frame. What naive mode does is push the handler past the frame
   * budget, and the readout then jumps to two or three frames because the
   * paint slips. The interesting signal is the step, not the absolute value.
   */
  function record(t0) {
    const finish = () => {
      const ms = now() - t0;
      samples.push(ms);
      if (samples.length > SAMPLE_WINDOW) samples.shift();
      const avg = samples.reduce((a, b) => a + b, 0) / samples.length;
      store.setMeta({
        lastMs: round(ms),
        avgMs: round(avg),
        dirtyCount: dirty.size,
        errorCount: errors.size,
      });
    };
    if (typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(() => {
        rafId = null;
        finish();
      });
    } else {
      finish();
    }
  }

  const round = (n) => Math.round(n * 100) / 100;

  // --- the subscription -----------------------------------------------------

  /**
   * The summary reads the store, never the 200 inputs. The store batches into
   * one microtask, so a burst of programmatic changes repaints this once.
   */
  function renderSummary(snapshot) {
    const meta = snapshot.meta;
    for (const el of $$('[data-stat]', root)) {
      const key = el.dataset.stat;
      const value = meta[key];
      const text =
        key === 'lastMs' || key === 'avgMs'
          ? value
            ? `${value} ms`
            : '—'
          : String(value ?? '');
      if (el.textContent !== text) el.textContent = text;
    }
  }

  // --- wiring ---------------------------------------------------------------

  /** One listener for the whole form. 200 listeners is 200 closures to retain. */
  function onInput(e) {
    const el = e.target;
    if (!el.name || !nodes.has(el.name)) return;
    const t0 = now();
    if (store.getMeta().mode === 'naive') updateEverything();
    else updateOne(el.name);
    record(t0);
  }

  function onToggleMode() {
    setMode(modeToggle.checked ? 'naive' : 'subscription');
  }

  function setMode(mode) {
    samples.length = 0; // averages from the other mode would be misleading
    modeToggle.checked = mode === 'naive';
    store.setMeta({ mode, lastMs: 0, avgMs: 0 });
    announce.textContent =
      mode === 'naive'
        ? 'Naive mode: every keystroke re-renders all fields.'
        : 'Subscription mode: every keystroke touches one field.';
  }

  /**
   * Drive a measurement without a real keystroke. Tests call this; it runs the
   * same code path the input handler does.
   */
  function measure(name = 'f0') {
    const t0 = now();
    if (store.getMeta().mode === 'naive') updateEverything();
    else updateOne(name);
    const ms = now() - t0;
    record(t0);
    return ms;
  }

  function fillSome() {
    // A bulk change: 25 writes, and thanks to the store's microtask batching,
    // one summary repaint rather than 25.
    let i = 0;
    for (const [name, entry] of nodes) {
      if (i >= 25) break;
      entry.input.value = `value ${i}`;
      updateOne(name);
      i += 1;
    }
    store.setMeta({ dirtyCount: dirty.size, errorCount: errors.size });
    announce.textContent = `${Math.min(25, nodes.size)} fields filled.`;
  }

  function resetAll() {
    for (const [, entry] of nodes) {
      entry.input.value = '';
      entry.slot.textContent = '';
      entry.input.removeAttribute('aria-invalid');
    }
    dirty.clear();
    errors.clear();
    samples.length = 0;
    store.setMeta({ dirtyCount: 0, errorCount: 0, lastMs: 0, avgMs: 0 });
    announce.textContent = 'Cleared.';
  }

  buildFields();
  form.addEventListener('input', onInput);
  modeToggle.addEventListener('change', onToggleMode);
  fillBtn.addEventListener('click', fillSome);
  resetBtn.addEventListener('click', resetAll);
  unsubscribe = store.subscribe(renderSummary);
  store.flush();

  return {
    store,
    api: { setMode, measure, getDirtyCount: () => dirty.size },
    destroy() {
      form.removeEventListener('input', onInput);
      modeToggle.removeEventListener('change', onToggleMode);
      fillBtn.removeEventListener('click', fillSome);
      resetBtn.removeEventListener('click', resetAll);
      if (rafId !== null && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(rafId);
      rafId = null;
      unsubscribe();
      nodes.clear();
      fieldsHost.innerHTML = '';
      store.destroy();
    },
  };
}
