import { useMemo, useState } from 'react';
import {
  Camera,
  Compass,
  Eye,
  Lightbulb,
  Move3d,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  SunMedium,
} from 'lucide-react';
import { CARS } from './data/cars';
import { FilterCategory, InteriorHotspot, PaintLivery, VehicleSpec } from './types/car';
import { CATEGORY_PILLS, ShowroomHeader } from './components/ShowroomHeader';
import { VehicleInspectorPanel } from './components/VehicleInspectorPanel';
import { VehicleSelectorRail } from './components/VehicleSelectorRail';
import {
  CameraPreset,
  StudioTheme,
  VehicleStage3D,
  ViewMode,
} from './components/stage/VehicleStage3D';

const CAMERA_PRESETS: Array<{ id: CameraPreset; label: string }> = [
  { id: 'hero', label: '3/4 Hero' },
  { id: 'front', label: 'Front' },
  { id: 'side', label: 'Profile' },
  { id: 'rear', label: 'Rear' },
  { id: 'top', label: 'Top Aero' },
];

export function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('All');
  const [selectedCarId, setSelectedCarId] = useState<string>(CARS[0].id);
  const [selectedLiveryId, setSelectedLiveryId] = useState<string>(CARS[0].paintLiveries[0].id);
  const [viewMode, setViewMode] = useState<ViewMode>('exterior');
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [resetNonce, setResetNonce] = useState<number>(0);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('hero');
  const [headlightsOn, setHeadlightsOn] = useState<boolean>(true);
  const [studioTheme, setStudioTheme] = useState<StudioTheme>('dark');
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(
    CARS[0].interiorHotspots[0]?.id ?? null
  );

  const categoryCounts = useMemo(() => {
    const counts = {} as Record<FilterCategory, number>;
    for (const pill of CATEGORY_PILLS) {
      counts[pill] = pill === 'All' ? CARS.length : CARS.filter((c) => c.category === pill).length;
    }
    return counts;
  }, []);

  const filteredVehicles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CARS.filter((car) => {
      const matchesCategory = selectedCategory === 'All' || car.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;

      const haystack = [
        car.make,
        car.model,
        String(car.year),
        car.category,
        car.bodyStyle,
        car.series ?? '',
        car.priceOrTeam,
        car.drivetrainOrEngine,
        car.carNumber ? `#${car.carNumber}` : '',
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [searchQuery, selectedCategory]);

  const activeCar: VehicleSpec = useMemo(() => {
    return (
      filteredVehicles.find((c) => c.id === selectedCarId) ??
      filteredVehicles[0] ??
      CARS.find((c) => c.id === selectedCarId) ??
      CARS[0]
    );
  }, [filteredVehicles, selectedCarId]);

  const activeLivery: PaintLivery = useMemo(() => {
    return (
      activeCar.paintLiveries.find((l) => l.id === selectedLiveryId) ??
      activeCar.paintLiveries[0]
    );
  }, [activeCar, selectedLiveryId]);

  const activeHotspot: InteriorHotspot | null = useMemo(() => {
    if (!activeHotspotId) return null;
    return activeCar.interiorHotspots.find((h) => h.id === activeHotspotId) ?? null;
  }, [activeCar, activeHotspotId]);

  const handleSelectCar = (car: VehicleSpec) => {
    setSelectedCarId(car.id);
    setSelectedLiveryId(car.paintLiveries[0].id);
    setActiveHotspotId(car.interiorHotspots[0]?.id ?? null);
    setResetNonce((n) => n + 1);
  };

  const handleSelectHotspot = (hotspot: InteriorHotspot) => {
    setActiveHotspotId(hotspot.id);
    if (viewMode !== 'interior') {
      setViewMode('interior');
      setResetNonce((n) => n + 1);
    }
  };

  const handleSelectCameraPreset = (preset: CameraPreset) => {
    setCameraPreset(preset);
    setAutoRotate(false);
    setResetNonce((n) => n + 1);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#050608] text-zinc-100">
      <ShowroomHeader
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        categoryCounts={categoryCounts}
        filteredCount={filteredVehicles.length}
        totalCount={CARS.length}
      />

      {/* Main Studio Stage + Inspector Grid */}
      <main className="telemetry-grid mx-auto grid w-full max-w-[1600px] flex-1 grid-cols-1 gap-4 p-4 sm:p-6 lg:grid-cols-12">
        {/* Interactive 3D Viewport */}
        <div className="relative flex min-h-[450px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#050609] shadow-2xl lg:col-span-8 lg:min-h-[620px]">
          {/* Top-Left Vehicle Identity Overlay */}
          <div className="pointer-events-none absolute left-4 top-4 z-10 flex flex-col gap-1.5">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 bg-black/65 px-3 py-1 backdrop-blur-md">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: activeLivery.accent }}
              />
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-200">
                {activeCar.category}
              </span>
              {activeCar.series && (
                <span className="hidden text-[11px] text-zinc-400 sm:inline">
                  • {activeCar.series}
                </span>
              )}
            </div>
          </div>

          {/* Top-Right View Mode Switcher */}
          <div className="absolute right-4 top-4 z-10 flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl border border-white/15 bg-black/75 p-1 backdrop-blur-xl">
              <button
                type="button"
                onClick={() => setViewMode('exterior')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  viewMode === 'exterior'
                    ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                <Move3d className="h-3.5 w-3.5" />
                <span>360° Exterior Spin</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('interior')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  viewMode === 'interior'
                    ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                <Eye className="h-3.5 w-3.5" />
                <span>360° Interior / Cockpit View</span>
              </button>
            </div>
          </div>

          {/* 3D Three.js Stage */}
          <div className="h-full w-full flex-1">
            <VehicleStage3D
              car={activeCar}
              livery={activeLivery}
              viewMode={viewMode}
              autoRotate={autoRotate}
              resetNonce={resetNonce}
              cameraPreset={cameraPreset}
              headlightsOn={headlightsOn}
              studioTheme={studioTheme}
              activeHotspotId={activeHotspot?.id ?? null}
              onSelectHotspot={handleSelectHotspot}
            />
          </div>

          {/* Bottom Stage Controls & Camera Angle Presets */}
          <div className="pointer-events-none absolute inset-x-4 bottom-4 z-10 flex flex-col gap-2.5 sm:flex-row sm:items-end sm:justify-between">
            {viewMode === 'interior' && activeHotspot ? (
              <div className="pointer-events-auto max-w-md rounded-xl border border-red-500/35 bg-zinc-950/90 p-3 shadow-xl backdrop-blur-xl">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-red-400">
                    <Sparkles className="h-3 w-3" />
                    {activeHotspot.category}
                  </span>
                  <span className="text-[10px] text-zinc-500">Click pins to inspect</span>
                </div>
                <div className="mt-1 font-display text-sm font-bold text-white">
                  {activeHotspot.label}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                  {activeHotspot.description}
                </p>
              </div>
            ) : (
              <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
                {viewMode === 'exterior' ? (
                  <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-black/70 p-1 backdrop-blur-xl">
                    <Camera className="ml-1.5 mr-0.5 h-3.5 w-3.5 text-zinc-400" />
                    {CAMERA_PRESETS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleSelectCameraPreset(p.id)}
                        className={`rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                          cameraPreset === p.id
                            ? 'bg-white/15 text-white'
                            : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-black/70 px-3 py-1.5 text-[11px] text-zinc-300 backdrop-blur-md">
                    <Compass className="h-3.5 w-3.5 text-red-400" />
                    <span>Drag to look around 360° inside cockpit</span>
                  </div>
                )}
              </div>
            )}

            {/* Studio & Camera Action Buttons */}
            <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 self-end">
              {viewMode === 'exterior' && (
                <>
                  <button
                    type="button"
                    onClick={() => setHeadlightsOn((v) => !v)}
                    title="Toggle Headlights & Taillights"
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold backdrop-blur-xl transition ${
                      headlightsOn
                        ? 'border-amber-400/40 bg-amber-500/15 text-amber-200'
                        : 'border-white/15 bg-black/70 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Lightbulb className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Lights</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setStudioTheme((t) => (t === 'dark' ? 'studio' : 'dark'))
                    }
                    title="Switch Studio Lighting"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-black/70 px-2.5 py-2 text-xs font-semibold text-zinc-300 backdrop-blur-xl transition hover:border-white/30 hover:text-white"
                  >
                    <SunMedium className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">
                      {studioTheme === 'dark' ? 'Paddock' : 'Studio'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setAutoRotate((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold backdrop-blur-xl transition ${
                      autoRotate
                        ? 'border-red-500/50 bg-red-600/20 text-red-200 hover:bg-red-600/30'
                        : 'border-white/15 bg-black/70 text-zinc-300 hover:border-white/30 hover:text-white'
                    }`}
                  >
                    {autoRotate ? (
                      <>
                        <Pause className="h-3.5 w-3.5" />
                        <span>Auto-Rotate</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" />
                        <span>Rotate</span>
                      </>
                    )}
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => {
                  setCameraPreset('hero');
                  setResetNonce((n) => n + 1);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-black/70 px-3 py-2 text-xs font-semibold text-zinc-200 backdrop-blur-xl transition hover:border-white/35 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right-Hand Telemetry, Paint Swatches & Hotspot Inspector */}
        <div className="lg:col-span-4">
          <VehicleInspectorPanel
            car={activeCar}
            activeLivery={activeLivery}
            onSelectLivery={(livery) => setSelectedLiveryId(livery.id)}
            viewMode={viewMode}
            activeHotspot={activeHotspot}
            onSelectHotspot={handleSelectHotspot}
          />
        </div>
      </main>

      {/* Bottom Smooth-Scrolling Vehicle Selector Cards */}
      <VehicleSelectorRail
        vehicles={filteredVehicles}
        selectedCarId={activeCar.id}
        onSelectCar={handleSelectCar}
        onResetFilters={handleResetFilters}
      />
    </div>
  );
}

export default App;
