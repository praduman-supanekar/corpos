import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell, PageHero, Section } from "@/components/site/PageShell";
import { ArrowRight, Search } from "lucide-react";
import library from "@/assets/library.jpg";
import science from "@/assets/science-lab.jpg";
import students from "@/assets/students-collab.jpg";
import campus from "@/assets/campus-architecture.jpg";

export const Route = createFileRoute("/news")({
  head: () => ({
    meta: [
      { title: "News & Blog — Maa Saraswati Academy" },
      { name: "description", content: "Announcements, essays from faculty, and stories from across the MSA campus." },
      { property: "og:url", content: "/news" },
    ],
    links: [{ rel: "canonical", href: "/news" }],
  }),
  component: News,
});

const POSTS = [
  { t: "Why we teach Sanskrit alongside Python", e: "Faculty Essay", d: "Sep 28, 2025", img: library, a: "Ms. Pia Banerjee", read: "6 min" },
  { t: "Eight students return from CERN summer school", e: "Campus News", d: "Sep 20, 2025", img: science, a: "MSA Communications", read: "3 min" },
  { t: "How our youngest learners design their classrooms", e: "Pedagogy", d: "Sep 12, 2025", img: students, a: "Mrs. Anjali Rao", read: "5 min" },
  { t: "Founders' Day 2025 — what to expect", e: "Announcement", d: "Sep 04, 2025", img: campus, a: "MSA Office", read: "2 min" },
];

function News() {
  return (
    <PageShell>
      <PageHero eyebrow="News & Journal" title="What we are reading, writing and announcing." image={library} />

      <Section>
        <div className="container-luxury">
          <div className="max-w-md mx-auto relative mb-12">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input placeholder="Search articles…" className="w-full pl-11 pr-4 py-3 bg-pearl border border-border rounded-full focus:outline-none focus:ring-2 focus:ring-gold" />
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {POSTS.map((p, i) => (
              <article key={p.t} className={`group rounded-2xl overflow-hidden border border-border bg-card ${i === 0 ? "lg:col-span-2" : ""}`}>
                <div className={`${i === 0 ? "grid md:grid-cols-2" : ""}`}>
                  <div className={`overflow-hidden ${i === 0 ? "aspect-[16/10] md:aspect-auto" : "aspect-[16/9]"}`}>
                    <img src={p.img} alt="" className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-700" loading="lazy" />
                  </div>
                  <div className="p-8">
                    <div className="text-eyebrow text-gold">{p.e}</div>
                    <h2 className={`mt-3 font-display font-bold text-primary group-hover:text-gold transition-colors ${i === 0 ? "text-3xl md:text-4xl" : "text-xl"}`}>{p.t}</h2>
                    <div className="mt-4 text-sm text-muted-foreground">{p.d} · {p.a} · {p.read} read</div>
                    <Link to="/news" className="mt-6 inline-flex items-center gap-2 text-primary font-display font-semibold text-xs uppercase tracking-wider group-hover:gap-3 transition-all">
                      Read <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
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
