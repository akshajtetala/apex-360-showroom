import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Eye,
  Flag,
  Gauge,
  Move3d,
  Pause,
  Play,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  SunMedium,
  Upload,
  X,
  Zap,
} from 'lucide-react';
import { CARS, formatAcceleration, formatTopSpeed } from './data/cars';
import {
  FilterCategory,
  InteriorHotspot,
  PaintLivery,
  SpeedUnit,
  VehicleSpec,
} from './types/car';
import {
  CameraPreset,
  StudioTheme,
  VehicleStage3D,
  ViewMode,
} from './components/stage/VehicleStage3D';

const CATEGORY_PILLS: FilterCategory[] = [
  'All',
  'Formula 1',
  'NASCAR',
  'Endurance & Hypercar',
  'GT3 & Track',
];

const CAMERA_PRESETS: Array<{ id: CameraPreset; label: string }> = [
  { id: 'exterior', label: '360°' },
  { id: 'front', label: 'Front 3/4' },
  { id: 'rear', label: 'Rear 3/4' },
  { id: 'wheel', label: 'Wheel / Aero' },
  { id: 'interior', label: 'Cockpit' },
];

const BADGE_STYLES: Record<VehicleSpec['badge'], string> = {
  F1: 'border-red-500/40 bg-red-500/15 text-red-300',
  NASCAR: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  HYPERCAR: 'border-cyan-500/40 bg-cyan-500/15 text-cyan-300',
  GT3: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
};

