/* SOURCE: genome-vault/micro-animations/2026-12-18-lordicondev-ui-components.md */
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
| <a href="https://components.lordicon.com/demos/button-progress/"><img src=