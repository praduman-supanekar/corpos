import { createStore, $, $$, paintError, delay, uid } from '../_lib/formstate.js';

/**
 * File upload with per-file progress, client-side validation and cancel.
 *
 * `mount(root, options)` accepts:
 *   chunkMs    - milliseconds per simulated progress tick (default 120).
 *                Tests pass 0 to run the whole queue in a few microtasks.
 *   uploadImpl - `(file, { signal, onProgress }) => Promise<void>`. Swap in an
 *                XHR or fetch implementation in production; the rest of this
 *                file does not know or care how bytes move.
 *   maxSize    - byte ceiling, default 2 MB.
 *   accepted   - allowed MIME types.
 *
 * Files are handled as `{ name, size, type }`. A real `File` already has that
 * shape, and jsdom has no file picker, so the sample-file button injects plain
 * objects and every code path downstream works identically.
 */

const MB = 1024 * 1024;

const DEFAULT_ACCEPTED = ['image/png', 'image/jpeg', 'application/pdf', 'text/plain'];

const SAMPLES = [
  { name: 'quarterly-report.pdf', size: 780 * 1024, type: 'application/pdf' },
  { name: 'diagram.png', size: 240 * 1024, type: 'image/png' },
  { name: 'notes.txt', size: 4 * 1024, type: 'text/plain' },
  { name: 'raw-footage.mov', size: 900 * 1024, type: 'video/quicktime' }, // wrong type
  { name: 'backup.pdf', size: 5 * MB, type: 'application/pdf' }, // too big
];

/** Terminal states: nothing further happens, and cancel is no longer offered. */
const TERMINAL = new Set(['done', 'cancelled', 'rejected', 'error']);

function formatSize(bytes) {
  if (bytes >= MB) return `${(bytes / MB).toFixed(1)} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} bytes`;
}

