import '../styles/globals.css'
import Providers from '@/components/Providers'

export const metadata = {
  // shivhardwarestore.in since 30 Nov 2026 (shivhardware.store lapsed); the bare
  // domain redirects to www, so www is the one address search engines are given.
  metadataBase: new URL('https://www.shivhardwarestore.in'),
  title: 'Shiv Hardware Store — Premium Hardware Solutions',
  description: 'Complete hardware solutions for modern builders. Configure custom doors and windows in seconds. Get accurate pricing and quotes for your construction projects in Ramgarh, Jharkhand.',
  keywords: ['hardware', 'aluminium doors', 'windows', 'calculators', 'Shiv Hardware', 'Ramgarh'],
  authors: [{ name: 'Shiv Hardware Store' }],
  creator: 'Shiv Hardware Store',
  publisher: 'Shiv Hardware Store',
  
  // OpenGraph metadata (used by WhatsApp, Instagram, etc.)
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://www.shivhardwarestore.in',
    siteName: 'Shiv Hardware Store',
    title: 'Shiv Hardware Store — Premium Hardware Solutions',
    description: 'Complete hardware solutions for modern builders. Configure custom doors and windows with accurate pricing calculators.',
    images: [
      {
        url: '/White Logo.png', // Logo used for social previews
        width: 800,
        height: 800,
        alt: 'Shiv Hardware Store logo',
      },
    ],
  },

  // Twitter / X Card metadata
  twitter: {
    card: 'summary_large_image',
    title: 'Shiv Hardware Store — Premium Hardware Solutions',
    description: 'Complete hardware solutions for modern builders. Configure custom doors and windows with accurate pricing calculators.',
    images: ['/White Logo.png'],
    creator: '@shivhardware', // TODO: Replace with actual Twitter handle
  },

  // Favicon / app icon (in metadata, so a page such as the guarantee card can replace it)
  icons: { icon: { url: '/assets/Favicon.png', type: 'image/png' } },

  // Canonical URL: each page its own address. One fixed URL here made every page
  // name the home page as its original, which tells Google to drop the others.
  alternates: {
    canonical: './',
  },

  // Robots
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

// Viewport (exported separately in Next.js 15+)
export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#0b0b0b',
}


export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        {/* Inter font loaded via CDN */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@100;200;300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
      </head>
      <body className="font-sans">
        <Providers>
            {children}
        </Providers>
      </body>
    </html>
  )
}