import { type ReactNode } from "react";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { FloatingCTA } from "./FloatingCTA";

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh flex flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <FloatingCTA />
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  subtitle,
  image,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  image: string;
}) {
  return (
    <section className="relative isolate pt-20">
      <div className="relative h-[58vh] min-h-[440px] w-full overflow-hidden">
        <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, oklch(0.18 0.06 264 / 0.55) 0%, oklch(0.12 0.03 264 / 0.85) 100%)" }} />
        <div className="relative container-luxury h-full flex flex-col justify-end pb-16">
          <div className="text-eyebrow text-gold mb-4">{eyebrow}</div>
          <h1 className="text-display text-white text-5xl md:text-6xl lg:text-7xl max-w-4xl">{title}</h1>
          {subtitle && <p className="mt-6 text-lg md:text-xl text-white/80 max-w-2xl leading-relaxed">{subtitle}</p>}
          <div className="gold-divider mt-8" />
        </div>
      </div>
    </section>
  );
}

export function Section({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`py-20 md:py-28 ${className}`}>{children}</section>;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  align = "center",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "center" | "left";
}) {
  return (
    <div className={`max-w-3xl ${align === "center" ? "mx-auto text-center" : ""}`}>
      {eyebrow && <div className="text-eyebrow text-gold mb-4">{eyebrow}</div>}
      <h2 className="text-display text-4xl md:text-5xl text-primary">{title}</h2>
      {description && <p className="mt-5 text-lg text-muted-foreground leading-relaxed">{description}</p>}
      <div className={`gold-divider mt-6 ${align === "center" ? "mx-auto" : ""}`} />
    </div>
  );
}
