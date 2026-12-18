import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero, Section, SectionHeader } from "@/components/site/PageShell";
import { Award, Medal, Star } from "lucide-react";
import students from "@/assets/students-collab.jpg";

export const Route = createFileRoute("/achievements")({
  head: () => ({
    meta: [
      { title: "Student Achievements — Maa Saraswati Academy" },
      { name: "description", content: "Olympiad medallists, board toppers, national champions — a record of what our students go on to do." },
      { property: "og:url", content: "/achievements" },
    ],
    links: [{ rel: "canonical", href: "/achievements" }],
  }),
  component: Achievements,
});

const ACADEMIC = [
  { n: "Aanya Verma", a: "Gold, International Maths Olympiad 2024" },
  { n: "Karthik Iyer", a: "AIR 12, JEE Advanced 2024" },
  { n: "Riya Singh", a: "AIIMS — All India Rank 9 (2024)" },
  { n: "Devansh Mehta", a: "Perfect 100 percentile, CAT 2023 alumnus" },
  { n: "Saanvi Rao", a: "Gold, National Science Olympiad" },
  { n: "Aryan Kapoor", a: "Cambridge English Top in India" },
];

const STATS = [
  { v: "240+", l: "National Awards (2019–24)" },
  { v: "98%", l: "University Placement" },
  { v: "65+", l: "Board Toppers (since 2010)" },
  { v: "36", l: "Countries — Alumni in residence" },
];

function Achievements() {
  return (
    <PageShell>
      <PageHero eyebrow="Honours" title="Records, set quietly. Then often." subtitle="Achievement is a habit at MSA. Here is some recent evidence." image={students} />

      <Section>
        <div className="container-luxury grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {STATS.map((s) => (
            <div key={s.l} className="text-center p-8 rounded-2xl bg-card border border-border">
              <div className="text-display text-5xl gradient-text-gold">{s.v}</div>
              <div className="text-sm text-muted-foreground mt-3">{s.l}</div>
            </div>
          ))}
        </div>
      </Section>

      <Section className="bg-pearl">
        <div className="container-luxury">
          <SectionHeader eyebrow="Recent Honour Roll" title="A few of the many." />
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {ACADEMIC.map((a, i) => (
              <article key={a.n} className="p-8 rounded-2xl bg-card border border-border">
                {[Award, Medal, Star][i % 3] && (() => { const I = [Award, Medal, Star][i % 3]; return <I className="h-7 w-7 text-gold mb-4" />; })()}
                <h3 className="font-display font-bold text-primary">{a.n}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{a.a}</p>
              </article>
            ))}
          </div>
        </div>
      </Section>
    </PageShell>
  );
}
