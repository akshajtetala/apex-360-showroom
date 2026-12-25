import React from 'react';
import { ArrowRight, ArrowUpRight, Upload } from 'lucide-react';
import { CARS, formatTopSpeed } from '../data/cars';
import { FilterCategory, VehicleCategory, VehicleSpec } from '../types/car';

interface StartPageProps {
  onEnterGarage: (category?: FilterCategory, carId?: string) => void;
  onTriggerUpload: () => void;
}

const CATEGORIES: Array<{ id: VehicleCategory; note: string }> = [
  { id: 'Formula 1', note: 'Open-wheel single-seaters with onboard T-cam views' },
  { id: 'GT & Track', note: 'Mid-engine V8 and GT3 endurance coupes' },
  { id: 'Hypercars', note: 'Low-slung aero and V12 limited-run machines' },
  { id: 'Street Icons', note: 'Classic Stuttgart and Japanese sports coupes' },
];

export const StartPage: React.FC<StartPageProps> = ({ onEnterGarage, onTriggerUpload }) => {
  return (
    <div className="min-h-screen w-full overflow-y-auto bg-[#0c0c0d] text-neutral-100">
      {/* Minimal Header */}
      <header className="sticky top-0 z-10 border-b border-white/[0.08] bg-[#0c0c0d]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 sm:px-8">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 text-left"
          >
            <span className="h-2 w-2 rounded-full bg-[#dc2626]" />
            <span className="font-display text-sm font-semibold tracking-tight text-white">
              Apex Archive
            </span>
          </button>

          <nav className="flex items-center gap-5 text-xs text-neutral-400">
            <a href="#collection" className="hidden transition hover:text-white sm:inline">
              Collection
            </a>
            <button
              type="button"
              onClick={onTriggerUpload}
              className="hidden transition hover:text-white sm:inline"
            >
              Upload .glb
            </button>
            <button
              type="button"
              onClick={() => onEnterGarage('All')}
              className="rounded-md bg-neutral-100 px-3.5 py-1.5 font-medium text-neutral-950 transition hover:bg-white"
            >
              Open garage
            </button>
          </nav>
        </div>
      </header>

      {/* Editorial Hero — Zero 3D car rendered before entering */}
      <main className="mx-auto max-w-6xl px-6 pb-20 pt-20 sm:px-8 sm:pt-28">
        <section className="max-w-3xl">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-neutral-500">
            {CARS.length} vehicles · 4 classes · Local .glb models
          </p>

          <h1 className="mt-5 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-white sm:text-6xl">
            Every car loads its own 3D model.
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-neutral-400 sm:text-lg">
            Browse a curated garage of Formula 1 cars, GT coupes, hypercars, and street classics.
            Inspect exteriors in 360°, step inside the cockpit or onboard camera, swap paint
            finishes, or drop in your own <code className="font-mono text-sm text-neutral-200">.glb</code> file.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onEnterGarage('All')}
              className="inline-flex items-center gap-2 rounded-md bg-neutral-100 px-5 py-2.5 text-sm font-medium text-neutral-950 transition hover:bg-white"
            >
              <span>Enter garage</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onTriggerUpload}
              className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-transparent px-4 py-2.5 text-sm font-medium text-neutral-200 transition hover:border-white/35 hover:text-white"
            >
              <Upload className="h-4 w-4 text-neutral-400" />
              <span>Load custom .glb</span>
            </button>
          </div>
        </section>

        {/* Quiet Stats Strip */}
        <section className="mt-20 grid grid-cols-2 gap-6 border-y border-white/[0.08] py-7 sm:grid-cols-4">
          <div>
            <div className="font-mono text-2xl font-medium tabular-nums text-white">
              {CARS.length}
            </div>
            <div className="mt-1 text-xs text-neutral-500">Distinct .glb files</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-medium tabular-nums text-white">4</div>
            <div className="mt-1 text-xs text-neutral-500">Vehicle classes</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-medium tabular-nums text-white">
              MPH / KM/H
            </div>
            <div className="mt-1 text-xs text-neutral-500">Live spec conversion</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-medium tabular-nums text-white">360°</div>
            <div className="mt-1 text-xs text-neutral-500">Orbit &amp; cockpit look</div>
          </div>
        </section>

        {/* Editorial Collection Index */}
        <section id="collection" className="mt-20">
          <div className="mb-8 flex items-end justify-between border-b border-white/[0.08] pb-4">
            <h2 className="font-display text-xl font-medium text-white">Collection</h2>
            <span className="font-mono text-[11px] text-neutral-500">Select a class or car</span>
          </div>

          <div className="flex flex-col gap-12">
            {CATEGORIES.map(({ id, note }) => {
              const items: VehicleSpec[] = CARS.filter((c) => c.category === id);
              return (
                <div key={id} className="grid grid-cols-1 gap-6 md:grid-cols-12">
                  <div className="md:col-span-4">
                    <button
                      type="button"
                      onClick={() => onEnterGarage(id)}
                      className="group inline-flex items-center gap-1.5 text-left"
                    >
                      <h3 className="font-display text-lg font-medium text-white group-hover:underline">
                        {id}
                      </h3>
                      <ArrowUpRight className="h-4 w-4 text-neutral-500 transition group-hover:text-white" />
                    </button>
                    <p className="mt-1.5 text-xs leading-relaxed text-neutral-500">{note}</p>
                  </div>

                  <div className="divide-y divide-white/[0.07] border-t border-white/[0.07] md:col-span-8">
                    {items.map((car) => (
                      <button
                        key={car.id}
                        type="button"
                        onClick={() => onEnterGarage(id, car.id)}
                        className="group flex w-full items-center justify-between gap-4 py-4 text-left transition hover:bg-white/[0.02]"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2.5">
                            <span className="font-mono text-xs tabular-nums text-neutral-500">
                              {car.year}
                            </span>
                            <span className="truncate text-sm font-medium text-neutral-100 group-hover:text-white">
                              {car.make} {car.model}
                            </span>
                          </div>
                          <div className="mt-1 truncate font-mono text-[11px] text-neutral-500">
                            {car.modelFile} · {car.drivetrainOrEngine}
                          </div>
                        </div>

                        <div className="hidden shrink-0 items-center gap-6 font-mono text-xs tabular-nums text-neutral-400 sm:flex">
                          <span>{car.zeroToSixtySec.toFixed(1)} s</span>
                          <span className="w-16 text-right text-neutral-200">
                            {formatTopSpeed(car.topSpeedMph, 'MPH')}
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

        {/* Quiet Footer with Honest MIT Attributions */}
        <footer className="mt-24 border-t border-white/[0.08] pt-8 text-xs text-neutral-500">
          <div className="flex flex-col justify-between gap-4 sm:flex-row">
            <div>Apex Archive · Akshaj Tetala</div>
            <div className="max-w-lg sm:text-right">
              3D assets (MIT):{' '}
              <span className="text-neutral-400">
                BadCodesGG/interactive-f1, mrdoob/three.js, matt-pulsipher/GT3-revisited,
                hunghdvn/car-racing
              </span>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
};
