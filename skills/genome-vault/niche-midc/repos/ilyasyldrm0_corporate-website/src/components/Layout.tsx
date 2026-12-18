import React from "react"
import { Navbar } from "./Header/Navbar"
import { ThemeProvider } from "./ThemeProvider"
import { Outlet } from "react-router-dom"
import { Footer } from "./Footer"

/**
 * Layout wraps all pages with theme, navigation, and footer.
 * Responsive container and consistent background for all breakpoints.
 */
export default function Layout() {
  return (
    <ThemeProvider>
      <div className="min-h-screen flex flex-col bg-white dark:bg-black text-gray-900 dark:text-gray-100 transition-colors">
        <Navbar />
        <main className="flex-1 w-full max-w-full">
          <Outlet />
        </main>
        <Footer />
      </div>
    </ThemeProvider>
  )
}
