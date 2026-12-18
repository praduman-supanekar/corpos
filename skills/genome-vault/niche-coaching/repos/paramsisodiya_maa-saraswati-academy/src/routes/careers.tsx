import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero, Section } from "@/components/site/PageShell";
import { MapPin, Briefcase, ArrowRight } from "lucide-react";
import campus from "@/assets/campus-architecture.jpg";

export const Route = createFileRoute("/careers")({
  head: () => ({
    meta: [
      { title: "Careers — Maa Saraswati Academy" },
      { name: "description", content: "Join our faculty. Open positions across academics, administration and the Innovation Centre." },
      { property: "og:url", content: "/careers" },
    ],
    links: [{ rel: "canonical", href: "/careers" }],
  }),
  component: Careers,
});

const JOBS = [
  { t: "Head of Mathematics (Senior Wing)", l: "On-campus, Delhi", d: "Full-time", e: "10+ years experience, M.Sc./Ph.D. preferred." },
  { t: "Physics Faculty (Grade 11–12)", l: "On-campus, Delhi", d: "Full-time", e: "CBSE experience, B.Ed. preferred." },
  { t: "Robotics Coach (Innovation Centre)", l: "On-campus, Delhi", d: "Full-time", e: "Experience leading FTC/FRC teams." },
  { t: "Counsellor, Senior Wing", l: "On-campus, Delhi", d: "Full-time", e: "M.A. Psychology, RCI registration." },
  { t: "Admissions Manager", l: "On-campus, Delhi", d: "Full-time", e: "Education sector or hospitality background." },
];

function Careers() {
  return (
    <PageShell>
      <PageHero eyebrow="Careers" title="Teach where teaching is taken seriously." subtitle="Join a faculty supported by mentorship, sabbaticals and ongoing training through our Teaching Academy." image={campus} />

      <Section>
        <div className="container-luxury space-y-4">
          {JOBS.map((j) => (
            <article key={j.t} className="p-8 rounded-2xl border border-border bg-card grid lg:grid-cols-[1.5fr_1fr_auto] gap-6 items-center hover:border-gold/40 transition-colors">
              <div>
                <h3 className="font-display font-bold text-xl text-primary">{j.t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{j.e}</p>
              </div>
              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-gold" />{j.l}</span>
                <span className="flex items-center gap-2"><Briefcase className="h-4 w-4 text-gold" />{j.d}</span>
              </div>
              <button className="btn-luxury !py-3 !px-5 !text-xs justify-self-start lg:justify-self-end">Apply <ArrowRight className="h-3.5 w-3.5" /></button>
            </article>
          ))}
        </div>
      </Section>
    </PageShell>
  );
}
