import React, { useEffect, useMemo } from 'react';
import { Html, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { InteriorHotspot, PaintLivery, VehicleSpec } from '../../types/car';

const DRACO_PATH = `${import.meta.env.BASE_URL}draco/`;

export function getVehicleModelUrl(car: VehicleSpec, customGlbUrl: string | null): string {
  if (customGlbUrl) return customGlbUrl;
  return `${import.meta.env.BASE_URL}models/${car.modelFile}`;
}

function getFinishParams(finish: PaintLivery['finish']) {
  switch (finish) {
    case 'matte':
      return { metalness: 0.18, roughness: 0.62, clearcoat: 0.06, clearcoatRoughness: 0.7 };
    case 'carbon':
      return { metalness: 0.45, roughness: 0.28, clearcoat: 0.85, clearcoatRoughness: 0.14 };
    case 'metallic':
      return { metalness: 0.86, roughness: 0.18, clearcoat: 1.0, clearcoatRoughness: 0.05 };
    case 'gloss':
    default:
      return { metalness: 0.35, roughness: 0.12, clearcoat: 1.0, clearcoatRoughness: 0.04 };
  }
}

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
  'carpet',
  'brake',
  'chrome',
  'light',
  'led',
  'lamp',
  'projector',
  'plastic',
  'plas',
  'metal',
  'ferrari_yellow',
  'dodgerblue',
  'wheel',
  'suspension',
  'plate',
  'mirror',
  'miror',
  'alcnt',
  'belt',
];

function isGlassMaterial(name: string): boolean {
  const m = name.toLowerCase();
  return m.includes('glass') || m.includes('window');
}

function isPreservedMaterial(name: string): boolean {
  const m = name.toLowerCase();
  return PRESERVED_KEYWORDS.some((kw) => m.includes(kw));
}

interface GlbVehicleModelProps {
  car: VehicleSpec;
  livery: PaintLivery;
  modelUrl: string;
  isCustomModel: boolean;
  isInteriorView: boolean;
  activeHotspotId: string | null;
  onSelectHotspot: (hotspot: InteriorHotspot) => void;
  onModelMeta?: (info: { meshCount: number }) => void;
}

