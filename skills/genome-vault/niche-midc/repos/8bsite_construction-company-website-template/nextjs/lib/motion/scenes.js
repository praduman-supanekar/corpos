// The scene scripts of the HTML version (one per animated section), unchanged.
// Each measures its section and sets CSS custom properties; the animation itself is CSS (styles/scenes/).
export function startScenes() {
  const motionKit = window.motionKit;

  // scene-script:process-courses
  motionKit.scene('process-courses', () => {
    const section = document.getElementById('process');
    const wall = section.querySelector('.process__wall');
    if (!wall) throw new Error('process-courses: missing nodes');
    const blocks = [...wall.children], steps = blocks.filter(block => block.matches('.step'));
    const total = blocks.length * 0.7 + 0.6;
    blocks.forEach((block, i) => motionKit.set(block, {
      '--process-side-w': i % 2 ? 1 : -1, '--process-a': i * 0.7 / total, '--process-b': (i * 0.7 + 1) / total
    }));
    steps.forEach((step, i) => motionKit.set(step, { '--process-side-n': i % 2 ? 1 : -1 }));
  });

  // scene-script:materials-fan
  motionKit.scene('materials-fan', () => {
    const section = document.getElementById('materials');
    const list = section.querySelector('.materials__strips');
    if (!list) throw new Error('materials-fan: missing nodes');
    motionKit.measure(() => {
      const items = [...list.querySelectorAll(':scope > .mat')];
      const wide = matchMedia('(width >= 800px)').matches;
      const n = items.length, band = wide ? 26 : 16;
      const total = Math.max((n - 1) * 0.06 + 1, 0.6 + (n - 1) * 0.06 + 0.35);
      items.forEach((item, i) => {
        motionKit.set(item, wide
          ? { '--materials-x': `${list.clientWidth - (n - i) * band - item.offsetLeft}px`, '--materials-y': '0px', '--materials-cr': `${item.offsetWidth - band}px`, '--materials-cb': '0px' }
          : { '--materials-x': '0px', '--materials-y': `${i * band - item.offsetTop}px`, '--materials-cr': '0px', '--materials-cb': `${item.offsetHeight - band}px` });
        motionKit.set(item, {
          '--materials-a': i * 0.06 / total, '--materials-b': (i * 0.06 + 1) / total,
          '--materials-ta': (0.6 + i * 0.06) / total, '--materials-tb': (0.95 + i * 0.06) / total
        });
      });
    });
  });

  // scene-script:work-gather
  motionKit.scene('work-gather', () => {
    const section = document.getElementById('work');
    const sheet = section.querySelector('.work__sheet');
    if (!sheet) throw new Error('work-gather: missing nodes');
    const rand = i => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
    motionKit.measure(() => {
      const items = [...sheet.querySelectorAll(':scope > .work__item')];
      const wide = matchMedia('(width > 800px)').matches;
      const steps = items.map((item, i) => {
        const depth = rand(i), at = wide ? 0.04 * depth : 0;
        return { at, end: at + 0.5 + depth * 0.4, caption: 0.86 + i * 0.004 };
      });
      const total = Math.max(wide ? 1.08 : 0, ...steps.map(s => Math.max(s.end, s.caption + 0.12)));
      items.forEach((item, i) => {
        const x = (item.offsetLeft + item.offsetWidth / 2 - sheet.clientWidth / 2) * (wide ? 0.55 : 1.05) + (rand(i + 7) - 0.5) * innerWidth * 0.3;
        const y = wide
          ? (rand(i + 3) - 0.35) * innerHeight * 0.9 + (item.offsetTop + item.offsetHeight / 2 - sheet.offsetHeight / 2) * 0.6
          : (0.3 + rand(i)) * innerHeight * 0.6 + (item.offsetTop + item.offsetHeight / 2 - sheet.offsetHeight / 2) * 0.35;
        const { at, end, caption } = steps[i];
        motionKit.set(item, {
          '--work-x': `${x}px`, '--work-y': `${y}px`,
          '--work-s': (wide ? 0.55 : 0.34) + rand(i + 11) * 0.5, '--work-r': `${(rand(i + 5) - 0.5) * 26}deg`,
          '--work-a': at / total, '--work-b': end / total,
          '--work-ca': caption / total, '--work-cb': (caption + 0.12) / total
        });
      });
    });
  });

  // scene-script:services-index
  motionKit.scene('services-index', () => {
    const section = document.getElementById('services');
    const frame = section.querySelector('.services__frame');
    const list = section.querySelector('.services__list');
    if (!frame || !list) throw new Error('services-index: missing nodes');
    motionKit.measure(() => {
      const rows = [...list.querySelectorAll(':scope > .svc')];
      const n = Math.min(rows.length, frame.querySelectorAll(':scope > img').length);
      if (n < 2) return;
      const first = rows[0], last = rows[n - 1];
      const start = first.offsetHeight / 2;
      const span = last.offsetTop - first.offsetTop + last.offsetHeight / 2 - start;
      motionKit.set(section, { '--services-start': `${start}px`, '--services-unit': `${span / (n - 1)}px` });
    });
  });

  // scene-script:promise-stack
  motionKit.scene('promise-stack', () => {
    const section = document.getElementById('promise');
    const type = section.querySelector('.promise__type');
    if (!type) throw new Error('promise-stack: missing nodes');
    motionKit.track(type, 'top 95%', 'top 28%', progress => section.classList.toggle('is-narrow', progress >= 0.5));
  });

  // scene-script:opening
  motionKit.scene('opening', () => {
    const section = document.getElementById('opening');
    const ground = section.querySelector('.opening__ground');
    const wall = section.querySelector('.wall');
    const courses = [...wall.querySelectorAll('.wall__course')];
    if (!ground || !courses.length) throw new Error('opening: missing nodes');
    courses.forEach((course, c) => course.querySelectorAll('.wall__block').forEach((block, i) => motionKit.set(block, { '--opening-c': c, '--opening-i': i })));
    motionKit.measure(() => {
      const g = motionKit.box(ground), w = motionKit.box(wall);
      motionKit.set(ground, {
        '--opening-hole-l0': `${w.x - g.x}px`, '--opening-hole-t0': `${w.y - g.y}px`,
        '--opening-hole-r0': `${w.x + w.w - g.x}px`, '--opening-hole-b0': `${w.y + w.h - g.y}px`
      });
    });
  });
}
