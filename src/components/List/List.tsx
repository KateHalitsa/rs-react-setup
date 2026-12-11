import type { SavedLocation } from '../../types/types';
import { ACTIONS, type Action, type SavedLocationsState } from '../../utils/reducer';

type Props = {
  savedLocations: SavedLocationsState;
  dispatch: React.Dispatch<Action>;
  onOpen: (location: SavedLocation) => void;
};
export function List({ savedLocations, dispatch, onOpen }: Props) {
  function handleDelete(idLocation: string) {
    dispatch({ type: ACTIONS.REMOVE, payload: { id: idLocation } });
  }

  return (
    <>
      {savedLocations!.map((location) => (
        <div key={location.id}>
          <div>
            <h3>{location.name}</h3>
            <p>
              {location.weather?.tempC} {location.units === 'metric' ? '°C' : '°F'}
            </p>
            <p>{location.weather?.code}</p>
            {location.status === 'loading' && <p>Updating weather...</p>}

            {location.status === 'error' && <p>{location.error}</p>}

            {location.weather && (
              <p>Last watched: {new Date(location.weather.fetchedAt).toLocaleString()}</p>
            )}
          </div>
          <button onClick={() => onOpen(location)}>Open</button>
          <button
            onClick={() =>
              dispatch({
                type: ACTIONS.FETCH_START,
                payload: { id: location.id },
              })
            }
            disabled={location.status === 'loading'}
          >
            {location.status === 'loading' ? 'Updating...' : 'Refresh'}
          </button>
          <button onClick={() => handleDelete(location.id)}>Delete</button>
        </div>
      ))}
    </>
  );
}
//
