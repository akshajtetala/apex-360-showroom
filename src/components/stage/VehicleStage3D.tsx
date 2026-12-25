import React, { Component, ErrorInfo, ReactNode, Suspense, useEffect, useRef, useState } from 'react';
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
import { GlbVehicleModel, getVehicleModelUrl } from './GlbVehicleModel';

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
  onResetCustomGlb: () => void;
  onModelMeta?: (info: { meshCount: number }) => void;
}

/**
 * Error boundary so a malformed custom .glb file fails gracefully without crashing the app.
 */
class ModelErrorBoundary extends Component<
  { children: ReactNode; resetKey: string; onReset: () => void },
  { hasError: boolean; message: string }
> {
  state = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('3D model load error:', error, info);
  }

  componentDidUpdate(prevProps: { resetKey: string }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, message: '' });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#0c0c0d]/95 p-6 text-center">
          <div className="max-w-sm rounded-lg border border-white/10 bg-[#141416] p-6">
            <h3 className="font-display text-base font-semibold text-white">
              Could not load 3D model
            </h3>
            <p className="mt-2 text-xs text-neutral-400">
              {this.state.message || 'Check that the .glb file is valid and try again.'}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                this.props.onReset();
              }}
              className="mt-4 rounded-md bg-neutral-100 px-4 py-2 text-xs font-semibold text-neutral-950 transition hover:bg-white"
            >
              Return to default model
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/**
 * Dedicated first-person 360° look-around controller for Cockpit / Onboard view.
 * Avoids OrbitControls distance-clamping bugs and never clips through seats or roofs.
 */
const InteriorLookControls: React.FC<{
  eye: [number, number, number];
  target: [number, number, number];
  resetKey: string;
}> = ({ eye, target, resetKey }) => {
  const { camera, gl } = useThree();
  const yawRef = useRef(0);
  const pitchRef = useRef(0);
  const targetYawRef = useRef(0);
  const targetPitchRef = useRef(0);
  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const eulerRef = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));

  // Snap straight into driver's seat and aim at target on mount/switch
  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    persp.fov = 62;
    persp.updateProjectionMatrix();
    camera.position.set(eye[0], eye[1], eye[2]);

    const dx = target[0] - eye[0];
    const dy = target[1] - eye[1];
    const dz = target[2] - eye[2];
    const horizDist = Math.max(Math.hypot(dx, dz), 0.0001);

    // Three.js camera looks down local -Z:
    const initYaw = Math.atan2(-dx, -dz);
    const initPitch = Math.atan2(dy, horizDist);

    yawRef.current = initYaw;
    pitchRef.current = initPitch;
    targetYawRef.current = initYaw;
    targetPitchRef.current = initPitch;

    eulerRef.current.set(initPitch, initYaw, 0, 'YXZ');
    camera.quaternion.setFromEuler(eulerRef.current);
  }, [camera, eye, target, resetKey]);

  // Smooth drag-to-look + scroll FOV zoom
  useEffect(() => {
    const dom = gl.domElement;
    dom.style.cursor = 'grab';

    const onPointerDown = (e: PointerEvent) => {
      isDraggingRef.current = true;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      dom.style.cursor = 'grabbing';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };

      targetYawRef.current += dx * 0.0055;
      targetPitchRef.current = THREE.MathUtils.clamp(
        targetPitchRef.current + dy * 0.0045,
        -1.05,
        1.05
      );
    };

    const onPointerUp = () => {
      isDraggingRef.current = false;
      dom.style.cursor = 'grab';
    };

    const onWheel = (e: WheelEvent) => {
      const persp = camera as THREE.PerspectiveCamera;
      persp.fov = THREE.MathUtils.clamp(persp.fov + e.deltaY * 0.03, 36, 78);
      persp.updateProjectionMatrix();
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: true });

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      dom.style.cursor = 'auto';
    };
  }, [gl, camera]);

  useFrame((_, delta) => {
    yawRef.current = THREE.MathUtils.damp(yawRef.current, targetYawRef.current, 10, delta);
    pitchRef.current = THREE.MathUtils.damp(pitchRef.current, targetPitchRef.current, 10, delta);
    eulerRef.current.set(pitchRef.current, yawRef.current, 0, 'YXZ');
    camera.quaternion.setFromEuler(eulerRef.current);
  });

  return null;
};

