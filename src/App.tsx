import { useState } from "react";
import { SearchSection } from "./components/SearchSection/SearchSection";
import type { SearchParam } from "./types/types";

/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
export function App() {
  const [_searchParam, setSearchParam] = useState<SearchParam | null>(null);

  function handleSearch(value: SearchParam) {
    setSearchParam(value);
}
  return (
    <main>
      <SearchSection onSearch={handleSearch}></SearchSection>
    </main>
  );
}
