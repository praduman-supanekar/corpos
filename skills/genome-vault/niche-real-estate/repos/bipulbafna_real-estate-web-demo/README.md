# 🏠 Harbor Estates - Luxury Real Estate Website

A modern, full-featured real estate platform built with Next.js, TypeScript, and Tailwind CSS.

## ✨ Features

### 🏘️ Property Listings
- **13 luxury properties** across major US cities
- Auto-scrolling carousels with elegant navigation
- Save to wishlist functionality
- Dynamic property detail pages
- 5-image galleries with auto-highlight animation

### 🖼️ Virtual Tours
- Immersive full-screen experience
- Room-by-room navigation
- Keyboard controls (arrow keys, ESC)
- Thumbnail quick navigation

### 💾 Wishlist System
- Save favorite properties
- localStorage persistence
- Real-time counter in navigation
- Dedicated wishlist page

### 📧 Contact Forms
- **3 functional forms**: Hero search, Property showing, Connect
- Email integration via Resend API
- Auto-fill with context
- Success/error feedback

### 🎨 Design & Animations
- Framer Motion animations throughout
- Confetti celebration on Advisory section
- Auto-scrolling carousels
- Responsive dark/light themes
- Emerald and slate color palette

### 🏘️ Neighborhoods
- 9 featured neighborhoods
- Preview tour requests with auto-fill
- Average pricing and inventory

## 🚀 Tech Stack

- **Framework**: Next.js 16
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Carousel**: Embla Carousel
- **Email**: Resend API
- **Icons**: Heroicons (SVG)
- **Images**: Unsplash (via Next.js Image)

## 📦 Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## 🔧 Configuration

### Email Setup (Resend)

1. Sign up at [resend.com](https://resend.com)
2. Get your API key
3. Create `.env.local`:

```env
RESEND_API_KEY=your_resend_api_key_here
```

4. Restart dev server

Emails will be sent to: **jainbipul435@gmail.com**

## 📁 Project Structure

```
src/
├── app/
│   ├── api/contact/      # Email API endpoint
│   ├── property/[id]/    # Dynamic property pages
│   ├── wishlist/         # Saved properties page
│   └── page.tsx          # Home page
├── components/
│   ├── Navigation.tsx    # Header with wishlist counter
│   ├── Hero.tsx          # Hero section with search
│   ├── FeaturedProperties.tsx  # Property carousel
│   ├── Neighborhoods.tsx # Neighborhood carousel
│   ├── Advisory.tsx      # Testimonials & stats
│   ├── Contact.tsx       # Contact section
│   ├── ContactForm.tsx   # Form with auto-fill
│   ├── VirtualTour.tsx   # 360 tour experience
│   └── Footer.tsx        # Social links & newsletter
├── contexts/
│   └── WishlistContext.tsx  # Global wishlist state
└── data/
    └── properties.ts     # Property database

```

## 🎯 Key Features Showcase

### Property Detail Pages
- `/property/1` - Skyline Manor Penthouse
- `/property/2` - Golden Gate Townhome
- `/property/3` - Palm Grove Estate
- ... and 10 more!

### Wishlist
- `/wishlist` - View saved properties
- Real-time sync across all pages
- Persistent across sessions

## 🌐 Live URLs

- **Home**: http://localhost:3000
- **Wishlist**: http://localhost:3000/wishlist
- **Property Detail**: http://localhost:3000/property/[1-13]

## 📧 Email Features

All forms send emails to **jainbipul435@gmail.com** with:
- Professional HTML templates
- Property/neighborhood context
- Customer contact information
- Timestamp

## 🎨 Design Highlights

- **Dark navigation** with emerald accents
- **Auto-scrolling carousels** (3-3.5s intervals)
- **Confetti animation** on Advisory section
- **Image auto-highlight** (2s intervals on detail pages)
- **Elegant footer** with social media icons
- **Responsive** on all devices

## 📱 Responsive Breakpoints

- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

## 🔐 Security

- API keys in `.env.local` (not committed)
- Form validation on client and server
- XSS protection with Next.js
- Secure email handling

## 📄 License

Private project - All rights reserved

## 👨‍💻 Developer

**Bipul Bafna**
- GitHub: [@bipulbafna](https://github.com/bipulbafna)
- Email: jainbipul435@gmail.com

---

Built with ❤️ using Next.js and Tailwind CSS