/**
 * Smooth damped exterior turntable OrbitControls with one-click camera angle transitions.
 */
const ExteriorOrbitRig: React.FC<{
  car: VehicleSpec;
  cameraPreset: CameraPreset;
  autoRotate: boolean;
  resetNonce: number;
}> = ({ car, cameraPreset, autoRotate, resetNonce }) => {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();
  const transitioningRef = useRef(false);
  const desiredPosRef = useRef(new THREE.Vector3(-4.0, 1.48, -4.45));
  const desiredTargetRef = useRef(new THREE.Vector3(0, 0.45, 0));
  const desiredFovRef = useRef(36);

  useEffect(() => {
    if (cameraPreset === 'wheel') {
      desiredPosRef.current.set(...car.wheelCamera);
      desiredTargetRef.current.set(...car.wheelFocus);
      desiredFovRef.current = 32;
    } else if (cameraPreset === 'front') {
      desiredPosRef.current.set(2.3, 1.0, -4.25);
      desiredTargetRef.current.set(0, 0.46, -0.25);
      desiredFovRef.current = 35;
    } else if (cameraPreset === 'rear') {
      desiredPosRef.current.set(2.55, 1.18, 4.25);
      desiredTargetRef.current.set(0, 0.48, 0.25);
      desiredFovRef.current = 35;
    } else {
      const dist = car.targetLength > 5 ? 4.85 : 4.2;
      desiredPosRef.current.set(-dist * 0.92, 1.48, -dist);
      desiredTargetRef.current.set(0, 0.45, 0);
      desiredFovRef.current = 36;
    }
    transitioningRef.current = true;
  }, [car.id, car.targetLength, car.wheelCamera, car.wheelFocus, cameraPreset, resetNonce]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls || !transitioningRef.current) return;

    const lambda = 6.5;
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
      camera.position.distanceTo(desiredPosRef.current) < 0.02 &&
      controls.target.distanceTo(desiredTargetRef.current) < 0.02
    ) {
      transitioningRef.current = false;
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
        transitioningRef.current = false;
      }}
      autoRotate={autoRotate && !transitioningRef.current}
      autoRotateSpeed={0.75}
      minDistance={1.9}
      maxDistance={11.5}
      minPolarAngle={0.14}
      maxPolarAngle={Math.PI / 2 - 0.025}
    />
  );
};

