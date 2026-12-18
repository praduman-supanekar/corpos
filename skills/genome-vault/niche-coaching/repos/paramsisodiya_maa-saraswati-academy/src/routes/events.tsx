import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell, PageHero, Section } from "@/components/site/PageShell";
import { ArrowRight, CalendarDays } from "lucide-react";
import campus from "@/assets/campus-architecture.jpg";

export const Route = createFileRoute("/events")({
  head: () => ({
    meta: [
      { title: "Events — Maa Saraswati Academy" },
      { name: "description", content: "Upcoming festivals, conferences, exhibitions and signature events at Maa Saraswati Academy." },
      { property: "og:url", content: "/events" },
    ],
    links: [{ rel: "canonical", href: "/events" }],
  }),
  component: Events,
});

const EVENTS = [
  { date: "12 OCT 2025", time: "10:00 AM", t: "Founders' Day Convocation", d: "Annual address by the Chairperson and felicitation of national-level achievers.", tag: "Signature" },
  { date: "24 OCT 2025", time: "4:00 PM", t: "TEDx MaaSaraswati", d: "Student-led ideas worth spreading. Theme: 'The Long Now.'", tag: "Conference" },
  { date: "08 NOV 2025", time: "9:00 AM", t: "International Robotics Open", d: "28 schools across India and SE Asia. Three days, three categories.", tag: "Sport" },
  { date: "21 NOV 2025", time: "6:30 PM", t: "Winter Music Concert", d: "Orchestra, chamber and choir — in the Heritage Auditorium.", tag: "Arts" },
  { date: "14 DEC 2025", time: "9:00 AM", t: "Sports Day", d: "All four houses on the main ground. Open to families.", tag: "Sport" },
  { date: "10 JAN 2026", time: "10:00 AM", t: "Open House — Admissions", d: "Tour the campus and meet faculty across all wings.", tag: "Admissions" },
];

function Events() {
  return (
    <PageShell>
      <PageHero eyebrow="Calendar" title="Six events worth coming back for." subtitle="The Maa Saraswati Academy calendar, this term and the next." image={campus} />

      <Section>
        <div className="container-luxury space-y-4">
          {EVENTS.map((e) => (
            <article key={e.t} className="grid lg:grid-cols-[200px_1fr_auto] gap-6 items-center p-8 rounded-2xl bg-card border border-border hover:border-gold/40 transition-colors">
              <div className="flex items-center gap-4">
                <CalendarDays className="h-8 w-8 text-gold shrink-0" />
                <div>
                  <div className="text-eyebrow text-primary">{e.date}</div>
                  <div className="text-sm text-muted-foreground mt-1">{e.time}</div>
                </div>
              </div>
              <div>
                <div className="text-xs text-gold uppercase tracking-widest font-display font-semibold">{e.tag}</div>
                <h3 className="mt-1 font-display font-bold text-xl text-primary">{e.t}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{e.d}</p>
              </div>
              <Link to="/contact" className="btn-luxury !py-3 !px-5 !text-xs justify-self-start lg:justify-self-end">RSVP <ArrowRight className="h-3.5 w-3.5" /></Link>
            </article>
          ))}
        </div>
      </Section>
    </PageShell>
  );
}
