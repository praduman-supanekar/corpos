import { createStore, $, debounce, delay, paintError } from '../_lib/formstate.js';

/** Names the fake backend refuses. Lowercased before comparison. */
const TAKEN = new Set(['admin', 'root', 'martin', 'test']);

/**
 * Synchronous rules. These run *before* any request is considered: there is no
 * point asking a server whether "a" is available when the client already knows
 * it is too short. Every skipped request is a race that cannot happen.
 */
function syncError(value) {
  const v = (value || '').trim();
  if (!v) return 'Choose a username.';
  if (v.length < 3) return 'Usernames are at least 3 characters.';
  if (!/^[a-z0-9_]+$/i.test(v)) return 'Letters, digits and underscores only.';
  return '';
}

/** The five states this field can be in. Anything else is a bug. */
const STATUSES = ['idle', 'pending', 'available', 'taken', 'error'];

const MESSAGES = {
  idle: '',
  pending: (v) => `Checking whether ${v} is available...`,
  available: (v) => `${v} is available.`,
  taken: (v) => `${v} is already taken.`,
  error: () => 'Could not reach the server. Try again.',
};

/**
 * Mount the demo.
 *
 * @param {HTMLElement} root
 * @param {{
 *   latency?: number,          // base round-trip in ms for the simulated backend
 *   debounceMs?: number,       // quiet period before a request is fired
 *   checkImpl?: (value: string, signal: AbortSignal) => Promise<boolean>,
 *   failOn?: (value: string) => boolean,  // force the error branch
 * }} [options]
 *
 * Tests pass `latency: 0, debounceMs: 0` (or their own `checkImpl`) so nothing
 * depends on wall-clock timing. The browser demo uses the defaults, which are
 * slow enough to lose a race by hand.
 */
