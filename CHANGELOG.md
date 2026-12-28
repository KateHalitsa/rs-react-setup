# Decision log — Mini-shop (Task 3)

## 2026-12-24 — State library

- **Did:** Chose the global state library for the Mini-shop.
- **Options considered:** Redux Toolkit vs Zustand. Criteria: structure vs boilerplate, selective subscriptions / partial updates, immutability model, DevTools/middleware, testability and resetting the store between tests, pairing with the Task 4 query library (Redux Toolkit → RTK Query; Zustand → TanStack Query). Reading: `docs/state-management.md` → Theory (both paths) and Questions to weigh; official Redux Toolkit and Zustand docs.
- **Decision & justification:** Zustand — simple and flexible global state with minimal boilerplate, supports selective subscriptions, pairs well with TanStack Query; has already used Redux Toolkit in other projects.
- **Concepts explained:** Selective subscriptions via selectors, minimal store setup, pairing with Task 4 (Zustand → TanStack Query).
- **TODO:** Decide store shape/slices (products vs cart, cart item shape, derived totals, selectors), then Context vs store for the theme.

## 2026-12-24 — Store shape and slices

- **Did:** Decided what lives in the Zustand store, how cart items are shaped, how derived values are computed, and where products come from.
- **Options considered:** Products: products slice / separate stores / cart-only in store; cart item: `{ productId, quantity }` vs a copy of product fields; derived values: selectors vs stored state (with `useShallow` for multi-value selections); products source: FakeStore API vs local `products.json`. Criteria: server vs client state, selective subscriptions and partial updates, single source of truth, staleness after reload, persistence size, selector stability/re-renders, testability/mocking. Reading: `docs/state-management.md` → Zustand path (Introduction, Updating state, Best Practices, TypeScript guide) and Questions to weigh; Zustand docs → Selectors, `useShallow`, Testing.
- **Decision & justification:** Only the cart lives in Zustand (products are server state and will be handled by TanStack Query in Task 4); cart item is `{ productId, quantity }` to avoid duplicating product data that can become stale; item count, total quantity and total price are derived through selectors (use `useShallow` when selecting several values to avoid extra re-renders); products come from the FakeStore API to practice async loading and error handling.
- **Concepts explained:** Server state vs client state, derived state via selectors, selector stability and `useShallow`, why only the cart is persisted.
- **TODO:** Decide Context vs store for the theme and write the rationale (Feature 6); cart persistence approach; router; unit testing strategy; E2E scope.

## 2026-12-24 — Context vs store (theme vs cart)

- **Did:** Decided where theme and cart state live and wrote the written rationale required by Feature 6.
- **Options considered:** Theme in Context vs store; cart in Context vs store; initial theme options (light default vs system preference vs `localStorage`). Criteria: how often the value changes, how many components consume it, Context having no selective subscriptions (every consumer re-renders on any value change) vs Zustand selectors, and simplicity vs theme persistence (not required). Reading: `docs/context-api.md` → Understanding Context API (`createContext`, Passing Data Deeply with Context, `use`); `docs/state-management.md` → Zustand Selectors.
- **Decision & justification:** Theme stays in Context API because it changes rarely but is used across many components, so Context is sufficient for managing it. Cart lives in Zustand because it updates often and selectors let components subscribe only to the data they need, avoiding unnecessary re-renders. Initial theme is `light` by default with no `localStorage` persistence, since theme persistence is not required and the implementation stays simple.
- **Concepts explained:** Context re-render behavior (all consumers re-render when the provider value changes, no selective subscription), Zustand selector subscriptions, appropriate uses of Context vs store, toggling the theme attribute only in a `useEffect`.
- **TODO:** Choose cart persistence approach (`persist` middleware vs custom hook/store subscription); light router decision; unit testing strategy; E2E scope.

## 2026-12-24 — Cart persistence approach

- **Did:** Chose how the cart is persisted to `localStorage`.
- **Options considered:** Zustand `persist` middleware vs a custom mechanism (store subscription or custom hook reading/writing `localStorage`). Criteria: where sync logic lives, rehydration on load, persisting only the cart, testability and reset between tests, amount of code/control, handling invalid or outdated stored data. Reading: Zustand docs → Persist middleware (`persist`, `partialize`, `createJSONStorage`, hydration/versioning); `docs/state-management.md` → Zustand path and Questions to weigh (Tooling, Testing); `docs/README.md` → Cart persistence.
- **Decision & justification:** Zustand `persist` middleware — no need to implement a custom mechanism, less boilerplate, and automatic hydration of data when the store initializes.
- **Concepts explained:** `persist` middleware, `partialize` to persist only the cart, hydration on store initialization, testing with mocked/cleared `localStorage`.
- **TODO:** Light router decision (React Router / TanStack Router / none); unit testing strategy; E2E scope.

