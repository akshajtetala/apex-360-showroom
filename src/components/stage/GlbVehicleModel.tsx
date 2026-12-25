import React, { useEffect, useMemo } from 'react';
import { Html, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { InteriorHotspot, PaintLivery, VehicleSpec } from '../../types/car';

const DRACO_PATH = `${import.meta.env.BASE_URL}draco/`;
export const DEFAULT_GLB_URL = `${import.meta.env.BASE_URL}models/ferrari.glb`;

function getFinishParams(finish?: PaintLivery['finish']) {
  switch (finish) {
    case 'matte':
      return { metalness: 0.22, roughness: 0.58, clearcoat: 0.08, clearcoatRoughness: 0.68 };
    case 'carbon':
      return { metalness: 0.48, roughness: 0.26, clearcoat: 0.88, clearcoatRoughness: 0.14 };
    case 'metallic':
      return { metalness: 0.85, roughness: 0.17, clearcoat: 1.0, clearcoatRoughness: 0.05 };
    case 'gloss':
    default:
      return { metalness: 0.42, roughness: 0.11, clearcoat: 1.0, clearcoatRoughness: 0.04 };
  }
}

// Materials that must NEVER be overwritten by dynamic body paint
const PRESERVED_MATERIAL_KEYWORDS = [
  'glass',
  'tire',
  'tyre',
  'rubber',
  'carbon',
  'leather',
  'interior',
  'carpet',
  'brake',
  'caliper',
  'chrome',
  'light',
  'led',
  'taillight',
  'projector',
  'plastic',
  'metal_gray',
  'metal_chrome',
  'ferrari_yellow',
  'dodgerblue',
  'trim',
];

const BODY_MATERIAL_KEYWORDS = [
  'body_color',
  'car_paint',
  'carpaint',
  'paint',
  'bodywork',
  'body',
  'exterior',
  'shell',
  'livery',
];

function isPreservedMaterial(matName: string): boolean {
  const m = matName.toLowerCase();
  return PRESERVED_MATERIAL_KEYWORDS.some((kw) => m.includes(kw));
}

function isBodyworkMaterial(matName: string, meshName: string): boolean {
  if (isPreservedMaterial(matName)) return false;
  const matLower = matName.toLowerCase();
  const meshLower = meshName.toLowerCase();
  return BODY_MATERIAL_KEYWORDS.some((kw) => matLower.includes(kw) || meshLower === kw);
}

interface GlbVehicleModelProps {
  car: VehicleSpec;
  livery: PaintLivery;
  modelUrl: string;
  isCustomModel: boolean;
  showHotspots: boolean;
  activeHotspotId: string | null;
  onSelectHotspot: (hotspot: InteriorHotspot) => void;
  onModelMeta?: (info: { meshCount: number; paintedCount: number }) => void;
}

export const GlbVehicleModel: React.FC<GlbVehicleModelProps> = ({
  car,
  livery,
  modelUrl,
  isCustomModel,
  showHotspots,
  activeHotspotId,
  onSelectHotspot,
  onModelMeta,
}) => {
  const { scene } = useGLTF(modelUrl, DRACO_PATH);

  // Clone scene & materials once per loaded model so cached GLTF is untouched
  const { normalizedScene, meshCount, boundsHeight } = useMemo(() => {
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

    // Normalize scale & ground contact at y = 0, centered horizontally at (0, 0)
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxHoriz = Math.max(size.x, size.z, 0.001);
    const targetLength = 4.55;
    const scale = targetLength / maxHoriz;

    clone.scale.setScalar(scale);
    clone.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);

    const finalBox = new THREE.Box3().setFromObject(clone);
    const finalSize = new THREE.Vector3();
    finalBox.getSize(finalSize);

    return {
      normalizedScene: clone,
      meshCount: meshes,
      boundsHeight: finalSize.y,
    };
  }, [scene]);

  // Apply dynamic bodywork paint, metallic flake, and clearcoat gloss
  useEffect(() => {
    const finish = getFinishParams(livery.finish);
    const paintColor = new THREE.Color(livery.primary);
    let paintedCount = 0;

    const applyPaint = (mat: THREE.Material) => {
      if ('color' in mat && mat.color instanceof THREE.Color) {
        mat.color.copy(paintColor);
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
        if (isBodyworkMaterial(mat.name || '', mesh.name || '')) {
          applyPaint(mat);
          paintedCount++;
        }
      });
    });

    // Fallback for custom uploaded .glb files whose body material has a non-standard name
    if (paintedCount === 0 && isCustomModel) {
      normalizedScene.traverse((obj) => {
        if (!(obj as THREE.Mesh).isMesh) return;
        const mesh = obj as THREE.Mesh;
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        materials.forEach((mat) => {
          if (!mat) return;
          if (!isPreservedMaterial(mat.name || '')) {
            applyPaint(mat);
            paintedCount++;
          }
        });
      });
    }

    onModelMeta?.({ meshCount, paintedCount });
  }, [normalizedScene, livery, isCustomModel, meshCount, onModelMeta]);

  return (
    <group>
      <primitive object={normalizedScene} />

      {/* Interactive 3D Cockpit Hotspots */}
      {showHotspots &&
        car.interiorHotspots.map((hotspot, index) => {
          const isActive = activeHotspotId === hotspot.id;
          const pos: [number, number, number] = [
            hotspot.position[0],
            Math.min(hotspot.position[1], boundsHeight * 0.9),
            hotspot.position[2],
          ];
          return (
            <Html key={hotspot.id} position={pos} center distanceFactor={1.9} zIndexRange={[20, 0]}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectHotspot(hotspot);
                }}
                className={`group flex items-center gap-1.5 rounded-full border px-2 py-1 text-[10px] font-medium shadow-xl backdrop-blur-md transition-all ${
                  isActive
                    ? 'scale-110 border-red-400 bg-red-600/95 text-white ring-4 ring-red-500/30'
                    : 'border-white/25 bg-zinc-950/85 text-zinc-100 hover:border-red-400 hover:bg-zinc-900'
                }`}
              >
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold ${
                    isActive ? 'bg-white text-red-600' : 'bg-red-500 text-white'
                  }`}
                >
                  {index + 1}
                </span>
                <span className="max-w-[115px] truncate">{hotspot.label.split('&')[0].trim()}</span>
              </button>
            </Html>
          );
        })}
    </group>
  );
};

useGLTF.preload(DEFAULT_GLB_URL, DRACO_PATH);
