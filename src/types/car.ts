export type VehicleCategory =
  | 'F1'
  | 'WEC / LMH'
  | 'GT3 & DTM'
  | 'WRC / RALLY'
  | 'HYPERCAR'
  | 'TRACK HOMOLOGATED';

export type FilterCategory = 'All' | VehicleCategory;

export type SpeedUnit = 'MPH' | 'KM/H';
export type StudioTheme = 'dark' | 'light';

export type CameraChapter =
  | 'showroom'
  | 'headlights'
  | 'engine'
  | 'diffuser'
  | 'wheel'
  | 'cockpit';

export interface PaintSwatch {
  id: string;
  name: string;
  color: string;
  finish: 'gloss' | 'metallic' | 'matte' | 'carbon';
}

export interface ChapterNote {
  chapter: CameraChapter;
  title: string;
  note: string;
}

export interface VehicleSpec {
  id: string;
  year: number;
  make: string;
  model: string;
  category: VehicleCategory;
  series: string;
  teamOrOrigin: string;
  carNumber?: string;
  accentColor: string;
  horsepower: number;
  zeroToSixtySec: number;
  topSpeedMph: number;
  weightKg: number;
  engine: string;
  modelFile: string;
  attribution: string;
  license: string;
  /** Exact material names to override ONLY when the user picks a custom paint color */
  paintMaterials: string[];
  hasOpenCockpit?: boolean;
  /** Optional custom blob URL when added via Upload .GLB */
  customUrl?: string;
  /** Relative rotation offset (radians) if a model needs explicit facing correction */
  rotationOffset?: number;
  /** True when car is a closed/baked mesh whose cockpit camera should sit slightly higher */
  isBakedShell?: boolean;
  chapterNotes: Partial<Record<CameraChapter, { title: string; note: string }>>;
}
