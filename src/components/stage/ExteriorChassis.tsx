import React, { useEffect, useMemo } from 'react';
import { PaintLivery, VehicleSpec } from '../../types/car';
import { getFinishProps, NumberDecal, ProceduralWheel } from './ChassisPrimitives';
import {
  createElectricFastbackGeometry,
  createF1HaloTubeGeometry,
  createF1MonocoqueGeometry,
  createNascarBodyGeometry,
  createPrototypeBodyGeometry,
  createSportsCarBodyGeometry,
  createSupercarBodyGeometry,
  createSuvBodyGeometry,
} from './SculptedProfiles';

interface ExteriorChassisProps {
  car: VehicleSpec;
  livery: PaintLivery;
  headlightsOn?: boolean;
}

export const ExteriorChassis: React.FC<ExteriorChassisProps> = ({
  car,
  livery,
  headlightsOn = true,
}) => {
  const finish = getFinishProps(livery);
  const wheelColor = livery.wheelColor ?? '#18181b';

  const bodyGeometry = useMemo(() => {
    switch (car.archetype) {
      case 'formula1':
        return createF1MonocoqueGeometry();
      case 'nascar':
        return createNascarBodyGeometry();
      case 'prototype':
        return createPrototypeBodyGeometry();
      case 'gt_race':
      case 'supercar':
        return createSupercarBodyGeometry();
      case 'sports_car':
        return createSportsCarBodyGeometry();
      case 'electric':
        return createElectricFastbackGeometry();
      case 'suv':
        return createSuvBodyGeometry();
    }
  }, [car.archetype]);

  const haloGeometry = useMemo(
    () => (car.archetype === 'formula1' ? createF1HaloTubeGeometry() : null),
    [car.archetype]
  );

  useEffect(() => {
    return () => {
      bodyGeometry.dispose();
    };
  }, [bodyGeometry]);

  useEffect(() => {
    return () => {
      haloGeometry?.dispose();
    };
  }, [haloGeometry]);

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
      roughness={0.26}
      metalness={0.48}
      clearcoat={0.75}
      clearcoatRoughness={0.14}
    />
  );

  const accentMat = <meshStandardMaterial color={livery.accent} roughness={0.28} metalness={0.45} />;
  const carbonMat = <meshStandardMaterial color="#14161b" roughness={0.34} metalness={0.38} />;
  const glassMat = (
    <meshPhysicalMaterial
      color="#0b1220"
      roughness={0.04}
      metalness={0.2}
      transmission={0.38}
      transparent
      opacity={0.85}
      clearcoat={1}
    />
  );

  const headlightIntensity = headlightsOn ? 2.4 : 0.15;
  const taillightIntensity = headlightsOn ? 2.6 : 0.35;

  // -------------------------------------------------------------------------
  // 1. FORMULA 1 SCULPTED OPEN-WHEEL CHASSIS
  // -------------------------------------------------------------------------
  if (car.archetype === 'formula1') {
    return (
      <group>
        {/* Venturi Floor & Diffuser */}
        <mesh position={[0, 0.085, -0.05]} castShadow receiveShadow>
          <boxGeometry args={[1.7, 0.035, 3.7]} />
          {carbonMat}
        </mesh>

        {/* Sculpted Extruded Monocoque, Nose & Engine Cover */}
        <mesh geometry={bodyGeometry} castShadow receiveShadow>
          {bodyMat}
        </mesh>

        {/* Undercut Sidepods */}
        {[-0.55, 0.55].map((x, idx) => (
          <group key={idx} position={[x, 0.3, -0.25]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.5, 0.3, 1.82]} />
              {bodyMat}
            </mesh>
            <mesh position={[0, 0.03, 0.92]}>
              <boxGeometry args={[0.4, 0.18, 0.04]} />
              <meshStandardMaterial color="#050608" roughness={0.9} />
            </mesh>
            <mesh position={[x > 0 ? 0.255 : -0.255, 0.04, -0.05]}>
              <boxGeometry args={[0.015, 0.08, 1.48]} />
              {accentMat}
            </mesh>
          </group>
        ))}

        {/* Dorsal Shark Fin */}
        <mesh position={[0, 0.86, -1.1]} castShadow>
          <boxGeometry args={[0.03, 0.36, 1.15]} />
          {secondaryMat}
        </mesh>

        {/* Multi-Element Front Wing */}
        <mesh position={[0, 0.11, 2.48]} castShadow>
          <boxGeometry args={[1.98, 0.035, 0.46]} />
          {carbonMat}
        </mesh>
        <mesh position={[0, 0.165, 2.38]} rotation={[0.15, 0, 0]} castShadow>
          <boxGeometry args={[1.88, 0.025, 0.2]} />
          {secondaryMat}
        </mesh>
        {[-0.98, 0.98].map((x, idx) => (
          <mesh key={idx} position={[x, 0.21, 2.44]} castShadow>
            <boxGeometry args={[0.035, 0.23, 0.5]} />
            {accentMat}
          </mesh>
        ))}

        {/* Driver Helmet + Titanium Halo Tube */}
        <mesh position={[0, 0.63, 0.04]} castShadow>
          <sphereGeometry args={[0.14, 24, 24]} />
          <meshPhysicalMaterial color={livery.accent} roughness={0.14} clearcoat={1} />
        </mesh>
        {haloGeometry && (
          <mesh geometry={haloGeometry} castShadow>
            {carbonMat}
          </mesh>
        )}
        <mesh position={[0, 0.72, 0.56]} rotation={[0.45, 0, 0]} castShadow>
          <cylinderGeometry args={[0.028, 0.034, 0.36, 14]} />
          {carbonMat}
        </mesh>

        {/* Suspension Wishbones */}
        {[1.72, -1.65].map((z, axIdx) =>
          [-1, 1].map((side) => (
            <group key={`${axIdx}-${side}`}>
              <mesh position={[side * 0.56, 0.34, z]} rotation={[0, 0, side * 0.08]}>
                <boxGeometry args={[0.68, 0.022, 0.05]} />
                {carbonMat}
              </mesh>
              <mesh position={[side * 0.56, 0.21, z]} rotation={[0, 0, -side * 0.05]}>
                <boxGeometry args={[0.68, 0.022, 0.05]} />
                {carbonMat}
              </mesh>
            </group>
          ))
        )}

        {/* Rear DRS Bi-Plane Wing & Rain Light */}
        <mesh position={[0, 0.56, -2.06]} castShadow>
          <boxGeometry args={[0.07, 0.7, 0.2]} />
          {carbonMat}
        </mesh>
        <mesh position={[0, 0.94, -2.14]} rotation={[-0.12, 0, 0]} castShadow>
          <boxGeometry args={[1.18, 0.035, 0.32]} />
          {secondaryMat}
        </mesh>
        <mesh position={[0, 1.05, -2.2]} rotation={[-0.24, 0, 0]} castShadow>
          <boxGeometry args={[1.16, 0.028, 0.16]} />
          {accentMat}
        </mesh>
        {[-0.6, 0.6].map((x, idx) => (
          <mesh key={idx} position={[x, 0.96, -2.14]} castShadow>
            <boxGeometry args={[0.03, 0.34, 0.4]} />
            {bodyMat}
          </mesh>
        ))}
        <mesh position={[0, 0.28, -2.15]}>
          <boxGeometry args={[0.05, 0.11, 0.03]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={taillightIntensity} />
        </mesh>

        <NumberDecal
          number={car.carNumber ?? '1'}
          bgColor={livery.primary}
          textColor="#ffffff"
          accentColor={livery.accent}
          position={[0, 0.43, 1.56]}
          rotation={[-Math.PI / 2 + 0.15, 0, 0]}
          size={[0.28, 0.2]}
        />

        <ProceduralWheel position={[0.92, 0.36, 1.72]} radius={0.36} width={0.34} wheelColor={wheelColor} accentColor={livery.accent} isOpenWheel side="left" />
        <ProceduralWheel position={[-0.92, 0.36, 1.72]} radius={0.36} width={0.34} wheelColor={wheelColor} accentColor={livery.accent} isOpenWheel side="right" />
        <ProceduralWheel position={[0.94, 0.38, -1.65]} radius={0.38} width={0.42} wheelColor={wheelColor} accentColor={livery.accent} isOpenWheel side="left" />
        <ProceduralWheel position={[-0.94, 0.38, -1.65]} radius={0.38} width={0.42} wheelColor={wheelColor} accentColor={livery.accent} isOpenWheel side="right" />
      </group>
    );
  }

  // -------------------------------------------------------------------------
  // 2. NASCAR NEXT GEN STOCK CAR
  // -------------------------------------------------------------------------
  if (car.archetype === 'nascar') {
    return (
      <group>
        <mesh geometry={bodyGeometry} castShadow receiveShadow>
          {bodyMat}
        </mesh>

        {/* Front Splitter & Grille */}
        <mesh position={[0, 0.12, 2.38]} castShadow>
          <boxGeometry args={[1.94, 0.04, 0.24]} />
          {carbonMat}
        </mesh>
        <mesh position={[0, 0.38, 2.41]}>
          <boxGeometry args={[0.84, 0.2, 0.03]} />
          <meshStandardMaterial color="#09090b" roughness={0.85} />
        </mesh>

        {/* Decal Headlights & Taillights */}
        {[-0.68, 0.68].map((x, idx) => (
          <React.Fragment key={idx}>
            <mesh position={[x, 0.46, 2.4]}>
              <boxGeometry args={[0.36, 0.11, 0.025]} />
              <meshStandardMaterial color="#f8fafc" emissive="#e0f2fe" emissiveIntensity={headlightIntensity * 0.5} />
            </mesh>
            <mesh position={[x, 0.56, -2.4]}>
              <boxGeometry args={[0.38, 0.11, 0.025]} />
              <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={taillightIntensity * 0.7} />
            </mesh>
          </React.Fragment>
        ))}

        {/* Sloped Windshield & Rear Glass */}
        <mesh position={[0, 1.0, 0.66]} rotation={[-0.95, 0, 0]}>
          <boxGeometry args={[1.48, 0.03, 0.76]} />
          {glassMat}
        </mesh>
        <mesh position={[0, 1.0, -0.92]} rotation={[0.98, 0, 0]}>
          <boxGeometry args={[1.48, 0.03, 0.88]} />
          {glassMat}
        </mesh>

        {/* Side Skirts & Accent */}
        {[-0.95, 0.95].map((x, idx) => (
          <mesh key={idx} position={[x, 0.24, 0]}>
            <boxGeometry args={[0.04, 0.14, 2.75]} />
            {accentMat}
          </mesh>
        ))}

        {/* Rear Cup Spoiler */}
        <mesh position={[0, 0.78, -2.35]} rotation={[-0.4, 0, 0]} castShadow>
          <boxGeometry args={[1.82, 0.18, 0.045]} />
          {carbonMat}
        </mesh>

        <NumberDecal
          number={car.carNumber ?? '24'}
          bgColor={livery.secondary}
          textColor="#ffffff"
          accentColor={livery.accent}
          position={[0.96, 0.52, -0.05]}
          rotation={[0, Math.PI / 2, 0]}
          size={[0.66, 0.42]}
        />
        <NumberDecal
          number={car.carNumber ?? '24'}
          bgColor={livery.secondary}
          textColor="#ffffff"
          accentColor={livery.accent}
          position={[-0.96, 0.52, -0.05]}
          rotation={[0, -Math.PI / 2, 0]}
          size={[0.66, 0.42]}
        />
        <NumberDecal
          number={car.carNumber ?? '24'}
          bgColor={livery.primary}
          textColor="#ffffff"
          accentColor={livery.accent}
          position={[0, 1.35, -0.1]}
          rotation={[-Math.PI / 2, 0, 0]}
          size={[0.64, 0.52]}
        />

        <ProceduralWheel position={[0.92, 0.35, 1.48]} radius={0.35} width={0.28} wheelColor={wheelColor} accentColor={livery.accent} side="left" />
        <ProceduralWheel position={[-0.92, 0.35, 1.48]} radius={0.35} width={0.28} wheelColor={wheelColor} accentColor={livery.accent} side="right" />
        <ProceduralWheel position={[0.92, 0.35, -1.48]} radius={0.35} width={0.28} wheelColor={wheelColor} accentColor={livery.accent} side="left" />
        <ProceduralWheel position={[-0.92, 0.35, -1.48]} radius={0.35} width={0.28} wheelColor={wheelColor} accentColor={livery.accent} side="right" />
      </group>
    );
  }

  // -------------------------------------------------------------------------
  // 3. LE MANS PROTOTYPE / HYPERCAR
  // -------------------------------------------------------------------------
  if (car.archetype === 'prototype') {
    return (
      <group>
        <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.98, 0.05, 4.7]} />
          {carbonMat}
        </mesh>

        {/* Sculpted Central Tub */}
        <mesh geometry={bodyGeometry} castShadow receiveShadow>
          {bodyMat}
        </mesh>

        {/* Sculpted Outer Wheel-Arch Pontoons */}
        {[-0.75, 0.75].map((x, idx) => (
          <group key={idx}>
            <mesh position={[x, 0.38, 1.36]} castShadow>
              <boxGeometry args={[0.46, 0.36, 1.42]} />
              {bodyMat}
            </mesh>
            <mesh position={[x, 0.38, -1.24]} castShadow>
              <boxGeometry args={[0.46, 0.36, 1.52]} />
              {bodyMat}
            </mesh>
            <mesh position={[x, 0.24, 0.05]}>
              <boxGeometry args={[0.4, 0.16, 1.36]} />
              {secondaryMat}
            </mesh>
          </group>
        ))}

        {/* Dorsal Shark Fin & Swan-Neck Wing */}
        <mesh position={[0, 0.88, -1.35]} castShadow>
          <boxGeometry args={[0.04, 0.44, 1.62]} />
          {accentMat}
        </mesh>
        <mesh position={[0, 1.06, -2.18]} castShadow>
          <boxGeometry args={[1.96, 0.045, 0.36]} />
          {carbonMat}
        </mesh>
        {[-0.36, 0.36].map((x, idx) => (
          <mesh key={idx} position={[x, 0.78, -2.02]} rotation={[-0.25, 0, 0]}>
            <boxGeometry args={[0.04, 0.54, 0.16]} />
            {carbonMat}
          </mesh>
        ))}
        {[-0.98, 0.98].map((x, idx) => (
          <mesh key={idx} position={[x, 0.98, -2.18]} castShadow>
            <boxGeometry args={[0.03, 0.36, 0.44]} />
            {accentMat}
          </mesh>
        ))}

        {/* Endurance Headlights & Light Bar */}
        {[-0.75, 0.75].map((x, idx) => (
          <mesh key={idx} position={[x, 0.44, 2.08]}>
            <boxGeometry args={[0.28, 0.07, 0.04]} />
            <meshStandardMaterial color="#fde047" emissive="#facc15" emissiveIntensity={headlightIntensity} />
          </mesh>
        ))}
        <mesh position={[0, 0.46, -2.36]}>
          <boxGeometry args={[1.72, 0.055, 0.04]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={taillightIntensity} />
        </mesh>

        {car.carNumber && (
          <NumberDecal
            number={car.carNumber}
            bgColor="#ffffff"
            textColor="#09090b"
            accentColor={livery.accent}
            position={[0, 0.58, 1.48]}
            rotation={[-Math.PI / 2 + 0.12, 0, 0]}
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
  // 4. SUV & OFF-ROAD SCULPTED CHASSIS
  // -------------------------------------------------------------------------
  if (car.archetype === 'suv') {
    return (
      <group>
        <mesh geometry={bodyGeometry} castShadow receiveShadow>
          {bodyMat}
        </mesh>

        {/* Tinted Side & Front Glass */}
        <mesh position={[0, 1.38, -0.3]}>
          <boxGeometry args={[1.88, 0.42, 2.72]} />
          {glassMat}
        </mesh>
        <mesh position={[0, 1.34, 1.12]} rotation={[-0.68, 0, 0]}>
          <boxGeometry args={[1.64, 0.04, 0.72]} />
          {glassMat}
        </mesh>

        {/* Panoramic Sunroof */}
        {car.hasSunroof && (
          <mesh position={[0, 1.72, -0.18]}>
            <boxGeometry args={[1.38, 0.025, 1.85]} />
            {glassMat}
          </mesh>
        )}

        {/* Roof Light Bar */}
        <mesh position={[0, 1.78, 0.65]} castShadow>
          <boxGeometry args={[1.45, 0.06, 0.13]} />
          {carbonMat}
        </mesh>
        <mesh position={[0, 1.78, 0.72]}>
          <boxGeometry args={[1.22, 0.035, 0.02]} />
          <meshStandardMaterial color="#f8fafc" emissive="#e0f2fe" emissiveIntensity={headlightIntensity * 0.8} />
        </mesh>

        {/* Fender Flares */}
        {[-0.96, 0.96].map((x, idx) => (
          <group key={idx}>
            <mesh position={[x, 0.62, 1.48]}>
              <boxGeometry args={[0.14, 0.42, 0.96]} />
              {secondaryMat}
            </mesh>
            <mesh position={[x, 0.62, -1.42]}>
              <boxGeometry args={[0.14, 0.42, 0.96]} />
              {secondaryMat}
            </mesh>
          </group>
        ))}

        {/* Headlights, Grille & Taillights */}
        <mesh position={[0, 0.76, 2.26]}>
          <boxGeometry args={[1.15, 0.3, 0.04]} />
          {carbonMat}
        </mesh>
        {[-0.74, 0.74].map((x, idx) => (
          <mesh key={idx} position={[x, 0.82, 2.26]}>
            <boxGeometry args={[0.3, 0.16, 0.04]} />
            <meshStandardMaterial color="#f8fafc" emissive="#e0f2fe" emissiveIntensity={headlightIntensity} />
          </mesh>
        ))}
        {[-0.76, 0.76].map((x, idx) => (
          <mesh key={idx} position={[x, 0.86, -2.35]}>
            <boxGeometry args={[0.28, 0.18, 0.04]} />
            <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={taillightIntensity} />
          </mesh>
        ))}

        {car.hasRearWing && (
          <mesh position={[0, 1.72, -1.96]} castShadow>
            <boxGeometry args={[1.64, 0.055, 0.28]} />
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
  // 5. SCULPTED GT RACE, SUPERCAR, SPORTS CAR & ELECTRIC FASTBACK
  // -------------------------------------------------------------------------
  const isRace = car.archetype === 'gt_race';
  const isEV = car.archetype === 'electric';
  const isSupercar = car.archetype === 'supercar';

  return (
    <group>
      {/* Sculpted Beveled Side-Profile Body */}
      <mesh geometry={bodyGeometry} castShadow receiveShadow>
        {bodyMat}
      </mesh>

      {/* Carbon Aero Splitter & Side Skirts */}
      <mesh position={[0, 0.11, 2.24]} castShadow>
        <boxGeometry args={[1.88, 0.035, 0.3]} />
        {isRace ? accentMat : carbonMat}
      </mesh>
      {[-0.95, 0.95].map((x, idx) => (
        <mesh key={idx} position={[x, 0.18, 0]}>
          <boxGeometry args={[0.045, 0.1, 2.55]} />
          {secondaryMat}
        </mesh>
      ))}

      {/* Sculpted Glasshouse Canopy */}
      <mesh position={[0, 0.88, isEV ? -0.18 : -0.24]}>
        <boxGeometry args={[1.54, 0.32, isEV ? 2.05 : 1.72]} />
        {glassMat}
      </mesh>
      <mesh position={[0, 0.88, isSupercar || isRace ? 0.62 : 0.42]} rotation={[-0.98, 0, 0]}>
        <boxGeometry args={[1.48, 0.035, 0.86]} />
        {glassMat}
      </mesh>

      {/* Panoramic Sunroof */}
      {(car.hasSunroof || isEV) && (
        <mesh position={[0, 1.18, -0.2]}>
          <boxGeometry args={[1.26, 0.025, 1.45]} />
          {glassMat}
        </mesh>
      )}

      {/* Headlights */}
      {isEV ? (
        <mesh position={[0, 0.44, 2.34]}>
          <boxGeometry args={[1.72, 0.05, 0.03]} />
          <meshStandardMaterial color="#e0f2fe" emissive="#38bdf8" emissiveIntensity={headlightIntensity} />
        </mesh>
      ) : (
        [-0.68, 0.68].map((x, idx) => (
          <mesh key={idx} position={[x, 0.44, 2.32]}>
            <boxGeometry args={[0.36, 0.075, 0.03]} />
            <meshStandardMaterial
              color={isRace ? '#fde047' : '#f8fafc'}
              emissive={isRace ? '#facc15' : '#e0f2fe'}
              emissiveIntensity={headlightIntensity}
            />
          </mesh>
        ))
      )}

      {/* Full-Width Rear Light Bar & Diffuser */}
      <mesh position={[0, 0.54, -2.32]}>
        <boxGeometry args={[1.72, 0.055, 0.03]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={taillightIntensity} />
      </mesh>
      <mesh position={[0, 0.18, -2.28]} castShadow>
        <boxGeometry args={[1.44, 0.16, 0.14]} />
        {carbonMat}
      </mesh>

      {/* Swan-Neck / Active Rear Wing */}
      {(car.hasRearWing || isRace) && (
        <group position={[0, 0.98, -2.14]}>
          <mesh castShadow>
            <boxGeometry args={[1.84, 0.042, 0.34]} />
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

      {isRace && car.carNumber && (
        <>
          <NumberDecal
            number={car.carNumber}
            bgColor="#ffffff"
            textColor="#09090b"
            accentColor={livery.accent}
            position={[0.96, 0.44, -0.05]}
            rotation={[0, Math.PI / 2, 0]}
            size={[0.56, 0.38]}
          />
          <NumberDecal
            number={car.carNumber}
            bgColor="#ffffff"
            textColor="#09090b"
            accentColor={livery.accent}
            position={[-0.96, 0.44, -0.05]}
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
