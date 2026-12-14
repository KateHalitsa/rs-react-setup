# Decision log — Weather Dashboard (Task 1)

## 2026-12-09 — State tool for the saved-locations collection

- **Did:** Chose the state tool for the `SavedLocation` collection and its per-item fetch lifecycle. No implementation code written yet.
- **Options considered:** `useState` (array kept in one state, updated via setters) vs `useReducer` (array described by actions + a pure reducer). Criteria: how add / remove / refetch stay consistent as the collection changes; how each item's `idle → loading → success/error` lifecycle is expressed; whether the update logic can be unit-tested in isolation; how often the next state depends on the previous one. Reading: `docs/hooks.md` → Basic Hooks (`useState`) and Advanced Hooks (`useReducer`).
- **Decision & justification:** Chose `useReducer` — `SavedLocation` is a complex object, and fetching a city's weather changes several related properties of one item at once, which a reducer lets you update coherently.
- **Concepts explained:** What `useState` and `useReducer` each are and why they exist, plus common mistakes (mutating state instead of returning new values; side effects inside a reducer), illustrated with unrelated examples.
- **Skills used:** /explain
- **TODO:** Implement the reducer and its actions in a later step. Still open: source of truth (copy vs single source), effect triggering/cleanup, Error Boundary design, custom-hook boundary, testing strategy.

## 2026-12-09 — Reducer state and action shape

- **Did:** Defined the shape for the saved-locations reducer: state is `SavedLocation[]`, actions are semantic events with a discriminated `type`, no action creators for now. No implementation code written yet.
- **Options considered:** State as bare `SavedLocation[]` vs wrapper `{ items: SavedLocation[] }` (criteria: need for extra top-level data, fit with `useLocalStorage`, extra nesting). Actions as semantic events vs low-level field setters vs mixed (criteria: coherence of the `idle → loading → success/error` transition, testability, what the fetch effect dispatches, TypeScript safety). Also: discriminated union vs untyped strings; action creators vs direct objects. Reading: `docs/hooks.md` → Advanced Hooks (`useReducer`); React "Extracting State Logic into a Reducer".
- **Decision & justification:** State = `SavedLocation[]` — the reducer manages only the collection now, so a wrapper would be extra nesting. Actions = semantic events — they reflect what happened, and `fetch/success` updates weather and status together. Discriminated union: yes — to let TypeScript check `type` and payload. Action creators: not now — direct objects are simpler for a few actions; will revisit if repetition or complexity grows.
- **Concepts explained:** Reducer as a pure function (no side effects); semantic events vs field-level actions; discriminated unions in TypeScript for type-safe payloads.
- **TODO:** Draft the action union and pure reducer. Still open: source of truth, effect triggering/cleanup, Error Boundary design, custom-hook boundary, testing strategy.

## 2026-12-09 — Saved weather shape and per-item error transport

- **Did:** Aligned `SavedLocation.weather` with the fixed task shape and chose how per-item error text reaches state. To be implemented by the student.
- **Options considered:** Weather stored as the raw API object (`temperature_2m`, `relative_humidity_2m`, `wind_speed_10m`) vs the fixed shape `{ tempC, code, fetchedAt }` from `docs/TASK.md` Feature 4 (criteria: matching the required model, minimal description, what the UI needs). Error text carried in the `fetch/error` action payload vs a separate store (criteria: keeping per-item error with the item, simplicity). Reading: `docs/TASK.md` → Feature 3 and Feature 4.
- **Decision & justification:** Weather uses the fixed `{ tempC, code, fetchedAt }` — the student first expected to keep all weather fields, but now prefers temperature plus the WMO `code` as a minimal description, matching the task. Error text travels via the action payload.
- **Concepts explained:** WMO weather code as a compact condition descriptor; the task fixes the saved weather shape, while the raw API response can differ and must be mapped.
- **TODO:** Update `types.ts`, `getWeatherUrl` (request `weather_code`), and `Reducer.ts` (`fetch/error` payload carries `error`). Still open: error-clearing policy, duplicate ids, exhaustiveness, optional geocoding results.

## 2026-12-09 — Weather mapping, transient current fields, and error clearing

