import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Lightformer,
  MeshReflectorMaterial,
  OrbitControls,
  useProgress,
} from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { InteriorHotspot, PaintLivery, VehicleSpec } from '../../types/car';
import { DEFAULT_GLB_URL, GlbVehicleModel } from './GlbVehicleModel';

export type ViewMode = 'exterior' | 'interior';
export type CameraPreset = 'exterior' | 'front' | 'rear' | 'wheel' | 'interior';
export type StudioTheme = 'dark' | 'studio';

interface VehicleStage3DProps {
  car: VehicleSpec;
  livery: PaintLivery;
  viewMode: ViewMode;
  autoRotate: boolean;
  resetNonce: number;
  cameraPreset: CameraPreset;
  studioTheme: StudioTheme;
  customGlbUrl: string | null;
  activeHotspotId: string | null;
  onSelectHotspot: (hotspot: InteriorHotspot) => void;
  onDropGlbFile: (file: File) => void;
  onModelMeta?: (info: { meshCount: number; paintedCount: number }) => void;
}

// Calibrated to ferrari.glb native orientation: Front is -Z, Rear is +Z, Driver is -X
const CAMERA_POSES: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number]; fov: number }
> = {
  exterior: { pos: [-3.95, 1.48, -4.35], target: [0, 0.45, 0.05], fov: 36 },
  front: { pos: [2.25, 0.98, -4.15], target: [0, 0.44, -0.25], fov: 35 },
  rear: { pos: [2.55, 1.18, 4.15], target: [0, 0.48, 0.2], fov: 35 },
  wheel: { pos: [-2.25, 0.56, -1.85], target: [-0.82, 0.36, -1.16], fov: 32 },
  interior: { pos: [-0.35, 0.91, 0.04], target: [-0.35, 0.81, -0.45], fov: 64 },
};

interface CameraRigProps {
  viewMode: ViewMode;
  autoRotate: boolean;
  resetNonce: number;
  cameraPreset: CameraPreset;
}

const CameraRig: React.FC<CameraRigProps> = ({
  viewMode,
  autoRotate,
  resetNonce,
  cameraPreset,
}) => {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();
  const isTransitioningRef = useRef(false);
  const desiredPosRef = useRef(new THREE.Vector3(...CAMERA_POSES.exterior.pos));
  const desiredTargetRef = useRef(new THREE.Vector3(...CAMERA_POSES.exterior.target));
  const desiredFovRef = useRef(CAMERA_POSES.exterior.fov);

  useEffect(() => {
    const activeKey: CameraPreset = viewMode === 'interior' ? 'interior' : cameraPreset;
    const pose = CAMERA_POSES[activeKey] ?? CAMERA_POSES.exterior;
    desiredPosRef.current.set(...pose.pos);
    desiredTargetRef.current.set(...pose.target);
    desiredFovRef.current = pose.fov;
    isTransitioningRef.current = true;
  }, [viewMode, cameraPreset, resetNonce]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls || !isTransitioningRef.current) return;

    const lambda = 6.2;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredPosRef.current.x, lambda, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredPosRef.current.y, lambda, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredPosRef.current.z, lambda, delta);

    controls.target.x = THREE.MathUtils.damp(controls.target.x, desiredTargetRef.current.x, lambda, delta);
    controls.target.y = THREE.MathUtils.damp(controls.target.y, desiredTargetRef.current.y, lambda, delta);
    controls.target.z = THREE.MathUtils.damp(controls.target.z, desiredTargetRef.current.z, lambda, delta);

    const persp = camera as THREE.PerspectiveCamera;
    if (Math.abs(persp.fov - desiredFovRef.current) > 0.05) {
      persp.fov = THREE.MathUtils.damp(persp.fov, desiredFovRef.current, lambda, delta);
      persp.updateProjectionMatrix();
    }

    controls.update();

    if (
      camera.position.distanceTo(desiredPosRef.current) < 0.015 &&
      controls.target.distanceTo(desiredTargetRef.current) < 0.015
    ) {
      isTransitioningRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.055}
      enablePan={false}
      onStart={() => {
        isTransitioningRef.current = false;
      }}
      autoRotate={viewMode === 'exterior' && autoRotate && !isTransitioningRef.current}
      autoRotateSpeed={0.8}
      rotateSpeed={viewMode === 'interior' ? -0.52 : 0.72}
      minDistance={viewMode === 'interior' ? 0.01 : 1.9}
      maxDistance={viewMode === 'interior' ? 0.14 : 10.5}
      minPolarAngle={viewMode === 'interior' ? 0.2 : 0.14}
      maxPolarAngle={viewMode === 'interior' ? Math.PI - 0.2 : Math.PI / 2 - 0.025}
    />
  );
};

