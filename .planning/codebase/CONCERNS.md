# Technical Debt & Known Concerns

**Analysis Date:** 2026-08-03

## 1. Scraper System Fragility & Environment Dependency

- **Target DOM Vulnerability:** The sarpras portal scraper ([backend/src/services/scraper.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/src/services/scraper.ts)) uses Puppeteer DOM selectors to scrape meeting reservations. Any layout or class changes on the external portal will break automated meeting ingestion.
- **Headless Browser Runtime:** Puppeteer requires Linux Chromium binaries (`chromium`, `nss`, `freetype`) installed in Alpine ([backend/Dockerfile](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/Dockerfile)). Running the scraper locally outside Docker requires a local Chromium executable or proper `PUPPETEER_EXECUTABLE_PATH` settings.

## 2. Component Size & CMS Monolith

- **Large Component Monolith:** [frontend-display/src/components/CmsDashboard.tsx](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/frontend-display/src/components/CmsDashboard.tsx) is over 50,000 bytes in size. It combines modal states, inline API fetching, table rendering, tab management, and form validation in one component file.
- **Refactoring Opportunity:** Extracting sub-tab panels (e.g. `AgendaTab`, `LeaveTab`, `SettingsTab`) into separate UI files will make CMS features easier to test and extend.

## 3. Configuration & Build-Time Environment Coupling

- **CRA Build-time Environment:** `REACT_APP_API_URL` is a compile-time React variable. Changing backend API host targets requires rebuilding the frontend image rather than updating runtime container env flags.
- **Prayer Times Dual Model vs. Runtime Calculation:** Prayer times are calculated dynamically using `praytimes` in [backend/src/utils/prayerTimes.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/src/utils/prayerTimes.ts). The `PrayerTime` Prisma database model exists in schema but is bypassed in favor of direct algorithmic generation.

## 4. Test Suite Maintenance

- **Stale CRA Test Boilerplate:** [frontend-display/src/App.test.tsx](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/frontend-display/src/App.test.tsx) contains un-updated Create React App starter code (`renders learn react link`), which fails if executed directly without updates.
- **Backend Automated Test Coverage:** While backend date filtering is tested via [backend/src/test_date_filter.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/src/test_date_filter.ts), standard Jest unit tests for Express routers and Prisma models are not currently hooked into package scripts.

## 5. Security & Secret Hardcoding

- **Docker Compose Credentials:** Default database passwords (`POSTGRES_PASSWORD: Satepad@ng`) are committed in [docker-compose.yml](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/docker-compose.yml). Production deployments MUST use separate `.env` secrets or environment variable overrides.
- **CORS Configuration:** `cors()` middleware in [backend/src/index.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/src/index.ts) currently permits all origin requests (`*`), which should be restricted to specified TV display origins when exposing APIs to external networks.

## 6. Operational & Network Resilience

- **External API Rate Limits & Failures:** TomTom traffic API calls and Google Sheets CSV sync rely on external network connectivity without cached fallback persistence in database models if external APIs become unreachable.
- **Prisma Schema vs Database Seed:** Database migration flows target Alpine Linux (`linux-musl-openssl-3.0.x`). When updating Prisma schema models, migration scripts must be deployed before running seeds or backend service boot.
