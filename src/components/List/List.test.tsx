import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { List } from './List';
import type { SavedLocation } from '../../types/types';
import { ACTIONS } from '../../utils/reducer';

const savedLocations: SavedLocation[] = [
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
    units: 'imperial',
    status: 'idle',
  },
];
describe('List', () => {
  it('рендерит имена всех сохранёнок', () => {
    const onOpen = vi.fn();
    const dispatch = vi.fn();
    render(<List savedLocations={savedLocations} dispatch={dispatch} onOpen={onOpen} />);
    const headings = screen.getAllByRole('heading');
    expect(headings.map((heading: HTMLElement) => heading.textContent)).toEqual([
      'Minsk',
      'Grodno',
    ]);
  });
  it('температура с суффиксом °C/°F по units, выводится code', () => {
    const locationsWithWeather: SavedLocation[] = [
      {
        ...savedLocations[0],
        weather: {
          tempC: 10,
          code: 0,
          fetchedAt: Date.now(),
        },
      },
      {
        ...savedLocations[1],
        weather: {
          tempC: 11,
          code: 78,
          fetchedAt: Date.now(),
        },
      },
    ];

    render(<List savedLocations={locationsWithWeather} dispatch={vi.fn()} onOpen={vi.fn()} />);
    expect(screen.getByText(/°C/)).toBeInTheDocument();
    expect(screen.getByText(/°F/)).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument();
    expect(screen.getByText('78')).toBeInTheDocument();
  });
  it('loading → «Updating weather...», кнопка Refresh отключена и подписана «Updating...»', () => {
    const onOpen = vi.fn();
    const dispatch = vi.fn();
    const loadingLocations: SavedLocation[] = [
      {
        ...savedLocations[0],
        status: 'loading',
      },
    ];
    render(<List savedLocations={loadingLocations} dispatch={dispatch} onOpen={onOpen} />);
    expect(screen.getByText('Updating weather...')).toBeInTheDocument();

    const refreshButton = screen.getByRole('button', {
      name: 'Updating...',
    });

    expect(refreshButton).toBeDisabled();
  });
  it('клик по Refresh (не в loading) → dispatch с FETCH_START и нужным id', async () => {
    const user = userEvent.setup();
    const dispatch = vi.fn();

    render(<List savedLocations={savedLocations} dispatch={dispatch} onOpen={vi.fn()} />);

    await user.click(
      screen.getAllByRole('button', {
        name: 'Refresh',
      })[0],
    );

    expect(dispatch).toHaveBeenCalledWith({
      type: ACTIONS.FETCH_START,
      payload: { id: '1' },
    });
  });
  it('error → показан текст ошибки', async () => {
    const onOpen = vi.fn();
    const dispatch = vi.fn();
    const errorLocations: SavedLocation[] = [
      {
        ...savedLocations[0],
        status: 'error',
        error: 'error message',
      },
    ];
    render(<List savedLocations={errorLocations} dispatch={dispatch} onOpen={onOpen} />);
    expect(screen.getByText('error message')).toBeInTheDocument();
  });
  it('при наличии weather → «Last watched»', async () => {
    const locationsWithWeather: SavedLocation[] = [
      {
        ...savedLocations[0],
        weather: {
          tempC: 10,
          code: 1,
          fetchedAt: Date.now(),
        },
      },
    ];

    render(<List savedLocations={locationsWithWeather} dispatch={vi.fn()} onOpen={vi.fn()} />);

    expect(screen.getByText(/Last watched:/)).toBeInTheDocument();
  });
  it('Open → onOpen с этой локацией; Delete → dispatch с REMOVE и id', async () => {
    const user = userEvent.setup();
    const dispatch = vi.fn();
    const onOpen = vi.fn();

    render(<List savedLocations={savedLocations} dispatch={dispatch} onOpen={onOpen} />);
    await user.click(
      screen.getAllByRole('button', {
        name: 'Open',
      })[0],
    );

    await user.click(
      screen.getAllByRole('button', {
        name: 'Delete',
      })[1],
    );

    expect(onOpen).toHaveBeenCalledWith(savedLocations[0]);
    expect(dispatch).toHaveBeenCalledWith({
      type: ACTIONS.REMOVE,
      payload: { id: '3' },
    });
  });
  it('пустой список → ничего не рендерится', async () => {
    const { container } = render(<List savedLocations={[]} dispatch={vi.fn()} onOpen={vi.fn()} />);

    expect(container).toBeEmptyDOMElement();
  });
});
