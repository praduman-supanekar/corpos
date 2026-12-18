import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, X, ChevronDown, Phone } from "lucide-react";
import crest from "@/assets/crest.png";

const NAV = [
  {
    label: "About",
    children: [
      { to: "/about", label: "Our Story" },
      { to: "/faculty", label: "Faculty" },
      { to: "/infrastructure", label: "Infrastructure" },
      { to: "/disclosures", label: "Mandatory Disclosures" },
    ],
  },
  {
    label: "Academics",
    children: [
      { to: "/academics", label: "Curriculum" },
      { to: "/admissions", label: "Admissions" },
      { to: "/fees", label: "Fee Structure" },
      { to: "/careers", label: "Careers" },
    ],
  },
  {
    label: "Campus",
    children: [
      { to: "/campus-life", label: "Campus Life" },
      { to: "/sports", label: "Sports" },
      { to: "/events", label: "Events" },
      { to: "/gallery", label: "Gallery" },
    ],
  },
  {
    label: "Achievements",
    children: [
      { to: "/achievements", label: "Student Achievements" },
      { to: "/alumni", label: "Alumni Success" },
      { to: "/news", label: "News & Blog" },
    ],
  },
  {
    label: "Portals",
    children: [
      { to: "/parent-portal", label: "Parent Portal" },
      { to: "/student-portal", label: "Student Portal" },
    ],
  },
] as const;

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-background/85 backdrop-blur-xl border-b border-border shadow-sm"
          : "bg-transparent"
      }`}
    >
      <div className="container-luxury flex h-20 items-center justify-between gap-6">
        <Link to="/" className="flex items-center gap-3 group">
          <img src={crest} alt="Maa Saraswati Academy crest" className="h-12 w-12 object-contain transition-transform group-hover:scale-105" width={48} height={48} />
          <div className="hidden sm:block leading-tight">
            <div className={`font-display font-extrabold tracking-tight text-lg ${scrolled ? "text-primary" : "text-white"}`}>
              MAA SARASWATI
            </div>
            <div className={`text-eyebrow text-[0.65rem] ${scrolled ? "text-gold" : "text-gold-soft"}`}>
              Academy · Est. 1985
            </div>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {NAV.map((group) => (
            <div
              key={group.label}
              className="relative"
              onMouseEnter={() => setOpenGroup(group.label)}
              onMouseLeave={() => setOpenGroup(null)}
            >
              <button
                className={`flex items-center gap-1 px-4 py-2 text-sm font-medium rounded-full transition-colors ${
                  scrolled
                    ? "text-foreground hover:text-primary hover:bg-accent"
                    : "text-white/90 hover:text-white hover:bg-white/10"
                }`}
              >
                {group.label}
                <ChevronDown className="h-3.5 w-3.5 opacity-70" />
              </button>
              {openGroup === group.label && (
                <div className="absolute left-1/2 top-full -translate-x-1/2 pt-3 min-w-56">
                  <div className="glass-panel rounded-2xl p-2 shadow-[var(--shadow-luxury)] animate-in fade-in slide-in-from-top-2 duration-200">
                    {group.children.map((c) => (
                      <Link
                        key={c.to}
                        to={c.to}
                        className="block px-4 py-2.5 text-sm rounded-xl text-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
                      >
                        {c.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
          <Link
            to="/contact"
            className={`px-4 py-2 text-sm font-medium rounded-full transition-colors ${
              scrolled ? "text-foreground hover:text-primary hover:bg-accent" : "text-white/90 hover:bg-white/10"
            }`}
          >
            Contact
          </Link>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <a href="tel:+911234567890" className={`flex items-center gap-2 text-sm font-medium ${scrolled ? "text-foreground" : "text-white/90"}`}>
            <Phone className="h-4 w-4" />
            <span className="hidden xl:inline">+91 12345 67890</span>
          </a>
          <Link to="/admissions" className="btn-luxury !py-2.5 !px-5 !text-xs">
            Apply Now
          </Link>
        </div>

        <button
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className={`lg:hidden p-2 rounded-full ${scrolled ? "text-foreground" : "text-white"}`}
          onClick={() => setMobileOpen((v) => !v)}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-background border-t border-border max-h-[calc(100vh-5rem)] overflow-y-auto">
          <div className="container-luxury py-6 space-y-4">
            {NAV.map((group) => (
              <div key={group.label}>
                <div className="text-eyebrow text-gold mb-2">{group.label}</div>
                <div className="grid grid-cols-2 gap-1">
                  {group.children.map((c) => (
                    <Link
                      key={c.to}
                      to={c.to}
                      onClick={() => setMobileOpen(false)}
                      className="px-3 py-2 text-sm text-foreground hover:bg-accent rounded-lg"
                    >
                      {c.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
            <Link to="/contact" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-sm font-medium border-t border-border pt-4">
              Contact Us
            </Link>
            <Link to="/admissions" onClick={() => setMobileOpen(false)} className="btn-luxury w-full justify-center">
              Apply for Admission
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
