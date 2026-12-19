export type VehicleCategory =
  | 'Formula 1'
  | 'NASCAR'
  | 'Race & GT Cars'
  | 'Supercars'
  | 'Sports Cars'
  | 'Electric'
  | 'SUVs & Off-Road';

export type FilterCategory = 'All' | VehicleCategory;

export type ChassisArchetype =
  | 'formula1'
  | 'nascar'
  | 'prototype'
  | 'gt_race'
  | 'supercar'
  | 'sports_car'
  | 'electric'
  | 'suv';

export type InteriorArchetype =
  | 'f1_cockpit'
  | 'nascar_cockpit'
  | 'gt_cockpit'
  | 'street_luxury'
  | 'street_ev'
  | 'street_suv';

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
  category: 'Controls' | 'Telemetry' | 'Safety' | 'Comfort' | 'Aero & Drive';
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
  priceOrTeam: string;
  horsepower: string;
  zeroToSixty: string;
  topSpeed: string;
  drivetrainOrEngine: string;
  weight?: string;
  archetype: ChassisArchetype;
  interiorType: InteriorArchetype;
  hasSunroof?: boolean;
  hasRearWing?: boolean;
  paintLiveries: PaintLivery[];
  interiorHotspots: InteriorHotspot[];
}
