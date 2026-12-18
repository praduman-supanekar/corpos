import { AnimatedSection } from "../components/AnimatedSection"
import { SEO } from "../components/SEO"
import { Link } from "react-router-dom"
import team from "../assets/team.json"
import portfolio from "../assets/portfolio.json"

/**
 * Combined homepage with classic header, featured projects, and services using purple theme.
 */
export default function HomeCombined() {
  return (
    <>
      <SEO
        title="Home – Nova Agency"
        description="Trusted by brands worldwide for classic digital solutions. Explore our team, featured projects, and services."
      />

      {/* 1. Classic Header Section */}
      <section className="relative min-h-[70vh] flex flex-col items-center justify-center bg-gradient-to-br from-surface via-background to-primary/10 dark:from-black dark:via-gray-900 dark:to-primary/10 transition-colors">
        <AnimatedSection>
          <h1 className="text-5xl md:text-7xl font-extrabold text-center mb-6 tracking-tight">
            Timeless <span className="text-purple-600">Excellence</span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 text-center mb-8 max-w-2xl mx-auto">
            Trusted by brands worldwide for classic, enduring digital solutions.
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              to="/about"
              className="px-6 py-3 rounded-full bg-purple-600 text-white font-semibold shadow-lg hover:scale-105 transition-transform"
            >
              About Us
            </Link>
            <Link
              to="/contact"
              className="px-6 py-3 rounded-full bg-white dark:bg-gray-900 border border-purple-600 text-purple-600 font-semibold shadow hover:bg-purple-600/10 transition"
            >
              Get in Touch
            </Link>
          </div>
        </AnimatedSection>
      </section>

      {/* 2. Featured Projects Section */}
      <AnimatedSection className="container mx-auto py-20">
        <h2 className="text-3xl font-bold mb-8 text-center">Featured Projects</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {portfolio.slice(0, 3).map((item) => (
            <div
              key={item.id}
              className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow group"
            >
              <img
                src={item.image}
                alt={item.title}
                className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
                decoding="async"
              />
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                <span className="inline-block px-3 py-1 rounded-full bg-purple-100 text-purple-600 text-xs font-medium">
                  {item.category}
                </span>
              </div>
            </div>
          ))}
        </div>
      </AnimatedSection>

      {/* 3. Services Section */}
      <section className="bg-gradient-to-br from-purple-100 via-purple-50 to-purple-50 dark:from-black dark:via-gray-900 dark:to-purple-900 transition-colors py-20">
        <AnimatedSection className="container mx-auto text-center">
          <h2 className="text-3xl font-bold mb-8">Our Services</h2>
          <p className="text-gray-600 dark:text-gray-300 max-w-3xl mx-auto mb-12">
            Bold ideas. Daring design. Digital experiences that inspire.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 max-w-4xl mx-auto">
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-8 hover:shadow-xl transition-shadow cursor-pointer">
              <h3 className="text-xl font-semibold mb-4">Web Design</h3>
              <p className="text-gray-600 dark:text-gray-400">
                Creating elegant and responsive websites tailored to your brand.
              </p>
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-8 hover:shadow-xl transition-shadow cursor-pointer">
              <h3 className="text-xl font-semibold mb-4">Brand Strategy</h3>
              <p className="text-gray-600 dark:text-gray-400">
                Crafting memorable brand identities that resonate with your audience.
              </p>
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg p-8 hover:shadow-xl transition-shadow cursor-pointer">
              <h3 className="text-xl font-semibold mb-4">Digital Marketing</h3>
              <p className="text-gray-600 dark:text-gray-400">
                Driving growth through innovative and data-driven marketing solutions.
              </p>
            </div>
          </div>
          <Link
            to="/services"
            className="inline-block mt-12 px-8 py-4 rounded-full bg-purple-600 text-white font-semibold shadow-lg hover:scale-105 transition-transform"
          >
            Explore All Services
          </Link>
        </AnimatedSection>
      </section>
    </>
  )
}
