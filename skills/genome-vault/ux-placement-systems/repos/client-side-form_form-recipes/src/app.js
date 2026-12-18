/**
 * Gallery runtime. ~350 lines of vanilla ES module, no framework, no highlighter.
 *
 * Two entry conditions, one code path:
 *   - Gallery page: filters + hash routing. Opening a recipe fetches its
 *     pre-rendered partial and activates it in place.
 *   - Standalone recipe page (`/r/<slug>/`): the detail markup is already in the
 *     document, so we skip straight to `activateDetail`.
 *
 * The detail markup is identical either way, so all the interactive wiring
 * (tabs, copy, demo mount, inspector) is written once and applied to a container.
 */

const THEME_KEY = 'form-recipes:theme';

// ---------------------------------------------------------------------------
// Theme
// ---------------------------------------------------------------------------

function initTheme() {
  const button = document.querySelector('[data-theme-toggle]');
  if (!button) return;
  const label = button.querySelector('[data-theme-label]');
  const root = document.documentElement;

  const read = () => {
    try {
      return localStorage.getItem(THEME_KEY);
    } catch {
      return null;
    }
  };

  function apply(theme) {
    // 'auto' removes the override and lets prefers-color-scheme win.
    root.dataset.theme = theme || 'auto';
    const dark =
      theme === 'dark' ||
      (!theme && window.matchMedia?.('(prefers-color-scheme: dark)').matches);
    button.setAttribute('aria-pressed', String(theme === 'dark'));
    label.textContent = !theme
      ? 'Match system theme'
      : theme === 'dark'
        ? 'Dark theme'
        : 'Light theme';
    button.title = `Theme: ${theme || 'system'}${dark ? ' (dark)' : ' (light)'}`;
  }

  apply(read());

  button.addEventListener('click', () => {
    // system -> light -> dark -> system
    const order = [null, 'light', 'dark'];
    const next = order[(order.indexOf(read()) + 1) % order.length];
    try {
      if (next) localStorage.setItem(THEME_KEY, next);
      else localStorage.removeItem(THEME_KEY);
    } catch {
      /* private mode: the choice just won't persist */
    }
    apply(next);
  });
}

// ---------------------------------------------------------------------------
// Filtering
// ---------------------------------------------------------------------------

function initFilters() {
  const cards = [...document.querySelectorAll('[data-card]')];
  if (!cards.length) return null;

  const search = document.querySelector('[data-filter-search]');
  const difficulty = document.querySelector('[data-filter-difficulty]');
  const tagBoxes = [...document.querySelectorAll('[data-filter-tag]')];
  const clear = document.querySelector('[data-filter-clear]');
  const count = document.querySelector('[data-result-count]');
  const empty = document.querySelector('[data-empty]');

  function currentFilters() {
    return {
      q: search.value.trim().toLowerCase(),
      difficulty: difficulty.value,
      tags: tagBoxes.filter((b) => b.checked).map((b) => b.value),
    };
  }

  function apply({ pushHash = true } = {}) {
    const { q, difficulty: diff, tags } = currentFilters();
    let visible = 0;

    for (const card of cards) {
      const cardTags = card.dataset.tags.split(' ');
      const match =
        (!q || card.dataset.search.includes(q)) &&
        (!diff || card.dataset.difficulty === diff) &&
        // AND across selected tags: narrowing should narrow.
        tags.every((t) => cardTags.includes(t));
      card.hidden = !match;
      if (match) visible += 1;
    }

    count.textContent =
      visible === cards.length
        ? `Showing all ${cards.length} recipes.`
        : `Showing ${visible} of ${cards.length} recipes.`;
    empty.hidden = visible !== 0;

    if (pushHash) writeFilterHash({ q, difficulty: diff, tags });
  }

  function writeFilterHash({ q, difficulty: diff, tags }) {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (diff) params.set('difficulty', diff);
    if (tags.length) params.set('tags', tags.join(','));
    const next = params.toString() ? `#/?${params}` : '#/';
    // replaceState: typing in the search box should not create 30 history entries.
    history.replaceState(null, '', next);
  }

  function readFilterHash(params) {
    search.value = params.get('q') || '';
    difficulty.value = params.get('difficulty') || '';
    const tags = (params.get('tags') || '').split(',').filter(Boolean);
    for (const box of tagBoxes) box.checked = tags.includes(box.value);
    apply({ pushHash: false });
  }

  search.addEventListener('input', () => apply());
  difficulty.addEventListener('change', () => apply());
  for (const box of tagBoxes) box.addEventListener('change', () => apply());
  clear.addEventListener('click', () => {
    search.value = '';
    difficulty.value = '';
    for (const box of tagBoxes) box.checked = false;
    apply();
    search.focus();
  });

  apply({ pushHash: false });
  return { apply, readFilterHash };
}

