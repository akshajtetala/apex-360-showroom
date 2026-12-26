import React, {
  Component,
  ErrorInfo,
  ReactNode,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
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
import {
  CameraChapter,
  PaintSwatch,
  SpeedUnit,
  StudioTheme,
  VehicleSpec,
} from '../../types/car';
import { GlbVehicleModel, ModelBounds, getModelUrl } from './GlbVehicleModel';

interface VehicleStage3DProps {
  car: VehicleSpec;
  paintOverride: PaintSwatch | null;
  chapter: CameraChapter;
  theme: StudioTheme;
  unit: SpeedUnit;
  autoRotate: boolean;
  resetNonce: number;
  showFloatingLabel: boolean;
  onOpenSpecs: () => void;
  onSelectChapter: (chapter: CameraChapter) => void;
  onDropGlbFile: (file: File) => void;
  onModelMeta: (bounds: ModelBounds) => void;
}

class ModelErrorBoundary extends Component<
  { children: ReactNode; resetKey: string },
  { hasError: boolean; message: string }
> {
  state = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('GLB Load Error:', error, info);
  }

  componentDidUpdate(prevProps: { resetKey: string }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, message: '' });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-zinc-950/90 p-6 text-center backdrop-blur-md">
          <div className="max-w-sm rounded-xl border border-white/10 bg-zinc-900 p-5">
            <h3 className="font-display text-sm font-semibold text-white">Model failed to load</h3>
            <p className="mt-1.5 text-xs text-zinc-400">
              {this.state.message || 'Please check the .glb asset and try again.'}
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

/**
 * Smoothly cross-fades 3D studio background, fog, floor, and lighting
 * between Dark Studio (#09090b) and Light Cyclorama (#f4f4f5)
 * WITHOUT reloading the .glb model or resetting the camera angle!
 */
const ThemeRig: React.FC<{
  theme: StudioTheme;
  accentColor: string;
  floorMatRef: React.MutableRefObject<THREE.MeshStandardMaterial | null>;
  isCockpit: boolean;
  cockpitEye: [number, number, number];
}> = ({ theme, accentColor, floorMatRef, isCockpit, cockpitEye }) => {
  const { scene, gl } = useThree();
  const isLight = theme === 'light';

  const bgTarget = useRef(new THREE.Color('#09090b'));
  const floorTarget = useRef(new THREE.Color('#101014'));
  const ambientRef = useRef<THREE.AmbientLight | null>(null);
  const keyRef = useRef<THREE.SpotLight | null>(null);
  const fillRef = useRef<THREE.SpotLight | null>(null);

  useEffect(() => {
    bgTarget.current.set(isLight ? '#f4f4f5' : '#09090b');
    floorTarget.current.set(isLight ? '#e9e9ec' : '#101014');
    gl.toneMappingExposure = isLight ? 1.08 : 1.18;
  }, [isLight, gl]);

  useFrame((_, delta) => {
    const t = Math.min(1, delta * 4.5);
    if (scene.background instanceof THREE.Color) {
      scene.background.lerp(bgTarget.current, t);
    }
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.lerp(bgTarget.current, t);
    }
    if (floorMatRef.current) {
      floorMatRef.current.color.lerp(floorTarget.current, t);
      floorMatRef.current.metalness = THREE.MathUtils.lerp(
        floorMatRef.current.metalness,
        isLight ? 0.14 : 0.62,
        t
      );
      floorMatRef.current.roughness = THREE.MathUtils.lerp(
        floorMatRef.current.roughness,
        isLight ? 0.78 : 0.58,
        t
      );
    }
    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.lerp(
        ambientRef.current.intensity,
        isLight ? 1.05 : 0.45,
        t
      );
    }
    if (keyRef.current) {
      keyRef.current.intensity = THREE.MathUtils.lerp(
        keyRef.current.intensity,
        isLight ? 85 : 105,
        t
      );
    }
    if (fillRef.current) {
      fillRef.current.intensity = THREE.MathUtils.lerp(
        fillRef.current.intensity,
        isLight ? 52 : 58,
        t
      );
    }
  });

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0.45} />
      <spotLight
        ref={keyRef}
        position={[-5.5, 9.5, -6]}
        angle={0.46}
        penumbra={0.9}
        intensity={105}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <spotLight
        ref={fillRef}
        position={[6.5, 7, 5]}
        angle={0.55}
        penumbra={0.95}
        intensity={58}
        color={isLight ? '#fffdf8' : '#e0f2fe'}
      />
      <directionalLight position={[0, 8, -4]} intensity={isLight ? 1.15 : 0.6} color="#ffffff" />

      {/* Crisp cockpit fill bounce so leather, carbon, and gauges are readable */}
      {isCockpit && (
        <pointLight
          position={[cockpitEye[0], cockpitEye[1] + 0.14, cockpitEye[2]]}
          intensity={isLight ? 3.0 : 4.2}
          distance={4}
          color="#f8fafc"
        />
      )}

      <Environment resolution={256}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer
            form="rect"
            intensity={isLight ? 3.8 : 4.8}
            color="#ffffff"
            position={[0, 6, -1]}
            scale={[18, 4.2, 1]}
          />
          <Lightformer
            form="rect"
            intensity={isLight ? 2.8 : 2.5}
            color={isLight ? '#f4f4f5' : '#e0f2fe'}
            position={[6.5, 2.8, 2]}
            scale={[8, 2.6, 1]}
            rotation={[0, Math.PI / 2, 0]}
          />
          <Lightformer
            form="rect"
            intensity={isLight ? 2.4 : 2.0}
            color={isLight ? '#fafafa' : '#f1f5f9'}
            position={[-6.5, 2.8, 2]}
            scale={[8, 2.6, 1]}
            rotation={[0, -Math.PI / 2, 0]}
          />
          <Lightformer
            form="ring"
            intensity={isLight ? 1.0 : 2.2}
            color={isLight ? '#ffffff' : accentColor}
            position={[0, 6.8, 0]}
            scale={5.5}
          />
        </group>
      </Environment>
    </>
  );
};

