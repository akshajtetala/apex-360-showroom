import React from 'react';
import { Html } from '@react-three/drei';
import { InteriorHotspot, PaintLivery, VehicleSpec } from '../../types/car';
import { useTelemetryScreenTexture } from './ChassisPrimitives';

interface InteriorCockpitProps {
  car: VehicleSpec;
  livery: PaintLivery;
  activeHotspotId: string | null;
  onSelectHotspot: (hotspot: InteriorHotspot) => void;
}

export const InteriorCockpit: React.FC<InteriorCockpitProps> = ({
  car,
  livery,
  activeHotspotId,
  onSelectHotspot,
}) => {
  const isF1 = car.interiorType === 'f1_cockpit';
  const isNascar = car.interiorType === 'nascar_cockpit';
  const isGT = car.interiorType === 'gt_cockpit';
  const isEV = car.interiorType === 'street_ev';
  const isSUV = car.interiorType === 'street_suv';

  const screenMode: 'race' | 'street' | 'ev' =
    isF1 || isNascar || isGT ? 'race' : isEV ? 'ev' : 'street';

  const screenTex = useTelemetryScreenTexture(
    `${car.make} ${car.model}`,
    car.horsepower.split(' ')[0],
    car.topSpeed,
    livery.accent,
    screenMode
  );

  const carbonMat = <meshStandardMaterial color="#14161b" roughness={0.38} metalness={0.35} />;
  const alcantaraMat = <meshStandardMaterial color="#1c1e24" roughness={0.85} metalness={0.05} />;
  const trimMat = <meshStandardMaterial color={livery.primary} roughness={0.25} metalness={0.5} />;
  const accentMat = <meshStandardMaterial color={livery.accent} roughness={0.3} metalness={0.5} />;
  const cageMat = <meshStandardMaterial color="#3f3f46" roughness={0.3} metalness={0.85} />;

  return (
    <group>
      {/* ------------------------------------------------------------------- */}
      {/* FORMULA 1 MONOCOQUE COCKPIT                                         */}
      {/* ------------------------------------------------------------------- */}
      {isF1 && (
        <group>
          {/* Carbon Monocoque Tub Walls & Floor */}
          <mesh position={[0, 0.25, 0.2]}>
            <boxGeometry args={[0.72, 0.08, 2.2]} />
            {carbonMat}
          </mesh>
          {[-0.36, 0.36].map((x, idx) => (
            <mesh key={idx} position={[x, 0.66, 0.25]}>
              <boxGeometry args={[0.07, 0.72, 1.9]} />
              {carbonMat}
            </mesh>
          ))}
          {/* Painted Nose Cone visible forward */}
          <mesh position={[0, 0.62, 1.55]} rotation={[0.12, 0, 0]}>
            <boxGeometry args={[0.46, 0.22, 1.4]} />
            {trimMat}
          </mesh>
          {/* Exposed Front Slicks visible from driver eye */}
          {[-0.92, 0.92].map((x, idx) => (
            <mesh key={idx} position={[x, 0.48, 1.65]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.36, 0.36, 0.34, 24]} />
              <meshStandardMaterial color="#111215" roughness={0.82} />
            </mesh>
          ))}

          {/* Titanium Halo Pillar & Arch */}
          <mesh position={[0, 0.94, 0.68]} rotation={[0.46, 0, 0]}>
            <cylinderGeometry args={[0.032, 0.036, 0.54, 16]} />
            {carbonMat}
          </mesh>
          <mesh position={[0, 1.04, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.34, 0.032, 12, 28, Math.PI * 1.15]} />
            {carbonMat}
          </mesh>

          {/* F1 Yoke Steering Wheel & Telemetry OLED */}
          <group position={[0, 0.78, 0.45]} rotation={[-0.22, 0, 0]}>
            <mesh>
              <boxGeometry args={[0.3, 0.16, 0.04]} />
              {carbonMat}
            </mesh>
            {/* Left & Right Silicone Grips */}
            {[-0.145, 0.145].map((x, idx) => (
              <mesh key={idx} position={[x, 0, 0.01]}>
                <boxGeometry args={[0.045, 0.15, 0.055]} />
                {alcantaraMat}
              </mesh>
            ))}
            {/* Rotary Dials */}
            {[-0.07, 0, 0.07].map((x, idx) => (
              <mesh key={idx} position={[x, -0.045, -0.024]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.014, 0.014, 0.015, 12]} />
                {accentMat}
              </mesh>
            ))}
            {/* PCU-8D Telemetry Display */}
            <mesh position={[0, 0.028, -0.022]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[0.16, 0.082]} />
              <meshBasicMaterial map={screenTex} />
            </mesh>
          </group>

          {/* Side Cockpit Brake Bias / Diff Rotary Switches */}
          {[-0.26, 0.26].map((x, idx) => (
            <mesh key={idx} position={[x, 0.7, 0.24]}>
              <boxGeometry args={[0.06, 0.06, 0.18]} />
              {accentMat}
            </mesh>
          ))}

          {/* Molded Carbon Seat & Headrest Behind */}
          <mesh position={[0, 0.48, -0.22]} rotation={[-0.35, 0, 0]}>
            <boxGeometry args={[0.48, 0.62, 0.1]} />
            {alcantaraMat}
          </mesh>
          <mesh position={[0, 0.86, -0.32]}>
            <boxGeometry args={[0.38, 0.22, 0.14]} />
            {accentMat}
          </mesh>
        </group>
      )}

      {/* ------------------------------------------------------------------- */}
      {/* NASCAR NEXT GEN STOCK CAR COCKPIT                                   */}
      {/* ------------------------------------------------------------------- */}
      {isNascar && (
        <group>
          {/* Cockpit Floor, Firewall & Hood View */}
          <mesh position={[0, 0.25, 0.1]}>
            <boxGeometry args={[1.65, 0.06, 2.8]} />
            <meshStandardMaterial color="#18181b" roughness={0.6} metalness={0.5} />
          </mesh>
          <mesh position={[0, 0.76, 1.35]} rotation={[0.08, 0, 0]}>
            <boxGeometry args={[1.72, 0.16, 1.2]} />
            {trimMat}
          </mesh>
          {/* Carbon Dashboard Cowl */}
          <mesh position={[0, 0.84, 0.72]}>
            <boxGeometry args={[1.55, 0.24, 0.44]} />
            {carbonMat}
          </mesh>

          {/* Tubular Chromoly Roll Cage */}
          {[-0.68, 0.68].map((x, idx) => (
            <group key={idx}>
              <mesh position={[x, 1.05, 0.56]} rotation={[0.72, 0, 0]}>
                <cylinderGeometry args={[0.025, 0.025, 0.92, 12]} />
                {cageMat}
              </mesh>
              <mesh position={[x, 1.32, -0.1]}>
                <cylinderGeometry args={[0.025, 0.025, 1.45, 12]} />
                <meshStandardMaterial color="#52525b" metalness={0.85} roughness={0.25} />
              </mesh>
            </group>
          ))}
          {/* Roof Halo & Crossbar */}
          <mesh position={[0, 1.34, 0.45]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.026, 0.026, 1.38, 12]} />
            {cageMat}
          </mesh>
          <mesh position={[0, 1.34, -0.45]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.026, 0.026, 1.38, 12]} />
            {cageMat}
          </mesh>

          {/* Driver-Side Mesh Window Net */}
          <mesh position={[-0.68, 1.05, 0.05]}>
            <boxGeometry args={[0.02, 0.38, 0.78]} />
            <meshStandardMaterial color={livery.accent} wireframe />
          </mesh>

          {/* Dished Cup Steering Wheel + Digital Cluster */}
          <group position={[-0.32, 0.86, 0.45]} rotation={[-0.25, 0, 0]}>
            <mesh>
              <torusGeometry args={[0.165, 0.02, 12, 32]} />
              {alcantaraMat}
            </mesh>
            <mesh position={[0, 0, 0.02]}>
              <boxGeometry args={[0.3, 0.035, 0.015]} />
              {accentMat}
            </mesh>
            <mesh position={[0, -0.07, 0.02]}>
              <boxGeometry args={[0.035, 0.14, 0.015]} />
              {accentMat}
            </mesh>
          </group>
          <mesh position={[-0.32, 0.9, 0.62]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[0.24, 0.12]} />
            <meshBasicMaterial map={screenTex} />
          </mesh>

          {/* Center Aluminum Switch Panel */}
          <mesh position={[0.08, 0.78, 0.44]} rotation={[-0.45, 0, 0]}>
            <boxGeometry args={[0.26, 0.24, 0.08]} />
            <meshStandardMaterial color="#27272a" metalness={0.75} roughness={0.35} />
          </mesh>
          {[-0.06, 0, 0.06].map((x, idx) => (
            <mesh key={idx} position={[0.08 + x, 0.81, 0.41]}>
              <cylinderGeometry args={[0.008, 0.008, 0.04, 8]} />
              {accentMat}
            </mesh>
          ))}

          {/* Full Containment Carbon Bucket Seat */}
          <mesh position={[-0.32, 0.66, -0.22]}>
            <boxGeometry args={[0.52, 0.78, 0.12]} />
            {alcantaraMat}
          </mesh>
          <mesh position={[-0.32, 0.34, -0.05]}>
            <boxGeometry args={[0.5, 0.12, 0.5]} />
            {alcantaraMat}
          </mesh>
        </group>
      )}

      {/* ------------------------------------------------------------------- */}
      {/* ENDURANCE / GT3 / STREET LUXURY / EV / SUV COCKPIT                  */}
      {/* ------------------------------------------------------------------- */}
      {!isF1 && !isNascar && (
        <group>
          {/* Cabin Tub / Floor / Hood View */}
          <mesh position={[0, isSUV ? 0.42 : 0.26, 0]}>
            <boxGeometry args={[1.66, 0.06, 2.7]} />
            <meshStandardMaterial color="#0f1117" roughness={0.8} />
          </mesh>
          <mesh position={[0, isSUV ? 1.02 : 0.72, 1.38]} rotation={[0.1, 0, 0]}>
            <boxGeometry args={[1.68, 0.12, 1.25]} />
            {trimMat}
          </mesh>

          {/* Sculpted Dashboard & Center Tunnel */}
          <mesh position={[0, isSUV ? 1.02 : 0.84, 0.68]}>
            <boxGeometry args={[1.58, 0.26, 0.46]} />
            {isGT ? carbonMat : alcantaraMat}
          </mesh>
          <mesh position={[0.02, isSUV ? 0.78 : 0.56, 0.15]}>
            <boxGeometry args={[0.26, 0.36, 1.35]} />
            {isGT ? carbonMat : alcantaraMat}
          </mesh>

          {/* Central Infotainment / Endurance Telemetry Screen */}
          <mesh position={[0.06, isSUV ? 1.06 : 0.88, 0.44]} rotation={[-0.22, Math.PI, 0]}>
            <planeGeometry args={[isEV ? 0.4 : 0.3, isEV ? 0.22 : 0.17]} />
            <meshBasicMaterial map={screenTex} />
          </mesh>

          {/* Driver Instrument Cluster */}
          <mesh position={[-0.32, isSUV ? 1.05 : 0.9, 0.48]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[0.26, 0.12]} />
            <meshBasicMaterial map={screenTex} />
          </mesh>

          {/* Steering Wheel (GT Yoke vs Street Sport Wheel) */}
          <group position={[-0.32, isSUV ? 0.98 : 0.84, 0.42]} rotation={[-0.22, 0, 0]}>
            {isGT ? (
              <>
                <mesh>
                  <boxGeometry args={[0.31, 0.17, 0.035]} />
                  {carbonMat}
                </mesh>
                {[-0.14, 0.14].map((x, idx) => (
                  <mesh key={idx} position={[x, 0, 0]}>
                    <boxGeometry args={[0.045, 0.16, 0.05]} />
                    {alcantaraMat}
                  </mesh>
                ))}
              </>
            ) : (
              <>
                <mesh>
                  <torusGeometry args={[0.16, 0.02, 12, 32]} />
                  {alcantaraMat}
                </mesh>
                {/* 12-o'clock performance stripe */}
                <mesh position={[0, 0.16, 0]}>
                  <boxGeometry args={[0.03, 0.045, 0.045]} />
                  {accentMat}
                </mesh>
                <mesh>
                  <cylinderGeometry args={[0.06, 0.06, 0.04, 16]} />
                  {carbonMat}
                </mesh>
              </>
            )}
          </group>

          {/* Driver & Passenger Sport / Luxury Seats */}
          {[-0.34, 0.34].map((x, idx) => (
            <group key={idx} position={[x, isSUV ? 0.86 : 0.66, -0.18]}>
              <mesh rotation={[-0.16, 0, 0]}>
                <boxGeometry args={[0.48, 0.72, 0.12]} />
                {alcantaraMat}
              </mesh>
              <mesh position={[0, -0.28, 0.18]}>
                <boxGeometry args={[0.48, 0.12, 0.48]} />
                {alcantaraMat}
              </mesh>
              {/* Bolster accent stripe */}
              <mesh position={[0, 0.1, 0.065]}>
                <boxGeometry args={[0.18, 0.42, 0.015]} />
                {accentMat}
              </mesh>
            </group>
          ))}

          {/* Pillars, Roof Frame & Optional Panoramic Sunroof */}
          {[-0.72, 0.72].map((x, idx) => (
            <group key={idx}>
              <mesh position={[x, isSUV ? 1.32 : 1.06, 0.56]} rotation={[0.72, 0, 0]}>
                <cylinderGeometry args={[0.028, 0.028, 0.9, 10]} />
                {isGT ? cageMat : alcantaraMat}
              </mesh>
              <mesh position={[x, isSUV ? 1.56 : 1.24, -0.1]}>
                <boxGeometry args={[0.06, 0.06, 1.55]} />
                {alcantaraMat}
              </mesh>
            </group>
          ))}

          {/* Panoramic Sunroof or Solid Carbon/Alcantara Headliner */}
          <mesh position={[0, isSUV ? 1.58 : 1.26, -0.05]}>
            <boxGeometry args={[1.38, 0.03, 1.45]} />
            {car.hasSunroof ? (
              <meshPhysicalMaterial color="#0f172a" roughness={0.05} transparent opacity={0.35} />
            ) : (
              carbonMat
            )}
          </mesh>
        </group>
      )}

      {/* ------------------------------------------------------------------- */}
      {/* INTERACTIVE 3D INFO HOTSPOTS                                        */}
      {/* ------------------------------------------------------------------- */}
      {car.interiorHotspots.map((hotspot, index) => {
        const isActive = activeHotspotId === hotspot.id;
        return (
          <Html key={hotspot.id} position={hotspot.position} center distanceFactor={2.6} zIndexRange={[20, 0]}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectHotspot(hotspot);
              }}
              className={`group flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium shadow-lg backdrop-blur-md transition-all ${
                isActive
                  ? 'scale-110 border-red-400 bg-red-600/95 text-white ring-4 ring-red-500/30'
                  : 'border-white/25 bg-zinc-950/85 text-zinc-100 hover:border-red-400 hover:bg-zinc-900'
              }`}
              title={hotspot.label}
            >
              <span
                className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
                  isActive ? 'bg-white text-red-600' : 'bg-red-500 text-white'
                }`}
              >
                {index + 1}
              </span>
              <span className="max-w-[130px] truncate">{hotspot.label.split('&')[0].trim()}</span>
            </button>
          </Html>
        );
      })}
    </group>
  );
};
