import { useState, useMemo } from "react"
import { SEO } from "../components/SEO"
import { AnimatedSection } from "../components/AnimatedSection"
import portfolio from "../assets/portfolio.json"
import { List, Grid } from "lucide-react"
import { SearchBar } from "../components/SearchBar"

const categories = ["All", ...Array.from(new Set(portfolio.map((p) => p.category)))]

export default function PortfolioPage() {
  const [selected, setSelected] = useState("All")
  const [view, setView] = useState<"grid" | "list">("grid")
  const [search, setSearch] = useState("")

  // Memoize filtered results for performance
  const filtered = useMemo(() => {
    let items = selected === "All" ? portfolio : portfolio.filter((p) => p.category === selected)
    if (search.trim()) {
      const q = search.toLowerCase()
      items = items.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
      )
    }
    return items
  }, [selected, search])

  return (
    <>
      <SEO
        title="Portfolio – Nova Agency"
        description="Explore our diverse portfolio of branding, web, UI/UX, and marketing projects. Filter by category or search for specific work."
      />
      <section className="container mx-auto py-12 sm:py-16 md:py-20">
        <AnimatedSection>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
            <h1 className="text-3xl sm:text-4xl font-bold">Portfolio</h1>
            <div className="flex gap-2 flex-wrap">
              {categories.map((cat) => (
                <button
                  key={cat}
                  className={`px-4 py-2 rounded-full font-medium transition-colors ${
                    selected === cat
                      ? "bg-primary text-white"
                      : "bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-primary/10"
                  }`}
                  onClick={() => setSelected(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                aria-label="Grid view"
                className={`p-2 rounded-lg border ${
                  view === "grid"
                    ? "bg-primary text-white border-primary"
                    : "bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-700"
                }`}
                onClick={() => setView("grid")}
              >
                <Grid className="w-5 h-5" />
              </button>
              <button
                aria-label="List view"
                className={`p-2 rounded-lg border ${
                  view === "list"
                    ? "bg-primary text-white border-primary"
                    : "bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-300 dark:border-gray-700"
                }`}
                onClick={() => setView("list")}
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div className="mb-8 max-w-md mx-auto w-full">
            <SearchBar
              placeholder="Search projects…"
              onSearch={setSearch}
            />
          </div>
          {filtered.length === 0 ? (
            <div className="text-center text-gray-500 dark:text-gray-400 py-16">
              <p className="text-lg">No projects found. Try a different search or category.</p>
            </div>
          ) : (
            <div
              className={
                view === "grid"
                  ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8"
                  : "flex flex-col gap-8"
              }
            >
              {filtered.map((item) => (
                <div
                  key={item.id}
                  className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow group"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-48 sm:h-56 object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="p-6">
                    <h2 className="text-lg sm:text-xl font-semibold mb-2">{item.title}</h2>
                    <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
                      {item.category}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </AnimatedSection>
      </section>
    </>
  )
}
