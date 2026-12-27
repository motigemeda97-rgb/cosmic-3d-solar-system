import { CircleDot, HelpCircle, RotateCcw, Tag } from 'lucide-react';

export default function Navbar({
  showOrbits,
  onToggleOrbits,
  showLabels,
  onToggleLabels,
  onResetCamera,
  onOpenHelp,
  isPaused,
  selectedName,
}) {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between px-4 py-3.5 sm:px-6 sm:py-4">
      {/* COSMIC Brand Mark */}
      <div className="pointer-events-auto flex items-center gap-3 glass-pill px-3.5 py-2 sm:px-4">
        <button
          type="button"
          onClick={onResetCamera}
          className="group flex items-center gap-2.5 focus:outline-none"
          title="Return to Solar System overview"
        >
          <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400/20 via-blue-500/20 to-purple-500/25 border border-cyan-400/35 shadow-[0_0_16px_rgba(56,189,248,0.28)]">
            <svg
              viewBox="0 0 24 24"
              className="h-4.5 w-4.5 text-cyan-300 transition-transform duration-500 group-hover:rotate-45"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <circle cx="12" cy="12" r="3" className="fill-cyan-300/80" stroke="none" />
              <ellipse cx="12" cy="12" rx="10" ry="4.5" transform="rotate(-24 12 12)" />
              <circle cx="19.5" cy="8.5" r="1.4" className="fill-purple-300" stroke="none" />
            </svg>
          </span>
          <div className="flex flex-col text-left leading-none">
            <span className="font-display text-sm font-bold tracking-[0.28em] text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-200 to-purple-300 sm:text-base">
              COSMIC
            </span>
            <span className="mt-0.5 hidden text-[9px] font-medium uppercase tracking-[0.2em] text-slate-400 sm:block">
              3D Solar Explorer
            </span>
          </div>
        </button>

        {/* Subtle status pill on desktop */}
        <div className="hidden h-5 w-px bg-white/12 lg:block" />
        <div className="hidden items-center gap-2 text-[11px] font-medium text-slate-300 lg:flex">
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isPaused
                ? 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]'
                : 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.95)] animate-pulse'
            }`}
          />
          <span className="uppercase tracking-[0.14em] text-slate-400">
            {isPaused ? 'Paused' : 'Live Orbit'}
          </span>
          {selectedName && (
            <>
              <span className="text-white/25">/</span>
              <span className="text-cyan-300 font-semibold">{selectedName}</span>
            </>
          )}
        </div>
      </div>

      {/* Right Control Cluster */}
      <nav aria-label="View controls" className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 glass-pill p-1.5">
        <button
          type="button"
          onClick={onToggleOrbits}
          className={`nav-ctrl-btn ${showOrbits ? 'is-active' : ''}`}
          title={showOrbits ? 'Hide orbital paths' : 'Show orbital paths'}
          aria-pressed={showOrbits}
        >
          <CircleDot className="h-4 w-4 shrink-0" />
          <span className="hidden md:inline">Orbits</span>
        </button>

        <button
          type="button"
          onClick={onToggleLabels}
          className={`nav-ctrl-btn ${showLabels ? 'is-active' : ''}`}
          title={showLabels ? 'Hide planet labels' : 'Show planet labels'}
          aria-pressed={showLabels}
        >
          <Tag className="h-4 w-4 shrink-0" />
          <span className="hidden md:inline">Labels</span>
        </button>

        <div className="mx-0.5 h-5 w-px bg-white/12" />

        <button
          type="button"
          onClick={onResetCamera}
          className="nav-ctrl-btn"
          title="Reset camera view (R)"
        >
          <RotateCcw className="h-4 w-4 shrink-0" />
          <span className="hidden md:inline">Reset</span>
        </button>

        <button
          type="button"
          onClick={onOpenHelp}
          className="nav-ctrl-btn"
          title="Controls & instructions"
          aria-label="Controls and instructions"
        >
          <HelpCircle className="h-4 w-4 shrink-0" />
          <span className="hidden lg:inline">Guide</span>
        </button>
      </nav>
    </header>
  );
}
