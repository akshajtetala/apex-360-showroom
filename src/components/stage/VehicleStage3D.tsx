import React, { useEffect, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Lightformer,
  MeshReflectorMaterial,
  OrbitControls,
} from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { InteriorHotspot, PaintLivery, VehicleSpec } from '../../types/car';
import { ExteriorChassis } from './ExteriorChassis';
import { InteriorCockpit } from './InteriorCockpit';

export type ViewMode = 'exterior' | 'interior';
export type CameraPreset = 'hero' | 'front' | 'side' | 'rear' | 'top';
export type StudioTheme = 'dark' | 'studio';

interface VehicleStage3DProps {
  car: VehicleSpec;
  livery: PaintLivery;
  viewMode: ViewMode;
  autoRotate: boolean;
  resetNonce: number;
  cameraPreset: CameraPreset;
  headlightsOn: boolean;
  studioTheme: StudioTheme;
  activeHotspotId: string | null;
  onSelectHotspot: (hotspot: InteriorHotspot) => void;
}

const EXTERIOR_PRESETS: Record<CameraPreset, [number, number, number]> = {
  hero: [4.1, 1.7, 4.55],
  front: [0, 1.15, 5.6],
  side: [5.8, 1.25, 0],
  rear: [-2.4, 1.55, -5.0],
  top: [0.01, 6.2, 1.2],
};

function getInteriorPose(car: VehicleSpec): {
  cam: [number, number, number];
  target: [number, number, number];
} {
  if (car.interiorType === 'f1_cockpit') {
    return { cam: [0, 0.94, -0.03], target: [0, 0.89, 0.02] };
  }
  if (car.interiorType === 'street_suv') {
    return { cam: [-0.32, 1.18, -0.04], target: [-0.28, 1.12, 0.02] };
  }
  if (car.interiorType === 'nascar_cockpit') {
    return { cam: [-0.32, 1.03, -0.04], target: [-0.28, 0.97, 0.02] };
  }
  return { cam: [-0.32, 0.99, -0.04], target: [-0.28, 0.93, 0.02] };
}

interface CameraRigProps {
  car: VehicleSpec;
  viewMode: ViewMode;
  autoRotate: boolean;
  resetNonce: number;
  cameraPreset: CameraPreset;
}

const CameraRig: React.FC<CameraRigProps> = ({
  car,
  viewMode,
  autoRotate,
  resetNonce,
  cameraPreset,
}) => {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();

  useEffect(() => {
    const controls = controlsRef.current;
    const persp = camera as THREE.PerspectiveCamera;

    if (viewMode === 'exterior') {
      persp.fov = 40;
      persp.updateProjectionMatrix();
      const pos = EXTERIOR_PRESETS[cameraPreset] ?? EXTERIOR_PRESETS.hero;
      camera.position.set(...pos);
      if (controls) {
        controls.target.set(0, 0.48, 0);
        controls.update();
      }
    } else {
      const pose = getInteriorPose(car);
      persp.fov = 68;
      persp.updateProjectionMatrix();
      camera.position.set(...pose.cam);
      if (controls) {
        controls.target.set(...pose.target);
        controls.update();
      }
    }
  }, [car.id, car.interiorType, viewMode, resetNonce, cameraPreset, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      enablePan={false}
      autoRotate={viewMode === 'exterior' && autoRotate}
      autoRotateSpeed={1.05}
      rotateSpeed={viewMode === 'interior' ? -0.55 : 0.75}
      minDistance={viewMode === 'interior' ? 0.01 : 2.7}
      maxDistance={viewMode === 'interior' ? 0.1 : 10.5}
      minPolarAngle={viewMode === 'interior' ? 0.18 : 0.15}
      maxPolarAngle={viewMode === 'interior' ? Math.PI - 0.18 : Math.PI / 2 - 0.04}
    />
  );
};

export const VehicleStage3D: React.FC<VehicleStage3DProps> = ({
  car,
  livery,
  viewMode,
  autoRotate,
  resetNonce,
  cameraPreset,
  headlightsOn,
  studioTheme,
  activeHotspotId,
  onSelectHotspot,
}) => {
  const isBrightStudio = studioTheme === 'studio';
  const bgHex = isBrightStudio ? '#131720' : '#050609';
  const floorHex = isBrightStudio ? '#161b26' : '#080a0f';

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [4.1, 1.7, 4.55], fov: 40, near: 0.02, far: 100 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: isBrightStudio ? 1.32 : 1.15,
      }}
      className="h-full w-full"
    >
      <color attach="background" args={[bgHex]} />
      <fog attach="fog" args={[bgHex, 13, 32]} />

      {/* Studio & Paddock Lighting Rig */}
      <ambientLight intensity={isBrightStudio ? 0.75 : 0.45} />
      <spotLight
        position={[6, 9, 6]}
        angle={0.42}
        penumbra={0.85}
        intensity={isBrightStudio ? 115 : 95}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <spotLight
        position={[-6, 7, -5]}
        angle={0.5}
        penumbra={0.9}
        intensity={isBrightStudio ? 75 : 55}
        color="#bae6fd"
      />
      <pointLight
        position={[0, 1.45, 0.2]}
        intensity={viewMode === 'interior' ? 2.5 : 0.2}
        color="#f8fafc"
      />

      {/* Procedural Offline Studio Environment Reflections */}
      <Environment resolution={256}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer form="rect" intensity={4.0} color="#ffffff" position={[0, 5, -3]} scale={[14, 3.2, 1]} />
          <Lightformer form="rect" intensity={2.6} color="#e0f2fe" position={[6, 2, 2]} scale={[7, 2.2, 1]} rotation={[0, Math.PI / 2, 0]} />
          <Lightformer form="rect" intensity={2.0} color="#fecaca" position={[-6, 2, 2]} scale={[7, 2.2, 1]} rotation={[0, -Math.PI / 2, 0]} />
          <Lightformer form="ring" intensity={2.2} color={livery.accent} position={[0, 6, 0]} scale={5} />
        </group>
      </Environment>

      {/* Active 3D Vehicle Stage */}
      {viewMode === 'exterior' ? (
        <group position={[0, 0, 0]}>
          <ExteriorChassis car={car} livery={livery} headlightsOn={headlightsOn} />

          {/* Turntable Accent Rings */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
            <ringGeometry args={[2.95, 3.0, 72]} />
            <meshBasicMaterial color={livery.accent} transparent opacity={0.48} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}>
            <ringGeometry args={[3.45, 3.47, 72]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.14} />
          </mesh>
        </group>
      ) : (
        <InteriorCockpit
          car={car}
          livery={livery}
          activeHotspotId={activeHotspotId}
          onSelectHotspot={onSelectHotspot}
        />
      )}

      {/* Reflective Showroom Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[48, 48]} />
        <MeshReflectorMaterial
          blur={[320, 90]}
          resolution={512}
          mixBlur={0.95}
          mixStrength={32}
          roughness={isBrightStudio ? 0.52 : 0.62}
          depthScale={1.1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color={floorHex}
          metalness={0.65}
          mirror={0.38}
        />
      </mesh>

      <ContactShadows position={[0, 0.008, 0]} opacity={0.65} scale={10} blur={2.1} far={3} />

      <CameraRig
        car={car}
        viewMode={viewMode}
        autoRotate={autoRotate}
        resetNonce={resetNonce}
        cameraPreset={cameraPreset}
      />
    </Canvas>
  );
};
