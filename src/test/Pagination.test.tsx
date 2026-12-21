import { render, screen } from '@testing-library/react';
import { Pagination } from '../components/Pagination';
import userEvent from '@testing-library/user-event';

describe('Pagination', () => {
  it('На первой странице кнопка Previous отключена', () => {
    render(<Pagination page={1} totalPages={5} onPageChange={vi.fn()} />);
    const button = screen.getByRole('button', {
      name: /Previous/iu,
    });
    expect(button).toBeDisabled();
  });
  it('На последней странице Next отключена', () => {
    render(<Pagination page={5} totalPages={5} onPageChange={vi.fn()} />);
    const button = screen.getByRole('button', {
      name: /Next/iu,
    });
    expect(button).toBeDisabled();
  });
  it('При нажатии вызывается callback с правильной страницей.', async () => {
    const user = userEvent.setup();

    const onPageChange = vi.fn();
    render(<Pagination page={3} totalPages={5} onPageChange={onPageChange} />);
    const button = screen.getByRole('button', {
      name: /Previous/iu,
    });
    await user.click(button);
    expect(onPageChange).toHaveBeenCalledWith(2);
  });
  it('При totalPages === 0 пагинация не отображается.', () => {
    render(<Pagination page={1} totalPages={0} onPageChange={vi.fn()} />);
    expect(screen.queryByRole('button', { name: /Previous/iu })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Next/iu })).not.toBeInTheDocument();
  });
});
