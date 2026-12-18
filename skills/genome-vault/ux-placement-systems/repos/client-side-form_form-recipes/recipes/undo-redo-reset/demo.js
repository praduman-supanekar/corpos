import { createStore, $, $$, same, paintError } from '../_lib/formstate.js';

/** The pristine baseline. Entry 0 of the history is always exactly this. */
const PRISTINE = {
  displayName: 'Ada Lovelace',
  headline: 'Analytical engine enthusiast',
  bio: '',
  publicProfile: true,
};

const RULES = {
  displayName: (v) => (v && String(v).trim() ? '' : 'A display name is required.'),
  headline: (v) => (String(v || '').length > 60 ? 'Headlines are 60 characters or fewer.' : ''),
  bio: (v) => (String(v || '').length > 280 ? 'Bios are 280 characters or fewer.' : ''),
};

/**
 * @param {HTMLElement} root
 * @param {{ coalesceMs?: number, historyLimit?: number, now?: () => number }} [options]
 *   coalesceMs   - keystrokes in the same field closer together than this merge
 *                  into one history entry. Pass 0 in tests to get one entry per
 *                  edit and make assertions exact.
 *   historyLimit - hard cap on stack length; the oldest entries are dropped.
 *   now          - injectable clock, so coalescing can be tested without waiting.
 */
