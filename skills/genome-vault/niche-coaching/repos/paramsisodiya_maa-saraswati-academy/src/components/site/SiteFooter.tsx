import { Link } from "@tanstack/react-router";
import { Mail, MapPin, Phone, Facebook, Instagram, Youtube, Linkedin } from "lucide-react";
import crest from "@/assets/crest.png";

const COLUMNS = [
  {
    title: "Academics",
    links: [
      { to: "/academics", label: "Curriculum" },
      { to: "/admissions", label: "Admissions" },
      { to: "/fees", label: "Fee Structure" },
      { to: "/faculty", label: "Faculty" },
    ],
  },
  {
    title: "Campus",
    links: [
      { to: "/campus-life", label: "Campus Life" },
      { to: "/infrastructure", label: "Infrastructure" },
      { to: "/sports", label: "Sports" },
      { to: "/gallery", label: "Gallery" },
    ],
  },
  {
    title: "Community",
    links: [
      { to: "/achievements", label: "Achievements" },
      { to: "/alumni", label: "Alumni" },
      { to: "/events", label: "Events" },
      { to: "/news", label: "News" },
    ],
  },
  {
    title: "Institution",
    links: [
      { to: "/about", label: "About" },
      { to: "/careers", label: "Careers" },
      { to: "/disclosures", label: "Disclosures" },
      { to: "/contact", label: "Contact" },
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="bg-[var(--color-primary-deep)] text-white/80">
      <div className="container-luxury py-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_2fr]">
          <div>
            <Link to="/" className="flex items-center gap-3">
              <img src={crest} alt="" className="h-14 w-14" width={56} height={56} loading="lazy" />
              <div>
                <div className="font-display font-extrabold text-xl text-white">MAA SARASWATI</div>
                <div className="text-eyebrow text-[0.65rem] text-gold">Academy · Est. 1985</div>
              </div>
            </Link>
            <p className="mt-6 text-sm leading-relaxed max-w-md">
              Four decades of nurturing minds, character and futures. A CBSE-affiliated
              institution where heritage meets innovation, and every learner is empowered
              to lead with purpose.
            </p>
            <div className="mt-8 space-y-3 text-sm">
              <div className="flex items-start gap-3"><MapPin className="h-4 w-4 mt-0.5 text-gold shrink-0" /><span>14 Saraswati Marg, Civil Lines, New Delhi 110054</span></div>
              <div className="flex items-center gap-3"><Phone className="h-4 w-4 text-gold shrink-0" /><a href="tel:+911234567890">+91 12345 67890</a></div>
              <div className="flex items-center gap-3"><Mail className="h-4 w-4 text-gold shrink-0" /><a href="mailto:admissions@maasaraswati.edu.in">admissions@maasaraswati.edu.in</a></div>
            </div>
            <div className="mt-8 flex gap-3">
              {[Facebook, Instagram, Youtube, Linkedin].map((Icon, i) => (
                <a key={i} href="#" aria-label="Social" className="h-10 w-10 grid place-items-center rounded-full border border-white/15 hover:border-gold hover:text-gold transition-colors">
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <div className="text-eyebrow text-gold mb-4">{col.title}</div>
                <ul className="space-y-2.5 text-sm">
                  {col.links.map((l) => (
                    <li key={l.to}>
                      <Link to={l.to} className="hover:text-white transition-colors">{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-white/10 flex flex-col sm:flex-row gap-4 items-center justify-between text-xs text-white/60">
          <div>© {new Date().getFullYear()} Maa Saraswati Academy. All rights reserved.</div>
          <div className="flex gap-6">
            <Link to="/disclosures">Disclosures</Link>
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
