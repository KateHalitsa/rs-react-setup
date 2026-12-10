import { useEffect, useReducer, useState } from 'react';
import { SearchSection } from './components/SearchSection/SearchSection';
import type { LocationResponse, Location, SearchParam, SavedLocation } from './types/types';
import { getLocationUrl } from './utils/getLocationUrl';
import { ResultSection } from './components/ResultSecction/ResultSection';
import Loader from './components/Loader/Loader';
import { locationsReducer } from './utils/reducer';

/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
export type SavedLocationsState = SavedLocation[];

const initialState: SavedLocationsState = [];
export function App() {
  const [searchParam, setSearchParam] = useState<SearchParam | null>(null);
  const [locations, setLocations] = useState<Location[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const[_savedLocations, dispatch] = useReducer(locationsReducer,initialState);

  useEffect(() => {
    if (!searchParam) return;

    const controller = new AbortController();

    async function fetchLocations() {
      try {
        const response = await fetch(getLocationUrl(searchParam!.city), {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error('Failed to find location');
        }

        const data: LocationResponse = await response.json();

        if (!data.results || data.results.length === 0) {
          throw new Error('Country not found');
        }

        setError(null);
        setLocations(data.results);
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return;

        setError(error instanceof Error ? error.message : 'Something went wrong');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchLocations();

    return () => controller.abort();
  }, [searchParam]);

  function handleSearch(value: SearchParam) {
    setSearchParam(value);
    setLoading(true);
    setError(null);
    setLocations([]);
  }
  return (
    <main>
      <SearchSection onSearch={handleSearch}></SearchSection>
      {error && <p>{error}</p>}
      {loading && <Loader variant="fullscreen" />}
      <ResultSection locations={locations} searchParam={searchParam} dispatch={dispatch}></ResultSection>
    </main>
  );
}
