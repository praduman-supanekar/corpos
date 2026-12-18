/** footer: black footer: big back-to-top link, address, contacts, section links, licence line, copyright and the Design: 8B credit */
export default function Footer() {
  return (
    <footer id="footer" data-8b-section="footer">
      <a className="footer__top m-link m-text-2" href="#opening" data-8b-motion="rise" data-8b-enter="92%">Back to 01 Practice ↑</a>
      {" "}
      <div className="footer__cols l-grid">
        <div className="footer__col">
          <p className="m-text-7">Ashlar Build</p>
          <p className="m-text">100 Example Street<br />Brooklyn, NY 11217</p>
        </div>
        <div className="footer__col">
          <p className="m-text-4">Talk to us</p>
          <ul className="m-text">
            <li>
              <a data-8b-placeholder="phone" className="m-link" href="tel:+17180000000">(718) 000-0000</a>
            </li>
            <li>
              <a data-8b-placeholder="email" className="m-link" href="mailto:hello@ashlarbuild.example">hello@ashlarbuild.example</a>
            </li>
          </ul>
        </div>
        <div className="footer__col">
          <p className="m-text-4">Chapters</p>
          <ul className="m-text">
            <li>
              <a className="m-link" href="#services">Services</a>
            </li>
            <li>
              <a className="m-link" href="#work">Work</a>
            </li>
            <li>
              <a className="m-link" href="#process">Order of work</a>
            </li>
            <li>
              <a className="m-link" href="#faq">Questions</a>
            </li>
          </ul>
        </div>
        <div className="footer__col">
          <p className="m-text-4">Elsewhere</p>
          <ul className="m-text">
            <li>
              <a data-8b-placeholder="social" className="m-link" href="https://www.instagram.com/">Instagram</a>
            </li>
            <li>
              <a data-8b-placeholder="social" className="m-link" href="https://www.houzz.com/">Houzz</a>
            </li>
          </ul>
        </div>
      </div>
      <div className="footer__legal m-text-4">
        <p>Licensed home improvement contractor, NYC license 0000000. Insured to $2,000,000.</p>
        <p>© 2026 Ashlar Build LLC · Design: <a href="https://8b.com/" style={{ color: "inherit" }} data-8b-credit="">8B</a></p>
      </div>
    </footer>
  );
}
