import { Link } from '@tanstack/react-router';
import { Route as CharactersRoute } from '../routes/characters';

export function CharacterNotFound() {
  const search = CharactersRoute.useSearch();

  return (
    <section>
      <h3>Character not found</h3>
      <Link
        to="/characters"
        search={{
          page: search.page,
          search: search.search,
        }}
      >
        Close
      </Link>
    </section>
  );
}
