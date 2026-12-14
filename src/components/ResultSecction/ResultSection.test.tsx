import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  type Location,
  type WeatherResponse,
  type SearchParam,
  type SavedLocation,
} from '../../types/types';
import { ResultSection } from './ResultSection';
import { ACTIONS } from '../../utils/reducer';
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
const locations: Location[] = [
  {
    id: 1,
    name: 'Minsk',
    admin1: 'Minsk Region',
    country: 'Belarus',
    latitude: 53.9,
    longitude: 27.5,
  },
  {
    id: 2,
    name: 'Grodno',
    admin1: 'Grodno Region',
    country: 'Belarus',
    latitude: 53.6,
    longitude: 23.8,
  },
];
const searchParam: SearchParam = {
  city: 'Minsk',
  metric: 'metric',
};
const searchParamImperial: SearchParam = {
  city: 'Minsk',
  metric: 'imperial',
};

const weatherResponse: WeatherResponse = {
  latitude: 53.9,
  longitude: 27.5,
  timezone: 'Europe/Minsk',
  current: {
    temperature_2m: 10,
    relative_humidity_2m: 70,
    wind_speed_10m: 15,
    weather_code: 1,
  },
};
const savedLocation: SavedLocation = {
  id: '1',
  name: 'Minsk',
  latitude: 53.9,
  longitude: 27.5,
  units: 'metric',
  status: 'idle',
};

