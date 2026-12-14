import type { SavedLocation } from '../types/types';
import { ACTIONS, locationsReducer } from './reducer';

const initialState: SavedLocation[] = [
  {
    id: '1',
    name: 'Minsk',
    latitude: 53.9,
    longitude: 27.5,
    units: 'metric',
    status: 'idle',
  },
  {
    id: '3',
    name: 'Grodno',
    latitude: 52.3,
    longitude: 19.2,
    units: 'metric',
    status: 'idle',
  },
];
const errorState: SavedLocation[] = [
  {
    ...initialState[0],
    status: 'error',
    error: 'Weather request failed',
  },
  initialState[1],
];
describe('reducer', () => {
  it('новый id добавляется в конец; существующий id игнорируется (список не меняется).', () => {
    const addLocation: SavedLocation = {
      id: '2',
      name: 'Iwye',
      latitude: 53.9,
      longitude: 25.7,
      units: 'metric',
      status: 'idle',
    };

    const result = locationsReducer(initialState, { type: ACTIONS.ADD, payload: addLocation });

    expect(result[result.length - 1].name).toBe('Iwye');
  });
  it('удаляет элемент по id, остальные остаются', () => {
    const result = locationsReducer(initialState, { type: ACTIONS.REMOVE, payload: { id: '3' } });

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('1');
  });

  it('неизвестный id — no-op.', () => {
    const result = locationsReducer(initialState, { type: ACTIONS.REMOVE, payload: { id: '4' } });

    expect(result.length).toBe(2);
  });

  it('fetch/start: status → loading, предыдущая error очищается; остальные элементы не задеты.', () => {
    const result = locationsReducer(errorState, {
      type: ACTIONS.FETCH_START,
      payload: { id: '1' },
    });

    expect(result[0].status).toBe('loading');
    expect(result[0].error).toBeUndefined();

    expect(result[1]).toEqual(initialState[1]);
  });
  it('fetch/success: status → success, weather устанавливается, предыдущая error очищается; остальные элементы не задеты.', () => {
    const weather = {
      tempC: -3,
      code: 0,
      fetchedAt: Date.now(),
    };

    const result = locationsReducer(errorState, {
      type: ACTIONS.FETCH_SUCCESS,
      payload: { id: '1', weather },
    });

    expect(result[0].weather).toEqual(weather);
    expect(result[0].status).toBe('success');
    expect(result[0].error).toBeUndefined();

    expect(result[1]).toEqual(initialState[1]);
  });
  it('fetch/error: у нужного id status → error и текст ошибки; остальные не задеты.', () => {
    const result = locationsReducer(initialState, {
      type: ACTIONS.FETCH_ERROR,
      payload: { id: '1', error: 'error' },
    });

    expect(result[0].status).toBe('error');
    expect(result[0].error).toBe('error');
    expect(result[1].error).toBe(undefined);
  });
  it('игнорирует добавление существующего id', () => {
    const result = locationsReducer(initialState, {
      type: ACTIONS.ADD,
      payload: initialState[0],
    });

    expect(result).toEqual(initialState);
  });
  it('не мутирует исходное состояние', () => {
    const originalState = structuredClone(initialState);

    const result = locationsReducer(initialState, {
      type: ACTIONS.FETCH_START,
      payload: { id: '1' },
    });

    expect(initialState).toEqual(originalState);
    expect(result).not.toBe(initialState);
    expect(result[0]).not.toBe(initialState[0]);
  });
  it('fetch/start: неизвестный id — no-op.', () => {
    const result = locationsReducer(initialState, {
      type: ACTIONS.FETCH_START,
      payload: { id: '4' },
    });

    expect(result).toEqual(initialState);
  });

  it('fetch/success: неизвестный id — no-op.', () => {
    const weather = {
      tempC: -3,
      code: 0,
      fetchedAt: Date.now(),
    };

    const result = locationsReducer(initialState, {
      type: ACTIONS.FETCH_SUCCESS,
      payload: { id: '4', weather },
    });

    expect(result).toEqual(initialState);
  });

  it('fetch/error: неизвестный id — no-op.', () => {
    const result = locationsReducer(initialState, {
      type: ACTIONS.FETCH_ERROR,
      payload: { id: '4', error: 'error' },
    });

    expect(result).toEqual(initialState);
  });
});
