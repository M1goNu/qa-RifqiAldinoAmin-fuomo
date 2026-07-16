# FUOMO Homepage Automation — Playwright + TypeScript

Automated end-to-end test suite for the homepage (no login) of the FUOMO
staging environment: `https://fe-stage.fuomo.id`.

Built with **Playwright**, **TypeScript**, and **Node.js**, runnable both
locally and via **GitHub Actions** CI.

## Project Structure

```
project-root/
├── tests/
│   ├── fixtures/
│   │   └── navLinks.ts        # shared test data (nav labels + expected routes)
│   ├── homepage.spec.ts       # Scenario 1 & 2 (page load, core UI sections)
│   ├── navigation.spec.ts     # Scenario 3 (nav link navigation)
│   └── responsive.spec.ts     # Scenario 4 / bonus (desktop & mobile viewport)
├── pages/
│   └── HomePage.ts            # Page Object Model for the homepage
├── .github/workflows/
│   └── playwright.yml         # CI pipeline (GitHub Actions)
├── playwright.config.ts
├── tsconfig.json
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

## 1. Setup

Requirements: Node.js 18+ (CI uses Node 20).

```bash
npm install
npx playwright install --with-deps chromium
```

Base URL is configurable via environment variable (bonus point). Copy the
example env file if you want to override it locally:

```bash
cp .env.example .env
# .env
BASE_URL=https://fe-stage.fuomo.id
```

If `BASE_URL` is not set, the suite falls back to the staging URL above
(see `playwright.config.ts`).

## 2. Running Tests Locally

```bash
# Run the full suite (desktop + mobile projects, all spec files)
npm test

# Run only against the desktop project
npm run test:desktop

# Run only against the mobile project
npm run test:mobile

# Run headed (see the browser)
npm run test:headed

# Debug mode (step through with Playwright Inspector)
npm run test:debug

# Open the last HTML report
npm run report
```

Reports are generated after every run:
- `playwright-report/` — HTML report (`npm run report` to view)
- `test-results/junit-report.xml` — JUnit XML report (for CI dashboards)
- `test-results/` — traces, screenshots, videos for failed tests only

## 3. How CI Runs the Tests

CI is implemented with **GitHub Actions** at
`.github/workflows/playwright.yml`. It triggers on:
- every push to `main`
- every pull request targeting `main`
- manual trigger (`workflow_dispatch`)
- a daily schedule (01:00 UTC / 08:00 WIB), to catch staging regressions
  that aren't tied to a code change in this repo

Pipeline steps:
1. **Checkout repository**
2. **Setup Node.js 20** (with npm cache)
3. **Install dependencies** — `npm ci`
4. **Install Playwright browsers** — `npx playwright install --with-deps chromium`
5. **Run tests** — `npx playwright test` (with `CI=true` and `BASE_URL` injected as env vars)
6. **Upload artifacts** (always, even on failure):
   - HTML report
   - JUnit XML report
   - Traces/screenshots/videos for any failed test

Reports can be downloaded from the workflow run's **Artifacts** section in
the GitHub Actions UI.

## 4. Testing Strategy

- **Page Object Model (POM)** — `pages/HomePage.ts` encapsulates all
  homepage locators and high-level actions. Spec files only describe
  *what* is being verified, not *how* to find elements, so a future markup
  change only requires updating the POM.
- **Locator strategy (stability first)** — locators are role/accessible-name
  based (`getByRole('banner')`, `getByRole('navigation')`,
  `getByRole('link', { name })`, etc.) instead of CSS classes or `nth`
  selectors, since this is a Next.js app where class names are
  auto-generated and change across builds. Role-based locators reflect
  what an actual user/screen-reader perceives and are far less brittle.
- **Test data separation** — nav link labels and expected destination paths
  live in `tests/fixtures/navLinks.ts` so scenarios stay declarative and
  easy to extend when the menu changes.
- **Independent, parallel-safe tests** — every test calls `homePage.goto()`
  itself rather than relying on shared/previous state, so tests can run in
  parallel and in any order (`fullyParallel: true`).
- **Retry for flaky tests (bonus)** — CI retries a failed test up to 2
  times before marking it as failed (1 retry locally), since staging
  environments and network conditions can be noisy.
- **Screenshot / trace / video on failure only (bonus)** — keeps reports
  small while still giving enough evidence to debug a CI-only failure
  without needing to reproduce it locally.
- **Cross-viewport coverage (bonus)** — the suite runs against two
  Playwright projects, `desktop-chrome` and `mobile-chrome`
  (`playwright.config.ts`), and `tests/responsive.spec.ts` additionally
  pins explicit Desktop (1440×900) and Mobile (390×844) viewports so the
  responsive requirement is verified deterministically in one place.
- **Dual reporting** — HTML report for humans, JUnit XML for CI
  tooling/dashboards that can parse test results (e.g. GitHub PR checks,
  other CI systems that ingest JUnit).

## 5. Assumptions

Since the assignment allows assuming the most reasonable interpretation for
anything unclear, the following assumptions were made:

1. **"Homepage without login"** is interpreted as the public root route `/`
   of `https://fe-stage.fuomo.id`, with no authentication step performed
   before or during the tests.
2. **"Logo website"** is identified as the link in the page header whose
   accessible name contains "FUOMO" and that points back to `/` — this is
   the clickable brand mark in the top navigation bar.
3. **"Navigation menu"** refers to the primary header navigation
   (`What's Hot`, `Find Creators`, `Find Store`, `Blog`), verified via the
   `navigation` landmark role rather than a specific CSS selector.
4. **"Hero banner atau main section"** is verified by checking that the
   page's `<main>` landmark and its first level-1 heading are visible and
   non-empty, since the homepage uses a rotating hero carousel rather than
   one fixed static banner image — asserting on the semantic heading is
   more stable than asserting on a specific slide/image.
5. **Nav link chosen for Scenario 3** ("navigation link berfungsi") is
   **"Find Store"** (`/store`), since it deterministically routes to a
   dedicated page. The other three nav links are additionally smoke-tested
   for visibility only, in `navigation.spec.ts`.
6. **CI platform**: GitHub Actions was chosen per the assignment's option,
   using only Chromium in CI to keep pipeline runtime reasonable; the
   config supports adding `firefox`/`webkit` projects the same way if
   broader browser coverage is required later.
7. **Retry counts** (2 in CI, 1 locally) and **worker counts** (2 in CI) are
   chosen as reasonable defaults for a shared CI runner; there is no
   assignment-mandated number.
8. Environment/staging content (creator listings, testimonials, store
   items) is **dynamic and unauthenticated user-generated content**, so no
   test asserts on specific product/creator names — only on structural UI
   elements (logo, nav, hero, footer) that are stable regardless of content.

## 6. Notes on Bonus Points Implemented

| Bonus point | Where |
|---|---|
| Page Object Model | `pages/HomePage.ts` |
| Env var for base URL | `playwright.config.ts` + `.env.example` |
| Screenshot on failure | `playwright.config.ts` → `use.screenshot: 'only-on-failure'` |
| Parallel test execution | `playwright.config.ts` → `fullyParallel: true`, `workers` |
| Retry for flaky tests | `playwright.config.ts` → `retries` |