## 2026-12-25 — Router

- **Did:** Chose the router and the app's views/navigation.
- **Options considered:** React Router vs TanStack Router vs no router. Criteria: what "persists across navigation" (Features 4 and 9) actually requires, setup cost vs benefit, familiarity from previous tasks, type safety, fit with the rest of the stack, impact on deployment (SPA fallback) and E2E. Reading: `docs/router.md`; `docs/README.md` → Router (light; React Router / TanStack Router / none).
- **Decision & justification:** TanStack Router — already used it in the previous task and can reuse that experience. The Mini-shop will have two views: product catalog (`/`) and cart page (`/cart`).
- **Concepts explained:** Router as the navigation layer, views/routes plan, SPA fallback consideration for deployment.
- **TODO:** Unit testing strategy (store, components, theme context, partial updates); E2E scope & structure.

## 2026-12-25 — Unit testing strategy

- **Did:** Chose the Vitest + RTL testing strategy for Feature 8.
- **Options considered:** S1 store-first + isolated component tests; S2 router-integration-heavy tests; S3 hybrid (S1 plus a small number of integration tests covering Zustand + Context + TanStack Router). Criteria: what Feature 8 requires (store actions/selectors, components, theme context, coverage thresholds, mocked network), speed and stability, duplication with E2E, mocking complexity (`fetch`, `localStorage`, router), verifying partial updates / no unnecessary re-renders, resetting Zustand and `localStorage` between tests. Reading: `docs/README.md` → Vitest/RTL; `docs/state-management.md` → Zustand path and Zustand Testing; React Testing Library docs; TanStack Router docs → Testing.
- **Decision & justification:** S3 hybrid — combines fast isolated unit tests with a small number of integration tests checking Zustand, Context API and TanStack Router working together, without duplicating Playwright E2E.
- **Concepts explained:** Isolated store/selector tests vs integration tests through the router; resetting store state and `localStorage`; checking re-render isolation with a render-counter subscriber.
- **TODO:** Finalize how the no-extra-renders check and store/`localStorage` reset are implemented; E2E scope & structure.

## 2026-12-25 — E2E scope & structure

- **Did:** Chose Playwright E2E scenarios, structure, network strategy, test isolation and server/browser setup.
- **Options considered:** Scenarios: add to cart, increase/decrease quantity, remove item, cart persists across navigation and reload, theme toggle, empty cart, correct total; structure: lightweight Page Object Model with reusable functions in `e2e/pages/`, API-mocking helpers in `e2e/helpers/`, test data in `e2e/fixtures/` vs inline locators; network: `page.route()` stubs for FakeStore API vs real API; isolation: separate browser context per test vs manual `localStorage` clearing; server: existing `webServer` (`pnpm build && pnpm preview`) and already installed Playwright browsers. Criteria: Feature 9 coverage, user-visible behavior via role-based locators, determinism, CI reliability, maintenance, avoiding duplication. Reading: Playwright docs → Locators, Page object models, Mock APIs (`page.route`), `webServer`; `docs/README.md` → E2E.
- **Decision & justification:** Scenarios: adding items to cart, increasing/decreasing quantity, removing items, cart persistence when navigating between catalog and `/cart`, theme toggle; additionally cart restoration after page reload, empty cart display and correct total — cover core user actions and Feature 9, reload confirms Feature 7 persistence. Structure: lightweight POM with reusable functions in `e2e/pages/`, shared API-mocking helpers in `e2e/helpers/`, fixtures in `e2e/fixtures/` — separates locators and user actions from scenarios, reduces duplication, simplifies maintenance when UI changes. Network: mock FakeStore API requests with `page.route()` and prepared fixtures — independent of external API availability, faster, deterministic, tests app behavior instead of a third-party service. Isolation: separate Playwright browser context per test — Playwright isolates `localStorage` automatically, no manual clearing needed; within one test data persists across navigation and reload to verify the cart. Server/browsers: keep existing `webServer` (`pnpm build && pnpm preview`), use already installed Playwright browsers.
- **Concepts explained:** Page Object Model, `page.route()` network stubbing, per-test browser context isolation, testing persistence across reload within one context.
- **TODO:** Choose products loading mechanism outside the store (component hook vs TanStack Router loader); implement in small slices (router + theme, store, catalog, cart, tests, E2E, deploy).

