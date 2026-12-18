// Debounced availability check with stale-response cancellation.
//
// The two rules that matter:
//   1. Exactly one request may be in flight. Starting a new check aborts the
//      old controller first, so responses cannot arrive out of order.
//   2. Sync rules run before the request. A 1-character username is already
//      invalid; asking the server about it only creates a race to lose.
//
// The `generation` counter is not redundant with `signal.aborted`. `fetch`
// rejects on abort, but a hand-rolled transport (or a cached response) can
// still resolve after you aborted it, and then paints an answer for text the
// user deleted four keystrokes ago.

const STATUS = { idle: 'idle', pending: 'pending', available: 'available', taken: 'taken', error: 'error' };

function syncError(value) {
  const v = value.trim();
  if (!v) return 'Choose a username.';
  if (v.length < 3) return 'Usernames are at least 3 characters.';
  if (!/^[a-z0-9_]+$/i.test(v)) return 'Letters, digits and underscores only.';
  return '';
}

export function createAvailabilityCheck(form, { debounceMs = 400, onStatus } = {}) {
  const input = form.elements.username;
  const errorSlot = form.querySelector('[data-error-for="username"]');
  const status = form.querySelector('[role="status"]');
  const field = input.closest('[data-field]');

  let controller = null;
  let generation = 0;
  let timer = null;

  function paint(state, value) {
    if (onStatus) onStatus(state, value);
    field.setAttribute('aria-busy', state === STATUS.pending ? 'true' : 'false');

    status.textContent =
      state === STATUS.pending ? `Checking whether ${value} is available...`
      : state === STATUS.available ? `${value} is available.`
      : state === STATUS.taken ? `${value} is already taken.`
      : state === STATUS.error ? 'Could not reach the server. Try again.'
      : '';

    // `taken` is a fact about the value, so it belongs on aria-invalid.
    // `error` is a fact about the network and must not mark the field invalid.
    const message = state === STATUS.taken ? `${value} is already taken.` : syncError(input.value);
    input.toggleAttribute('aria-invalid', state === STATUS.taken);
    errorSlot.textContent = state === STATUS.taken ? message : '';
  }

  /** Abort the in-flight request. Called on every new check, on clear, on unmount. */
  function abort() {
    if (!controller) return;
    controller.abort();
    controller = null;
  }

  function cancel() {
    clearTimeout(timer);
    timer = null;
    abort();
    paint(STATUS.idle, '');
  }

  async function check(value) {
    if (syncError(value)) {
      cancel();
      return STATUS.idle;
    }

    abort(); // supersede, before anything new is started
    controller = new AbortController();
    const mine = controller;
    const seq = ++generation;
    paint(STATUS.pending, value);

    try {
      const res = await fetch(`/api/usernames/${encodeURIComponent(value)}`, { signal: mine.signal });
      const body = await res.json();
      if (seq !== generation || mine.signal.aborted) return 'stale';
      const state = body.available ? STATUS.available : STATUS.taken;
      paint(state, value);
      return state;
    } catch (err) {
      // An abort is not a failure - it is the outcome we asked for. Painting
      // "Could not reach the server" here would flash an error on every
      // keystroke of a fast typist.
      if (err.name === 'AbortError') return 'stale';
      if (seq !== generation) return 'stale';
      paint(STATUS.error, value);
      return STATUS.error;
    } finally {
      if (controller === mine) controller = null;
    }
  }

  function onInput() {
    clearTimeout(timer);
    const value = input.value;

    // The old answer describes text that no longer exists. Drop it now rather
    // than leaving "available" under a box that says something else.
    if (syncError(value)) {
      abort(); // clearing the field aborts the request, it does not just ignore it
      paint(STATUS.idle, value);
      errorSlot.textContent = value ? syncError(value) : '';
      return;
    }

    paint(STATUS.idle, value);
    timer = setTimeout(() => check(value), debounceMs);
  }

  input.addEventListener('input', onInput);

  return {
    check,
    cancel,
    destroy() {
      input.removeEventListener('input', onInput);
      clearTimeout(timer);
      abort();
    },
  };
}
