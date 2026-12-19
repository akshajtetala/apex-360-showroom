import React from 'react';
import { PaintLivery, VehicleSpec } from '../../types/car';
import { getFinishProps, NumberDecal, ProceduralWheel } from './ChassisPrimitives';

interface ExteriorChassisProps {
  car: VehicleSpec;
  livery: PaintLivery;
}

export const ExteriorChassis: React.FC<ExteriorChassisProps> = ({ car, livery }) => {
  const finish = getFinishProps(livery);
  const wheelColor = livery.wheelColor ?? '#18181b';

  const bodyMat = (
    <meshPhysicalMaterial
      color={livery.primary}
      roughness={finish.roughness}
      metalness={finish.metalness}
      clearcoat={finish.clearcoat}
      clearcoatRoughness={finish.clearcoatRoughness}
    />
  );

  const secondaryMat = (
    <meshPhysicalMaterial
      color={livery.secondary}
      roughness={0.3}
      metalness={0.45}
      clearcoat={0.7}
      clearcoatRoughness={0.15}
    />
  );

  const accentMat = <meshStandardMaterial color={livery.accent} roughness={0.3} metalness={0.4} />;
  const carbonMat = <meshStandardMaterial color="#15171c" roughness={0.36} metalness={0.35} />;
  const glassMat = (
    <meshPhysicalMaterial
      color="#0f172a"
      roughness={0.05}
      metalness={0.15}
      transmission={0.35}
      transparent
      opacity={0.86}
      clearcoat={1}
    />
  );

  // -------------------------------------------------------------------------
  // 1. FORMULA 1 OPEN-WHEEL CHASSIS
  // -------------------------------------------------------------------------
  if (car.archetype === 'formula1') {
    return (
      <group>
        {/* Floor & Venturi underbody */}
        <mesh position={[0, 0.09, -0.1]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 0.04, 3.6]} />
          {carbonMat}
        </mesh>

        {/* Monocoque survival cell & sculpted nose cone */}
        <mesh position={[0, 0.34, 0.25]} castShadow>
          <boxGeometry args={[0.62, 0.36, 2.3]} />
          {bodyMat}
        </mesh>
        <mesh position={[0, 0.28, 1.82]} rotation={[0.09, 0, 0]} castShadow>
          <boxGeometry args={[0.38, 0.2, 1.3]} />
          {bodyMat}
        </mesh>
        {/* Nose tip accent */}
        <mesh position={[0, 0.21, 2.48]} castShadow>
          <boxGeometry args={[0.3, 0.1, 0.22]} />
          {accentMat}
        </mesh>

        {/* Multi-element Front Wing */}
        <mesh position={[0, 0.12, 2.45]} castShadow>
          <boxGeometry args={[1.98, 0.04, 0.48]} />
          {carbonMat}
        </mesh>
        <mesh position={[0, 0.18, 2.36]} rotation={[0.14, 0, 0]} castShadow>
          <boxGeometry args={[1.86, 0.03, 0.22]} />
          {secondaryMat}
        </mesh>
        {/* Front wing endplates */}
        {[-0.98, 0.98].map((x, idx) => (
          <mesh key={idx} position={[x, 0.22, 2.42]} castShadow>
            <boxGeometry args={[0.035, 0.24, 0.52]} />
            {accentMat}
          </mesh>
        ))}

        {/* Undercut Sidepods + Cooling Inlets */}
        {[-0.56, 0.56].map((x, idx) => (
          <group key={idx} position={[x, 0.32, -0.22]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.52, 0.34, 1.85]} />
              {bodyMat}
            </mesh>
            <mesh position={[0, 0.03, 0.93]}>
              <boxGeometry args={[0.42, 0.22, 0.04]} />
              <meshStandardMaterial color="#050608" roughness={0.9} />
            </mesh>
            {/* Livery stripe */}
            <mesh position={[x > 0 ? 0.265 : -0.265, 0.04, -0.05]}>
              <boxGeometry args={[0.015, 0.1, 1.45]} />
              {accentMat}
            </mesh>
          </group>
        ))}

        {/* Engine cover, airbox roll hoop & shark fin */}
        <mesh position={[0, 0.64, -0.58]} castShadow>
          <boxGeometry args={[0.44, 0.44, 1.45]} />
          {bodyMat}
        </mesh>
        <mesh position={[0, 0.86, -0.08]} castShadow>
          <boxGeometry args={[0.3, 0.24, 0.4]} />
          {secondaryMat}
        </mesh>
        <mesh position={[0, 0.88, -1.12]} castShadow>
          <boxGeometry args={[0.035, 0.38, 1.15]} />
          {secondaryMat}
        </mesh>

        {/* Open Cockpit Recess & Driver Helmet */}
        <mesh position={[0, 0.49, 0.12]}>
          <boxGeometry args={[0.46, 0.16, 0.72]} />
          <meshStandardMaterial color="#09090b" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.64, 0.02]} castShadow>
          <sphereGeometry args={[0.145, 24, 24]} />
          <meshPhysicalMaterial color={livery.accent} roughness={0.15} clearcoat={1} />
        </mesh>
        <mesh position={[0, 0.65, 0.08]}>
          <boxGeometry args={[0.22, 0.07, 0.16]} />
          <meshStandardMaterial color="#09090b" roughness={0.1} metalness={0.9} />
        </mesh>

        {/* Grade-5 Titanium Halo */}
        <mesh position={[0, 0.74, 0.52]} rotation={[0.48, 0, 0]} castShadow>
          <cylinderGeometry args={[0.032, 0.038, 0.48, 12]} />
          {carbonMat}
        </mesh>
        <mesh position={[0, 0.8, 0.18]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.28, 0.03, 12, 24, Math.PI * 1.1]} />
          {carbonMat}
        </mesh>

        {/* Suspension Wishbones */}
        {[1.72, -1.65].map((z, axIdx) =>
          [-1, 1].map((side) => (
            <group key={`${axIdx}-${side}`}>
              <mesh position={[side * 0.55, 0.34, z]} rotation={[0, 0, side * 0.08]}>
                <boxGeometry args={[0.68, 0.025, 0.055]} />
                {carbonMat}
              </mesh>
              <mesh position={[side * 0.55, 0.22, z]} rotation={[0, 0, -side * 0.05]}>
                <boxGeometry args={[0.68, 0.025, 0.055]} />
                {carbonMat}
              </mesh>
            </group>
          ))
        )}

        {/* Rear Diffuser & Bi-Plane DRS Wing */}
        <mesh position={[0, 0.14, -2.0]} castShadow>
          <boxGeometry args={[0.92, 0.18, 0.42]} />
          {carbonMat}
        </mesh>
        <mesh position={[0, 0.56, -2.08]} castShadow>
          <boxGeometry args={[0.08, 0.72, 0.22]} />
          {carbonMat}
        </mesh>
        <mesh position={[0, 0.94, -2.14]} rotation={[-0.12, 0, 0]} castShadow>
          <boxGeometry args={[1.18, 0.04, 0.34]} />
          {secondaryMat}
        </mesh>
        <mesh position={[0, 1.05, -2.2]} rotation={[-0.24, 0, 0]} castShadow>
          <boxGeometry args={[1.16, 0.03, 0.18]} />
          {accentMat}
        </mesh>
        {[-0.6, 0.6].map((x, idx) => (
          <mesh key={idx} position={[x, 0.96, -2.14]} castShadow>
            <boxGeometry args={[0.03, 0.36, 0.42]} />
            {bodyMat}
          </mesh>
        ))}

        {/* Nose Car Number */}
        <NumberDecal
          number={car.carNumber ?? '1'}
          bgColor={livery.primary}
          textColor="#ffffff"
          accentColor={livery.accent}
          position={[0, 0.4, 1.62]}
          rotation={[-Math.PI / 2 + 0.1, 0, 0]}
          size={[0.3, 0.22]}
        />

        {/* 4 Open Wheels */}
        <ProceduralWheel position={[0.92, 0.36, 1.72]} radius={0.36} width={0.34} wheelColor={wheelColor} accentColor={livery.accent} isOpenWheel side="left" />
        <ProceduralWheel position={[-0.92, 0.36, 1.72]} radius={0.36} width={0.34} wheelColor={wheelColor} accentColor={livery.accent} isOpenWheel side="right" />
        <ProceduralWheel position={[0.94, 0.38, -1.65]} radius={0.38} width={0.42} wheelColor={wheelColor} accentColor={livery.accent} isOpenWheel side="left" />
        <ProceduralWheel position={[-0.94, 0.38, -1.65]} radius={0.38} width={0.42} wheelColor={wheelColor} accentColor={livery.accent} isOpenWheel side="right" />
      </group>
    );
  }

  // -------------------------------------------------------------------------
  // 2. NASCAR CUP SERIES STOCK CAR
  // -------------------------------------------------------------------------
  if (car.archetype === 'nascar') {
    return (
      <group>
        {/* Main muscular stock car lower body */}
        <mesh position={[0, 0.44, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.94, 0.56, 4.75]} />
          {bodyMat}
        </mesh>
        {/* Hood & Front Nose */}
        <mesh position={[0, 0.58, 1.56]} rotation={[0.08, 0, 0]} castShadow>
          <boxGeometry args={[1.88, 0.24, 1.48]} />
          {secondaryMat}
        </mesh>
        {/* Front Splitter */}
        <mesh position={[0, 0.13, 2.38]} castShadow>
          <boxGeometry args={[1.96, 0.05, 0.26]} />
          {carbonMat}
        </mesh>
        {/* OEM Decal Headlights + Grille */}
        {[-0.68, 0.68].map((x, idx) => (
          <mesh key={idx} position={[x, 0.46, 2.385]}>
            <boxGeometry args={[0.38, 0.12, 0.02]} />
            <meshStandardMaterial color="#e4e4e7" emissive="#ffffff" emissiveIntensity={0.8} />
          </mesh>
        ))}
        <mesh position={[0, 0.36, 2.385]}>
          <boxGeometry args={[0.78, 0.22, 0.02]} />
          <meshStandardMaterial color="#09090b" roughness={0.8} />
        </mesh>

        {/* Greenhouse Cabin */}
        <mesh position={[0, 0.96, -0.18]} castShadow>
          <boxGeometry args={[1.56, 0.52, 2.15]} />
          {bodyMat}
        </mesh>
        {/* Sloped Windshield */}
        <mesh position={[0, 0.88, 0.92]} rotation={[-0.78, 0, 0]}>
          <boxGeometry args={[1.48, 0.04, 0.88]} />
          {glassMat}
        </mesh>
        {/* Rear Fastback Window */}
        <mesh position={[0, 0.88, -1.32]} rotation={[0.65, 0, 0]}>
          <boxGeometry args={[1.48, 0.04, 0.92]} />
          {glassMat}
        </mesh>
        {/* Side Window Openings + Interior Roll Cage */}
        {[-0.79, 0.79].map((x, idx) => (
          <mesh key={idx} position={[x, 0.94, -0.18]}>
            <boxGeometry args={[0.02, 0.34, 1.6]} />
            {glassMat}
          </mesh>
        ))}
        <mesh position={[0, 0.95, -0.15]}>
          <boxGeometry args={[1.3, 0.42, 1.55]} />
          <meshStandardMaterial color="#27272a" wireframe />
        </mesh>

        {/* Side Accent Skirts & Side Exhaust */}
        {[-0.98, 0.98].map((x, idx) => (
          <group key={idx} position={[x, 0.24, 0]}>
            <mesh>
              <boxGeometry args={[0.04, 0.16, 2.8]} />
              {accentMat}
            </mesh>
          </group>
        ))}

        {/* Rear Lexan-Style Cup Spoiler */}
        <mesh position={[0, 0.8, -2.32]} rotation={[-0.4, 0, 0]} castShadow>
          <boxGeometry args={[1.82, 0.18, 0.05]} />
          {carbonMat}
        </mesh>
        {/* Taillight decals */}
        {[-0.68, 0.68].map((x, idx) => (
          <mesh key={idx} position={[x, 0.56, -2.385]}>
            <boxGeometry args={[0.38, 0.11, 0.02]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.6} />
          </mesh>
        ))}

        {/* Door & Roof Racing Numbers */}
        <NumberDecal
          number={car.carNumber ?? '24'}
          bgColor={livery.secondary}
          textColor="#ffffff"
          accentColor={livery.accent}
          position={[0.98, 0.48, -0.05]}
          rotation={[0, Math.PI / 2, 0]}
          size={[0.68, 0.44]}
        />
        <NumberDecal
          number={car.carNumber ?? '24'}
          bgColor={livery.secondary}
          textColor="#ffffff"
          accentColor={livery.accent}
          position={[-0.98, 0.48, -0.05]}
          rotation={[0, -Math.PI / 2, 0]}
          size={[0.68, 0.44]}
        />
        <NumberDecal
          number={car.carNumber ?? '24'}
          bgColor={livery.primary}
          textColor="#ffffff"
          accentColor={livery.accent}
          position={[0, 1.23, -0.18]}
          rotation={[-Math.PI / 2, 0, 0]}
          size={[0.66, 0.56]}
        />

        <ProceduralWheel position={[0.92, 0.35, 1.48]} radius={0.35} width={0.28} wheelColor={wheelColor} accentColor={livery.accent} side="left" />
        <ProceduralWheel position={[-0.92, 0.35, 1.48]} radius={0.35} width={0.28} wheelColor={wheelColor} accentColor={livery.accent} side="right" />
        <ProceduralWheel position={[0.92, 0.35, -1.48]} radius={0.35} width={0.28} wheelColor={wheelColor} accentColor={livery.accent} side="left" />
        <ProceduralWheel position={[-0.92, 0.35, -1.48]} radius={0.35} width={0.28} wheelColor={wheelColor} accentColor={livery.accent} side="right" />
      </group>
    );
  }

  // -------------------------------------------------------------------------
  // 3. LE MANS PROTOTYPE / HYPERCAR (LMDh / LMH / TRACK HYPERCAR)
  // -------------------------------------------------------------------------
  if (car.archetype === 'prototype') {
    return (
      <group>
        {/* Flat carbon floor + front splitter */}
        <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.98, 0.06, 4.75]} />
          {carbonMat}
        </mesh>
        {/* Central low monocoque spine */}
        <mesh position={[0, 0.36, 0.1]} castShadow>
          <boxGeometry args={[1.08, 0.4, 4.35]} />
          {bodyMat}
        </mesh>
        {/* Sculpted Front & Rear Wheel Arch Pontoons */}
        {[-0.76, 0.76].map((x, idx) => (
          <group key={idx}>
            <mesh position={[x, 0.42, 1.38]} castShadow>
              <boxGeometry args={[0.48, 0.44, 1.45]} />
              {bodyMat}
            </mesh>
            <mesh position={[x, 0.42, -1.25]} castShadow>
              <boxGeometry args={[0.48, 0.44, 1.55]} />
              {bodyMat}
            </mesh>
            <mesh position={[x, 0.25, 0.05]} castShadow>
              <boxGeometry args={[0.42, 0.2, 1.4]} />
              {secondaryMat}
            </mesh>
          </group>
        ))}

        {/* Teardrop Cockpit Canopy + Roof Snorkel */}
        <mesh position={[0, 0.7, 0.15]} castShadow>
          <boxGeometry args={[0.98, 0.42, 1.65]} />
          {glassMat}
        </mesh>
        <mesh position={[0, 0.92, -0.35]} castShadow>
          <boxGeometry args={[0.36, 0.18, 0.75]} />
          {secondaryMat}
        </mesh>
        {/* Dorsal Shark Fin */}
        <mesh position={[0, 0.85, -1.35]} castShadow>
          <boxGeometry args={[0.04, 0.46, 1.65]} />
          {accentMat}
        </mesh>

        {/* Wide Swan-Neck Endurance Wing */}
        <mesh position={[0, 1.06, -2.18]} castShadow>
          <boxGeometry args={[1.96, 0.05, 0.36]} />
          {carbonMat}
        </mesh>
        {[-0.36, 0.36].map((x, idx) => (
          <mesh key={idx} position={[x, 0.78, -2.02]} rotation={[-0.25, 0, 0]}>
            <boxGeometry args={[0.04, 0.56, 0.16]} />
            {carbonMat}
          </mesh>
        ))}
        {[-0.98, 0.98].map((x, idx) => (
          <mesh key={idx} position={[x, 0.98, -2.18]} castShadow>
            <boxGeometry args={[0.03, 0.36, 0.44]} />
            {accentMat}
          </mesh>
        ))}

        {/* Endurance LED Headlights & Rear Light Bar */}
        {[-0.76, 0.76].map((x, idx) => (
          <mesh key={idx} position={[x, 0.48, 2.12]}>
            <boxGeometry args={[0.3, 0.08, 0.04]} />
            <meshStandardMaterial color="#facc15" emissive="#fde047" emissiveIntensity={2.0} />
          </mesh>
        ))}
        <mesh position={[0, 0.48, -2.36]}>
          <boxGeometry args={[1.72, 0.06, 0.04]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={2.4} />
        </mesh>

        {car.carNumber && (
          <NumberDecal
            number={car.carNumber}
            bgColor="#ffffff"
            textColor="#09090b"
            accentColor={livery.accent}
            position={[0, 0.57, 1.5]}
            rotation={[-Math.PI / 2 + 0.06, 0, 0]}
            size={[0.42, 0.3]}
          />
        )}

        <ProceduralWheel position={[0.88, 0.34, 1.48]} radius={0.34} width={0.28} wheelColor={wheelColor} accentColor={livery.accent} side="left" />
        <ProceduralWheel position={[-0.88, 0.34, 1.48]} radius={0.34} width={0.28} wheelColor={wheelColor} accentColor={livery.accent} side="right" />
        <ProceduralWheel position={[0.88, 0.35, -1.42]} radius={0.35} width={0.32} wheelColor={wheelColor} accentColor={livery.accent} side="left" />
        <ProceduralWheel position={[-0.88, 0.35, -1.42]} radius={0.35} width={0.32} wheelColor={wheelColor} accentColor={livery.accent} side="right" />
      </group>
    );
  }

  // -------------------------------------------------------------------------
  // 4. SUV & OFF-ROAD ARCHETYPE
  // -------------------------------------------------------------------------
  if (car.archetype === 'suv') {
    return (
      <group>
        {/* High-Clearance Skid Plate & Frame */}
        <mesh position={[0, 0.34, 0]} castShadow>
          <boxGeometry args={[1.82, 0.2, 4.4]} />
          {carbonMat}
        </mesh>
        {/* Muscular Boxy/Performance SUV Body */}
        <mesh position={[0, 0.78, -0.05]} castShadow receiveShadow>
          <boxGeometry args={[1.98, 0.72, 4.55]} />
          {bodyMat}
        </mesh>
        {/* Upright Glasshouse */}
        <mesh position={[0, 1.38, -0.25]} castShadow>
          <boxGeometry args={[1.82, 0.56, 3.05]} />
          {bodyMat}
        </mesh>
        {/* Tinted Side & Front Glass */}
        <mesh position={[0, 1.38, -0.25]}>
          <boxGeometry args={[1.84, 0.42, 2.7]} />
          {glassMat}
        </mesh>
        <mesh position={[0, 1.34, 1.3]} rotation={[-0.38, 0, 0]}>
          <boxGeometry args={[1.7, 0.04, 0.68]} />
          {glassMat}
        </mesh>
        {/* Panoramic Sunroof Glass */}
        {car.hasSunroof && (
          <mesh position={[0, 1.67, -0.25]}>
            <boxGeometry args={[1.38, 0.03, 1.95]} />
            {glassMat}
          </mesh>
        )}
        {/* Roof Rack / Off-Road Light Bar */}
        <mesh position={[0, 1.72, 0.65]} castShadow>
          <boxGeometry args={[1.45, 0.07, 0.14]} />
          {carbonMat}
        </mesh>
        <mesh position={[0, 1.72, 0.72]}>
          <boxGeometry args={[1.22, 0.04, 0.02]} />
          <meshStandardMaterial color="#f8fafc" emissive="#e0f2fe" emissiveIntensity={1.6} />
        </mesh>
        {/* Fender Flares */}
        {[-0.98, 0.98].map((x, idx) => (
          <group key={idx}>
            <mesh position={[x, 0.62, 1.48]}>
              <boxGeometry args={[0.14, 0.42, 0.98]} />
              {secondaryMat}
            </mesh>
            <mesh position={[x, 0.62, -1.42]}>
              <boxGeometry args={[0.14, 0.42, 0.98]} />
              {secondaryMat}
            </mesh>
          </group>
        ))}
        {/* Grille + Tow Hooks + Headlights */}
        <mesh position={[0, 0.76, 2.24]}>
          <boxGeometry args={[1.15, 0.34, 0.04]} />
          {carbonMat}
        </mesh>
        {[-0.74, 0.74].map((x, idx) => (
          <mesh key={idx} position={[x, 0.82, 2.24]}>
            <boxGeometry args={[0.3, 0.18, 0.04]} />
            <meshStandardMaterial color="#f8fafc" emissive="#e0f2fe" emissiveIntensity={1.8} />
          </mesh>
        ))}
        {[-0.5, 0.5].map((x, idx) => (
          <mesh key={idx} position={[x, 0.38, 2.26]}>
            <boxGeometry args={[0.1, 0.08, 0.12]} />
            {accentMat}
          </mesh>
        ))}
        {/* Taillights */}
        {[-0.76, 0.76].map((x, idx) => (
          <mesh key={idx} position={[x, 0.86, -2.33]}>
            <boxGeometry args={[0.28, 0.18, 0.04]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={1.9} />
          </mesh>
        ))}
        {car.hasRearWing && (
          <mesh position={[0, 1.72, -1.88]} castShadow>
            <boxGeometry args={[1.65, 0.06, 0.28]} />
            {carbonMat}
          </mesh>
        )}

        <ProceduralWheel position={[0.96, 0.44, 1.48]} radius={0.44} width={0.3} wheelColor={wheelColor} accentColor={livery.accent} isOffRoad side="left" />
        <ProceduralWheel position={[-0.96, 0.44, 1.48]} radius={0.44} width={0.3} wheelColor={wheelColor} accentColor={livery.accent} isOffRoad side="right" />
        <ProceduralWheel position={[0.96, 0.44, -1.42]} radius={0.44} width={0.3} wheelColor={wheelColor} accentColor={livery.accent} isOffRoad side="left" />
        <ProceduralWheel position={[-0.96, 0.44, -1.42]} radius={0.44} width={0.3} wheelColor={wheelColor} accentColor={livery.accent} isOffRoad side="right" />
      </group>
    );
  }

  // -------------------------------------------------------------------------
  // 5. GT RACE CAR, SUPERCAR, SPORTS CAR & ELECTRIC FASTBACK ARCHETYPES
  // -------------------------------------------------------------------------
  const isRace = car.archetype === 'gt_race';
  const isEV = car.archetype === 'electric';
  const isSupercar = car.archetype === 'supercar';
  const cabinZ = isSupercar || isRace ? -0.05 : -0.22;
  const cabinHeight = isSupercar || isRace ? 0.38 : isEV ? 0.44 : 0.42;

  return (
    <group>
      {/* Aero Undertray & Front Splitter */}
      <mesh position={[0, 0.12, 0.05]} castShadow receiveShadow>
        <boxGeometry args={[1.94, 0.06, 4.6]} />
        {carbonMat}
      </mesh>
      {isRace && (
        <mesh position={[0, 0.12, 2.38]} castShadow>
          <boxGeometry args={[2.02, 0.04, 0.32]} />
          {accentMat}
        </mesh>
      )}

      {/* Main Sculpted Body */}
      <mesh position={[0, 0.41, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.92, 0.46, 4.52]} />
        {bodyMat}
      </mesh>

      {/* Sloped Nose / Hood */}
      <mesh position={[0, 0.49, 1.56]} rotation={[0.14, 0, 0]} castShadow>
        <boxGeometry args={[1.82, 0.24, 1.42]} />
        {bodyMat}
      </mesh>

      {/* Side Skirts & Aero Intake Blades */}
      {[-0.97, 0.97].map((x, idx) => (
        <group key={idx}>
          <mesh position={[x, 0.2, 0]}>
            <boxGeometry args={[0.05, 0.12, 2.55]} />
            {secondaryMat}
          </mesh>
          {(isSupercar || isRace) && (
            <mesh position={[x, 0.44, -0.45]}>
              <boxGeometry args={[0.06, 0.32, 0.72]} />
              {carbonMat}
            </mesh>
          )}
        </group>
      ))}

      {/* Sleek Teardrop / Fastback Cabin */}
      <mesh position={[0, 0.78, cabinZ]} castShadow>
        <boxGeometry args={[1.48, cabinHeight, isEV ? 2.35 : 1.92]} />
        {car.hasSunroof || isEV ? glassMat : bodyMat}
      </mesh>
      <mesh position={[0, 0.76, cabinZ]}>
        <boxGeometry args={[1.5, cabinHeight * 0.72, isEV ? 2.1 : 1.65]} />
        {glassMat}
      </mesh>

      {/* Front Windshield */}
      <mesh position={[0, 0.74, cabinZ + (isEV ? 1.15 : 0.98)]} rotation={[-0.95, 0, 0]}>
        <boxGeometry args={[1.42, 0.04, 0.95]} />
        {glassMat}
      </mesh>
      {/* Rear Glass Slope */}
      <mesh position={[0, 0.75, cabinZ - (isEV ? 1.15 : 0.98)]} rotation={[0.88, 0, 0]}>
        <boxGeometry args={[1.42, 0.04, 0.98]} />
        {glassMat}
      </mesh>

      {/* Headlights (Full-Width EV Lightbar vs Dual LED Blades) */}
      {isEV ? (
        <mesh position={[0, 0.46, 2.27]}>
          <boxGeometry args={[1.76, 0.06, 0.03]} />
          <meshStandardMaterial color="#e0f2fe" emissive="#38bdf8" emissiveIntensity={2.2} />
        </mesh>
      ) : (
        [-0.68, 0.68].map((x, idx) => (
          <mesh key={idx} position={[x, 0.45, 2.27]}>
            <boxGeometry args={[0.36, 0.08, 0.03]} />
            <meshStandardMaterial
              color={isRace ? '#fde047' : '#f8fafc'}
              emissive={isRace ? '#facc15' : '#e0f2fe'}
              emissiveIntensity={2.0}
            />
          </mesh>
        ))
      )}

      {/* Taillight Signature + Rear Diffuser */}
      <mesh position={[0, 0.54, -2.27]}>
        <boxGeometry args={[1.76, 0.06, 0.03]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={2.4} />
      </mesh>
      <mesh position={[0, 0.2, -2.26]} castShadow>
        <boxGeometry args={[1.42, 0.18, 0.14]} />
        {carbonMat}
      </mesh>

      {/* Optional Swan-Neck / Active Rear Wing */}
      {(car.hasRearWing || isRace) && (
        <group position={[0, 0.98, -2.14]}>
          <mesh castShadow>
            <boxGeometry args={[1.84, 0.045, 0.34]} />
            {isRace ? carbonMat : secondaryMat}
          </mesh>
          {[-0.45, 0.45].map((x, idx) => (
            <mesh key={idx} position={[x, -0.22, 0.1]} rotation={[-0.22, 0, 0]}>
              <boxGeometry args={[0.04, 0.46, 0.14]} />
              {carbonMat}
            </mesh>
          ))}
          {[-0.92, 0.92].map((x, idx) => (
            <mesh key={idx} position={[x, -0.04, 0]}>
              <boxGeometry args={[0.03, 0.28, 0.38]} />
              {accentMat}
            </mesh>
          ))}
        </group>
      )}

      {/* GT3 Racing Number Decals */}
      {isRace && car.carNumber && (
        <>
          <NumberDecal
            number={car.carNumber}
            bgColor="#ffffff"
            textColor="#09090b"
            accentColor={livery.accent}
            position={[0.97, 0.44, -0.05]}
            rotation={[0, Math.PI / 2, 0]}
            size={[0.56, 0.38]}
          />
          <NumberDecal
            number={car.carNumber}
            bgColor="#ffffff"
            textColor="#09090b"
            accentColor={livery.accent}
            position={[-0.97, 0.44, -0.05]}
            rotation={[0, -Math.PI / 2, 0]}
            size={[0.56, 0.38]}
          />
        </>
      )}

      <ProceduralWheel position={[0.9, 0.34, 1.44]} radius={0.34} width={0.26} wheelColor={wheelColor} accentColor={livery.accent} side="left" />
      <ProceduralWheel position={[-0.9, 0.34, 1.44]} radius={0.34} width={0.26} wheelColor={wheelColor} accentColor={livery.accent} side="right" />
      <ProceduralWheel position={[0.9, 0.35, -1.42]} radius={0.35} width={0.3} wheelColor={wheelColor} accentColor={livery.accent} side="left" />
      <ProceduralWheel position={[-0.9, 0.35, -1.42]} radius={0.35} width={0.3} wheelColor={wheelColor} accentColor={livery.accent} side="right" />
    </group>
  );
};
