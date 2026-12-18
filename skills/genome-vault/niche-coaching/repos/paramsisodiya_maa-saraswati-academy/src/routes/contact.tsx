import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero, Section, SectionHeader } from "@/components/site/PageShell";
import { Mail, MapPin, Phone, Clock, Facebook, Instagram, Linkedin, Youtube, Send } from "lucide-react";
import campus from "@/assets/campus-architecture.jpg";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Maa Saraswati Academy" },
      { name: "description", content: "Visit us, call us, or send a note. We respond to all enquiries within 24 hours." },
      { property: "og:url", content: "/contact" },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
  }),
  component: Contact,
});

function Contact() {
  return (
    <PageShell>
      <PageHero eyebrow="Contact" title="Come visit. Or just write." subtitle="The gates are always open between 8 AM and 5 PM. So is our inbox." image={campus} />

      <Section>
        <div className="container-luxury grid lg:grid-cols-[1.2fr_1fr] gap-12">
          <form className="bg-card rounded-2xl p-8 lg:p-10 border border-border shadow-[var(--shadow-soft)]">
            <SectionHeader eyebrow="Send a Message" title="We'd love to hear from you." align="left" />
            <div className="mt-10 grid sm:grid-cols-2 gap-5">
              {[
                { l: "Your Name", t: "text" },
                { l: "Email", t: "email" },
                { l: "Phone", t: "tel" },
                { l: "Subject", t: "text" },
              ].map((f) => (
                <label key={f.l} className="block">
                  <span className="text-eyebrow text-primary">{f.l}</span>
                  <input type={f.t} className="mt-2 w-full bg-pearl border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-gold" />
                </label>
              ))}
              <label className="block sm:col-span-2">
                <span className="text-eyebrow text-primary">Message</span>
                <textarea rows={5} className="mt-2 w-full bg-pearl border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-gold" />
              </label>
              <button type="button" className="btn-luxury sm:col-span-2 justify-self-start">
                <Send className="h-4 w-4" /> Send Message
              </button>
            </div>
          </form>

          <div className="space-y-6">
            <div className="bg-[var(--gradient-hero)] text-white rounded-2xl p-8 shadow-[var(--shadow-luxury)]">
              <h3 className="text-display text-2xl">The Academy</h3>
              <div className="mt-6 space-y-4 text-sm">
                <div className="flex gap-3"><MapPin className="h-5 w-5 text-gold shrink-0 mt-0.5" /><span>14 Saraswati Marg, Civil Lines<br />New Delhi 110054, India</span></div>
                <div className="flex gap-3"><Phone className="h-5 w-5 text-gold shrink-0 mt-0.5" /><span>+91 12345 67890<br />+91 11 2345 6789</span></div>
                <div className="flex gap-3"><Mail className="h-5 w-5 text-gold shrink-0 mt-0.5" /><span>admissions@maasaraswati.edu.in<br />office@maasaraswati.edu.in</span></div>
                <div className="flex gap-3"><Clock className="h-5 w-5 text-gold shrink-0 mt-0.5" /><span>Mon – Sat · 8:00 AM to 5:00 PM</span></div>
              </div>
              <div className="mt-8 flex gap-3">
                {[Facebook, Instagram, Youtube, Linkedin].map((I, i) => (
                  <a key={i} href="#" aria-label="Social" className="h-10 w-10 grid place-items-center rounded-full border border-white/20 hover:border-gold hover:text-gold"><I className="h-4 w-4" /></a>
                ))}
              </div>
            </div>

            <div className="rounded-2xl overflow-hidden border border-border h-72">
              <iframe
                title="Campus location"
                src="https://www.openstreetmap.org/export/embed.html?bbox=77.21%2C28.67%2C77.24%2C28.69&layer=mapnik"
                className="w-full h-full"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </Section>
    </PageShell>
  );
}
