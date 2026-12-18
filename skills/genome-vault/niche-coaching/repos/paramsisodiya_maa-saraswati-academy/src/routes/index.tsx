import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  BookOpen,
  GraduationCap,
  Microscope,
  Globe2,
  Sparkles,
  Star,
  Calendar,
  Quote,
  Trophy,
  Users,
  Play,
} from "lucide-react";
import { PageShell, Section, SectionHeader } from "@/components/site/PageShell";
import heroCampus from "@/assets/hero-campus.jpg";
import studentsCollab from "@/assets/students-collab.jpg";
import campusArch from "@/assets/campus-architecture.jpg";
import library from "@/assets/library.jpg";
import scienceLab from "@/assets/science-lab.jpg";
import sports from "@/assets/sports.jpg";
import principal from "@/assets/principal.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Maa Saraswati Academy — Where Legacy Meets Tomorrow" },
      { name: "description", content: "An elite CBSE-affiliated institution shaping curious minds, principled leaders and global citizens since 1985. Admissions 2026–27 now open." },
      { property: "og:title", content: "Maa Saraswati Academy — Where Legacy Meets Tomorrow" },
      { property: "og:description", content: "Four decades of academic excellence. Apply for 2026–27." },
      { property: "og:url", content: "/" },
    ],
    links: [{ rel: "canonical", href: "/" }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "EducationalOrganization",
        name: "Maa Saraswati Academy",
        url: "/",
        foundingDate: "1985",
        address: { "@type": "PostalAddress", streetAddress: "14 Saraswati Marg, Civil Lines", addressLocality: "New Delhi", postalCode: "110054", addressCountry: "IN" },
      }),
    }],
  }),
  component: Home,
});

const TICKER = [
  "Admissions 2026–27 are now open — apply by 31 March",
  "MSA alumna Aanya Verma awarded full scholarship to MIT",
  "Cricket U-17 team wins CBSE National Championship",
  "New STEM & Robotics wing inaugurated this term",
  "Scholarships covering up to 100% tuition for merit applicants",
];

const PILLARS = [
  { icon: BookOpen, title: "Rigorous Academics", body: "A CBSE curriculum elevated by inquiry-led pedagogy, IB-style assessment and individualized learning paths." },
  { icon: Microscope, title: "STEM & Innovation", body: "State-of-the-art labs, an in-house Innovation Centre and a Robotics atelier from Grade 4 onward." },
  { icon: Globe2, title: "Global Outlook", body: "Exchange programmes across 12 partner schools, Model UN, and a placement record at Ivy League and Russell Group universities." },
  { icon: Award, title: "Character & Service", body: "House system, community service, and a leadership programme that shapes principled citizens, not just graduates." },
];

const STATS = [
  { value: "39+", label: "Years of Excellence" },
  { value: "98%", label: "University Placement" },
  { value: "1:9", label: "Faculty to Student" },
  { value: "240+", label: "National Awards" },
];

const HIGHLIGHTS = [
  { image: library, eyebrow: "Heritage Library", title: "120,000 volumes across two reading halls", to: "/infrastructure" },
  { image: scienceLab, eyebrow: "STEM Atelier", title: "Eight specialist labs from biology to robotics", to: "/infrastructure" },
  { image: sports, eyebrow: "Athletics", title: "12 sports, 6 stadium-grade facilities, national champions", to: "/sports" },
];

const TESTIMONIALS = [
  { quote: "MSA did not teach my daughter what to think — it taught her how. The faculty are mentors, not lecturers.", name: "Rohini Mehra", role: "Parent · Grade 9" },
  { quote: "Every milestone of my career began on this campus. The discipline, the curiosity, the friends — they outlast everything.", name: "Dr. Arjun Sinha", role: "Alumnus, 2008 · Surgeon, AIIMS" },
  { quote: "The Innovation Centre is unlike anything I have seen at a school. My son built a working solar microgrid this year.", name: "Vikram Joshi", role: "Parent · Grade 11" },
];

