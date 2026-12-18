// Debounced availability check in React, with AbortController cancellation.
//
// The whole thing lives in one effect keyed on the debounced value. That is not
// a stylistic choice: the effect's cleanup function is the only place React
// guarantees will run before the next effect, which makes it the only reliable
// place to abort the previous request. Firing the request from onChange and
// aborting "somewhere else" is how stale responses get through.
//
// Status is one string, not `isLoading` + `isAvailable` + `hasError`. Booleans
// let you represent "loading and taken at the same time"; a union cannot.

import { useEffect, useMemo, useRef, useState } from 'react';

function syncError(value) {
  const v = value.trim();
  if (!v) return 'Choose a username.';
  if (v.length < 3) return 'Usernames are at least 3 characters.';
  if (!/^[a-z0-9_]+$/i.test(v)) return 'Letters, digits and underscores only.';
  return '';
}

function useDebounced(value, ms) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return debounced;
}

export function useAvailability(value, { debounceMs = 400 } = {}) {
  const [status, setStatus] = useState('idle'); // idle | pending | available | taken | error
  const [lastCheckedValue, setLastCheckedValue] = useState(null);
  const debounced = useDebounced(value.trim(), debounceMs);
  const error = useMemo(() => syncError(value), [value]);

  // Typing invalidates the previous verdict immediately - before the debounce
  // even elapses. Otherwise the UI shows "available" under changed text.
  useEffect(() => {
    if (value.trim() !== lastCheckedValue) setStatus('idle');
  }, [value, lastCheckedValue]);

  useEffect(() => {
    // Sync gate: never ask the server about input the client already rejects.
    if (syncError(debounced)) return undefined;

    const controller = new AbortController();
    let cancelled = false;
    setStatus('pending');

    (async () => {
      try {
        const res = await fetch(`/api/usernames/${encodeURIComponent(debounced)}`, {
          signal: controller.signal,
        });
        const body = await res.json();
        // `cancelled` covers the case where the transport resolves anyway;
        // React will have already run the cleanup by then.
        if (cancelled || controller.signal.aborted) return;
        setStatus(body.available ? 'available' : 'taken');
        setLastCheckedValue(debounced);
      } catch (err) {
        if (cancelled || err.name === 'AbortError') return;
        setStatus('error');
      }
    })();

    // Runs before the next effect and on unmount. This is the cancellation.
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [debounced]);

  return { status, error, lastCheckedValue };
}

export function UsernameField() {
  const [value, setValue] = useState('');
  const { status, error, lastCheckedValue } = useAvailability(value);
  const inputRef = useRef(null);

  const takenMessage = status === 'taken' ? `${value.trim()} is already taken.` : '';
  const message = takenMessage || (value ? error : '');
  const confirmed = status === 'available' && lastCheckedValue === value.trim();

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        // Never submit on an unconfirmed check. "pending" is not "probably fine".
        if (!confirmed) inputRef.current?.focus();
      }}
    >
      <div data-field="username" aria-busy={status === 'pending'}>
        <label htmlFor="username">Username</label>
        <input
          id="username"
          ref={inputRef}
          name="username"
          value={value}
          autoComplete="off"
          onChange={(e) => setValue(e.target.value)}
          aria-invalid={status === 'taken' || Boolean(message) ? true : undefined}
          aria-describedby="username-error"
        />
        {/* Always rendered, so aria-describedby is never a dangling reference. */}
        <p id="username-error">{message}</p>
      </div>

      {/* One stable live region. Mounting the region and its text in the same
          commit is unreliable - several screen readers announce nothing. */}
      <p role="status">
        {status === 'pending' ? `Checking whether ${value.trim()} is available...`
          : status === 'available' ? `${lastCheckedValue} is available.`
          : status === 'taken' ? `${lastCheckedValue} is already taken.`
          : status === 'error' ? 'Could not reach the server. Try again.'
          : ''}
      </p>

      <button type="submit" disabled={!confirmed}>Claim username</button>
    </form>
  );
}
