import type { SavedLocation } from "../types/types";

export type Action =
  | { type: 'add'; payload: SavedLocation }
  | { type: 'remove'; payload: { id: string } }
  | { type: 'fetch/start'; payload: { id: string } }
  | {
      type: 'fetch/success';
      payload: { id: string; weather: {tempC: number; code: number; fetchedAt: number } };
    }
  | { type: 'fetch/error'; payload: { id: string; error:string } };
  type SavedLocationsState = SavedLocation[];

  export const ACTIONS = {
  ADD: 'add',
  REMOVE: 'remove',
  FETCH_START: 'fetch/start',
  FETCH_SUCCESS: 'fetch/success',
  FETCH_ERROR: 'fetch/error',
} as const;
  
function locationsReducer(locations:SavedLocationsState, action:Action): SavedLocationsState {
  switch (action.type) {
    case ACTIONS.ADD:
       return locations.some((location) => location.id === action.payload.id)
        ? locations
        : [...locations, action.payload];

    case ACTIONS.REMOVE:
      return locations.filter((location) => location.id !== action.payload.id);

    case ACTIONS.FETCH_START:
      return locations.map((location) =>
        location.id === action.payload.id
          ? { ...location, status: 'loading',error: undefined }
          : location,
      );

    case ACTIONS.FETCH_SUCCESS:
      return locations.map((location): SavedLocation =>
        location.id === action.payload.id
          ? {
              ...location,
              weather: action.payload.weather,
              status: 'success',
              error: undefined
            }
          : location,
      );

    case ACTIONS.FETCH_ERROR:
      return locations.map((location) =>
        location.id === action.payload.id
          ? { ...location, status: 'error',error: action.payload.error }
          : location,
          
      );

    default:{
        const exhaustiveCheck: never = action;
        return exhaustiveCheck;
        }
  }
}
export {
    locationsReducer
}