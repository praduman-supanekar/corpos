# Components

This directory contains all the reusable UI components for the Harbor Estates real estate website.

## Components Overview

### `Navigation.tsx`
- **Purpose**: Fixed top navigation bar with mobile menu
- **Features**: Brand logo, navigation links, CTA buttons, responsive mobile menu
- **State**: Uses React `useState` for mobile menu toggle

### `Hero.tsx`
- **Purpose**: Main hero section with headline and lead capture form
- **Features**: Stats display, dual CTAs, property search form with market/budget/style filters

### `FeaturedProperties.tsx`
- **Purpose**: Showcase featured real estate listings
- **Features**: Property cards with images, badges, pricing, and details

### `Neighborhoods.tsx`
- **Purpose**: Display neighborhood highlights and inventory
- **Features**: Area cards with images, descriptions, average prices, and active listings

### `Advisory.tsx`
- **Purpose**: Value proposition and client testimonials
- **Features**: Service insights, client quotes, market memo callout

### `Contact.tsx`
- **Purpose**: Lead capture form for advisor introductions
- **Features**: Contact form with name, email, and goals textarea

### `Footer.tsx`
- **Purpose**: Site footer with copyright and links
- **Features**: Copyright notice, privacy/careers/offices links

## Usage

Import individual components:
```tsx
import Navigation from "@/components/Navigation";
import Hero from "@/components/Hero";
```

Or import multiple at once via barrel export:
```tsx
import { Navigation, Hero, Footer } from "@/components";
```

## Structure Benefits

- **Modularity**: Each section is self-contained and easy to modify
- **Reusability**: Components can be reused across different pages
- **Maintainability**: Changes to one section don't affect others
- **Scalability**: Easy to add new sections or modify existing ones
- **Type Safety**: Full TypeScript support with defined types

