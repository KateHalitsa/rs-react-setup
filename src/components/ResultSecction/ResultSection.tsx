import { useEffect, useState } from 'react';
import {
  type Location,
  type WeatherResponse,
  type SearchParam,
  type Weather,
  type SavedLocation,
} from '../../types/types';
import { getWeatherUrl } from '../../utils/getWeatherUrl';
import Loader from '../Loader/Loader';
import { mapLocationToSaved } from '../../utils/mapLocationToSaved';
import { ACTIONS, type Action } from '../../utils/reducer';

type Props = {
  locations: Location[] | null;
  searchParam: SearchParam | null;
  dispatch: React.Dispatch<Action>;
  selectedSavedLocation: SavedLocation | null;
  selectedLocation: Location | null;
  onSelectLocation: (location: Location | null) => void;
};
export function ResultSection({
  locations,
  searchParam,
  dispatch,
  selectedSavedLocation,
  selectedLocation,
  onSelectLocation,
}: Props) {
  const [weather, setWeather] = useState<WeatherResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (!selectedLocation || !searchParam || selectedSavedLocation) {
      return;
    }

    const controller = new AbortController();

    const { latitude, longitude } = selectedLocation;
    const { metric } = searchParam;

    async function fetchWeather() {
      try {
        setLoading(true);
        setError(null);
        setWeather(null);

        const response = await fetch(getWeatherUrl(latitude, longitude, metric), {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error('Weather request failed');
        }

        const data: WeatherResponse = await response.json();

        if (!controller.signal.aborted) {
          setWeather(data);
        }
      } catch (caughtError) {
        if (caughtError instanceof Error && caughtError.name === 'AbortError') {
          return;
        }

        if (!controller.signal.aborted) {
          setError('Failed to fetch weather');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void fetchWeather();

    return () => controller.abort();
  }, [
    selectedLocation?.id,
    selectedLocation?.latitude,
    selectedLocation?.longitude,
    searchParam?.metric,
    selectedSavedLocation?.id,
  ]);

  useEffect(() => {
    if (!selectedSavedLocation) return;

    const controller = new AbortController();

    const { latitude, longitude, units } = selectedSavedLocation;

    async function fetchWeather() {
      try {
        setLoading(true);
        setError(null);
        setWeather(null);

        const response = await fetch(getWeatherUrl(latitude, longitude, units), {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error('Weather request failed');
        }

        const data: WeatherResponse = await response.json();

        if (!controller.signal.aborted) {
          setWeather(data);
        }
      } catch (caughtError) {
        if (caughtError instanceof Error && caughtError.name === 'AbortError') return;

        if (!controller.signal.aborted) {
          setError('Failed to fetch weather');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void fetchWeather();

    return () => controller.abort();
  }, [selectedSavedLocation?.id]);

  function handleAddLocation(location: Location, weather: Weather) {
    if (!searchParam) return;
    dispatch({
      type: ACTIONS.ADD,
      payload: mapLocationToSaved(location, weather, searchParam.metric),
    });
  }
  function handleSelectLocation(location: Location) {
    setWeather(null);
    setError(null);
    setLoading(false);
    onSelectLocation(location);
  }
  return (
    <>
      {selectedSavedLocation ? (
        <div>
          <h3>{selectedSavedLocation.name}</h3>
          {loading && <Loader variant="overlay" />}
          {error && <p>{error}</p>}
          {weather && (
            <div>
              <p>
                Temperature: {weather.current.temperature_2m}
                {selectedSavedLocation.units === 'metric' ? '°C' : '°F'}
              </p>
              <p>Humidity: {weather.current.relative_humidity_2m}%</p>
              <p>
                Wind: {weather.current.wind_speed_10m}
                {selectedSavedLocation.units === 'metric' ? ' km/h' : ' mph'}
              </p>
            </div>
          )}
        </div>
      ) : (
        (locations ?? []).map((location) => (
          <div key={location.id}>
            <div>
              <button type="button" onClick={() => handleSelectLocation(location)}>
                {location.name}, {location.admin1}, {location.country}
              </button>

              {loading && <Loader variant="overlay" />}

              {error && <p>{error}</p>}
            </div>
            {selectedLocation?.id === location.id && (
              <>
                {weather && searchParam && (
                  <div>
                    <p>
                      Temperature: {weather.current.temperature_2m}
                      {searchParam?.metric === 'metric' ? '°C' : '°F'}
                    </p>
                    <p>Humidity: {weather.current.relative_humidity_2m}%</p>
                    <p>
                      Wind: {weather.current.wind_speed_10m}
                      {searchParam?.metric === 'metric' ? ' km/h' : ' mph'}
                    </p>
                  </div>
                )}
                {weather && (
                  <button onClick={() => handleAddLocation(location, weather.current)}>
                    Save location
                  </button>
                )}
              </>
            )}
          </div>
        ))
      )}
    </>
  );
}
