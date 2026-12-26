import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Flag,
  Gauge,
  List,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import {
  CARS,
  CUSTOM_PAINT_SWATCHES,
  formatPowerToWeight,
  formatTopSpeed,
  formatZeroToSixty,
} from './data/cars';
import {
  CameraChapter,
  FilterCategory,
  PaintSwatch,
  SpeedUnit,
  StudioTheme,
  VehicleSpec,
} from './types/car';
import { StartPage } from './components/StartPage';
import { GearShifter } from './components/GearShifter';
import { SpeedometerGauge } from './components/SpeedometerGauge';
import { AnimatedNumber } from './components/AnimatedNumber';
import { LaunchCompareModal } from './components/LaunchCompareModal';
import { UploadGlbModal } from './components/UploadGlbModal';
import { VehicleStage3D } from './components/stage/VehicleStage3D';
import { ModelBounds } from './components/stage/GlbVehicleModel';

const CATEGORY_TABS: FilterCategory[] = [
  'All',
  'F1',
  'WEC / LMH',
  'GT3 & DTM',
  'WRC / RALLY',
  'HYPERCAR',
  'TRACK HOMOLOGATED',
];

const CHAPTERS: Array<{ id: CameraChapter; label: string }> = [
  { id: 'showroom', label: 'Showroom' },
  { id: 'headlights', label: 'Front / Lights' },
  { id: 'engine', label: 'Engine / Aero' },
  { id: 'diffuser', label: 'Diffuser / Wing' },
  { id: 'wheel', label: 'Wheels / Brakes' },
  { id: 'cockpit', label: 'Cockpit' },
];

