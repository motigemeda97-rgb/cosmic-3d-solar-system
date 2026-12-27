import { SOLAR_SYSTEM_BODIES } from '../../data/solarSystemData';

export default function PlanetLabelsOverlay({
  showLabels,
  labelRefs,
  selectedId,
  hoveredId,
  onSelectBody,
}) {
  if (!showLabels) return null;

  return (
    <div
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
      aria-label="Celestial body labels"
    >
      {SOLAR_SYSTEM_BODIES.map((body) => {
        const isSelected = selectedId === body.id;
        const isHovered = hoveredId === body.id;
        return (
          <button
            key={body.id}
            ref={(node) => {
              if (labelRefs.current) {
                if (node) labelRefs.current[body.id] = node;
                else delete labelRefs.current[body.id];
              }
            }}
            type="button"
            onClick={() => onSelectBody(body.id)}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              opacity: 0,
              willChange: 'transform',
            }}
            className={`planet-label-pill ${isSelected ? 'is-selected' : ''} ${isHovered ? 'is-hovered' : ''}`}
          >
            <span
              className="planet-label-dot"
              style={{
                backgroundColor: body.color,
                boxShadow: `0 0 8px ${body.color}`,
              }}
            />
            <span>{body.name}</span>
          </button>
        );
      })}
    </div>
  );
}
