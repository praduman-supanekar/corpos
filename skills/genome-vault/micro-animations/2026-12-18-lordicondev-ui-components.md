---
vault: micro-animations
repo: lordicondev/ui-components
stars: 5
ai_score: 8/10
query: css micro-interactions ui components
url: https://github.com/lordicondev/ui-components
harvested: 2026-12-18
---
# ui-components (micro-animations · Score 8/10)
> Free interactive UI components with animated icons. Copy-ready HTML, CSS and JavaScript examples for modern websites and apps.

## CorpOS Fusion Blueprint
- Verified frontend HTML/CSS/JS repository with real source code.

## Full Repository Documentation
<a href="https://components.lordicon.com/?utm_source=github&utm_medium=readme&utm_campaign=ui-components&utm_content=repo-banner">
    <picture>
        <source media="(prefers-color-scheme: dark)" srcset=".github/assets/lordicon-ui-components-repo-dark.gif">
        <img src=".github/assets/lordicon-ui-components-repo-light.gif" width="100%" alt="UI Components by Lordicon: animated icons in real UI controls">
    </picture>
</a>

A collection of interactive UI components powered by Lordicon System icons. Explore practical examples of animated icons in buttons, input fields, navigation menus, rating systems, and more. Each example includes ready-to-use code demonstrating how to connect icon animations to user interactions and component states.

