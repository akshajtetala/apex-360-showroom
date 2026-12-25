export type VehicleCategory =
  | 'Formula 1'
  | 'NASCAR'
  | 'Endurance & Hypercar'
  | 'GT3 & Track';

export type FilterCategory = 'All' | VehicleCategory;

export type SpeedUnit = 'MPH' | 'KM/H';

export type CategoryBadge = 'F1' | 'NASCAR' | 'HYPERCAR' | 'GT3';

export interface PaintLivery {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  wheelColor?: string;
  finish?: 'gloss' | 'matte' | 'metallic' | 'carbon';
}

export interface InteriorHotspot {
  id: string;
  label: string;
  description: string;
  position: [number, number, number];
  category: 'Controls' | 'Telemetry' | 'Safety' | 'Aero & Drive';
}

export interface VehicleSpec {
  id: string;
  year: number;
  make: string;
  model: string;
  category: VehicleCategory;
  badge: CategoryBadge;
  bodyStyle: string;
  series: string;
  carNumber: string;
  team: string;
  horsepower: string;
  zeroToSixtySec: number;
  topSpeedMph: number;
  drivetrainOrEngine: string;
  weight: string;
  paintLiveries: PaintLivery[];
  interiorHotspots: InteriorHotspot[];
}
