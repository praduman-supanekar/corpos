import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero, Section, SectionHeader } from "@/components/site/PageShell";
import library from "@/assets/library.jpg";
import principal from "@/assets/principal.jpg";

export const Route = createFileRoute("/alumni")({
  head: () => ({
    meta: [
      { title: "Alumni — Maa Saraswati Academy" },
      { name: "description", content: "8,400 alumni across 36 countries. A network that returns, mentors and lifts the next generation." },
      { property: "og:url", content: "/alumni" },
    ],
    links: [{ rel: "canonical", href: "/alumni" }],
  }),
  component: Alumni,
});

const ALUMNI = [
  { n: "Dr. Arjun Sinha", c: "2008", w: "Surgeon, AIIMS Delhi", q: "MSA taught me that precision is a form of kindness." },
  { n: "Aanya Verma", c: "2022", w: "MIT — Computer Science", q: "I walked onto a global campus and felt immediately ready." },
  { n: "Kavya Reddy", c: "2014", w: "Partner, McKinsey & Company", q: "The clearest thinking I learned was in a Grade 10 history room." },
  { n: "Capt. Rohan Mehra", c: "2010", w: "Indian Air Force", q: "Discipline, friendship and a sky full of possibility — that was school." },
  { n: "Tara Pillai", c: "2017", w: "Founder, Ekam Health", q: "MSA convinced me that service is the most useful career strategy." },
  { n: "Vikram Joshi", c: "2005", w: "Filmmaker · 3× National Award", q: "I wrote my first script in a corner of the Heritage Library." },
];

function Alumni() {
  return (
    <PageShell>
      <PageHero eyebrow="The Saraswati Network" title="Eight thousand graduates. One enduring family." subtitle="From AIIMS to MIT, from the IPL to ISRO, from quiet villages to global capitals." image={library} />

      <Section>
        <div className="container-luxury">
          <SectionHeader eyebrow="Alumni Stories" title="What they did next." />
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {ALUMNI.map((a) => (
              <article key={a.n} className="bg-card rounded-2xl overflow-hidden border border-border hover:shadow-[var(--shadow-luxury)] transition-shadow">
                <div className="aspect-[4/3]">
                  <img src={principal} alt="" className="h-full w-full object-cover" loading="lazy" />
                </div>
                <div className="p-6">
                  <div className="text-eyebrow text-gold">Class of {a.c}</div>
                  <h3 className="mt-2 font-display font-bold text-lg text-primary">{a.n}</h3>
                  <div className="text-sm text-muted-foreground">{a.w}</div>
                  <p className="mt-4 italic text-sm text-foreground/80">"{a.q}"</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </Section>
    </PageShell>
  );
}
