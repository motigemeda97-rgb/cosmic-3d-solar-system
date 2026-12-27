import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Crosshair,
  Gauge,
  Globe2,
  Orbit,
  RotateCw,
  Ruler,
  Sparkles,
  Thermometer,
  X,
} from 'lucide-react';

function StatTile({ icon: Icon, label, value, accent }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3 transition-colors duration-200 hover:border-white/20 hover:bg-white/[0.07]">
      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
        <Icon className="h-3.5 w-3.5 shrink-0" style={{ color: accent }} />
        <span className="truncate">{label}</span>
      </div>
      <div className="mt-1.5 text-sm font-semibold text-white leading-snug">{value}</div>
    </div>
  );
}

export default function PlanetInfoPanel({
  body,
  onClose,
  onFocusCamera,
  onPrev,
  onNext,
}) {
  if (!body) return null;

  return (
    <aside
      aria-label={`${body.name} information`}
      className="planet-info-panel fixed z-30 glass-panel flex flex-col overflow-hidden
        inset-x-3 bottom-[132px] max-h-[44vh] rounded-2xl
        sm:bottom-[86px] sm:max-h-[46vh]
        md:inset-x-auto md:bottom-auto md:right-6 md:top-[82px] md:w-[348px] md:max-h-[calc(100vh-188px)]
        lg:w-[372px]"
    >
      {/* Top gradient accent hairline */}
      <div
        className="h-1 w-full shrink-0"
        style={{
          background: `linear-gradient(90deg, transparent, ${body.accentColor}, #a855f7, transparent)`,
        }}
      />

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto cosmic-scroll p-4 sm:p-5">
        {/* Header Row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-black/40 shadow-inner">
              <span
                className="h-7 w-7 rounded-full"
                style={{
                  background: `radial-gradient(circle at 32% 30%, #ffffff99, ${body.color} 52%, #050814 100%)`,
                  boxShadow: `0 0 18px ${body.glowColor}88`,
                }}
              />
              {body.rings && (
                <span
                  className="pointer-events-none absolute h-3.5 w-11 rounded-full border border-white/45"
                  style={{
                    transform: body.id === 'uranus' ? 'rotate(78deg)' : 'rotate(-18deg)',
                    borderColor: `${body.accentColor}99`,
                  }}
                />
              )}
            </div>

            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-300/90">
                <Sparkles className="h-3 w-3 shrink-0" style={{ color: body.accentColor }} />
                <span className="truncate">{body.category}</span>
              </div>
              <h2 className="font-display text-2xl font-bold tracking-wide text-white truncate">
                {body.name}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition-colors hover:border-white/25 hover:bg-white/15 hover:text-white"
            aria-label="Close planet info panel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tagline & Description */}
        <p className="mt-3 text-xs font-medium italic text-purple-200/85">
          “{body.tagline}”
        </p>
        <p className="mt-2.5 text-[13px] leading-relaxed text-slate-300">
          {body.description}
        </p>

        {/* Primary Action Button */}
        <button
          type="button"
          onClick={onFocusCamera}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-cyan-400/35 bg-gradient-to-r from-cyan-500/20 via-blue-500/20 to-purple-500/20 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-cyan-100 shadow-[0_0_20px_rgba(34,211,238,0.12)] transition-all duration-200 hover:border-cyan-300/60 hover:from-cyan-500/30 hover:to-purple-500/30 hover:text-white active:scale-[0.99]"
        >
          <Crosshair className="h-4 w-4" />
          Focus Camera
        </button>

        {/* Core Required Metrics Grid */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <StatTile icon={Ruler} label="Diameter" value={body.stats.diameter} accent={body.accentColor} />
          <StatTile icon={Compass} label="From Sun" value={body.stats.distanceFromSun} accent={body.accentColor} />
          <StatTile icon={Orbit} label="Orbital Period" value={body.stats.orbitalPeriod} accent={body.accentColor} />
          <StatTile icon={RotateCw} label="Rotation" value={body.stats.rotationPeriod} accent={body.accentColor} />
          <StatTile icon={Thermometer} label="Temperature" value={body.stats.temperature} accent={body.accentColor} />
          <StatTile icon={Globe2} label={body.isStar ? 'System' : 'Moons'} value={body.stats.moons} accent={body.accentColor} />
        </div>

        {/* Gravity Strip */}
        <div className="mt-2.5 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-xs">
          <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            <Gauge className="h-3.5 w-3.5" style={{ color: body.accentColor }} />
            Surface Gravity
          </span>
          <span className="font-semibold text-white">{body.stats.gravity}</span>
        </div>

        {/* Notable Facts */}
        {body.highlights?.length > 0 && (
          <div className="mt-4">
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Key Observations
            </h3>
            <ul className="mt-2 space-y-1.5">
              {body.highlights.map((fact, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs leading-relaxed text-slate-300">
                  <span
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: body.accentColor, boxShadow: `0 0 8px ${body.accentColor}` }}
                  />
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Prev / Next Footer Navigation */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-t border-white/10 bg-black/25 px-3 py-2.5">
        <button
          type="button"
          onClick={onPrev}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-400/40 hover:bg-white/10 hover:text-white"
        >
          <ChevronLeft className="h-4 w-4" />
          Previous
        </button>
        <button
          type="button"
          onClick={onNext}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-cyan-400/40 hover:bg-white/10 hover:text-white"
        >
          Next
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
}
