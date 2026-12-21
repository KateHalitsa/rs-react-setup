# Decision log — Character Catalog (Task 2)

## 2026-12-09 — Router choice

- **Did:** Chose the routing library for the SPA.
- **Options considered:** React Router (declarative vs data mode) vs TanStack Router. Criteria: the API actually needed (nested layout with `Outlet`, dynamic params, search params, navigation), data-loading model, learning cost/bundle size, and how it pairs with later state/query choices. Reading: `docs/router.md` → Getting Started / API Reference / Navigation and Outlet / Hooks; TanStack Router official docs.
- **Decision & justification:** TanStack Router — wants to learn an alternative routing approach in React and type-safe handling of URLs, route params and search params, having used React Router before.
- **Concepts explained:** File-based vs code-based route trees; type-safe params/search; loaders vs component-driven fetching (to explore next).
- **TODO:** Choose file-based vs code-based route tree; set up the router with a nested layout + `Outlet`; URL schema for pagination/detail/search; unit tests; E2E scope.

## 2026-12-09 — Route tree style

- **Did:** Chose how routes are declared for TanStack Router.
- **Options considered:** File-based routing with the Vite plugin (generated `routeTree.gen.ts`) vs code-based route tree. Criteria: type safety, boilerplate, discoverability/scalability, build/generator impact on CI and tests, how it supports the learning goal (type-safe URLs/params/search) and nested layouts. Reading: TanStack Router docs → Quick Start, File-Based Routing vs Code-Based Routing, Type Safety, Search Params.
- **Decision & justification:** File-based routing with the Vite plugin — wants to learn automatic generation of a typed route tree, type-safe URLs/params, and convenient nested routes/layout components.
- **Concepts explained:** The plugin generating `routeTree.gen.ts`; route files exporting the route object; root route + `Outlet`; `RouterProvider`.
- **TODO:** Install router + Vite plugin, create the root layout + index/about + notFound, wire `RouterProvider`; then decide the URL schema for pagination/detail/search.

## 2026-12-09 — Router skeleton

- **Did:** Installed `@tanstack/react-router` + `@tanstack/router-plugin`, wired the plugin in `vite.config.ts`, created `src/routes/__root.tsx` (nav links + `Outlet` + `notFoundComponent`), `src/routes/index.tsx` placeholder, `src/routes/about.tsx` (author + React course link), `src/router.ts` (`createRouter` + `Register` types), switched `src/main.tsx` to `RouterProvider`. After review: removed unused React import in `__root.tsx`, added "Back to Home" link on the 404 page.
- **Options considered:** Follows the logged file-based routing choice; route file layout was driven by it.
- **Decision & justification:** File-based routing (see previous entry) — no additional decision at this step.
- **Concepts explained:** `Outlet` for nested rendering, `notFoundComponent` for unknown routes, `Register` module augmentation for type-safe links, generated `routeTree.gen.ts`.
- **TODO:** Add `src/routeTree.gen.ts` to `ignorePatterns` in `.oxfmtrc.json` and `.oxlintrc.json` and to `coverage.exclude` (format still fails on it); replace the old `App`/`App.test.tsx` with routing tests later.

## 2026-12-09 — URL schema

- **Did:** Chose how pagination, search and the selected character are represented in the URL.
- **Options considered:** A — page/search as search params + detail as a nested route param (`/characters?page=2&search=rick`, `/characters/$characterId?page=2&search=rick`); B — page and detail as path params + search as query (`/characters/page/$page?search=rick`, `/characters/page/$page/$characterId?search=rick`); C — everything in query (`/?page=2&search=rick&character=1`, conflicts with Feature 4 route-param/Outlet requirement). Criteria: shareable/bookmarkable links, back/forward behavior, URL always matching visible state, clarity and unambiguity of paths, nesting under `Outlet`, type-safe params/search in TanStack, unknown path/id behavior. Reading: `docs/router.md` → Basic Routing (URL values), Hooks (`useSearchParams`, `useParams`); TanStack Router docs → Search Params (`validateSearch`), Path Params, Nested Routes / Outlet, `Link` with `search`/`params`.
- **Decision & justification:** A — separates list state (page and search) from the selected character while keeping URLs clear.
- **Concepts explained:** Search params via `validateSearch` vs path params; detail as child route rendered through the list route's `Outlet`; keeping `page` in the URL (including `?page=1`).
- **TODO:** Build `/characters` (list + `Outlet` + pagination/search) and `/characters/$characterId`; decide data fetching (loaders vs component-level) before fetching; E2E scope later.

