import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero, Section, SectionHeader } from "@/components/site/PageShell";
import { Download, FileText, Eye } from "lucide-react";
import campus from "@/assets/campus-architecture.jpg";

export const Route = createFileRoute("/disclosures")({
  head: () => ({
    meta: [
      { title: "Mandatory Disclosures — Maa Saraswati Academy" },
      { name: "description", content: "CBSE-mandated public disclosures, certificates and statutory documents." },
      { property: "og:url", content: "/disclosures" },
    ],
    links: [{ rel: "canonical", href: "/disclosures" }],
  }),
  component: Disclosures,
});

const DOCS = [
  { t: "CBSE Affiliation Certificate", c: "Affiliation", s: "PDF · 1.2 MB", y: "Valid till 2030" },
  { t: "Building Safety Certificate", c: "Safety", s: "PDF · 480 KB", y: "Issued 2024" },
  { t: "Fire Safety Certificate", c: "Safety", s: "PDF · 520 KB", y: "Issued 2024" },
  { t: "Water Testing Report", c: "Health", s: "PDF · 320 KB", y: "Quarterly · Q2 2025" },
  { t: "Land Use Certificate", c: "Statutory", s: "PDF · 1.1 MB", y: "" },
  { t: "School Management Committee", c: "Governance", s: "PDF · 240 KB", y: "Roster 2025" },
  { t: "Annual Audited Statements", c: "Finance", s: "PDF · 1.8 MB", y: "FY 2024–25" },
  { t: "POSH Policy", c: "Governance", s: "PDF · 360 KB", y: "" },
];

function Disclosures() {
  return (
    <PageShell>
      <PageHero eyebrow="Public Disclosures" title="Transparency, by design." subtitle="All CBSE-mandated statutory documents, available for download." image={campus} />

      <Section>
        <div className="container-luxury">
          <SectionHeader eyebrow="Documents" title="Eight public records." />
          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {DOCS.map((d) => (
              <article key={d.t} className="group bg-card rounded-2xl border border-border overflow-hidden hover:shadow-[var(--shadow-luxury)] transition-shadow">
                <div className="aspect-[16/10] bg-gradient-to-br from-primary to-[var(--color-primary-deep)] grid place-items-center relative">
                  <FileText className="h-16 w-16 text-gold/80" />
                  <div className="absolute top-4 left-4 text-eyebrow text-gold/90 bg-white/10 backdrop-blur rounded-full px-3 py-1 text-[0.65rem]">{d.c}</div>
                </div>
                <div className="p-6">
                  <h3 className="font-display font-bold text-primary leading-tight">{d.t}</h3>
                  <div className="mt-2 text-xs text-muted-foreground">{d.s}{d.y && ` · ${d.y}`}</div>
                  <div className="mt-5 flex gap-3">
                    <button className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border border-border text-xs font-display font-semibold uppercase tracking-wider text-primary hover:bg-pearl"><Eye className="h-3.5 w-3.5" /> Preview</button>
                    <button className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-primary text-white text-xs font-display font-semibold uppercase tracking-wider hover:bg-[var(--color-primary-deep)]"><Download className="h-3.5 w-3.5" /> Download</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </Section>
    </PageShell>
  );
}