/**
 * Collision-free first-person 360° Cockpit / Onboard look-around controller.
 */
const CockpitLookControls: React.FC<{
  eye: [number, number, number];
  target: [number, number, number];
  resetKey: string;
}> = ({ eye, target, resetKey }) => {
  const { camera, gl } = useThree();
  const yawRef = useRef(0);
  const pitchRef = useRef(0);
  const tYawRef = useRef(0);
  const tPitchRef = useRef(0);
  const draggingRef = useRef(false);
  const lastRef = useRef({ x: 0, y: 0 });
  const eulerRef = useRef(new THREE.Euler(0, 0, 0, 'YXZ'));

  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    persp.fov = 64;
    persp.updateProjectionMatrix();
    camera.position.set(eye[0], eye[1], eye[2]);

    const dx = target[0] - eye[0];
    const dy = target[1] - eye[1];
    const dz = target[2] - eye[2];
    const horiz = Math.max(Math.hypot(dx, dz), 0.0001);

    const initYaw = Math.atan2(-dx, -dz);
    const initPitch = Math.atan2(dy, horiz);

    yawRef.current = initYaw;
    pitchRef.current = initPitch;
    tYawRef.current = initYaw;
    tPitchRef.current = initPitch;

    eulerRef.current.set(initPitch, initYaw, 0, 'YXZ');
    camera.quaternion.setFromEuler(eulerRef.current);
  }, [camera, eye, target, resetKey]);

  useEffect(() => {
    const dom = gl.domElement;
    dom.style.cursor = 'grab';

    const onDown = (e: PointerEvent) => {
      draggingRef.current = true;
      lastRef.current = { x: e.clientX, y: e.clientY };
      dom.style.cursor = 'grabbing';
    };
    const onMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      const dx = e.clientX - lastRef.current.x;
      const dy = e.clientY - lastRef.current.y;
      lastRef.current = { x: e.clientX, y: e.clientY };
      tYawRef.current += dx * 0.0055;
      tPitchRef.current = THREE.MathUtils.clamp(tPitchRef.current + dy * 0.0045, -1.0, 1.0);
    };
    const onUp = () => {
      draggingRef.current = false;
      dom.style.cursor = 'grab';
    };
    const onWheel = (e: WheelEvent) => {
      const persp = camera as THREE.PerspectiveCamera;
      persp.fov = THREE.MathUtils.clamp(persp.fov + e.deltaY * 0.03, 38, 78);
      persp.updateProjectionMatrix();
    };

    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    dom.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      dom.removeEventListener('wheel', onWheel);
      dom.style.cursor = 'auto';
    };
  }, [gl, camera]);

  useFrame((_, delta) => {
    yawRef.current = THREE.MathUtils.damp(yawRef.current, tYawRef.current, 10, delta);
    pitchRef.current = THREE.MathUtils.damp(pitchRef.current, tPitchRef.current, 10, delta);
    eulerRef.current.set(pitchRef.current, yawRef.current, 0, 'YXZ');
    camera.quaternion.setFromEuler(eulerRef.current);
  });

  return null;
};

