import { Link } from '@tanstack/react-router';
import type { Character } from '../types/types';
interface CharacterListProps {
  characters: Character[];
  page: number;
  search: string | undefined;
}

export function CharacterList({ characters, page, search }: CharacterListProps) {
  return (
    <div className="characters-grid">
      {characters.map((character) => (
        <Link
          key={character.id}
          to="/characters/$characterId"
          params={{ characterId: String(character.id) }}
          search={{ page, search }}
        >
          <article>
            <h2>{character.name}</h2>

            {character.imageUrl && <img src={character.imageUrl} alt={character.name} />}
          </article>
        </Link>
      ))}
    </div>
  );
}
