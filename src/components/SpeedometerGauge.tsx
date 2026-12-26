import React from 'react';
import { SpeedUnit, StudioTheme } from '../types/car';

interface SpeedometerGaugeProps {
  /** Normalized progress from 0 to 1 */
  progress: number;
  unit: SpeedUnit;
  theme: StudioTheme;
  accentColor: string;
}

export const SpeedometerGauge: React.FC<SpeedometerGaugeProps> = ({
  progress,
  unit,
  theme,
  accentColor,
}) => {
  const p = Math.max(0, Math.min(1, progress));
  const needleDeg = -120 + p * 240;
  const kmh = Math.round(p * 420);
  const displayValue = unit === 'KM/H' ? kmh : Math.round(kmh * 0.621371);
  const isLight = theme === 'light';

  const ticks = Array.from({ length: 13 }, (_, i) => -120 + i * 20);

  return (
    <div
      className={`flex flex-col items-center rounded-xl border px-3 py-2 backdrop-blur-xl transition-colors duration-300 ${
        isLight
          ? 'border-zinc-900/10 bg-white/75 text-zinc-900'
          : 'border-white/10 bg-zinc-950/75 text-zinc-100'
      }`}
    >
      <div className="relative h-[68px] w-[108px]">
        <svg viewBox="0 0 120 80" className="h-full w-full overflow-visible">
          {/* Dial arc */}
          <path
            d="M 16 64 A 46 46 0 1 1 104 64"
            fill="none"
            stroke={isLight ? 'rgba(24,24,27,0.14)' : 'rgba(255,255,255,0.14)'}
            strokeWidth="5"
            strokeLinecap="round"
          />
          {/* Tick marks */}
          {ticks.map((deg, idx) => (
            <line
              key={idx}
              x1="60"
              y1="14"
              x2="60"
              y2={idx % 3 === 0 ? '21' : '18'}
              stroke={
                idx >= 10
                  ? '#ef4444'
                  : isLight
                  ? 'rgba(24,24,27,0.45)'
                  : 'rgba(255,255,255,0.45)'
              }
              strokeWidth={idx % 3 === 0 ? '2' : '1'}
              transform={`rotate(${deg} 60 60)`}
            />
          ))}
          {/* Needle rotated from -120deg to +120deg */}
          <g
            style={{
              transform: `rotate(${needleDeg}deg)`,
              transformOrigin: '60px 60px',
              transition: 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <line
              x1="60"
              y1="60"
              x2="60"
              y2="20"
              stroke={accentColor}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <circle cx="60" cy="60" r="4" fill={isLight ? '#18181b' : '#ffffff'} />
          </g>
        </svg>
      </div>
      <div className="-mt-1 flex items-baseline gap-1 font-mono tabular-nums">
        <span className="text-base font-bold leading-none">{displayValue}</span>
        <span className="text-[9px] font-semibold uppercase tracking-wider opacity-60">
          {unit === 'KM/H' ? 'km/h' : 'mph'}
        </span>
      </div>
    </div>
  );
};
