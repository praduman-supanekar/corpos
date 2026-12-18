'use client';

import { useState } from 'react';

const PEOPLE = [
  { src: 'https://images.unsplash.com/photo-1679679811837-c28b2586f533?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8Mnx8Y29uc3RydWN0aW9uJTIwd29ya2VyJTIwcG9ydHJhaXR8ZW58MXwxfHx8MTc5MTM2NTg3OXww&ixlib=rb-4.1.0&auto=format&fit=crop&w=340&q=60', height: 2389, alt: 'Joe Brennan, smiling, in a grey work shirt', name: 'Joe Brennan', role: 'Site lead · 16 years' },
  { src: 'https://images.unsplash.com/photo-1649219025875-382701c15558?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8Nnx8YXJjaGl0ZWN0JTIwd29tYW4lMjBwb3J0cmFpdHxlbnwxfDF8fHwxNzkxMzY4MTA3fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=340&q=60', height: 2000, alt: 'Ines Varga standing by a window in a black and white portrait', name: 'Ines Varga', role: 'Surveyor and estimator · 9 years' },
  { src: 'https://images.unsplash.com/photo-1787672357797-f5fa35bb0d18?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8NXx8ZWxlY3RyaWNpYW4lMjBwb3J0cmFpdHxlbnwxfDF8fHwxNzkxMzY4MTA2fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=370&q=60', height: 2205, alt: 'Kwame Asante in a blue work uniform with his arms crossed', name: 'Kwame Asante', role: 'Electrician · 12 years' },
  { src: 'https://images.unsplash.com/photo-1660074127797-1c429fbb8cd6?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8M3x8ZWxlY3RyaWNpYW4lMjBwb3J0cmFpdHxlbnwxfDF8fHwxNzkxMzY4MTA2fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=340&q=60', height: 2400, alt: 'Rafael Ortiz in glasses and a high-visibility vest', name: 'Rafael Ortiz', role: 'Plumber · 8 years' },
  { src: 'https://images.unsplash.com/photo-1645564977352-10a805bbdc1b?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8MXx8ZWxlY3RyaWNpYW4lMjBwb3J0cmFpdHxlbnwxfDF8fHwxNzkxMzY4MTA2fDA&ixlib=rb-4.1.0&auto=format&fit=crop&w=340&q=60', height: 2400, alt: 'Mehmet Kaya in a dark jacket, smiling', name: 'Mehmet Kaya', role: 'Plasterer · 22 years' }
];

const MESSAGE = 'The crew has been shuffled.';

/** crew: team row: five portraits at varied heights with name and trade, Shuffle button */
export default function Crew() {
  const [order, setOrder] = useState(PEOPLE.map((_, i) => i));
  const [status, setStatus] = useState('');

  const shuffle = () => {
    const items = [...order];
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const a = items[i], b = items[j];
      if (a === undefined || b === undefined) continue;
      items[i] = b;
      items[j] = a;
    }
    setOrder(items);
    setStatus(MESSAGE);
  };

  return (
    <section id="crew" data-8b-section="crew" aria-labelledby="crew-title">
      <div className="crew__head l-grid">
        <h2 id="crew-title" className="m-text-3" data-8b-motion="rise" data-8b-enter="92%">The people who quote are the people on site</h2>
        <p className="crew__intro m-text-5"><span className="chapter m-text-8"><span className="chapter__num">08</span><span className="chapter__label">( Crew )</span></span>Fourteen of us, all on payroll. No subcontractor you have not met.</p>
        <div className="crew__tools">
          <span className="crew__status visually-hidden" role="status" aria-live="polite" data-message={MESSAGE}>{status}</span>
          {" "}
          <button className="m-btn-2 crew__shuffle" type="button" aria-controls="crew-row" onClick={shuffle}>
            <span className="m-btn-2__label">Shuffle</span>
          </button>
        </div>
      </div>
      <ul id="crew-row" className="crew__row" data-8b-items=":scope > li">
        {order.map(index => {
          const person = PEOPLE[index];
          if (!person) return null;
          return (
            <li className="person" key={index}>
              <figure>
                <div className="person__photo" data-8b-motion="frame">
                  <img src={person.src} width="1600" height={person.height} alt={person.alt} loading="lazy" />
                </div>
                <figcaption>
                  <span className="m-text-7">{person.name}</span>
                  <span className="m-text-8">{person.role}</span>
                </figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
