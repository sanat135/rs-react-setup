import { useLocation, useNavigate, useParams } from 'react-router';
import { useCharacterDetails } from '../hooks/useCharacterDetails';
import type { Character } from '../types/character';
import './CharacterDetails.css';

interface CharacterInfoProps {
  character: Character;
}

function CharacterInfo({ character }: CharacterInfoProps) {
  return (
    <>
      <img
        className="details-image"
        src={character.image}
        alt={character.name}
        width={300}
        height={300}
      />

      <h3 className="details-name">{character.name}</h3>

      <div className="character-status">
        <span className={`status-dot ${character.status.toLowerCase()}`} />
        <span>{character.status}</span>
      </div>

      <dl className="details-list">
        <dt>Species</dt>
        <dd>{character.species}</dd>

        <dt>Gender</dt>
        <dd>{character.gender}</dd>

        <dt>Origin</dt>
        <dd>{character.origin.name}</dd>

        <dt>Last known location</dt>
        <dd>{character.location.name}</dd>

        <dt>Episodes</dt>
        <dd>{character.episode.length}</dd>

        <dt>Character ID</dt>
        <dd>#{character.id}</dd>
      </dl>
    </>
  );
}

function DetailsContent({ id }: { id: string }) {
  const { character, loading, error } = useCharacterDetails(id);

  if (loading) {
    return <output className="loading">Loading details...</output>;
  }

  if (error) {
    return (
      <p className="error" role="alert">
        {error}
      </p>
    );
  }

  return character ? <CharacterInfo character={character} /> : null;
}

export function CharacterDetails() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  function closeDetails() {
    void navigate({
      pathname: '/',
      search: location.search,
    });
  }

  return (
    <aside className="details-panel" aria-label="Character details">
      <div className="details-header">
        <span>Character details</span>

        <button
          className="details-close"
          type="button"
          aria-label="Close details"
          onClick={closeDetails}
        >
          ×
        </button>
      </div>

      <DetailsContent key={id} id={id} />
    </aside>
  );
}