export function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('All');
  const [selectedCarId, setSelectedCarId] = useState<string>(CARS[1].id); // Scuderia Ferrari SF-24 pairs natively with ferrari.glb
  const [selectedLiveryId, setSelectedLiveryId] = useState<string>(CARS[1].paintLiveries[0].id);
  const [viewMode, setViewMode] = useState<ViewMode>('exterior');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('exterior');
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  const [resetNonce, setResetNonce] = useState<number>(0);
  const [studioTheme, setStudioTheme] = useState<StudioTheme>('dark');
  const [speedUnit, setSpeedUnit] = useState<SpeedUnit>('MPH');

  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [telemetryOpen, setTelemetryOpen] = useState<boolean>(true);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(
    CARS[1].interiorHotspots[0]?.id ?? null
  );

  // Custom .GLB drag-and-drop / upload state
  const [customGlbUrl, setCustomGlbUrl] = useState<string | null>(null);
  const [customGlbName, setCustomGlbName] = useState<string | null>(null);
  const [modelMeta, setModelMeta] = useState<{ meshCount: number; paintedCount: number } | null>(
    null
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (customGlbUrl) {
        URL.revokeObjectURL(customGlbUrl);
      }
    };
  }, [customGlbUrl]);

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
      const matchesCat = selectedCategory === 'All' || car.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      const haystack = [
        car.make,
        car.model,
        String(car.year),
        car.category,
        car.badge,
        car.series,
        car.bodyStyle,
        car.team,
        car.drivetrainOrEngine,
        `#${car.carNumber}`,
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

  const accel = formatAcceleration(activeCar.zeroToSixtySec, speedUnit);
  const topSpeedFormatted = formatTopSpeed(activeCar.topSpeedMph, speedUnit);

  const handleSelectCar = (car: VehicleSpec) => {
    setSelectedCarId(car.id);
    setSelectedLiveryId(car.paintLiveries[0].id);
    setActiveHotspotId(car.interiorHotspots[0]?.id ?? null);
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
    if (customGlbUrl) {
      URL.revokeObjectURL(customGlbUrl);
    }
    const nextUrl = URL.createObjectURL(file);
    setCustomGlbUrl(nextUrl);
    setCustomGlbName(file.name);
    setViewMode('exterior');
    setCameraPreset('exterior');
    setResetNonce((n) => n + 1);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleGlbFile(file);
    }
    e.target.value = '';
  };

  const handleClearCustomGlb = () => {
    if (customGlbUrl) {
      URL.revokeObjectURL(customGlbUrl);
    }
    setCustomGlbUrl(null);
    setCustomGlbName(null);
    setResetNonce((n) => n + 1);
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#050608] font-sans text-zinc-100">
      {/* Hidden .GLB Upload Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".glb,.gltf"
        onChange={handleFileInputChange}
        className="hidden"
      />

      {/* Full-Viewport 3D Studio Stage (100vw x 100vh) */}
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
          onModelMeta={setModelMeta}
        />
      </div>

      {/* Subtle Vignette for Studio Framing */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_58%,rgba(0,0,0,0.55)_100%)]" />

      {/* ================================================================= */}
      {/* TOP BAR (FLOATING FROSTED GLASS)                                  */}
      {/* ================================================================= */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-start justify-between gap-3 p-4 sm:p-5">
        {/* Top-Left: Brand + Drawer Toggle + Active Car Headline */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-zinc-950/75 px-3.5 py-2 shadow-2xl backdrop-blur-xl">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-orange-500 shadow-lg shadow-red-600/30">
              <Flag className="h-4 w-4 text-white" />
            </div>
            <div className="leading-tight">
              <div className="font-display text-sm font-bold tracking-tight text-white">
                APEX <span className="text-red-500">360</span>
              </div>
              <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-zinc-400">
                Motorsport Studio
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            className="flex items-center gap-2 rounded-2xl border border-white/10 bg-zinc-950/75 px-3.5 py-2.5 text-xs font-semibold text-zinc-200 shadow-xl backdrop-blur-xl transition hover:border-white/25 hover:bg-zinc-900/90 hover:text-white"
          >
            {drawerOpen ? (
              <ChevronLeft className="h-3.5 w-3.5 text-red-400" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5 text-red-400" />
            )}
            <span>Lineup</span>
            <span className="rounded-full bg-white/10 px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-zinc-300">
              {CARS.length}
            </span>
          </button>

          {/* Compact Vehicle Identity Pill */}
          <div className="hidden items-center gap-2.5 rounded-2xl border border-white/10 bg-zinc-950/70 px-4 py-2 backdrop-blur-xl lg:flex">
            <span
              className={`rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider ${BADGE_STYLES[activeCar.badge]}`}
            >
              {activeCar.badge}
            </span>
            <span className="font-mono text-[11px] font-semibold tabular-nums text-amber-300">
              #{activeCar.carNumber}
            </span>
            <div className="text-xs font-semibold text-white">
              {activeCar.year} {activeCar.make}{' '}
              <span className="text-zinc-300">{activeCar.model}</span>
            </div>
          </div>
        </div>

        {/* Top-Right: Unit Toggle + Upload .GLB + Telemetry Toggle */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          {/* MPH / KM/H Switch */}
          <div
            role="group"
            aria-label="Speed unit toggle"
            className="flex rounded-xl border border-white/10 bg-zinc-950/75 p-0.5 shadow-xl backdrop-blur-xl"
          >
            {(['MPH', 'KM/H'] as SpeedUnit[]).map((unit) => (
              <button
                key={unit}
                type="button"
                onClick={() => setSpeedUnit(unit)}
                className={`rounded-lg px-2.5 py-1.5 font-mono text-[10px] font-bold tracking-wider transition ${
                  speedUnit === unit
                    ? 'bg-red-600 text-white shadow'
                    : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {unit}
              </button>
            ))}
          </div>

          {/* Upload Custom .GLB Button */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-zinc-950/75 px-3 py-2 text-xs font-semibold text-zinc-200 shadow-xl backdrop-blur-xl transition hover:border-red-500/50 hover:bg-zinc-900 hover:text-white"
              title="Upload custom F1, NASCAR, or GT3 .GLB model"
            >
              <Upload className="h-3.5 w-3.5 text-red-400" />
              <span className="hidden sm:inline">Upload .GLB</span>
            </button>

            {customGlbName && (
              <button
                type="button"
                onClick={handleClearCustomGlb}
                title={`Remove custom model: ${customGlbName}`}
                className="flex items-center gap-1 rounded-xl border border-amber-500/35 bg-amber-500/15 px-2.5 py-2 font-mono text-[10px] text-amber-200 backdrop-blur-xl transition hover:bg-amber-500/25"
              >
                <span className="max-w-[90px] truncate">{customGlbName}</span>
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Collapsible Telemetry Toggle */}
          <button
            type="button"
            onClick={() => setTelemetryOpen((v) => !v)}
            className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-zinc-950/75 px-3 py-2 text-xs font-semibold text-zinc-200 shadow-xl backdrop-blur-xl transition hover:border-white/25 hover:text-white"
          >
            <Gauge className="h-3.5 w-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Telemetry</span>
          </button>
        </div>
      </header>

      {/* ================================================================= */}
      {/* LEFT COLLAPSIBLE VEHICLE DRAWER                                   */}
      {/* ================================================================= */}
      <aside
        aria-label="Motorsport vehicle browser"
        className={`absolute left-4 top-[78px] z-20 flex max-h-[calc(100vh-178px)] w-[300px] flex-col overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/80 shadow-2xl backdrop-blur-xl transition-all duration-300 sm:left-5 sm:w-[340px] ${
          drawerOpen
            ? 'translate-x-0 opacity-100'
            : 'pointer-events-none -translate-x-[115%] opacity-0'
        }`}
      >
        <div className="border-b border-white/10 p-3.5">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-400">
              Motorsport Paddock ({filteredVehicles.length}/{CARS.length})
            </span>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="rounded-lg p-1 text-zinc-400 transition hover:bg-white/10 hover:text-white"
              aria-label="Close drawer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search F1, NASCAR, GT3, team..."
              className="w-full rounded-xl border border-white/10 bg-zinc-900/80 py-2 pl-9 pr-8 text-xs text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-red-500/60"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Series Filter Pills */}
          <div className="paddock-scroll mt-2.5 flex gap-1.5 overflow-x-auto pb-1">
            {CATEGORY_PILLS.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold transition ${
                    active
                      ? 'border-red-500 bg-red-600 text-white'
                      : 'border-white/10 bg-zinc-900/70 text-zinc-400 hover:border-white/25 hover:text-white'
                  }`}
                >
                  <span>{category === 'Endurance & Hypercar' ? 'Hypercar' : category}</span>
                  <span className="font-mono text-[9px] tabular-nums opacity-75">
                    {categoryCounts[category]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Race Car List */}
        <div className="paddock-scroll flex flex-1 flex-col gap-2 overflow-y-auto p-3">
          {filteredVehicles.length === 0 ? (
            <div className="py-10 text-center text-xs text-zinc-400">
              No race cars match your search.
            </div>
          ) : (
            filteredVehicles.map((car) => {
              const isSelected = car.id === activeCar.id;
              const defaultLivery = car.paintLiveries[0];
              return (
                <button
                  key={car.id}
                  type="button"
                  onClick={() => handleSelectCar(car)}
                  className={`group rounded-xl border p-3 text-left transition ${
                    isSelected
                      ? 'border-red-500/70 bg-red-500/12 shadow-lg shadow-red-900/20'
                      : 'border-white/10 bg-zinc-900/55 hover:border-white/25 hover:bg-zinc-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="h-2 w-5 rounded-full border border-white/20"
                        style={{
                          background: `linear-gradient(90deg, ${defaultLivery.primary} 60%, ${defaultLivery.accent} 100%)`,
                        }}
                      />
                      <span
                        className={`rounded border px-1.5 py-0.2 font-mono text-[9px] font-bold ${BADGE_STYLES[car.badge]}`}
                      >
                        {car.badge}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] font-bold tabular-nums text-zinc-400">
                      #{car.carNumber}
                    </span>
                  </div>

                  <div className="mt-1.5 truncate text-[10px] font-medium text-zinc-400">
                    {car.year} {car.make}
                  </div>
                  <div className="truncate font-display text-sm font-bold text-white group-hover:text-red-300">
                    {car.model}
                  </div>

                  <div className="mt-2 flex items-center justify-between border-t border-white/5 pt-1.5 font-mono text-[10px] tabular-nums text-zinc-400">
                    <span>{formatAcceleration(car.zeroToSixtySec, speedUnit).value}</span>
                    <span className="text-zinc-200">{formatTopSpeed(car.topSpeedMph, speedUnit)}</span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* ================================================================= */}
      {/* RIGHT COLLAPSIBLE TELEMETRY & SPEC OVERLAY                        */}
      {/* ================================================================= */}
      <aside
        aria-label="Vehicle telemetry and hotspots"
        className={`absolute right-4 top-[78px] z-20 flex max-h-[calc(100vh-178px)] w-[280px] flex-col gap-3 overflow-y-auto rounded-2xl border border-white/10 bg-zinc-950/78 p-4 shadow-2xl backdrop-blur-xl transition-all duration-300 sm:right-5 sm:w-[310px] paddock-scroll ${
          telemetryOpen
            ? 'translate-x-0 opacity-100'
            : 'pointer-events-none translate-x-[115%] opacity-0'
        }`}
      >
        {/* Title & Category */}
        <div className="border-b border-white/10 pb-3">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`rounded border px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wider ${BADGE_STYLES[activeCar.badge]}`}
            >
              {activeCar.badge}
            </span>
            <span className="font-mono text-[10px] tabular-nums text-zinc-400">
              {activeCar.year} · #{activeCar.carNumber}
            </span>
          </div>
          <h2 className="mt-2 font-display text-lg font-bold leading-tight text-white">
            {activeCar.make}{' '}
            <span className="text-zinc-300">{activeCar.model}</span>
          </h2>
          <div className="mt-0.5 text-[11px] text-zinc-400">{activeCar.team}</div>
        </div>

        {/* Key Performance Metrics (Tabular Numerals) */}
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
            <div className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wider text-zinc-400">
              <Gauge className="h-3 w-3 text-cyan-400" />
              <span>Top Speed</span>
            </div>
            <div className="mt-1 font-mono text-base font-bold tabular-nums text-white">
              {topSpeedFormatted}
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
            <div className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wider text-zinc-400">
              <Zap className="h-3 w-3 text-red-400" />
              <span>{accel.label}</span>
            </div>
            <div className="mt-1 font-mono text-base font-bold tabular-nums text-white">
              {accel.value}
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
            <div className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wider text-zinc-400">
              <Sparkles className="h-3 w-3 text-amber-400" />
              <span>Output</span>
            </div>
            <div className="mt-1 font-mono text-xs font-bold tabular-nums text-zinc-100">
              {activeCar.horsepower}
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
            <div className="flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wider text-zinc-400">
              <ShieldCheck className="h-3 w-3 text-emerald-400" />
              <span>Min Weight</span>
            </div>
            <div className="mt-1 font-mono text-xs font-bold tabular-nums text-zinc-100">
              {activeCar.weight}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.025] px-3 py-2">
          <div className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-wider text-zinc-400">
            <Cpu className="h-3 w-3 text-zinc-300" />
            <span>Powertrain</span>
          </div>
          <div className="mt-0.5 text-xs font-medium text-zinc-200">
            {activeCar.drivetrainOrEngine}
          </div>
        </div>

        {/* Active Material / Mesh Info */}
        <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.025] px-3 py-2 text-[10px]">
          <span className="font-mono uppercase tracking-wider text-zinc-400">
            Finish: <strong className="text-zinc-200">{activeLivery.finish ?? 'gloss'}</strong>
          </span>
          {modelMeta && (
            <span className="font-mono tabular-nums text-zinc-500">
              {modelMeta.meshCount} meshes
            </span>
          )}
        </div>

        {/* Clickable Interior Hotspots */}
        <div className="border-t border-white/10 pt-2.5">
          <div className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            <span>Cockpit Hotspots</span>
            <span className="text-[9px] text-zinc-500">Click to inspect</span>
          </div>
          <div className="flex flex-col gap-1.5">
            {activeCar.interiorHotspots.map((hotspot, idx) => {
              const isActive = activeHotspot?.id === hotspot.id;
              return (
                <button
                  key={hotspot.id}
                  type="button"
                  onClick={() => handleSelectHotspot(hotspot)}
                  className={`rounded-xl border px-2.5 py-2 text-left transition ${
                    isActive
                      ? 'border-red-500/60 bg-red-500/12 text-white'
                      : 'border-white/5 bg-white/[0.03] text-zinc-300 hover:border-white/20 hover:bg-white/[0.06]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full font-mono text-[9px] font-bold ${
                        isActive ? 'bg-red-500 text-white' : 'bg-white/10 text-zinc-300'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="truncate text-[11px] font-semibold">{hotspot.label}</span>
                  </div>
                  {isActive && viewMode === 'interior' && (
                    <p className="mt-1.5 pl-6 text-[11px] leading-relaxed text-zinc-300">
                      {hotspot.description}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* ================================================================= */}
      {/* FLOATING BOTTOM CONTROL DOCK                                      */}
      {/* ================================================================= */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center p-4 sm:p-5">
        <div className="pointer-events-auto paddock-scroll flex max-w-full items-center gap-2 overflow-x-auto rounded-2xl border border-white/10 bg-zinc-950/80 px-3 py-2 shadow-2xl backdrop-blur-xl">
          {/* Exterior / Interior Switcher */}
          <div className="flex shrink-0 rounded-xl border border-white/10 bg-black/50 p-0.5">
            <button
              type="button"
              onClick={() => handleSelectPreset('exterior')}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
                viewMode === 'exterior'
                  ? 'bg-red-600 text-white shadow'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Move3d className="h-3.5 w-3.5" />
              <span>Exterior 360°</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectPreset('interior')}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition ${
                viewMode === 'interior'
                  ? 'bg-red-600 text-white shadow'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Cockpit 360°</span>
            </button>
          </div>

          <div className="h-6 w-px shrink-0 bg-white/10" />

          {/* Camera Angle Presets */}
          <div className="flex shrink-0 items-center gap-1">
            <Camera className="mr-0.5 h-3.5 w-3.5 text-zinc-500" />
            {CAMERA_PRESETS.map((preset) => {
              const active =
                (preset.id === 'interior' && viewMode === 'interior') ||
                (preset.id !== 'interior' &&
                  viewMode === 'exterior' &&
                  cameraPreset === preset.id);
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset.id)}
                  className={`rounded-lg px-2 py-1.5 text-[11px] font-medium transition ${
                    active
                      ? 'bg-white/15 text-white'
                      : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="h-6 w-px shrink-0 bg-white/10" />

          {/* Paint / Livery Swatches */}
          <div className="flex shrink-0 items-center gap-1.5" title={activeLivery.name}>
            {activeCar.paintLiveries.map((livery) => {
              const selected = livery.id === activeLivery.id;
              return (
                <button
                  key={livery.id}
                  type="button"
                  onClick={() => setSelectedLiveryId(livery.id)}
                  title={`${livery.name} (${livery.finish ?? 'gloss'})`}
                  className={`flex h-7 w-7 items-center justify-center rounded-full border transition ${
                    selected
                      ? 'scale-110 border-white ring-2 ring-red-500/60'
                      : 'border-white/20 hover:scale-105 hover:border-white/50'
                  }`}
                >
                  <span className="flex h-5 w-5 overflow-hidden rounded-full">
                    <span className="h-full w-1/2" style={{ backgroundColor: livery.primary }} />
                    <span className="h-full w-1/2" style={{ backgroundColor: livery.accent }} />
                  </span>
                </button>
              );
            })}
          </div>

          <div className="h-6 w-px shrink-0 bg-white/10" />

          {/* Studio Light / Auto-Rotate / Reset */}
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => setStudioTheme((t) => (t === 'dark' ? 'studio' : 'dark'))}
              title={studioTheme === 'dark' ? 'Switch to Bright Studio' : 'Switch to Dark Paddock'}
              className="rounded-lg p-2 text-zinc-300 transition hover:bg-white/10 hover:text-white"
            >
              <SunMedium className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setAutoRotate((v) => !v)}
              title={autoRotate ? 'Pause Auto-Rotate' : 'Start Auto-Rotate'}
              className={`rounded-lg p-2 transition ${
                autoRotate
                  ? 'bg-red-500/20 text-red-300 hover:bg-red-500/30'
                  : 'text-zinc-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>

            <button
              type="button"
              onClick={() => handleSelectPreset(viewMode === 'interior' ? 'interior' : 'exterior')}
              title="Reset Camera"
              className="rounded-lg p-2 text-zinc-300 transition hover:bg-white/10 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
