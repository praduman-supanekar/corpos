// The scene scripts of the HTML version (one per animated section), unchanged.
// Each measures its section and sets CSS custom properties; the animation itself is CSS (styles/scenes/).
export function startScenes() {
  const motionKit = window.motionKit;

  // scene-script:pieces
  motionKit.scene('pieces', () => {
    const section = document.getElementById('pieces');
    const track = section.querySelector('.pc__track');
    const items = [...track.querySelectorAll(':scope > .pc__item')];
    const images = items.map(item => item.querySelector('.pc__frame img'));
    if (items.length < 2) return;
    let run = 0, x = 0, centres = [];
    motionKit.measure(() => {
      run = items[items.length - 1].offsetLeft - items[0].offsetLeft;
      motionKit.set(section, { '--pc-run': `${run}px` });
      centres = items.map(item => { const box = item.getBoundingClientRect(); return box.left + box.width / 2 - x; });
    });
    motionKit.track(section, 'top 0%', 'bottom 100%', progress => {
      x = -run * progress;
      track.style.translate = `${x}px 0`;
      const half = innerWidth / 2;
      const lift = innerHeight * (innerWidth < 641 ? 0.05 : 0.11);
      items.forEach((item, index) => {
        const raw = Math.max(-1.6, Math.min(1.6, (centres[index] + x - half) / half));
        const c = Math.sign(raw) * Math.max(0, Math.abs(raw) - 0.12) / 0.88;
        item.style.translate = `0 ${lift * c * c}px`;
        item.style.rotate = `${c * 8}deg`;
        images[index].style.translate = `${-c * 7}% 0`;
      });
    });
  });

  // scene-script:bench
  motionKit.scene('bench', () => {
    const section = document.getElementById('bench');
    const cool = { wdth: 75, wght: 400 }, warm = { wdth: 100, wght: 650 }, levels = 4;
    const smooth = (from, to, x) => { const t = Math.min(1, Math.max(0, (x - from) / (to - from))); return t * t * (3 - 2 * t); };
    const rows = [...section.querySelectorAll('.bn__step')].map(step => {
      const name = step.querySelector('.bn__name');
      const top = document.createElement('span');
      top.className = 'bn__heat';
      top.append(...name.childNodes);
      const layers = Array.from({ length: levels - 1 }, (_, k) => {
        const copy = top.cloneNode(true);
        const h = k / (levels - 1);
        copy.className = 'bn__heat bn__heat--copy';
        copy.setAttribute('aria-hidden', 'true');
        copy.style.fontVariationSettings = `"wdth" ${cool.wdth + (warm.wdth - cool.wdth) * h}, "wght" ${cool.wght + (warm.wght - cool.wght) * h}`;
        return copy;
      });
      layers.push(top);
      name.append(...layers);
      return { step, layers, photo: step.querySelector('.bn__photo'), widths: null };
    });
    motionKit.measure(() => rows.forEach(row => { row.widths = row.layers.map(layer => layer.offsetWidth || 1); }));
    rows.forEach(row => {
      motionKit.track(row.step, 'top 78%', 'bottom 22%', progress => {
        const h = progress < 0.42 ? 1 - (1 - progress / 0.42) ** 3 : progress > 0.58 ? Math.max(0, 1 - ((progress - 0.58) / 0.42) ** 3) : 1;
        const s = h * (levels - 1);
        const k = Math.min(levels - 2, Math.floor(s)), t = s - k;
        const width = row.widths[k] + (row.widths[k + 1] - row.widths[k]) * t;
        row.layers.forEach((layer, j) => {
          layer.style.opacity = j === k ? 1 - smooth(0.6, 1, t) : j === k + 1 ? smooth(0, 0.6, t) : 0;
          layer.style.scale = `${width / row.widths[j]} 1`;
        });
        row.photo.style.scale = 0.48 + 0.52 * h;
      });
    });
  });

  // scene-script:studio
  motionKit.scene('studio', () => {
    const list = document.querySelector('#studio .st__people');
    const circles = [...list.querySelectorAll('.st__circle')];
    const centre = element => {
      let x = element.offsetWidth / 2, y = element.offsetHeight / 2, node = element;
      while (node && node !== list) { x += node.offsetLeft; y += node.offsetTop; node = node.offsetParent; }
      return { x, y };
    };
    motionKit.measure(() => {
      if (!circles.length) return;
      const spacing = circles[0].offsetWidth * 0.3 * 0.7;
      const y = Math.min(list.offsetHeight / 2, circles[0].offsetHeight * 0.6);
      circles.forEach((circle, index) => {
        const at = centre(circle);
        motionKit.set(circle, {
          '--studio-x': `${list.offsetWidth / 2 + (index - (circles.length - 1) / 2) * spacing - at.x}px`,
          '--studio-y': `${y - at.y}px`
        });
      });
    });
  });

  // scene-script:footer
  motionKit.scene('footer', () => {
    const mark = document.querySelector('#footer .ft__mark');
    const width = wdth => {
      const probe = mark.cloneNode(true);
      motionKit.set(probe, { position: 'absolute', visibility: 'hidden', width: 'max-content', animation: 'none', 'view-timeline': 'none', 'font-variation-settings': `"wdth" ${wdth}` });
      mark.after(probe);
      const measured = probe.getBoundingClientRect().width;
      probe.remove();
      return measured;
    };
    const dot = mark.querySelector('.ft__dot');
    motionKit.measure(() => {
      const fixed = dot ? dot.offsetWidth + parseFloat(getComputedStyle(dot).marginLeft) : 0;
      const full = width(100) - fixed;
      [75, 81.25, 87.5, 93.75].forEach((wdth, index) => {
        const ratio = (width(wdth) - fixed) / full;
        motionKit.set(mark, { ['--footer-s' + index]: ratio, ['--footer-d' + index]: 1 / ratio });
      });
    });
  });
}
