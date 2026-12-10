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

