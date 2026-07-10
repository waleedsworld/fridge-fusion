# Testing

This project has an automated test suite with two layers.

## Unit & component tests (Vitest + Testing Library)

Fast tests that run in a jsdom environment. They cover pure helpers, hooks, and
UI primitives:

- `src/lib/utils.test.ts` — the `cn` class-merge helper
- `src/lib/api-client.test.ts` — the meal-plan / calorie API client (fetch mocked)
- `src/hooks/use-mobile.test.tsx` — the responsive `useIsMobile` hook
- `src/components/ui/button.test.tsx` — the `Button` component + `buttonVariants`
- `src/components/ThemeProvider.test.tsx` — theme persistence & `useTheme`

Run them:

```bash
npm run test            # single run
npm run test:watch      # watch mode
npm run test:coverage   # with a coverage report
```

Config lives in `vitest.config.ts`; shared setup (jsdom polyfills, jest-dom
matchers, cleanup) is in `src/test/setup.ts`.

## End-to-end smoke tests (Playwright)

`e2e/smoke.spec.ts` drives the built production bundle in headless Chromium and
checks the critical public flows: the landing page loads, key marketing/product
sections render, Sign In navigates to `/auth`, and unknown routes serve the 404
page. Playwright builds and serves the app automatically via `vite preview`.

```bash
npx playwright install --with-deps chromium   # first time only
npm run test:e2e
```

Config lives in `playwright.config.ts`. Override the preview port with
`PLAYWRIGHT_PORT`.

## CI

`.github/workflows/ci.yml` runs on pushes and PRs: one job installs, lints
(advisory), builds, and runs the unit suite; a second job runs the Playwright
e2e tests and uploads the HTML report as an artifact.
