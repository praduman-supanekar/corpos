import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell, PageHero, Section, SectionHeader } from "@/components/site/PageShell";
import { ArrowRight, CreditCard, Calendar, Heart } from "lucide-react";
import library from "@/assets/library.jpg";

export const Route = createFileRoute("/fees")({
  head: () => ({
    meta: [
      { title: "Fee Structure — Maa Saraswati Academy" },
      { name: "description", content: "Transparent annual fees across all grades, payment plans, and financial aid information." },
      { property: "og:url", content: "/fees" },
    ],
    links: [{ rel: "canonical", href: "/fees" }],
  }),
  component: Fees,
});

const FEES = [
  { grade: "Nursery – KG", admission: "₹ 45,000", tuition: "₹ 1,80,000", annual: "₹ 2,25,000" },
  { grade: "Grade 1 – 5", admission: "₹ 50,000", tuition: "₹ 2,10,000", annual: "₹ 2,60,000" },
  { grade: "Grade 6 – 8", admission: "₹ 55,000", tuition: "₹ 2,40,000", annual: "₹ 2,95,000" },
  { grade: "Grade 9 – 10", admission: "₹ 60,000", tuition: "₹ 2,70,000", annual: "₹ 3,30,000" },
  { grade: "Grade 11 – 12", admission: "₹ 65,000", tuition: "₹ 3,00,000", annual: "₹ 3,65,000" },
];

function Fees() {
  return (
    <PageShell>
      <PageHero eyebrow="Fee Structure" title="Transparent. Predictable. Worthwhile." subtitle="Annual fees for the 2026–27 session, with flexible instalment options and merit-based aid." image={library} />

      <Section>
        <div className="container-luxury">
          <div className="overflow-x-auto rounded-2xl border border-border shadow-[var(--shadow-soft)]">
            <table className="w-full min-w-[640px]">
              <thead className="bg-primary text-white">
                <tr>
                  {["Grade", "Admission Fee (one-time)", "Annual Tuition", "Total (Year 1)"].map((h) => (
                    <th key={h} className="text-left p-5 text-eyebrow text-gold first:rounded-tl-2xl last:rounded-tr-2xl">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {FEES.map((f, i) => (
                  <tr key={f.grade} className={i % 2 ? "bg-pearl" : "bg-card"}>
                    <td className="p-5 font-display font-bold text-primary">{f.grade}</td>
                    <td className="p-5 text-foreground">{f.admission}</td>
                    <td className="p-5 text-foreground">{f.tuition}</td>
                    <td className="p-5 font-display font-bold text-primary">{f.annual}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-6 text-xs text-muted-foreground">Fees exclusive of transport, uniform, books and meals. Sibling discount of 10% on tuition.</p>
        </div>
      </Section>

      <Section className="bg-pearl">
        <div className="container-luxury grid md:grid-cols-3 gap-6">
          {[
            { icon: Calendar, t: "Quarterly Instalments", d: "Pay in four instalments through the academic year." },
            { icon: CreditCard, t: "Multiple Payment Modes", d: "UPI, NEFT, cards and EMI via partner banks." },
            { icon: Heart, t: "Financial Aid", d: "Up to 100% tuition support for qualifying families." },
          ].map((c) => (
            <div key={c.t} className="p-8 bg-card rounded-2xl border border-border">
              <c.icon className="h-8 w-8 text-gold mb-4" />
              <h3 className="font-display font-bold text-primary">{c.t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{c.d}</p>
            </div>
          ))}
        </div>
        <div className="container-luxury mt-12 text-center">
          <Link to="/admissions" className="btn-luxury">Apply with Aid <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </Section>
    </PageShell>
  );
}
