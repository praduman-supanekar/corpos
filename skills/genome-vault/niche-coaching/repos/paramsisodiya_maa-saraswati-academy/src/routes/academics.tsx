import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { PageShell, PageHero, Section, SectionHeader } from "@/components/site/PageShell";
import { BookOpen, Check, ArrowRight } from "lucide-react";
import scienceLab from "@/assets/science-lab.jpg";

export const Route = createFileRoute("/academics")({
  head: () => ({
    meta: [
      { title: "Academics — Maa Saraswati Academy" },
      { name: "description", content: "Primary, Middle and Senior Secondary curriculum at MSA — inquiry-led pedagogy under the CBSE framework, elevated for the world ahead." },
      { property: "og:title", content: "Academics at MSA" },
      { property: "og:url", content: "/academics" },
    ],
    links: [{ rel: "canonical", href: "/academics" }],
  }),
  component: Academics,
});

const WINGS = {
  primary: {
    label: "Primary Wing (Nur – Gr 5)",
    title: "Foundations laid with joy and rigour.",
    subjects: ["English & Hindi", "Mathematics", "Environmental Studies", "Coding (Gr 3+)", "Music, Dance, Theatre", "Physical Education"],
    pedagogy: "Inquiry-led, play-based learning rooted in phonics, number sense and storytelling. Small homerooms, two teachers per class.",
  },
  middle: {
    label: "Middle School (Gr 6 – 8)",
    title: "Where curiosity meets specialisation.",
    subjects: ["English, Hindi, Sanskrit/French", "Mathematics", "Sciences (Physics/Chem/Bio)", "Social Sciences", "Robotics & Design", "Sports Electives"],
    pedagogy: "Concept-based teaching aligned with CBSE 2025 framework. Project portfolios assessed alongside examinations.",
  },
  senior: {
    label: "Senior Secondary (Gr 9 – 12)",
    title: "University-grade rigour, school-grade care.",
    subjects: ["Science · PCM / PCB", "Commerce · Accountancy, Economics, BST", "Humanities · History, Psychology, Pol Sci", "Computer Science & AI", "Mathematics (Standard & Applied)", "Physical Education"],
    pedagogy: "AS-level partnerships, university counselling from Grade 9, research electives, internship programme in Grade 11.",
  },
} as const;

function Academics() {
  const [tab, setTab] = useState<keyof typeof WINGS>("primary");
  const w = WINGS[tab];

  return (
    <PageShell>
      <PageHero
        eyebrow="Academics"
        title="Curriculum, reimagined for the world ahead."
        subtitle="A CBSE foundation, an international outlook, and the discipline to take every student further than they thought possible."
        image={scienceLab}
      />

      <Section>
        <div className="container-luxury">
          <div className="flex flex-wrap gap-2 p-2 bg-pearl rounded-full max-w-3xl mx-auto">
            {(Object.keys(WINGS) as Array<keyof typeof WINGS>).map((k) => (
              <button
                key={k}
                onClick={() => setTab(k)}
                className={`flex-1 min-w-fit px-5 py-3 text-xs sm:text-sm font-display font-semibold tracking-wider uppercase rounded-full transition-all ${
                  tab === k ? "bg-primary text-white shadow-[var(--shadow-soft)]" : "text-muted-foreground hover:text-primary"
                }`}
              >
                {WINGS[k].label}
              </button>
            ))}
          </div>

          <div className="mt-12 grid lg:grid-cols-[1.2fr_1fr] gap-12 items-start">
            <div>
              <BookOpen className="h-10 w-10 text-gold" />
              <h2 className="mt-4 text-display text-3xl md:text-4xl text-primary">{w.title}</h2>
              <p className="mt-6 text-lg text-muted-foreground leading-relaxed">{w.pedagogy}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/admissions" className="btn-luxury">Apply for This Wing <ArrowRight className="h-4 w-4" /></Link>
              </div>
            </div>
            <div className="bg-pearl rounded-2xl p-8">
              <div className="text-eyebrow text-gold mb-4">Subjects & Streams</div>
              <ul className="space-y-3">
                {w.subjects.map((s) => (
                  <li key={s} className="flex items-start gap-3">
                    <Check className="h-4 w-4 text-emerald mt-1 shrink-0" />
                    <span className="text-foreground">{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Section>

      <Section className="bg-pearl">
        <div className="container-luxury">
          <SectionHeader eyebrow="Assessment" title="Measured, not tested." description="A balanced blend of formative portfolios, oral defences, and CBSE examinations." />
          <div className="mt-12 grid sm:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              { p: "40%", l: "Continuous Assessment" },
              { p: "20%", l: "Project & Portfolio" },
              { p: "40%", l: "Term Examinations" },
            ].map((x) => (
              <div key={x.l} className="text-center p-8 bg-card rounded-2xl border border-border">
                <div className="text-display text-5xl gradient-text-gold">{x.p}</div>
                <div className="text-sm text-muted-foreground mt-3">{x.l}</div>
              </div>
            ))}
          </div>
        </div>
      </Section>
    </PageShell>
  );
}
