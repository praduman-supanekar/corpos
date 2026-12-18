'use client';

import { useEffect, useRef, useState } from 'react';

const LINKS = [
  { href: '#pieces', label: 'What We Make' },
  { href: '#gold', label: 'Our Metal' },
  { href: '#bench', label: 'At The Bench' },
  { href: '#standin', label: 'Proposing' },
  { href: '#stories', label: 'Remade Pieces' },
  { href: '#studio', label: 'The Goldsmiths' },
  { href: '#faq', label: 'Questions' },
  { href: '#care', label: 'Care & Prices' },
  { href: '#contact', label: 'Visit Us' }
];

/** navigation: a Menu button, the wordmark with a dot, a Price Guide button and a call button with the founder's round photo; a full-screen menu with nine links */
export default function NavShell() {
  const [open, setOpen] = useState(false);
  const [floating, setFloating] = useState(false);
  const [hidden, setHidden] = useState(false);
  const openButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  // The bar floats after a little scroll and hides while scrolling down; scrolling up brings it back.
  useEffect(() => {
    let lastY = window.scrollY, travel = 0;
    const onScroll = () => {
      const y = window.scrollY, dy = y - lastY;
      lastY = y;
      setFloating(y > 40);
      if (y < 120) { setHidden(false); travel = 0; return; }
      if (Math.sign(dy) !== Math.sign(travel)) travel = 0;
      travel += dy;
      if (travel > 24) setHidden(true);
      else if (travel < -24) setHidden(false);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Escape closes the open menu.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      window.motionKit?.wheel?.start();
      openButton.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  // Opening moves focus into the menu, once it is shown.
  useEffect(() => {
    if (open) closeButton.current?.focus();
  }, [open]);

  const openMenu = () => {
    setOpen(true);
    setHidden(false);
    window.motionKit?.wheel?.stop();
  };
  const closeMenu = () => {
    setOpen(false);
    window.motionKit?.wheel?.start();
    openButton.current?.focus();
  };

  return (
    <header id="nav" data-8b-section="navigation" data-floating={floating ? '' : undefined} data-hidden={hidden ? '' : undefined} onFocus={() => setHidden(false)}>
      <div className="nav__bar">
        <button className="m-btn-2 nav__menu" type="button" aria-expanded={open} aria-controls="menu" ref={openButton} onClick={openMenu}>
          <span className="m-btn-2__label">Menu</span>
        </button>
        {" "}
        <a className="nav__mark" href="#opening" aria-label="Oriel goldsmiths, back to the top">Oriel<span className="nav__dot" aria-hidden="true" /></a>
        {" "}
        <div className="nav__right">
          <a className="m-btn-2 nav__price" href="#care">
            <span className="m-btn-2__label">Price Guide</span>
          </a>
          {" "}
          <a data-8b-placeholder="phone" className="m-btn-3 nav__talk" href="tel:+441310000000" aria-label="Talk to a goldsmith: call Isla Gowan on 0131 000 0000">
            <span className="m-btn-3__label">Talk To A Goldsmith: Isla Gowan</span>
            <span className="m-btn-3__neck" aria-hidden="true" />
            <span className="m-btn-3__orb" aria-hidden="true">
              <img src="https://images.unsplash.com/photo-1772442125299-dc4d557ec273?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8OHx8amV3ZWxlciUyMHBvcnRyYWl0fGVufDF8MXx8fDE3OTE0MDc4MTd8MA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=60&amp;q=60" alt="" width="1600" height="2134" style={{ objectPosition: "50% 22%" }} />
            </span>
          </a>
        </div>
      </div>
      <div id="menu" className="menu" hidden={!open} aria-label="Site menu" role="dialog" aria-modal="true">
        <div className="menu__top">
          <a className="menu__mark" href="#opening">Oriel</a>
          {" "}
          <button className="m-icon menu__close" type="button" aria-label="Close the menu" ref={closeButton} onClick={closeMenu}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M3 3l10 10M13 3L3 13" />
            </svg>
          </button>
        </div>
        <ul className="menu__list" data-8b-items=":scope > li">
          {LINKS.map(link => (
            <li key={link.href}>
              <a className="m-link" href={link.href} onClick={() => { setOpen(false); window.motionKit?.wheel?.start(); }}>{link.label}</a>
            </li>
          ))}
        </ul>
        <p className="m-text-5 menu__foot">
          <span>1 Example Street, Edinburgh EH1 0ZZ</span>
          <a data-8b-placeholder="phone" href="tel:+441310000000">0131 000 0000</a>
          <span>Tue–Sat, 10:00–17:30</span>
        </p>
      </div>
    </header>
  );
}
