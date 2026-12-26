import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, X } from 'lucide-react';
import { StudioTheme, VehicleCategory, VehicleSpec } from '../types/car';
import { MISSING_SERIES_CHECKLIST } from '../data/cars';

interface UploadGlbModalProps {
  theme: StudioTheme;
  onAddCustomCar: (car: VehicleSpec) => void;
  onClose: () => void;
}

export const UploadGlbModal: React.FC<UploadGlbModalProps> = ({
  theme,
  onAddCustomCar,
  onClose,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState('');
  const [series, setSeries] = useState<VehicleCategory>('GT3 & DTM');
  const [zeroToSixty, setZeroToSixty] = useState('2.8');
  const [topSpeed, setTopSpeed] = useState('198');
  const [horsepower, setHorsepower] = useState('620');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const isLight = theme === 'light';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    const url = URL.createObjectURL(file);
    const label = name.trim() || file.name.replace(/\.(glb|gltf)$/i, '');
    const customCar: VehicleSpec = {
      id: `custom-${Date.now()}`,
      year: new Date().getFullYear(),
      make: 'Custom',
      model: label,
      category: series,
      series: 'Custom Uploaded .GLB',
      teamOrOrigin: file.name,
      accentColor: '#dc2626',
      horsepower: Number(horsepower) || 600,
      zeroToSixtySec: Number(zeroToSixty) || 3.0,
      topSpeedMph: Number(topSpeed) || 200,
      weightKg: 1250,
      engine: 'Custom .glb specification',
      modelFile: file.name,
      customUrl: url,
      attribution: 'User upload (local session)',
      license: 'Local',
      paintMaterials: [],
      hasOpenCockpit: series === 'F1',
      chapterNotes: {
        cockpit: { title: 'Custom Cockpit View', note: 'Drag 360° inside the cabin or adjust FOV with scroll.' },
      },
    };
    onAddCustomCar(customCar);
    onClose();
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
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-lg rounded-2xl border p-5 shadow-2xl ${
          isLight
            ? 'border-zinc-900/10 bg-white text-zinc-900'
            : 'border-white/10 bg-zinc-950 text-zinc-100'
        }`}
      >
        <div className="mb-4 flex items-center justify-between border-b border-current/10 pb-3">
          <div>
            <h3 className="font-display text-lg font-semibold">Upload Custom .GLB</h3>
            <p className="text-xs opacity-60">
              Drop a local motorsport .glb / .gltf model with specs
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 opacity-60 hover:bg-current/10 hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className={`flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-6 text-center transition ${
              file
                ? 'border-emerald-500/60 bg-emerald-500/10'
                : isLight
                ? 'border-zinc-300 hover:border-zinc-500'
                : 'border-white/20 hover:border-white/40'
            }`}
          >
            <Upload className="mb-1.5 h-5 w-5 opacity-70" />
            <span className="text-xs font-medium">
              {file ? file.name : 'Click to select a .glb or .gltf file'}
            </span>
            <span className="mt-0.5 text-[11px] opacity-55">
              Draco &amp; Meshopt compressed models supported offline
            </span>
          </button>
          <input
            ref={inputRef}
            type="file"
            accept=".glb,.gltf"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) {
                setFile(f);
                if (!name) setName(f.name.replace(/\.(glb|gltf)$/i, ''));
              }
            }}
          />

          <div className="grid grid-cols-2 gap-2.5">
            <label className="col-span-2 block">
              <span className="mb-1 block font-mono text-[10px] uppercase opacity-60">Car Name</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Hendrick #24 Camaro ZL1"
                className={`w-full rounded-lg border px-3 py-2 text-xs outline-none ${
                  isLight
                    ? 'border-zinc-900/15 bg-zinc-50 text-zinc-900'
                    : 'border-white/15 bg-zinc-900 text-zinc-100'
                }`}
              />
            </label>

            <label className="block">
              <span className="mb-1 block font-mono text-[10px] uppercase opacity-60">Series</span>
              <select
                value={series}
                onChange={(e) => setSeries(e.target.value as VehicleCategory)}
                className={`w-full rounded-lg border px-3 py-2 text-xs outline-none ${
                  isLight
                    ? 'border-zinc-900/15 bg-zinc-50 text-zinc-900'
                    : 'border-white/15 bg-zinc-900 text-zinc-100'
                }`}
              >
                {(['F1', 'WEC / LMH', 'GT3 & DTM', 'WRC / RALLY', 'HYPERCAR', 'TRACK HOMOLOGATED'] as VehicleCategory[]).map(
                  (c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  )
                )}
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block font-mono text-[10px] uppercase opacity-60">
                Horsepower
              </span>
              <input
                type="number"
                value={horsepower}
                onChange={(e) => setHorsepower(e.target.value)}
                className={`w-full rounded-lg border px-3 py-2 font-mono text-xs outline-none ${
                  isLight
                    ? 'border-zinc-900/15 bg-zinc-50 text-zinc-900'
                    : 'border-white/15 bg-zinc-900 text-zinc-100'
                }`}
              />
            </label>

            <label className="block">
              <span className="mb-1 block font-mono text-[10px] uppercase opacity-60">
                0–60 mph (s)
              </span>
              <input
                type="number"
                step="0.05"
                value={zeroToSixty}
                onChange={(e) => setZeroToSixty(e.target.value)}
                className={`w-full rounded-lg border px-3 py-2 font-mono text-xs outline-none ${
                  isLight
                    ? 'border-zinc-900/15 bg-zinc-50 text-zinc-900'
                    : 'border-white/15 bg-zinc-900 text-zinc-100'
                }`}
              />
            </label>

            <label className="block">
              <span className="mb-1 block font-mono text-[10px] uppercase opacity-60">
                Top Speed (mph)
              </span>
              <input
                type="number"
                value={topSpeed}
                onChange={(e) => setTopSpeed(e.target.value)}
                className={`w-full rounded-lg border px-3 py-2 font-mono text-xs outline-none ${
                  isLight
                    ? 'border-zinc-900/15 bg-zinc-50 text-zinc-900'
                    : 'border-white/15 bg-zinc-900 text-zinc-100'
                }`}
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={!file}
            className={`w-full rounded-lg py-2.5 text-xs font-semibold transition disabled:opacity-40 ${
              isLight
                ? 'bg-zinc-900 text-white hover:bg-zinc-800'
                : 'bg-zinc-100 text-zinc-950 hover:bg-white'
            }`}
          >
            Load into Showroom
          </button>
        </form>

        {/* Honest Missing Series Drop-In Checklist */}
        <div className="mt-4 border-t border-current/10 pt-3">
          <div className="mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider opacity-55">
            Missing Series Checklist (Drop-In Ready)
          </div>
          <ul className="space-y-1 text-[11px] opacity-75">
            {MISSING_SERIES_CHECKLIST.map((item) => (
              <li key={item.series}>
                <strong className="font-semibold">{item.series}:</strong> {item.examples}
              </li>
            ))}
          </ul>
        </div>
      </motion.div>
    </motion.div>
  );
};
