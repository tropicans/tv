# Codebase Directory Structure

**Analysis Date:** 2026-08-03

## Root Layout

```
.
├── .agents/               # Agent configuration, tools, and skills definitions
├── .blackbox/             # Blackbox project metadata and history
├── .planning/             # GSD planning documents and codebase map
│   └── codebase/          # Codebase documentation (STACK, ARCHITECTURE, etc.)
├── backend/               # Express + Prisma + Puppeteer backend application
├── frontend-display/      # React + Tailwind CSS corporate TV frontend application
├── stitch/                # Visual design system references & HTML prototypes (non-runtime)
├── AGENTS.md              # AI pair-programming instructions & workspace rules
├── BLACKBOX.md            # Visual design notes for stitch references
├── docker-compose.yml     # Multi-container orchestration (Postgres, Backend, Frontend)
└── README.md              # High-level workspace overview
```

## Backend Directory (`backend/`)

```
backend/
├── prisma/
│   ├── migrations/        # SQL migration history
│   ├── schema.prisma      # Prisma data model definitions
│   └── seed.ts            # Initial seed script for DB initialization
├── src/
│   ├── middleware/        # Express middleware (auth, error handling)
│   ├── routes/            # Express API endpoint router modules
│   │   ├── agenda.ts      # Agenda and leave management endpoints
│   │   ├── auth.ts        # Google OAuth verification & authMiddleware
│   │   ├── display.ts     # Public display widget data endpoints
│   │   └── sync.ts        # Manual sync trigger endpoints
│   ├── services/          # Business logic & external scraping background jobs
│   │   ├── scraper.ts     # Puppeteer scraper for room meetings
│   │   ├── slidesScraper.ts # Scraper for Google Slides content
│   │   └── ticker.ts      # Google Sheets CSV ticker synchronization
│   ├── utils/             # Helper utilities (e.g. prayerTimes.ts)
│   ├── index.ts           # Main Express server entry point
│   ├── prisma.ts          # Shared Prisma client singleton instance
│   └── test_date_filter.ts # Development date utility test script
├── Dockerfile             # Multi-stage Docker build with Chromium dependencies
├── entrypoint.sh          # Container startup script (Prisma migrate + node start)
├── package.json           # Backend dependency manifest & npm scripts
└── tsconfig.json          # TypeScript compiler configuration
```

## Frontend Directory (`frontend-display/`)

```
frontend-display/
├── public/                # Static HTML assets & favicon
├── src/
│   ├── assets/            # Static imagery and media assets
│   ├── components/        # React UI display widgets & CMS components
│   │   ├── ui/            # Reusable primitive UI subcomponents
│   │   ├── AgendaDashboard.tsx   # Standalone full-screen Agenda TV view
│   │   ├── AnnouncementTicker.tsx# Scrolling announcement banner
│   │   ├── CanvaEmbed.tsx        # Canva design embed container
│   │   ├── Clock.tsx             # Digital clock & date header display
│   │   ├── CmsDashboard.tsx      # Comprehensive CMS Admin management UI
│   │   ├── FeaturedAnnouncement.tsx # Featured hero announcement banner
│   │   ├── Header.tsx            # Top TV banner header (logo, clock, status)
│   │   ├── HourlyWeather.tsx     # Weather widget with hourly forecasts
│   │   ├── KpiCards.tsx          # Key Performance Indicator metrics cards
│   │   ├── MeetingList.tsx       # Live room reservation schedule list
│   │   ├── OfficeStatus.tsx      # Corporate office status indicator
│   │   ├── PrayerTimes.tsx       # Islamic prayer times display widget
│   │   └── VideoEmbed.tsx        # Video streaming / promo embed container
│   ├── hooks/             # Custom React hooks (state/fetching wrappers)
│   ├── lib/               # Utility functions (cn styling helpers)
│   ├── api.ts             # Typed API client functions for backend calls
│   ├── App.css            # Custom CSS overrides
│   ├── App.tsx            # Root React application layout & mode switching
│   ├── index.css          # Tailwind CSS directives & global styling
│   ├── index.tsx          # React DOM root render entry point
│   └── types.ts           # Shared TypeScript interfaces & types
├── nginx.conf             # Nginx reverse proxy & static file server config
├── Dockerfile             # Multi-stage build (Node build -> Nginx static host)
├── package.json           # Frontend dependency manifest & CRA scripts
└── tailwind.config.js     # Tailwind CSS theme customization & tokens
```

## Key Location Reference Table

| Target Component | Source Location | Description |
|------------------|-----------------|-------------|
| Backend Entrypoint | [backend/src/index.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/src/index.ts) | Express app setup, middleware, cron, server listener |
| Prisma Schema | [backend/prisma/schema.prisma](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/prisma/schema.prisma) | PostgreSQL database model schemas |
| Meeting Scraper | [backend/src/services/scraper.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/src/services/scraper.ts) | Puppeteer Web scraper for sarpras meetings |
| Display Router | [backend/src/routes/display.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/src/routes/display.ts) | `/api/display` REST API handlers |
| Frontend Entrypoint | [frontend-display/src/index.tsx](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/frontend-display/src/index.tsx) | CRA React DOM mount |
| Main App Layout | [frontend-display/src/App.tsx](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/frontend-display/src/App.tsx) | App mode switching & layout assembly |
| API Client | [frontend-display/src/api.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/frontend-display/src/api.ts) | Frontend fetch helpers targeting `/api/` |
| Container Orchestration | [docker-compose.yml](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/docker-compose.yml) | Docker service definitions (`postgres`, `backend`, `frontend-display`) |
