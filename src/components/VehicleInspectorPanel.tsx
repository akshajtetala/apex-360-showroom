import React from 'react';
import {
  Cpu,
  Gauge,
  Info,
  Palette,
  ShieldCheck,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { InteriorHotspot, PaintLivery, VehicleSpec } from '../types/car';
import { ViewMode } from './stage/VehicleStage3D';

interface VehicleInspectorPanelProps {
  car: VehicleSpec;
  activeLivery: PaintLivery;
  onSelectLivery: (livery: PaintLivery) => void;
  viewMode: ViewMode;
  activeHotspot: InteriorHotspot | null;
  onSelectHotspot: (hotspot: InteriorHotspot) => void;
}

export const VehicleInspectorPanel: React.FC<VehicleInspectorPanelProps> = ({
  car,
  activeLivery,
  onSelectLivery,
  viewMode,
  activeHotspot,
  onSelectHotspot,
}) => {
  const isMotorsport = Boolean(car.series);

  return (
    <aside className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#0b0e14]/90 p-4 backdrop-blur-xl sm:p-5">
      {/* Header Badge & Vehicle Name */}
      <div className="border-b border-white/10 pb-4">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="rounded-md border border-red-500/30 bg-red-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-red-400">
            {car.year}
          </span>
          <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] font-medium text-zinc-300">
            {car.category}
          </span>
          {car.carNumber && (
            <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] font-bold text-amber-300">
              #{car.carNumber}
            </span>
          )}
        </div>

        <h2 className="font-display text-xl font-bold leading-tight text-white sm:text-2xl">
          {car.make} <span className="text-zinc-200">{car.model}</span>
        </h2>
        <p className="mt-1 text-xs text-zinc-400">
          {car.series ? `${car.series} • ${car.bodyStyle}` : car.bodyStyle}
        </p>

        <div className="mt-3 flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
          {isMotorsport ? (
            <Trophy className="h-4 w-4 shrink-0 text-amber-400" />
          ) : (
            <Sparkles className="h-4 w-4 shrink-0 text-cyan-400" />
          )}
          <div className="min-w-0">
            <div className="text-[10px] uppercase tracking-wider text-zinc-500">
              {isMotorsport ? 'Racing Team / Entry' : 'Starting MSRP'}
            </div>
            <div className="truncate text-sm font-semibold text-white">{car.priceOrTeam}</div>
          </div>
        </div>
      </div>

      {/* Paint / Livery Selector */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-300">
            <Palette className="h-3.5 w-3.5 text-red-400" />
            <span>Paint &amp; Livery</span>
          </div>
          <span className="text-[11px] text-zinc-400">{activeLivery.name}</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {car.paintLiveries.map((livery) => {
            const selected = livery.id === activeLivery.id;
            return (
              <button
                key={livery.id}
                type="button"
                onClick={() => onSelectLivery(livery)}
                title={livery.name}
                className={`group flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs transition-all ${
                  selected
                    ? 'border-red-500 bg-red-500/15 text-white ring-2 ring-red-500/25'
                    : 'border-white/10 bg-zinc-900/70 text-zinc-300 hover:border-white/25 hover:text-white'
                }`}
              >
                <span className="relative flex h-4 w-4 overflow-hidden rounded-full border border-white/25">
                  <span className="h-full w-1/2" style={{ backgroundColor: livery.primary }} />
                  <span className="h-full w-1/2" style={{ backgroundColor: livery.accent }} />
                </span>
                <span className="max-w-[125px] truncate text-[11px] font-medium">{livery.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Telemetry & Performance Specs */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-xl border border-white/10 bg-zinc-900/60 p-3">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-zinc-400">
            <Zap className="h-3 w-3 text-amber-400" />
            <span>Output</span>
          </div>
          <div className="mt-1 font-mono text-sm font-semibold text-white">{car.horsepower}</div>
        </div>

        <div className="rounded-xl border border-white/10 bg-zinc-900/60 p-3">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-zinc-400">
            <Gauge className="h-3 w-3 text-red-400" />
            <span>0–60 mph</span>
          </div>
          <div className="mt-1 font-mono text-sm font-semibold text-white">{car.zeroToSixty}</div>
        </div>

        <div className="rounded-xl border border-white/10 bg-zinc-900/60 p-3">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-zinc-400">
            <Gauge className="h-3 w-3 text-cyan-400" />
            <span>Top Speed</span>
          </div>
          <div className="mt-1 font-mono text-sm font-semibold text-white">{car.topSpeed}</div>
        </div>

        <div className="rounded-xl border border-white/10 bg-zinc-900/60 p-3">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-zinc-400">
            <ShieldCheck className="h-3 w-3 text-emerald-400" />
            <span>Weight</span>
          </div>
          <div className="mt-1 font-mono text-sm font-semibold text-white">{car.weight ?? 'N/A'}</div>
        </div>

        <div className="col-span-2 rounded-xl border border-white/10 bg-zinc-900/60 p-3">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-zinc-400">
            <Cpu className="h-3 w-3 text-zinc-300" />
            <span>Powertrain &amp; Architecture</span>
          </div>
          <div className="mt-1 text-xs font-medium text-zinc-100">{car.drivetrainOrEngine}</div>
        </div>
      </div>

      {/* Interior Hotspots Explorer */}
      <div className="border-t border-white/10 pt-3">
        <div className="mb-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-300">
            <Info className="h-3.5 w-3.5 text-cyan-400" />
            <span>Cockpit Hotspots ({car.interiorHotspots.length})</span>
          </div>
          {viewMode === 'exterior' && (
            <span className="text-[10px] text-zinc-500">Switch to Cockpit View to inspect in 360°</span>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          {car.interiorHotspots.map((hotspot, idx) => {
            const isActive = activeHotspot?.id === hotspot.id;
            return (
              <button
                key={hotspot.id}
                type="button"
                onClick={() => onSelectHotspot(hotspot)}
                className={`rounded-xl border px-3 py-2 text-left transition-all ${
                  isActive
                    ? 'border-red-500/60 bg-red-500/10 text-white'
                    : 'border-white/5 bg-zinc-900/45 text-zinc-300 hover:border-white/20 hover:bg-zinc-900/80'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                        isActive ? 'bg-red-500 text-white' : 'bg-white/10 text-zinc-300'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="text-xs font-semibold">{hotspot.label}</span>
                  </div>
                  <span className="shrink-0 rounded bg-white/5 px-1.5 py-0.5 font-mono text-[9px] uppercase text-zinc-400">
                    {hotspot.category}
                  </span>
                </div>
                {isActive && (
                  <p className="mt-1.5 pl-6 text-xs leading-relaxed text-zinc-300">
                    {hotspot.description}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
};