- **Did:** Mapped the forecast response into the fixed saved shape in `mapLocationToSaved`; requested `weather_code` from the forecast API; kept humidity/wind only for the current result (not persisted); cleared `error` on `fetch/start` and `fetch/success`.
- **Options considered:** Store all weather fields in `SavedLocation` vs the fixed `{ tempC, code, fetchedAt }` shape; persist humidity/wind vs keep them transient; carry error text in the action payload vs a separate store; clear `error` on start/success vs keep until overwritten. Reading: `docs/TASK.md` → Feature 3, Feature 4.
- **Decision & justification:** Saved weather uses the minimal fixed shape (temperature + WMO code + fetchedAt); humidity and wind are only for the current result; error text travels in the payload and is cleared on `start`/`success` so a stale error can't survive a refetch.
- **Concepts explained:** Mapping a raw API response into a fixed domain model; transient vs persisted state; keeping per-item lifecycle states consistent.
- **TODO:** Refetch wiring for saved items; stale `weather` when switching selection or opening a saved item; guard saving before weather loads; formatting and lint warnings; source-of-truth and effect-triggering choices still need to be articulated and logged.

## 2026-12-09 — Source of truth and saved-item refresh

- **Did:** Chose how the current search result and the saved list relate, and how a saved item's weather is refreshed. To be implemented by the student.
- **Options considered:** Current result as a separate copy vs a single source of truth; showing a saved item from a stored copy vs looking it up by `id` in the current array; refreshing a saved item via a "Refresh" button vs auto-refresh. Criteria: data freshness, avoiding duplicated state, Feature 4 (per-item refetch), testability. Reading: `docs/TASK.md` → Feature 4; React "Sharing State Between Components".
- **Decision & justification:** The saved item is the single source for its own weather — the UI reads it by `id` from the current array (no stale copy), while local `weather` state stays for search results only. Per-item refresh is user-triggered via a "Refresh" button in the list.
- **Concepts explained:** Single source of truth vs copies; deriving an item by `id` from the current array; user-triggered refetch vs automatic.
- **TODO:** Decide how the refetch `useEffect` is triggered by the Refresh action (status-driven vs explicit request token) and how it cleans up; still open: Error Boundary, custom-hook boundary, testing strategy; fix save-before-weather and idle+weather status.

## 2026-12-09 — Refetch trigger for saved items

- **Did:** Chose how clicking Refresh on a saved item triggers its weather refetch through `useEffect`. To be implemented by the student.
- **Options considered:** Status-driven effect (`fetch/start` sets `loading`, the effect fetches items in `loading` and dispatches success/error) vs explicit request token (`requestId`) vs a local pending queue. Criteria: exactly-once per click, no duplicate requests, separating "spinner" from "trigger", aborting stale responses, testability, fit with the chosen semantic actions. Reading: `docs/hooks.md` → `useEffect`; `docs/TASK.md` → Feature 6.
- **Decision & justification:** Variant A (status-driven) — it integrates most simply with the existing reducer: `status: 'loading'` signals the effect to fetch, and disabling the button plus tracking in-flight requests prevents duplicate requests without adding new fields to `SavedLocation`.
- **Concepts explained:** Using `status` as both UI state and effect trigger; why the effect must select only `loading` items and abort stale responses; tracking in-flight ids to avoid double fetches.
- **TODO:** Implement Refresh in `List` plus the refetch effect with abort/duplicate guards; fix the save-before-weather crash and the `status: 'idle'` + `weather` inconsistency; still open: Error Boundary, custom-hook boundary, testing strategy.

## 2026-12-09 — Save gating and initial status

- **Did:** Chose to disable the "Save location" button until the current weather is loaded, and to create a newly saved location with `status: 'success'` (weather already present).
- **Options considered:** Disable/hide Save until `weather` vs add safely without weather; new item with `status: 'idle'` (then refetch) vs `status: 'success'` (weather already fetched). Criteria: avoiding a crash on missing weather, coherence between `status` and `weather`, avoiding unnecessary requests. Reading: `docs/TASK.md` → Feature 4.
- **Decision & justification:** Disable Save until `weather` is available, and set the new saved item to `status: 'success'` — the saved item already carries the fetched weather, so `idle` would contradict its state.
- **Concepts explained:** Keeping `status` consistent with the presence of `weather`; guarding a UI action on required data instead of using non-null assertions.
- **TODO:** Implement Save gating + `status: 'success'` on add; implement Refresh + the status-driven refetch effect with abort and in-flight guards; still open: Error Boundary, custom-hook boundary, testing strategy.

