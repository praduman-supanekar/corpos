// Optimistic submit in React: append first, reconcile later, roll back fully.
//
// Two rules:
//   1. The idempotency key is created once per logical submit and stored on the
//      item. Retry re-sends that key. Minting a new one on retry double-posts.
//   2. Rollback writes the snapshotted text back into state. Removing the row
//      without restoring the field is what destroys the user's paragraph.
//
// The in-flight guard is a ref, not state: `setInFlight(true)` does not take
// effect until the next render, so two submits inside one task would both read
// the stale `false`.

import { useCallback, useRef, useState } from 'react';

export function CommentBox({ send }) {
  const [text, setText] = useState('');
  const [items, setItems] = useState([]);
  const [announcement, setAnnouncement] = useState('');
  const [busy, setBusy] = useState(false); // for the disabled attribute only

  const inFlight = useRef(false);
  const boxRef = useRef(null);

  const patch = useCallback((key, changes) => {
    setItems((list) => list.map((i) => (i.key === key ? { ...i, ...changes } : i)));
  }, []);

  const rollback = useCallback((item, message) => {
    // The row stays, marked failed, so its key and snapshot survive for retry.
    patch(item.key, { state: 'failed', error: message });
    setText(item.snapshot.text); // <- the half people skip
    setAnnouncement(`${message} Your text has been put back.`);
    queueMicrotask(() => {
      const el = boxRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    });
  }, [patch]);

  const attempt = useCallback(
    async (item) => {
      inFlight.current = true;
      setBusy(true);
      patch(item.key, { state: 'pending', error: '' });
      setAnnouncement('Posting your comment.');
      try {
        // item.key came from the item, not from a fresh uuid() call.
        await send({ key: item.key, text: item.text });
        patch(item.key, { state: 'confirmed', snapshot: null });
        setAnnouncement('Comment posted.');
      } catch (err) {
        rollback(item, err.message);
      } finally {
        inFlight.current = false;
        setBusy(false);
      }
    },
    [patch, rollback, send],
  );

  const submit = useCallback(
    (e) => {
      e?.preventDefault();
      if (inFlight.current) return; // synchronous - beats a double Enter
      const trimmed = text.trim();
      if (!trimmed) {
        setAnnouncement('Write something before posting.');
        boxRef.current?.focus();
        return;
      }

      const item = {
        key: crypto.randomUUID(), // once per logical submit
        text: trimmed,
        state: 'pending',
        error: '',
        snapshot: { text },
      };
      setItems((list) => [...list, item]);
      setText(''); // safe because item.snapshot holds the original
      attempt(item);
    },
    [attempt, text],
  );

  const retry = useCallback(
    (key) => {
      const item = items.find((i) => i.key === key);
      if (!item || item.state !== 'failed' || inFlight.current) return;
      attempt(item); // reuses item.key
    },
    [attempt, items],
  );

  return (
    <>
      <form onSubmit={submit} noValidate>
        <label htmlFor="comment">Comment</label>
        <textarea
          id="comment"
          ref={boxRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <p role="status">{announcement}</p>
        <button type="submit" disabled={busy}>Post comment</button>
      </form>

      {/* Not a live region: the list is long-lived and would be re-announced
          wholesale. The role="status" paragraph above carries the news. */}
      <ul>
        {items.map((item) => (
          <li key={item.key} data-state={item.state} aria-busy={item.state === 'pending' || undefined}>
            {item.text}
            {item.state === 'failed' && (
              <button
                type="button"
                onClick={() => retry(item.key)}
                aria-label={`Retry posting "${item.text.slice(0, 40)}"`}
              >
                Retry
              </button>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
