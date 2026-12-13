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

  it('fetch/start: у нужного id status → loading, error очищается; остальные элементы не задеты.', () => {
    const result = locationsReducer(initialState, {
      type: ACTIONS.FETCH_START,
      payload: { id: '1' },
    });

    expect(result[0].status).toBe('loading');
    expect(result[0].error).toBe(undefined);
    expect(result[1].status).toBe('idle');
  });
  it('fetch/success: у нужного id ставится weather, status → success, error очищается; остальные не задеты.', () => {
    const weather = { tempC: -3, code: 0, fetchedAt: Number(new Date()) };
    const result = locationsReducer(initialState, {
      type: ACTIONS.FETCH_SUCCESS,
      payload: { id: '1', weather: weather },
    });

    expect(result[0].weather?.tempC).toBe(-3);
    expect(result[0].error).toBe(undefined);
    expect(result[0].status).toBe('success');
    expect(result[1].weather?.tempC).toBe(undefined);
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
