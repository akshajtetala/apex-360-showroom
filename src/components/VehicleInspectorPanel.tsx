import React, { useState } from 'react';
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

type InspectorTab = 'specs' | 'paint' | 'cockpit';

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
  const [tab, setTab] = useState<InspectorTab>('specs');
  const isMotorsport = Boolean(car.series);

  return (
    <aside className="flex h-full flex-col gap-4 rounded-2xl border border-white/10 bg-[#0a0d13]/95 p-5 shadow-2xl backdrop-blur-xl">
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

        <h2 className="font-display text-2xl font-bold leading-tight tracking-tight text-white">
          {car.make} <span className="text-zinc-200">{car.model}</span>
        </h2>
        <p className="mt-1 text-xs text-zinc-400">
          {car.series ? `${car.series} • ${car.bodyStyle}` : car.bodyStyle}
        </p>

        <div className="mt-3 flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
          {isMotorsport ? (
            <Trophy className="h-4 w-4 shrink-0 text-amber-400" />
          ) : (
            <Sparkles className="h-4 w-4 shrink-0 text-cyan-400" />
          )}
          <div className="min-w-0">
            <div className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
              {isMotorsport ? 'Racing Team / Entry' : 'Starting MSRP'}
            </div>
            <div className="truncate text-sm font-semibold text-white">{car.priceOrTeam}</div>
          </div>
        </div>
      </div>

      {/* Configurator Tabs */}
      <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/10 bg-zinc-950/70 p-1">
        <button
          type="button"
          onClick={() => setTab('specs')}
          className={`rounded-lg py-1.5 text-xs font-semibold transition ${
            tab === 'specs'
              ? 'bg-zinc-800 text-white shadow'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Specs
        </button>
        <button
          type="button"
          onClick={() => setTab('paint')}
          className={`rounded-lg py-1.5 text-xs font-semibold transition ${
            tab === 'paint'
              ? 'bg-zinc-800 text-white shadow'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Paint ({car.paintLiveries.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('cockpit')}
          className={`rounded-lg py-1.5 text-xs font-semibold transition ${
            tab === 'cockpit'
              ? 'bg-zinc-800 text-white shadow'
              : 'text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Cockpit ({car.interiorHotspots.length})
        </button>
      </div>

      {/* Tab 1: Performance & Architecture */}
      {tab === 'specs' && (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-white/10 bg-zinc-900/60 p-3">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-zinc-400">
                <Zap className="h-3 w-3 text-amber-400" />
                <span>Output</span>
              </div>
              <div className="mt-1 font-mono text-sm font-semibold text-white">
                {car.horsepower}
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-zinc-900/60 p-3">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-zinc-400">
                <Gauge className="h-3 w-3 text-red-400" />
                <span>0–60 mph</span>
              </div>
              <div className="mt-1 font-mono text-sm font-semibold text-white">
                {car.zeroToSixty}
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-zinc-900/60 p-3">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-zinc-400">
                <Gauge className="h-3 w-3 text-cyan-400" />
                <span>Top Speed</span>
              </div>
              <div className="mt-1 font-mono text-sm font-semibold text-white">
                {car.topSpeed}
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-zinc-900/60 p-3">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-zinc-400">
                <ShieldCheck className="h-3 w-3 text-emerald-400" />
                <span>Weight</span>
              </div>
              <div className="mt-1 font-mono text-sm font-semibold text-white">
                {car.weight ?? 'N/A'}
              </div>
            </div>

            <div className="col-span-2 rounded-xl border border-white/10 bg-zinc-900/60 p-3">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-zinc-400">
                <Cpu className="h-3 w-3 text-zinc-300" />
                <span>Powertrain &amp; Architecture</span>
              </div>
              <div className="mt-1 text-xs font-medium text-zinc-100">
                {car.drivetrainOrEngine}
              </div>
            </div>
          </div>

          {/* Quick Paint Swatch Preview */}
          <div className="rounded-xl border border-white/10 bg-zinc-900/40 p-3">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-semibold text-zinc-300">Active Livery</span>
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
                    className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
                      selected
                        ? 'scale-110 border-red-500 ring-2 ring-red-500/30'
                        : 'border-white/20 hover:scale-105 hover:border-white/40'
                    }`}
                  >
                    <span className="flex h-6 w-6 overflow-hidden rounded-full">
                      <span className="h-full w-1/2" style={{ backgroundColor: livery.primary }} />
                      <span className="h-full w-1/2" style={{ backgroundColor: livery.accent }} />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Full Paint & Trim Configurator */}
      {tab === 'paint' && (
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span className="flex items-center gap-1.5 font-semibold uppercase tracking-wider text-zinc-300">
              <Palette className="h-3.5 w-3.5 text-red-400" />
              Atelier Liveries
            </span>
            <span className="rounded bg-white/5 px-2 py-0.5 font-mono text-[10px] uppercase text-zinc-300">
              {activeLivery.finish ?? 'gloss'}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {car.paintLiveries.map((livery) => {
              const selected = livery.id === activeLivery.id;
              return (
                <button
                  key={livery.id}
                  type="button"
                  onClick={() => onSelectLivery(livery)}
                  className={`flex items-center justify-between rounded-xl border p-3 text-left transition ${
                    selected
                      ? 'border-red-500 bg-red-500/10 text-white'
                      : 'border-white/10 bg-zinc-900/60 text-zinc-300 hover:border-white/25 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 overflow-hidden rounded-lg border border-white/25 shadow-inner">
                      <span className="h-full w-1/2" style={{ backgroundColor: livery.primary }} />
                      <span className="h-full w-1/2" style={{ backgroundColor: livery.accent }} />
                    </span>
                    <div>
                      <div className="text-xs font-semibold">{livery.name}</div>
                      <div className="font-mono text-[10px] uppercase text-zinc-400">
                        {livery.finish ?? 'gloss'} finish
                      </div>
                    </div>
                  </div>
                  {selected && (
                    <span className="rounded-full bg-red-500/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-red-300">
                      Active
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 3: Cockpit Hotspots */}
      {tab === 'cockpit' && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-300">
              <Info className="h-3.5 w-3.5 text-cyan-400" />
              <span>Interior Hotspots</span>
            </div>
            {viewMode === 'exterior' && (
              <span className="text-[10px] text-zinc-500">Click any item to enter 360° Cockpit</span>
            )}
          </div>

          <div className="flex flex-col gap-2">
            {car.interiorHotspots.map((hotspot, idx) => {
              const isActive = activeHotspot?.id === hotspot.id;
              return (
                <button
                  key={hotspot.id}
                  type="button"
                  onClick={() => onSelectHotspot(hotspot)}
                  className={`rounded-xl border px-3 py-2.5 text-left transition-all ${
                    isActive
                      ? 'border-red-500/60 bg-red-500/10 text-white'
                      : 'border-white/10 bg-zinc-900/50 text-zinc-300 hover:border-white/25 hover:bg-zinc-900'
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
                  <p className="mt-1.5 pl-6 text-xs leading-relaxed text-zinc-400">
                    {hotspot.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </aside>
  );
};
