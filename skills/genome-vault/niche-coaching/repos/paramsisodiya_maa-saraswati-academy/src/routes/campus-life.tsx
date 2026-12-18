import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero, Section, SectionHeader } from "@/components/site/PageShell";
import { Music, Theater, Globe, Heart, Trophy, Mic } from "lucide-react";
import students from "@/assets/students-collab.jpg";

export const Route = createFileRoute("/campus-life")({
  head: () => ({
    meta: [
      { title: "Campus Life — Maa Saraswati Academy" },
      { name: "description", content: "Clubs, houses, cultural festivals and leadership programmes — the life of a student beyond the classroom at MSA." },
      { property: "og:url", content: "/campus-life" },
    ],
    links: [{ rel: "canonical", href: "/campus-life" }],
  }),
  component: CampusLife,
});

const CLUBS = [
  { icon: Music, t: "Music Conservatory", d: "Hindustani classical, jazz ensemble and chamber orchestra." },
  { icon: Theater, t: "Theatre Society", d: "Two annual productions, a Shakespeare summer school." },
  { icon: Globe, t: "Model UN", d: "MSA hosts MUNNDelhi — 32 delegations, three days." },
  { icon: Heart, t: "Community Service", d: "Partner with 14 NGOs across the city. 40+ hours/year." },
  { icon: Trophy, t: "Quiz Society", d: "National champions, 2021 and 2024." },
  { icon: Mic, t: "Debate & Oratory", d: "British Parliamentary, Lincoln-Douglas, Hindi vaad-vivad." },
];

const HOUSES = ["Indus", "Ganga", "Saraswati", "Yamuna"];

function CampusLife() {
  return (
    <PageShell>
      <PageHero eyebrow="Campus Life" title="A school does not end at the bell." subtitle="Clubs, houses, festivals, retreats — the texture of belonging that turns a campus into a community." image={students} />

      <Section>
        <div className="container-luxury">
          <SectionHeader eyebrow="Clubs & Societies" title="Twenty-six clubs. One for everyone." />
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {CLUBS.map((c) => (
              <div key={c.t} className="p-8 rounded-2xl border border-border bg-card hover:border-gold/40 transition-colors">
                <c.icon className="h-8 w-8 text-gold mb-4" />
                <h3 className="font-display font-bold text-primary">{c.t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{c.d}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section className="bg-pearl">
        <div className="container-luxury">
          <SectionHeader eyebrow="The House System" title="Four rivers. One school." description="Every student belongs to one of four houses — the lasting bonds, the inter-house cup, the chants on Sports Day." />
          <div className="mt-12 grid grid-cols-2 lg:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {HOUSES.map((h) => (
              <div key={h} className="aspect-square rounded-2xl bg-[var(--gradient-hero)] text-white grid place-items-center text-center p-6 shadow-[var(--shadow-luxury)]">
                <div>
                  <div className="text-eyebrow text-gold">House</div>
                  <div className="text-display text-3xl mt-2">{h}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Section>
    </PageShell>
  );
}
