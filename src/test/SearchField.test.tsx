import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchField } from '../components/SearchField';
import { useState } from 'react';

it('Осуществляет ввод текста и вызывает onSearchChange', async () => {
  const user = userEvent.setup();
  const onSearchChange = vi.fn();

  function TestWrapper() {
    const [search, setSearch] = useState('');

    return (
      <SearchField
        search={search}
        onSearchChange={(value) => {
          onSearchChange(value);
          setSearch(value);
        }}
      />
    );
  }

  render(<TestWrapper />);

  const input = screen.getByRole('searchbox', {
    name: /search characters/iu,
  });

  await user.type(input, 'Mickey');

  expect(input).toHaveValue('Mickey');
  expect(onSearchChange).toHaveBeenLastCalledWith('Mickey');
  expect(onSearchChange).toHaveBeenCalledTimes(6);
});