export function mount(root, options = {}) {
  const {
    chunkMs = 120,
    maxSize = 2 * MB,
    accepted = DEFAULT_ACCEPTED,
    uploadImpl = simulatedUpload,
  } = options;

  const form = $('[data-upload]', root);
  const input = $('#up-input', root);
  const rowsHost = $('[data-rows]', root);
  const announce = $('[data-announce]', root);
  const sampleBtn = $('[data-sample]', root);
  const uploadAllBtn = $('[data-upload-all]', root);
  const cancelAllBtn = $('[data-cancel-all]', root);

  const store = createStore({}, { files: [], activeCount: 0 });

  /** @type {Map<string, {id:string,name:string,size:number,type:string,status:string,percent:number,reason:string,controller:AbortController|null,raw:unknown}>} */
  const records = new Map();

  // --- the injectable transport --------------------------------------------

  /**
   * Stands in for a real upload. Ticks a percentage; `delay` rejects with an
   * AbortError the moment the signal fires, so an abort ends the loop at the
   * next await rather than after the whole file "finishes".
   */
  async function simulatedUpload(file, { signal, onProgress }) {
    for (let percent = 10; percent <= 100; percent += 10) {
      await delay(chunkMs, signal);
      onProgress(percent);
    }
  }

  // --- validation -----------------------------------------------------------

  /** Runs before a byte moves. Returns a reason string, or '' when acceptable. */
  function reject(file) {
    if (typeof file.size === 'number' && file.size > maxSize) {
      return `Too large: ${formatSize(file.size)}, limit is ${formatSize(maxSize)}.`;
    }
    if (file.type && !accepted.includes(file.type)) {
      return `Type ${file.type} is not accepted.`;
    }
    return '';
  }

  // --- rows -----------------------------------------------------------------

  function buildRow(record) {
    const li = document.createElement('li');
    li.className = 'rx-grid';
    li.dataset.row = record.id;

    const name = document.createElement('span');
    name.dataset.name = '';
    name.textContent = record.name;

    const size = document.createElement('span');
    size.textContent = formatSize(record.size);

    const badge = document.createElement('span');
    badge.className = 'rx-badge';
    badge.dataset.status = '';

    // role="progressbar" with a name tied to the file. Without aria-label the
    // announcement is "60 percent" with no clue which of six files that is.
    const bar = document.createElement('div');
    bar.className = 'rx-bar';
    bar.dataset.bar = '';
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-valuemin', '0');
    bar.setAttribute('aria-valuemax', '100');
    bar.setAttribute('aria-valuenow', '0');
    bar.setAttribute('aria-label', `Upload progress for ${record.name}`);

    const fill = document.createElement('span');
    fill.className = 'rx-bar__fill';
    fill.dataset.fill = '';
    bar.append(fill);

    const reason = document.createElement('span');
    reason.dataset.reason = '';

    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.dataset.cancel = record.id;
    cancel.textContent = 'Cancel';
    // The visible text stays short; the accessible name carries the filename.
    cancel.setAttribute('aria-label', `Cancel upload of ${record.name}`);

    li.append(name, size, badge, bar, reason, cancel);
    rowsHost.append(li);
    return li;
  }

  /** Patch one row. Never re-render the list - that would destroy focus on a
      cancel button the user is currently tabbed to. */
  function paintRow(record) {
    const li = $(`[data-row="${record.id}"]`, root);
    if (!li) return;
    $('[data-status]', li).textContent = record.status;
    const bar = $('[data-bar]', li);
    bar.setAttribute('aria-valuenow', String(record.percent));
    $('[data-fill]', li).style.width = `${record.percent}%`;
    $('[data-reason]', li).textContent = record.reason || '';
    const cancel = $(`[data-cancel="${record.id}"]`, li);
    // Disabled, not removed: removing the focused element drops focus on <body>.
    cancel.disabled = TERMINAL.has(record.status);
  }

  function publish() {
    store.setMeta({
      files: [...records.values()].map((r) => ({ name: r.name, status: r.status, percent: r.percent })),
      activeCount: [...records.values()].filter((r) => r.status === 'uploading').length,
    });
  }

  function transition(record, status, extra = {}) {
    Object.assign(record, { status }, extra);
    paintRow(record);
    publish();
  }

  // --- api ------------------------------------------------------------------

  /**
   * Accepts a FileList, an array of `File`, or an array of `{name,size,type}`.
   * A rejected file still gets a row. Dropping it silently is how users end up
   * re-picking the same 40MB video three times.
   */
  function addFiles(list) {
    const incoming = [...(list || [])];
    const added = [];

    for (const file of incoming) {
      const record = {
        id: uid(),
        name: file.name,
        size: typeof file.size === 'number' ? file.size : 0,
        type: file.type || '',
        status: 'ready',
        percent: 0,
        reason: '',
        controller: null,
        raw: file,
      };
      const why = reject(file);
      if (why) {
        record.status = 'rejected';
        record.reason = why;
      }
      records.set(record.id, record);
      buildRow(record);
      paintRow(record);
      added.push(record);
    }

    const rejected = added.filter((r) => r.status === 'rejected');
    paintError(root, 'files', rejected.length ? `${rejected.length} file(s) were not accepted.` : '');
    announce.textContent = rejected.length
      ? `${added.length} file(s) added, ${rejected.length} rejected.`
      : `${added.length} file(s) added.`;
    publish();
    return added.map((r) => r.id);
  }

  /** Upload one record by id, or every `ready` record when called with none. */
  async function upload(id) {
    if (id === undefined) {
      const ready = [...records.values()].filter((r) => r.status === 'ready');
      await Promise.all(ready.map((r) => upload(r.id)));
      return;
    }

    const record = records.get(id);
    if (!record || record.status !== 'ready') return;

    // One controller per file. A shared controller is the bug this recipe
    // exists to prevent: cancelling one file would abort all of them.
    record.controller = new AbortController();
    transition(record, 'uploading', { percent: 0, reason: '' });
    announce.textContent = `Uploading ${record.name}.`;

    try {
      await uploadImpl(record.raw, {
        signal: record.controller.signal,
        onProgress(percent) {
          // A late tick from an aborted upload must not move the bar backwards
          // out of its terminal state.
          if (record.status !== 'uploading') return;
          record.percent = Math.max(0, Math.min(100, Math.round(percent)));
          paintRow(record);
          publish();
        },
      });
      if (record.status !== 'uploading') return; // cancelled during the last tick
      transition(record, 'done', { percent: 100 });
      announce.textContent = `${record.name} uploaded.`;
    } catch (err) {
      if (err && err.name === 'AbortError') {
        // `cancel()` has already set the state and the message; do not overwrite
        // it here, or a cancel reads as a failure.
        return;
      }
      transition(record, 'error', { reason: 'Upload failed. Try again.' });
      announce.textContent = `${record.name} failed to upload.`;
    } finally {
      record.controller = null;
    }
  }

  /** Abort exactly one file. The row stays, in a visible `cancelled` state. */
  function cancel(id) {
    const record = records.get(id);
    if (!record || record.status !== 'uploading') return false;
    // Set the terminal state first: the abort rejects `uploadImpl` synchronously
    // enough that the catch block would otherwise race this.
    transition(record, 'cancelled', { reason: `Cancelled at ${record.percent}%.` });
    record.controller?.abort();
    announce.textContent = `Upload of ${record.name} cancelled.`;
    return true;
  }

  function cancelAll() {
    const ids = [...records.values()].filter((r) => r.status === 'uploading').map((r) => r.id);
    for (const id of ids) cancel(id);
    if (ids.length) announce.textContent = `${ids.length} upload(s) cancelled.`;
    return ids.length;
  }

  // --- wiring ---------------------------------------------------------------

  function onPick() {
    if (input.files && input.files.length) addFiles(input.files);
    // Clear the input so picking the same file twice fires `change` again.
    input.value = '';
  }

  function onSample() {
    addFiles(SAMPLES.map((s) => ({ ...s })));
  }

  function onUploadAll() {
    upload();
  }

  function onRowClick(e) {
    const button = e.target.closest?.('[data-cancel]');
    if (button) cancel(button.dataset.cancel);
  }

  function onSubmit(e) {
    e.preventDefault();
    upload();
  }

  input.addEventListener('change', onPick);
  sampleBtn.addEventListener('click', onSample);
  uploadAllBtn.addEventListener('click', onUploadAll);
  cancelAllBtn.addEventListener('click', cancelAll);
  rowsHost.addEventListener('click', onRowClick);
  form.addEventListener('submit', onSubmit);

  publish();

  return {
    store,
    api: { addFiles, upload, cancel, cancelAll },
    destroy() {
      // Abort every in-flight upload before tearing the DOM down, or the
      // progress callbacks keep writing into detached nodes.
      for (const record of records.values()) record.controller?.abort();
      records.clear();
      input.removeEventListener('change', onPick);
      sampleBtn.removeEventListener('click', onSample);
      uploadAllBtn.removeEventListener('click', onUploadAll);
      cancelAllBtn.removeEventListener('click', cancelAll);
      rowsHost.removeEventListener('click', onRowClick);
      form.removeEventListener('submit', onSubmit);
      for (const li of $$('[data-row]', root)) li.remove();
      store.destroy();
    },
  };
}