const EVENTS = [
  { date: "12 OCT", title: "Founders' Day Convocation", body: "Annual address and felicitation of national merit holders." },
  { date: "24 OCT", title: "TEDx MaaSaraswati", body: "Student-led ideas worth spreading. Theme: 'The Long Now.'" },
  { date: "08 NOV", title: "International Robotics Open", body: "MSA hosts 28 schools across India and SE Asia." },
];

function Home() {
  return (
    <PageShell>
      {/* HERO */}
      <section className="relative isolate min-h-dvh w-full overflow-hidden">
        <img src={heroCampus} alt="Campus at golden hour" className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, oklch(0.18 0.06 264 / 0.4) 0%, oklch(0.12 0.03 264 / 0.85) 100%)" }} />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_oklch(0.78_0.13_86_/_0.15),_transparent_60%)]" />

        <div className="relative container-luxury min-h-dvh flex flex-col justify-end pb-24 pt-40">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="max-w-4xl">
            <div className="text-eyebrow text-gold mb-6 flex items-center gap-3">
              <Sparkles className="h-4 w-4" />
              Estd. 1985 · CBSE Affiliation Code 230187
            </div>
            <h1 className="text-display text-white text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem]">
              Where legacy meets
              <span className="block gradient-text-gold">tomorrow.</span>
            </h1>
            <p className="mt-8 text-lg md:text-xl text-white/80 max-w-2xl leading-relaxed">
              For four decades, Maa Saraswati Academy has shaped curious minds, principled
              leaders and global citizens from the heart of New Delhi.
            </p>
            <div className="mt-10 flex flex-wrap gap-4 items-center">
              <Link to="/admissions" className="btn-luxury">
                Begin Admissions <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/about" className="btn-ghost-luxury">
                <Play className="h-4 w-4" /> Virtual Tour
              </Link>
            </div>
          </motion.div>

          {/* Floating stats card */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-px rounded-2xl overflow-hidden glass-dark"
          >
            {STATS.map((s) => (
              <div key={s.label} className="p-6 md:p-8 bg-[oklch(0.12_0.03_264_/_0.5)]">
                <div className="text-display text-3xl md:text-4xl gradient-text-gold">{s.value}</div>
                <div className="mt-2 text-eyebrow text-white/70">{s.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* TICKER */}
      <div className="bg-primary text-white overflow-hidden border-y border-gold/20">
        <div className="flex animate-ticker gap-12 py-4 whitespace-nowrap text-sm">
          {[...TICKER, ...TICKER].map((t, i) => (
            <span key={i} className="flex items-center gap-3">
              <Star className="h-3 w-3 text-gold fill-gold" />
              <span className="text-white/90">{t}</span>
            </span>
          ))}
        </div>
      </div>

      {/* PRINCIPAL */}
      <Section className="bg-background">
        <div className="container-luxury grid lg:grid-cols-[1fr_1.3fr] gap-16 items-center">
          <div className="relative">
            <div className="relative aspect-[3/4] rounded-2xl overflow-hidden shadow-[var(--shadow-luxury)]">
              <img src={principal} alt="Dr. Suresh Kapoor, Principal" className="h-full w-full object-cover" loading="lazy" />
            </div>
            <div className="absolute -bottom-6 -right-6 glass-panel rounded-2xl px-6 py-4 shadow-[var(--shadow-luxury)]">
              <div className="text-eyebrow text-gold">Principal</div>
              <div className="font-display font-bold text-primary mt-1">Dr. Suresh Kapoor</div>
              <div className="text-xs text-muted-foreground">Ph.D. Education, Oxford</div>
            </div>
          </div>
          <div>
            <div className="text-eyebrow text-gold mb-4">A Message from the Principal</div>
            <Quote className="h-10 w-10 text-gold/50 mb-4" />
            <p className="font-display text-2xl md:text-3xl text-primary leading-snug">
              "We do not measure a school by its buildings or its banners, but by what its
              students do with the silence between lessons."
            </p>
            <p className="mt-6 text-muted-foreground leading-relaxed">
              At Maa Saraswati Academy, we believe education is the deliberate cultivation
              of attention, character and craft. Our students leave us not just prepared
              for examinations, but for a life of consequence — equipped to think clearly,
              act ethically, and contribute meaningfully wherever they go.
            </p>
            <div className="gold-divider mt-8" />
            <Link to="/about" className="mt-8 inline-flex items-center gap-2 text-primary font-display font-semibold text-sm tracking-wider uppercase hover:gap-3 transition-all">
              Read Full Message <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </Section>

      {/* PILLARS */}
      <Section className="bg-pearl">
        <div className="container-luxury">
          <SectionHeader
            eyebrow="The Four Pillars"
            title="An education designed to outlast the classroom."
            description="Our pedagogy stands on four equally weighted foundations — every student grows on all four at once."
          />
          <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PILLARS.map((p, i) => (
              <motion.div
                key={p.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ delay: i * 0.1 }}
                className="group relative bg-card rounded-2xl p-8 border border-border hover:border-gold/40 hover:shadow-[var(--shadow-luxury)] transition-all duration-500"
              >
                <div className="h-12 w-12 rounded-xl bg-primary text-gold grid place-items-center mb-6 group-hover:bg-gold group-hover:text-primary transition-colors">
                  <p.icon className="h-6 w-6" />
                </div>
                <h3 className="font-display font-bold text-xl text-primary">{p.title}</h3>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{p.body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* CAMPUS HIGHLIGHTS — Asymmetric */}
      <Section className="bg-background">
        <div className="container-luxury">
          <SectionHeader eyebrow="The Campus" title="A 27-acre theatre of learning." description="From a Gothic library to a stadium-grade pitch, every space is purpose-built for excellence." />
          <div className="mt-16 grid lg:grid-cols-3 gap-6">
            {HIGHLIGHTS.map((h) => (
              <Link key={h.title} to={h.to} className="group relative overflow-hidden rounded-2xl aspect-[4/5]">
                <img src={h.image} alt={h.title} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" loading="lazy" />
                <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, transparent 30%, oklch(0.12 0.03 264 / 0.92) 100%)" }} />
                <div className="absolute inset-0 p-8 flex flex-col justify-end text-white">
                  <div className="text-eyebrow text-gold mb-2">{h.eyebrow}</div>
                  <h3 className="font-display font-bold text-2xl leading-tight">{h.title}</h3>
                  <div className="mt-4 flex items-center gap-2 text-sm font-medium opacity-80 group-hover:opacity-100 group-hover:gap-3 transition-all">
                    Explore <ArrowRight className="h-4 w-4" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </Section>

      {/* IMMERSIVE BAND */}
      <section className="relative h-[60vh] min-h-[420px] overflow-hidden">
        <img src={campusArch} alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-primary/70" />
        <div className="relative h-full container-luxury grid place-items-center text-center">
          <div className="max-w-3xl text-white">
            <Trophy className="h-10 w-10 text-gold mx-auto" />
            <h2 className="text-display text-4xl md:text-6xl mt-6">
              Ranked among India's top 15 schools by <span className="gradient-text-gold">Education World</span>, six years running.
            </h2>
            <Link to="/achievements" className="btn-luxury mt-10">See Our Record <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <Section className="bg-pearl">
        <div className="container-luxury">
          <SectionHeader eyebrow="Voices" title="Heard from those who know us best." />
          <div className="mt-16 grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <figure key={t.name} className="bg-card rounded-2xl p-8 border border-border shadow-[var(--shadow-soft)]">
                <Quote className="h-8 w-8 text-gold mb-4" />
                <blockquote className="font-display text-lg text-primary leading-snug">"{t.quote}"</blockquote>
                <figcaption className="mt-6 pt-6 border-t border-border">
                  <div className="font-display font-bold text-primary">{t.name}</div>
                  <div className="text-xs text-muted-foreground mt-1">{t.role}</div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </Section>

      {/* EVENTS */}
      <Section className="bg-background">
        <div className="container-luxury">
          <div className="flex items-end justify-between flex-wrap gap-6 mb-12">
            <div>
              <div className="text-eyebrow text-gold mb-3">This Term</div>
              <h2 className="text-display text-4xl md:text-5xl text-primary">Coming up on campus.</h2>
            </div>
            <Link to="/events" className="text-primary font-display font-semibold text-sm tracking-wider uppercase inline-flex items-center gap-2 hover:gap-3 transition-all">
              All Events <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {EVENTS.map((e) => (
              <article key={e.title} className="group p-8 rounded-2xl border border-border bg-card hover:border-primary transition-all">
                <div className="flex items-start gap-4">
                  <div className="shrink-0 grid place-items-center h-16 w-16 rounded-xl bg-primary text-white">
                    <Calendar className="h-5 w-5 text-gold" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-eyebrow text-gold">{e.date}</div>
                    <h3 className="mt-1 font-display font-bold text-lg text-primary">{e.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{e.body}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </Section>

      {/* ALUMNI / STUDENTS BAND */}
      <Section className="bg-primary text-white">
        <div className="container-luxury grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <div className="text-eyebrow text-gold mb-4">The Saraswati Network</div>
            <h2 className="text-display text-4xl md:text-5xl">
              Our alumni are at MIT, AIIMS, Oxford, ISRO, the IPL and a thousand quiet places that matter just as much.
            </h2>
            <p className="mt-6 text-white/70 leading-relaxed max-w-xl">
              Over 8,400 graduates across 36 countries form one of India's most active school networks — mentoring, returning, and lifting the next generation as they were once lifted.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/alumni" className="btn-luxury">Alumni Stories</Link>
              <Link to="/achievements" className="btn-ghost-luxury">Achievements</Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <img src={studentsCollab} alt="" className="rounded-2xl aspect-[4/5] object-cover" loading="lazy" />
            <div className="space-y-4">
              <div className="rounded-2xl bg-white/5 border border-white/10 p-6 backdrop-blur-md">
                <Users className="h-6 w-6 text-gold mb-3" />
                <div className="text-display text-3xl gradient-text-gold">8,400+</div>
                <div className="text-xs text-white/70 mt-1 uppercase tracking-widest">Active Alumni</div>
              </div>
              <div className="rounded-2xl bg-white/5 border border-white/10 p-6 backdrop-blur-md">
                <GraduationCap className="h-6 w-6 text-gold mb-3" />
                <div className="text-display text-3xl gradient-text-gold">36</div>
                <div className="text-xs text-white/70 mt-1 uppercase tracking-widest">Countries</div>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* ADMISSIONS CTA */}
      <Section className="bg-pearl">
        <div className="container-luxury">
          <div className="relative overflow-hidden rounded-3xl bg-[var(--gradient-hero)] p-12 md:p-20 text-white text-center">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_oklch(0.78_0.13_86_/_0.15),_transparent_60%)]" />
            <div className="relative max-w-3xl mx-auto">
              <div className="text-eyebrow text-gold mb-6">Admissions 2026 — 27</div>
              <h2 className="text-display text-4xl md:text-6xl">
                The next chapter begins with a single application.
              </h2>
              <p className="mt-6 text-white/80 text-lg">
                Limited seats from Nursery through Grade 11. Merit and need-based scholarships available.
              </p>
              <div className="mt-10 flex flex-wrap gap-4 justify-center">
                <Link to="/admissions" className="btn-luxury">Apply Now <ArrowRight className="h-4 w-4" /></Link>
                <Link to="/contact" className="btn-ghost-luxury">Schedule a Visit</Link>
              </div>
            </div>
          </div>
        </div>
      </Section>
    </PageShell>
  );
}
