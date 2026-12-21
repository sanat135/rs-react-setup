import { NavLink, useLocation } from 'react-router';
import type { Character } from '../types/character';

interface CharacterCardProps {
  character: Character;
}

export function CharacterCard({ character }: CharacterCardProps) {
  const location = useLocation();

  return (
    <NavLink
      to={{
        pathname: `/character/${character.id}`,
        search: location.search,
      }}
      className={({ isActive }) =>
        isActive ? 'character-card-link selected' : 'character-card-link'
      }
    >
      <article className="character-card">
        <img
          className="character-image"
          src={character.image}
          alt={character.name}
          width={300}
          height={300}
          loading="lazy"
        />

        <div className="character-info">
          <h3 className="character-name">{character.name}</h3>

          <div className="character-status">
            <span className={`status-dot ${character.status.toLowerCase()}`} />

            <span>
              {character.status} — {character.species}
            </span>
          </div>

          <p className="character-label">Last known location</p>

          <p className="character-location">{character.location.name}</p>
        </div>
      </article>
    </NavLink>
  );
}
