import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageShell, PageHero, Section } from "@/components/site/PageShell";
import principal from "@/assets/principal.jpg";

export const Route = createFileRoute("/faculty")({
  head: () => ({
    meta: [
      { title: "Faculty — Maa Saraswati Academy" },
      { name: "description", content: "Meet the educators at MSA — qualified, mentored and deeply committed to every student in their care." },
      { property: "og:url", content: "/faculty" },
    ],
    links: [{ rel: "canonical", href: "/faculty" }],
  }),
  component: Faculty,
});

const DEPARTMENTS = ["All", "Sciences", "Humanities", "Mathematics", "Languages", "Arts", "Sports"];

const FACULTY = [
  { name: "Dr. Meera Kapoor", role: "Head, Physics", dept: "Sciences", deg: "Ph.D., IISc Bengaluru" },
  { name: "Mr. Aniket Sharma", role: "Head, Mathematics", dept: "Mathematics", deg: "M.Sc., DU · 22 yrs" },
  { name: "Ms. Pia Banerjee", role: "Head, English Literature", dept: "Languages", deg: "M.A., JNU · Cambridge CELTA" },
  { name: "Mr. Ravi Krishnan", role: "Director, Innovation", dept: "Sciences", deg: "M.Tech, IIT Bombay" },
  { name: "Dr. Anika Verma", role: "Head, Chemistry", dept: "Sciences", deg: "Ph.D., University of Edinburgh" },
  { name: "Mr. Vikram Joshi", role: "Head, History", dept: "Humanities", deg: "M.Phil., JNU" },
  { name: "Mrs. Nandita Iyer", role: "Head, Visual Arts", dept: "Arts", deg: "MFA, Sir J.J. School" },
  { name: "Coach Sanjay Bhatt", role: "Director of Sport", dept: "Sports", deg: "NIS Patiala · Asian Games coach" },
  { name: "Mme. Aurélie Dubois", role: "Head, French", dept: "Languages", deg: "DELF C2 · Sorbonne" },
];

function Faculty() {
  const [filter, setFilter] = useState("All");
  const list = filter === "All" ? FACULTY : FACULTY.filter((f) => f.dept === filter);

  return (
    <PageShell>
      <PageHero eyebrow="Faculty" title="The most important resource on this campus." subtitle="124 educators · average tenure 11 years · trained continuously through our Teaching Academy." image={principal} />

      <Section>
        <div className="container-luxury">
          <div className="flex flex-wrap gap-2 justify-center">
            {DEPARTMENTS.map((d) => (
              <button
                key={d}
                onClick={() => setFilter(d)}
                className={`px-5 py-2.5 text-xs font-display font-semibold tracking-wider uppercase rounded-full transition-all ${
                  filter === d ? "bg-primary text-white" : "bg-pearl text-muted-foreground hover:text-primary"
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {list.map((f) => (
              <article key={f.name} className="group bg-card rounded-2xl overflow-hidden border border-border hover:shadow-[var(--shadow-luxury)] transition-shadow">
                <div className="aspect-[4/5] overflow-hidden bg-pearl">
                  <img src={principal} alt={f.name} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700" loading="lazy" />
                </div>
                <div className="p-6">
                  <div className="text-eyebrow text-gold">{f.dept}</div>
                  <h3 className="mt-2 font-display font-bold text-lg text-primary">{f.name}</h3>
                  <div className="text-sm text-muted-foreground">{f.role}</div>
                  <div className="mt-3 text-xs text-foreground/70 italic">{f.deg}</div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </Section>
    </PageShell>
  );
}
