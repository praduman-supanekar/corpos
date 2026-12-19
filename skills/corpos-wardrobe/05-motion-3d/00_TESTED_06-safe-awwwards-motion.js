/* SOURCE: awwwards-registry/06-safe-awwwards-motion.js */
(function () {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Ambient 60fps Hero Canvas Particles
  const c = document.getElementById('aw-hero-canvas');
  if (c && !reduced) {
    const ctx = c.getContext('2d');
    const resize = () => { c.width = c.offsetWidth; c.height = c.offsetHeight; };
    resize(); window.addEventListener('resize', resize, { passive: true });
    const pts = Array.from({ length: 34 }, () => ({
      x: Math.random() * c.width, y: Math.random() * c.height,
      r: 1.2 + Math.random() * 2.4, vy: 0.25 + Math.random() * 0.55, a: 0.25 + Math.random() * 0.55
    }));
    const tick = () => {
      ctx.clearRect(0, 0, c.width, c.height);
      for (const p of pts) {
        p.y -= p.vy;
        if (p.y < -10) { p.y = c.height + 10; p.x = Math.random() * c.width; }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,179,110,${p.a})`; ctx.fill();
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  // Safe Transform-Only Scroll Reveal (NEVER traps cards at opacity:0 on Android/iOS!)
  if (!reduced && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        if (window.gsap) {
          window.gsap.fromTo(e.target, { y: 24, scale: 0.985 }, { y: 0, scale: 1, opacity: 1, duration: 0.62, ease: 'power3.out', clearProps: 'transform' });
        }
      });
    }, { threshold: 0.05 });
    document.querySelectorAll('[data-scene], article, .aw-card').forEach((el) => io.observe(el));
  }
})();