## 2026-12-09 — Temperature units and saved-item detail view

- **Did:** Chose how temperature is stored relative to units, and clarified what a saved item shows versus what happens when it is opened.
- **Options considered:** Store canonical Celsius (convert on display) vs store in the location's own `units` (interpret `tempC` per `units`). Saved list shows cached weather vs opening triggers a live fetch of a fuller description. Criteria: meaning of the fixed `tempC` field, where conversion happens, keeping cached summary vs live detail separate, avoiding duplicate fetch paths. Reading: `docs/TASK.md` → Feature 4.
- **Decision & justification:** Store temperature in the location's `units` — `tempC` holds the value in that item's units, so consumers must read `units` to interpret/display it. The saved list shows the cached `weather`; opening a saved item fetches a fresh, expanded description (humidity/wind) into transient detail state, not persisted (the fixed saved shape only holds `tempC`, `code`, `fetchedAt`).
- **Concepts explained:** Interpreting a number together with its unit; cached summary vs live detail; transient detail state vs the persisted model.
- **TODO:** Fix the detail effect re-fetching when `selectedSavedLocation` changes (duplicate requests on Refresh); reset selection on new search; still open: persistence, Error Boundary, custom-hook boundary, testing strategy.

## 2026-12-09 — Saved-item detail: fresh fetch on open

- **Did:** Confirmed that opening a saved item fetches a fresh, expanded weather description (humidity/wind) into transient detail state, keyed to the item's stable `id`.
- **Options considered:** Saved detail reads the cached `weather` vs a fresh fetch on open. Criteria: freshness, consistency with the logged intent, avoiding duplicate fetches on Refresh, loading/error UX. Reading: `docs/TASK.md` → Feature 4; `docs/hooks.md` → `useEffect`.
- **Decision & justification:** Fresh fetch on open (B) — it matches the project's already-recorded intention. The detail effect should depend on the stable `selectedSavedLocation.id` so it runs once per open and is not re-triggered by list updates; reset detail state on id change and show loading/error.
- **Concepts explained:** Stable dependency (`id`) vs object identity; effect cleanup when the selected id changes; transient detail state vs the cached summary.
- **TODO:** Implement the id-keyed detail effect plus loading/error in the saved branch; remove the unused `Units` import; run `pnpm format:fix`; then move to persistence (`useLocalStorage`).

## 2026-12-09 — Persistence hook: generic `useLocalStorage` + sync

- **Did:** Chose the persistence approach and the custom-hook boundary. To be implemented by the student.
- **Options considered:** Integration as (1) generic `useLocalStorage<T>` + synchronization with the reducer vs (2) a `usePersistedReducer` composed over `useLocalStorage` vs (3) `useLocalStorage` alone (conflicts with the chosen reducer). Also which logic to extract into hooks. Criteria: no second source of truth, lazy read and broken-JSON handling, testability of the hook, reuse for other types, keeping components readable. Reading: `docs/hooks.md` → Custom Hooks.
- **Decision & justification:** Generic `useLocalStorage<T>(key, initial)` with synchronization to the reducer; other fetch effects stay inline in components for now — keeps the change small and components readable, and extraction can be revisited if duplication or testability demands it.
- **Concepts explained:** A custom hook as a reusable persistence primitive; lazy initial state; syncing an external store with React state; watching for a duplicate source of truth.
- **TODO:** Implement `useLocalStorage` + sync; decide what exactly is persisted (whole array vs sanitized status/error); still open: Error Boundary, testing strategy.

## 2026-12-09 — What persists: sanitized saved locations