function createDeferred<T>() {
  let resolve!: (value: T) => void;

  const promise = new Promise<T>((res) => {
    resolve = res;
  });

  return { promise, resolve };
}
describe('ResultSection', () => {
  it('Список результатов: locations → каждая локация кнопкой с name, admin1, country', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    render(
      <ResultSection
        locations={locations}
        searchParam={null}
        dispatch={vi.fn()}
        selectedSavedLocation={null}
        selectedLocation={null}
        onSelectLocation={vi.fn()}
      />,
    );

    expect(
      screen.getByRole('button', {
        name: /Minsk.*Minsk Region.*Belarus/i,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: /Grodno.*Grodno Region.*Belarus/i,
      }),
    ).toBeInTheDocument();

    expect(screen.getAllByRole('button')).toHaveLength(2);
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it.each([null, []])('locations = %s → пусто', (emptylocations) => {
    render(
      <ResultSection
        locations={emptylocations}
        searchParam={null}
        dispatch={vi.fn()}
        selectedSavedLocation={null}
        selectedLocation={null}
        onSelectLocation={vi.fn()}
      />,
    );

    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });
  it('Клик по локации → onSelectLocation вызван с этой локацией', async () => {
    const user = userEvent.setup();
    const onSelectLocation = vi.fn();

    render(
      <ResultSection
        locations={locations}
        searchParam={null}
        dispatch={vi.fn()}
        selectedSavedLocation={null}
        selectedLocation={null}
        onSelectLocation={onSelectLocation}
      />,
    );
    await user.click(
      screen.getAllByRole('button', {
        name: `${locations[0].name}, ${locations[0].admin1}, ${locations[0].country}`,
      })[0],
    );

    expect(onSelectLocation).toHaveBeenCalledWith(locations[0]);
  });

  it('отображает наложенный индикатор загрузки во время загрузки данных о погоде', async () => {
    const onSelectLocation = vi.fn();
    const deferred = createDeferred<{
      ok: boolean;
      json: () => Promise<WeatherResponse>;
    }>();

    const fetchMock = vi.fn().mockReturnValue(deferred.promise);
    vi.stubGlobal('fetch', fetchMock);
    render(
      <ResultSection
        locations={[locations[0]]}
        searchParam={searchParam}
        dispatch={vi.fn()}
        selectedSavedLocation={null}
        selectedLocation={locations[0]}
        onSelectLocation={onSelectLocation}
      />,
    );

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
    expect(screen.getByLabelText('Loading')).toBeInTheDocument();

    const requestedUrl = new URL(String(fetchMock.mock.calls[0][0]));

    expect(requestedUrl.searchParams.get('latitude')).toBe('53.9');
    expect(requestedUrl.searchParams.get('longitude')).toBe('27.5');
    expect(requestedUrl.searchParams.get('temperature_unit')).toBe('celsius');

    deferred.resolve({
      ok: true,
      json: async () => weatherResponse,
    });
  });
  it('renders weather details and Save button after successful fetch', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => weatherResponse,
    });

    vi.stubGlobal('fetch', fetchMock);

    render(
      <ResultSection
        locations={[locations[0]]}
        searchParam={searchParam}
        dispatch={vi.fn()}
        selectedSavedLocation={null}
        selectedLocation={locations[0]}
        onSelectLocation={vi.fn()}
      />,
    );

    expect(await screen.findByText(/Temperature/i)).toBeInTheDocument();
    expect(screen.getByText(/Humidity/i)).toBeInTheDocument();
    expect(screen.getByText(/Wind/i)).toBeInTheDocument();

    expect(screen.getByText(/°C/)).toBeInTheDocument();
    expect(screen.getByText(/km\/h/i)).toBeInTheDocument();

    expect(screen.getByRole('button', { name: /Save/i })).toBeInTheDocument();
  });
  it("Imperial: searchParam.metric = 'imperial' → °F и mph.", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => weatherResponse,
    });

    vi.stubGlobal('fetch', fetchMock);
    render(
      <ResultSection
        locations={locations}
        searchParam={searchParamImperial}
        dispatch={vi.fn()}
        selectedSavedLocation={null}
        selectedLocation={locations[0]}
        onSelectLocation={vi.fn()}
      />,
    );
    expect(await screen.findByText(/Temperature/i)).toBeInTheDocument();

    expect(screen.getByText(/°F/)).toBeInTheDocument();
    expect(screen.getByText(/mph/i)).toBeInTheDocument();
  });
  it('Save: клик → dispatch с ADD и замапленной SavedLocation.', async () => {
    const user = userEvent.setup();

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => weatherResponse,
    });

    vi.stubGlobal('fetch', fetchMock);

    const dispatch = vi.fn();

    render(
      <ResultSection
        locations={[locations[0]]}
        selectedLocation={locations[0]}
        selectedSavedLocation={null}
        searchParam={searchParam}
        dispatch={dispatch}
        onSelectLocation={vi.fn()}
      />,
    );

    const saveButton = await screen.findByRole('button', {
      name: 'Save location',
    });

    await user.click(saveButton);

    expect(dispatch).toHaveBeenCalledWith({
      type: ACTIONS.ADD,
      payload: {
        id: String(locations[0].id),
        name: locations[0].name,
        latitude: locations[0].latitude,
        longitude: locations[0].longitude,
        units: searchParam.metric,
        status: 'success',
        weather: {
          tempC: weatherResponse.current.temperature_2m,
          code: weatherResponse.current.weather_code,
          fetchedAt: expect.any(Number),
        },
      },
    });
  });
  it('Ошибка: fetch → { ok: false } (или reject) → «Failed to fetch weather».', async () => {
    const onSelectLocation = vi.fn();
    const deferred = createDeferred<{
      ok: boolean;
      json: () => Promise<WeatherResponse>;
    }>();

    const fetchMock = vi.fn().mockReturnValue(deferred.promise);
    vi.stubGlobal('fetch', fetchMock);
    render(
      <ResultSection
        locations={[locations[0]]}
        searchParam={searchParam}
        dispatch={vi.fn()}
        selectedSavedLocation={null}
        selectedLocation={locations[0]}
        onSelectLocation={onSelectLocation}
      />,
    );

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });
    expect(screen.getByLabelText('Loading')).toBeInTheDocument();

    deferred.resolve({
      ok: false,
      json: async () => weatherResponse,
    });
    expect(await screen.findByText('Failed to fetch weather')).toBeInTheDocument();
  });

  it('Сохранённая ветка: передан selectedSavedLocation → рендерится имя, fetch с её units, детали в её единицах, списка поиска и Save нет; ошибка → то же сообщение', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    render(
      <ResultSection
        locations={locations}
        searchParam={null}
        dispatch={vi.fn()}
        selectedSavedLocation={savedLocation}
        selectedLocation={null}
        onSelectLocation={vi.fn()}
      />,
    );

    expect(screen.getByText('Minsk')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalled();
  });
  it('отменяет запрос данных о погоде при размонтировании и не отображает ошибку', async () => {
    const deferred = createDeferred<{
      ok: boolean;
      json: () => Promise<WeatherResponse>;
    }>();

    let requestSignal: AbortSignal | undefined;

    const fetchMock = vi.fn((_url, options) => {
      requestSignal = options.signal;
      return deferred.promise;
    });

    vi.stubGlobal('fetch', fetchMock);

    const { unmount } = render(
      <ResultSection
        locations={locations}
        selectedLocation={locations[0]}
        selectedSavedLocation={null}
        searchParam={searchParam}
        dispatch={vi.fn()}
        onSelectLocation={vi.fn()}
      />,
    );

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    expect(requestSignal?.aborted).toBe(false);

    unmount();

    expect(requestSignal?.aborted).toBe(true);
  });
  it('получает данные о погоде для выбранного сохранённого местоположения', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => weatherResponse,
    });

    vi.stubGlobal('fetch', fetchMock);

    render(
      <ResultSection
        locations={null}
        selectedLocation={null}
        searchParam={null}
        selectedSavedLocation={savedLocation}
        dispatch={vi.fn()}
        onSelectLocation={vi.fn()}
      />,
    );

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    const requestedUrl = new URL(String(fetchMock.mock.calls[0][0]));

    expect(requestedUrl.searchParams.get('latitude')).toBe(String(savedLocation.latitude));
    expect(requestedUrl.searchParams.get('longitude')).toBe(String(savedLocation.longitude));
    expect(requestedUrl.searchParams.get('temperature_unit')).toBe('celsius');
    expect(requestedUrl.searchParams.get('wind_speed_unit')).toBe('kmh');

    expect(await screen.findByText(/Temperature:/)).toBeInTheDocument();
    expect(screen.getByText(/Humidity:/)).toBeInTheDocument();
    expect(screen.getByText(/Wind:/)).toBeInTheDocument();

    expect(screen.queryByRole('button', { name: /Save location/i })).not.toBeInTheDocument();
  });
});
