// Per-file upload with progress and cancel, in React.
//
// The two rules that matter here:
//   1. The AbortController belongs to the file, not to the component. Keeping
//      it in a ref keyed by file id means cancel aborts exactly one upload;
//      a single `controllerRef` would cancel the whole queue.
//   2. Progress updates arrive from outside React, so they must go through a
//      functional `setState` keyed by id. `setFiles([...files])` closing over a
//      stale `files` will drop the progress of every other in-flight file.

import { useCallback, useEffect, useRef, useState } from 'react';

const MAX_SIZE = 2 * 1024 * 1024;
const ACCEPTED = ['image/png', 'image/jpeg', 'application/pdf', 'text/plain'];
const TERMINAL = new Set(['done', 'cancelled', 'rejected', 'error']);

function rejectionReason(file) {
  if (file.size > MAX_SIZE) return `Too large: limit is ${MAX_SIZE / 1024 / 1024} MB.`;
  if (file.type && !ACCEPTED.includes(file.type)) return `Type ${file.type} is not accepted.`;
  return '';
}

export function Uploader({ uploadImpl }) {
  const [files, setFiles] = useState([]);
  const [announcement, setAnnouncement] = useState('');
  const controllers = useRef(new Map());

  const patch = useCallback((id, changes) => {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, ...changes } : f)));
  }, []);

  const addFiles = useCallback((list) => {
    const added = [...list].map((file) => {
      const reason = rejectionReason(file);
      return {
        id: crypto.randomUUID(),
        file,
        name: file.name,
        size: file.size,
        percent: 0,
        reason,
        // A rejected file still enters the list. Silently discarding it is how
        // people re-pick the same oversized video three times.
        status: reason ? 'rejected' : 'ready',
      };
    });
    setFiles((prev) => [...prev, ...added]);
    setAnnouncement(`${added.length} file(s) added.`);
  }, []);

  const upload = useCallback(
    async (record) => {
      if (record.status !== 'ready') return;
      const controller = new AbortController();
      controllers.current.set(record.id, controller);
      patch(record.id, { status: 'uploading', percent: 0 });

      try {
        await uploadImpl(record.file, {
          signal: controller.signal,
          // Functional patch: safe to call from a callback that has no idea
          // what the current file list looks like.
          onProgress: (percent) => patch(record.id, { percent }),
        });
        patch(record.id, { status: 'done', percent: 100 });
        setAnnouncement(`${record.name} uploaded.`);
      } catch (err) {
        if (err.name === 'AbortError') return; // cancel() owns that transition
        patch(record.id, { status: 'error', reason: 'Upload failed. Try again.' });
        setAnnouncement(`${record.name} failed to upload.`);
      } finally {
        controllers.current.delete(record.id);
      }
    },
    [patch, uploadImpl],
  );

  const cancel = useCallback(
    (record) => {
      if (record.status !== 'uploading') return;
      patch(record.id, { status: 'cancelled', reason: `Cancelled at ${record.percent}%.` });
      controllers.current.get(record.id)?.abort();
      setAnnouncement(`Upload of ${record.name} cancelled.`);
    },
    [patch],
  );

  // Unmounting with uploads in flight leaks the requests and then warns about
  // setting state on an unmounted component. Abort them all.
  useEffect(() => {
    const map = controllers.current;
    return () => {
      for (const controller of map.values()) controller.abort();
      map.clear();
    };
  }, []);

  return (
    <div>
      <label htmlFor="files">Attachments</label>
      <input
        id="files"
        type="file"
        multiple
        onChange={(e) => {
          addFiles(e.target.files);
          e.target.value = '';
        }}
      />

      {/* Exactly one live region for the whole list. One per row would announce
          six overlapping messages during a six-file upload. */}
      <p role="status">{announcement}</p>

      <ul>
        {files.map((f) => (
          <li key={f.id}>
            <span>{f.name}</span>
            <span>{f.status}</span>
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={f.percent}
              // Named after the file: an anonymous progressbar announces a bare
              // percentage with no indication of what it belongs to.
              aria-label={`Upload progress for ${f.name}`}
            >
              <span style={{ width: `${f.percent}%` }} />
            </div>
            {f.reason && <span>{f.reason}</span>}
            <button
              type="button"
              onClick={() => cancel(f)}
              // Disabled, not unmounted: removing the focused button drops focus
              // onto <body>.
              disabled={TERMINAL.has(f.status)}
              aria-label={`Cancel upload of ${f.name}`}
            >
              Cancel
            </button>
          </li>
        ))}
      </ul>

      <button type="button" onClick={() => files.forEach(upload)}>
        Upload queued
      </button>
    </div>
  );
}
