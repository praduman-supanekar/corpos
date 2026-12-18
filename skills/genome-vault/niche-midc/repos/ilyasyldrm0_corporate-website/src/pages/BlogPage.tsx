import { useState, useMemo } from "react"
import { SEO } from "../components/SEO"
import { AnimatedSection } from "../components/AnimatedSection"
import blog from "../assets/blog.json"
import { SearchBar } from "../components/SearchBar"

const categories = ["All", ...Array.from(new Set(blog.map((b) => b.category)))]
const tags = Array.from(new Set(blog.flatMap((b) => b.tags)))

export default function BlogPage() {
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [selectedTag, setSelectedTag] = useState<string | null>(null)
  const [search, setSearch] = useState("")

  // Memoize filtered results for performance
  const filtered = useMemo(() => {
    let items = blog.filter((b) =>
      (selectedCategory === "All" || b.category === selectedCategory) &&
      (!selectedTag || b.tags.includes(selectedTag))
    )
    if (search.trim()) {
      const q = search.toLowerCase()
      items = items.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.tags.some((tag: string) => tag.toLowerCase().includes(q)) ||
          item.excerpt.toLowerCase().includes(q)
      )
    }
    return items
  }, [selectedCategory, selectedTag, search])

  return (
    <>
      <SEO
        title="Blog – Nova Agency"
        description="Read the latest insights, trends, and tips from Nova Agency. Filter by category, tag, or search for topics."
      />
      <section className="container mx-auto py-12 sm:py-16 md:py-20">
        <AnimatedSection>
          <h1 className="text-3xl sm:text-4xl font-bold mb-8 text-center">Blog</h1>
          <div className="flex flex-wrap gap-2 justify-center mb-8">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`px-4 py-2 rounded-full font-medium transition-colors ${
                  selectedCategory === cat
                    ? "bg-primary text-white"
                    : "bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-primary/10"
                }`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 justify-center mb-8">
            {tags.map((tag) => (
              <button
                key={tag}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                  selectedTag === tag
                    ? "bg-accent text-white"
                    : "bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:bg-accent/10"
                }`}
                onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
              >
                #{tag}
              </button>
            ))}
          </div>
          <div className="mb-8 max-w-md mx-auto w-full">
            <SearchBar
              placeholder="Search blog posts…"
              onSearch={setSearch}
            />
          </div>
          {filtered.length === 0 ? (
            <div className="text-center text-gray-500 dark:text-gray-400 py-16">
              <p className="text-lg">No blog posts found. Try a different search, category, or tag.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
              {filtered.map((post) => (
                <div
                  key={post.id}
                  className="bg-white dark:bg-gray-900 rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow group"
                >
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-40 sm:h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="p-6">
                    <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-2">
                      {post.category}
                    </span>
                    <h2 className="text-base sm:text-lg font-semibold mb-2">{post.title}</h2>
                    <p className="text-gray-600 dark:text-gray-300 mb-2">{post.excerpt}</p>
                    <div className="flex flex-wrap gap-1 mb-2">
                      {post.tags.map((tag: string) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded-full bg-accent/10 text-accent text-xs"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                    <span className="text-xs text-gray-400">{new Date(post.date).toLocaleDateString()}</span>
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
