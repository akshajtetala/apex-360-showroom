import React from 'react';
import { Flag, Search, X } from 'lucide-react';
import { FilterCategory } from '../types/car';

export const CATEGORY_PILLS: FilterCategory[] = [
  'All',
  'Formula 1',
  'NASCAR',
  'Race & GT Cars',
  'Supercars',
  'Sports Cars',
  'Electric',
  'SUVs & Off-Road',
];

interface ShowroomHeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: FilterCategory;
  onSelectCategory: (category: FilterCategory) => void;
  categoryCounts: Record<FilterCategory, number>;
  filteredCount: number;
  totalCount: number;
}

export const ShowroomHeader: React.FC<ShowroomHeaderProps> = ({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  categoryCounts,
  filteredCount,
  totalCount,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#07090d]/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-3 px-4 py-3 sm:px-6">
        {/* Top Row: Brand + Real-Time Search + Live Telemetry Counter */}
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-orange-500 shadow-lg shadow-red-600/25">
              <Flag className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-lg font-bold tracking-tight text-white sm:text-xl">
                  APEX <span className="text-red-500">360</span> SHOWROOM
                </h1>
                <span className="hidden rounded-full border border-red-500/30 bg-red-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-red-400 sm:inline-block">
                  Paddock Stage
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                Interactive 3D Automotive &amp; Motorsport Showcase
              </p>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative flex-1 md:max-w-xl">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search make, model, year, racing series, or body style (e.g. RB20, NASCAR, V12, EV)..."
              aria-label="Search vehicles"
              className="w-full rounded-xl border border-white/10 bg-zinc-900/80 py-2.5 pl-10 pr-24 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-red-500/60 focus:bg-zinc-900 focus:ring-2 focus:ring-red-500/20"
            />
            <div className="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="rounded-lg p-1 text-zinc-400 transition hover:bg-white/10 hover:text-white"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[11px] text-zinc-300">
                {filteredCount}/{totalCount}
              </span>
            </div>
          </div>
        </div>

        {/* Category Filter Pills */}
        <nav
          aria-label="Vehicle categories"
          className="paddock-scroll flex items-center gap-2 overflow-x-auto pb-1"
        >
          {CATEGORY_PILLS.map((category) => {
            const active = selectedCategory === category;
            const count = categoryCounts[category] ?? 0;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onSelectCategory(category)}
                className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? 'border-red-500 bg-red-600 text-white shadow-md shadow-red-600/25'
                    : 'border-white/10 bg-zinc-900/70 text-zinc-300 hover:border-white/25 hover:bg-zinc-800 hover:text-white'
                }`}
              >
                <span>{category}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] ${
                    active ? 'bg-black/25 text-white' : 'bg-white/5 text-zinc-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