**[See every component live on components.lordicon.com →](https://components.lordicon.com/?utm_source=github&utm_medium=readme&utm_campaign=ui-components&utm_content=intro-link)**

Application code sets the control's state in the DOM, usually with ARIA. A Lordicon
trigger watches that state and animates the icon. Neither knows about the other.

```html
<button type="button" class="toggle" aria-label="Show password" aria-pressed="false">
    <lord-icon
        src="icons/system-outline-69-eye.json"
        state="morph-close"
        trigger="follow(aria-pressed)"
        target=".toggle"
        aria-hidden="true"
    ></lord-icon>
</button>
```

```ts
toggle.addEventListener('click', () => {
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    toggle.setAttribute('aria-pressed', String(show)); // the icon follows on its own
});
```

## The demos

Each demo has a page on [components.lordicon.com](https://components.lordicon.com/) with the demo
running, the code that matters, and every file it is made of. Click a preview to open it.

### Buttons

| Preview                                                                                                                                                                                                                                                           | Demo                                      | What it shows                                                                                                                                     |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| <a href="https://components.lordicon.com/demos/add-to-cart/"><img src="portal/src/gifs/animated-add-to-cart-button.gif" width="200" alt="Animated add to cart button with heart icon: cart confirms the item and the heart fills when saved"></a>                 | [Add to cart](demos/add-to-cart/)         | A product action with an Add to cart button and a heart for saving. The button confirms the item was added, and the heart fills when you save it. |
| <a href="https://components.lordicon.com/demos/button-progress/"><img src="portal/src/gifs/animated-download-progress-button.gif" width="200" alt="Animated download progress button: icon loops during the file transfer and a receipt confirms completion"></a> | [Button progress](demos/button-progress/) | A button that shows the progress of a download or upload. The icon loops while the file transfers, then a receipt confirms it’s done.             |
| <a href="https://components.lordicon.com/demos/icon-button/"><img src="portal/src/gifs/animated-bookmark-icon-button.gif" width="200" alt="Animated bookmark icon button: bookmark fills on click and a short message confirms the item was saved"></a>           | [Icon button](demos/icon-button/)         | A bookmark button with no label. The bookmark fills when you press it, and a short message confirms the item was saved.                           |
| <a href="https://components.lordicon.com/demos/simple-button/"><img src="portal/src/gifs/animated-call-us-button.gif" width="200" alt="Animated Call us button: phone icon rings on hover"></a>                                                                   | [Simple button](demos/simple-button/)     | A Call us button. The phone icon rings when you point at it.                                                                                      |
| <a href="https://components.lordicon.com/demos/star-button/"><img src="portal/src/gifs/animated-star-button-counter.gif" width="200" alt="Animated star button with counter: star morphs into a filled star on click and the count goes up"></a>                  | [Star button](demos/star-button/)         | A button for starring an item, with a counter. The star morphs into a filled one when you press it, and the count goes up.                        |
| <a href="https://components.lordicon.com/demos/toolbar/"><img src="portal/src/gifs/animated-text-editor-toolbar.gif" width="200" alt="Animated text editor toolbar: tool and list style icons morph into place when selected and play when pressed"></a>          | [Toolbar](demos/toolbar/)                 | A row of tools and formatting options. Icons morph into place as you pick a tool or list style, and play when pressed.                            |

### Forms & Inputs

| Preview                                                                                                                                                                                                                                                             | Demo                                    | What it shows                                                                                                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <a href="https://components.lordicon.com/demos/checkbox-list/"><img src="portal/src/gifs/animated-checkbox-list-component.gif" width="200" alt="Animated checkbox list in three styles: checkbox icon morphs into a tick when selected"></a>                        | [Checkbox list](demos/checkbox-list/)   | A list of options to tick, in three styles. The checkbox icon morphs into a tick when you select it.                                                            |
| <a href="https://components.lordicon.com/demos/input-form/"><img src="portal/src/gifs/animated-chat-input-form.gif" width="200" alt="Animated chat message input form with an upward menu, submenu and search, icons animating on hover"></a>                       | [Input form](demos/input-form/)         | A message composer pinned to the bottom of the page. Its menu opens upward, with a submenu and a search inside.                                                 |
| <a href="https://components.lordicon.com/demos/password-field/"><img src="portal/src/gifs/animated-password-field-show-hide.gif" width="200" alt="Animated password field: lock reacts on focus and eye icon morphs open and closed with the show/hide toggle"></a> | [Password field](demos/password-field/) | A password input with a show/hide toggle and error messages. The lock reacts when you click into the field, and the eye morphs open and closed with the toggle. |
| <a href="https://components.lordicon.com/demos/rating/"><img src="portal/src/gifs/animated-star-rating-component.gif" width="200" alt="Animated star rating: five stars light up one by one on hover and fill when a rating is selected"></a>                       | [Rating](demos/rating/)                 | A row of five stars for rating something. Stars light up one by one as you hover and morph into filled stars when you pick a rating.                            |
| <a href="https://components.lordicon.com/demos/search-bar/"><img src="portal/src/gifs/animated-search-bar-component.gif" width="200" alt="Animated search bar: magnifier icon reacts on focus and a clear button appears after typing"></a>                         | [Search bar](demos/search-bar/)         | A search field with a clear button. The magnifier reacts when you click into the field, and the cross icon appears once you stop typing.                        |

### Menus

| Preview                                                                                                                                                                                                                                                                | Demo                                          | What it shows                                                                                                                                             |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| <a href="https://components.lordicon.com/demos/command-menu/"><img src="portal/src/gifs/animated-command-menu-component.gif" width="200" alt="Animated command menu search palette: icons react while moving through commands with mouse or arrow keys"></a>           | [Command menu](demos/command-menu/)           | A search palette for jumping to commands, opened with a keyboard shortcut. Icons react as you move through the commands with the mouse or the arrow keys. |
| <a href="https://components.lordicon.com/demos/dropdown-menu/"><img src="portal/src/gifs/animated-dropdown-menu-component.gif" width="200" alt="Animated dropdown menu with grouped actions: icons react to hover and keyboard navigation"></a>                        | [Dropdown menu](demos/dropdown-menu/)         | A menu of grouped actions that opens from a button. Icons react to the mouse and the arrow keys.                                                          |
| <a href="https://components.lordicon.com/demos/notification-menu/"><img src="portal/src/gifs/animated-notification-menu-bell.gif" width="200" alt="Animated notification menu: bell icon rings when a new notification arrives and opens a list of recent alerts"></a> | [Notification menu](demos/notification-menu/) | A bell that opens a list of recent notifications. It rings when a new one arrives.                                                                        |

### Navigation

| Preview                                                                                                                                                                                                                                                           | Demo                                            | What it shows                                                                                                                      |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | -------------------------------------------------------------------------

## Extracted Code Structure & Patterns

### Source File: `demos/accordion/accordion.css`
```css
@import '@shared/styles/index.css';

.demo {
    display: grid;
    align-content: start;
    justify-items: center;
    min-height: 320px;
    padding: var(--space-64) var(--gutter);
}

.accordion {
    display: grid;
    gap: var(--space-8);
    width: 100%;
    max-width: 620px;
    font-size: var(--text-base);
    font-weight: 500;
}

.item {
    border: 1px solid var(--border);
    border-radius: var(--radius-lg);
    background: var(--surface);
    overflow: hidden;
}

.item:has([aria-expanded='true']) {
    box-shadow: var(--shadow-sm);
}

.item__heading {
    margin: 0;
    font-size: inherit;
    font-weight: inherit;
}

.item__trigger {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-16);
    width: 100%;
    padding: var(--space-16) var(--space-24);
    border: 0;
    background: none;
    font-size: var(--text-base);
    font-weight: 500;
    text-align: left;
    cursor: pointer;
}

/* Only under a mouse: on a touch screen :hover stays on after the tap. */
@media (hover: hover) {
    .item__trigger:hover {
        background: var(--surface-muted);
    }
}

/* #region clip */
/* The icon turns itself; the stylesheet only colours it. No transition. */
.item__chevron {
    flex: none;
    width: var(--icon-size-24);
    height: var(--icon-size-24);
    color: var(--ink);
    --icon-filter: var(--filter-ink);
}

[aria-expanded='true'] .item__chevron {
    color: var(--accent);
    --icon-filter: var(--filter-accent);
}

/* The panel clips the paragraph sliding down inside it. Its padding is on the paragraph
   instead: padding here would still take up room at `height: 0`. */
.item__panel {
    overflow: hidden;
    padding: 0;
}
/* #endregion */

.item__panel p {
    margin: 0;
    padding: 0 var(--space-24) var(--space-16);
    color: var(--ink-muted);
    line-height: var(--leading-base);
}

```

### Source File: `demos/accordion/index.html`
```html
<!doctype html>
<html lang="en">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Accordion</title>
        <link rel="stylesheet" href="./accordion.css" />
        <script type="module" src="./main.ts"></script>
    </head>

    <body>
        <main class="demo">
            <div class="accordion">
                <!-- #region markup -->
                <div class="item">
                    <h3 class="item__heading">
                        <button
                            class="item__trigger"
                            type="button"
                            aria-expanded="false"
                            aria-controls="panel-1"
                        >
                            How do I reset my password?

                            <lord-icon
                                class="item__chevron"
                                current-color
                                src="icons/system-outline-33-chevron-down.json"
                                loading="interaction"
                                state="morph-direction"
                                trigger="follow(aria-expanded)"
                                target=".item__trigger"
                                aria-hidden="true"
                            >
                                <img alt="" src="icons/system-outline-33-chevron-down.svg" />
                            </lord-icon>
                        </button>
                    </h3>

                    <div class="item__panel" id="panel-1" hidden>
                        <p>
                            Go to Settings → Security and click "Reset password". You'll get an
                            email with a secure link valid for 24 hours.
                        </p>
                    </div>
                </div>
                <!-- #endregion -->

                <div class="item">
                    <h3 class="item__heading">
                        <button
                            class="item__trigger"
                            type="button"
                            aria-expanded="false"
                            aria-controls="panel-2"
                        >
                            Can I change my plan anytime?

                            <lord-icon
                                class="item__chevron"
                                current-color
                                src="icons/system-outline-33-chevron-down.json"
                                loading="interaction"
                                state="morph-direction"
                                trigger="follow(aria-expanded)"
                                target=".item__trigger"
                                aria-hidden="true"
                            >
                                <img alt="" src="icons/system-outline-33-chevron-down.svg" />
                            </lord-icon>
                        </button>
                    </h3>

                    <div class="item__panel" id="panel-2" hidden>
                        <p>
                            Yes. Upgrades apply immediately and downgrades take effect at the end of
                            the current billing period.
                        </p>
                    </div>
                </div>

                <div class="item">
                    <h3 class="item__heading">
                        <button
                            class="item__trigger"
                            type="button"
                            aria-expanded="false"
                            aria-controls="panel-3"
                        >
                            Where can I find my invoices?

                            <lord-icon
                                class="item__chevron"
                                current-color
                                src="icons/system-outline-33-chevron-down.json"
                                loading="interaction"
                                state="morph-direction"
                                trigger="follow(aria-expanded)"
                                target=".item__trigger"
                                aria-hidden="true"
                            >
                                <img alt="" src="icons/system-outline-33-chevron-down.svg" />
                            </lord-icon>
                        </button>
                    </h3>

                    <div class="item__panel" id="panel-3" hidden>
                        <p>Billing → Invoices lists every invoice, with a PDF for each one.</p>
                    </div>
                </div>
            </div>
        </main>
    </body>
</html>

```

### Source File: `demos/accordion/main.ts`
```ts
// #region setup
import { defineElement } from '@lordicon/element';

// Registers <lord-icon> with its built-in triggers. The markup says what each icon follows.
defineElement();
// #endregion

import { prefersReducedMotion } from '@shared/motion/reduced-motion.ts';
import { concealText, revealText } from '@shared/motion/text-reveal.ts';

// #region panel
const panels = new WeakMap<HTMLElement, Animation>();

/** `height` cannot transition to `auto`, so the panel is measured and animated by hand. */
async function setPanel(panel: HTMLElement, open: boolean): Promise<void> {
    // Measured before cancelling, so a panel caught mid-animation starts from where it is.
    const from = panel.getBoundingClientRect().height;
    panels.get(panel)?.cancel();

    if (prefersReducedMotion()) {
        panel.hidden = !open;
        return;
    }

    if (open) panel.hidden = false;
    const height = panel.animate(
        { height: [`${from}px`, open ? `${panel.scrollHeight}px` : '0px'] },
        { duration: 300, easing: 'cubic-bezier(0.3, 0, 0.2, 1)', fill: 'forwards' },
    );
    panels.set(panel, height);
    // A rejection means a later click cancelled this animation and owns the panel now.
    if (!(await height.finished.catch(() => null))) return;
    panel.hidden = !open; // hide first, so there is never a frame back at full height
    height.cancel(); // then hand the height back to the stylesheet
}
// #endregion

// #region wiring
for (const trigger of document.querySelectorAll<HTMLButtonElement>('.item__trigger')) {
    const panel = document.getElementById(trigger.getAttribute('aria-controls')!)!;
    const text = panel.querySelector('p')!;

    trigger.addEventListener('click', () => {
        const open = trigger.getAttribute('aria-expanded') !== 'true';

        trigger.setAttribute('aria-expanded', String(open));

        // Opening fades the words in where they are; closing slides the paragraph down
        // under the shrinking panel.
        if (open) revealText(text);
        else concealText(text);

        // After the text: revealText() cancels a leftover slide, and scrollHeight would
        // count the transformed paragraph otherwise.
        void setPanel(panel, open);
    });
}
// #endregion

```