/**
 * Exterior camera controller with smooth damped chapter transitions
 * (Showroom 3/4, Headlights, Engine Bay, Diffuser, Wheels/Brakes).
 * Switching Light/Dark theme NEVER triggers a camera reset!
 */
const ExteriorCameraRig: React.FC<{
  bounds: ModelBounds;
  chapter: CameraChapter;
  autoRotate: boolean;
  resetNonce: number;
  carId: string;
}> = ({ bounds, chapter, autoRotate, resetNonce, carId }) => {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();
  const transitioningRef = useRef(false);
  const desiredPosRef = useRef(new THREE.Vector3(-4.1, 1.5, -4.4));
  const desiredTargetRef = useRef(new THREE.Vector3(0, 0.48, 0));
  const desiredFovRef = useRef(36);

  useEffect(() => {
    const { width, height, length } = bounds;
    const dist = Math.max(length * 0.92, 4.15);

    switch (chapter) {
      case 'headlights':
        desiredPosRef.current.set(width * 0.85, Math.max(height * 0.56, 0.72), -length * 0.82);
        desiredTargetRef.current.set(0, height * 0.34, -length * 0.36);
        desiredFovRef.current = 32;
        break;
      case 'engine':
        desiredPosRef.current.set(width * 1.15, Math.max(height * 1.35, 1.45), length * 0.42);
        desiredTargetRef.current.set(0, height * 0.48, length * 0.14);
        desiredFovRef.current = 34;
        break;
      case 'diffuser':
        desiredPosRef.current.set(width * 0.82, Math.max(height * 0.62, 0.76), length * 0.9);
        desiredTargetRef.current.set(0, height * 0.36, length * 0.36);
        desiredFovRef.current = 33;
        break;
      case 'wheel':
        desiredPosRef.current.set(-width * 1.28, 0.62, -length * 0.46);
        desiredTargetRef.current.set(-width * 0.42, 0.35, -length * 0.28);
        desiredFovRef.current = 30;
        break;
      case 'showroom':
      default:
        desiredPosRef.current.set(-dist * 0.9, Math.max(height * 1.2, 1.48), -dist);
        desiredTargetRef.current.set(0, height * 0.38, 0);
        desiredFovRef.current = 36;
        break;
    }
    transitioningRef.current = true;
  }, [chapter, resetNonce, carId, bounds.width, bounds.height, bounds.length]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls || !transitioningRef.current) return;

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
      autoRotate={autoRotate && chapter === 'showroom' && !transitioningRef.current}
      autoRotateSpeed={0.78}
      minDistance={1.65}
      maxDistance={12}
      minPolarAngle={0.14}
      maxPolarAngle={Math.PI / 2 - 0.025}
    />
  );
};

const StageLoaderOverlay: React.FC<{ theme: StudioTheme; accentColor: string }> = ({
  theme,
  accentColor,
}) => {
  const { active, progress } = useProgress();
  if (!active) return null;
  const isLight = theme === 'light';

  return (
    <div
      className={`pointer-events-none absolute inset-0 z-30 flex items-center justify-center backdrop-blur-sm ${
        isLight ? 'bg-zinc-100/70' : 'bg-zinc-950/70'
      }`}
    >
      <div
        className={`w-64 rounded-xl border p-4 text-center shadow-2xl ${
          isLight
            ? 'border-zinc-900/10 bg-white/90 text-zinc-900'
            : 'border-white/10 bg-zinc-900/90 text-zinc-100'
        }`}
      >
        <div className="font-mono text-[10px] uppercase tracking-[0.18em] opacity-60">
          Loading .glb studio model
        </div>
        <div className="mt-1.5 font-mono text-2xl font-bold tabular-nums">
          {Math.round(progress)}%
        </div>
        <div
          className={`mt-2.5 h-1 w-full overflow-hidden rounded-full ${
            isLight ? 'bg-zinc-200' : 'bg-white/10'
          }`}
        >
          <div
            className="h-full rounded-full transition-all duration-150"
            style={{
              width: `${Math.max(6, Math.min(100, progress))}%`,
              backgroundColor: accentColor,
            }}
          />
        </div>
      </div>
    </div>
  );
};

