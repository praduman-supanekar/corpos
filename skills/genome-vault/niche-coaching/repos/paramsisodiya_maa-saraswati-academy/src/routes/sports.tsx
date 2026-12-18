import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero, Section, SectionHeader } from "@/components/site/PageShell";
import { Trophy } from "lucide-react";
import sportsImg from "@/assets/sports.jpg";

export const Route = createFileRoute("/sports")({
  head: () => ({
    meta: [
      { title: "Sports — Maa Saraswati Academy" },
      { name: "description", content: "12 sports, 6 stadium-grade facilities, national-level coaches. Sport at MSA is taught with the same rigour as any classroom subject." },
      { property: "og:url", content: "/sports" },
    ],
    links: [{ rel: "canonical", href: "/sports" }],
  }),
  component: Sports,
});

const SPORTS = ["Cricket", "Football", "Basketball", "Tennis", "Swimming", "Athletics", "Squash", "Badminton", "Chess", "Yoga", "Equestrian", "Shooting"];
const ACHIEVEMENTS = [
  { t: "U-17 Cricket Champions", d: "CBSE National 2024" },
  { t: "Swimming Gold (×3)", d: "Delhi State Inter-School" },
  { t: "Chess Olympiad", d: "Bronze, Asian Schools 2023" },
  { t: "Football", d: "Subroto Cup Quarterfinalists" },
];

function Sports() {
  return (
    <PageShell>
      <PageHero eyebrow="Athletics" title="Where champions are coached, not just played." subtitle="Sport at MSA is not extracurricular. It is curricular, and the standards are unforgiving." image={sportsImg} />

      <Section>
        <div className="container-luxury">
          <SectionHeader eyebrow="Disciplines" title="Twelve sports taught with academy-grade coaching." />
          <div className="mt-12 flex flex-wrap gap-3 justify-center max-w-3xl mx-auto">
            {SPORTS.map((s) => (
              <span key={s} className="px-5 py-3 rounded-full bg-pearl border border-border font-display font-semibold text-primary">{s}</span>
            ))}
          </div>
        </div>
      </Section>

      <Section className="bg-pearl">
        <div className="container-luxury">
          <SectionHeader eyebrow="Recent Honours" title="A record of national contention." />
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {ACHIEVEMENTS.map((a) => (
              <div key={a.t} className="p-8 rounded-2xl bg-card border border-border text-center">
                <Trophy className="h-8 w-8 text-gold mx-auto" />
                <h3 className="mt-4 font-display font-bold text-primary">{a.t}</h3>
                <div className="text-sm text-muted-foreground mt-1">{a.d}</div>
              </div>
            ))}
          </div>
        </div>
      </Section>
    </PageShell>
  );
}
