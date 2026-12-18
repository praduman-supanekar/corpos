// The scene scripts of the HTML version (one per animated section), unchanged.
// Each measures its section and sets CSS custom properties; the animation itself is CSS (styles/scenes/).
export function startScenes() {
  const motionKit = window.motionKit;

  // scene-script:shades
  motionKit.scene('shades', () => {
    const row = document.querySelector('#shades .shades__row');
    const strips = [...row.querySelectorAll(':scope > .shades__strip')];
    motionKit.measure(() => strips.forEach(strip => motionKit.set(strip, {
      '--shades-dx': `${row.clientWidth / 2 - (strip.offsetLeft + strip.offsetWidth / 2)}px`,
      '--shades-dy': `${row.clientHeight / 2 - (strip.offsetTop + strip.offsetHeight / 2)}px`
    })));
  });

  // scene-script:late
  motionKit.scene('late', () => {
    const mask = document.querySelector('#late .late__mask');
    const word = mask.querySelector('.late__word');
    motionKit.measure(() => {
      const size = parseFloat(getComputedStyle(word).fontSize) || 0;
      motionKit.set(mask, { '--late-origin': `${word.offsetLeft + size * .1}px ${word.offsetTop + word.offsetHeight * .55}px` });
    });
  });

  // scene-script:transform
  motionKit.scene('transform', () => {
    const section = document.getElementById('transform');
    const spray = section.querySelector('.transform__spray');
    const photo = section.querySelector('.transform__photo');
    const letters = [...spray.textContent].map(letter => {
      const span = document.createElement('span');
      span.className = 'transform__letter';
      span.textContent = letter;
      return span;
    });
    spray.replaceChildren(...letters);
    motionKit.measure(() => {
      letters.forEach(letter => motionKit.set(letter, { '--transform-x': `${(spray.clientWidth / 2 - (letter.offsetLeft + letter.offsetWidth / 2)) * .92}px` }));
      motionKit.set(photo, { '--transform-y': `${spray.offsetTop + spray.offsetHeight / 2 - (photo.offsetTop + photo.offsetHeight / 2)}px` });
    });
  });
}
