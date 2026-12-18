// Undo / redo / reset in React, as a reducer over a bounded history stack.
//
// A reducer is the right shape here because every rule is a statement about the
// transition, not about the current values: coalesce this edit into the top
// entry, truncate the branch above the cursor, cap the length. Storing the
// stack in refs and mutating it works too, right up until concurrent rendering
// replays your handler and pushes the entry twice.

import { useCallback, useReducer, useRef } from 'react';

const PRISTINE = { displayName: '', headline: '', bio: '', publicProfile: true };

function init({ pristine, coalesceMs, limit }) {
  return {
    entries: [{ values: pristine, field: null, kind: 'init', at: 0 }],
    cursor: 0,
    baseline: pristine,
    coalesceMs,
    limit,
  };
}

function reducer(state, action) {
  const { entries, cursor, coalesceMs, limit } = state;
  const top = entries[cursor];

  switch (action.type) {
    case 'edit': {
      const values = { ...top.values, [action.field]: action.value };
      if (values[action.field] === top.values[action.field]) return state;

      // Rule (a): merge a burst of typing in one field into one entry. Only the
      // true top of the stack is eligible - if the cursor has been moved by an
      // undo, merging would rewrite history the user can still redo into.
      const coalescable =
        action.kind === 'edit' &&
        top.kind === 'edit' &&
        top.field === action.field &&
        cursor === entries.length - 1 &&
        action.at - top.at < coalesceMs;

      if (coalescable) {
        const merged = entries.slice(0, -1);
        merged.push({ ...top, values, at: action.at });
        return { ...state, entries: merged };
      }

      // Rule (b): a new edit after an undo drops the redo branch.
      const next = entries.slice(0, cursor + 1);
      next.push({ values, field: action.field, kind: action.kind, at: action.at });
      const overflow = Math.max(0, next.length - limit);
      return { ...state, entries: next.slice(overflow), cursor: next.length - 1 - overflow };
    }
    case 'undo':
      return cursor > 0 ? { ...state, cursor: cursor - 1 } : state;
    case 'redo':
      return cursor < entries.length - 1 ? { ...state, cursor: cursor + 1 } : state;
    case 'reset': {
      // Rule (c): reset is a push, not a rewind, so one undo brings the edits
      // back. Rewinding the cursor to 0 would destroy work irrecoverably.
      const clean = Object.keys(state.baseline).every((k) => top.values[k] === state.baseline[k]);
      if (clean) return state;
      const next = entries.slice(0, cursor + 1);
      next.push({ values: state.baseline, field: null, kind: 'reset', at: action.at });
      return { ...state, entries: next, cursor: next.length - 1 };
    }
    case 'commit':
      return { ...state, baseline: top.values };
    default:
      return state;
  }
}

export function useUndoableForm(pristine = PRISTINE, { coalesceMs = 500, limit = 50 } = {}) {
  const [state, dispatch] = useReducer(reducer, { pristine, coalesceMs, limit }, init);
  const clock = useRef(() => Date.now());

  const values = state.entries[state.cursor].values;
  const canUndo = state.cursor > 0;
  const canRedo = state.cursor < state.entries.length - 1;
  // Rule (d): compared with the baseline, never with entries[cursor - 1].
  const isDirty = Object.keys(state.baseline).some((k) => values[k] !== state.baseline[k]);

  const onChange = useCallback((e) => {
    const { name, type, value, checked } = e.target;
    dispatch({
      type: 'edit',
      field: name,
      value: type === 'checkbox' ? checked : value,
      kind: type === 'checkbox' ? 'toggle' : 'edit', // toggles never coalesce
      at: clock.current(),
    });
  }, []);

  const onKeyDown = useCallback((e) => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || e.key.toLowerCase() !== 'z') return;
    // Handled on the form, so no global key trap. preventDefault shadows the
    // native per-input undo; one stack that covers the checkbox too beats two
    // stacks that disagree.
    e.preventDefault();
    dispatch({ type: e.shiftKey ? 'redo' : 'undo' });
  }, []);

  return {
    values, canUndo, canRedo, isDirty, onChange, onKeyDown,
    undo: () => dispatch({ type: 'undo' }),
    redo: () => dispatch({ type: 'redo' }),
    reset: () => dispatch({ type: 'reset', at: clock.current() }),
    commit: () => dispatch({ type: 'commit' }),
    undoDepth: state.cursor,
    redoDepth: state.entries.length - 1 - state.cursor,
  };
}

export function ProfileForm() {
  const f = useUndoableForm();

  // aria-disabled, not `disabled`: React unmounts nothing here, but a disabled
  // button still leaves the tab order, and the last undo would drop focus on
  // <body>. The handler guards instead, since aria-disabled is advisory.
  const guard = (enabled, fn) => (enabled ? fn : () => {});

  return (
    <form noValidate onKeyDown={f.onKeyDown} onSubmit={(e) => { e.preventDefault(); f.commit(); }}>
      <p>
        <label htmlFor="dn">Display name</label>
        <input id="dn" name="displayName" value={f.values.displayName} onChange={f.onChange} />
      </p>
      <p>
        <label htmlFor="hl">Headline</label>
        <input id="hl" name="headline" value={f.values.headline} onChange={f.onChange} />
      </p>
      <p>
        <label htmlFor="bio">Bio</label>
        <textarea id="bio" name="bio" value={f.values.bio} onChange={f.onChange} />
      </p>
      <p>
        <label>
          <input type="checkbox" name="publicProfile" checked={f.values.publicProfile} onChange={f.onChange} />
          Show this profile publicly
        </label>
      </p>

      <button type="button" aria-disabled={!f.canUndo} onClick={guard(f.canUndo, f.undo)}>Undo</button>
      <button type="button" aria-disabled={!f.canRedo} onClick={guard(f.canRedo, f.redo)}>Redo</button>
      <button type="button" aria-disabled={!f.isDirty} onClick={guard(f.isDirty, f.reset)}>Reset</button>
      <button type="submit">Save profile</button>

      <p role="status">{`${f.undoDepth} undo, ${f.redoDepth} redo${f.isDirty ? ', unsaved' : ''}`}</p>
    </form>
  );
}