- **Did:** Chose to persist a sanitized saved-locations payload: stable city/weather data only, with transient `status` normalized on load and `error` dropped.
- **Options considered:** Persist the whole `SavedLocation[]` (including `status`/`error`) vs persist sanitized stable fields and normalize transient request state on load. Criteria: avoiding a stuck `loading` or stale `error` after reload, whether reload should auto-refetch, where sanitization lives, impact on the generic hook. Reading: `docs/TASK.md` → Feature 4, Feature 5.
- **Decision & justification:** Persist sanitized data (B) — `loading` and `error` describe in-flight requests, not the city's permanent data; after a restart the app must not show a stale error or endless loading.
- **Concepts explained:** Distinguishing persisted domain data from transient request state; normalizing on load; keeping a generic storage hook separate from app-specific sanitization.
- **TODO:** Implement sanitization (on read and/or before writing) and the generic `useLocalStorage`; fix the `set-state-in-effect` lint error; run `pnpm format:fix`; still open: Error Boundary, testing strategy.

## 2026-12-09 — Error Boundary: placement, fallback, logging, test trigger

- **Did:** Chose the Error Boundary design: placement, recovery, logging vs surfacing, and the test-trigger button. To be implemented by the student.
- **Options considered:** Placement: single root vs root + local around the weather section vs multiple section boundaries. Recovery: full reload vs boundary reset/re-render vs reset app state. Logging vs surfacing: log in `componentDidCatch` with a generic message vs show `error.message`/stack. Test trigger: throw-in-render component with an always-visible button vs dev-only vs a labelled "danger zone". Criteria: blast radius and what keeps working; recovering without reload and without losing data; not leaking internals while still logging (Feature 7 requires logging); the trigger must throw during render, be an obvious demonstration, and not interfere with normal use. Reading: `docs/README.md` → Error Boundary; `docs/TASK.md` → Feature 7.
- **Decision & justification:** Placement B — a root boundary protects the whole app and a local boundary around the main weather section isolates its failure so the rest keeps working. Recovery B — re-rendering allows recovery without a page reload and without losing saved locations. Logging A — `componentDidCatch` records the error for the developer without exposing internal details to the user. Test trigger A — a dedicated component throws during render behind an always-visible button, demonstrating the boundary regardless of build mode.
- **Concepts explained:** Error Boundary as the one allowed class component; `getDerivedStateFromError` (fallback) vs `componentDidCatch` (logging); it catches render/lifecycle errors but not event-handler or async errors; resetting a boundary needs a mechanism (reset key / remount / cleared cause).
- **TODO:** Define how "Try again" clears the cause of the throw (lift and clear the flag vs remount with a new key vs a combination); implement; still open: testing strategy, deployment.

> **2026-12-09 — Note:** the Error Boundary entry written earlier was absent from the file when re-checked; it has been re-added here.

## 2026-12-09 — Error Boundary recovery mechanism

- **Did:** Defined how "Try again" resets the boundary together with the cause of the error.
- **Options considered:** Lift and clear the throw flag above the boundary (+ reset the boundary) vs remount the subtree with a new `key` vs a combination. Criteria: works for the test trigger and for other recoverable errors, clears the actual cause, avoids an immediate re-throw, keeps coupling low. Reading: `docs/TASK.md` → Feature 7; `docs/README.md` → Error Boundary.
- **Decision & justification:** Combination (C) — reset the cause and the boundary state together, so it works not only for the test component but also for recovering from other fixable errors.
- **Concepts explained:** A boundary reset alone only re-renders children; if the cause persists it throws again, so the cause must be cleared too; a `resetKey`/`key` remount can also clear child state.
- **TODO:** Implement the class Error Boundary + fallback + recovery + test trigger; still open: testing strategy, deployment.

## 2026-12-09 — Error Boundary implemented

- **Did:** Implemented the class `ErrorBoundary` (`getDerivedStateFromError` for the fallback, `componentDidCatch` for logging), a root boundary in `Root` and a local boundary in `App` around the result/weather section plus the throw-in-render test component; the trigger button stays outside the local boundary so it remains visible. Recovery uses the combination (C): clear the throw flag and remount the boundary via `key`.
- **Options considered:** Already recorded above — placement B, recovery B/C, logging A, test trigger A.
- **Decision & justification:** Implemented per the logged decisions; the local boundary wraps only `ResultSection` + `ErrorTestComponent`, leaving `SearchSection` and `List` outside so the rest of the UI keeps working.
- **Concepts explained:** A boundary catches render/lifecycle errors but not event-handler/async ones; remounting by `key` also clears child state; keeping the trigger outside the boundary keeps it visible when the fallback shows.
- **TODO:** Feature 8 — testing strategy; deployment; remaining lint warnings and the `ResultSection` abort/loading edge case.

