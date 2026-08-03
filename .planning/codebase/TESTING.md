# Testing Strategy & Patterns

**Analysis Date:** 2026-08-03

## Testing Architecture

Testing focuses primarily on frontend component correctness, responsive UI layouts, and API contract integration.

### Test Runner & Libraries
- **Test Runner:** Jest (integrated via `react-scripts test` in `frontend-display`).
- **DOM Assertions:** `@testing-library/react` `^16.3.2` and `@testing-library/jest-dom` `^6.9.1`.
- **Environment:** `jsdom` test environment configured via Create React App.

## Test File Locations & Coverage

All frontend unit and component integration tests are co-located in the component source directory [frontend-display/src/components/](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/frontend-display/src/components/):

1. **[AgendaDashboard.test.tsx](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/frontend-display/src/components/AgendaDashboard.test.tsx)** - Tests the dedicated full-screen TV agenda view, event rendering, and date formatting.
2. **[CmsDashboardResponsive.test.tsx](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/frontend-display/src/components/CmsDashboardResponsive.test.tsx)** - Verifies responsive drawer toggle and mobile viewport behaviors for the CMS dashboard.
3. **[CmsDashboardSidebar.test.tsx](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/frontend-display/src/components/CmsDashboardSidebar.test.tsx)** - Tests sidebar navigation links, active route highlights, and section switching in the CMS.
4. **[MeetingList.test.tsx](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/frontend-display/src/components/MeetingList.test.tsx)** - Tests rendering of room meeting schedules, location badges, and empty/loading states.
5. **[ResponsiveLayout.test.tsx](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/frontend-display/src/components/ResponsiveLayout.test.tsx)** - Tests multi-breakpoint grid layout rendering for smart TV screens.

> [!NOTE]
> [frontend-display/src/App.test.tsx](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/frontend-display/src/App.test.tsx) contains default CRA template code (`learn react`) and is not an active behavioral test.

## Running Tests

Execution commands for the frontend test suite:

```bash
# Navigate to frontend package directory
cd frontend-display

# Run test suite in watch mode (interactive)
npm test

# Run test suite non-interactively in CI environment
npm test -- --watchAll=false
```

## Mocking & Integration Test Patterns

- **API Mocking:** Frontend unit tests mock module calls from [frontend-display/src/api.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/frontend-display/src/api.ts) using `jest.mock('../api')` to verify component rendering without making live HTTP calls.
- **Backend Manual Verification Script:** The backend includes a focused standalone date filter verification script at [backend/src/test_date_filter.ts](file:///c:/Users/yudhiar/Downloads/oprek/Dev/tv/backend/src/test_date_filter.ts) for testing Prisma date queries directly.
