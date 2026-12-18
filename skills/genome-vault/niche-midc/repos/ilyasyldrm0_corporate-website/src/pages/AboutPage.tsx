import { SEO } from "../components/SEO"
import { AnimatedSection } from "../components/AnimatedSection"
import team from "../assets/team.json"
import timeline from "../assets/timeline.json"
import * as Icons from "lucide-react"

/**
 * Social icon mapping for team members.
 */
const socialIcons: Record<string, React.ElementType> = {
  twitter: Icons.Twitter,
  linkedin: Icons.Linkedin,
  github: Icons.Github,
  dribbble: Icons.Dribbble
}

/**
 * AboutPage displays agency story, team, and timeline.
 * Responsive grid and timeline.
 */
export default function AboutPage() {
  return (
    <>
      <SEO
        title="About Us – Nova Agency"
        description="Meet the Nova Agency team and discover our journey. We blend creativity, technology, and strategy to deliver exceptional results."
      />
      <section className="container mx-auto py-12 sm:py-16 md:py-20">
        <AnimatedSection>
          <h1 className="text-3xl sm:text-4xl font-bold mb-8 text-center">About Us</h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 mb-16">
            {team.map((member) => (
              <div
                key={member.name}
                className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-8 flex flex-col items-center text-center hover:shadow-xl transition-shadow group"
              >
                <img
                  src={member.photo}
                  alt={member.name}
                  className="w-24 h-24 rounded-full object-cover mb-4 border-4 border-primary/20 group-hover:scale-105 transition-transform"
                  loading="lazy"
                  decoding="async"
                />
                <h2 className="text-base sm:text-lg font-semibold mb-1">{member.name}</h2>
                <p className="text-primary font-medium mb-2">{member.role}</p>
                <div className="flex gap-2 justify-center">
                  {Object.entries(member.social).map(([platform, url]) => {
                    const Icon = socialIcons[platform]
                    return (
                      <a
                        key={platform}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={platform}
                        className="p-2 rounded-full bg-primary/10 hover:bg-primary/20 transition"
                      >
                        <Icon className="w-5 h-5 text-primary" />
                      </a>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-center">Our Journey</h2>
          <ol className="relative border-l-2 border-primary/30 max-w-2xl mx-auto">
            {timeline.map((item) => (
              <li key={item.year} className="mb-10 ml-6">
                <span className="absolute -left-3 flex items-center justify-center w-6 h-6 bg-primary rounded-full ring-8 ring-white dark:ring-black text-white font-bold">
                  {item.year}
                </span>
                <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow">
                  <p className="text-gray-700 dark:text-gray-300">{item.event}</p>
                </div>
              </li>
            ))}
          </ol>
        </AnimatedSection>
      </section>
    </>
  )
}
