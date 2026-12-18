import { createStore, $, paintError, uid, delay } from '../_lib/formstate.js';

const RULES = {
  author: (v) => (v && v.trim() ? '' : 'Enter a name to post under.'),
  body: (v) => (!v || !v.trim() ? 'Write something before posting.' : v.length > 400 ? 'Comments are 400 characters or fewer.' : ''),
};

const FIELDS = ['author', 'body'];

/**
 * Simulated server. Deterministic on purpose: anything containing the word
 * "fail" is rejected, everything else succeeds. Tests can replace this wholesale
 * through `options.sendImpl`.
 *
 * A real endpoint would receive `payload.key` as an `Idempotency-Key` header and
 * return the *original* response for a key it has already seen.
 */
async function defaultSend(payload, { signal, latency }) {
  await delay(latency, signal);
  if (/\bfail\b/i.test(payload.body)) {
    throw new Error('The server rejected that comment.');
  }
  return { id: payload.key, postedAt: Date.now() };
}

/**
 * @param {HTMLElement} root
 * @param {{ latency?: number, sendImpl?: typeof defaultSend }} [options]
 *   `latency` and `sendImpl` exist so tests run with no real waiting and a
 *   scripted success/failure sequence.
 */
export function mount(root, options = {}) {
  const { latency = 700, sendImpl = defaultSend } = options;

  const form = $('[data-optimistic]', root);
  const announce = $('[data-announce]', root);
  const submitBtn = $('[data-submit]', root);
  const list = $('[data-comments]', root);
  const authorEl = $('#opt-author', root);
  const bodyEl = $('#opt-body', root);

  const store = createStore(
    { author: '', body: '' },
    { status: 'idle', inFlight: false, items: 0, lastKey: null },
  );

  /**
   * @type {Array<{
   *   key: string, author: string, body: string,
   *   state: 'pending'|'confirmed'|'failed', error: string,
   *   snapshot: { author: string, body: string },
   * }>}
   * `key` is the idempotency key. It is generated once, in `submit()`, and then
   * belongs to the item for the rest of its life.
   */
  let items = [];

  /** Every open request, so destroy() can abort all of them. */
  const controllers = new Set();

  /**
   * The real double-submit guard. `submitBtn.disabled` is set too, but it is
   * only a hint: two Enter keypresses inside the same task, or a click that
   * lands between the submit event and the next paint, both get past it. This
   * boolean is checked synchronously at the top of the handler, so they cannot.
   */
  let inFlight = false;
  let destroyed = false;

  // --- rendering ------------------------------------------------------------

  function syncMeta() {
    store.setMeta({
      inFlight,
      items: items.length,
      lastKey: items.length ? items[items.length - 1].key : null,
    });
  }

  function renderList() {
    list.textContent = '';
    for (const item of items) {
      const li = document.createElement('li');
      li.dataset.state = item.state;
      li.dataset.key = item.key;
      // Pending rows are half-truths - they exist locally and nowhere else.
      // aria-busy stops a screen reader presenting one as settled.
      if (item.state === 'pending') li.setAttribute('aria-busy', 'true');

      const who = document.createElement('strong');
      who.textContent = item.author;
      const text = document.createElement('span');
      text.textContent = item.body;

      const badge = document.createElement('span');
      badge.className = 'rx-badge';
      badge.dataset.state = item.state;
      badge.textContent =
        item.state === 'pending' ? 'Posting' : item.state === 'failed' ? 'Failed' : 'Posted';

      li.append(who, text, badge);

      if (item.state === 'failed') {
        const retryBtn = document.createElement('button');
        retryBtn.type = 'button';
        retryBtn.dataset.retry = item.key;
        retryBtn.textContent = 'Retry';
        // Five buttons all named "Retry" are indistinguishable in a screen
        // reader's button list. Name each one after what it retries.
        retryBtn.setAttribute('aria-label', `Retry posting "${item.body.slice(0, 40)}"`);
        li.append(retryBtn);
      }

      list.append(li);
    }
    syncMeta();
  }

  // --- validation -----------------------------------------------------------

  function validate() {
    /** @type {Record<string,string>} */
    const found = {};
    for (const name of FIELDS) {
      const msg = RULES[name](store.getValue(name));
      if (msg) found[name] = msg;
    }
    store.setErrors(found);
    for (const name of FIELDS) paintError(root, name, found[name] || '');
    return found;
  }

  // --- the send, shared by submit and retry ---------------------------------

  /**
   * Send one item. `item.key` is whatever it already had: a first attempt and
   * its retries all carry the same key, which is the entire point. If a retry
   * minted a fresh key, a request that reached the server and then lost its
   * response on the way back would be posted a second time, and the server
   * would have no way to tell the duplicate from a genuine second comment.
   */
  async function send(item) {
    const controller = new AbortController();
    controllers.add(controller);
    inFlight = true;
    submitBtn.disabled = true;
    item.state = 'pending';
    item.error = '';
    store.setMeta({ status: 'sending' });
    announce.textContent = 'Posting your comment.';
    renderList();

    try {
      await sendImpl({ key: item.key, author: item.author, body: item.body }, { signal: controller.signal, latency });
      if (destroyed) return;
      item.state = 'confirmed';
      // The snapshot only exists to fund a rollback. Once the write is durable
      // there is nothing to roll back to, so drop it.
      item.snapshot = null;
      store.setMeta({ status: 'confirmed' });
      announce.textContent = 'Comment posted.';
      renderList();
    } catch (err) {
      if (err.name === 'AbortError' || destroyed) return;
      rollback(item, err.message);
    } finally {
      controllers.delete(controller);
      if (!destroyed) {
        inFlight = false;
        submitBtn.disabled = false;
        syncMeta();
      }
    }
  }

  /**
   * Roll back a failed optimistic write.
   *
   * Removing the row is the half everybody implements. Restoring the field
   * values is the half everybody forgets: the form was cleared the moment the
   * item was appended, so without this the user watches their paragraph vanish
   * from the list *and* from the textarea, with nothing left to retry from.
   *
   * The item is not deleted outright - it is moved to `failed` so its key and
   * its snapshot survive for the retry button. The row stays visible; only the
   * form values are restored.
   */
  function rollback(item, message) {
    item.state = 'failed';
    item.error = message;

    const snap = item.snapshot || { author: item.author, body: item.body };
    store.setValues({ author: snap.author, body: snap.body });
    authorEl.value = snap.author;
    bodyEl.value = snap.body;

    store.setMeta({ status: 'failed' });
    announce.textContent = `${message} Your text has been put back.`;
    renderList();

    // Put the caret back at the end of the restored text rather than at
    // position 0, which is where a plain assignment leaves it.
    bodyEl.focus();
    try {
      bodyEl.setSelectionRange(snap.body.length, snap.body.length);
    } catch {
      // Some environments refuse selection APIs on a detached control.
    }
  }

  // --- public actions -------------------------------------------------------

  function submit() {
    if (inFlight) return null; // synchronous guard, wins the double-Enter race
    if (Object.keys(validate()).length) {
      const first = FIELDS.find((n) => store.getErrors()[n]);
      root.querySelector(`[name="${first}"]`)?.focus();
      announce.textContent = 'Fix the highlighted field before posting.';
      return null;
    }

    const values = store.getValues();
    const item = {
      // Generated once, here. Not in send(), because send() also runs for
      // retries and a retry must not produce a new key.
      key: uid(),
      author: String(values.author).trim(),
      body: String(values.body),
      state: 'pending',
      error: '',
      // Exactly what the user had typed, kept verbatim for the rollback.
      snapshot: { author: String(values.author), body: String(values.body) },
    };
    items = [...items, item];

    // Clear optimistically too - the form should feel finished. The snapshot
    // above is what makes this safe to do before the request settles.
    store.setValues({ author: values.author, body: '' });
    bodyEl.value = '';

    send(item);
    return item.key;
  }

  /** Re-send a failed item with its ORIGINAL key. */
  function retry(key) {
    const item = items.find((i) => i.key === key);
    if (!item || item.state !== 'failed' || inFlight) return null;
    send(item);
    return item.key;
  }

  // --- wiring ---------------------------------------------------------------

  function onInput(e) {
    const el = e.target;
    if (!el.name) return;
    store.setValue(el.name, el.value);
    // Only re-validate a field that is already complaining.
    if (store.getErrors()[el.name]) {
      const msg = RULES[el.name](el.value);
      store.setError(el.name, msg);
      paintError(root, el.name, msg);
    }
  }

  function onSubmit(e) {
    e.preventDefault();
    submit();
  }

  // Delegated: retry buttons come and go with every render.
  function onListClick(e) {
    const btn = e.target.closest('[data-retry]');
    if (btn) retry(btn.dataset.retry);
  }

  form.addEventListener('input', onInput);
  form.addEventListener('submit', onSubmit);
  list.addEventListener('click', onListClick);

  renderList();

  return {
    store,
    api: { submit, retry },
    destroy() {
      destroyed = true;
      form.removeEventListener('input', onInput);
      form.removeEventListener('submit', onSubmit);
      list.removeEventListener('click', onListClick);
      for (const c of controllers) c.abort();
      controllers.clear();
      store.destroy();
    },
  };
}
