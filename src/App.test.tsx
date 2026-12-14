import { render, screen, waitFor, within } from '@testing-library/react';
import { App } from './App';
import userEvent from '@testing-library/user-event';
import type { SavedLocation } from './types/types';

const locationResponse = {
  results: [
    {
      id: 1,
      name: 'Minsk',
      admin1: 'Minsk Region',
      country: 'Belarus',
      latitude: 53.9,
      longitude: 27.56,
    },
  ],
};

const weatherResponse = {
  latitude: 53.9,
  longitude: 27.56,
  timezone: 'Europe/Minsk',
  current: {
    temperature_2m: 5,
    relative_humidity_2m: 70,
    wind_speed_10m: 12,
    weather_code: 3,
  },
};

describe('App', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('renders the search form', () => {
    render(<App />);

    expect(screen.getByPlaceholderText(/enter city name/iu)).toBeInTheDocument();
    expect(screen.getByRole('combobox')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /search/iu })).toBeInTheDocument();
  });

  it('Поиск погоды (happy path): город → результат → детали погоды', async () => {
    const user = userEvent.setup();

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => locationResponse,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => weatherResponse,
      });

    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    await user.type(screen.getByPlaceholderText('Enter city name'), 'Minsk');
    await user.click(screen.getByRole('button', { name: /search/i }));

    const locationButton = await screen.findByRole('button', {
      name: /Minsk.*Minsk Region.*Belarus/i,
    });

    await user.click(locationButton);

    expect(await screen.findByText(/Temperature/i)).toBeInTheDocument();
    expect(screen.getByText(/Humidity/i)).toBeInTheDocument();
    expect(screen.getByText(/Wind/i)).toBeInTheDocument();

    expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('Save → List + localStorage', async () => {
    const user = userEvent.setup();

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => locationResponse,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => weatherResponse,
      });

    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    await user.type(screen.getByRole('textbox'), 'Minsk');
    await user.click(screen.getByRole('button', { name: /search/i }));

    await user.click(
      await screen.findByRole('button', {
        name: /Minsk.*Minsk Region.*Belarus/i,
      }),
    );

    expect(await screen.findByText(/Temperature/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /save/i }));

    const aside = document.querySelector('aside');

    expect(aside).not.toBeNull();

    expect(await within(aside!).findByRole('heading', { name: 'Minsk' })).toBeInTheDocument();

    await waitFor(() => {
      const savedLocations = JSON.parse(localStorage.getItem('savedLocations')!) as SavedLocation[];

      expect(savedLocations).toHaveLength(1);
      expect(savedLocations[0]).toMatchObject({
        name: 'Minsk',
        status: 'success',
        weather: {
          tempC: 5,
        },
      });
    });
  });

  it('Геокодинг без результатов → Country not found', async () => {
    const user = userEvent.setup();

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ results: [] }),
    });

    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    await user.type(screen.getByRole('textbox'), 'Unknown location');
    await user.click(screen.getByRole('button', { name: /search/i }));

    expect(await screen.findByText('Country not found')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('Ошибка геокодинга → Failed to find location', async () => {
    const user = userEvent.setup();

    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      json: async () => locationResponse,
    });

    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    await user.type(screen.getByRole('textbox'), 'London');
    await user.click(screen.getByRole('button', { name: /search/i }));

    expect(await screen.findByText(/Failed to find location/i)).toBeInTheDocument();

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('Loading: pending geocoding → fullscreen Loader', async () => {
    const user = userEvent.setup();

    const fetchMock = vi.fn(() => new Promise<Response>(() => {}));

    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    await user.type(screen.getByRole('textbox'), 'Minsk');
    await user.click(screen.getByRole('button', { name: /search/i }));

    expect(await screen.findByLabelText('Loading')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('Локальный ErrorBoundary: Trigger error → fallback → Try again', async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.click(screen.getByRole('button', { name: /trigger error/i }));

    expect(await screen.findByText('Something went wrong.')).toBeInTheDocument();

    const retryButton = screen.getByRole('button', {
      name: /try again/i,
    });

    await user.click(retryButton);

    await waitFor(() => {
      expect(screen.queryByText('Something went wrong.')).not.toBeInTheDocument();
    });

    expect(screen.getByRole('textbox')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /search/i })).toBeInTheDocument();
  });

  it('Персистентность на старте: savedLocations из localStorage → List', () => {
    const saved: SavedLocation = {
      id: 'saved-1',
      name: 'Minsk',
      latitude: 53.9,
      longitude: 27.56,
      units: 'metric',
      status: 'success',
      weather: {
        tempC: 5,
        code: 3,
        fetchedAt: Date.now(),
      },
    };

    localStorage.setItem('savedLocations', JSON.stringify([saved]));

    render(<App />);

    const aside = document.querySelector('aside');

    expect(aside).not.toBeNull();

    expect(within(aside!).getByRole('heading', { name: 'Minsk' })).toBeInTheDocument();

    expect(within(aside!).getByRole('button', { name: 'Open' })).toBeInTheDocument();
  });
});