// ---------------------------------------------------------------------------
// Detail activation - tabs, copy, demo, inspector
// ---------------------------------------------------------------------------

/**
 * Wire up an already-rendered recipe article.
 * @returns {() => void} teardown
 */
async function activateDetail(article) {
  const teardowns = [];

  teardowns.push(initTabs(article));
  teardowns.push(initCopy(article));

  const demoRoot = article.querySelector('[data-demo-root]');
  const src = article.dataset.demoSrc;
  if (demoRoot && src) {
    try {
      const mod = await import(new URL(src, document.baseURI).href);
      const instance = mod.mount(demoRoot, {});
      teardowns.push(initInspector(article, instance));
      teardowns.push(() => instance.destroy?.());
    } catch (err) {
      console.error('Demo failed to mount', err);
      const note = document.createElement('p');
      note.className = 'rx-note rx-note--error';
      note.textContent = `The live demo failed to load (${err.message}). The source below is still accurate.`;
      demoRoot.prepend(note);
    }
  }

  return () => {
    for (const fn of teardowns) fn?.();
  };
}

/** Tablist with the standard arrow-key behaviour (WAI-ARIA manual activation). */
function initTabs(article) {
  const bar = article.querySelector('[role="tablist"]');
  if (!bar) return null;
  const tabs = [...bar.querySelectorAll('[role="tab"]')];
  const panels = [...article.querySelectorAll('[role="tabpanel"]')];

  function select(index, { focus = true } = {}) {
    tabs.forEach((tab, i) => {
      const on = i === index;
      tab.setAttribute('aria-selected', String(on));
      // Roving tabindex: exactly one tab is in the tab order at a time, so Tab
      // moves out of the tablist rather than through every language.
      tab.tabIndex = on ? 0 : -1;
      panels[i].hidden = !on;
    });
    if (focus) tabs[index].focus();
  }

  function onKeydown(e) {
    const i = tabs.indexOf(document.activeElement);
    if (i === -1) return;
    const map = {
      ArrowRight: (i + 1) % tabs.length,
      ArrowLeft: (i - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    if (!(e.key in map)) return;
    e.preventDefault();
    select(map[e.key]);
  }

  const onClick = (e) => {
    const tab = e.target.closest('[role="tab"]');
    if (tab) select(tabs.indexOf(tab), { focus: false });
  };

  bar.addEventListener('keydown', onKeydown);
  bar.addEventListener('click', onClick);
  return () => {
    bar.removeEventListener('keydown', onKeydown);
    bar.removeEventListener('click', onClick);
  };
}

/**
 * Copy button. Source text comes from a hidden <textarea> holding the raw
 * snippet, not from the highlighted DOM - reading textContent out of shiki's
 * output would work but is fragile about whitespace.
 */
function initCopy(article) {
  const status = article.querySelector('[data-copy-status]');

  const onClick = async (e) => {
    const button = e.target.closest('[data-copy]');
    if (!button) return;
    const file = button.dataset.copy;
    const source = article.querySelector(`[data-source="${CSS.escape(file)}"]`);
    if (!source) return;
    const label = button.querySelector('[data-copy-label]');

    let ok = true;
    try {
      await navigator.clipboard.writeText(source.value);
    } catch {
      // Non-secure context or denied permission: fall back to a selection so
      // the user can still press Ctrl+C, and say so.
      ok = false;
      source.classList.remove('visually-hidden');
      source.removeAttribute('aria-hidden');
      source.removeAttribute('tabindex');
      source.focus();
      source.select();
    }

    label.textContent = ok ? 'Copied' : 'Select and copy';
    if (status) status.textContent = ok ? `Copied ${file} to the clipboard.` : `Could not access the clipboard. ${file} is selected instead.`;
    setTimeout(() => {
      label.textContent = 'Copy';
    }, 2000);
  };

  article.addEventListener('click', onClick);
  return () => article.removeEventListener('click', onClick);
}

/** Live state inspector. Renders whatever shape the recipe's store exposes. */
function initInspector(article, instance) {
  const host = article.querySelector('[data-inspector]');
  const fallback = article.querySelector('[data-inspector-fallback]');
  if (!host || !instance?.store?.subscribe) return null;

  host.hidden = false;
  if (fallback) fallback.hidden = true;

  const render = (state) => {
    host.innerHTML = '';
    host.append(
      group('values', state.values),
      group('dirty', pickTrue(state.dirty), { summary: state.isDirty ? 'dirty' : 'pristine' }),
      group('touched', pickTrue(state.touched)),
      group('errors', state.errors, { tone: Object.keys(state.errors).length ? 'error' : null }),
      group('meta', state.meta),
    );
  };

  // The store already batches to one notification per microtask, so this is
  // not a per-keystroke DOM thrash even on the 200-field recipe.
  const unsubscribe = instance.store.subscribe(render);
  return unsubscribe;
}

function pickTrue(map) {
  return Object.fromEntries(Object.entries(map || {}).filter(([, v]) => v));
}

function group(name, data, { summary, tone } = {}) {
  const section = document.createElement('div');
  section.className = 'inspector__group';
  if (tone) section.dataset.tone = tone;

  const h = document.createElement('h4');
  h.textContent = name;
  if (summary) {
    const badge = document.createElement('span');
    badge.className = 'inspector__badge';
    badge.textContent = summary;
    h.append(' ', badge);
  }
  section.append(h);

  const entries = Object.entries(data || {});
  if (!entries.length) {
    const p = document.createElement('p');
    p.className = 'inspector__empty';
    p.textContent = 'empty';
    section.append(p);
    return section;
  }

  const dl = document.createElement('dl');
  for (const [key, value] of entries) {
    const dt = document.createElement('dt');
    dt.textContent = key;
    const dd = document.createElement('dd');
    dd.textContent = format(value);
    dl.append(dt, dd);
  }
  section.append(dl);
  return section;
}

function format(value) {
  if (value === '') return '""';
  if (value === null) return 'null';
  if (value === undefined) return 'undefined';
  if (typeof value === 'string') return value.length > 80 ? `${value.slice(0, 77)}...` : value;
  if (typeof value === 'object') {
    const json = JSON.stringify(value);
    return json.length > 120 ? `${json.slice(0, 117)}...` : json;
  }
  return String(value);
}

// ---------------------------------------------------------------------------
// Routing (gallery only)
// ---------------------------------------------------------------------------

function initRouter(filters) {
  const host = document.querySelector('[data-detail-host]');
  const main = document.getElementById('main');
  if (!host || !main) return;

  let teardown = null;
  let currentSlug = null;

  async function openRecipe(slug) {
    if (slug === currentSlug) return;
    await closeRecipe({ restoreFocus: false });

    let html;
    try {
      const res = await fetch(`partials/${slug}.html`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      html = await res.text();
    } catch {
      // Unknown slug or offline: fall back to the gallery rather than a blank screen.
      history.replaceState(null, '', '#/');
      return;
    }

    currentSlug = slug;
    host.innerHTML = html;
    host.hidden = false;
    main.hidden = true;

    const back = document.createElement('p');
    back.className = 'recipe-nav';
    const link = document.createElement('a');
    link.href = '#/';
    link.textContent = 'All recipes';
    back.append(link);
    host.prepend(back);

    const article = host.querySelector('[data-recipe]');
    // Focus the heading so a keyboard or screen-reader user lands on the recipe
    // rather than back at the top of the gallery they just left.
    const heading = article?.querySelector('.recipe__title');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus();
    }
    document.title = `${heading?.textContent ?? slug} - form-recipes`;

    if (article) teardown = await activateDetail(article);
  }

  async function closeRecipe({ restoreFocus = true } = {}) {
    if (teardown) teardown();
    teardown = null;
    host.hidden = true;
    host.innerHTML = '';
    main.hidden = false;
    document.title = 'form-recipes - an interactive gallery of form patterns';

    if (currentSlug && restoreFocus) {
      // Return focus to the card the user opened, not to the document top.
      const trigger = document.querySelector(`[data-open="${CSS.escape(currentSlug)}"]`);
      if (trigger) trigger.focus();
      else main.focus();
    }
    currentSlug = null;
  }

  function route() {
    const hash = location.hash.replace(/^#/, '');
    const match = hash.match(/^\/recipe\/([a-z0-9-]+)$/);
    if (match) return openRecipe(match[1]);

    const qIndex = hash.indexOf('?');
    const params = new URLSearchParams(qIndex === -1 ? '' : hash.slice(qIndex + 1));
    if (currentSlug) closeRecipe();
    filters?.readFilterHash(params);
  }

  // Card links are real hrefs to the standalone page, so the gallery still works
  // with JS off. With JS on we intercept and route in place.
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = e.target.closest('[data-open]');
    if (!link) return;
    e.preventDefault();
    location.hash = `#/recipe/${link.dataset.open}`;
  });

  window.addEventListener('hashchange', route);
  route();
}

// ---------------------------------------------------------------------------

initTheme();

const standalone = document.querySelector('[data-standalone]');
if (standalone) {
  const article = standalone.querySelector('[data-recipe]');
  if (article) activateDetail(article);
} else {
  initRouter(initFilters());
}
