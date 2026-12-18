import type { CSSProperties } from 'react';

/** footer: address, hours, contacts and five links above a huge wordmark that widens as you scroll, then the legal line (animation: scene:footer) */
export default function Footer() {
  return (
    <footer id="footer" data-8b-section="footer">
      <div className="ft__top">
        <div className="ft__col">
          <p className="m-text-5 ft__label">Visit</p>
          <p className="m-text">1 Example Street<br />Edinburgh EH1 0ZZ</p>
        </div>
        <div className="ft__col">
          <p className="m-text-5 ft__label">Hours</p>
          <p className="m-text">Tue–Sat 10:00–17:30<br />Thursday until 19:00</p>
        </div>
        <div className="ft__col">
          <p className="m-text-5 ft__label">Talk</p>
          <p className="m-text ft__talk">
            <a data-8b-placeholder="phone" className="m-link" href="tel:+441310000000">0131 000 0000</a>
            <br />
            <a data-8b-placeholder="email" className="m-link" href="mailto:studio@oriel.example">studio@oriel.example</a>
          </p>
        </div>
        <nav className="ft__col ft__links" aria-label="Footer" data-8b-items=":scope > a">
          <a className="m-link" href="#pieces">What We Make</a>
          {" "}
          <a className="m-link" href="#bench">At The Bench</a>
          {" "}
          <a className="m-link" href="#stories">Remade Pieces</a>
          {" "}
          <a className="m-link" href="#care">Care &amp; Prices</a>
          {" "}
          <a className="m-link" href="#contact">Book A Visit</a>
        </nav>
      </div>
      <p className="ft__mark" style={{ '--len': "5" } as CSSProperties} aria-hidden="true">Oriel<span className="ft__dot" /></p>
      <div className="m-text-5 ft__legal">
        <span>© 2026 Oriel Goldsmiths Ltd. Registered in Scotland. · Design: <a href="https://8b.com/" style={{ color: "inherit" }} data-8b-credit="">8B</a></span>
        <a className="m-link" href="#opening">Back To The Top</a>
      </div>
    </footer>
  );
}
