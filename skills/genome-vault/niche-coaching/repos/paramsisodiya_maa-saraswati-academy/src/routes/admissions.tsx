import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell, PageHero, Section, SectionHeader } from "@/components/site/PageShell";
import { ArrowRight, Calendar, FileCheck2, GraduationCap, HelpCircle, Sparkles } from "lucide-react";
import campus from "@/assets/hero-campus.jpg";

export const Route = createFileRoute("/admissions")({
  head: () => ({
    meta: [
      { title: "Admissions 2026–27 — Maa Saraswati Academy" },
      { name: "description", content: "Apply to Maa Saraswati Academy for 2026–27. Eligibility, dates, documents, scholarships, and the online application portal." },
      { property: "og:title", content: "Admissions — MSA" },
      { property: "og:url", content: "/admissions" },
    ],
    links: [{ rel: "canonical", href: "/admissions" }],
  }),
  component: Admissions,
});

const STEPS = [
  { n: "01", t: "Online Enquiry", d: "Submit the enquiry form and receive a curated information pack within 48 hours." },
  { n: "02", t: "Application", d: "Complete the formal application with academic records and a parent statement." },
  { n: "03", t: "Assessment & Visit", d: "Student interaction, a family campus visit, and (Gr 6+) a written assessment." },
  { n: "04", t: "Offer & Enrolment", d: "Offer letters issued within 10 working days. Reserve the seat with first instalment." },
];

const DATES = [
  { d: "01 Oct 2025", e: "Applications open" },
  { d: "15 Dec 2025", e: "Round 1 deadline (priority)" },
  { d: "20 Jan 2026", e: "Round 1 offers issued" },
  { d: "31 Mar 2026", e: "Round 2 deadline" },
  { d: "15 Apr 2026", e: "Round 2 offers issued" },
];

const DOCS = ["Birth certificate", "Last 2 years' report cards", "Transfer certificate (if applicable)", "Aadhaar / passport copy", "Parent ID & address proof", "Two recent photographs"];

const FAQ = [
  { q: "What is the age criterion for Nursery?", a: "The child should be between 3 years and 4 years as on 31 March 2026." },
  { q: "Are scholarships available?", a: "Yes. Up to 100% tuition scholarships are awarded on merit and need. Application opens with the main form." },
  { q: "Is there an entrance test for Grade 1?", a: "No formal test. We hold a short interaction with the child and parents." },
  { q: "Can my child join mid-session?", a: "Lateral entries are considered subject to seat availability and a placement assessment." },
];

function Admissions() {
  return (
    <PageShell>
      <PageHero
        eyebrow="Admissions 2026 – 27"
        title="Begin a story we will write together."
        subtitle="Limited seats from Nursery through Grade 11. Merit and need-based scholarships available."
        image={campus}
      />

      <Section>
        <div className="container-luxury">
          <SectionHeader eyebrow="The Journey" title="A clear, considered process — in four steps." />
          <div className="mt-16 grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map((s) => (
              <div key={s.n} className="relative p-8 bg-card rounded-2xl border border-border hover:border-gold/40 transition-colors">
                <div className="text-display text-5xl gradient-text-gold">{s.n}</div>
                <h3 className="mt-4 font-display font-bold text-lg text-primary">{s.t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section className="bg-pearl">
        <div className="container-luxury grid lg:grid-cols-2 gap-12">
          <div className="bg-card rounded-2xl p-8 border border-border">
            <Calendar className="h-8 w-8 text-gold" />
            <h3 className="mt-4 font-display font-bold text-2xl text-primary">Key Dates</h3>
            <ul className="mt-6 divide-y divide-border">
              {DATES.map((d) => (
                <li key={d.e} className="py-3 flex items-center justify-between gap-4">
                  <span className="text-sm font-display font-semibold text-primary">{d.d}</span>
                  <span className="text-sm text-muted-foreground text-right">{d.e}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-card rounded-2xl p-8 border border-border">
            <FileCheck2 className="h-8 w-8 text-gold" />
            <h3 className="mt-4 font-display font-bold text-2xl text-primary">Documents Required</h3>
            <ul className="mt-6 grid grid-cols-1 gap-2.5 text-sm">
              {DOCS.map((d) => <li key={d} className="text-foreground">• {d}</li>)}
            </ul>
          </div>
        </div>
      </Section>

      <Section>
        <div className="container-luxury">
          <div className="relative overflow-hidden rounded-3xl bg-[var(--gradient-hero)] p-12 md:p-16 text-white grid lg:grid-cols-[2fr_1fr] gap-10 items-center">
            <div>
              <Sparkles className="h-8 w-8 text-gold" />
              <h3 className="mt-4 text-display text-3xl md:text-4xl">Saraswati Merit Scholarships</h3>
              <p className="mt-4 text-white/80 max-w-xl">
                Each year, MSA awards 25 full and 60 partial scholarships covering tuition,
                materials and uniform. Open to students entering Grades 6, 9 and 11.
              </p>
            </div>
            <Link to="/contact" className="btn-luxury justify-self-start lg:justify-self-end">Request Eligibility <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </Section>

      <Section className="bg-pearl">
        <div className="container-luxury">
          <SectionHeader eyebrow="Enquiry Form" title="Send us a note. We respond within 24 hours." />
          <form className="mt-12 max-w-3xl mx-auto grid sm:grid-cols-2 gap-5">
            {[
              { l: "Parent's Name", t: "text" },
              { l: "Phone", t: "tel" },
              { l: "Email", t: "email" },
              { l: "Student's Name", t: "text" },
              { l: "Applying for Grade", t: "text" },
              { l: "Preferred Visit Date", t: "date" },
            ].map((f) => (
              <label key={f.l} className="block sm:col-span-1">
                <span className="text-eyebrow text-primary">{f.l}</span>
                <input type={f.t} className="mt-2 w-full bg-card border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-gold" />
              </label>
            ))}
            <label className="block sm:col-span-2">
              <span className="text-eyebrow text-primary">Message</span>
              <textarea rows={4} className="mt-2 w-full bg-card border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-gold" />
            </label>
            <button type="button" className="btn-luxury sm:col-span-2 justify-self-start">
              <GraduationCap className="h-4 w-4" /> Submit Enquiry
            </button>
          </form>
        </div>
      </Section>

      <Section>
        <div className="container-luxury">
          <SectionHeader eyebrow="FAQ" title="Questions, answered." />
          <div className="mt-12 max-w-3xl mx-auto space-y-3">
            {FAQ.map((f) => (
              <details key={f.q} className="group p-6 rounded-2xl bg-card border border-border open:border-gold/40">
                <summary className="cursor-pointer list-none flex items-start justify-between gap-4 font-display font-bold text-primary">
                  <span className="flex items-start gap-3"><HelpCircle className="h-5 w-5 text-gold mt-0.5 shrink-0" />{f.q}</span>
                  <span className="text-gold group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="mt-4 text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </Section>
    </PageShell>
  );
}
