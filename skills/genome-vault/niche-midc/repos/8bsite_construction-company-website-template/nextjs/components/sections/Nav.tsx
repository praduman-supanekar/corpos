'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';

const CHAPTERS = [
  { href: '#opening', num: '01', label: 'Practice' },
  { href: '#services', num: '02', label: 'Services' },
  { href: '#survey', num: '03', label: 'Survey' },
  { href: '#work', num: '04', label: 'Work' },
  { href: '#materials', num: '05', label: 'Materials' },
  { href: '#process', num: '06', label: 'Order of work' },
  { href: '#promise', num: '07', label: 'Promise' },
  { href: '#crew', num: '08', label: 'Crew' },
  { href: '#reviews', num: '09', label: 'Reviews' },
  { href: '#faq', num: '10', label: 'Questions' },
  { href: '#contact', num: '11', label: 'Visit' }
];

const sectionList = () => [...document.querySelectorAll<HTMLElement>('main > section[data-8b-section]')];
const go = (target: HTMLElement) => target.scrollIntoView();

/** navigation: top bar: wordmark, current chapter with previous/next arrows, Book a visit, Index overlay */
export default function Nav() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [chapter, setChapter] = useState({ num: '01', label: '( Practice )' });
  const current = useRef(0);
  const openRef = useRef(false);
  const openButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const first = useRef(true);
  const refocus = useRef(false);

  // The chapter shown in the bar follows the section across the middle of the screen.
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const sections = sectionList();
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const i = sections.indexOf(entry.target as HTMLElement);
      current.current = i;
      const el = sections[i]?.querySelector('.chapter');
      if (!el) return;
      const n = el.querySelector('.chapter__num');
      const l = el.querySelector('.chapter__label');
      setChapter(prev => ({ num: n?.textContent ?? prev.num, label: l?.textContent ?? prev.label }));
    }), { rootMargin: '-50% 0px -50% 0px' });
    sections.forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  // The bar hides while scrolling down and returns on scrolling up.
  useEffect(() => {
    let lastY = window.scrollY, travel = 0;
    const onScroll = () => {
      const y = window.scrollY, delta = y - lastY;
      lastY = y;
      if (!delta || openRef.current) return;
      if (Math.sign(delta) !== Math.sign(travel)) travel = 0;
      travel += delta;
      if (y < 120 || travel < -32) setHidden(false);
      else if (travel > 32) setHidden(true);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // The index covers the page: stop the smooth wheel scrolling under it and move focus.
  useEffect(() => {
    openRef.current = open;
    if (first.current) { first.current = false; return; }
    if (open) {
      window.motionKit?.wheel?.stop();
      closeButton.current?.focus();
    } else {
      window.motionKit?.wheel?.start();
      if (refocus.current) openButton.current?.focus();
    }
  }, [open]);

  const openIndex = () => { setOpen(true); setHidden(false); };
  const close = (returnFocus = true) => { refocus.current = returnFocus; setOpen(false); };
  const step = (by: number) => {
    const sections = sectionList();
    const next = Math.min(sections.length - 1, Math.max(0, current.current + by));
    const target = sections[next];
    if (target) go(target);
  };
  const follow = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    const target = document.querySelector<HTMLElement>(href);
    if (!target) return;
    event.preventDefault();
    close(false);
    go(target);
  };

  return (
    <header id="nav" data-8b-section="navigation">
      <div className={hidden ? 'nav__bar is-hidden' : 'nav__bar'}>
        <a className="nav__brand" href="#opening">Ashlar Build</a>
        {" "}
        <div className="nav__mid">
          <p className="nav__chapter m-text-4">
            <span className="visually-hidden">Current chapter: </span>
            <span className="nav__num">{chapter.num}</span>
            <span className="nav__label">{chapter.label}</span>
          </p>
          <div className="nav__arrows">
            <button className="m-icon-btn" type="button" aria-label="Previous chapter" data-step="-1" onClick={() => step(-1)}>
              <svg className="m-icon-btn__icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 12H5M11 6l-6 6 6 6" />
              </svg>
            </button>
            {" "}
            <button className="m-icon-btn" type="button" aria-label="Next chapter" data-step="1" onClick={() => step(1)}>
              <svg className="m-icon-btn__icon" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 12h15M13 6l6 6-6 6" />
              </svg>
            </button>
          </div>
        </div>
        <nav className="nav__end" aria-label="Main">
          <a className="m-link nav__cta" href="#contact">Book a visit</a>
          {" "}
          <button className="m-btn-2 nav__index" type="button" aria-expanded={open} aria-controls="index" ref={openButton} onClick={openIndex}>
            <span className="m-btn-2__label">Index</span>
          </button>
        </nav>
      </div>
      <div className="index" id="index" role="dialog" aria-modal="true" aria-label="Index of chapters" hidden={!open} onKeyDown={event => { if (event.key === 'Escape') close(); }}>
        <div className="index__top">
          <span className="m-text-8">( Index )</span>
          {" "}
          <button className="m-icon-btn index__close" type="button" aria-label="Close index" ref={closeButton} onClick={() => close()}>
            <svg className="m-icon-btn__icon" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
        </div>
        <ol className="index__list" data-8b-items=":scope > li">
          {CHAPTERS.map(c => (
            <li key={c.href}>
              <a href={c.href} onClick={event => follow(event, c.href)}>
                <span className="index__num m-text-8">{c.num}</span>
                <span className="m-text-3">{c.label}</span>
              </a>
            </li>
          ))}
        </ol>
        <p className="index__foot m-text-8">( Brooklyn, NY ) · <a data-8b-placeholder="phone" className="m-link" href="tel:+17180000000">(718) 000-0000</a></p>
      </div>
    </header>
  );
}
