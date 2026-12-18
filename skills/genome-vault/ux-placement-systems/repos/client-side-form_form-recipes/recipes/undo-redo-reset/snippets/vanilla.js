// Undo / redo / reset for a form, with a bounded history stack.
//
// The two rules that make the difference between a usable undo and a toy:
//   1. Coalesce consecutive keystrokes in the same field. One entry per
//      character means undo walks backwards through a word, which nobody wants.
//   2. Pushing after an undo truncates the redo branch. Keeping it lets a later
//      redo reapply a state the user deliberately abandoned.

export function createHistory(form, pristine, { coalesceMs = 500, limit = 50 } = {}) {
  let baseline = { ...pristine };
  let entries = [{ values: { ...pristine }, field: null, kind: 'init', at: Date.now() }];
  let cursor = 0;
  let applying = false;

  const readForm = () =>
    Object.fromEntries(
      [...form.elements]
        .filter((el) => el.name)
        .map((el) => [el.name, el.type === 'checkbox' ? el.checked : el.value]),
    );

  const eq = (a, b) => Object.keys({ ...a, ...b }).every((k) => a[k] === b[k]);

  function push(field, kind) {
    const values = readForm();
    const top = entries[cursor];
    if (eq(values, top.values)) return; // `input` and `change` both fire for checkboxes

    const coalescable =
      kind === 'edit' &&
      top.kind === 'edit' &&
      top.field === field &&
      cursor === entries.length - 1 && // never merge into an entry we undid to
      Date.now() - top.at < coalesceMs;

    if (coalescable) {
      top.values = values;
      top.at = Date.now();
      render();
      return;
    }

    entries = entries.slice(0, cursor + 1); // drop the abandoned redo branch
    entries.push({ values, field, kind, at: Date.now() });
    cursor = entries.length - 1;
    while (entries.length > limit) {
      entries.shift();
      cursor -= 1;
    }
    render();
  }

  function apply(values) {
    applying = true; // the writes below fire `input`; don't record them
    for (const el of form.elements) {
      if (!el.name) continue;
      if (el.type === 'checkbox') el.checked = Boolean(values[el.name]);
      else el.value = values[el.name] ?? '';
    }
    applying = false;
    render();
  }

  // Dirty is measured against the baseline, not against entries[cursor - 1].
  // Undoing all the way back therefore reports clean, and so does A -> B -> A.
  const isDirty = () => !eq(readForm(), baseline);
  const canUndo = () => cursor > 0;
  const canRedo = () => cursor < entries.length - 1;

  function undo() {
    if (!canUndo()) return false;
    apply(entries[--cursor].values);
    return true;
  }
  function redo() {
    if (!canRedo()) return false;
    apply(entries[++cursor].values);
    return true;
  }
  // Reset pushes the baseline as a new entry rather than rewinding the cursor,
  // which is what makes it undoable like any other edit.
  function reset() {
    if (!isDirty()) return false;
    apply(baseline);
    push(null, 'reset');
    return true;
  }
  /** Call after a successful save: the saved values become the new baseline. */
  function commit() {
    baseline = readForm();
    render();
  }

  function render() {
    // aria-disabled rather than `disabled`: a disabled button drops out of the
    // tab order, so the final undo would throw focus to <body>. The handlers
    // below no-op instead.
    form.querySelector('[data-undo]').setAttribute('aria-disabled', String(!canUndo()));
    form.querySelector('[data-redo]').setAttribute('aria-disabled', String(!canRedo()));
    form.querySelector('[data-reset]').setAttribute('aria-disabled', String(!isDirty()));
    form.querySelector('[data-announce]').textContent = `${cursor} undo, ${entries.length - 1 - cursor} redo`;
  }

  const onClick = (fn) => (e) => {
    if (e.currentTarget.getAttribute('aria-disabled') === 'true') return;
    fn();
  };
  form.querySelector('[data-undo]').addEventListener('click', onClick(undo));
  form.querySelector('[data-redo]').addEventListener('click', onClick(redo));
  form.querySelector('[data-reset]').addEventListener('click', onClick(reset));

  form.addEventListener('input', (e) => {
    if (applying || !e.target.name) return;
    push(e.target.name, e.target.type === 'checkbox' ? 'toggle' : 'edit');
  });

  // Bound to the form, not to document: a document listener is a global key
  // trap. preventDefault shadows the browser's native per-input undo - a real
  // cost, accepted because two competing undo stacks are worse than one.
  form.addEventListener('keydown', (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || e.key.toLowerCase() !== 'z') return;
    e.preventDefault();
    if (e.shiftKey) redo();
    else undo();
  });

  render();
  return { undo, redo, reset, commit, canUndo, canRedo, isDirty };
}
