/* SOURCE: genome-vault/niche-coaching/repos/Josh-Fynly_school-website/app/programs/page.tsx */
export default function Programs() {
  return (
    <section className="py-24 px-4 max-w-5xl mx-auto">
      <h1 className="text-5xl font-bold text-center mb-16">
        Our Programs
      </h1>

      <div className="space-y-12">
        <div>
          <h2 className="text-2xl font-bold">Crèche (0–2)</h2>
          <p className="text-gray-600">
            Safe care, early stimulation, and nurturing support.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-bold">Nursery (2–4)</h2>
          <p className="text-gray-600">
            Play-based learning, creativity, and social development.
          </p>
        </div>

        <div>
          <h2 className="text-2xl font-bold">Primary (4–12)</h2>
          <p className="text-gray-600">
            Core subjects, discipline, and leadership development.
          </p>
        </div>
      </div>
    </section>
  );
}