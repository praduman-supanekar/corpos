// Optimistic submit: append first, reconcile later, roll back completely.
//
// The two rules that make this safe:
//   1. One idempotency key per logical submit, REUSED by every retry. A retry
//      with a fresh key double-posts whenever the first request reached the
//      server and only the response was lost.
//   2. Rollback restores the field values, not just the list. The form was
//      cleared when the item was appended; if you only remove the row, the
//      user's text is gone.

export function createOptimisticList(form, list, { send }) {
  const announce = form.querySelector('[data-announce]');
  const submitBtn = form.querySelector('button[type="submit"]');
  const body = form.elements.body;

  /** @type {Array<{key: string, text: string, state: string, snapshot: object}>} */
  let items = [];
  let inFlight = false; // the real guard; `disabled` alone loses the race
  const open = new Set();

  function render() {
    list.textContent = '';
    for (const item of items) {
      const li = document.createElement('li');
      li.dataset.state = item.state;
      if (item.state === 'pending') li.setAttribute('aria-busy', 'true');
      li.textContent = item.text;

      if (item.state === 'failed') {
        const retryBtn = document.createElement('button');
        retryBtn.type = 'button';
        retryBtn.dataset.retry = item.key;
        retryBtn.textContent = 'Retry';
        // A rotor full of buttons called "Retry" tells you nothing.
        retryBtn.setAttribute('aria-label', `Retry posting "${item.text.slice(0, 40)}"`);
        li.append(retryBtn);
      }
      list.append(li);
    }
  }

  async function attempt(item) {
    const controller = new AbortController();
    open.add(controller);
    inFlight = true;
    submitBtn.disabled = true;
    item.state = 'pending';
    render();

    try {
      // item.key is whatever it already had. First attempt and every retry send
      // the same value, so the server can collapse duplicates.
      await send({ key: item.key, text: item.text }, controller.signal);
      item.state = 'confirmed';
      item.snapshot = null; // nothing left to roll back to
      announce.textContent = 'Comment posted.';
    } catch (err) {
      if (err.name === 'AbortError') return;
      rollback(item, err.message);
    } finally {
      open.delete(controller);
      inFlight = false;
      submitBtn.disabled = false;
      render();
    }
  }

  function rollback(item, message) {
    // Keep the row (in a failed state) so its key and snapshot survive for the
    // retry button, and put the text back where the user typed it.
    item.state = 'failed';
    body.value = item.snapshot.text;
    announce.textContent = `${message} Your text has been put back.`;
    body.focus();
    body.setSelectionRange(body.value.length, body.value.length); // caret at end
  }

  function submit() {
    if (inFlight) return null;
    const text = body.value.trim();
    if (!text) {
      announce.textContent = 'Write something before posting.';
      body.focus();
      return null;
    }

    const item = {
      key: crypto.randomUUID(), // generated ONCE, here - never inside attempt()
      text,
      state: 'pending',
      snapshot: { text: body.value },
    };
    items = [...items, item];
    body.value = ''; // safe only because the snapshot exists

    attempt(item);
    return item.key;
  }

  function retry(key) {
    const item = items.find((i) => i.key === key);
    if (!item || item.state !== 'failed' || inFlight) return null;
    attempt(item); // same key, same payload
    return item.key;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    submit();
  });
  list.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-retry]');
    if (btn) retry(btn.dataset.retry);
  });

  render();
  return {
    submit,
    retry,
    get items() { return items; },
    destroy() { for (const c of open) c.abort(); },
  };
}
