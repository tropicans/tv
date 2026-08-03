# External Integrations

**Analysis Date:** 2026-08-03

## External APIs & Services

### 1. TomTom Traffic Flow API
- **Purpose:** Fetches real-time traffic flow speed, free-flow speed, and travel delays for corporate location monitoring.
- **Endpoint:** `https://api.tomtom.com/traffic/services/4/flowSegmentData/relative0/10/json`
- **Implementation:** [backend/src/routes/display.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/src/routes/display.ts) (`GET /api/display/traffic`)
- **Authentication:** `TOMTOM_API_KEY` query parameter / environment variable.

### 2. Open-Meteo Weather API
- **Purpose:** Provides current weather metrics and hourly forecast data (temperature, rain probability, weather codes) for Jakarta.
- **Endpoints:**
  - `https://api.open-meteo.com/v1/forecast?latitude=-6.2088&longitude=106.8456&current_weather=true`
  - `https://api.open-meteo.com/v1/forecast?latitude=-6.25&longitude=106.88&hourly=temperature_2m,precipitation_probability,weathercode&timezone=Asia%2FJakarta`
- **Implementation:** [backend/src/routes/display.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/src/routes/display.ts) and [frontend-display/src/components/HourlyWeather.tsx](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/frontend-display/src/components/HourlyWeather.tsx)
- **Authentication:** Public API (no key required).

### 3. Google Sheets Announcement Feed
- **Purpose:** Synchronizes announcement tickers from a published corporate Google Sheet CSV feed.
- **Source:** External URL configured in `TICKER_SHEETS_URL`.
- **Implementation:** [backend/src/services/ticker.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/src/services/ticker.ts) (`syncTickerFromSheets()`) and `POST /api/sync/ticker` in [backend/src/routes/sync.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/src/routes/sync.ts).
- **Format:** CSV stream parsed into `Announcement` Prisma records.

### 4. Sarpras PPKASN Portal Scraper
- **Purpose:** Scrapes upcoming room reservations and meeting schedules from the internal sarpras PPKASN web portal.
- **Mechanism:** Puppeteer headless Chromium automation targeting external web UI.
- **Implementation:** [backend/src/services/scraper.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/src/services/scraper.ts) (`scrapeMeetings()`)
- **Trigger:** Automatic run 10s post-boot, then scheduled via `node-cron` every 30 minutes in [backend/src/index.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/src/index.ts), plus manual trigger via `POST /api/sync/meetings`.

### 5. Google OAuth Authentication
- **Purpose:** Authenticates administrative users attempting to access the CMS management dashboard.
- **Implementation:** [backend/src/routes/auth.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/src/routes/auth.ts) (`POST /api/auth/google`) and [backend/src/routes/auth.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/src/routes/auth.ts#L8) (`authMiddleware`).
- **Config:** `ADMIN_GOOGLE_EMAIL` and `GOOGLE_CLIENT_ID`.
- **Verification:** Verifies Google ID tokens or validates against configured admin email.

## Databases & Persistence

### PostgreSQL Database
- **Container:** `corporate-tv-postgres` (`postgres:15-alpine`) defined in [docker-compose.yml](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/docker-compose.yml).
- **Port:** Exposed on host port `:6000` mapped to container `:5432`.
- **ORM:** Prisma 5.22.0 targeting schema in [backend/prisma/schema.prisma](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/prisma/schema.prisma).
- **Key Models:** `Announcement`, `Meeting`, `Kpi`, `PrayerTime`, `DisplaySettings`, `AgendaEvent`, `EmployeeLeave`, `SystemSetting`.

## Networking & Proxying

### Nginx Proxy (Frontend Container)
- **Implementation:** [frontend-display/nginx.conf](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/frontend-display/nginx.conf)
- **Role:** Serves static CRA React production build on container port `:80` (mapped to host `:6002`) and proxies `/api/` HTTP traffic directly to backend container `http://backend:6001/api/`.
