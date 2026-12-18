// 200 fields without input jank, in React.
//
// The controlled-input default is the problem: `value={values[name]}` plus
// `setValues` in onChange means every character re-renders the parent and
// reconciles 200 children.
//
// The fix, in two rules:
//   1. Fields are uncontrolled (`defaultValue`, a ref to the form). React never
//      re-renders because of typing.
//   2. Derived state (dirty set, error map) lives in an external store that
//      components subscribe to with `useSyncExternalStore`. Only the components
//      that read the changed slice re-render - the field rows do not.

import { createContext, memo, useCallback, useContext, useRef, useSyncExternalStore } from 'react';

const StoreContext = createContext(null);
const useStore = () => useContext(StoreContext);

const MIN_LENGTH = 3;
const ruleFor = (v) => (!v ? '' : v.trim().length < MIN_LENGTH ? `At least ${MIN_LENGTH} characters.` : '');

function createFormStore() {
  let state = { dirty: 0, errors: {} };
  const listeners = new Set();
  const dirty = new Set();

  const emit = () => {
    for (const fn of listeners) fn();
  };

  return {
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    getSnapshot: () => state,
    /** Called once per keystroke, from the delegated handler. */
    update(name, value) {
      if (value === '') dirty.delete(name);
      else dirty.add(name);

      const message = ruleFor(value);
      const previous = state.errors[name] || '';
      if (message === previous && dirty.size === state.dirty) return;

      const errors = { ...state.errors };
      if (message) errors[name] = message;
      else delete errors[name];
      // A new object identity is what makes useSyncExternalStore notice.
      state = { dirty: dirty.size, errors };
      emit();
    },
  };
}

/** Memoised and uncontrolled: this never re-renders because of typing. */
const Field = memo(function Field({ name, index }) {
  return (
    <div>
      <label htmlFor={name}>Field {index + 1}</label>
      <input id={name} name={name} defaultValue="" aria-describedby={`${name}-err`} />
      {/* The error node is owned by a sibling that subscribes to one key, so
          painting a message does not re-render the input. */}
      <FieldError name={name} />
    </div>
  );
});

function FieldError({ name }) {
  const store = useStore();
  const message = useSyncExternalStore(store.subscribe, () => store.getSnapshot().errors[name] || '');
  return <p id={`${name}-err`}>{message}</p>;
}

export function LargeForm({ fieldCount = 200 }) {
  const formRef = useRef(null);
  const storeRef = useRef(null);
  if (storeRef.current === null) storeRef.current = createFormStore();
  const store = storeRef.current;

  // Stable across renders, so the memoised Field rows never see a new prop.
  const names = useRef(Array.from({ length: fieldCount }, (_, i) => `f${i}`)).current;

  // One handler on the form element, not one per input.
  const onInput = useCallback(
    (e) => {
      const t0 = performance.now();
      store.update(e.target.name, e.target.value);
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => report(performance.now() - t0));
      } else {
        report(performance.now() - t0);
      }
    },
    [store],
  );

  const samples = useRef([]);
  const readoutRef = useRef(null);
  function report(ms) {
    samples.current.push(ms);
    if (samples.current.length > 20) samples.current.shift();
    const avg = samples.current.reduce((a, b) => a + b, 0) / samples.current.length;
    // Written straight to the DOM on purpose: routing a per-keystroke number
    // through setState would re-render the thing we are trying to measure.
    if (readoutRef.current) readoutRef.current.textContent = `${ms.toFixed(2)} ms (avg ${avg.toFixed(2)})`;
  }

  return (
    <StoreContext.Provider value={store}>
      <form ref={formRef} noValidate onInput={onInput} onSubmit={(e) => e.preventDefault()}>
        <Summary />
        <p role="status" ref={readoutRef} />
        {names.map((name, i) => (
          <Field key={name} name={name} index={i} />
        ))}
        <button
          type="button"
          onClick={() => console.log(Object.fromEntries(new FormData(formRef.current)))}
        >
          Read values
        </button>
      </form>
    </StoreContext.Provider>
  );
}

/** Subscribes to counts only. Re-renders on a count change, never on typing
    that leaves the counts alone. */
function Summary() {
  const store = useStore();
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot);
  const errorCount = Object.keys(snapshot.errors).length;
  return (
    <p role="status">
      {snapshot.dirty} changed, {errorCount} with problems
    </p>
  );
}
