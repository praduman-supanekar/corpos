import { createFileRoute } from "@tanstack/react-router";
import { PageShell, PageHero, Section, SectionHeader } from "@/components/site/PageShell";
import { Building2, FlaskConical, Library, Cpu, Theater, Bus } from "lucide-react";
import campus from "@/assets/campus-architecture.jpg";
import library from "@/assets/library.jpg";
import science from "@/assets/science-lab.jpg";

export const Route = createFileRoute("/infrastructure")({
  head: () => ({
    meta: [
      { title: "Infrastructure — Maa Saraswati Academy" },
      { name: "description", content: "27 acres of purpose-built learning environments — smart classrooms, STEM labs, libraries, auditorium and transport." },
      { property: "og:url", content: "/infrastructure" },
    ],
    links: [{ rel: "canonical", href: "/infrastructure" }],
  }),
  component: Infra,
});

const FACILITIES = [
  { icon: Building2, t: "Smart Classrooms", d: "84 interactive classrooms with adaptive lighting, ergonomic seating and AV." },
  { icon: FlaskConical, t: "STEM Laboratories", d: "Specialist labs for physics, chemistry, biology, biotech and earth sciences." },
  { icon: Library, t: "Heritage Library", d: "120,000 volumes across two reading halls, plus a digital archive of 8M articles." },
  { icon: Cpu, t: "Innovation Centre", d: "Robotics studio, AI sandbox, 3D-printing atelier and a maker workshop." },
  { icon: Theater, t: "Auditorium", d: "650-seat proscenium with professional acoustics and stage lighting." },
  { icon: Bus, t: "Transport", d: "GPS-tracked fleet of 28 buses across 64 stops in Delhi NCR." },
];

const GALLERY = [library, science, campus];

function Infra() {
  return (
    <PageShell>
      <PageHero eyebrow="Infrastructure" title="Built for the way learning actually happens." subtitle="A 27-acre campus where every brick was laid with pedagogy in mind." image={campus} />

      <Section>
        <div className="container-luxury">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FACILITIES.map((f) => (
              <div key={f.t} className="p-8 rounded-2xl border border-border bg-card hover:shadow-[var(--shadow-luxury)] transition-shadow">
                <f.icon className="h-8 w-8 text-gold mb-4" />
                <h3 className="font-display font-bold text-primary">{f.t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{f.d}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section className="bg-pearl">
        <div className="container-luxury">
          <SectionHeader eyebrow="In Pictures" title="A walk across campus." />
          <div className="mt-12 grid md:grid-cols-3 gap-4">
            {GALLERY.map((img, i) => (
              <div key={i} className={`overflow-hidden rounded-2xl ${i === 0 ? "md:row-span-2 md:col-span-2 aspect-[16/10] md:aspect-auto" : "aspect-[4/3]"}`}>
                <img src={img} alt="" className="h-full w-full object-cover hover:scale-105 transition-transform duration-700" loading="lazy" />
              </div>
            ))}
          </div>
        </div>
      </Section>
    </PageShell>
  );
}