export const GlbVehicleModel: React.FC<GlbVehicleModelProps> = ({
  car,
  livery,
  modelUrl,
  isCustomModel,
  isInteriorView,
  activeHotspotId,
  onSelectHotspot,
  onModelMeta,
}) => {
  // Enable local Draco + built-in Meshopt decoders (needed for f1-2022.glb & f1-2026.glb)
  const { scene } = useGLTF(modelUrl, DRACO_PATH, true);

  const { normalizedScene, meshCount, boundsHeight } = useMemo(() => {
    const wrapper = new THREE.Group();
    const clone = scene.clone(true);
    let meshes = 0;

    clone.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      meshes++;
      const mesh = obj as THREE.Mesh;
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      if (Array.isArray(mesh.material)) {
        mesh.material = mesh.material.map((m) => m.clone());
      } else if (mesh.material) {
        mesh.material = mesh.material.clone();
      }
    });

    // Apply per-model orientation so all vehicles face -Z
    clone.rotation.y = isCustomModel ? 0 : car.rotationY;
    wrapper.add(clone);
    wrapper.updateMatrixWorld(true);

    // Measure oriented bounding box and normalize to targetLength, grounded at y=0
    const box = new THREE.Box3().setFromObject(wrapper);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxHoriz = Math.max(size.x, size.z, 0.001);
    const targetLen = isCustomModel ? 4.6 : car.targetLength;
    const scale = targetLen / maxHoriz;

    wrapper.scale.setScalar(scale);
    wrapper.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
    wrapper.updateMatrixWorld(true);

    const finalBox = new THREE.Box3().setFromObject(wrapper);
    const finalSize = new THREE.Vector3();
    finalBox.getSize(finalSize);

    return {
      normalizedScene: wrapper,
      meshCount: meshes,
      boundsHeight: finalSize.y,
    };
  }, [scene, car.rotationY, car.targetLength, isCustomModel]);

  // Apply dynamic bodywork paint & keep glass clear when inside the cockpit
  useEffect(() => {
    const finish = getFinishParams(livery.finish);
    const paintColor = new THREE.Color(livery.primary);
    const accentColor = new THREE.Color(livery.accent);
    const exactBodySet = new Set(car.bodyMaterials.map((n) => n.toLowerCase()));
    let painted = 0;

    const applyPaint = (mat: THREE.Material, color: THREE.Color) => {
      if ('color' in mat && mat.color instanceof THREE.Color) {
        mat.color.copy(color);
      }
      if (mat instanceof THREE.MeshPhysicalMaterial) {
        mat.metalness = finish.metalness;
        mat.roughness = finish.roughness;
        mat.clearcoat = finish.clearcoat;
        mat.clearcoatRoughness = finish.clearcoatRoughness;
      } else if (mat instanceof THREE.MeshStandardMaterial) {
        mat.metalness = finish.metalness;
        mat.roughness = finish.roughness;
      }
      mat.needsUpdate = true;
    };

    normalizedScene.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const mesh = obj as THREE.Mesh;
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];

      materials.forEach((mat) => {
        if (!mat) return;
        const name = (mat.name || '').toLowerCase();

        // Keep cockpit sightlines clear through glass windows when inside
        if (isGlassMaterial(name)) {
          if (mat instanceof THREE.MeshStandardMaterial || mat instanceof THREE.MeshPhysicalMaterial) {
            if (!mat.userData.origOpacity) {
              mat.userData.origOpacity = mat.opacity;
              mat.userData.origTransparent = mat.transparent;
            }
            if (isInteriorView) {
              mat.transparent = true;
              mat.opacity = Math.min(mat.userData.origOpacity, 0.18);
              mat.depthWrite = false;
            } else {
              mat.transparent = Boolean(mat.userData.origTransparent);
              mat.opacity = mat.userData.origOpacity;
              mat.depthWrite = true;
            }
            mat.needsUpdate = true;
          }
          return;
        }

        // Exact bodywork match for built-in verified models
        if (!isCustomModel && exactBodySet.has(name)) {
          applyPaint(mat, paintColor);
          painted++;
          return;
        }

        // Accent brake calipers on models that expose 'caliper-paint'
        if (name === 'caliper-paint') {
          if ('color' in mat && mat.color instanceof THREE.Color) {
            mat.color.copy(accentColor);
            mat.needsUpdate = true;
          }
        }
      });
    });

    // Safe fallback for custom uploaded .glb files with arbitrary material names
    if (painted === 0 && isCustomModel) {
      normalizedScene.traverse((obj) => {
        if (!(obj as THREE.Mesh).isMesh) return;
        const mesh = obj as THREE.Mesh;
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        materials.forEach((mat) => {
          if (!mat) return;
          if (!isPreservedMaterial(mat.name || '')) {
            applyPaint(mat, paintColor);
          }
        });
      });
    }

    onModelMeta?.({ meshCount });
  }, [normalizedScene, car.bodyMaterials, livery, isCustomModel, isInteriorView, meshCount, onModelMeta]);

  return (
    <group>
      <primitive object={normalizedScene} />

      {/* Interactive Cockpit Hotspots */}
      {isInteriorView &&
        car.interiorHotspots.map((hotspot, index) => {
          const isActive = activeHotspotId === hotspot.id;
          const pos: [number, number, number] = [
            hotspot.position[0],
            Math.min(hotspot.position[1], Math.max(boundsHeight * 0.9, 0.85)),
            hotspot.position[2],
          ];
          return (
            <Html key={hotspot.id} position={pos} center distanceFactor={2.1} zIndexRange={[20, 0]}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectHotspot(hotspot);
                }}
                className={`flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium shadow-lg backdrop-blur-md transition ${
                  isActive
                    ? 'scale-105 border-white bg-neutral-100 text-neutral-950'
                    : 'border-white/25 bg-neutral-950/85 text-neutral-100 hover:border-white/60'
                }`}
              >
                <span
                  className={`flex h-3.5 w-3.5 items-center justify-center rounded-full font-mono text-[9px] font-semibold ${
                    isActive ? 'bg-neutral-950 text-white' : 'bg-white/15 text-white'
                  }`}
                >
                  {index + 1}
                </span>
                <span className="max-w-[115px] truncate">{hotspot.label}</span>
              </button>
            </Html>
          );
        })}
    </group>
  );
};
