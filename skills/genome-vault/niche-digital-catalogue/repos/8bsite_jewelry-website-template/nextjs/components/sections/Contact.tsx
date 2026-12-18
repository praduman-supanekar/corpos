import ContactForm from '@/components/ui/ContactForm';

/** contact: address, hours, phone and email as fused pills, a shop photo and a booking form */
export default function Contact() {
  return (
    <section id="contact" data-8b-section="contact">
      <div className="ct__info">
        <h2 className="m-text-2" data-8b-motion="voices"><span className="v-a">Come Round</span> <span className="v-b m-text-4">To Tanner's Wynd</span></h2>
        <p className="m-text">Valuations and first sittings are by appointment so the bench is free for you. Book below, or ring and we'll find a time.</p>
        <ul className="ct__facts" data-8b-items=":scope > li">
          <li className="m-fuse ct__fact" data-8b-motion="bud">
            <span className="m-fuse__orb" aria-hidden="true">
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M10 18s6-5.2 6-10a6 6 0 10-12 0c0 4.8 6 10 6 10z" />
                <circle cx="10" cy="8" r="2.2" />
              </svg>
            </span>
            <span className="m-fuse__neck" aria-hidden="true" />
            <span className="m-fuse__pill">1 Example Street, Edinburgh EH1 0ZZ</span>
          </li>
          <li className="m-fuse ct__fact" data-8b-motion="bud">
            <span className="m-fuse__orb" aria-hidden="true">
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="10" cy="10" r="7.5" />
                <path d="M10 5.5V10l3 2" />
              </svg>
            </span>
            <span className="m-fuse__neck" aria-hidden="true" />
            <span className="m-fuse__pill">Tue–Sat 10:00–17:30, Thu until 19:00</span>
          </li>
          <li className="m-fuse ct__fact" data-8b-motion="bud">
            <span className="m-fuse__orb" aria-hidden="true">
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M5 3h3l1.5 4-2 1.3a9 9 0 004.2 4.2L13 10.5l4 1.5v3a2 2 0 01-2 2A13 13 0 013 5a2 2 0 012-2z" />
              </svg>
            </span>
            <span className="m-fuse__neck" aria-hidden="true" />
            <span className="m-fuse__pill"><a data-8b-placeholder="phone" href="tel:+441310000000">0131 000 0000</a>&nbsp;·&nbsp;<a data-8b-placeholder="email" href="mailto:studio@oriel.example">Email us</a></span>
          </li>
        </ul>
        <figure className="m-photo ct__photo" data-8b-motion="round">
          <img src="https://images.unsplash.com/photo-1771964990519-1af926f25f31?ixid=M3w0Mzc5fDB8MXxzZWFyY2h8M3x8amV3ZWxyeSUyMHNob3AlMjBpbnRlcmlvcnxlbnwxfDB8fHwxNzkxNDA3ODE2fDA&amp;ixlib=rb-4.1.0&amp;auto=format&amp;fit=crop&amp;w=680&amp;q=60" alt="A visitor looking at glass cabinets of jewellery in a warmly lit studio" width="1600" height="1067" loading="lazy" />
        </figure>
      </div>
      <ContactForm />
    </section>
  );
}
