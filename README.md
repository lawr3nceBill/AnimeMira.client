# Amira

An anime streaming and browsing web app built with Next.js and React.

## Tech Stack

- **Framework:** Next.js 15 (App Router, Turbopack)
- **UI:** React 19, Tailwind CSS 4
- **Video Player:** Artplayer with HLS.js
- **Icons:** Lucide React
- **Language:** TypeScript

## Features

- Spotlight carousel and trending anime on the homepage
- Anime detail pages with episode lists and character info
- Video player with HLS streaming, auto-skip, chapter support, and subtitle upload
- Search, genre filtering, A-Z list, category pages, and schedule view
- SEO support with sitemap and robots.txt generation
- Responsive design

## Getting Started

### Prerequisites

- Node.js (v18+)
- npm

### Installation

```bash
cd Amira.client
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm start
```

## Project Structure

```
src/
  app/
    anime/[id]/          # Anime detail and watch pages
    az-list/             # A-Z anime listing
    category/[category]/ # Category browsing
    genre/[genre]/       # Genre browsing
    schedule/            # Airing schedule
    search/              # Search page
    components/
      homecards/         # Homepage cards (spotlight, trending, etc.)
      layout/            # Header and Footer
      player/            # Video player and plugins
    types/               # TypeScript type definitions
  config/                # Site configuration
```

## License

MIT
