/* SOURCE: genome-vault/niche-coaching/repos/Josh-Fynly_school-website/components/Section.tsx */
export default function Section({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`py-24 md:py-32 ${className}`}>
      {children}
    </section>
  );
}