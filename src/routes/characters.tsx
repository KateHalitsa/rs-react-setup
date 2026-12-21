import { createFileRoute, Outlet, redirect, useMatch } from '@tanstack/react-router';
import { fetchCharacters } from '../api/fetch';
import { SearchField } from '../components/SearchField';
import { CharacterList } from '../components/CharacterList';
import { Pagination } from '../components/Pagination';

export const Route = createFileRoute('/characters')({
  validateSearch: (search: Record<string, unknown>): { page: number; search?: string } => ({
    page:
      Number.isInteger(Number(search.page)) && Number(search.page) > 0 ? Number(search.page) : 1,

    search: typeof search.search === 'string' && search.search.trim() ? search.search : undefined,
  }),
  beforeLoad: ({ location, search }) => {
    const params = new URLSearchParams(location.searchStr);

    if (!params.has('page')) {
      throw redirect({
        to: '/characters',
        search: {
          ...search,
          page: 1,
        },
      });
    }
  },
  loaderDeps: ({ search }) => ({
    page: search.page,
    search: search.search ?? '',
  }),

  loader: ({ deps }) => fetchCharacters(deps),
  pendingComponent: () => <p>Loading characters...</p>,

  errorComponent: ({ error }) => (
    <p role="alert"> {error instanceof Error ? error.message : 'Something went wrong'}</p>
  ),
  component: CharactersPage,
});

function CharactersPage() {
  const { characters, totalPages } = Route.useLoaderData();
  const characterDetailMatch = useMatch({
    from: '/characters/$characterId',
    shouldThrow: false,
  });
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const handleSearchChange = (value: string) => {
    navigate({
      to: '/characters',
      search: (prev) => ({
        ...prev,
        search: value.trim() || undefined,
        page: 1,
      }),
      replace: true,
    });
  };
  const handlePageChange = (value: number) => {
    navigate({
      to: '/characters',
      search: (prev) => ({
        ...prev,
        page: value,
      }),
    });
  };
  return (
    <>
      <SearchField search={search.search ?? ''} onSearchChange={handleSearchChange} />
      <div className={`content-layout ${characterDetailMatch ? 'has-details' : ''}`}>
        {characters.length === 0 ? (
          <p>No characters found</p>
        ) : (
          <CharacterList characters={characters} page={search.page} search={search.search} />
        )}{' '}
        <Outlet />
      </div>
      <Pagination page={search.page} totalPages={totalPages} onPageChange={handlePageChange} />
    </>
  );
}
