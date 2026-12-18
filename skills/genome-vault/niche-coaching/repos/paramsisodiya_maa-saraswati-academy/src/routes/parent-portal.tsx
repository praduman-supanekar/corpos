import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/site/PageShell";
import { Lock, Mail, Calendar, FileText, Wallet, Bell } from "lucide-react";
import campus from "@/assets/campus-architecture.jpg";

export const Route = createFileRoute("/parent-portal")({
  head: () => ({
    meta: [
      { title: "Parent Portal — Maa Saraswati Academy" },
      { name: "description", content: "Sign in to view attendance, results, fees and announcements." },
      { property: "og:url", content: "/parent-portal" },
    ],
    links: [{ rel: "canonical", href: "/parent-portal" }],
  }),
  component: () => <Portal kind="Parent" />,
});

export function Portal({ kind }: { kind: "Parent" | "Student" }) {
  return (
    <PageShell>
      <section className="relative pt-20 min-h-dvh grid lg:grid-cols-2">
        <div className="relative hidden lg:block">
          <img src={campus} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-primary/70" />
          <div className="relative h-full p-16 flex flex-col justify-end text-white">
            <div className="text-eyebrow text-gold mb-4">{kind} Portal</div>
            <h1 className="text-display text-5xl">Everything that matters. In one quiet place.</h1>
            <p className="mt-6 text-white/80 max-w-md">Attendance, results, assignments, notices and fee payments — secured and synced.</p>
          </div>
        </div>

        <div className="grid place-items-center px-6 py-20 bg-pearl">
          <div className="w-full max-w-md glass-panel rounded-3xl p-10 shadow-[var(--shadow-luxury)]">
            <div className="text-eyebrow text-gold">{kind} Sign In</div>
            <h2 className="mt-3 text-display text-3xl text-primary">Welcome back.</h2>

            <form className="mt-8 space-y-5">
              <label className="block">
                <span className="text-eyebrow text-primary">Email / Roll No.</span>
                <div className="mt-2 relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input className="w-full pl-11 pr-4 py-3 bg-card border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-gold" />
                </div>
              </label>
              <label className="block">
                <span className="text-eyebrow text-primary">Password</span>
                <div className="mt-2 relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input type="password" className="w-full pl-11 pr-4 py-3 bg-card border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-gold" />
                </div>
              </label>
              <button type="button" className="btn-luxury w-full justify-center">Sign In</button>
              <div className="text-center text-sm"><a href="#" className="text-primary hover:text-gold">Forgot password?</a></div>
            </form>

            <div className="mt-10 pt-8 border-t border-border grid grid-cols-3 gap-3 text-center">
              {[
                { i: Calendar, l: "Attendance" },
                { i: FileText, l: "Results" },
                { i: Wallet, l: "Fees" },
                { i: Bell, l: "Notices" },
                { i: FileText, l: "Assignments" },
                { i: Calendar, l: "Calendar" },
              ].map((x) => (
                <div key={x.l} className="text-xs text-muted-foreground"><x.i className="h-5 w-5 text-gold mx-auto mb-1" />{x.l}</div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