export function App() {
  const [page, setPage] = useState<'start' | 'garage'>('start');
  const [garageCars, setGarageCars] = useState<VehicleSpec[]>(CARS);

  // Persisted Light / Dark studio theme
  const [theme, setTheme] = useState<StudioTheme>(() => {
    try {
      const saved = localStorage.getItem('apex-studio-theme');
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('apex-studio-theme', theme);
    } catch {
      // ignore storage quota errors
    }
  }, [theme]);

  const [unit, setUnit] = useState<SpeedUnit>('MPH');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('All');
  const [selectedCarId, setSelectedCarId] = useState<string>(CARS[0].id);

  // null = authentic original livery preserved untouched
  const [paintOverride, setPaintOverride] = useState<PaintSwatch | null>(null);
  const [chapter, setChapter] = useState<CameraChapter>('showroom');
  const [autoRotate, setAutoRotate] = useState(true);
  const [resetNonce, setResetNonce] = useState(0);
  const [streakKey, setStreakKey] = useState(0);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [specsOpen, setSpecsOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [modelMeta, setModelMeta] = useState<ModelBounds | null>(null);

  const isLight = theme === 'light';

  const filteredCars = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return garageCars.filter((car) => {
      if (selectedCategory !== 'All' && car.category !== selectedCategory) return false;
      if (!q) return true;
      return [
        car.make,
        car.model,
        String(car.year),
        car.category,
        car.series,
        car.engine,
        car.teamOrOrigin,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [garageCars, searchQuery, selectedCategory]);

  const activeIndex = useMemo(() => {
    const idx = filteredCars.findIndex((c) => c.id === selectedCarId);
    return idx >= 0 ? idx : 0;
  }, [filteredCars, selectedCarId]);

  const activeCar: VehicleSpec = filteredCars[activeIndex] ?? garageCars[0];

  const handleModelMeta = useCallback((b: ModelBounds) => {
    setModelMeta(b);
  }, []);

  const switchToCar = (car: VehicleSpec) => {
    setSelectedCarId(car.id);
    setPaintOverride(null); // show authentic team/factory livery by default!
    setChapter('showroom');
    setAutoRotate(true);
    setResetNonce((n) => n + 1);
    setStreakKey((n) => n + 1); // trigger 3 braking speed-streak bars
  };

  const handleEnterGarage = (cat: FilterCategory = 'All', carId?: string) => {
    setSelectedCategory(cat);
    const target = carId
      ? garageCars.find((c) => c.id === carId)
      : cat === 'All'
      ? garageCars[0]
      : garageCars.find((c) => c.category === cat);
    if (target) {
      setSelectedCarId(target.id);
      setPaintOverride(null);
    }
    setChapter('showroom');
    setSpecsOpen(false);
    setDrawerOpen(false);
    setPage('garage');
    setStreakKey((n) => n + 1);
  };

  const handleAddCustomCar = (car: VehicleSpec) => {
    setGarageCars((prev) => [car, ...prev]);
    setSelectedCategory('All');
    switchToCar(car);
    setPage('garage');
  };

  const handleDropGlbFile = (file: File) => {
    const url = URL.createObjectURL(file);
    const customCar: VehicleSpec = {
      id: `custom-${Date.now()}`,
      year: new Date().getFullYear(),
      make: 'Custom',
      model: file.name.replace(/\.(glb|gltf)$/i, ''),
      category: 'GT3 & DTM',
      series: 'Custom Drop-In .GLB',
      teamOrOrigin: file.name,
      accentColor: '#dc2626',
      horsepower: 600,
      zeroToSixtySec: 3.0,
      topSpeedMph: 198,
      weightKg: 1250,
      engine: 'Custom uploaded asset',
      modelFile: file.name,
      customUrl: url,
      attribution: 'User upload',
      license: 'Local',
      paintMaterials: [],
      chapterNotes: {
        cockpit: { title: 'Custom Cockpit', note: 'Drag 360° inside the cabin or scroll to zoom FOV.' },
      },
    };
    handleAddCustomCar(customCar);
  };

  const handleChapterStep = (delta: number) => {
    const cur = CHAPTERS.findIndex((c) => c.id === chapter);
    const next = (cur + delta + CHAPTERS.length) % CHAPTERS.length;
    setChapter(CHAPTERS[next].id);
    if (CHAPTERS[next].id !== 'showroom') setAutoRotate(false);
  };

  // Drive speedometer progress from active chapter & car position
  const chapterIndex = CHAPTERS.findIndex((c) => c.id === chapter);
  const speedProgress =
    chapter === 'showroom'
      ? Math.min(1, activeCar.topSpeedMph / 261)
      : Math.max(0.12, (chapterIndex + 1) / CHAPTERS.length);

  const accelInfo = formatZeroToSixty(activeCar.zeroToSixtySec, unit);
  const topSpeedDisplay = unit === 'KM/H' ? Math.round(activeCar.topSpeedMph * 1.60934) : Math.round(activeCar.topSpeedMph);
  const activeChapterNote = chapter !== 'showroom' ? activeCar.chapterNotes[chapter] : undefined;

  const glassSurface = isLight
    ? 'border-zinc-900/10 bg-white/75 text-zinc-900'
    : 'border-white/10 bg-zinc-950/75 text-zinc-100';

  return (
    <MotionConfig reducedMotion="user">
      {page === 'start' ? (
        <StartPage
          theme={theme}
          unit={unit}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          onToggleUnit={() => setUnit((u) => (u === 'MPH' ? 'KM/H' : 'MPH'))}
          onEnterGarage={handleEnterGarage}
          onOpenUpload={() => setUploadOpen(true)}
        />
      ) : (
        <div
          className={`relative h-screen w-screen overflow-hidden font-sans transition-colors duration-300 ${
            isLight ? 'bg-[#f4f4f5] text-zinc-900' : 'bg-[#09090b] text-zinc-100'
          }`}
        >
          {/* Full-Viewport Persistent 3D Stage (never reloads on Light/Dark switch!) */}
          <div className="absolute inset-0">
            <VehicleStage3D
              car={activeCar}
              paintOverride={paintOverride}
              chapter={chapter}
              theme={theme}
              unit={unit}
              autoRotate={autoRotate}
              resetNonce={resetNonce}
              showFloatingLabel={!specsOpen && !drawerOpen}
              onOpenSpecs={() => setSpecsOpen(true)}
              onSelectChapter={(ch) => {
                setChapter(ch);
                setAutoRotate(ch === 'showroom');
              }}
              onDropGlbFile={handleDropGlbFile}
              onModelMeta={handleModelMeta}
            />
          </div>

          {/* 3 Braking Speed-Streak Bars on Vehicle Switch */}
          <div
            key={streakKey}
            className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-center gap-5 overflow-hidden"
            aria-hidden="true"
          >
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                initial={{ scaleX: 1, opacity: 0.72 }}
                animate={{ scaleX: 0, opacity: 0 }}
                transition={{
                  duration: 0.42,
                  delay: i * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{
                  transformOrigin: 'left center',
                  backgroundColor: activeCar.accentColor,
                  marginLeft: `${i * 8}%`,
                }}
                className="h-[2px] w-[72%]"
              />
            ))}
          </div>

          {/* ── Top Floating Header ───────────────────────────────────────── */}
          <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-2.5 p-3.5 sm:p-5">
            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage('start')}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium shadow-lg backdrop-blur-xl transition ${glassSurface}`}
              >
                <ArrowLeft className="h-3.5 w-3.5 opacity-70" />
                <span className="hidden sm:inline">Showroom</span>
              </button>

              <button
                type="button"
                onClick={() => setDrawerOpen((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium shadow-lg backdrop-blur-xl transition ${
                  drawerOpen
                    ? isLight
                      ? 'border-zinc-900 bg-zinc-900 text-white'
                      : 'border-white bg-white text-zinc-950'
                    : glassSurface
                }`}
              >
                <List className="h-3.5 w-3.5" />
                <span>Garage</span>
                <span className="font-mono text-[10px] opacity-65">{garageCars.length}</span>
              </button>

              <div
                className={`hidden items-center gap-2 rounded-xl border px-3 py-2 shadow-lg backdrop-blur-xl lg:flex ${glassSurface}`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: activeCar.accentColor }}
                />
                <span className="font-mono text-[10px] uppercase tracking-wider opacity-60">
                  {activeCar.category}
                </span>
                <span className="text-xs font-semibold">
                  {activeCar.year} {activeCar.make} {activeCar.model}
                </span>
              </div>
            </div>

            <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
              {/* MPH / KM/H Switch */}
              <div
                className={`flex rounded-xl border p-0.5 shadow-lg backdrop-blur-xl ${glassSurface}`}
              >
                {(['MPH', 'KM/H'] as SpeedUnit[]).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setUnit(u)}
                    className={`rounded-lg px-2 py-1 font-mono text-[10px] font-bold transition ${
                      unit === u
                        ? isLight
                          ? 'bg-zinc-900 text-white'
                          : 'bg-zinc-100 text-zinc-950'
                        : 'opacity-55 hover:opacity-100'
                    }`}
                  >
                    {u}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setCompareOpen(true)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium shadow-lg backdrop-blur-xl transition ${glassSurface}`}
              >
                <Flag className="h-3.5 w-3.5 opacity-70" />
                <span className="hidden md:inline">Launch Compare</span>
              </button>

              <button
                type="button"
                onClick={() => setUploadOpen(true)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium shadow-lg backdrop-blur-xl transition ${glassSurface}`}
              >
                <Upload className="h-3.5 w-3.5 opacity-70" />
                <span className="hidden md:inline">Upload .GLB</span>
              </button>

              {/* Light / Dark Studio Theme Toggle */}
              <button
                type="button"
                onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
                aria-label="Toggle Light or Dark Studio Theme"
                title={isLight ? 'Switch to Dark Studio' : 'Switch to Light Studio'}
                className={`rounded-xl border p-2 shadow-lg backdrop-blur-xl transition ${glassSurface}`}
              >
                {isLight ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              </button>

              <button
                type="button"
                onClick={() => setSpecsOpen((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium shadow-lg backdrop-blur-xl transition ${
                  specsOpen
                    ? isLight
                      ? 'border-zinc-900 bg-zinc-900 text-white'
                      : 'border-white bg-white text-zinc-950'
                    : glassSurface
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Specs</span>
              </button>
            </div>
          </header>

          {/* ── Active Chapter Focused Overlay (One Detail Per Chapter) ───── */}
          <AnimatePresence mode="wait">
            {activeChapterNote && (
              <motion.div
                key={`${activeCar.id}-${chapter}`}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28 }}
                className={`pointer-events-none absolute left-1/2 top-[70px] z-10 w-[min(92vw,380px)] -translate-x-1/2 rounded-xl border px-4 py-2.5 text-center shadow-xl backdrop-blur-xl ${glassSurface}`}
              >
                <div className="font-mono text-[9px] font-semibold uppercase tracking-[0.18em] opacity-55">
                  {chapter}
                </div>
                <div className="mt-0.5 font-display text-sm font-semibold">
                  {activeChapterNote.title}
                </div>
                <p className="mt-0.5 text-[11px] leading-snug opacity-70">
                  {activeChapterNote.note}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Left Collapsible Garage Drawer ────────────────────────────── */}
          <AnimatePresence>
            {drawerOpen && (
              <motion.aside
                initial={{ x: -340, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -340, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                className={`absolute left-4 top-[72px] z-20 flex max-h-[calc(100vh-190px)] w-[305px] flex-col overflow-hidden rounded-2xl border shadow-2xl backdrop-blur-xl sm:left-5 sm:w-[330px] ${glassSurface}`}
              >
                <div className="border-b border-current/10 p-3">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 opacity-45" />
                    <input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search F1, WEC, GT3, Rally..."
                      className={`w-full rounded-lg border py-1.5 pl-8 pr-7 text-xs outline-none ${
                        isLight
                          ? 'border-zinc-900/15 bg-zinc-100/80 text-zinc-900 placeholder-zinc-500'
                          : 'border-white/10 bg-black/40 text-zinc-100 placeholder-zinc-500'
                      }`}
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="absolute right-2 top-1/2 -translate-y-1/2 opacity-50 hover:opacity-100"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </div>

                  <div className="garage-scroll mt-2 flex gap-1 overflow-x-auto pb-0.5">
                    {CATEGORY_TABS.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`shrink-0 rounded-md px-2 py-1 text-[10px] font-semibold transition ${
                          selectedCategory === cat
                            ? isLight
                              ? 'bg-zinc-900 text-white'
                              : 'bg-zinc-100 text-zinc-950'
                            : 'opacity-55 hover:bg-current/5 hover:opacity-100'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="garage-scroll flex flex-1 flex-col gap-1.5 overflow-y-auto p-2.5">
                  {filteredCars.map((car, idx) => {
                    const active = car.id === activeCar.id;
                    return (
                      <motion.button
                        key={car.id}
                        type="button"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: Math.min(idx * 0.015, 0.25) }}
                        onClick={() => switchToCar(car)}
                        className={`rounded-xl border px-3 py-2.5 text-left transition ${
                          active
                            ? isLight
                              ? 'border-zinc-900/30 bg-zinc-900/[0.06]'
                              : 'border-white/30 bg-white/[0.08]'
                            : 'border-transparent hover:bg-current/[0.04]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              className="h-2 w-2 shrink-0 rounded-full"
                              style={{ backgroundColor: car.accentColor }}
                            />
                            <span className="truncate text-xs font-semibold">
                              {car.make} {car.model}
                            </span>
                          </div>
                          <span className="font-mono text-[10px] tabular-nums opacity-50">
                            {car.year}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center justify-between pl-4 font-mono text-[10px] tabular-nums opacity-65">
                          <span>{car.category}</span>
                          <span>
                            {car.zeroToSixtySec.toFixed(2)}s ·{' '}
                            {formatTopSpeed(car.topSpeedMph, unit)}
                          </span>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </motion.aside>
            )}
          </AnimatePresence>

          {/* ── Right Collapsible Spec Sheet ──────────────────────────────── */}
          <AnimatePresence>
            {specsOpen && (
              <motion.aside
                initial={{ x: 320, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 320, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                className={`garage-scroll absolute right-4 top-[72px] z-20 flex max-h-[calc(100vh-190px)] w-[285px] flex-col gap-3 overflow-y-auto rounded-2xl border p-4 shadow-2xl backdrop-blur-xl sm:right-5 sm:w-[310px] ${glassSurface}`}
              >
                <div className="flex items-start justify-between border-b border-current/10 pb-3">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-wider opacity-55">
                      {activeCar.category} · {activeCar.year}
                    </div>
                    <h2 className="mt-0.5 font-display text-lg font-semibold leading-tight">
                      {activeCar.make} {activeCar.model}
                    </h2>
                    <div className="text-[11px] opacity-60">{activeCar.series}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSpecsOpen(false);
                      setChapter('showroom');
                    }}
                    className="rounded-md border border-current/15 px-2 py-1 text-[10px] font-medium opacity-75 hover:opacity-100"
                  >
                    Back
                  </button>
                </div>

                {/* Primary Hero Telemetry with Animated Roll-Ups */}
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl border border-current/10 bg-current/[0.03] p-2.5">
                    <div className="font-mono text-[9px] uppercase tracking-wider opacity-55">
                      {accelInfo.label}
                    </div>
                    <div className="mt-1 font-mono text-xl font-bold">
                      <AnimatedNumber
                        value={
                          unit === 'KM/H'
                            ? activeCar.zeroToSixtySec * 1.035
                            : activeCar.zeroToSixtySec
                        }
                        decimals={2}
                        suffix=" s"
                      />
                    </div>
                  </div>
                  <div className="rounded-xl border border-current/10 bg-current/[0.03] p-2.5">
                    <div className="font-mono text-[9px] uppercase tracking-wider opacity-55">
                      Top Speed
                    </div>
                    <div className="mt-1 font-mono text-xl font-bold">
                      <AnimatedNumber
                        value={topSpeedDisplay}
                        decimals={0}
                        suffix={unit === 'KM/H' ? ' km/h' : ' mph'}
                      />
                    </div>
                  </div>
                  <div className="rounded-xl border border-current/10 bg-current/[0.03] p-2.5">
                    <div className="font-mono text-[9px] uppercase tracking-wider opacity-55">
                      Power
                    </div>
                    <div className="mt-0.5 font-mono text-sm font-semibold">
                      <AnimatedNumber value={activeCar.horsepower} suffix=" hp" />
                    </div>
                  </div>
                  <div className="rounded-xl border border-current/10 bg-current/[0.03] p-2.5">
                    <div className="font-mono text-[9px] uppercase tracking-wider opacity-55">
                      Power / Weight
                    </div>
                    <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums">
                      {formatPowerToWeight(activeCar.horsepower, activeCar.weightKg)}
                    </div>
                  </div>
                </div>

                <dl className="divide-y divide-current/10 text-xs">
                  <div className="flex justify-between py-2">
                    <dt className="opacity-55">Weight</dt>
                    <dd className="font-mono tabular-nums">{activeCar.weightKg} kg</dd>
                  </div>
                  <div className="py-2">
                    <dt className="opacity-55">Powertrain</dt>
                    <dd className="mt-0.5 font-medium">{activeCar.engine}</dd>
                  </div>
                  <div className="py-2">
                    <dt className="opacity-55">Livery Mode</dt>
                    <dd className="mt-0.5 font-medium">
                      {paintOverride ? `Custom: ${paintOverride.name}` : 'Authentic Original Livery'}
                    </dd>
                  </div>
                  <div className="py-2">
                    <dt className="opacity-55">3D Asset Credit</dt>
                    <dd className="mt-0.5 font-mono text-[10px] opacity-65">
                      {activeCar.attribution} ({activeCar.license})
                      {modelMeta ? ` · ${modelMeta.meshCount} meshes` : ''}
                    </dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={() => setCompareOpen(true)}
                  className={`flex w-full items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition ${
                    isLight
                      ? 'border-zinc-900 bg-zinc-900 text-white hover:bg-zinc-800'
                      : 'border-white/15 bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  <Gauge className="h-3.5 w-3.5" />
                  <span>Compare 0–60 Launch</span>
                </button>
              </motion.aside>
            )}
          </AnimatePresence>

          {/* ── Bottom-Left Gear-Stick H-Pattern Slider (Desktop) ─────────── */}
          <div className="pointer-events-auto absolute bottom-5 left-5 z-20 hidden lg:block">
            <GearShifter
              cars={filteredCars}
              activeIndex={activeIndex}
              theme={theme}
              onSelectIndex={(idx) => {
                const car = filteredCars[idx];
                if (car) switchToCar(car);
              }}
            />
          </div>

          {/* ── Bottom-Right Scroll-Linked Speedometer Gauge (Desktop) ─────── */}
          <div className="pointer-events-auto absolute bottom-5 right-5 z-20 hidden lg:block">
            <SpeedometerGauge
              progress={speedProgress}
              unit={unit}
              theme={theme}
              accentColor={activeCar.accentColor}
            />
          </div>

          {/* ── Centered Bottom Control Dock ──────────────────────────────── */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-1.5 p-3.5 sm:p-5">
            <div
              className={`garage-scroll pointer-events-auto flex max-w-full items-center gap-1.5 overflow-x-auto rounded-2xl border px-2.5 py-2 shadow-2xl backdrop-blur-xl ${glassSurface}`}
            >
              {/* Chapter Prev/Next */}
              <button
                type="button"
                onClick={() => handleChapterStep(-1)}
                title="Previous chapter"
                className="rounded-lg p-1.5 opacity-60 transition hover:bg-current/10 hover:opacity-100"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>

              {CHAPTERS.map((ch) => {
                const active = chapter === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => {
                      setChapter(ch.id);
                      setAutoRotate(ch.id === 'showroom');
                    }}
                    className={`shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-medium transition ${
                      active
                        ? isLight
                          ? 'bg-zinc-900 text-white'
                          : 'bg-zinc-100 text-zinc-950'
                        : 'opacity-65 hover:bg-current/5 hover:opacity-100'
                    }`}
                  >
                    {ch.label}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => handleChapterStep(1)}
                title="Next chapter"
                className="rounded-lg p-1.5 opacity-60 transition hover:bg-current/10 hover:opacity-100"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>

              <div className="mx-1 h-5 w-px shrink-0 bg-current/15" />

              {/* Authentic Livery Reset + Custom Paint Override Swatches */}
              <button
                type="button"
                onClick={() => setPaintOverride(null)}
                title="Restore original team / factory livery"
                className={`shrink-0 rounded-md px-2 py-1 font-mono text-[10px] font-semibold transition ${
                  paintOverride === null
                    ? isLight
                      ? 'bg-zinc-900 text-white'
                      : 'bg-zinc-100 text-zinc-950'
                    : 'opacity-60 hover:opacity-100'
                }`}
              >
                Orig
              </button>

              {CUSTOM_PAINT_SWATCHES.slice(0, 6).map((sw) => {
                const active = paintOverride?.id === sw.id;
                return (
                  <button
                    key={sw.id}
                    type="button"
                    onClick={() => setPaintOverride(sw)}
                    title={`Override paint: ${sw.name} (${sw.finish})`}
                    className={`h-5 w-5 shrink-0 rounded-full border transition ${
                      active ? 'scale-110 border-white ring-2 ring-red-500/60' : 'border-current/25 hover:scale-105'
                    }`}
                    style={{ backgroundColor: sw.color }}
                  />
                );
              })}

              <div className="mx-1 h-5 w-px shrink-0 bg-current/15" />

              <button
                type="button"
                onClick={() => setAutoRotate((v) => !v)}
                title={autoRotate ? 'Pause turntable' : 'Auto-rotate turntable'}
                className={`rounded-lg p-1.5 transition ${
                  autoRotate ? 'bg-current/15' : 'opacity-60 hover:opacity-100'
                }`}
              >
                {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  setChapter('showroom');
                  setResetNonce((n) => n + 1);
                }}
                title="Reset camera"
                className="rounded-lg p-1.5 opacity-60 transition hover:bg-current/10 hover:opacity-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="font-mono text-[9px] opacity-45">
              Fan project, not linked to the brands. Performance figures are reference estimates.
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <AnimatePresence>
        {compareOpen && (
          <LaunchCompareModal
            cars={garageCars}
            initialCarAId={activeCar.id}
            unit={unit}
            theme={theme}
            onClose={() => setCompareOpen(false)}
          />
        )}
        {uploadOpen && (
          <UploadGlbModal
            theme={theme}
            onAddCustomCar={handleAddCustomCar}
            onClose={() => setUploadOpen(false)}
          />
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

export default App;
