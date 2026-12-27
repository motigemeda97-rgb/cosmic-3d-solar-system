import { Hand, Keyboard, MousePointerClick, Move, Search, X } from 'lucide-react';

const CONTROLS = [
  {
    icon: Move,
    title: 'Orbit & Rotate',
    desc: 'Left-click & drag (or swipe with one finger) to rotate smoothly around the Solar System or selected planet.',
  },
  {
    icon: Search,
    title: 'Zoom In / Out',
    desc: 'Use your mouse scroll wheel, trackpad pinch, or two-finger pinch on touchscreens to glide closer or pull back.',
  },
  {
    icon: Hand,
    title: 'Pan Free-Cam',
    desc: 'Right-click & drag (or two-finger drag) to pan across orbital planes at any angle.',
  },
  {
    icon: MousePointerClick,
    title: 'Inspect Worlds',
    desc: 'Click any planet, label, or bottom dock button to focus the camera and open its telemetry dossier.',
  },
];

const SHORTCUTS = [
  { keys: 'Space', action: 'Pause / Resume orbits' },
  { keys: 'R', action: 'Reset camera view' },
  { keys: '← / →', action: 'Prev / Next planet' },
  { keys: 'O', action: 'Toggle orbital paths' },
  { keys: 'L', action: 'Toggle planet labels' },
  { keys: 'Esc', action: 'Close panel or guide' },
];

export default function ControlsGuideModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#02040d]/70 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="controls-guide-title"
    >
      <div
        className="glass-panel relative w-full max-w-lg overflow-hidden rounded-2xl border border-white/15 shadow-[0_24px_80px_rgba(0,0,0,0.65)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1 w-full bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500" />

        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cyan-300">
                Flight Manual
              </p>
              <h2 id="controls-guide-title" className="font-display mt-1 text-xl font-bold tracking-wide text-white">
                3D Navigation & Controls
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300 transition-colors hover:bg-white/15 hover:text-white"
              aria-label="Close navigation guide"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {CONTROLS.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-300">
                    <Icon className="h-4 w-4" />
                  </span>
                  {title}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">{desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded-xl border border-white/10 bg-black/30 p-3.5">
            <div className="mb-2.5 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-purple-300">
              <Keyboard className="h-3.5 w-3.5" />
              Keyboard Shortcuts
            </div>
            <div className="grid gap-1.5 sm:grid-cols-2">
              {SHORTCUTS.map(({ keys, action }) => (
                <div key={keys} className="flex items-center justify-between gap-2 text-xs text-slate-300">
                  <span>{action}</span>
                  <kbd className="shrink-0 rounded border border-white/15 bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-200">
                    {keys}
                  </kbd>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="mt-5 w-full rounded-xl border border-cyan-400/40 bg-gradient-to-r from-cyan-500/20 to-purple-500/25 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-all hover:from-cyan-500/30 hover:to-purple-500/35"
          >
            Start Exploring
          </button>
        </div>
      </div>
    </div>
  );
}
