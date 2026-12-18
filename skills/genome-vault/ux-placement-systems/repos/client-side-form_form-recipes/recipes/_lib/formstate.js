/**
 * Tiny framework-agnostic form store shared by every recipe demo.
 *
 * It exists so the gallery's state inspector has one shape to render, and so the
 * recipes themselves stay about the *pattern* rather than about state plumbing.
 * Nothing here is required to use the patterns - each snippet in `snippets/`
 * spells the pattern out in plain framework code with no dependency on this file.
 */

/**
 * @typedef {Object} Snapshot
 * @property {Record<string, unknown>} values
 * @property {Record<string, boolean>} dirty   per-field: differs from the pristine baseline
 * @property {boolean} isDirty                 any field differs from the pristine baseline
 * @property {Record<string, boolean>} touched per-field: has been blurred at least once
 * @property {Record<string, string>} errors   per-field message, empty object when valid
 * @property {Record<string, unknown>} meta    recipe-specific extras (status, step, ...)
 */

/**
 * Create a store.
 * @param {Record<string, unknown>} [initialValues]
 * @param {Record<string, unknown>} [initialMeta]
 */
export function createStore(initialValues = {}, initialMeta = {}) {
  let values = { ...initialValues };
  let baseline = { ...initialValues };
  let touched = /** @type {Record<string, boolean>} */ ({});
  let errors = /** @type {Record<string, string>} */ ({});
  let meta = { ...initialMeta };

  /** @type {Set<(s: Snapshot) => void>} */
  const listeners = new Set();
  let notifyQueued = false;

  function snapshot() {
    /** @type {Record<string, boolean>} */
    const dirty = {};
    let isDirty = false;
    for (const key of new Set([...Object.keys(baseline), ...Object.keys(values)])) {
      const changed = !same(values[key], baseline[key]);
      dirty[key] = changed;
      if (changed) isDirty = true;
    }
    return {
      values: { ...values },
      dirty,
      isDirty,
      touched: { ...touched },
      errors: { ...errors },
      meta: { ...meta },
    };
  }

  function notify() {
    const s = snapshot();
    for (const fn of [...listeners]) fn(s);
  }

  /**
   * Notify at most once per microtask. Bulk updates (200 fields, an undo that
   * rewrites every value) then cost one render instead of N.
   */
  function schedule() {
    if (notifyQueued) return;
    notifyQueued = true;
    queueMicrotask(() => {
      notifyQueued = false;
      notify();
    });
  }

  return {
    snapshot,

    /** @param {(s: Snapshot) => void} fn */
    subscribe(fn) {
      listeners.add(fn);
      fn(snapshot());
      return () => listeners.delete(fn);
    },

    getValues: () => ({ ...values }),
    getValue: (/** @type {string} */ name) => values[name],
    getErrors: () => ({ ...errors }),
    getMeta: () => ({ ...meta }),

    setValue(/** @type {string} */ name, /** @type {unknown} */ value, { silent = false } = {}) {
      values[name] = value;
      if (!silent) schedule();
    },
    setValues(/** @type {Record<string, unknown>} */ patch, { silent = false } = {}) {
      values = { ...values, ...patch };
      if (!silent) schedule();
    },
    replaceValues(/** @type {Record<string, unknown>} */ next) {
      values = { ...next };
      schedule();
    },
    /** Drop a field entirely - used when a conditional branch is hidden. */
    removeValues(/** @type {string[]} */ names) {
      for (const n of names) {
        delete values[n];
        delete baseline[n];
        delete touched[n];
        delete errors[n];
      }
      schedule();
    },
    setTouched(/** @type {string} */ name, value = true) {
      touched[name] = value;
      schedule();
    },
    setError(/** @type {string} */ name, /** @type {string} */ message) {
      if (message) errors[name] = message;
      else delete errors[name];
      schedule();
    },
    setErrors(/** @type {Record<string, string>} */ next) {
      errors = {};
      for (const [k, v] of Object.entries(next)) if (v) errors[k] = v;
      schedule();
    },
    clearErrors(/** @type {string[]} */ names) {
      for (const n of names) delete errors[n];
      schedule();
    },
    setMeta(/** @type {Record<string, unknown>} */ patch) {
      meta = { ...meta, ...patch };
      schedule();
    },

    /** Adopt the current values as the new pristine baseline (e.g. after a save). */
    commit() {
      baseline = { ...values };
      schedule();
    },
    /** Return to the pristine baseline and clear all transient state. */
    reset() {
      values = { ...baseline };
      touched = {};
      errors = {};
      schedule();
    },
    /** Synchronously flush a pending notification. Tests and demos use this. */
    flush() {
      notifyQueued = false;
      notify();
    },
    destroy() {
      listeners.clear();
    },
  };
}

/** Value equality good enough for form fields (primitives, arrays of primitives). */
export function same(a, b) {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((v, i) => same(v, b[i]));
  }
  // `undefined` and `''` are both "the user has not filled this in".
  if ((a === undefined || a === '') && (b === undefined || b === '')) return true;
  return false;
}

/**
 * Trailing-edge debounce with a `cancel`. Every async recipe needs this and
 * every implementation of it that forgets `cancel` leaks a timer on unmount.
 */
export function debounce(fn, wait) {
  let timer = null;
  const wrapped = (...args) => {
    if (timer !== null) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      fn(...args);
    }, wait);
  };
  wrapped.cancel = () => {
    if (timer !== null) clearTimeout(timer);
    timer = null;
  };
  wrapped.pending = () => timer !== null;
  return wrapped;
}

/** RFC 4122-ish v4 id, used for idempotency keys. */
export function uid() {
  const c = globalThis.crypto;
  if (c && typeof c.randomUUID === 'function') return c.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
    const r = (Math.random() * 16) | 0;
    const v = ch === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/** Promise-based sleep that rejects with an AbortError if the signal fires. */
export function delay(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(abortError());
    const t = setTimeout(resolve, ms);
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(t);
        reject(abortError());
      },
      { once: true },
    );
  });
}

export function abortError() {
  const err = new Error('Aborted');
  err.name = 'AbortError';
  return err;
}

/** `$('#id', root)` - short query helper so demos read cleanly. */
export function $(sel, root) {
  return root.querySelector(sel);
}
export function $$(sel, root) {
  return [...root.querySelectorAll(sel)];
}

/**
 * Wire a field's error message into the DOM the accessible way:
 * `aria-invalid` on the control, message text in the element it
 * already points at with `aria-describedby`.
 */
export function paintError(root, name, message) {
  const control = root.querySelector(`[name="${name}"]`);
  const slot = root.querySelector(`[data-error-for="${name}"]`);
  if (slot) slot.textContent = message || '';
  if (control) {
    if (message) control.setAttribute('aria-invalid', 'true');
    else control.removeAttribute('aria-invalid');
  }
}

/** Paint a whole error map, clearing anything not in it. */
export function paintErrors(root, errors, fields) {
  for (const name of fields) paintError(root, name, errors[name] || '');
}
