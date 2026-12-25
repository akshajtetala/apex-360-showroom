export type VehicleCategory =
  | 'Formula 1'
  | 'GT & Track'
  | 'Hypercars'
  | 'Street Icons';

export type FilterCategory = 'All' | VehicleCategory;

export type SpeedUnit = 'MPH' | 'KM/H';

export interface PaintLivery {
  id: string;
  name: string;
  primary: string;
  accent: string;
  finish: 'gloss' | 'metallic' | 'matte' | 'carbon';
}

export interface InteriorHotspot {
  id: string;
  label: string;
  description: string;
  position: [number, number, number];
}

export interface VehicleSpec {
  id: string;
  year: number;
  make: string;
  model: string;
  category: VehicleCategory;
  bodyStyle: string;
  series?: string;
  carNumber?: string;
  teamOrOrigin: string;
  horsepower: string;
  zeroToSixtySec: number;
  topSpeedMph: number;
  drivetrainOrEngine: string;
  weight: string;
  // Real per-car .glb asset configuration
  modelFile: string;
  modelAttribution: string;
  rotationY: number;
  targetLength: number;
  bodyMaterials: string[];
  hasOpenCockpit?: boolean;
  // Verified camera coordinates in normalized model space (centered X/Z, grounded y=0)
  cockpitLabel: string;
  cockpitEye: [number, number, number];
  cockpitTarget: [number, number, number];
  wheelFocus: [number, number, number];
  wheelCamera: [number, number, number];
  paintLiveries: PaintLivery[];
  interiorHotspots: InteriorHotspot[];
}
