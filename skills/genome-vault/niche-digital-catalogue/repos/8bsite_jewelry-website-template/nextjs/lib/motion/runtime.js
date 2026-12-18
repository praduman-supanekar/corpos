// The page script of the HTML version, unchanged, wrapped in a function so it runs once after hydration.
// It handles the scroll motion (copies, reveals, split text, loops, the hiding bar, smooth wheel scrolling) and
// changes the DOM itself: keep the elements it touches out of React state.
export function startRuntime() {

  // atom-script:m-fuse-2
  (() => {
    const items = [...document.querySelectorAll('.m-fuse-2')];
    if (!items.length) return;
    const measure = item => {
      const orb = item.querySelector('.m-fuse-2__orb'), pill = item.querySelector('.m-fuse-2__pill');
      if (orb && pill && orb.offsetWidth) item.style.setProperty('--m-fuse-p', (pill.offsetHeight / orb.offsetWidth).toFixed(4));
    };
    items.forEach(measure);
    if (!('ResizeObserver' in window)) return;
    const observer = new ResizeObserver(entries => entries.forEach(entry => { const item = entry.target.closest('.m-fuse-2'); if (item) measure(item); }));
    items.forEach(item => item.querySelectorAll('.m-fuse-2__orb, .m-fuse-2__pill').forEach(node => observer.observe(node)));
  })();
}
