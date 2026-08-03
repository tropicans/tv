# Technology Stack

**Analysis Date:** 2026-08-03

## Languages

**Primary:**
- TypeScript `^6.0.2` ([backend/package.json](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/package.json)) / `^4.9.5` ([frontend-display/package.json](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/frontend-display/package.json)) - Backend API services and Frontend React components.

**Secondary:**
- JavaScript - Tooling scripts and styling configuration ([frontend-display/tailwind.config.js](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/frontend-display/tailwind.config.js), [find_api.js](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/find_api.js)).
- Shell (Bash) - Container startup and database migration orchestration ([backend/entrypoint.sh](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/entrypoint.sh)).

## Runtime

**Environment:**
- Node.js (Backend: Alpine-based Docker container with Puppeteer/Chromium dependencies; Local: Node v20/v22+).
- Web Browser Runtime (Frontend: Modern Smart TV / Kiosk Web Browsers running single-page React app).

**Package Manager:**
- npm (Separate package manifests and lockfiles in [backend/package.json](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/package.json) and [frontend-display/package.json](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/frontend-display/package.json)).

## Frameworks

**Core:**
- Express `^5.2.1` - Backend REST API server ([backend/src/index.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/src/index.ts)).
- React `^19.2.4` - Frontend single-page display interface ([frontend-display/src/App.tsx](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/frontend-display/src/App.tsx)).

**Testing:**
- Jest (via `react-scripts` `5.0.1`) - Frontend test runner ([frontend-display/package.json](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/frontend-display/package.json)).
- React Testing Library (`@testing-library/react` `^16.3.2`, `@testing-library/jest-dom` `^6.9.1`) - Component rendering and interaction tests ([frontend-display/src/components/CmsDashboard.test.tsx](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/frontend-display/src/components/CmsDashboard.test.tsx)).

**Build/Dev:**
- `react-scripts` `5.0.1` - Frontend build, development server, and bundler.
- Tailwind CSS `^3.4.1` - Utility-first CSS engine ([frontend-display/tailwind.config.js](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/frontend-display/tailwind.config.js)).
- `tsx` `^4.21.0` - Fast TypeScript execution and watcher for backend dev ([backend/package.json](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/package.json)).
- Docker & Docker Compose - Containerized orchestration ([docker-compose.yml](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/docker-compose.yml)).

## Key Dependencies

**Backend:**
- `@prisma/client` `^5.22.0` - PostgreSQL ORM access ([backend/src/prisma.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/src/prisma.ts)).
- `puppeteer` `^24.40.0` - Headless browser automation for room schedule scraping ([backend/src/services/scraper.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/src/services/scraper.ts)).
- `praytimes` `^0.0.5` - Programmatic calculation of prayer times ([backend/src/utils/prayerTimes.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/src/utils/prayerTimes.ts)).
- `node-cron` `^4.2.1` - Recurring background task scheduling ([backend/src/index.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/src/index.ts)).
- `cors` `^2.8.6` - Cross-Origin Resource Sharing middleware.
- `dotenv` `^17.3.1` - Environment variable loading.

**Frontend:**
- `framer-motion` `^12.38.0` - Smooth animation primitives for TV dashboards ([frontend-display/src/components/AgendaDashboard.tsx](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/frontend-display/src/components/AgendaDashboard.tsx)).
- `lucide-react` `^1.7.0` - UI icon set across display widgets and CMS.
- `clsx` `^2.1.1` & `tailwind-merge` `^3.5.0` - Dynamic className construction.

## Configuration

**Environment Variables:**
- Backend ([docker-compose.yml](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/docker-compose.yml), [.env](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/.env)):
  - `DATABASE_URL` - PostgreSQL connection string (`postgresql://user:pass@postgres:5432/corporate_tv`).
  - `PORT` - Express backend listening port (default: `6001`).
  - `TOMTOM_API_KEY` - API key for TomTom traffic status calls.
  - `TICKER_SHEETS_URL` - Published Google Sheets CSV feed URL for ticker announcements.
  - `ADMIN_GOOGLE_EMAIL` - Authorized administrator email address for CMS login.
  - `GOOGLE_CLIENT_ID` - Google OAuth Client ID for identity verification.
- Frontend:
  - `REACT_APP_API_URL` - API base path (build-time CRA env; defaults to `/api` proxy in Nginx).