## 2026-12-09 — Testing strategy

- **Did:** Chose the test surface, network-mocking approach and query strategy for Feature 8.
- **Options considered:** Surface — pure logic (reducer/mappers/normalizer/URL builders), custom hook, component behavior, Error Boundary fallback; network — `vi.stubGlobal('fetch', vi.fn())` vs MSW vs injected fetch; queries — RTL role/label/text + `userEvent` vs test ids/classes. Criteria: behavior vs implementation detail, coverage ≥80% statements, determinism (mock network, control `Date.now`, abort), maintenance cost, no duplication across layers. Reading: `docs/TASK.md` → Feature 8; `docs/README.md` → Vitest · RTL.
- **Decision & justification:** All four levels — each covers its own responsibility, without repeating the same logic at multiple layers for test count. Network: `vi.stubGlobal('fetch', vi.fn())` with fake `Response` — enough for a fetch-based app. Queries: RTL + `userEvent` — assert what the user can access, so tests are less coupled to internals.
- **Concepts explained:** Fake `Response` objects and restoring stubbed globals; querying by role/label/text; keeping pure-logic tests separate from UI tests.
- **TODO:** Replace the failing smoke test; write tests slice by slice (reducer → utils → hook → components → boundary); reach the coverage thresholds; deployment.

## 2026-12-09 — Unit tests implemented

- **Did:** Wrote Vitest + RTL tests for the reducer, the `utils` (URL builders, mappers, `normalizeSavedLocations`), `useLocalStorage`, `SearchSection`, `List`, `Loader`, `ErrorBoundary`, `ResultSection`, and `App` integration (mocked `fetch` routing geocoding vs forecast). Replaced the starter smoke test with real behavior tests.
- **Options considered:** Implemented the logged testing strategy: all four levels; `vi.stubGlobal('fetch', vi.fn())` with fake `Response`; RTL role/label/text + `userEvent`.
- **Decision & justification:** Implemented the chosen strategy; tests assert user-visible behavior and mock all network.
- **Concepts explained:** Fake `Response`, stubbing/restoring `fetch`, deferred promises for loading states, fake timers for `fetchedAt`, `renderHook`/`act`, RTL queries and `userEvent`, abort assertions.
- **Results:** `pnpm test` 66/66; coverage statements 85.64%, lines 87.37%, branches 81.28%, functions 93.84% (thresholds 80/50/50/80 met); `pnpm build` and `pnpm verify:harness` pass.
- **TODO:** Deployment (choose a host); open branch/PR into `functional-components`; optional cleanup of remaining lint warnings and a `Root` boundary test.

## 2026-12-09 — Deployment host

- **Did:** Chose the deployment host for the live app.
- **Options considered:** GitHub Pages vs Netlify vs Vercel vs Cloudflare Pages. Criteria: SPA fallback/routing, build command and publish dir (`pnpm build` → `dist`), whether Vite `base` is needed, repo/PR integration and preview deploys, free tier, custom domain, setup effort. Reading: Vite — Deploying a Static Site; `docs/TASK.md` → Technical requirements п.5.
- **Decision & justification:** Netlify with GitHub integration — auto Preview Deployments per PR, SPA fallback support, publishes `dist`, and no Vite `base` configuration needed.
- **Concepts explained:** Build command vs publish directory; SPA fallback (`_redirects`/`netlify.toml`); `base` is only needed for sub-path hosts like GitHub Pages; Netlify reads `.nvmrc`/the pnpm lockfile.
- **TODO:** Create `functional-components_<github>` branch, commit, push, open PR into `functional-components`; connect the repo on Netlify (build `pnpm build`, publish `dist`), add SPA fallback, add the live link to the PR; optional lint-warning cleanup.
