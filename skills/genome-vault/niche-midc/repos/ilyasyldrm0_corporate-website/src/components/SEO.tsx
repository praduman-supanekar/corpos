import React from "react"
import { Helmet } from "react-helmet-async"

type SEOProps = {
  title?: string
  description?: string
  image?: string
  url?: string
}

export function SEO({
  title = "Nova – Creative Portfolio & Agency",
  description = "A modern, multipurpose portfolio and agency template built with React and TailwindCSS.",
  image = "https://images.unsplash.com/photo-1465101046530-73398c7f28ca?auto=format&fit=crop&w=600&q=80",
  url = "https://yourdomain.com"
}: SEOProps) {
  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:url" content={url} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
    </Helmet>
  )
}
