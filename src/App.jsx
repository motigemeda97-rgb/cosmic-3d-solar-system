import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { HelpCircle } from 'lucide-react';
import { SOLAR_SYSTEM_BODIES } from './data/solarSystemData';
import SolarSystemScene from './components/scene/SolarSystemScene';
import PlanetLabelsOverlay from './components/ui/PlanetLabelsOverlay';
import LoadingScreen from './components/ui/LoadingScreen';
import Navbar from './components/ui/Navbar';
import HeroHeader from './components/ui/HeroHeader';
import PlanetInfoPanel from './components/ui/PlanetInfoPanel';
import BottomDock from './components/ui/BottomDock';
import ControlsGuideModal from './components/ui/ControlsGuideModal';
import SceneErrorBoundary from './components/ui/SceneErrorBoundary';

export default function App() {
  const [selectedId, setSelectedId] = useState(null);
  const [hoveredId, setHoveredId] = useState(null);
  const labelRefs = useRef({});
  const [isPaused, setIsPaused] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState(1.0);
  const [showOrbits, setShowOrbits] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [resetToken, setResetToken] = useState(0);
  const [focusToken, setFocusToken] = useState(0);
  const [sceneReady, setSceneReady] = useState(false);
  const [showLoader, setShowLoader] = useState(true);

  const selectedBody = useMemo(
    () => SOLAR_SYSTEM_BODIES.find((b) => b.id === selectedId) || null,
    [selectedId]
  );

  // Gracefully dismiss the animated loading screen once the 3D scene mounts
  useEffect(() => {
    const minDelay = setTimeout(() => {
      if (sceneReady) {
        setShowLoader(false);
      }
    }, 950);
    // Safety fallback so loader never stays stuck
    const maxDelay = setTimeout(() => {
      setShowLoader(false);
    }, 2800);

    return () => {
      clearTimeout(minDelay);
      clearTimeout(maxDelay);
    };
  }, [sceneReady]);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const handleSelectBody = useCallback((id) => {
    setSelectedId(id);
    setFocusToken((prev) => prev + 1);
  }, []);

  const handleCloseInfo = useCallback(() => {
    setSelectedId(null);
  }, []);

  const handleFocusCamera = useCallback(() => {
    if (selectedId) {
      setFocusToken((prev) => prev + 1);
    }
  }, [selectedId]);

  const handleResetCamera = useCallback(() => {
    setSelectedId(null);
    setResetToken((prev) => prev + 1);
  }, []);

  const handleUpdateLabel = useCallback((id, x, y, visible) => {
    const el = labelRefs.current[id];
    if (!el) return;
    if (!visible) {
      el.style.opacity = '0';
      el.style.pointerEvents = 'none';
      return;
    }
    el.style.opacity = '1';
    el.style.pointerEvents = 'auto';
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
  }, []);

  const handleTogglePause = useCallback(() => {
    setIsPaused((prev) => !prev);
  }, []);

  const handleToggleOrbits = useCallback(() => {
    setShowOrbits((prev) => !prev);
  }, []);

  const handleToggleLabels = useCallback(() => {
    setShowLabels((prev) => !prev);
  }, []);

  const handleStepBody = useCallback((direction) => {
    setSelectedId((prev) => {
      const idx = prev ? SOLAR_SYSTEM_BODIES.findIndex((b) => b.id === prev) : -1;
      if (idx === -1) {
        return direction > 0 ? SOLAR_SYSTEM_BODIES[1].id : SOLAR_SYSTEM_BODIES[SOLAR_SYSTEM_BODIES.length - 1].id;
      }
      const nextIdx = (idx + direction + SOLAR_SYSTEM_BODIES.length) % SOLAR_SYSTEM_BODIES.length;
      return SOLAR_SYSTEM_BODIES[nextIdx].id;
    });
    setFocusToken((prev) => prev + 1);
  }, []);

  // Keyboard shortcuts for effortless exploration
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePause();
      } else if (e.key === 'r' || e.key === 'R') {
        handleResetCamera();
      } else if (e.key === 'o' || e.key === 'O') {
        handleToggleOrbits();
      } else if (e.key === 'l' || e.key === 'L') {
        handleToggleLabels();
      } else if (e.key === 'ArrowRight') {
        handleStepBody(1);
      } else if (e.key === 'ArrowLeft') {
        handleStepBody(-1);
      } else if (e.key === 'Escape') {
        if (isGuideOpen) setIsGuideOpen(false);
        else setSelectedId(null);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleTogglePause, handleResetCamera, handleToggleOrbits, handleToggleLabels, handleStepBody, isGuideOpen]);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#030612] text-slate-100 select-none">
      {/* Subtle CSS cosmic ambient edge glow */}
      <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_12%_18%,rgba(124,58,237,0.12),transparent_42%),radial-gradient(circle_at_88%_82%,rgba(6,182,212,0.1),transparent_40%)]" />

      {/* Full-viewport Interactive 3D Solar System Canvas */}
      <div className="absolute inset-0 z-0">
        <SceneErrorBoundary>
          <SolarSystemScene
            selectedId={selectedId}
            hoveredId={hoveredId}
            onHoverChange={setHoveredId}
            onSelectBody={handleSelectBody}
            isPaused={isPaused}
            speedMultiplier={speedMultiplier}
            showOrbits={showOrbits}
            showLabels={showLabels}
            onUpdateLabel={handleUpdateLabel}
            resetToken={resetToken}
            focusToken={focusToken}
            introComplete={!showLoader}
            onSceneReady={handleSceneReady}
          />
        </SceneErrorBoundary>
      </div>

      {/* Zero-error projected floating planet labels */}
      <PlanetLabelsOverlay
        showLabels={showLabels}
        labelRefs={labelRefs}
        selectedId={selectedId}
        hoveredId={hoveredId}
        onSelectBody={handleSelectBody}
      />

      {/* Top Glass Navigation Bar */}
      <Navbar
        showOrbits={showOrbits}
        onToggleOrbits={handleToggleOrbits}
        showLabels={showLabels}
        onToggleLabels={handleToggleLabels}
        onResetCamera={handleResetCamera}
        onOpenHelp={() => setIsGuideOpen(true)}
        isPaused={isPaused}
        selectedName={selectedBody?.name}
      />

      {/* Editorial Hero Title */}
      <HeroHeader hasSelection={Boolean(selectedBody)} />

      {/* Compact inline control hint pill (desktop bottom-left above dock) */}
      {!selectedBody && (
        <button
          type="button"
          onClick={() => setIsGuideOpen(true)}
          className="hidden lg:inline-flex pointer-events-auto fixed bottom-[86px] left-6 z-20 items-center gap-2 rounded-full border border-white/10 bg-[#070d20]/65 px-3.5 py-1.5 text-[11px] font-medium text-slate-300 backdrop-blur-md transition-colors hover:border-cyan-400/35 hover:text-white"
        >
          <HelpCircle className="h-3.5 w-3.5 text-cyan-300" />
          <span>Drag to orbit · Scroll to zoom · Click any planet to explore</span>
        </button>
      )}

      {/* Selected Planet Telemetry Sidebar / Mobile Drawer */}
      <PlanetInfoPanel
        body={selectedBody}
        onClose={handleCloseInfo}
        onFocusCamera={handleFocusCamera}
        onPrev={() => handleStepBody(-1)}
        onNext={() => handleStepBody(1)}
      />

      {/* Bottom Planet Navigation & Simulation Dock */}
      <BottomDock
        selectedId={selectedId}
        onSelectBody={handleSelectBody}
        isPaused={isPaused}
        onTogglePause={handleTogglePause}
        speedMultiplier={speedMultiplier}
        onSpeedChange={setSpeedMultiplier}
      />

      {/* Navigation Instructions Modal */}
      <ControlsGuideModal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} />

      {/* Animated Cosmic Loading Screen */}
      <LoadingScreen visible={showLoader} />
    </div>
  );
}
