import { useEffect, useState } from 'react';
import { type Location, type WeatherResponse, type SearchParam } from '../../types/types';
import { getWeatherUrl } from '../../utils/getWeatherUrl';
import Loader from '../Loader/Loader';
import { mapLocationToSaved } from '../../utils/mapLocationToSaved';
import { ACTIONS, type Action } from '../../utils/reducer';

type Props = {
  locations: Location[] | null;
  searchParam: SearchParam | null;
  dispatch: React.Dispatch<Action>;
};
export function ResultSection({ locations, searchParam,dispatch }: Props) {
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [weather, setWeather] = useState<WeatherResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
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
      } catch (caughtError) {
        if (caughtError instanceof Error && caughtError.name === 'AbortError') return;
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
  function handleAddLocation(location:Location) {
    dispatch({type:ACTIONS.ADD,payload:mapLocationToSaved(location,searchParam!.metric)})
  }
  return (
    <>
      {locations!.map((location) => (<div key={location.id}>
        <button key={location.id} type="button" onClick={() => setSelectedLocation(location)}>
          {location.name}, {location.admin1}, {location.country}
          {loading && <Loader variant="overlay" />}
          {error && <p>{error}</p>}
          
        </button>
        {selectedLocation?.id === location.id && (
            <>
              {weather && (
                <div>
                  <p>Temperature: {weather.current.temperature_2m}</p>
                  <p>Humidity: {weather.current.relative_humidity_2m}</p>
                  <p>Wind: {weather.current.wind_speed_10m}</p>
                </div>
              )}
              <button onClick={()=>handleAddLocation}>Save location</button>
            </>
          )}
        </div>
      ))}
    </>
  );
}
