import { useEffect, useState } from 'react';
import type { Location, WeatherResponse, SearchParam } from '../../types/types';
import { getWeatherUrl } from '../../utils/getWeatherUrl';

type Props = {
  locations: Location[] | null;
  searchParam: SearchParam | null;
};
export function ResultSection({ locations, searchParam }: Props) {
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [weather, setWeather] = useState<WeatherResponse | null>(null);
  const [_error, setError] = useState<string | null>(null);
  const [_loading, setLoading] = useState(false);
  useEffect(() => {
    if (!selectedLocation || !searchParam) return;

    const controller = new AbortController();

    async function fetchWeather() {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch(
          getWeatherUrl(
            selectedLocation!.latitude,
            selectedLocation!.longitude,
            searchParam!.metric,
          ),
          { signal: controller.signal },
        );

        if (!response.ok) {
          throw new Error('Weather request failed');
        }

        const data: WeatherResponse = await response.json();

        setWeather(data);
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') return;
        setError('Failed to fetch weather');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchWeather();

    return () => controller.abort();
  }, [selectedLocation, searchParam]);

  return (
    <>
      {locations!.map((location) => (
        <button key={location.id} type="button" onClick={() => setSelectedLocation(location)}>
          {location.name}, {location.admin1}, {location.country}
          {selectedLocation?.id === location.id && (
            <>
              {' '}
              {weather && (
                <div>
                  <p>Temperature: {weather.current.temperature_2m}</p>
                  <p>Humidity: {weather.current.relative_humidity_2m}</p>
                  <p>Wind: {weather.current.wind_speed_10m}</p>
                </div>
              )}
            </>
          )}
        </button>
      ))}
    </>
  );
}
