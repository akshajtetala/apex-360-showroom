import React from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { StudioTheme, VehicleSpec } from '../types/car';

interface GearShifterProps {
  cars: VehicleSpec[];
  activeIndex: number;
  theme: StudioTheme;
  onSelectIndex: (index: number) => void;
}

// 6-speed H-pattern slot positions (percentage coords inside 120×74 gate)
const GATE_SLOTS = [
  { gear: 1, x: 20, y: 18 },
  { gear: 2, x: 20, y: 82 },
  { gear: 3, x: 50, y: 18 },
  { gear: 4, x: 50, y: 82 },
  { gear: 5, x: 80, y: 18 },
  { gear: 6, x: 80, y: 82 },
];

export const GearShifter: React.FC<GearShifterProps> = ({
  cars,
  activeIndex,
  theme,
  onSelectIndex,
}) => {
  const isLight = theme === 'light';
  const totalBanks = Math.max(1, Math.ceil(cars.length / 6));
  const currentBank = Math.floor(activeIndex / 6);
  const slotInBank = activeIndex % 6;
  const activeCar = cars[activeIndex];
  const bankStart = currentBank * 6;
  const bankCars = cars.slice(bankStart, bankStart + 6);
  const activeSlot = GATE_SLOTS[slotInBank] ?? GATE_SLOTS[0];

  const handleBankChange = (delta: number) => {
    const nextBank = (currentBank + delta + totalBanks) % totalBanks;
    onSelectIndex(Math.min(nextBank * 6, cars.length - 1));
  };

  return (
    <div
      className={`rounded-xl border p-2.5 backdrop-blur-xl transition-colors duration-300 ${
        isLight
          ? 'border-zinc-900/10 bg-white/75 text-zinc-900'
          : 'border-white/10 bg-zinc-950/75 text-zinc-100'
      }`}
    >
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] opacity-60">
          Gate {currentBank + 1}/{totalBanks}
        </span>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => handleBankChange(-1)}
            aria-label="Previous bank"
            className={`rounded p-0.5 transition ${
              isLight ? 'hover:bg-zinc-900/10' : 'hover:bg-white/10'
            }`}
          >
            <ChevronLeft className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => handleBankChange(1)}
            aria-label="Next bank"
            className={`rounded p-0.5 transition ${
              isLight ? 'hover:bg-zinc-900/10' : 'hover:bg-white/10'
            }`}
          >
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Interactive H-Pattern Gate */}
      <div className="relative h-[68px] w-[124px]">
        {/* Gate Tracks SVG */}
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <g
            stroke={isLight ? 'rgba(24,24,27,0.2)' : 'rgba(255,255,255,0.2)'}
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          >
            <line x1="20" y1="18" x2="20" y2="82" />
            <line x1="50" y1="18" x2="50" y2="82" />
            <line x1="80" y1="18" x2="80" y2="82" />
            <line x1="20" y1="50" x2="80" y2="50" />
          </g>
        </svg>

        {/* Smooth Spring-Driven Selector Knob */}
        <motion.div
          animate={{
            left: `${activeSlot.x}%`,
            top: `${activeSlot.y}%`,
          }}
          transition={{ type: 'spring', stiffness: 420, damping: 28 }}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
        >
          <div
            className="h-5 w-5 rounded-full border-2 border-white shadow-lg"
            style={{
              backgroundColor: activeCar?.accentColor ?? '#dc2626',
              boxShadow: `0 0 12px ${activeCar?.accentColor ?? '#dc2626'}80`,
            }}
          />
        </motion.div>

        {/* Clickable Gear Buttons */}
        {GATE_SLOTS.map((slot, idx) => {
          const targetCar = bankCars[idx];
          const isActive = idx === slotInBank;
          return (
            <button
              key={slot.gear}
              type="button"
              disabled={!targetCar}
              onClick={() => targetCar && onSelectIndex(bankStart + idx)}
              title={targetCar ? `${targetCar.make} ${targetCar.model}` : 'Empty gate'}
              style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
              className={`absolute flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full font-mono text-[9px] font-bold transition ${
                !targetCar
                  ? 'cursor-not-allowed opacity-20'
                  : isActive
                  ? 'text-white'
                  : isLight
                  ? 'text-zinc-600 hover:text-zinc-950'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              {slot.gear}
            </button>
          );
        })}
      </div>

      {activeCar && (
        <div className="mt-1 w-[124px] truncate text-center font-mono text-[9px] opacity-70">
          {activeCar.make.split(' ')[0]} {activeCar.model}
        </div>
      )}
    </div>
  );
};
