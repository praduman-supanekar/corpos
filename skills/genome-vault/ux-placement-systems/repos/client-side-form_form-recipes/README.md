# form-recipes

An interactive gallery of the form patterns that are genuinely annoying to get right — focus
after validation, stale async results, cross-field rules, undo, optimistic submits, 200 fields
without input jank — each one a working demo you can poke at, alongside the same pattern
written out for vanilla JS, React and Vue.

It builds to a folder of static files. No framework runtime is shipped, nothing is bundled,
and the demo module you read in `recipes/<slug>/demo.js` is byte-for-byte the module that runs
on the page. There is a test asserting exactly that, because a gallery of patterns whose code
does not match its demo is worse than no gallery at all.

## Why it exists

Most form advice is a snippet with the hard parts elided. The `AbortController` example that
never shows the stale-response case. The wizard that swaps steps and says nothing about where
focus went. The optimistic update that rolls back the list but silently eats the text the user
typed. Those elisions are the entire difficulty, so every recipe here is built around the
failure mode rather than the happy path: each one names the bug it exists to prevent, and the
demo lets you reproduce it.

The patterns themselves are explained in more depth on
[client-side-form.com](https://www.client-side-form.com/form-state-fundamentals-architecture/);
every recipe links to its companion page.

## Run it

Node 20 or newer. The project is not published to npm — clone it and work in place.

```
git clone <your-fork-or-clone-url> form-recipes
cd form-recipes
npm install

npm run build     # -> dist/
npm start         # builds if needed, serves dist/ on http://127.0.0.1:4173
npm test          # 145 tests: metadata, build output, and jsdom behaviour
```

`npm start -- --port 8080` picks a different port. The server does not watch; re-run
`npm run build` and refresh.

Real output from a clean build:

```
$ npm run build
Loaded 9 recipes.
Highlighted 27 snippets across 3 languages (js, jsx, vue).
Wrote dist/ - 9 recipe pages, 9 partials, 1 gallery, in 1416ms.
```

## The recipes

| # | Recipe | Difficulty | What it is about | Full pattern |
|---|--------|-----------|------------------|--------------|
| 1 | [Multi-step wizard with per-step validation](recipes/multi-step-wizard/) | Intermediate | Next validates only the current step; every step change moves focus deliberately | [Focus management in multi-step wizards](https://www.client-side-form.com/accessibility-and-error-ux/focus-management-after-validation/focus-management-in-multi-step-wizards/) |
| 2 | [Debounced availability check with stale-response cancellation](recipes/async-availability-check/) | Advanced | `AbortController` per request, so a slow early answer can never overwrite a fast later one | [Cancelling stale async validation with AbortController](https://www.client-side-form.com/validation-logic-schema-integration/asynchronous-validation-strategies/cancelling-stale-async-validation-with-abortcontroller/) |
| 3 | [Password confirmation that revalidates on both fields](recipes/password-confirmation/) | Beginner | The pair check is keyed to the pair, not to whichever input fired | [Password confirmation validation pattern](https://www.client-side-form.com/validation-logic-schema-integration/cross-field-dependency-logic/password-confirmation-validation-pattern/) |
| 4 | [Undo, redo and reset to pristine](recipes/undo-redo-reset/) | Intermediate | Bounded history, keystroke coalescing, redo-branch truncation, reset that is itself undoable | [Dirty and pristine state tracking](https://www.client-side-form.com/form-state-fundamentals-architecture/dirty-and-pristine-state-tracking/) |
| 5 | [Optimistic submit with rollback and an idempotency key](recipes/optimistic-submit/) | Advanced | One key per logical submit, reused across retries; rollback restores the field values too | [Handling double submit and idempotency](https://www.client-side-form.com/form-state-fundamentals-architecture/submission-state-and-optimistic-updates/handling-double-submit-and-idempotency/) |
| 6 | [Accessible error summary at the top of the form](recipes/accessible-error-summary/) | Intermediate | Focused summary, links that focus the real control, correct radio-group handling | [Moving focus to the first invalid field](https://www.client-side-form.com/accessibility-and-error-ux/focus-management-after-validation/moving-focus-to-first-invalid-field/) |
| 7 | [Conditional fields that clean up after themselves](recipes/conditional-fields/) | Intermediate | Hiding a branch drops its values *and* its errors, so submit never fails invisibly | [Cross-field dependency logic](https://www.client-side-form.com/validation-logic-schema-integration/cross-field-dependency-logic/) |
| 8 | [200 fields without input jank](recipes/large-form-performance/) | Advanced | Uncontrolled fields, one delegated listener, subscription-based summary — with a naive mode to compare against | [Rendering 100+ field forms without jank](https://www.client-side-form.com/form-state-fundamentals-architecture/performance-and-scale-for-large-forms/rendering-100-plus-field-forms-without-jank/) |
| 9 | [File upload with progress, validation and per-file cancel](recipes/file-upload-progress/) | Advanced | One `AbortController` per file, one live region for the whole list | [Submission state and optimistic updates](https://www.client-side-form.com/form-state-fundamentals-architecture/submission-state-and-optimistic-updates/) |

## The gallery

- Card grid with text search, difficulty select and tag checkboxes. Tags combine with AND, so
  narrowing narrows. Filter state and the open recipe both live in the hash, so any view is a
  shareable link (`#/?tags=focus,aria`, `#/recipe/multi-step-wizard`).
- Each recipe view is a live playground: the real form, a state inspector showing
  `values`/`dirty`/`touched`/`errors`/`meta` updating as you interact, a tabbed source viewer
  with a copy button, and the accessibility notes.
- Cards link to real per-recipe pages (`/r/<slug>/`), so the gallery degrades to plain
  navigation with JavaScript disabled. With JS on, those links are intercepted and routed in
  place.
- Dark and light themes follow `prefers-color-scheme` with a manual override that persists.
  Syntax highlighting is done at build time and emits both palettes into one payload, so
  switching theme is a CSS variable swap with no re-highlighting.

Accessibility of the gallery itself: skip link, one `h1` per page, focusable `main`, a
standards-compliant tablist (roving tabindex, arrow/Home/End keys, manual activation), focus
moved to the recipe heading on navigation and back to the originating card on close, visible
focus rings everywhere, and no keyboard traps. The build asserts the structural half of that;
the rest was checked by hand.

## Authoring a recipe

A recipe is a directory. Adding one requires no changes to the build.

```
recipes/<slug>/
  recipe.json          metadata (validated; a bad file fails the build)
  demo.html            HTML fragment for the live demo
  demo.js              ES module exporting mount(root, options)
  snippets/
    vanilla.js
    react.jsx
    vue.vue
```

### `recipe.json`

```json
{
  "slug": "multi-step-wizard",
  "title": "Multi-step wizard with per-step validation",
  "order": 1,
  "difficulty": "intermediate",
  "tags": ["focus", "validation", "navigation", "aria"],
  "summary": "One to three sentences describing what the demo does.",
  "problem": "What goes wrong without this pattern. Concrete, not vague.",
  "approach": ["How it is solved, step by step.", "Two to eight entries."],
  "a11y": ["Specific ARIA and focus facts. Three to eight entries.", "`backticks` become <code>."],
  "relatedPage": {
    "title": "Focus management in multi-step wizards",
    "url": "/accessibility-and-error-ux/focus-management-after-validation/focus-management-in-multi-step-wizards/"
  },
  "snippets": [
    { "file": "vanilla.js", "label": "Vanilla", "lang": "js" },
    { "file": "react.jsx", "label": "React", "lang": "jsx" },
    { "file": "vue.vue", "label": "Vue", "lang": "vue" }
  ]
}
```

Field reference:

| Field | Rule |
|-------|------|
| `slug` | lowercase and hyphenated; must equal the directory name |
| `title` | 8–90 characters |
| `order` | non-negative integer, unique across all recipes; sets gallery position |
| `difficulty` | `beginner`, `intermediate` or `advanced` |
| `tags` | 2–6 lowercase hyphenated strings, no duplicates |
| `summary` | 30–600 characters |
| `problem` | 30–800 characters |
| `approach` | 2–8 strings, each 20+ characters |
| `a11y` | 3–8 strings, each 20+ characters; backticks render as `<code>` |
| `relatedPage.url` | a site-root-relative path that appears in `build/site-urls.js` |
| `snippets[].file` | a bare filename that exists under `snippets/` |
| `snippets[].lang` | one of `js`, `jsx`, `ts`, `tsx`, `vue`, `html`, `css`, `svelte` |

Unknown keys are rejected rather than ignored, so a typo is an error rather than a silently
missing field. Validation collects every problem and reports them together:

```
Build failed.

Invalid recipe "example" (3 problems):
  - `difficulty` must be one of beginner, intermediate, advanced (got "expert")
  - `tags` must be an array of 2-6 strings
  - `relatedPage.url` "/made-up-page/" is not in the known-URL allowlist (build/site-urls.js)
```

### `demo.js`

```js
import { createStore, $, paintError } from '../_lib/formstate.js';

export function mount(root, options = {}) {
  const store = createStore({ email: '' }, { status: 'idle' });
  // ... wire up listeners against `root` ...
  return {
    store,                        // the inspector subscribes to this
    api: { validate, submit },    // named functions the tests drive directly
    destroy() { /* remove listeners, abort in-flight work, cancel timers */ },
  };
}
```

Rules that the tests enforce:

- `mount()` returns `{ store, api, destroy }`. `store` must be subscribable; `destroy()` must
  genuinely detach everything, because the gallery mounts and unmounts demos as you navigate.
- Demos must run under jsdom as well as in a browser, so no network calls and no browser-only
  APIs. Simulate latency with `delay(ms, signal)` from `_lib/formstate.js`.
- Any simulated timing must be overridable through `options`, so tests are deterministic
  rather than racing a real clock.
- Every control needs a real label; every error slot is `data-error-for="<name>"` with an `id`
  the control references via `aria-describedby`, and it exists at all times so the reference
  is never dangling.

`recipes/_lib/formstate.js` is a ~200-line store shared by the demos so the inspector has one
shape to render. It is a convenience for the gallery, not part of the patterns — the snippets
in `snippets/` express each pattern in plain framework code with no dependency on it.

### `demo.html`

An HTML fragment, not a document. Use the existing `rx-*` classes (`rx-form`, `rx-field`,
`rx-error`, `rx-status`, `rx-actions`, `rx-panel`, `rx-bar`, `rx-badge`, …) rather than
inventing new ones. Prefix every `id`, since several demos can share a page.

## How it works

```
recipes/<slug>/            build/                        dist/
  recipe.json    ──────▶   load.js    (discover, read)     index.html
  demo.html      ──────▶   schema.js  (validate)           r/<slug>/index.html
  demo.js        ──────▶   render.js  (HTML)               partials/<slug>.html
  snippets/*     ──────▶   build.js   (shiki, emit)        demos/<slug>/demo.js
                                                           assets/{app.js,styles.css}
                                                           data/index.json
```

- **`build/schema.js`** validates metadata, including filesystem checks (does the declared
  snippet exist?) and a cross-reference against the URL allowlist. Hand-written rather than
  pulled from a schema library, because those two checks are the ones that matter and no JSON
  Schema validator does either.
- **`build/site-urls.js`** is the allowlist of companion pages. A `relatedPage.url` outside it
  fails the build, so a dead link cannot ship.
- **`build/render.js`** produces both the fetched partial and the standalone page from one
  function, so the two cannot drift.
- **`build/build.js`** highlights every snippet with [shiki](https://shiki.style/) at build
  time using a dual light/dark theme, then writes `dist/`. No highlighter reaches the client;
  a test asserts it.
- **`src/app.js`** is the only client-side JavaScript: theme, filters, hash routing, tabs,
  copy, and mounting demos. Roughly 350 lines, no dependencies.

Demo modules are copied with their directory shape intact, so the relative
`../_lib/formstate.js` import resolves identically in `dist/` and in the tests that import
straight from `recipes/`.

### Tests

`npm test` runs 145 tests in four groups:

| File | Covers |
|------|--------|
| `test/schema.test.js` | every recipe validates; the validator actually rejects 16 kinds of malformed metadata |
| `test/build.test.js` | builds into a temp dir and asserts every recipe produces a page, partial and demo; every outbound link is in the allowlist; ARIA wiring; determinism |
| `test/smoke.demos.test.js` | all 9 demos mount, start pristine, name every control, wire every error slot, and tear down cleanly |
| `test/behaviour.*.test.js` | in-depth jsdom behaviour for the wizard, password confirmation and async cancellation |

The behavioural tests drive the real `demo.html` + `demo.js` through real DOM events. The
async suite injects a controllable backend and resolves promises by hand, so the
stale-response case is asserted directly rather than inferred from a sleep.

## Limitations

- The preview server does not watch or live-reload. Re-run `npm run build`.
- The gallery's in-place routing needs `fetch`, so it wants a server — opening `dist/index.html`
  over `file://` falls back to the per-recipe pages, which work fine.
- Demos simulate their backends. There is no network layer to swap in; `mount()` takes an
  injectable implementation instead, which is what the tests use.
- jsdom is not a browser. The behavioural tests cover logic, focus targets and ARIA state, not
  layout, real paint timing or actual screen-reader output. The keystroke-to-paint number in
  recipe 8 is only meaningful in a real browser.
- Snippets for React and Vue are written to idiom and reviewed, but they are illustrative
  source rather than executed code — only the vanilla demos run in CI.
- No IE-era fallbacks. `AbortController`, `queueMicrotask`, `:has()` and ES modules are assumed.
- Dual-theme highlighting inlines two colours per token, so a recipe page is ~170 KB raw. It
  gzips to ~17 KB, which is the tradeoff for switching theme without shipping a highlighter;
  if you would rather have smaller HTML, drop to a single theme in `build/build.js`.

## Further reading

The patterns here are condensed. These pages work through the same ground in more detail:

- [Form validation lifecycle](https://www.client-side-form.com/form-state-fundamentals-architecture/form-validation-lifecycle/) — when to validate, and why validating on every keystroke is the wrong default.
- [Focus management after validation](https://www.client-side-form.com/accessibility-and-error-ux/focus-management-after-validation/) — the general problem behind recipes 1 and 6.
- [Asynchronous validation strategies](https://www.client-side-form.com/validation-logic-schema-integration/asynchronous-validation-strategies/) — debouncing, cancellation and the race conditions recipe 2 exists to prevent.
- [Dirty and pristine state tracking](https://www.client-side-form.com/form-state-fundamentals-architecture/dirty-and-pristine-state-tracking/) — the baseline model that recipe 4 builds on.
- [Performance and scale for large forms](https://www.client-side-form.com/form-state-fundamentals-architecture/performance-and-scale-for-large-forms/) — the measurement approach behind recipe 8.
- [ARIA live regions for form errors](https://www.client-side-form.com/accessibility-and-error-ux/aria-live-regions-for-form-errors/) — when an announcement helps and when it double-speaks.

## License

MIT. See [LICENSE](LICENSE).
