import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Moon, Sun, Upload } from 'lucide-react';
import { CARS, formatTopSpeed } from '../data/cars';
import { FilterCategory, SpeedUnit, StudioTheme, VehicleCategory } from '../types/car';

interface StartPageProps {
  theme: StudioTheme;
  unit: SpeedUnit;
  onToggleTheme: () => void;
  onToggleUnit: () => void;
  onEnterGarage: (category?: FilterCategory, carId?: string) => void;
  onOpenUpload: () => void;
}

const CATEGORIES: Array<{ id: VehicleCategory; note: string }> = [
  { id: 'F1', note: '2019–2023 Formula 1 cars with original team liveries' },
  { id: 'WEC / LMH', note: 'Le Mans prototypes and endurance icons' },
  { id: 'GT3 & DTM', note: 'FIA GT3 and German touring-car machines' },
  { id: 'WRC / RALLY', note: 'Rally1 hybrid, Dakar, and Group A homologations' },
  { id: 'HYPERCAR', note: 'Limited-production V12, W16, and hybrid flagships' },
  { id: 'TRACK HOMOLOGATED', note: 'Road-homologated GT and track specials' },
];

export const StartPage: React.FC<StartPageProps> = ({
  theme,
  unit,
  onToggleTheme,
  onToggleUnit,
  onEnterGarage,
  onOpenUpload,
}) => {
  const isLight = theme === 'light';

  return (
    <div
      className={`min-h-screen w-full overflow-y-auto transition-colors duration-300 ${
        isLight ? 'bg-[#f4f4f5] text-zinc-900' : 'bg-[#09090b] text-zinc-100'
      }`}
    >
      {/* Clean Minimal Header */}
      <header
        className={`sticky top-0 z-10 border-b backdrop-blur-xl transition-colors duration-300 ${
          isLight
            ? 'border-zinc-900/10 bg-[#f4f4f5]/85'
            : 'border-white/10 bg-[#09090b]/85'
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 sm:px-8">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-red-600" />
            <span className="font-display text-sm font-semibold tracking-tight">
              Apex Archive
            </span>
          </div>

          <div className="flex items-center gap-2.5 text-xs">
            <button
              type="button"
              onClick={onToggleUnit}
              className={`rounded-md border px-2.5 py-1 font-mono text-[10px] font-semibold transition ${
                isLight
                  ? 'border-zinc-900/15 bg-white text-zinc-700 hover:border-zinc-900/40'
                  : 'border-white/15 bg-zinc-900 text-zinc-300 hover:border-white/35'
              }`}
            >
              {unit}
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle light or dark studio theme"
              className={`rounded-md border p-1.5 transition ${
                isLight
                  ? 'border-zinc-900/15 bg-white text-zinc-700 hover:border-zinc-900/40'
                  : 'border-white/15 bg-zinc-900 text-zinc-300 hover:border-white/35'
              }`}
            >
              {isLight ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => onEnterGarage('All')}
              className={`rounded-md px-3.5 py-1.5 font-medium transition ${
                isLight
                  ? 'bg-zinc-900 text-white hover:bg-zinc-800'
                  : 'bg-zinc-100 text-zinc-950 hover:bg-white'
              }`}
            >
              Enter showroom
            </button>
          </div>
        </div>
      </header>

      {/* Editorial Hero — Zero 3D car shown first */}
      <main className="mx-auto max-w-6xl px-6 pb-20 pt-16 sm:px-8 sm:pt-24">
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] opacity-55">
            {CARS.length} real production &amp; motorsport models · Zero concepts
          </p>

          <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.06] tracking-tight sm:text-6xl">
            Real cars, original liveries, full 360° studio.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed opacity-65 sm:text-lg">
            Every vehicle in this showroom loads its own verified <code className="font-mono text-sm">.glb</code> model
            with authentic textures intact — complete with H-pattern gear switching, chapter zooms,
            cockpit views, launch comparisons, and Light/Dark cyclorama lighting.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onEnterGarage('All')}
              className={`inline-flex items-center gap-2 rounded-md px-5 py-2.5 text-sm font-medium transition ${
                isLight
                  ? 'bg-zinc-900 text-white hover:bg-zinc-800'
                  : 'bg-zinc-100 text-zinc-950 hover:bg-white'
              }`}
            >
              <span>Enter showroom</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onOpenUpload}
              className={`inline-flex items-center gap-2 rounded-md border px-4 py-2.5 text-sm font-medium transition ${
                isLight
                  ? 'border-zinc-900/20 hover:border-zinc-900/50'
                  : 'border-white/20 hover:border-white/45'
              }`}
            >
              <Upload className="h-4 w-4 opacity-70" />
              <span>Upload .glb</span>
            </button>
          </div>
        </motion.section>

        {/* Quiet Stats Strip */}
        <section className="mt-16 grid grid-cols-2 gap-6 border-y border-current/10 py-6 sm:grid-cols-4">
          <div>
            <div className="font-mono text-2xl font-semibold tabular-nums">{CARS.length}</div>
            <div className="mt-1 text-xs opacity-55">Verified real .glb cars</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-semibold tabular-nums">6</div>
            <div className="mt-1 text-xs opacity-55">Motorsport &amp; GT classes</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-semibold tabular-nums">1–6</div>
            <div className="mt-1 text-xs opacity-55">H-pattern gear switcher</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-semibold tabular-nums">360°</div>
            <div className="mt-1 text-xs opacity-55">Exterior &amp; cockpit look</div>
          </div>
        </section>

        {/* Collection Index */}
        <section className="mt-16">
          <div className="mb-8 flex items-end justify-between border-b border-current/10 pb-3">
            <h2 className="font-display text-xl font-medium">Garage Index</h2>
            <span className="font-mono text-[11px] opacity-55">Pick a class or car</span>
          </div>

          <div className="flex flex-col gap-12">
            {CATEGORIES.map(({ id, note }) => {
              const items = CARS.filter((c) => c.category === id);
              return (
                <div key={id} className="grid grid-cols-1 gap-6 md:grid-cols-12">
                  <div className="md:col-span-4">
                    <button
                      type="button"
                      onClick={() => onEnterGarage(id)}
                      className="group inline-flex items-center gap-1.5 text-left"
                    >
                      <h3 className="font-display text-base font-semibold group-hover:underline">
                        {id}
                      </h3>
                      <ArrowUpRight className="h-4 w-4 opacity-45 transition group-hover:opacity-100" />
                    </button>
                    <p className="mt-1 text-xs opacity-55">
                      {note} ({items.length})
                    </p>
                  </div>

                  <div className="divide-y divide-current/10 border-t border-current/10 md:col-span-8">
                    {items.map((car) => (
                      <button
                        key={car.id}
                        type="button"
                        onClick={() => onEnterGarage(id, car.id)}
                        className="group flex w-full items-center justify-between gap-4 py-3 text-left transition hover:bg-current/[0.03]"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2.5">
                            <span
                              className="h-1.5 w-1.5 shrink-0 rounded-full"
                              style={{ backgroundColor: car.accentColor }}
                            />
                            <span className="font-mono text-xs tabular-nums opacity-50">
                              {car.year}
                            </span>
                            <span className="truncate text-sm font-medium">
                              {car.make} {car.model}
                            </span>
                          </div>
                          <div className="mt-0.5 truncate pl-4 font-mono text-[10px] opacity-45">
                            {car.series}
                          </div>
                        </div>
                        <div className="hidden shrink-0 items-center gap-5 font-mono text-xs tabular-nums opacity-70 sm:flex">
                          <span>{car.zeroToSixtySec.toFixed(2)} s</span>
                          <span className="w-16 text-right font-medium opacity-100">
                            {formatTopSpeed(car.topSpeedMph, unit)}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Clean Legal Disclaimer & Attribution */}
        <footer className="mt-20 flex flex-col justify-between gap-3 border-t border-current/10 pt-6 text-xs opacity-55 sm:flex-row">
          <div>
            Fan project, not linked to the brands. Performance figures are reference estimates.
          </div>
          <div>3D assets: CC BY &amp; MIT creators via Sketchfab / Three.js / GitHub</div>
        </footer>
      </main>
    </div>
  );
};