export function mount(root, options = {}) {
  const {
    latency = 400,
    debounceMs = 400,
    checkImpl = defaultCheck,
    failOn = (v) => v.toLowerCase() === 'boom',
  } = options;

  /**
   * Simulated backend. Short names answer *slower* than long ones, which is the
   * opposite of realistic and exactly what makes the race reproducible by hand:
   * "ad" is still in flight when the answer for "admin" has already landed.
   */
  async function defaultCheck(value, signal) {
    const v = value.trim().toLowerCase();
    const slowness = Math.max(1, 7 - v.length); // 3 chars -> 4x, 7+ chars -> 1x
    await delay(latency * slowness, signal);
    if (failOn(v)) throw new Error('Simulated 503');
    return !TAKEN.has(v);
  }

  const form = $('[data-availability]', root);
  const input = $('[name="username"]', root);
  const field = $('[data-field="username"]', root);
  const announce = $('[data-announce]', root);
  const log = $('[data-log]', root);
  const cancelBtn = $('[data-cancel]', root);

  const store = createStore(
    { username: '' },
    { status: 'idle', lastCheckedValue: null, requests: 0, aborted: 0 },
  );

  /** The controller for the single request that may be in flight. */
  let inflight = null;
  /**
   * Monotonic request id. `signal.aborted` alone is not quite enough: a real
   * fetch layer is allowed to resolve a response that was already aborted, so
   * we also refuse to paint anything that is not the newest request.
   */
  let generation = 0;

  // --- state machine --------------------------------------------------------

  function setStatus(status, value) {
    if (!STATUSES.includes(status)) throw new Error(`Unknown status: ${status}`);
    store.setMeta({
      status,
      // Only a settled check tells you anything about a value.
      lastCheckedValue: status === 'available' || status === 'taken' ? value : store.getMeta().lastCheckedValue,
    });
    render(status, value);
  }

  function render(status, value) {
    const message = typeof MESSAGES[status] === 'function' ? MESSAGES[status](value) : MESSAGES[status];
    announce.textContent = message;
    // aria-busy tells assistive tech the region is mid-update, so the pending
    // text is not read as the final answer.
    field.setAttribute('aria-busy', status === 'pending' ? 'true' : 'false');

    // `taken` is a validation failure and belongs on the control. `error` is a
    // transport failure - it says nothing about the username, so it stays out
    // of aria-invalid.
    const fieldError = status === 'taken' ? MESSAGES.taken(value) : store.getErrors().username || '';
    paintError(root, 'username', fieldError);
  }

  function note(text) {
    if (!log) return;
    const li = document.createElement('li');
    li.textContent = text;
    log.prepend(li);
    while (log.children.length > 6) log.lastElementChild.remove();
  }

  // --- cancellation ---------------------------------------------------------

  /** Abort whatever is in flight without touching the status. */
  function abortInflight(reason) {
    if (!inflight) return false;
    const controller = inflight;
    inflight = null;
    controller.abort();
    store.setMeta({ aborted: store.getMeta().aborted + 1 });
    note(`aborted: ${reason}`);
    return true;
  }

  /**
   * Public cancel: stop the pending timer *and* the in-flight request, and drop
   * back to idle. Clearing the field routes through here - an abandoned request
   * must be aborted, not merely ignored, or it keeps a connection open and its
   * response still costs the user bandwidth.
   */
  function cancel() {
    schedule.cancel();
    abortInflight('cancelled');
    setStatus('idle', '');
  }

  // --- the check itself -----------------------------------------------------

  /**
   * Run one availability check. Resolves to the status it settled on, so tests
   * can `await api.check('admin')` instead of polling.
   */
  async function check(rawValue) {
    const value = (rawValue ?? store.getValue('username')).trim();

    // Sync gate. No request is issued for input the client can already reject.
    const message = syncError(value);
    if (message) {
      schedule.cancel();
      abortInflight('input no longer valid');
      store.setError('username', message);
      setStatus('idle', value);
      return 'idle';
    }
    store.setError('username', '');

    // One controller at a time. The previous request is aborted *before* the
    // next one starts, so there is never a moment with two live responses that
    // could arrive out of order.
    abortInflight('superseded');
    const controller = new AbortController();
    const seq = ++generation;
    inflight = controller;
    store.setMeta({ requests: store.getMeta().requests + 1 });
    note(`request: ${value}`);
    setStatus('pending', value);

    try {
      const available = await checkImpl(value, controller.signal);
      if (seq !== generation || controller.signal.aborted) return 'stale';
      const status = available ? 'available' : 'taken';
      note(`${status}: ${value}`);
      setStatus(status, value);
      return status;
    } catch (err) {
      if (err && err.name === 'AbortError') return 'stale';
      if (seq !== generation || controller.signal.aborted) return 'stale';
      note(`error: ${value}`);
      setStatus('error', value);
      return 'error';
    } finally {
      if (inflight === controller) inflight = null;
    }
  }

  // Trailing-edge debounce: a burst of keystrokes produces one request.
  const schedule = debounce(() => {
    check();
  }, debounceMs);

  // --- wiring ---------------------------------------------------------------

  function onInput(e) {
    const value = e.target.value;
    store.setValue('username', value);

    // Any edit invalidates the previous answer immediately. Leaving the old
    // "available" on screen while the text underneath has changed is the exact
    // lie this recipe exists to prevent.
    const message = syncError(value);
    if (message) {
      // Includes the cleared-field case: kill the timer and abort the request.
      schedule.cancel();
      abortInflight('input no longer valid');
      store.setError('username', value ? message : '');
      setStatus('idle', value);
      return;
    }

    store.setError('username', '');
    setStatus('idle', value);
    schedule();
  }

  function onSubmit(e) {
    e.preventDefault();
    const { status, lastCheckedValue } = store.getMeta();
    const value = store.getValue('username').trim();
    if (status !== 'available' || lastCheckedValue !== value) {
      announce.textContent = 'Wait for the availability check to finish.';
      input.focus();
      return;
    }
    announce.textContent = `${value} claimed.`;
  }

  form.addEventListener('input', onInput);
  form.addEventListener('submit', onSubmit);
  cancelBtn.addEventListener('click', cancel);

  render('idle', '');

  return {
    store,
    // Driven directly by the tests; `check` resolves with the settled status.
    api: { check, cancel, syncError },
    destroy() {
      schedule.cancel();
      abortInflight('destroyed');
      form.removeEventListener('input', onInput);
      form.removeEventListener('submit', onSubmit);
      cancelBtn.removeEventListener('click', cancel);
      store.destroy();
    },
  };
}
