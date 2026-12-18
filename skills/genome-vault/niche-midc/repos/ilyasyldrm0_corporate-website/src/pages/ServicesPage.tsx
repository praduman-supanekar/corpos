import { SEO } from "../components/SEO"
import { AnimatedSection } from "../components/AnimatedSection"
import services from "../assets/services.json"
import * as Icons from "lucide-react"

/**
 * ServicesPage displays all agency services with icons and descriptions.
 * Responsive grid and consistent card design.
 */
export default function ServicesPage() {
  return (
    <>
      <SEO
        title="Services – Nova Agency"
        description="Discover our full suite of creative, development, and marketing services. We help brands grow and thrive in the digital world."
      />
      <section className="container mx-auto py-12 sm:py-16 md:py-20">
        <AnimatedSection>
          <h1 className="text-3xl sm:text-4xl font-bold mb-8 text-center">Our Services</h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
            {services.map((service) => {
              const Icon = (Icons as any)[service.icon]
              return (
                <div
                  key={service.title}
                  className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-8 flex flex-col items-center text-center hover:shadow-xl transition-shadow group"
                >
                  <span className="mb-4 rounded-full bg-primary/10 p-4 group-hover:bg-primary/20 transition">
                    <Icon className="w-8 h-8 text-primary" />
                  </span>
                  <h2 className="text-lg sm:text-xl font-semibold mb-2">{service.title}</h2>
                  <p className="text-gray-600 dark:text-gray-300">{service.description}</p>
                </div>
              )
            })}
          </div>
        </AnimatedSection>
      </section>
    </>
  )
}
