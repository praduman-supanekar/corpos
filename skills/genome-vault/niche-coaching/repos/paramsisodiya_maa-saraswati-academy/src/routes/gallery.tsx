import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageShell, PageHero, Section } from "@/components/site/PageShell";
import { X } from "lucide-react";
import campus from "@/assets/campus-architecture.jpg";
import library from "@/assets/library.jpg";
import science from "@/assets/science-lab.jpg";
import students from "@/assets/students-collab.jpg";
import sports from "@/assets/sports.jpg";
import hero from "@/assets/hero-campus.jpg";

const ITEMS = [
  { src: hero, c: "Campus", a: "h-[28rem]" },
  { src: library, c: "Academics", a: "h-64" },
  { src: science, c: "Academics", a: "h-80" },
  { src: students, c: "Student Life", a: "h-72" },
  { src: sports, c: "Sport", a: "h-[26rem]" },
  { src: campus, c: "Campus", a: "h-72" },
  { src: students, c: "Student Life", a: "h-64" },
  { src: library, c: "Academics", a: "h-80" },
  { src: sports, c: "Sport", a: "h-64" },
];

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery — Maa Saraswati Academy" },
      { name: "description", content: "Moments from the campus, the classrooms, the stage and the field." },
      { property: "og:url", content: "/gallery" },
    ],
    links: [{ rel: "canonical", href: "/gallery" }],
  }),
  component: Gallery,
});

function Gallery() {
  const [filter, setFilter] = useState("All");
  const [open, setOpen] = useState<string | null>(null);
  const cats = ["All", "Campus", "Academics", "Student Life", "Sport"];
  const list = filter === "All" ? ITEMS : ITEMS.filter((i) => i.c === filter);

  return (
    <PageShell>
      <PageHero eyebrow="Gallery" title="A school, seen through its own eyes." image={campus} />

      <Section>
        <div className="container-luxury">
          <div className="flex flex-wrap gap-2 justify-center mb-12">
            {cats.map((c) => (
              <button
                key={c}
                onClick={() => setFilter(c)}
                className={`px-5 py-2.5 text-xs font-display font-semibold tracking-wider uppercase rounded-full transition-all ${
                  filter === c ? "bg-primary text-white" : "bg-pearl text-muted-foreground hover:text-primary"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
            {list.map((i, idx) => (
              <button
                key={idx}
                onClick={() => setOpen(i.src)}
                className={`block w-full overflow-hidden rounded-2xl group ${i.a}`}
              >
                <img src={i.src} alt="" className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700" loading="lazy" />
              </button>
            ))}
          </div>
        </div>
      </Section>

      {open && (
        <div onClick={() => setOpen(null)} className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-md grid place-items-center p-4">
          <button aria-label="Close" className="absolute top-6 right-6 text-white"><X className="h-8 w-8" /></button>
          <img src={open} alt="" className="max-h-[90vh] max-w-[90vw] rounded-2xl" />
        </div>
      )}
    </PageShell>
  );
}
