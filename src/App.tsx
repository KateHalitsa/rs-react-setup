import { useEffect, useReducer, useRef, useState } from 'react';
import { SearchSection } from './components/SearchSection/SearchSection';
import type {
  LocationResponse,
  Location,
  SearchParam,
  SavedLocation,
  WeatherResponse,
} from './types/types';
import { getLocationUrl } from './utils/getLocationUrl';
import { ResultSection } from './components/ResultSecction/ResultSection';
import Loader from './components/Loader/Loader';
import { ACTIONS, locationsReducer } from './utils/reducer';
import { List } from './components/List/List';
import { getWeatherUrl } from './utils/getWeatherUrl';
import { mapWeatherToSaved } from './utils/mapWeatherToSaved';
import { normalizeSavedLocations } from './utils/normalizeSavedLocations';
import { useLocalStorage } from './hooks/useLocalStorage';
import { ErrorBoundary } from './components/MyErrorBoundary/ErrorBoundary';
import { ErrorTestComponent } from './components/MyErrorBoundary/ErrorTestComponent';
import './App.scss';
/**
 * Placeholder starting point.
 *
 * This is a coaching starter, not a finished app. Do NOT ask the AI to fill in
 * the whole Weather Dashboard here — read TASK.md, plan the approach with your
 * assistant, and build it in small, understood steps. Replace this component as
 * you go, and record each decision in CHANGELOG.md.
 */
export type SavedLocationsState = SavedLocation[];

const STORAGE_KEY = 'savedLocations';

export function App() {
  const [searchParam, setSearchParam] = useState<SearchParam | null>(null);
  const [locations, setLocations] = useState<Location[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);

  const [persistedLocations, setPersistedLocations] = useLocalStorage<SavedLocation[]>(
    STORAGE_KEY,
    [],
  );

  const [savedLocations, dispatch] = useReducer(
    locationsReducer,
    persistedLocations,
    normalizeSavedLocations,
  );
  const [selectedSavedLocationId, setSelectedSavedLocationId] = useState<string | null>(null);

  const selectedSavedLocation =
    savedLocations.find((location) => location.id === selectedSavedLocationId) ?? null;
  const [localResetKey, setLocalResetKey] = useState(0);
  const [shouldThrow, setShouldThrow] = useState(false);

  function handleLocalRetry() {
    setShouldThrow(false);
    setLocalResetKey((prev) => prev + 1);
  }
  useEffect(() => {
    setPersistedLocations(normalizeSavedLocations(savedLocations));
  }, [savedLocations, setPersistedLocations]);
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
  const activeRequests = useRef(new Map<string, AbortController>());

  useEffect(() => {
    const savedIds = new Set(savedLocations.map((location) => location.id));

    activeRequests.current.forEach((controller, id) => {
      if (!savedIds.has(id)) {
        controller.abort();
        activeRequests.current.delete(id);
      }
    });

    savedLocations.forEach((location) => {
      if (location.status !== 'loading') return;

      if (activeRequests.current.has(location.id)) return;

      const controller = new AbortController();

      activeRequests.current.set(location.id, controller);

      async function fetchWeather() {
        try {
          const response = await fetch(
            getWeatherUrl(location.latitude, location.longitude, location.units),
            { signal: controller.signal },
          );

          if (!response.ok) {
            throw new Error('Weather request failed');
          }

          const data: WeatherResponse = await response.json();

          if (controller.signal.aborted) return;

          dispatch({
            type: ACTIONS.FETCH_SUCCESS,
            payload: {
              id: location.id,
              weather: mapWeatherToSaved(data.current),
            },
          });
        } catch (error) {
          if (controller.signal.aborted) return;

          dispatch({
            type: ACTIONS.FETCH_ERROR,
            payload: {
              id: location.id,
              error: error instanceof Error ? error.message : 'Something went wrong',
            },
          });
        } finally {
          if (activeRequests.current.get(location.id) === controller) {
            activeRequests.current.delete(location.id);
          }
        }
      }

      void fetchWeather();
    });
  }, [savedLocations]);

  useEffect(() => {
    return () => {
      activeRequests.current.forEach((controller) => {
        controller.abort();
      });

      activeRequests.current.clear();
    };
  }, []);
  function handleSearch(value: SearchParam) {
    setSearchParam(value);
    setLoading(true);
    setError(null);
    setLocations([]);
    setSelectedLocation(null);
    setSelectedSavedLocationId(null);
  }

  return (
    <>
      <div>
        <main>
          <SearchSection onSearch={handleSearch} />

          {error && <p>{error}</p>}
          {loading && <Loader variant="fullscreen" />}
          <button type="button" onClick={() => setShouldThrow(true)}>
            Trigger error
          </button>

          <ErrorBoundary key={localResetKey} onRetry={handleLocalRetry}>
            <ErrorTestComponent shouldThrow={shouldThrow} />

            <ResultSection
              locations={locations}
              searchParam={searchParam}
              dispatch={dispatch}
              selectedSavedLocation={selectedSavedLocation}
              selectedLocation={selectedLocation}
              onSelectLocation={setSelectedLocation}
            />
          </ErrorBoundary>
        </main>

        <aside>
          <List
            savedLocations={savedLocations}
            dispatch={dispatch}
            onOpen={(location) => {
              setSelectedLocation(null);
              setSelectedSavedLocationId(location.id);
            }}
          />
        </aside>
      </div>
    </>
  );
}
