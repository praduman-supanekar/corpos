import type { CSSProperties } from 'react';

/** footer: ink footer: portrait, links to nine sections, address, phone, email, Instagram and TikTok, a huge wordmark, copyright with the Design: 8B credit */
export default function Footer() {
  return (
    <footer id="footer" className="footer" data-8b-section="footer">
      <div className="footer__top">
        <figure className="footer__photo" data-8b-motion="tint">
          <img src="https://images.unsplash.com/photo-1633229032316-e9e88274e3fe?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8MzF8fGhhaXIlMjBzdHlsaXN0JTIwcG9ydHJhaXR8ZW58MXwxfHx8MTc5MTM4MTI2NXww&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=290&amp;q=60" width="1600" height="2225" alt="A woman flicking long wavy blonde hair in front of an orange wall" loading="lazy" />
        </figure>
        <nav className="footer__nav" aria-label="Footer">
          <ul>
            <li>
              <a className="m-link-2" href="#shades">Shades</a>
            </li>
            <li>
              <a className="m-link-2" href="#cut">Cuts</a>
            </li>
            <li>
              <a className="m-link-2" href="#consult">Consultation</a>
            </li>
            <li>
              <a className="m-link-2" href="#late">Late Thursdays</a>
            </li>
            <li>
              <a className="m-link-2" href="#chairs">Chairs</a>
            </li>
            <li>
              <a className="m-link-2" href="#transform">Transformations</a>
            </li>
            <li>
              <a className="m-link-2" href="#prices">Prices</a>
            </li>
            <li>
              <a className="m-link-2" href="#care">Aftercare</a>
            </li>
            <li>
              <a className="m-link-2" href="#contact">Book a chair</a>
            </li>
          </ul>
        </nav>
        <address className="footer__contact">
          <p className="m-text">Unit 1, 1 Example Street, Manchester M1 0ZZ</p>
          {" "}
          <a data-8b-placeholder="phone" className="m-link-2" href="tel:+441610000000">0161 000 0000</a>
          {" "}
          <a data-8b-placeholder="email" className="m-link-2" href="mailto:chairs@undertone.example">chairs@undertone.example</a>
          {" "}
          <a data-8b-placeholder="social" className="m-link-2" href="https://www.instagram.com/">Instagram</a>
          {" "}
          <a data-8b-placeholder="social" className="m-link-2" href="https://www.tiktok.com/">TikTok</a>
        </address>
      </div>
      <p className="m-text-2 footer__mark" aria-hidden="true" style={{ '--len': "9" } as CSSProperties}>Undertone</p>
      <div className="footer__base">
        <p className="m-text-3">© 2026 Undertone Studio Ltd · Design: <a href="https://8b.com/" style={{ color: "inherit" }} data-8b-credit="">8B</a> · Cut &amp; colour, Manchester</p>
        {" "}
        <a className="m-link-2" href="#opening">Back to the top</a>
      </div>
    </footer>
  );
}
