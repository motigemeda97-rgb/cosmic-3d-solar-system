export default function HeroHeader({ hasSelection }) {
  return (
    <div
      className={`pointer-events-none fixed left-4 top-[72px] z-20 max-w-sm transition-all duration-500 ease-out sm:left-6 sm:top-[84px] sm:max-w-md ${
        hasSelection
          ? 'opacity-0 -translate-y-2 md:opacity-45 md:translate-y-0 md:scale-95 origin-top-left'
          : 'opacity-100 translate-y-0 scale-100'
      }`}
    >
      <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-cyan-300 backdrop-blur-md">
        <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.9)]" />
        Interactive Atlas
      </div>

      <h1 className="font-display text-2xl font-bold leading-[1.08] tracking-[0.06em] text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.65)] sm:text-3xl lg:text-4xl">
        EXPLORE THE{' '}
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-blue-300 to-purple-400">
          SOLAR SYSTEM
        </span>
      </h1>

      <p className="mt-2 max-w-xs text-xs leading-relaxed text-slate-300/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)] sm:max-w-sm sm:text-sm">
        An interactive journey through our cosmic neighborhood.
      </p>
    </div>
  );
}
