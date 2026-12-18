'use client';

import { useEffect, useRef, useState } from 'react';

/** navigation: top bar: five section links, the wordmark, phone number and a Book a chair button; hides on scroll down; phone menu overlay */
export default function NavHeader() {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const openRef = useRef(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);

  const setMenu = (state: boolean) => {
    openRef.current = state;
    setOpen(state);
    if (state) { setHidden(false); window.motionKit?.wheel?.stop(); }
    else window.motionKit?.wheel?.start();
  };

  // Moves focus into the menu once it is visible.
  useEffect(() => {
    if (open) close.current?.focus();
  }, [open]);

  // Solid after 40px; hides on scroll down, returns on scroll up.
  useEffect(() => {
    let lastY = window.scrollY, travel = 0;
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastY;
      lastY = y;
      setSolid(y > 40);
      if (openRef.current || delta === 0) return;
      if ((delta > 0) !== (travel > 0)) travel = 0;
      travel += delta;
      if (y < 120 || travel < -10) setHidden(false);
      else if (travel > 24) setHidden(true);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && openRef.current) { setMenu(false); toggle.current?.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <header id="nav" className="nav" data-8b-section="navigation" data-solid={solid ? '' : undefined} data-hidden={hidden ? '' : undefined}>
      <a className="m-link-2 nav__skip" href="#main">Skip to content</a>
      {" "}
      <div className="nav__bar">
        <nav className="nav__links" aria-label="Sections">
          <a className="m-link-2" href="#shades">Shades</a>
          {" "}
          <a className="m-link-2" href="#cut">Cuts</a>
          {" "}
          <a className="m-link-2" href="#late">Late</a>
          {" "}
          <a className="m-link-2" href="#chairs">Chairs</a>
          {" "}
          <a className="m-link-2" href="#prices">Prices</a>
        </nav>
        {" "}
        <a className="m-text-2 nav__logo" href="#opening">Undertone</a>
        {" "}
        <div className="nav__end">
          <a data-8b-placeholder="phone" className="m-link-2 nav__tel" href="tel:+441610000000">0161 000 0000</a>
          {" "}
          <a className="m-btn nav__book" href="#contact">
            <span className="m-btn__label">Book a chair</span>
          </a>
          {" "}
          <button className="m-iconbtn nav__toggle" type="button" aria-expanded={open} aria-controls="menu" aria-label="Open the menu" ref={toggle} onClick={() => setMenu(true)}>
            <span className="m-iconbtn__icon" aria-hidden="true" />
          </button>
        </div>
      </div>
      <div className="nav__menu" id="menu" hidden={!open} onClick={event => { if ((event.target as Element).closest('a')) setMenu(false); }}>
        <div className="nav__menu-head">
          <a className="m-text-2 nav__logo" href="#opening">Undertone</a>
          {" "}
          <button className="m-iconbtn nav__close" type="button" aria-label="Close the menu" ref={close} onClick={() => { setMenu(false); toggle.current?.focus(); }}>
            <span className="m-iconbtn__icon" aria-hidden="true" />
          </button>
        </div>
        <nav className="nav__menu-links" aria-label="Menu">
          <a className="m-text-2" href="#shades">Shades</a>
          {" "}
          <a className="m-text-2" href="#cut">Cuts</a>
          {" "}
          <a className="m-text-2" href="#late">Late</a>
          {" "}
          <a className="m-text-2" href="#chairs">Chairs</a>
          {" "}
          <a className="m-text-2" href="#prices">Prices</a>
          {" "}
          <a className="m-text-2" href="#contact">Book</a>
        </nav>
        <div className="nav__menu-foot">
          <a data-8b-placeholder="phone" className="m-link-2" href="tel:+441610000000">0161 000 0000</a>
          {" "}
          <a data-8b-placeholder="email" className="m-link-2" href="mailto:chairs@undertone.example">chairs@undertone.example</a>
        </div>
      </div>
    </header>
  );
}