const LoadingOverlay: React.FC = () => {
  const { active, progress } = useProgress();
  if (!active) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center bg-[#0c0c0d]/80 backdrop-blur-sm">
      <div className="w-64 rounded-lg border border-white/10 bg-[#141416] p-5 text-center">
        <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-neutral-400">
          Loading model
        </div>
        <div className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-white">
          {Math.round(progress)}%
        </div>
        <div className="mt-3 h-[2px] w-full overflow-hidden bg-white/10">
          <div
            className="h-full bg-neutral-100 transition-all duration-150"
            style={{ width: `${Math.max(5, Math.min(100, progress))}%` }}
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
  onResetCustomGlb,
  onModelMeta,
}) => {
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const modelUrl = getVehicleModelUrl(car, customGlbUrl);

  const isBrightStudio = studioTheme === 'studio';
  const bgHex = isBrightStudio ? '#1b1d22' : '#0b0b0d';
  const floorHex = isBrightStudio ? '#20232a' : '#101013';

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
        <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center border border-dashed border-white/40 bg-black/60 backdrop-blur-sm">
          <div className="rounded-lg border border-white/15 bg-[#141416] px-6 py-4 text-center">
            <div className="font-display text-sm font-semibold text-white">Drop .glb / .gltf file</div>
            <div className="mt-1 text-xs text-neutral-400">Load your own 3D model into the garage</div>
          </div>
        </div>
      )}

      <ModelErrorBoundary resetKey={modelUrl} onReset={onResetCustomGlb}>
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [-3.9, 1.48, -4.2], fov: 36, near: 0.03, far: 100 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: isBrightStudio ? 1.32 : 1.15,
          }}
          className="h-full w-full"
        >
          <color attach="background" args={[bgHex]} />
          <fog attach="fog" args={[bgHex, 15, 36]} />

          {/* Clean Overhead Studio Softbox Lighting */}
          <ambientLight intensity={isBrightStudio ? 0.72 : 0.45} />
          <spotLight
            position={[-5, 9, -6]}
            angle={0.44}
            penumbra={0.85}
            intensity={isBrightStudio ? 120 : 95}
            castShadow
            shadow-mapSize={[1024, 1024]}
          />
          <spotLight
            position={[6, 7, 5]}
            angle={0.5}
            penumbra={0.9}
            intensity={isBrightStudio ? 68 : 50}
            color="#e5e7eb"
          />

          {/* Driver-head cockpit fill light (only active inside Cockpit / Onboard mode) */}
          {viewMode === 'interior' && (
            <pointLight
              position={[car.cockpitEye[0], car.cockpitEye[1] + 0.12, car.cockpitEye[2]]}
              intensity={3.2}
              distance={3.5}
              color="#f8fafc"
            />
          )}

          {/* Offline Studio Softboxes */}
          <Environment resolution={256}>
            <group rotation={[-Math.PI / 3, 0, 0]}>
              <Lightformer form="rect" intensity={4.5} color="#ffffff" position={[0, 6, -1]} scale={[16, 3.8, 1]} />
              <Lightformer form="rect" intensity={2.4} color="#f1f5f9" position={[6, 2.5, 2]} scale={[7.5, 2.4, 1]} rotation={[0, Math.PI / 2, 0]} />
              <Lightformer form="rect" intensity={2.0} color="#e5e7eb" position={[-6, 2.5, 2]} scale={[7.5, 2.4, 1]} rotation={[0, -Math.PI / 2, 0]} />
            </group>
          </Environment>

          <Suspense fallback={null}>
            <GlbVehicleModel
              car={car}
              livery={livery}
              modelUrl={modelUrl}
              isCustomModel={Boolean(customGlbUrl)}
              isInteriorView={viewMode === 'interior'}
              activeHotspotId={activeHotspotId}
              onSelectHotspot={onSelectHotspot}
              onModelMeta={onModelMeta}
            />
          </Suspense>

          {/* Subtle Turntable Ring */}
          {viewMode === 'exterior' && (
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
              <ringGeometry args={[3.15, 3.17, 96]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.14} />
            </mesh>
          )}

          {/* Matte Reflective Studio Floor */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
            <planeGeometry args={[52, 52]} />
            <MeshReflectorMaterial
              blur={[300, 90]}
              resolution={512}
              mixBlur={0.95}
              mixStrength={26}
              roughness={isBrightStudio ? 0.54 : 0.66}
              depthScale={1.0}
              minDepthThreshold={0.4}
              maxDepthThreshold={1.4}
              color={floorHex}
              metalness={0.55}
              mirror={0.32}
            />
          </mesh>

          <ContactShadows position={[0, 0.008, 0]} opacity={0.62} scale={10} blur={2.2} far={3} />

          {/* Distinct Controller per Mode — zero conflict between Exterior orbit and Cockpit 360° */}
          {viewMode === 'interior' ? (
            <InteriorLookControls
              eye={car.cockpitEye}
              target={car.cockpitTarget}
              resetKey={`${car.id}-${resetNonce}`}
            />
          ) : (
            <ExteriorOrbitRig
              car={car}
              cameraPreset={cameraPreset}
              autoRotate={autoRotate}
              resetNonce={resetNonce}
            />
          )}
        </Canvas>
      </ModelErrorBoundary>
    </div>
  );
};
