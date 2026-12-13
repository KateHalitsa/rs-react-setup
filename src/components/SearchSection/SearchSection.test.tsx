import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SearchSection } from './SearchSection';

describe('SearchSection', () => {
  it('есть поле с плейсхолдером «Enter city name», селект с metric/imperial (по умолчанию metric), кнопка Search;', () => {
    render(<SearchSection onSearch={vi.fn()} />);

    expect(screen.getByPlaceholderText('Enter city name')).toBeInTheDocument();

    const select = screen.getByRole('combobox');
    expect(select).toBeInTheDocument();
    expect(select).toHaveValue('metric');

    expect(screen.getByRole('option', { name: 'metric' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'imperial' })).toBeInTheDocument();

    expect(screen.getByRole('button', { name: 'Search' })).toBeInTheDocument();
  });

  it("ввод города + клик Search → onSearch вызван с { city, metric: 'metric' };", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(<SearchSection onSearch={onSearch} />);

    await user.type(screen.getByPlaceholderText('Enter city name'), 'Minsk');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).toHaveBeenCalledWith({
      city: 'Minsk',
      metric: 'metric',
    });
  });

  it("переключение селекта на imperial + Search → onSearch с metric: 'imperial'", async () => {
    const user = userEvent.setup();
    const onSearch = vi.fn();

    render(<SearchSection onSearch={onSearch} />);

    await user.type(screen.getByPlaceholderText('Enter city name'), 'London');

    await user.selectOptions(screen.getByRole('combobox'), 'imperial');

    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).toHaveBeenCalledWith({
      city: 'London',
      metric: 'imperial',
    });
  });
});
