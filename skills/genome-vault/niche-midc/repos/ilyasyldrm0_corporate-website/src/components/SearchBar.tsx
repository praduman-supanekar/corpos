import React, { useState, useRef } from "react"
import { Search } from "lucide-react"

type SearchBarProps = {
  placeholder?: string
  onSearch: (query: string) => void
  className?: string
}

export const SearchBar: React.FC<SearchBarProps> = ({
  placeholder = "Search...",
  onSearch,
  className = ""
}) => {
  const [query, setQuery] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)

  function handleInput(e: React.ChangeEvent<HTMLInputElement>) {
    setQuery(e.target.value)
    onSearch(e.target.value)
  }

  function handleClear() {
    setQuery("")
    onSearch("")
    inputRef.current?.focus()
  }

  return (
    <div className={`flex items-center bg-gray-100 dark:bg-gray-800 rounded-full px-3 py-2 shadow-inner w-full max-w-full ${className}`}>
      <Search className="w-5 h-5 text-primary mr-2" />
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={handleInput}
        placeholder={placeholder}
        className="bg-transparent outline-none flex-1 text-base text-gray-900 dark:text-gray-100"
        aria-label="Search"
      />
      {query && (
        <button
          onClick={handleClear}
          aria-label="Clear search"
          className="ml-2 text-gray-400 hover:text-primary focus:outline-none"
        >
          ×
        </button>
      )}
    </div>
  )
}
