import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { fetchCharacter } from '../api/fetch';
import { CharacterNotFound } from '../components/CharacterNotFound';
import { CharacterInfo } from '../components/CharacterInfo';

export const Route = createFileRoute('/characters/$characterId')({
  loader: async ({ params }) => {
    const id = Number(params.characterId);

    if (!Number.isInteger(id) || id <= 0) {
      throw notFound();
    }

    const character = await fetchCharacter(id);

    if (!character) {
      throw notFound();
    }

    return character;
  },

  pendingMs: 0,
  pendingComponent: () => <p>Loading character...</p>,
  notFoundComponent: CharacterNotFound,
  component: CharacterDetail,
});

function CharacterDetail() {
  const { characterId } = Route.useParams();
  const character = Route.useLoaderData();
  const search = Route.useSearch();

  return (
    <section className="character-details">
      <h2>Character details</h2>
      <p>ID: {characterId}</p>
      <h3>{character.name}</h3>
      {character.imageUrl ? (
        <img src={character.imageUrl} alt={character.name} />
      ) : (
        <div>No image available</div>
      )}{' '}
      <CharacterInfo title="Films" items={character.films} />
      <CharacterInfo title="Short films" items={character.shortFilms} />
      <CharacterInfo title="TV shows" items={character.tvShows} />
      <CharacterInfo title="Video games" items={character.videoGames} />
      <CharacterInfo title="Park attractions" items={character.parkAttractions} />
      <CharacterInfo title="Allies" items={character.allies} />
      <CharacterInfo title="Enemies" items={character.enemies} />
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