export const VehicleStage3D: React.FC<VehicleStage3DProps> = ({
  car,
  paintOverride,
  chapter,
  theme,
  unit,
  autoRotate,
  resetNonce,
  showFloatingLabel,
  onOpenSpecs,
  onSelectChapter,
  onDropGlbFile,
  onModelMeta,
}) => {
  const [dragging, setDragging] = useState(false);
  const [bounds, setBounds] = useState<ModelBounds>({
    width: 1.95,
    height: 1.25,
    length: 4.65,
    meshCount: 0,
  });
  const floorMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  const handleModelBounds = useCallback(
    (b: ModelBounds) => {
      setBounds(b);
      onModelMeta(b);
    },
    [onModelMeta]
  );

  // Derive safe, collision-free cockpit eye & look-at target from real decoded bounds
  const cockpitEye: [number, number, number] = car.hasOpenCockpit
    ? [0, Math.max(bounds.height * 0.88, 0.9), bounds.length * 0.14]
    : [-bounds.width * 0.16, Math.max(bounds.height * 0.7, 0.82), bounds.length * 0.04];

  const cockpitTarget: [number, number, number] = car.hasOpenCockpit
    ? [0, Math.max(bounds.height * 0.56, 0.58), -bounds.length * 0.38]
    : [-bounds.width * 0.16, Math.max(bounds.height * 0.61, 0.7), -bounds.length * 0.24];

  const isLight = theme === 'light';
  const modelUrl = getModelUrl(car);

  return (
    <div
      className="relative h-full w-full"
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (
          file &&
          (file.name.toLowerCase().endsWith('.glb') || file.name.toLowerCase().endsWith('.gltf'))
        ) {
          onDropGlbFile(file);
        }
      }}
    >
      <StageLoaderOverlay theme={theme} accentColor={car.accentColor} />

      {dragging && (
        <div className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center border-2 border-dashed border-red-500 bg-black/50 backdrop-blur-sm">
          <div className="rounded-xl border border-white/15 bg-zinc-950/90 px-6 py-4 text-center text-white">
            <div className="font-display text-base font-semibold">Drop .GLB / .GLTF Model</div>
            <div className="mt-1 text-xs text-zinc-400">
              Load straight into the showroom turntable
            </div>
          </div>
        </div>
      )}

      <ModelErrorBoundary resetKey={modelUrl}>
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [-4.1, 1.5, -4.4], fov: 36, near: 0.03, far: 100 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.18,
          }}
          className="h-full w-full"
        >
          <color attach="background" args={['#09090b']} />
          <fog attach="fog" args={['#09090b', 15, 38]} />

          <ThemeRig
            theme={theme}
            accentColor={car.accentColor}
            floorMatRef={floorMatRef}
            isCockpit={chapter === 'cockpit'}
            cockpitEye={cockpitEye}
          />

          <Suspense fallback={null}>
            <GlbVehicleModel
              car={car}
              paintOverride={paintOverride}
              chapter={chapter}
              theme={theme}
              unit={unit}
              showFloatingLabel={showFloatingLabel}
              onOpenSpecs={onOpenSpecs}
              onSelectChapter={onSelectChapter}
              onModelBounds={handleModelBounds}
            />
          </Suspense>

          {/* Subtle Showroom Turntable Rings */}
          {chapter !== 'cockpit' && (
            <group position={[0, 0.004, 0]}>
              <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[3.05, 3.08, 96]} />
                <meshBasicMaterial
                  color={isLight ? '#18181b' : car.accentColor}
                  transparent
                  opacity={isLight ? 0.14 : 0.42}
                />
              </mesh>
              <mesh rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[3.58, 3.595, 96]} />
                <meshBasicMaterial
                  color={isLight ? '#18181b' : '#ffffff'}
                  transparent
                  opacity={0.1}
                />
              </mesh>
            </group>
          )}

          {/* Reflective / Cyclorama Floor */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
            <planeGeometry args={[60, 60]} />
            <MeshReflectorMaterial
              ref={floorMatRef as React.RefObject<never>}
              blur={[300, 90]}
              resolution={512}
              mixBlur={0.95}
              mixStrength={isLight ? 10 : 28}
              roughness={0.58}
              depthScale={1.0}
              minDepthThreshold={0.4}
              maxDepthThreshold={1.4}
              color="#101014"
              metalness={0.62}
              mirror={isLight ? 0.12 : 0.34}
            />
          </mesh>

          <ContactShadows
            position={[0, 0.008, 0]}
            opacity={isLight ? 0.42 : 0.68}
            scale={11}
            blur={2.4}
            far={3.5}
          />

          {chapter === 'cockpit' ? (
            <CockpitLookControls
              eye={cockpitEye}
              target={cockpitTarget}
              resetKey={`${car.id}-${resetNonce}`}
            />
          ) : (
            <ExteriorCameraRig
              bounds={bounds}
              chapter={chapter}
              autoRotate={autoRotate}
              resetNonce={resetNonce}
              carId={car.id}
            />
          )}
        </Canvas>
      </ModelErrorBoundary>
    </div>
  );
};
