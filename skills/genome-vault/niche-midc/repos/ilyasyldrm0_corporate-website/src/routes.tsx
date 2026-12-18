import React from "react"
import { createBrowserRouter, RouterProvider } from "react-router-dom"
import Layout from "./components/Layout"
import ServicesPage from "./pages/ServicesPage"
import HomeCombined from "./pages/HomeCombined"
import PortfolioPage from "./pages/PortfolioPage"
import AboutPage from "./pages/AboutPage"
import BlogPage from "./pages/BlogPage"
import ContactPage from "./pages/ContactPage"

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <HomeCombined /> },
      { path: "home-combined", element: <HomeCombined /> },
      { path: "services", element: <ServicesPage /> },
      { path: "portfolio", element: <PortfolioPage /> },
      { path: "about", element: <AboutPage /> },
      { path: "blog", element: <BlogPage /> },
      { path: "contact", element: <ContactPage /> }
    ]
  }
])

export default function AppRoutes() {
  return <RouterProvider router={router} />
}
