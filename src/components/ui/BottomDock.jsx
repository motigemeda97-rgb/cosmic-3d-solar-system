import { Pause, Play, Gauge } from 'lucide-react';
import { SOLAR_SYSTEM_BODIES } from '../../data/solarSystemData';

export default function BottomDock({
  selectedId,
  onSelectBody,
  isPaused,
  onTogglePause,
  speedMultiplier,
  onSpeedChange,
}) {
  return (
    <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col items-center gap-2 px-3 pb-3 sm:px-6 sm:pb-4">
      <div className="pointer-events-auto flex w-full max-w-[1140px] flex-col gap-2 glass-dock rounded-2xl p-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-3 sm:py-2">
        {/* Simulation Playback Controls */}
        <div className="flex shrink-0 items-center justify-between gap-2.5 border-b border-white/10 pb-2 sm:justify-start sm:border-b-0 sm:border-r sm:pb-0 sm:pr-3">
          <button
            type="button"
            onClick={onTogglePause}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-all duration-200 ${
              isPaused
                ? 'border-amber-400/45 bg-amber-500/20 text-amber-200 hover:bg-amber-500/30 shadow-[0_0_16px_rgba(251,191,36,0.2)]'
                : 'border-cyan-400/40 bg-cyan-500/18 text-cyan-200 hover:bg-cyan-500/30 shadow-[0_0_16px_rgba(34,211,238,0.22)]'
            }`}
            title={isPaused ? 'Resume orbital animation (Space)' : 'Pause orbital animation (Space)'}
            aria-label={isPaused ? 'Resume orbital animation' : 'Pause orbital animation'}
          >
            {isPaused ? <Play className="h-4 w-4 ml-0.5" /> : <Pause className="h-4 w-4" />}
          </button>

          <div className="flex flex-1 items-center gap-2 sm:flex-none">
            <Gauge className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <input
              type="range"
              min="0.1"
              max="5"
              step="0.1"
              value={speedMultiplier}
              onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
              className="cosmic-slider w-full min-w-[76px] sm:w-24"
              aria-label="Orbital speed"
            />
            <span className="w-9 shrink-0 text-right font-mono text-[11px] font-semibold text-cyan-300">
              {speedMultiplier.toFixed(1)}x
            </span>
          </div>
        </div>

        {/* Planet Selection Navigation Buttons */}
        <nav
          aria-label="Select celestial body"
          className="flex flex-1 items-center gap-1.5 overflow-x-auto cosmic-scroll-x py-0.5"
        >
          {SOLAR_SYSTEM_BODIES.map((body) => {
            const isActive = selectedId === body.id;
            return (
              <button
                key={body.id}
                type="button"
                onClick={() => onSelectBody(body.id)}
                className={`group relative flex shrink-0 items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-all duration-200 ${
                  isActive
                    ? 'border-cyan-400/55 bg-gradient-to-r from-cyan-500/22 to-purple-500/22 text-white shadow-[0_0_16px_rgba(34,211,238,0.22)]'
                    : 'border-white/5 bg-white/[0.03] text-slate-300 hover:border-white/20 hover:bg-white/[0.09] hover:text-white'
                }`}
                aria-pressed={isActive}
              >
                <span className="relative flex h-3.5 w-3.5 items-center justify-center">
                  <span
                    className={`rounded-full transition-transform duration-200 group-hover:scale-125 ${
                      body.isStar ? 'h-3 w-3' : 'h-2.5 w-2.5'
                    }`}
                    style={{
                      background: `radial-gradient(circle at 30% 30%, #ffffffcc, ${body.color} 60%)`,
                      boxShadow: isActive ? `0 0 10px ${body.color}` : `0 0 6px ${body.color}88`,
                    }}
                  />
                  {body.rings && (
                    <span
                      className="pointer-events-none absolute h-1.5 w-4 rounded-full border border-amber-200/70"
                      style={{ transform: body.id === 'uranus' ? 'rotate(75deg)' : 'rotate(-20deg)' }}
                    />
                  )}
                </span>
                <span className="whitespace-nowrap tracking-wide">{body.name}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </footer>
  );
}