## 2026-12-25 — Products loading mechanism

- **Did:** Chose how product data is loaded outside the store.
- **Options considered:** A. Component hook (`useProducts` with `useState`/`useEffect`, loading/error, shared across components); B. TanStack Router route loader (`loader` + `useLoaderData`, `pendingComponent`/`errorComponent`). Criteria: simplicity, loading/error states, testability with mocked `fetch`, avoiding duplicate requests (including reload on `/cart`), fit with TanStack Router and the future TanStack Query in Task 4. Reading: TanStack Router docs → Data Loading (`docs/router.md`); `docs/state-management.md` → Questions to weigh; `docs/README.md` → Server state.
- **Decision & justification:** A. Component hook — separates server data loading from routing and lets the product-loading logic be reused across different components.
- **Concepts explained:** Component hook vs route loader trade-offs; hook isolation from routing; reuse in catalog and cart.
- **TODO:** Build slices step by step (router + theme, store, catalog, cart, unit/integration tests, E2E, deploy).

## 2026-12-25 — Implementation: routing skeleton

- **Did:** Installed `zustand`, `@tanstack/react-router` and `@tanstack/router-plugin`; configured the TanStack Router Vite plugin; added file-based routes `__root.tsx` (header with links `/` and `/cart`, `<Outlet />`), `index.tsx`, `cart.tsx`; switched `main.tsx` to `RouterProvider`. Verified `pnpm lint`, `tsc -b --noEmit` and `pnpm test` pass.
- **Options considered:** Not a decision point — implements the already-logged router decision (TanStack Router, catalog `/` and cart `/cart`).
- **Decision & justification:** Not a decision point — implementation of logged decisions.
- **Concepts explained:** File-based routes and generated `routeTree.gen.ts`, router registration via `declare module`, SPA navigation with `<Link>`.
- **TODO:** Replace placeholder pages; theme context; cart store; catalog and cart pages; tests; clean up unused `App.tsx`/`App.test.tsx`.

## 2026-12-26 — Implementation: theme context

- **Did:** Implemented `ThemeContext`/`ThemeProvider`: `theme` state (`'light' | 'dark'`, initial `light`, no persistence), `toggleTheme`; null-default typed context and `useTheme` throwing outside the provider; value memoized with `useMemo` and `toggleTheme` stabilized with `useCallback`; applies `document.documentElement.dataset.theme = theme` in `useEffect`; wrapped `RouterProvider` in `ThemeProvider`; added theme toggle button to the root header; updated CSS with full light/dark variable sets under `:root` and `:root[data-theme='dark']`, removed the starter `prefers-color-scheme` media query.
- **Options considered:** Not a decision point — implements logged theme decision (Context, `light` default, no persistence).
- **Decision & justification:** Not a decision point — implementation of logged decisions. Student explained: `useCallback`/`useMemo` keep references stable between renders; DOM change belongs in `useEffect` as a side effect; theme survives navigation via shared provider and resets to `light` on reload as decided.
- **Concepts explained:** Context value memoization, `useEffect` for theme attribute, provider placement above the router.
- **TODO:** Toggle button `aria-label` uses current theme instead of the target/action (says "Switch to light theme" in light mode) — fix; remove leftover unused CSS classes from the earlier task.

## 2026-12-26 — Implementation: cart store & selectors

- **Did:** Added `Product` and `CartItem` types (`CartItem = { productId, quantity }`); Zustand cart store with `persist` (`name: 'cart-storage'`, `createJSONStorage(() => localStorage)`, `partialize` persisting only `items`); immutable actions `addItem`, `removeItem`, `increaseQuantity`, `decreaseQuantity`; selectors for distinct positions, total quantity and total price (items + `products`); `useCartSummary(products)` hook combining them.
- **Options considered:** What `decreaseQuantity` does at quantity 1 (remove position vs clamp at 1); meaning of item count vs total quantity; how total price gets product prices since the store holds only ids and quantities.
- **Decision & justification:** At quantity 1, `decreaseQuantity` removes the position — matches familiar cart behavior, decreasing to zero means the item is absent. Item count = number of distinct product positions; total quantity = sum of units. `selectTotalPrice` gets prices from `products` (loaded by `useProducts`), not from the Zustand store.
- **Concepts explained:** `persist` + `partialize` + hydration, immutable state updates, pure selectors, `useShallow` for selecting multiple values.
- **TODO:** Run `pnpm format` on the new store/types files; implement `useProducts` hook and catalog page.

