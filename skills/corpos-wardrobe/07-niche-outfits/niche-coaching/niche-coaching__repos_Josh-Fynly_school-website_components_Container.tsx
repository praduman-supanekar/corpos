/* SOURCE: genome-vault/niche-coaching/repos/Josh-Fynly_school-website/components/Container.tsx */
export default function Container({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      {children}
    </div>
  );
}