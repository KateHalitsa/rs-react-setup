import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { ThemeProvider, useTheme } from '../context/ThemeContext';

function ThemeTestComponent() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div>
      <output>{theme}</output>
      <button onClick={toggleTheme}>Toggle theme</button>
    </div>
  );
}

describe('ThemeContext', () => {
  afterEach(() => {
    cleanup();
    delete document.documentElement.dataset.theme;
  });

  it('по умолчанию использует светлую тему', () => {
    render(
      <ThemeProvider>
        <ThemeTestComponent />
      </ThemeProvider>,
    );

    expect(screen.getByText('light')).toBeInTheDocument();
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('переключает тему и обновляет атрибут документа', async () => {
    const user = userEvent.setup();

    render(
      <ThemeProvider>
        <ThemeTestComponent />
      </ThemeProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Toggle theme' }));

    expect(screen.getByText('dark')).toBeInTheDocument();
    expect(document.documentElement.dataset.theme).toBe('dark');

    await user.click(screen.getByRole('button', { name: 'Toggle theme' }));

    expect(screen.getByText('light')).toBeInTheDocument();
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('вызывает ошибку при использовании useTheme вне ThemeProvider', () => {
    expect(() => render(<ThemeTestComponent />)).toThrow(
      'useTheme must be used inside ThemeProvider',
    );
  });
});
