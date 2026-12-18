import { AnimatedSection } from "../components/AnimatedSection"
import { SEO } from "../components/SEO"
import { Link } from "react-router-dom"
import team from "../assets/team.json"

/**
 * Classic homepage with timeless header and team highlights.
 */
export default function HomeClassic() {
  return (
    <>
      <SEO
        title="Classic Home – Nova Agency"
        description="Trusted by brands worldwide for classic, enduring digital solutions. Meet our team."
      />
      <section className="relative min-h-[70vh] flex flex-col items-center justify-center bg-gradient-to-br from-surface via-background to-primary/10 dark:from-black dark:via-gray-900 dark:to-primary/10 transition-colors">
        <AnimatedSection>
          <h1 className="text-5xl md:text-7xl font-extrabold text-center mb-6 tracking-tight">
            Timeless <span className="text-secondary">Excellence</span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 text-center mb-8 max-w-2xl mx-auto">
            Trusted by brands worldwide for classic, enduring digital solutions.
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              to="/about"
              className="px-6 py-3 rounded-full bg-secondary text-white font-semibold shadow-lg hover:scale-105 transition-transform"
            >
              About Us
            </Link>
            <Link
              to="/contact"
              className="px-6 py-3 rounded-full bg-white dark:bg-gray-900 border border-secondary text-secondary font-semibold shadow hover:bg-secondary/10 transition"
            >
              Get in Touch
            </Link>
          </div>
        </AnimatedSection>
      </section>
      <AnimatedSection className="container mx-auto py-20">
        <h2 className="text-3xl font-bold mb-8 text-center">Our Team</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {team.map((member) => (
            <div
              key={member.name}
              className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-8 flex flex-col items-center text-center hover:shadow-xl transition-shadow group"
            >
              <img
                src={member.photo}
                alt={member.name}
                className="w-24 h-24 rounded-full object-cover mb-4 border-4 border-secondary/20 group-hover:scale-105 transition-transform"
                loading="lazy"
                decoding="async"
              />
              <h3 className="text-lg font-semibold mb-1">{member.name}</h3>
              <p className="text-secondary font-medium mb-2">{member.role}</p>
            </div>
          ))}
        </div>
      </AnimatedSection>
    </>
  )
}