## 2026-12-26 — Products loading: local hook per page

- **Did:** Implemented `useProducts` (fetch FakeStore API, `AbortController` cleanup, `isLoading`/`error`/`refetch`) and first versions of the catalog (`/`), cart page (`/cart`) and product cards. Decided to call the hook locally on each page that needs products.
- **Options considered:** Local `useProducts()` per page vs sharing product data through Context or a module-level cache (route loader was already rejected in the earlier hook-vs-loader decision). Criteria: simplicity, keeping server state (products) separate from client state (cart in Zustand), no extra Context/cache, easy replacement by TanStack Query in Task 4.
- **Decision & justification:** Local `useProducts` on each page needing products — simple implementation without extra Context or shared cache, preserves separation of server state (products) and client state (cart in Zustand); in Task 4 loading/caching will be handled by TanStack Query.
- **Concepts explained:** Local hook instances and duplicate requests, `AbortController` and StrictMode cleanup, loading/error/empty states.
- **TODO:** Fix lint/a11y errors (missing `alt`, `role="status"` vs `<output>`, useless fragments, hook deps/line count), formatting; cart page totals should use `items`/`useCartSummary`, show item count and explicit remove; implement Feature 4 cart summary/flyout in the root layout; then unit and E2E tests.

## 2026-12-26 — Implementation: catalog, cart, cart summary

- **Did:** Added `CartSummary` in the root layout (item count, total quantity, total price from local `useProducts` + `useCartSummary`, link to `/cart`); reworked cart page to use `useCartSummary(products)` for item count/total quantity/total price, added loading/error/empty states and explicit Remove; `ProductCartCard` got `article` + heading, quantity prop, accessible labels on `+`/`-`/Remove and subtotal; added `alt` on images, switched `role="status"` to `<output>`, extracted fetch helpers in `useProducts`; `pnpm lint` now has 0 errors, formatting clean, `tsc` clean.
- **Options considered:** How the shared cart summary obtains prices: local `useProducts()` in `CartSummary` (chosen) vs cart-derived counts only while prices are unavailable. Consistent with the earlier local-hook-per-page decision.
- **Decision & justification:** Local `useProducts()` in `CartSummary` — keeps the simple local-hook approach without shared cache/Context; in Task 4 TanStack Query will handle product fetching/caching. (Implementation follows logged decisions; not a separate decision point.)
- **Concepts explained:** Root-layout component persistence across navigation, `useCartSummary` combining cart state with fetched products, semantic `article`/heading structure and accessible button names for role-based E2E locators.
- **TODO:** Remaining warnings: useless fragment in `ProductCard`, shadowed `product` in `cart.tsx`, duplicated fetch logic/line length in `useProducts`; nested `<main>` in cart page inside root `<main>`; improve `ProductCard` semantics (`article`/heading/`Add <title> to cart` label, price formatting); then unit tests (S3) and E2E.

## 2026-12-26 — Unit test isolation & re-render check approach

- **Did:** Fixed `ProductCard` semantics (`article` + heading + `aria-label` on Add + formatted price), removed nested `<main>`, added sticky `.cart-summary` styling, refactored `useProducts` to a shared `loadProducts` callback, made empty cart render before loading/error. Chose the approach for re-render checks and test isolation.
- **Options considered:** Re-render check: component render-counter test subscribed via selector vs store subscription test; isolation: `useCartStore.setState({ items: [] })` + `localStorage.clear()` in `beforeEach`; persistence: separate test seeding `localStorage` and calling `useCartStore.persist.rehydrate()`.
- **Decision & justification:** Component test with a render counter subscribed to one product's quantity via selector (adding another product must not re-render it); reset store with `useCartStore.setState({ items: [] })` (merge, actions preserved) and `localStorage.clear()` in `beforeEach`; separate `rehydrate()` test for persistence.
- **Concepts explained:** Selective subscriptions via Zustand selectors, merge vs replace in `setState`, persist storage format and `rehydrate()`, component render counting.
- **TODO:** Fix remaining lint warnings (`no-shadow` and `max-lines-per-function` in `cart.tsx`), run `pnpm format`, fix undefined CSS variables (`--border-color`, `--card-background`); implement unit tests in batches (store/selectors/context, then components/partial updates/integration), then E2E.

