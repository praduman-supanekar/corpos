// Per-file upload with progress and cancel, in plain DOM + XHR.
//
// The two rules:
//   1. One AbortController per file, stored on that file's record. A single
//      shared controller means cancelling one upload kills all of them.
//   2. One polite live region for the whole list. A live region per row turns
//      six concurrent uploads into six announcement queues fighting each other.
//
// XHR rather than fetch on purpose: fetch still has no upload progress event.

const MAX_SIZE = 2 * 1024 * 1024;
const ACCEPTED = ['image/png', 'image/jpeg', 'application/pdf', 'text/plain'];
const TERMINAL = new Set(['done', 'cancelled', 'rejected', 'error']);

/** Reason the file cannot be uploaded, or '' if it can. Runs before any bytes move. */
function rejectionReason(file) {
  if (file.size > MAX_SIZE) return `Too large: limit is ${MAX_SIZE / 1024 / 1024} MB.`;
  if (file.type && !ACCEPTED.includes(file.type)) return `Type ${file.type} is not accepted.`;
  return '';
}

function uploadWithProgress(file, { signal, onProgress, url }) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100));
    });
    xhr.addEventListener('load', () => (xhr.status < 400 ? resolve() : reject(new Error(`HTTP ${xhr.status}`))));
    xhr.addEventListener('error', () => reject(new Error('Network error')));
    // The signal is what makes this abortable per file.
    signal.addEventListener('abort', () => {
      xhr.abort();
      const err = new Error('Aborted');
      err.name = 'AbortError';
      reject(err);
    }, { once: true });

    const body = new FormData();
    body.append('file', file);
    xhr.open('POST', url);
    xhr.send(body);
  });
}

export function createUploader(form, { url = '/upload' } = {}) {
  const rows = form.querySelector('[data-rows]');
  const announce = form.querySelector('[data-announce]'); // exactly one, for the list
  const records = new Map();

  function buildRow(record) {
    const li = document.createElement('li');
    li.dataset.row = record.id;
    li.innerHTML = `
      <span data-name></span>
      <span data-status></span>
      <div class="bar" data-bar role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <span data-fill></span>
      </div>
      <span data-reason></span>
      <button type="button" data-cancel></button>`;
    li.querySelector('[data-name]').textContent = record.name;
    // The bar needs a name of its own. "60 percent" with no subject is useless
    // when six files are in flight.
    li.querySelector('[data-bar]').setAttribute('aria-label', `Upload progress for ${record.name}`);
    const cancel = li.querySelector('[data-cancel]');
    cancel.textContent = 'Cancel';
    cancel.setAttribute('aria-label', `Cancel upload of ${record.name}`);
    rows.append(li);
  }

  function paint(record) {
    const li = rows.querySelector(`[data-row="${record.id}"]`);
    li.querySelector('[data-status]').textContent = record.status;
    li.querySelector('[data-bar]').setAttribute('aria-valuenow', String(record.percent));
    li.querySelector('[data-fill]').style.width = `${record.percent}%`;
    li.querySelector('[data-reason]').textContent = record.reason;
    // Disabled rather than removed - removing the button the user is focused on
    // drops focus to <body> mid-interaction.
    li.querySelector('[data-cancel]').disabled = TERMINAL.has(record.status);
  }

  function addFiles(fileList) {
    for (const file of fileList) {
      const reason = rejectionReason(file);
      const record = {
        id: crypto.randomUUID(), file, name: file.name, percent: 0,
        status: reason ? 'rejected' : 'ready', reason, controller: null,
      };
      records.set(record.id, record);
      buildRow(record); // rejected files get a row too, with the reason on it
      paint(record);
    }
  }

  async function upload(id) {
    const record = records.get(id);
    if (!record || record.status !== 'ready') return;

    record.controller = new AbortController();
    record.status = 'uploading';
    paint(record);

    try {
      await uploadWithProgress(record.file, {
        url,
        signal: record.controller.signal,
        onProgress(percent) {
          if (record.status !== 'uploading') return; // ignore ticks after cancel
          record.percent = percent;
          paint(record);
        },
      });
      record.status = 'done';
      record.percent = 100;
      announce.textContent = `${record.name} uploaded.`;
    } catch (err) {
      if (err.name === 'AbortError') return; // cancel() already set the state
      record.status = 'error';
      record.reason = 'Upload failed. Try again.';
      announce.textContent = `${record.name} failed to upload.`;
    } finally {
      record.controller = null;
      paint(record);
    }
  }

  function cancel(id) {
    const record = records.get(id);
    if (!record || record.status !== 'uploading') return;
    // State first, then abort, so the catch block cannot race and relabel this
    // as a failure.
    record.status = 'cancelled';
    record.reason = `Cancelled at ${record.percent}%.`;
    paint(record);
    record.controller.abort();
    announce.textContent = `Upload of ${record.name} cancelled.`;
  }

  rows.addEventListener('click', (e) => {
    const li = e.target.closest('[data-row]');
    if (li && e.target.matches('[data-cancel]')) cancel(li.dataset.row);
  });

  form.querySelector('input[type="file"]').addEventListener('change', (e) => {
    addFiles(e.target.files);
    e.target.value = ''; // so re-picking the same file fires change again
  });

  return {
    addFiles,
    upload,
    cancel,
    uploadAll: () => Promise.all([...records.keys()].map(upload)),
    cancelAll: () => [...records.keys()].forEach(cancel),
  };
}