export function mount(root, options = {}) {
  const { coalesceMs = 500, historyLimit = 50, now = () => Date.now() } = options;

  const form = $('[data-undo-form]', root);
  const announce = $('[data-announce]', root);
  const depthBadge = $('[data-depth]', root);
  const undoBtn = $('[data-undo]', root);
  const redoBtn = $('[data-redo]', root);
  const resetBtn = $('[data-reset]', root);

  const store = createStore({ ...PRISTINE }, { undoDepth: 0, redoDepth: 0, isDirty: false });

  // The baseline "dirty" and "reset" are measured against. It moves only on a
  // successful save, never on an ordinary edit.
  let pristine = { ...PRISTINE };

  /**
   * The stack. `entries[0]` is the pristine baseline and is never popped from
   * the bottom until the cap forces it, so "undo all the way" lands on a clean
   * form. `cursor` points at the entry the form currently shows.
   * @type {{ values: Record<string, unknown>, field: string|null, kind: string, at: number }[]}
   */
  let entries = [{ values: { ...PRISTINE }, field: null, kind: 'init', at: now() }];
  let cursor = 0;
  // Set while undo/redo/reset is writing values back into the DOM, so the
  // resulting `input` events do not push history entries of their own.
  let applying = false;

  // --- history --------------------------------------------------------------

  /**
   * Record a new state.
   * @param {string|null} field - which field changed, used for coalescing
   * @param {string} kind - 'edit' | 'reset'
   */
  function push(field, kind) {
    const values = store.getValues();
    const top = entries[cursor];

    // A no-op is not a history step. `input` and `change` both fire for a
    // checkbox, and without this the toggle would cost two undo presses.
    if (Object.keys(values).every((k) => same(values[k], top.values[k]))) return;

    // (a) Coalesce a burst of typing in one field into a single entry.
    //     Without this, undo is per-character: fifty presses to get out of one
    //     word, which is not an undo anybody uses. Only the top of the stack is
    //     eligible - if the cursor has been moved by an undo, we must push.
    const coalescable =
      kind === 'edit' &&
      top.kind === 'edit' &&
      top.field === field &&
      cursor === entries.length - 1 &&
      now() - top.at < coalesceMs;

    if (coalescable) {
      top.values = values;
      top.at = now();
      syncMeta();
      return;
    }

    // (b) A new edit after an undo truncates the redo branch. The states above
    //     the cursor describe a future the user has explicitly walked away from.
    entries = entries.slice(0, cursor + 1);
    entries.push({ values, field, kind, at: now() });
    cursor = entries.length - 1;

    // Bounded stack. Dropping from the front costs the oldest undo steps -
    // including, eventually, the pristine entry; `reset` still works because it
    // reads the baseline directly, not entries[0].
    while (entries.length > historyLimit) {
      entries.shift();
      cursor -= 1;
    }
    syncMeta();
  }

  /** Write a stored snapshot back into the store and the DOM. */
  function apply(values) {
    applying = true;
    store.replaceValues({ ...values });
    for (const el of $$('[name]', form)) {
      const next = values[el.name];
      if (el.type === 'checkbox') el.checked = Boolean(next);
      else el.value = next == null ? '' : String(next);
    }
    revalidateAll();
    applying = false;
    syncMeta();
  }

  // --- dirty ----------------------------------------------------------------

  /**
   * (d) Dirty is computed against the pristine baseline, not against the
   *     previous history entry. Comparing with the previous entry would call
   *     the form dirty even after undoing back to the start, and would call an
   *     A -> B -> A round trip dirty when it is not.
   */
  function computeDirty() {
    const values = store.getValues();
    return Object.keys(pristine).some((k) => !same(values[k], pristine[k]));
  }

  function syncMeta() {
    const undoDepth = cursor;
    const redoDepth = entries.length - 1 - cursor;
    const isDirty = computeDirty();
    store.setMeta({ undoDepth, redoDepth, isDirty });
    render();
  }

  // --- rendering ------------------------------------------------------------

  function render() {
    const { undoDepth, redoDepth, isDirty } = store.getMeta();
    // aria-disabled, not `disabled`. A real `disabled` attribute on the button
    // you just clicked removes it from the tab order and focus falls back to
    // <body>, so the last undo silently strands a keyboard user. aria-disabled
    // announces the state and leaves focus alone; the handlers guard instead.
    undoBtn.setAttribute('aria-disabled', String(undoDepth === 0));
    redoBtn.setAttribute('aria-disabled', String(redoDepth === 0));
    resetBtn.setAttribute('aria-disabled', String(!isDirty));
    depthBadge.textContent = `${undoDepth} undo / ${redoDepth} redo${isDirty ? ' / unsaved' : ''}`;
  }

  function revalidateAll() {
    /** @type {Record<string,string>} */
    const found = {};
    for (const [name, rule] of Object.entries(RULES)) {
      const message = rule(store.getValue(name));
      if (message) found[name] = message;
      paintError(root, name, message);
    }
    store.setErrors(found);
  }

  // --- commands -------------------------------------------------------------

  function canUndo() {
    return cursor > 0;
  }
  function canRedo() {
    return cursor < entries.length - 1;
  }

  function undo() {
    if (!canUndo()) return false;
    cursor -= 1;
    apply(entries[cursor].values);
    announce.textContent = `Undo. ${cursor} step${cursor === 1 ? '' : 's'} left.`;
    return true;
  }

  function redo() {
    if (!canRedo()) return false;
    cursor += 1;
    apply(entries[cursor].values);
    const left = entries.length - 1 - cursor;
    announce.textContent = `Redo. ${left} step${left === 1 ? '' : 's'} left.`;
    return true;
  }

  /**
   * (c) Reset goes back to the pristine baseline *by pushing a new entry*, so
   *     it appears in the history like anything else and one undo takes it
   *     back. Rewinding the cursor to 0 instead would silently destroy the
   *     user's work with no way to recover it.
   */
  function reset() {
    if (!computeDirty()) return false;
    apply(pristine);
    push(null, 'reset');
    announce.textContent = 'Reset to the saved profile. Undo to restore your edits.';
    return true;
  }

  // --- wiring ---------------------------------------------------------------

  function onInput(e) {
    if (applying) return;
    const el = e.target;
    if (!el.name) return;
    const value = el.type === 'checkbox' ? el.checked : el.value;
    store.setValue(el.name, value);

    if (RULES[el.name]) {
      const message = RULES[el.name](value);
      store.setError(el.name, message);
      paintError(root, el.name, message);
    }
    // Checkbox toggles are discrete: never coalesce them with anything.
    push(el.name, el.type === 'checkbox' ? 'toggle' : 'edit');
  }

  /**
   * Bound to the form, not to `document`: a document-level handler is a global
   * key trap that breaks undo everywhere else on the page.
   *
   * We call preventDefault even when focus is in a text input, which shadows
   * the browser's own per-input undo stack. That is a real cost. The
   * alternative - letting the native stack win inside inputs - gives you two
   * undo histories that disagree about the form's state, and no way for the
   * user to tell which one a keypress will hit. One consistent stack that
   * covers every field, including the checkbox the native stack ignores, is the
   * lesser evil, but it is a choice, not a free win.
   */
  function onKeyDown(e) {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    if (e.key.toLowerCase() !== 'z') return;
    e.preventDefault();
    if (e.shiftKey) redo();
    else undo();
  }

  function guarded(fn) {
    return (e) => {
      // aria-disabled does not block activation the way `disabled` does, so the
      // no-op has to be written out here.
      if (e.currentTarget.getAttribute('aria-disabled') === 'true') return;
      fn();
    };
  }

  const onUndoClick = guarded(undo);
  const onRedoClick = guarded(redo);
  const onResetClick = guarded(reset);

  function onSubmit(e) {
    e.preventDefault();
    revalidateAll();
    if (Object.keys(store.getErrors()).length) return;
    // A save makes the current values the new pristine baseline. The history is
    // left alone: undoing past a save is normal, it just marks the form dirty
    // again.
    pristine = store.getValues();
    store.commit();
    syncMeta();
    announce.textContent = 'Profile saved.';
  }

  form.addEventListener('input', onInput);
  form.addEventListener('change', onInput);
  form.addEventListener('keydown', onKeyDown);
  form.addEventListener('submit', onSubmit);
  undoBtn.addEventListener('click', onUndoClick);
  redoBtn.addEventListener('click', onRedoClick);
  resetBtn.addEventListener('click', onResetClick);

  apply(pristine);

  return {
    store,
    // exposed for tests and for the gallery's inspector
    api: { undo, redo, reset, canUndo, canRedo },
    destroy() {
      form.removeEventListener('input', onInput);
      form.removeEventListener('change', onInput);
      form.removeEventListener('keydown', onKeyDown);
      form.removeEventListener('submit', onSubmit);
      undoBtn.removeEventListener('click', onUndoClick);
      redoBtn.removeEventListener('click', onRedoClick);
      resetBtn.removeEventListener('click', onResetClick);
      entries = [];
      store.destroy();
    },
  };
}
