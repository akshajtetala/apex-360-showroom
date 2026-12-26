import React, { useEffect, useMemo } from 'react';
import { Html, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import {
  CameraChapter,
  PaintSwatch,
  SpeedUnit,
  StudioTheme,
  VehicleSpec,
} from '../../types/car';
import { formatTopSpeed, formatZeroToSixty } from '../../data/cars';

const DRACO_PATH = `${import.meta.env.BASE_URL}draco/`;

export interface ModelBounds {
  width: number;
  height: number;
  length: number;
  meshCount: number;
}

export function getModelUrl(car: VehicleSpec): string {
  if (car.customUrl) return car.customUrl;
  return `${import.meta.env.BASE_URL}models/${car.modelFile}`;
}

function getFinishParams(finish: PaintSwatch['finish']) {
  switch (finish) {
    case 'matte':
      return { metalness: 0.18, roughness: 0.62, clearcoat: 0.06, clearcoatRoughness: 0.72 };
    case 'carbon':
      return { metalness: 0.45, roughness: 0.28, clearcoat: 0.85, clearcoatRoughness: 0.14 };
    case 'metallic':
      return { metalness: 0.86, roughness: 0.18, clearcoat: 1.0, clearcoatRoughness: 0.05 };
    case 'gloss':
    default:
      return { metalness: 0.34, roughness: 0.12, clearcoat: 1.0, clearcoatRoughness: 0.04 };
  }
}

const INTERIOR_KEYWORDS = [
  'interior',
  'cockpit',
  'seat',
  'leather',
  'carpet',
  'dash',
  'cab',
  'alcnt',
  'fabric',
  'cloth',
  'trim',
  'mainint',
];

const PRESERVED_KEYWORDS = [
  'glass',
  'window',
  'tire',
  'tyre',
  'rubber',
  'pneu',
  'carbon',
  'carbone',
  'leather',
  'interior',
  'cockpit',
  'seat',
  'carpet',
  'dash',
  'brake',
  'chrome',
  'light',
  'led',
  'lamp',
  'projector',
  'plastic',
  'plas',
  'wheel',
  'rim',
  'suspension',
  'plate',
  'mirror',
  'miror',
  'alcnt',
  'belt',
  'caliper',
];

function isGlassMaterial(name: string): boolean {
  const m = name.toLowerCase();
  return m.includes('glass') || m.includes('window');
}

function isInteriorMaterial(name: string): boolean {
  const m = name.toLowerCase();
  return INTERIOR_KEYWORDS.some((kw) => m.includes(kw));
}

function isPreservedMaterial(name: string): boolean {
  const m = name.toLowerCase();
  return PRESERVED_KEYWORDS.some((kw) => m.includes(kw));
}

interface GlbVehicleModelProps {
  car: VehicleSpec;
  paintOverride: PaintSwatch | null;
  chapter: CameraChapter;
  theme: StudioTheme;
  unit: SpeedUnit;
  showFloatingLabel: boolean;
  onOpenSpecs: () => void;
  onSelectChapter: (chapter: CameraChapter) => void;
  onModelBounds: (bounds: ModelBounds) => void;
}

export const GlbVehicleModel: React.FC<GlbVehicleModelProps> = ({
  car,
  paintOverride,
  chapter,
  theme,
  unit,
  showFloatingLabel,
  onOpenSpecs,
  onSelectChapter,
  onModelBounds,
}) => {
  const url = getModelUrl(car);
  const { scene } = useGLTF(url, DRACO_PATH, true);

  // Clone scene + snapshot every original material color/map/finish once per model load
  const { wrapper, bounds } = useMemo(() => {
    const outer = new THREE.Group();
    const clone = scene.clone(true);
    let meshes = 0;

    clone.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      meshes++;
      const mesh = obj as THREE.Mesh;
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const clonedMats = mats.map((m) => {
        if (!m) return m;
        const c = m.clone();
        const name = (c.name || '').toLowerCase();

        // Snapshot original PBR state so "Original Livery" restores it verbatim
        if (c instanceof THREE.MeshStandardMaterial || c instanceof THREE.MeshPhysicalMaterial) {
          c.userData.origColor = c.color.clone();
          c.userData.origMetalness = c.metalness;
          c.userData.origRoughness = c.roughness;
          c.userData.origOpacity = c.opacity;
          c.userData.origTransparent = c.transparent;
          c.userData.origDepthWrite = c.depthWrite;
          c.userData.origSide = c.side;
          c.userData.origMap = c.map;
          if (c instanceof THREE.MeshPhysicalMaterial) {
            c.userData.origClearcoat = c.clearcoat;
            c.userData.origClearcoatRoughness = c.clearcoatRoughness;
          }
        }

        // Prevent invisible backfaces inside cockpit cabins
        if (isInteriorMaterial(name)) {
          c.side = THREE.DoubleSide;
        }
        return c;
      });

      mesh.material = Array.isArray(mesh.material) ? clonedMats : clonedMats[0];
    });

    outer.add(clone);
    outer.updateMatrixWorld(true);

    // Check raw oriented bounding box: auto-rotate if sideways (X longer than Z)
    let rawBox = new THREE.Box3().setFromObject(outer);
    const rawSize = new THREE.Vector3();
    rawBox.getSize(rawSize);

    if (rawSize.x > rawSize.z * 1.12) {
      clone.rotation.y = Math.PI / 2 + (car.rotationOffset ?? 0);
      outer.updateMatrixWorld(true);
      rawBox = new THREE.Box3().setFromObject(outer);
      rawBox.getSize(rawSize);
    } else if (car.rotationOffset) {
      clone.rotation.y = car.rotationOffset;
      outer.updateMatrixWorld(true);
      rawBox = new THREE.Box3().setFromObject(outer);
      rawBox.getSize(rawSize);
    }

    const center = new THREE.Vector3();
    rawBox.getCenter(center);

    const maxHoriz = Math.max(rawSize.x, rawSize.z, 0.001);
    const targetLen = car.category === 'F1' ? 5.2 : 4.65;
    const scale = targetLen / maxHoriz;

    outer.scale.setScalar(scale);
    outer.position.set(-center.x * scale, -rawBox.min.y * scale, -center.z * scale);
    outer.updateMatrixWorld(true);

    const finalBox = new THREE.Box3().setFromObject(outer);
    const finalSize = new THREE.Vector3();
    finalBox.getSize(finalSize);

    return {
      wrapper: outer,
      bounds: {
        width: finalSize.x,
        height: finalSize.y,
        length: finalSize.z,
        meshCount: meshes,
      },
    };
  }, [scene, car.category, car.rotationOffset]);

  useEffect(() => {
    onModelBounds(bounds);
  }, [bounds, onModelBounds]);

  // Apply (or restore!) authentic original livery vs user-chosen custom paint override
  // + keep window glass crystal clear when inside the cockpit
  useEffect(() => {
    const exactBodySet = new Set(car.paintMaterials.map((m) => m.toLowerCase()));
    const isCockpit = chapter === 'cockpit';
    const overrideColor = paintOverride ? new THREE.Color(paintOverride.color) : null;
    const finish = paintOverride ? getFinishParams(paintOverride.finish) : null;

    let appliedCount = 0;

    const applyToMat = (mat: THREE.Material) => {
      if (!(mat instanceof THREE.MeshStandardMaterial || mat instanceof THREE.MeshPhysicalMaterial)) {
        return;
      }
      const name = (mat.name || '').toLowerCase();

      // Soften window glass opacity inside the cabin for unobstructed sightlines
      if (isGlassMaterial(name)) {
        if (isCockpit) {
          mat.transparent = true;
          mat.opacity = Math.min(mat.userData.origOpacity ?? 0.5, 0.14);
          mat.depthWrite = false;
        } else {
          mat.transparent = Boolean(mat.userData.origTransparent);
          mat.opacity = mat.userData.origOpacity ?? 1;
          mat.depthWrite = Boolean(mat.userData.origDepthWrite);
        }
        mat.needsUpdate = true;
        return;
      }

      const isTargetBody = exactBodySet.has(name);

      if (paintOverride && overrideColor && finish && isTargetBody) {
        mat.color.copy(overrideColor);
        mat.metalness = finish.metalness;
        mat.roughness = finish.roughness;
        if (mat instanceof THREE.MeshPhysicalMaterial) {
          mat.clearcoat = finish.clearcoat;
          mat.clearcoatRoughness = finish.clearcoatRoughness;
        }
        mat.needsUpdate = true;
        appliedCount++;
      } else if (mat.userData.origColor) {
        // Restore authentic factory/team UV livery & original PBR material properties
        mat.color.copy(mat.userData.origColor);
        mat.metalness = mat.userData.origMetalness;
        mat.roughness = mat.userData.origRoughness;
        if (mat instanceof THREE.MeshPhysicalMaterial) {
          mat.clearcoat = mat.userData.origClearcoat ?? 0;
          mat.clearcoatRoughness = mat.userData.origClearcoatRoughness ?? 0.1;
        }
        mat.needsUpdate = true;
      }
    };

    wrapper.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const mesh = obj as THREE.Mesh;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => m && applyToMat(m));
    });

    // Safe fallback for custom uploaded .glb files with arbitrary material names
    if (paintOverride && overrideColor && finish && appliedCount === 0 && car.customUrl) {
      wrapper.traverse((obj) => {
        if (!(obj as THREE.Mesh).isMesh) return;
        const mesh = obj as THREE.Mesh;
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => {
          if (!m) return;
          if (!isPreservedMaterial(m.name || '')) {
            if (m instanceof THREE.MeshStandardMaterial || m instanceof THREE.MeshPhysicalMaterial) {
              m.color.copy(overrideColor);
              m.metalness = finish.metalness;
              m.roughness = finish.roughness;
              m.needsUpdate = true;
            }
          }
        });
      });
    }
  }, [wrapper, car.paintMaterials, car.customUrl, paintOverride, chapter]);

  const isLight = theme === 'light';
  const accel = formatZeroToSixty(car.zeroToSixtySec, unit);

  // Hotspot pin coordinates derived safely from decoded model bounding box
  const hotspotPins: Array<{ id: CameraChapter; label: string; pos: [number, number, number] }> = [
    { id: 'headlights', label: 'Front Aero / Lights', pos: [0, bounds.height * 0.36, -bounds.length * 0.44] },
    { id: 'wheel', label: 'Wheels & Brakes', pos: [-bounds.width * 0.46, 0.36, -bounds.length * 0.28] },
    { id: 'engine', label: 'Engine / Sidepods', pos: [bounds.width * 0.28, bounds.height * 0.65, bounds.length * 0.16] },
    { id: 'diffuser', label: 'Diffuser / Wing', pos: [0, bounds.height * 0.48, bounds.length * 0.46] },
    { id: 'cockpit', label: 'Cockpit', pos: [0, bounds.height * 0.85, -bounds.length * 0.04] },
  ];

  return (
    <group>
      <primitive object={wrapper} />

      {/* Subtle Floating Turntable Leader-Line Label in Showroom Mode */}
      {showFloatingLabel && chapter === 'showroom' && (
        <Html
          position={[bounds.width * 0.38, bounds.height + 0.42, -bounds.length * 0.12]}
          zIndexRange={[15, 0]}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenSpecs();
            }}
            className="group relative flex flex-col items-start text-left"
          >
            <div
              className={`rounded-md border px-3 py-2 shadow-lg backdrop-blur-md transition group-hover:scale-[1.02] ${
                isLight
                  ? 'border-zinc-900/15 bg-white/80 text-zinc-900'
                  : 'border-white/15 bg-zinc-950/75 text-zinc-100'
              }`}
            >
              <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.14em] opacity-65">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: car.accentColor }}
                />
                <span>{car.category}</span>
              </div>
              <div className="mt-0.5 whitespace-nowrap font-display text-xs font-semibold">
                {car.make} {car.model}
              </div>
              <div className="mt-1 flex items-center gap-2.5 font-mono text-[10px] tabular-nums opacity-80">
                <span>{accel.value}</span>
                <span className="opacity-40">|</span>
                <span>{formatTopSpeed(car.topSpeedMph, unit)}</span>
              </div>
            </div>
            {/* Thin vertical leader line down to the roof */}
            <div
              className={`ml-3 h-7 w-px ${isLight ? 'bg-zinc-900/35' : 'bg-white/35'}`}
            />
            <span
              className="ml-[9px] h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: car.accentColor }}
            />
          </button>
        </Html>
      )}

      {/* Subtle clickable aero & interior hotspot pins when exploring chapters */}
      {chapter !== 'showroom' &&
        chapter !== 'cockpit' &&
        hotspotPins.map((pin) => {
          const active = chapter === pin.id;
          return (
            <Html key={pin.id} position={pin.pos} center zIndexRange={[15, 0]}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectChapter(pin.id);
                }}
                className={`flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-medium backdrop-blur-md transition ${
                  active
                    ? isLight
                      ? 'border-zinc-900 bg-zinc-900 text-white'
                      : 'border-white bg-white text-zinc-950'
                    : isLight
                    ? 'border-zinc-900/20 bg-white/80 text-zinc-800 hover:border-zinc-900/50'
                    : 'border-white/25 bg-zinc-950/75 text-zinc-100 hover:border-white/60'
                }`}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: car.accentColor }}
                />
                <span>{pin.label}</span>
              </button>
            </Html>
          );
        })}
    </group>
  );
};
