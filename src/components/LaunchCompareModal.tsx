import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, RotateCcw, X } from 'lucide-react';
import { SpeedUnit, StudioTheme, VehicleSpec } from '../types/car';
import {
  formatPowerToWeight,
  formatTopSpeed,
  formatZeroToSixty,
} from '../data/cars';

interface LaunchCompareModalProps {
  cars: VehicleSpec[];
  initialCarAId: string;
  unit: SpeedUnit;
  theme: StudioTheme;
  onClose: () => void;
}

export const LaunchCompareModal: React.FC<LaunchCompareModalProps> = ({
  cars,
  initialCarAId,
  unit,
  theme,
  onClose,
}) => {
  const [carAId, setCarAId] = useState(initialCarAId);
  const [carBId, setCarBId] = useState(
    cars.find((c) => c.id !== initialCarAId)?.id ?? cars[0].id
  );
  const [runId, setRunId] = useState(0);
  const [running, setRunning] = useState(false);

  const carA = cars.find((c) => c.id === carAId) ?? cars[0];
  const carB = cars.find((c) => c.id === carBId) ?? cars[0];

  const isLight = theme === 'light';
  const maxSpeed = Math.max(carA.topSpeedMph, carB.topSpeedMph, 1);
  const accelA = formatZeroToSixty(carA.zeroToSixtySec, unit);
  const accelB = formatZeroToSixty(carB.zeroToSixtySec, unit);

  const triggerLaunch = () => {
    setRunning(false);
    requestAnimationFrame(() => {
      setRunId((n) => n + 1);
      setRunning(true);
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, opacity: 0, y: 12 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 8 }}
        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-2xl rounded-2xl border p-5 shadow-2xl sm:p-6 ${
          isLight
            ? 'border-zinc-900/10 bg-white text-zinc-900'
            : 'border-white/10 bg-zinc-950 text-zinc-100'
        }`}
      >
        <div className="mb-4 flex items-center justify-between border-b border-current/10 pb-3">
          <div>
            <h3 className="font-display text-lg font-semibold">
              {accelA.label} Launch Preview
            </h3>
            <p className="text-xs opacity-60">
              Compare acceleration, top speed, and power-to-weight across any two cars
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 opacity-60 transition hover:bg-current/10 hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Selectors */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {[
            { label: 'Lane A', value: carAId, onChange: setCarAId, accent: carA.accentColor },
            { label: 'Lane B', value: carBId, onChange: setCarBId, accent: carB.accentColor },
          ].map((lane) => (
            <label key={lane.label} className="block">
              <span className="mb-1 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider opacity-60">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: lane.accent }} />
                {lane.label}
              </span>
              <select
                value={lane.value}
                onChange={(e) => {
                  lane.onChange(e.target.value);
                  setRunning(false);
                }}
                className={`w-full rounded-lg border px-3 py-2 text-xs font-medium outline-none ${
                  isLight
                    ? 'border-zinc-900/15 bg-zinc-50 text-zinc-900'
                    : 'border-white/15 bg-zinc-900 text-zinc-100'
                }`}
              >
                {cars.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.year} {c.make} {c.model} ({c.category})
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>

        {/* Drag-Strip Launch Visualization */}
        <div
          className={`mt-5 space-y-3 rounded-xl border p-4 ${
            isLight ? 'border-zinc-900/10 bg-zinc-100/70' : 'border-white/10 bg-zinc-900/60'
          }`}
        >
          {[
            { car: carA, accel: accelA, label: 'A' },
            { car: carB, accel: accelB, label: 'B' },
          ].map((lane) => (
            <div key={lane.label}>
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-medium">
                  {lane.car.make} {lane.car.model}
                </span>
                <span className="font-mono font-semibold tabular-nums">{lane.accel.value}</span>
              </div>
              <div
                className={`relative h-6 w-full overflow-hidden rounded-md ${
                  isLight ? 'bg-zinc-200' : 'bg-black/50'
                }`}
              >
                <motion.div
                  key={`${lane.label}-${runId}-${lane.car.id}`}
                  initial={{ width: '0%' }}
                  animate={{ width: running ? '100%' : '6%' }}
                  transition={{
                    duration: running ? lane.car.zeroToSixtySec * 0.85 : 0.25,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="flex h-full items-center justify-end pr-2 text-[10px] font-bold text-white"
                  style={{ backgroundColor: lane.car.accentColor }}
                >
                  {running ? lane.label : ''}
                </motion.div>
              </div>
            </div>
          ))}

          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={triggerLaunch}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                isLight
                  ? 'bg-zinc-900 text-white hover:bg-zinc-800'
                  : 'bg-zinc-100 text-zinc-950 hover:bg-white'
              }`}
            >
              <Play className="h-3.5 w-3.5" />
              <span>Run Launch</span>
            </button>
            <button
              type="button"
              onClick={() => setRunning(false)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                isLight
                  ? 'border-zinc-900/15 hover:bg-zinc-200'
                  : 'border-white/15 hover:bg-white/10'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>

        {/* Head-to-Head Metrics */}
        <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
          <div className="font-mono font-semibold tabular-nums">
            {formatTopSpeed(carA.topSpeedMph, unit)}
          </div>
          <div className="font-mono text-[10px] uppercase tracking-wider opacity-55">
            Top Speed
          </div>
          <div className="font-mono font-semibold tabular-nums">
            {formatTopSpeed(carB.topSpeedMph, unit)}
          </div>

          <div className="h-1.5 overflow-hidden rounded-full bg-current/10">
            <div
              className="ml-auto h-full rounded-full"
              style={{
                width: `${(carA.topSpeedMph / maxSpeed) * 100}%`,
                backgroundColor: carA.accentColor,
              }}
            />
          </div>
          <div />
          <div className="h-1.5 overflow-hidden rounded-full bg-current/10">
            <div
              className="h-full rounded-full"
              style={{
                width: `${(carB.topSpeedMph / maxSpeed) * 100}%`,
                backgroundColor: carB.accentColor,
              }}
            />
          </div>

          <div className="font-mono tabular-nums">{carA.horsepower} hp</div>
          <div className="font-mono text-[10px] uppercase tracking-wider opacity-55">Power</div>
          <div className="font-mono tabular-nums">{carB.horsepower} hp</div>

          <div className="font-mono tabular-nums">
            {formatPowerToWeight(carA.horsepower, carA.weightKg)}
          </div>
          <div className="font-mono text-[10px] uppercase tracking-wider opacity-55">
            Power / Wt
          </div>
          <div className="font-mono tabular-nums">
            {formatPowerToWeight(carB.horsepower, carB.weightKg)}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
