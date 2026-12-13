import type { SavedLocation } from '../types/weather';
import { SavedLocationCard } from './SavedLocationCard';

interface SavedLocationsProps {
  locations: SavedLocation[];
  onRemove: (id: string) => void;
  onUpdate: (location: SavedLocation) => void;
  initialLocations: Set<SavedLocation>;
}

export function SavedLocations({
  locations,
  onRemove,
  onUpdate,
  initialLocations,
}: SavedLocationsProps) {
  if (locations.length === 0) return null;

  return (
    <section className="saved-locations">
      <h2>Saved locations</h2>

      <ul className="saved-list">
        {locations.map((location) => (
          <SavedLocationCard
            key={location.id}
            location={location}
            onRemove={onRemove}
            onUpdate={onUpdate}
            refreshOnMount={initialLocations.has(location)}
          />
        ))}
      </ul>
    </section>
  );
}