const LoadingOverlay: React.FC = () => {
  const { active, progress } = useProgress();
  if (!active) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center bg-zinc-950/75 backdrop-blur-md">
      <div className="w-72 rounded-2xl border border-white/10 bg-zinc-900/90 p-5 text-center shadow-2xl">
        <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-400">
          Loading Studio .GLB Asset
        </div>
        <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-white">
          {Math.round(progress)}%
        </div>
        <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-red-500 via-orange-400 to-amber-300 transition-all duration-200"
            style={{ width: `${Math.max(6, Math.min(100, progress))}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export const VehicleStage3D: React.FC<VehicleStage3DProps> = ({
  car,
  livery,
  viewMode,
  autoRotate,
  resetNonce,
  cameraPreset,
  studioTheme,
  customGlbUrl,
  activeHotspotId,
  onSelectHotspot,
  onDropGlbFile,
  onModelMeta,
}) => {
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const modelUrl = customGlbUrl ?? DEFAULT_GLB_URL;

  const isBrightStudio = studioTheme === 'studio';
  const bgHex = isBrightStudio ? '#161b24' : '#050608';
  const floorHex = isBrightStudio ? '#1b212d' : '#080a0f';

  return (
    <div
      className="relative h-full w-full"
      onDragOver={(e) => {
        e.preventDefault();
        setIsDraggingFile(true);
      }}
      onDragLeave={() => setIsDraggingFile(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDraggingFile(false);
        const file = e.dataTransfer.files?.[0];
        if (
          file &&
          (file.name.toLowerCase().endsWith('.glb') || file.name.toLowerCase().endsWith('.gltf'))
        ) {
          onDropGlbFile(file);
        }
      }}
    >
      <LoadingOverlay />

      {isDraggingFile && (
        <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center border-2 border-dashed border-red-500 bg-red-950/40 backdrop-blur-sm">
          <div className="rounded-2xl border border-red-400/40 bg-zinc-950/90 px-8 py-5 text-center shadow-2xl">
            <div className="font-display text-xl font-bold text-white">Drop Custom .GLB Model</div>
            <div className="mt-1 text-xs text-zinc-300">
              Supports F1, NASCAR, GT3, or any Draco-compressed .glb / .gltf
            </div>
          </div>
        </div>
      )}

      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{
          position: CAMERA_POSES.exterior.pos,
          fov: CAMERA_POSES.exterior.fov,
          near: 0.02,
          far: 100,
        }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: isBrightStudio ? 1.38 : 1.18,
        }}
        className="h-full w-full"
      >
        <color attach="background" args={[bgHex]} />
        <fog attach="fog" args={[bgHex, 14, 34]} />

        {/* Overhead Automotive Softbox Rig */}
        <ambientLight intensity={isBrightStudio ? 0.72 : 0.42} />
        <spotLight
          position={[-5, 9, -6]}
          angle={0.44}
          penumbra={0.85}
          intensity={isBrightStudio ? 125 : 98}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <spotLight
          position={[6, 7, 5]}
          angle={0.5}
          penumbra={0.9}
          intensity={isBrightStudio ? 72 : 55}
          color="#bae6fd"
        />
        <pointLight
          position={[-0.3, 1.15, -0.25]}
          intensity={viewMode === 'interior' ? 2.4 : 0.15}
          color="#f8fafc"
        />

        {/* Procedural Studio Environment Softboxes (100% offline / zero CORS) */}
        <Environment resolution={256}>
          <group rotation={[-Math.PI / 3, 0, 0]}>
            <Lightformer form="rect" intensity={4.8} color="#ffffff" position={[0, 6, -1]} scale={[16, 3.6, 1]} />
            <Lightformer form="rect" intensity={2.8} color="#e0f2fe" position={[6, 2.5, 2]} scale={[7.5, 2.4, 1]} rotation={[0, Math.PI / 2, 0]} />
            <Lightformer form="rect" intensity={2.2} color="#fee2e2" position={[-6, 2.5, 2]} scale={[7.5, 2.4, 1]} rotation={[0, -Math.PI / 2, 0]} />
            <Lightformer form="ring" intensity={2.5} color={livery.accent} position={[0, 6.5, 0]} scale={5.5} />
          </group>
        </Environment>

        {/* Real .GLB Vehicle Model */}
        <Suspense fallback={null}>
          <GlbVehicleModel
            car={car}
            livery={livery}
            modelUrl={modelUrl}
            isCustomModel={Boolean(customGlbUrl)}
            showHotspots={viewMode === 'interior'}
            activeHotspotId={activeHotspotId}
            onSelectHotspot={onSelectHotspot}
            onModelMeta={onModelMeta}
          />
        </Suspense>

        {/* Turntable Accent Rings */}
        {viewMode === 'exterior' && (
          <group position={[0, 0.004, 0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[2.95, 2.985, 96]} />
              <meshBasicMaterial color={livery.accent} transparent opacity={0.48} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[3.5, 3.515, 96]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.14} />
            </mesh>
          </group>
        )}

        {/* Reflective Showroom Floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
          <planeGeometry args={[52, 52]} />
          <MeshReflectorMaterial
            blur={[320, 90]}
            resolution={512}
            mixBlur={0.95}
            mixStrength={32}
            roughness={isBrightStudio ? 0.5 : 0.6}
            depthScale={1.1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color={floorHex}
            metalness={0.68}
            mirror={0.38}
          />
        </mesh>

        <ContactShadows position={[0, 0.008, 0]} opacity={0.68} scale={10} blur={2.1} far={3} />

        <CameraRig
          viewMode={viewMode}
          autoRotate={autoRotate}
          resetNonce={resetNonce}
          cameraPreset={cameraPreset}
        />
      </Canvas>
    </div>
  );
};