## 2026-12-09 — Data loading, API and `/` route

- **Did:** Chose how route data is fetched, which API to use, and what `/` does.
- **Options considered:** TanStack Router route loaders (`validateSearch` + `loaderDeps` + `loader`, `pendingComponent` / `errorComponent`, `useLoaderData`) vs component-level fetching (typed API module + `useEffect`/custom hook or a query library). Criteria: where loading/error state lives, how URL params/search trigger reloads, when the loading indicator shows, testability with mocked network, fit with TanStack Router type safety. Reading: TanStack Router docs → Data Loading (loaders, `loaderDeps`, `pendingComponent`, `errorComponent`, `useLoaderData`), Search Params (`validateSearch`); `docs/router.md`.
- **Decision & justification:** Declined by student — chose TanStack Router route loaders but gave no reason; justification still owed. Also: `/` redirects to `/characters` (list); API is Disney API (`https://api.disneyapi.dev/character`, docs https://disneyapi.dev/docs/).
- **Concepts explained:** Loader flow (`validateSearch` → `loaderDeps` → `loader` → `useLoaderData`), pending/error/not-found components; Disney API response shape (`info.totalPages`, `data`, `name` filter, CORS `*`, missing id returns HTTP 200 with `data: []`, non-numeric id returns unrelated data, `info.count` is per-page count, `nextPage`/`previousPage` unreliable).
- **TODO:** API module + types; list route with loader, pagination and URL-synced search; detail child route via `Outlet` with loading indicator and close control; unit test strategy; E2E scope.

## 2026-12-09 — Unit testing strategy

- **Did:** Chose the Vitest + RTL testing approach for Feature 8.
- **Options considered:** A1 router-integration tests (`RouterProvider` + `createRouter` with `createMemoryHistory`, mocked `fetch`) vs A2 isolated component/API unit tests (props/callbacks + mocked `fetch`) vs A3 hybrid (A2 for pure components and API module + A1 for key routes). Criteria: what Feature 8 requires (routing, pagination, detail, mocked network, coverage thresholds), confidence vs speed, duplication with E2E, mock complexity, resilience to refactoring. Reading: `docs/README.md` → Vitest/RTL; TanStack Router docs → Testing; Vitest (`vi.stubGlobal`/`vi.mock`), RTL role queries.
- **Decision & justification:** A3 hybrid — combines fast isolated feedback with confidence in routing integration without relying on E2E for every behavior.
- **Concepts explained:** Creating an isolated router per test with `createMemoryHistory`; mocking `fetch` with `vi.stubGlobal`; role-based queries and `userEvent`; how component vs router tests divide coverage.
- **TODO:** Test helpers/fixtures; API tests; component tests; router integration tests; remove old `App` placeholder/test; keep coverage ≥ thresholds.

## 2026-12-09 — E2E scope & structure

- **Did:** Chose Playwright E2E scope, structure, server and API strategy.
- **Options considered:** Journeys (pagination, open/close detail, search, 404, plus deep links and reload); organization (page-object helpers in `e2e/pages/` vs inline selectors); server (`webServer` with `pnpm build && pnpm preview` vs manual server); network (real API vs `page.route()` stubs); locators (role-based); shared fixtures/helpers. Criteria: readability/maintainability, duplication, user-visible behavior via role-based locators, determinism, CI integration. Reading: Playwright docs → Locators, Page Object Models, `webServer`; `docs/README.md` → Playwright.
- **Decision & justification:** Page Object Model in `e2e/pages/` + separate specs; scenarios: pagination, open/close detail, search, 404, deep links and reload; `webServer` running `pnpm build && pnpm preview`; deterministic stubs via `page.route()` with fixtures; role-based locators (`getByRole`, `getByLabel`, `getByText`); shared navigation/API fixtures/helpers.
- **Concepts explained:** Page objects and shared fixtures; network stubbing with `page.route()`; role-based locators; production-preview `webServer` in Playwright config (already present in `playwright.config.ts`).
- **TODO:** Write E2E helpers/fixtures and specs in `e2e/`; replace starter `example.spec.ts`; run `pnpm e2e` headless.