## 2026-12-26 — Unit tests batch 1: store, selectors, theme context

- **Did:** Added `src/tests/cartStore.test.ts` (add/increase/decrease/remove actions, unknown ids, persisted `cart-storage` shape with `items` only, `rehydrate()` test, isolation in `beforeEach`), `cartSelectors.test.ts`, `useCartSummary.test.ts` (`renderHook` + `act`), `ThemeContext.test.tsx` (default `light`, toggle + `data-theme` attribute, `useTheme` outside provider throws); extracted `CartContent` from the cart page; formatted code. Result: 22 tests pass, 1 fails (error-message mismatch in ThemeContext test), `tsc` fails on import casing (`cartContent` vs `CartContent.tsx`), lint has only test-length warnings.
- **Options considered:** Not a decision point — implements logged S3 and test-isolation decisions.
- **Decision & justification:** Not a decision point — implementation of logged decisions.
- **Concepts explained:** Testing Zustand actions/persistence directly, persisted JSON shape `{ state, version }`, `persist.rehydrate()`, `renderHook`/`act`, `userEvent`, cleaning up RTL and theme attribute.
- **TODO:** Fix failing ThemeContext test message mismatch, import casing in `cart.tsx`, undefined CSS variables; split long test callbacks to clear lint warnings; batch 2 tests (components, render-counter partial-updates test, `CartSummary`, `useProducts`, router integration).

## 2026-12-26 — Unit tests batch 2: components, partial updates, integration

- **Did:** Added `ProductCard.test.tsx`, `ProductCartCard.test.tsx`, `CartSummary.test.tsx` (mocked `useProducts` + memory router), `useProducts.test.tsx` (mocked `fetch`: success, HTTP error, network error, refetch), `cartStore.rerender.test.tsx` (component probes with render counters subscribed via selectors), `app.integration.test.tsx` (full app through `createMemoryHistory` + `RouterProvider` + `ThemeProvider`: add → summary → `/cart` → increase → remove → theme toggle; rehydrate from `localStorage` → render app) and `setupTests.tsx` helper. Fixed ThemeContext test message and import casing.
- **Options considered:** Not a decision point — implements logged S3 strategy and test-isolation/re-render decisions.
- **Decision & justification:** Not a decision point — implementation of logged decisions.
- **Concepts explained:** Component render-counter test verifying selective subscriptions; `vi.mock` of hooks; memory history router in tests; `vi.stubGlobal('fetch')`; integration test scoping without duplicating E2E.
- **TODO:** Run `pnpm format` (7 test files), clear remaining oxlint warnings (long test functions, regex `u` flag), fix undefined CSS vars `--border-color`/`--card-background` in `.cart-summary`, optionally silence jsdom `scrollTo` noise; then Playwright E2E (POM/fixtures/route mocking), full checks, deploy/PR.

## 2026-12-26 — E2E tests (Playwright)

- **Did:** Replaced `e2e/example.spec.ts` with `e2e/cart.spec.ts` (8 tests); added fixtures `e2e/fixtures/products.ts` (3 products with data-URI images), helper `e2e/helpers/mockProductsApi.ts` (`page.route` stubbing `https://fakestoreapi.com/products`), lightweight POM in `e2e/pages/` (`AppPage`, `CatalogPage`, `CartPage`). Scenarios: catalog renders products + add to cart updates summary/totals; totals for multiple products/quantities; increase/decrease/remove; decrease from 1 removes; direct `/cart` shows empty cart; cart persists across navigation and reload; theme toggle default light → dark, persists across navigation, resets to light after reload. `pnpm e2e`: 8 passed; formatting clean; lint 0 errors (warnings remain: test function lengths and regex `u` flags).
- **Options considered:** Not a decision point — implements the logged E2E scope/structure/network/isolation decisions.
- **Decision & justification:** Not a decision point — implementation of logged decisions.
- **Concepts explained:** Playwright page objects returning role-based locators, `page.route` mocking with fixtures, per-test browser context isolation, persistence checks across reload, theme attribute assertions on `<html>`.
- **TODO:** Fix remaining oxlint warnings (split long test callbacks, add `u` flag to regexes in tests/e2e POM); minor POM cleanup (avoid recreating page object in `inCartText`, reuse `catalogLink`/`cartLink`/`themeButton` locators); final checks (`lint`, `format`, `test`, `coverage`, `e2e`, `build`, `verify:harness`); deploy with SPA fallback for `/cart` and open PR into `state-management`.
