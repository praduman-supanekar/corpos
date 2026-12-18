import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell, PageHero, Section, SectionHeader } from "@/components/site/PageShell";
import { ArrowRight, Compass, Heart, Lightbulb, ShieldCheck, Award, Crown } from "lucide-react";
import campusArch from "@/assets/campus-architecture.jpg";
import principal from "@/assets/principal.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Maa Saraswati Academy" },
      { name: "description", content: "Four decades of academic legacy, our vision, mission, leadership and the principles that guide every classroom at MSA." },
      { property: "og:title", content: "About Maa Saraswati Academy" },
      { property: "og:url", content: "/about" },
    ],
    links: [{ rel: "canonical", href: "/about" }],
  }),
  component: About,
});

const TIMELINE = [
  { year: "1985", title: "Founded", body: "Doors opened with 47 students and 6 faculty in a single sandstone wing." },
  { year: "1994", title: "Senior Wing", body: "CBSE Class XII curriculum introduced; first batch sent to IITs and AIIMS." },
  { year: "2003", title: "STEM Atelier", body: "Six purpose-built laboratories and the Heritage Library inaugurated." },
  { year: "2012", title: "Global Programme", body: "Partnerships with 12 schools across UK, Singapore, Japan and Canada." },
  { year: "2020", title: "Digital Pivot", body: "Pioneered hybrid pedagogy across grades during the pandemic." },
  { year: "2024", title: "Innovation Centre", body: "Robotics, AI, and design-thinking studios open to students from Grade 4." },
];

const VALUES = [
  { icon: Compass, title: "Curiosity", body: "We treat questions as more valuable than answers." },
  { icon: Heart, title: "Compassion", body: "Empathy is taught as deliberately as algebra." },
  { icon: Lightbulb, title: "Craft", body: "Mastery is a daily practice, not a moment." },
  { icon: ShieldCheck, title: "Character", body: "Integrity precedes achievement, always." },
];

const LEADERS = [
  { name: "Dr. Suresh Kapoor", role: "Principal", img: principal },
  { name: "Mrs. Anjali Rao", role: "Vice Principal — Academics", img: principal },
  { name: "Dr. Pradeep Iyer", role: "Vice Principal — Pastoral", img: principal },
  { name: "Mr. Ravi Krishnan", role: "Director of Innovation", img: principal },
];

function About() {
  return (
    <PageShell>
      <PageHero
        eyebrow="About the Academy"
        title="A story written one student at a time."
        subtitle="Since 1985, we have built something rare — a school where heritage and ambition share the same lawn."
        image={campusArch}
      />

      <Section>
        <div className="container-luxury grid lg:grid-cols-2 gap-16">
          <div>
            <div className="text-eyebrow text-gold mb-4">Our Vision</div>
            <h2 className="text-display text-3xl md:text-4xl text-primary">To raise a generation that thinks deeply, acts kindly and leads quietly.</h2>
          </div>
          <div>
            <div className="text-eyebrow text-gold mb-4">Our Mission</div>
            <p className="text-lg text-muted-foreground leading-relaxed">
              We offer a rigorous, joyful and ethically grounded education that prepares
              every student — without exception — to flourish in the world they will inherit
              and to improve the one they leave behind.
            </p>
          </div>
        </div>
      </Section>

      <Section className="bg-pearl">
        <div className="container-luxury">
          <SectionHeader eyebrow="Four Decades" title="A timeline of becoming." />
          <div className="mt-16 relative">
            <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-px bg-gold/30 hidden md:block" />
            <div className="space-y-12">
              {TIMELINE.map((t, i) => (
                <div key={t.year} className={`grid md:grid-cols-2 gap-8 items-center ${i % 2 ? "md:[direction:rtl]" : ""}`}>
                  <div className="md:[direction:ltr]">
                    <div className="bg-card border border-border rounded-2xl p-8 shadow-[var(--shadow-soft)]">
                      <div className="text-display text-4xl gradient-text-gold">{t.year}</div>
                      <h3 className="mt-3 font-display font-bold text-xl text-primary">{t.title}</h3>
                      <p className="mt-2 text-muted-foreground">{t.body}</p>
                    </div>
                  </div>
                  <div />
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Section>
        <div className="container-luxury">
          <SectionHeader eyebrow="Values" title="Four words. Forty years." />
          <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {VALUES.map((v) => (
              <div key={v.title} className="p-8 rounded-2xl bg-card border border-border">
                <v.icon className="h-8 w-8 text-gold mb-4" />
                <h3 className="font-display font-bold text-xl text-primary">{v.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{v.body}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section className="bg-pearl">
        <div className="container-luxury">
          <SectionHeader eyebrow="Leadership" title="The people who steward this school." />
          <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {LEADERS.map((l) => (
              <div key={l.name} className="group">
                <div className="aspect-[3/4] overflow-hidden rounded-2xl">
                  <img src={l.img} alt={l.name} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700" loading="lazy" />
                </div>
                <h3 className="mt-4 font-display font-bold text-primary">{l.name}</h3>
                <div className="text-sm text-muted-foreground">{l.role}</div>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section>
        <div className="container-luxury">
          <SectionHeader eyebrow="Recognition" title="Awards & affiliations." />
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Crown, t: "Top 15 Day School (India)", s: "Education World, 2019–2024" },
              { icon: Award, t: "CBSE Affiliation", s: "Senior Secondary · Code 230187" },
              { icon: ShieldCheck, t: "Cambridge Assessment Partner", s: "Cambridge English & International" },
            ].map((a) => (
              <div key={a.t} className="p-8 rounded-2xl border border-border bg-card">
                <a.icon className="h-8 w-8 text-gold mb-4" />
                <h3 className="font-display font-bold text-primary">{a.t}</h3>
                <div className="text-sm text-muted-foreground mt-1">{a.s}</div>
              </div>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link to="/admissions" className="btn-luxury">Begin Admissions <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </Section>
    </PageShell>
  );
}
