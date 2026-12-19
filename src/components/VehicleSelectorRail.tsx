import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { VehicleSpec } from '../types/car';

interface VehicleSelectorRailProps {
  vehicles: VehicleSpec[];
  selectedCarId: string;
  onSelectCar: (car: VehicleSpec) => void;
  onResetFilters: () => void;
}

export const VehicleSelectorRail: React.FC<VehicleSelectorRailProps> = ({
  vehicles,
  selectedCarId,
  onSelectCar,
  onResetFilters,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const scrollByAmount = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    const offset = direction === 'left' ? -420 : 420;
    scrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  return (
    <section className="border-t border-white/10 bg-[#07090d]/95 px-4 py-3 sm:px-6">
      <div className="mx-auto max-w-[1600px]">
        <div className="mb-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-red-500" />
            <h3 className="font-display text-xs font-semibold uppercase tracking-widest text-zinc-300">
              Paddock Lineup ({vehicles.length})
            </h3>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollByAmount('left')}
              aria-label="Scroll vehicle list left"
              className="rounded-lg border border-white/10 bg-zinc-900 p-1.5 text-zinc-300 transition hover:border-white/25 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount('right')}
              aria-label="Scroll vehicle list right"
              className="rounded-lg border border-white/10 bg-zinc-900 p-1.5 text-zinc-300 transition hover:border-white/25 hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {vehicles.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 bg-zinc-900/40 py-6 text-center">
            <p className="text-sm text-zinc-400">No vehicles matched your search or category filter.</p>
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/40 bg-red-500/15 px-3 py-1.5 text-xs font-semibold text-red-300 transition hover:bg-red-500/25"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Search &amp; Filters
            </button>
          </div>
        ) : (
          <div
            ref={scrollRef}
            className="paddock-scroll flex gap-3 overflow-x-auto scroll-smooth pb-2"
          >
            {vehicles.map((car) => {
              const isSelected = car.id === selectedCarId;
              const defaultLivery = car.paintLiveries[0];

              return (
                <button
                  key={car.id}
                  type="button"
                  onClick={() => onSelectCar(car)}
                  className={`group relative flex w-60 shrink-0 flex-col justify-between rounded-xl border p-3 text-left transition-all ${
                    isSelected
                      ? 'border-red-500 bg-gradient-to-b from-red-500/15 to-zinc-900/90 shadow-lg shadow-red-600/15'
                      : 'border-white/10 bg-zinc-900/70 hover:border-white/25 hover:bg-zinc-900'
                  }`}
                >
                  {/* Livery Color Bar */}
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="h-2.5 w-6 rounded-full border border-white/20"
                        style={{
                          background: `linear-gradient(90deg, ${defaultLivery.primary} 60%, ${defaultLivery.accent} 100%)`,
                        }}
                      />
                      <span className="font-mono text-[10px] text-zinc-400">{car.year}</span>
                    </div>
                    <span className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-zinc-300">
                      {car.carNumber ? `#${car.carNumber}` : car.category}
                    </span>
                  </div>

                  <div>
                    <div className="truncate text-[11px] font-medium text-zinc-400">{car.make}</div>
                    <div className="truncate font-display text-sm font-bold text-white group-hover:text-red-300">
                      {car.model}
                    </div>
                  </div>

                  <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2 font-mono text-[10px] text-zinc-400">
                    <span className="truncate">{car.horsepower.split('(')[0].trim()}</span>
                    <span className="shrink-0 text-zinc-300">{car.zeroToSixty}</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
