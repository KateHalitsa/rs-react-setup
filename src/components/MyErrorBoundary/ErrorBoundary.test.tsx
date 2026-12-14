import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorBoundary } from './ErrorBoundary';
import { vi, describe, it, expect, afterEach } from 'vitest';
import type { ReactNode } from 'react';

function Bomb(): ReactNode {
  throw new Error('Test error');
}

describe('ErrorBoundary', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('без ошибки рендерит children ', () => {
    render(
      <ErrorBoundary onRetry={vi.fn()}>
        <p>Child content</p>
      </ErrorBoundary>,
    );

    expect(screen.getByText('Child content')).toBeInTheDocument();
  });

  it('дочерний компонент кидает в рендере → показывается fallback', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary onRetry={vi.fn()}>
        <Bomb />
      </ErrorBoundary>,
    );

    expect(screen.getByText('Something went wrong.')).toBeInTheDocument();
    expect(screen.getByText('Please try again.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
    expect(screen.queryByText('Child content')).not.toBeInTheDocument();
  });

  it('клик «Try again» → вызван проп onRetry', async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();

    vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary onRetry={onRetry}>
        <Bomb />
      </ErrorBoundary>,
    );

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('componentDidCatch логирует', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary onRetry={vi.fn()}>
        <Bomb />
      </ErrorBoundary>,
    );

    expect(consoleError).toHaveBeenCalled();
  });
});
