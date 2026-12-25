import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  List,
  Pause,
  Play,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import { CARS, formatAcceleration, formatTopSpeed } from './data/cars';
import {
  FilterCategory,
  InteriorHotspot,
  PaintLivery,
  SpeedUnit,
  VehicleSpec,
} from './types/car';
import { StartPage } from './components/StartPage';
import {
  CameraPreset,
  StudioTheme,
  VehicleStage3D,
  ViewMode,
} from './components/stage/VehicleStage3D';

const CATEGORY_TABS: FilterCategory[] = [
  'All',
  'Formula 1',
  'GT & Track',
  'Hypercars',
  'Street Icons',
];

export function App() {
  const [page, setPage] = useState<'start' | 'garage'>('start');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('All');
  const [selectedCarId, setSelectedCarId] = useState<string>(CARS[0].id);
  const [selectedLiveryId, setSelectedLiveryId] = useState<string>(CARS[0].paintLiveries[0].id);

  const [viewMode, setViewMode] = useState<ViewMode>('exterior');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('exterior');
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [resetNonce, setResetNonce] = useState<number>(0);
  const [studioTheme, setStudioTheme] = useState<StudioTheme>('dark');
  const [speedUnit, setSpeedUnit] = useState<SpeedUnit>('MPH');

  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [specsOpen, setSpecsOpen] = useState<boolean>(true);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);

  const [customGlbUrl, setCustomGlbUrl] = useState<string | null>(null);
  const [customGlbName, setCustomGlbName] = useState<string | null>(null);
  const [modelMeta, setModelMeta] = useState<{ meshCount: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (customGlbUrl) URL.revokeObjectURL(customGlbUrl);
    };
  }, [customGlbUrl]);

  const filteredVehicles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return CARS.filter((car) => {
      if (selectedCategory !== 'All' && car.category !== selectedCategory) return false;
      if (!q) return true;
      return [
        car.make,
        car.model,
        String(car.year),
        car.category,
        car.bodyStyle,
        car.series ?? '',
        car.drivetrainOrEngine,
        car.modelFile,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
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

  const accel = formatAcceleration(activeCar.zeroToSixtySec, speedUnit);
  const topSpeedFormatted = formatTopSpeed(activeCar.topSpeedMph, speedUnit);

  const handleEnterGarage = (category: FilterCategory = 'All', carId?: string) => {
    setSelectedCategory(category);
    const target = carId
      ? CARS.find((c) => c.id === carId)
      : category === 'All'
      ? CARS[0]
      : CARS.find((c) => c.category === category);

    if (target) {
      setSelectedCarId(target.id);
      setSelectedLiveryId(target.paintLiveries[0].id);
      setActiveHotspotId(null);
    }
    setViewMode('exterior');
    setCameraPreset('exterior');
    setResetNonce((n) => n + 1);
    setPage('garage');
  };

  const handleSelectCar = (car: VehicleSpec) => {
    setSelectedCarId(car.id);
    setSelectedLiveryId(car.paintLiveries[0].id);
    setActiveHotspotId(null);
    setViewMode('exterior');
    setCameraPreset('exterior');
    setResetNonce((n) => n + 1);
  };

  const handleSelectPreset = (preset: CameraPreset) => {
    if (preset === 'interior') {
      setViewMode('interior');
      setCameraPreset('interior');
      setAutoRotate(false);
    } else {
      setViewMode('exterior');
      setCameraPreset(preset);
      setAutoRotate(preset === 'exterior');
    }
    setResetNonce((n) => n + 1);
  };

  const handleSelectHotspot = (hotspot: InteriorHotspot) => {
    setActiveHotspotId(hotspot.id);
    setViewMode('interior');
    setCameraPreset('interior');
    setAutoRotate(false);
    setResetNonce((n) => n + 1);
  };

  const handleGlbFile = (file: File) => {
    if (customGlbUrl) URL.revokeObjectURL(customGlbUrl);
    const nextUrl = URL.createObjectURL(file);
    setCustomGlbUrl(nextUrl);
    setCustomGlbName(file.name);
    setViewMode('exterior');
    setCameraPreset('exterior');
    setPage('garage');
    setResetNonce((n) => n + 1);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleGlbFile(file);
    e.target.value = '';
  };

  const handleClearCustomGlb = () => {
    if (customGlbUrl) URL.revokeObjectURL(customGlbUrl);
    setCustomGlbUrl(null);
    setCustomGlbName(null);
    setResetNonce((n) => n + 1);
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".glb,.gltf"
        onChange={handleFileInputChange}
        className="hidden"
      />

      {page === 'start' ? (
        <StartPage
          onEnterGarage={handleEnterGarage}
          onTriggerUpload={() => fileInputRef.current?.click()}
        />
      ) : (
        <div className="relative h-screen w-screen overflow-hidden bg-[#0b0b0d] font-sans text-neutral-100">
          {/* Full-Viewport 3D Canvas */}
          <div className="absolute inset-0">
            <VehicleStage3D
              car={activeCar}
              livery={activeLivery}
              viewMode={viewMode}
              autoRotate={autoRotate}
              resetNonce={resetNonce}
              cameraPreset={cameraPreset}
              studioTheme={studioTheme}
              customGlbUrl={customGlbUrl}
              activeHotspotId={activeHotspot?.id ?? null}
              onSelectHotspot={handleSelectHotspot}
              onDropGlbFile={handleGlbFile}
              onResetCustomGlb={handleClearCustomGlb}
              onModelMeta={setModelMeta}
            />
          </div>

          {/* Minimal Top Bar */}
          <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
            {/* Left controls */}
            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage('start')}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#111113]/85 px-3 py-1.5 text-xs font-medium text-neutral-200 backdrop-blur-md transition hover:border-white/25 hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-neutral-400" />
                <span>Home</span>
              </button>

              <button
                type="button"
                onClick={() => setDrawerOpen((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium backdrop-blur-md transition ${
                  drawerOpen
                    ? 'border-white/30 bg-neutral-100 text-neutral-950'
                    : 'border-white/10 bg-[#111113]/85 text-neutral-200 hover:border-white/25 hover:text-white'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                <span>Cars</span>
                <span className="font-mono text-[10px] opacity-70">{CARS.length}</span>
              </button>

              <div className="hidden items-center gap-2 border-l border-white/10 pl-3 md:flex">
                <span className="font-mono text-[11px] tabular-nums text-neutral-400">
                  {activeCar.year}
                </span>
                <span className="text-sm font-medium text-white">
                  {activeCar.make} {activeCar.model}
                </span>
              </div>
            </div>

            {/* Right controls */}
            <div className="pointer-events-auto flex items-center gap-2">
              <div
                role="group"
                aria-label="Speed unit"
                className="flex rounded-md border border-white/10 bg-[#111113]/85 p-0.5 backdrop-blur-md"
              >
                {(['MPH', 'KM/H'] as SpeedUnit[]).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setSpeedUnit(u)}
                    className={`rounded px-2 py-1 font-mono text-[10px] font-medium transition ${
                      speedUnit === u
                        ? 'bg-neutral-100 text-neutral-950'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#111113]/85 px-3 py-1.5 text-xs font-medium text-neutral-200 backdrop-blur-md transition hover:border-white/25 hover:text-white"
              >
                <Upload className="h-3.5 w-3.5 text-neutral-400" />
                <span className="hidden sm:inline">Upload .glb</span>
              </button>

              {customGlbName && (
                <button
                  type="button"
                  onClick={handleClearCustomGlb}
                  className="inline-flex items-center gap-1 rounded-md border border-white/20 bg-white/10 px-2.5 py-1.5 font-mono text-[10px] text-white backdrop-blur-md hover:bg-white/20"
                  title="Clear uploaded model"
                >
                  <span className="max-w-[90px] truncate">{customGlbName}</span>
                  <X className="h-3 w-3" />
                </button>
              )}

              <button
                type="button"
                onClick={() => setSpecsOpen((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium backdrop-blur-md transition ${
                  specsOpen
                    ? 'border-white/30 bg-neutral-100 text-neutral-950'
                    : 'border-white/10 bg-[#111113]/85 text-neutral-200 hover:border-white/25 hover:text-white'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Specs</span>
              </button>
            </div>
          </header>

          {/* Left Collapsible Car Drawer */}
          <aside
            className={`absolute left-4 top-[62px] z-20 flex max-h-[calc(100vh-146px)] w-[290px] flex-col overflow-hidden rounded-lg border border-white/10 bg-[#111113]/92 backdrop-blur-md transition-all duration-200 sm:left-5 sm:w-[320px] ${
              drawerOpen
                ? 'translate-x-0 opacity-100'
                : 'pointer-events-none -translate-x-[112%] opacity-0'
            }`}
          >
            <div className="border-b border-white/[0.08] p-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter cars..."
                  className="w-full rounded-md border border-white/10 bg-[#0b0b0d] py-1.5 pl-8 pr-7 text-xs text-neutral-100 placeholder-neutral-500 outline-none focus:border-white/30"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>

              <div className="garage-scroll mt-2.5 flex gap-1 overflow-x-auto pb-0.5">
                {CATEGORY_TABS.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`shrink-0 rounded px-2 py-1 text-[10px] font-medium transition ${
                      selectedCategory === cat
                        ? 'bg-neutral-100 text-neutral-950'
                        : 'text-neutral-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="garage-scroll flex flex-1 flex-col divide-y divide-white/[0.06] overflow-y-auto">
              {filteredVehicles.map((car) => {
                const selected = car.id === activeCar.id;
                return (
                  <button
                    key={car.id}
                    type="button"
                    onClick={() => handleSelectCar(car)}
                    className={`w-full px-3.5 py-3 text-left transition ${
                      selected ? 'bg-white/[0.08]' : 'hover:bg-white/[0.03]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-medium text-white">
                        {car.make} {car.model}
                      </span>
                      <span className="font-mono text-[10px] tabular-nums text-neutral-500">
                        {car.year}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center justify-between font-mono text-[10px] tabular-nums text-neutral-400">
                      <span>{car.category}</span>
                      <span>
                        {formatAcceleration(car.zeroToSixtySec, speedUnit).value} ·{' '}
                        {formatTopSpeed(car.topSpeedMph, speedUnit)}
                      </span>
                    </div>
                  </button>
                );
              })}
              {filteredVehicles.length === 0 && (
                <div className="px-4 py-8 text-center text-xs text-neutral-500">
                  No matching cars.
                </div>
              )}
            </div>
          </aside>

          {/* Right Collapsible Spec Sheet */}
          <aside
            className={`garage-scroll absolute right-4 top-[62px] z-20 flex max-h-[calc(100vh-146px)] w-[265px] flex-col gap-3 overflow-y-auto rounded-lg border border-white/10 bg-[#111113]/92 p-4 backdrop-blur-md transition-all duration-200 sm:right-5 sm:w-[290px] ${
              specsOpen
                ? 'translate-x-0 opacity-100'
                : 'pointer-events-none translate-x-[112%] opacity-0'
            }`}
          >
            <div className="border-b border-white/[0.08] pb-3">
              <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-neutral-500">
                {activeCar.category} · {activeCar.year}
              </div>
              <h2 className="mt-1 font-display text-base font-semibold text-white">
                {activeCar.make} {activeCar.model}
              </h2>
              <div className="mt-0.5 text-xs text-neutral-400">{activeCar.teamOrOrigin}</div>
            </div>

            <dl className="divide-y divide-white/[0.06] text-xs">
              <div className="flex items-center justify-between py-2">
                <dt className="text-neutral-500">Top speed</dt>
                <dd className="font-mono font-medium tabular-nums text-white">
                  {topSpeedFormatted}
                </dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-neutral-500">{accel.label}</dt>
                <dd className="font-mono font-medium tabular-nums text-white">{accel.value}</dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-neutral-500">Output</dt>
                <dd className="font-mono text-neutral-200">{activeCar.horsepower}</dd>
              </div>
              <div className="flex items-center justify-between py-2">
                <dt className="text-neutral-500">Weight</dt>
                <dd className="font-mono tabular-nums text-neutral-200">{activeCar.weight}</dd>
              </div>
              <div className="py-2">
                <dt className="text-neutral-500">Powertrain</dt>
                <dd className="mt-0.5 text-neutral-200">{activeCar.drivetrainOrEngine}</dd>
              </div>
              <div className="py-2">
                <dt className="text-neutral-500">3D Asset</dt>
                <dd className="mt-0.5 font-mono text-[10px] text-neutral-400">
                  {customGlbName ? customGlbName : `${activeCar.modelFile} · ${activeCar.modelAttribution}`}
                  {modelMeta ? ` (${modelMeta.meshCount} meshes)` : ''}
                </dd>
              </div>
            </dl>

            {/* Cockpit Hotspots */}
            {activeCar.interiorHotspots.length > 0 && (
              <div className="border-t border-white/[0.08] pt-3">
                <div className="mb-2 flex items-center justify-between text-[10px] uppercase tracking-[0.12em] text-neutral-500">
                  <span>{activeCar.cockpitLabel} points</span>
                  <span className="text-neutral-600">Drag inside</span>
                </div>
                <div className="flex flex-col gap-1">
                  {activeCar.interiorHotspots.map((hotspot, i) => {
                    const isActive = activeHotspot?.id === hotspot.id;
                    return (
                      <button
                        key={hotspot.id}
                        type="button"
                        onClick={() => handleSelectHotspot(hotspot)}
                        className={`rounded-md border px-2.5 py-2 text-left transition ${
                          isActive
                            ? 'border-white/25 bg-white/[0.08] text-white'
                            : 'border-transparent text-neutral-300 hover:bg-white/[0.04]'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] text-neutral-500">0{i + 1}</span>
                          <span className="text-xs font-medium">{hotspot.label}</span>
                        </div>
                        {isActive && viewMode === 'interior' && (
                          <p className="mt-1 pl-6 text-[11px] leading-relaxed text-neutral-400">
                            {hotspot.description}
                          </p>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </aside>

          {/* Subtle Hint in Cockpit Mode */}
          {viewMode === 'interior' && (
            <div className="pointer-events-none absolute left-1/2 top-[62px] z-10 -translate-x-1/2 rounded-md border border-white/10 bg-[#111113]/85 px-3 py-1 text-[11px] text-neutral-300 backdrop-blur-md">
              {activeCar.cockpitLabel} · Drag to look 360°, scroll to zoom
            </div>
          )}

          {/* Bottom Control Bar */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center p-4 sm:p-5">
            <div className="garage-scroll pointer-events-auto flex max-w-full items-center gap-2 overflow-x-auto rounded-lg border border-white/10 bg-[#111113]/90 px-2.5 py-2 backdrop-blur-md">
              {/* View mode */}
              <div className="flex shrink-0 rounded-md bg-black/40 p-0.5">
                <button
                  type="button"
                  onClick={() => handleSelectPreset('exterior')}
                  className={`rounded px-2.5 py-1 text-xs font-medium transition ${
                    viewMode === 'exterior'
                      ? 'bg-neutral-100 text-neutral-950'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  Exterior
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectPreset('interior')}
                  className={`rounded px-2.5 py-1 text-xs font-medium transition ${
                    viewMode === 'interior'
                      ? 'bg-neutral-100 text-neutral-950'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  {activeCar.cockpitLabel}
                </button>
              </div>

              <div className="h-5 w-px shrink-0 bg-white/10" />

              {/* Camera presets */}
              <div className="flex shrink-0 items-center gap-0.5">
                {(
                  [
                    { id: 'exterior', label: '3/4' },
                    { id: 'front', label: 'Front' },
                    { id: 'rear', label: 'Rear' },
                    { id: 'wheel', label: 'Wheel' },
                  ] as Array<{ id: CameraPreset; label: string }>
                ).map((p) => {
                  const active = viewMode === 'exterior' && cameraPreset === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handleSelectPreset(p.id)}
                      className={`rounded px-2 py-1 text-[11px] font-medium transition ${
                        active
                          ? 'bg-white/15 text-white'
                          : 'text-neutral-400 hover:bg-white/5 hover:text-neutral-200'
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>

              <div className="h-5 w-px shrink-0 bg-white/10" />

              {/* Paint swatches */}
              <div className="flex shrink-0 items-center gap-1.5 px-1">
                {activeCar.paintLiveries.map((livery) => {
                  const selected = livery.id === activeLivery.id;
                  return (
                    <button
                      key={livery.id}
                      type="button"
                      onClick={() => setSelectedLiveryId(livery.id)}
                      title={`${livery.name} (${livery.finish})`}
                      className={`h-5 w-5 rounded-full border transition ${
                        selected
                          ? 'scale-110 border-white ring-2 ring-white/25'
                          : 'border-white/20 hover:scale-105'
                      }`}
                      style={{ backgroundColor: livery.primary }}
                    />
                  );
                })}
              </div>

              <div className="h-5 w-px shrink-0 bg-white/10" />

              {/* Theme, Auto-rotate, Reset */}
              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => setStudioTheme((t) => (t === 'dark' ? 'studio' : 'dark'))}
                  title="Toggle studio lighting"
                  className="rounded p-1.5 text-neutral-400 transition hover:bg-white/5 hover:text-white"
                >
                  <Sun className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setAutoRotate((v) => !v)}
                  title={autoRotate ? 'Pause rotation' : 'Auto-rotate'}
                  className={`rounded p-1.5 transition ${
                    autoRotate
                      ? 'bg-white/15 text-white'
                      : 'text-neutral-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {autoRotate ? (
                    <Pause className="h-3.5 w-3.5" />
                  ) : (
                    <Play className="h-3.5 w-3.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleSelectPreset(viewMode === 'interior' ? 'interior' : 'exterior')
                  }
                  title="Reset view"
                  className="rounded p-1.5 text-neutral-400 transition hover:bg-white/5 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
