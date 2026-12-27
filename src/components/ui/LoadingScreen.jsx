export default function LoadingScreen({ visible }) {
  return (
    <div
      className={`loading-overlay fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#030612] transition-all duration-700 ease-out ${
        visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none scale-105'
      }`}
      aria-hidden={!visible}
    >
      {/* Ambient nebula background glows */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 top-1/4 h-96 w-96 rounded-full bg-purple-600/20 blur-[120px]" />
        <div className="absolute -right-24 bottom-1/4 h-96 w-96 rounded-full bg-cyan-500/20 blur-[120px]" />
        <div className="absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-600/15 blur-[90px]" />
      </div>

      {/* Animated Orbital Loader */}
      <div className="relative flex h-36 w-36 items-center justify-center">
        {/* Outer orbit ring */}
        <div className="cosmic-loader-ring cosmic-loader-ring-1">
          <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-cyan-400 shadow-[0_0_14px_rgba(34,211,238,0.95)]" />
        </div>

        {/* Middle orbit ring */}
        <div className="cosmic-loader-ring cosmic-loader-ring-2">
          <span className="absolute -bottom-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-purple-400 shadow-[0_0_12px_rgba(192,132,252,0.9)]" />
        </div>

        {/* Inner orbit ring */}
        <div className="cosmic-loader-ring cosmic-loader-ring-3">
          <span className="absolute -right-1 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.9)]" />
        </div>

        {/* Glowing Sun Core */}
        <div className="h-9 w-9 rounded-full bg-gradient-to-br from-amber-200 via-orange-400 to-amber-600 shadow-[0_0_32px_rgba(251,146,60,0.85),0_0_64px_rgba(251,191,36,0.45)] animate-pulse" />
      </div>

      {/* Brand Wordmark */}
      <div className="relative mt-8 flex flex-col items-center gap-3 text-center">
        <h1 className="font-display text-3xl font-bold tracking-[0.42em] text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-blue-200 to-purple-300 pl-[0.42em]">
          COSMIC
        </h1>
        <p className="text-xs font-medium uppercase tracking-[0.26em] text-slate-400">
          Initializing Solar System Telemetry
        </p>

        {/* Animated progress shimmer bar */}
        <div className="mt-2 h-1 w-52 overflow-hidden rounded-full bg-white/10">
          <div className="cosmic-progress-bar h-full w-1/2 rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500" />
        </div>
      </div>
    </div>
  );
}
