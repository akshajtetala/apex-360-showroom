import React, { useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { PaintLivery } from '../../types/car';

export function getFinishProps(livery: PaintLivery) {
  switch (livery.finish) {
    case 'matte':
      return { roughness: 0.62, metalness: 0.25, clearcoat: 0.1, clearcoatRoughness: 0.6 };
    case 'carbon':
      return { roughness: 0.28, metalness: 0.45, clearcoat: 0.85, clearcoatRoughness: 0.15 };
    case 'metallic':
      return { roughness: 0.22, metalness: 0.78, clearcoat: 0.95, clearcoatRoughness: 0.08 };
    case 'gloss':
    default:
      return { roughness: 0.16, metalness: 0.35, clearcoat: 1.0, clearcoatRoughness: 0.06 };
  }
}

interface WheelProps {
  position: [number, number, number];
  radius?: number;
  width?: number;
  wheelColor?: string;
  accentColor?: string;
  isOpenWheel?: boolean;
  isOffRoad?: boolean;
  side?: 'left' | 'right';
}

export const ProceduralWheel: React.FC<WheelProps> = ({
  position,
  radius = 0.34,
  width = 0.24,
  wheelColor = '#18181b',
  accentColor = '#ef4444',
  isOpenWheel = false,
  isOffRoad = false,
  side = 'left',
}) => {
  const rimRadius = isOffRoad ? radius * 0.56 : isOpenWheel ? radius * 0.62 : radius * 0.68;
  const spokeAngles = useMemo(() => [0, 1, 2, 3, 4].map((i) => (i * Math.PI * 2) / 5), []);
  const outwardSign = side === 'left' ? 1 : -1;

  return (
    <group position={position}>
      {/* Tire tread & sidewall */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, width, 32]} />
        <meshStandardMaterial color={isOffRoad ? '#18181b' : '#111215'} roughness={0.82} metalness={0.08} />
      </mesh>

      {/* Open-wheel sidewall stripe */}
      {isOpenWheel && (
        <mesh position={[outwardSign * (width * 0.505), 0, 0]} rotation={[0, outwardSign > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <ringGeometry args={[radius * 0.72, radius * 0.82, 36]} />
          <meshStandardMaterial color={accentColor} roughness={0.4} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Rim barrel */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[rimRadius, rimRadius, width * 0.92, 24]} />
        <meshStandardMaterial color={wheelColor} roughness={0.25} metalness={0.85} />
      </mesh>

      {/* Spokes */}
      {spokeAngles.map((angle, idx) => (
        <mesh
          key={idx}
          position={[outwardSign * (width * 0.36), Math.sin(angle) * rimRadius * 0.45, Math.cos(angle) * rimRadius * 0.45]}
          rotation={[angle, 0, 0]}
        >
          <boxGeometry args={[0.04, rimRadius * 0.85, 0.045]} />
          <meshStandardMaterial color={wheelColor === '#09090b' ? '#27272a' : wheelColor} roughness={0.22} metalness={0.88} />
        </mesh>
      ))}

      {/* Center lock / hub cap */}
      <mesh position={[outwardSign * (width * 0.47), 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[rimRadius * 0.24, rimRadius * 0.24, 0.05, 16]} />
        <meshStandardMaterial color={accentColor} roughness={0.3} metalness={0.7} />
      </mesh>

      {/* Brake rotor + caliper */}
      <mesh position={[-outwardSign * (width * 0.12), 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[rimRadius * 0.74, rimRadius * 0.74, 0.03, 24]} />
        <meshStandardMaterial color="#71717a" roughness={0.4} metalness={0.9} />
      </mesh>
      <mesh position={[-outwardSign * (width * 0.1), rimRadius * 0.38, -rimRadius * 0.32]}>
        <boxGeometry args={[0.07, 0.12, 0.09]} />
        <meshStandardMaterial color={accentColor} roughness={0.3} metalness={0.5} />
      </mesh>
    </group>
  );
};

interface NumberDecalProps {
  number?: string;
  bgColor: string;
  textColor: string;
  accentColor: string;
  position: [number, number, number];
  rotation: [number, number, number];
  size?: [number, number];
}

export const NumberDecal: React.FC<NumberDecalProps> = ({
  number = '01',
  bgColor,
  textColor,
  accentColor,
  position,
  rotation,
  size = [0.46, 0.34],
}) => {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 192;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, 256, 192);
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 10;
      ctx.strokeRect(8, 8, 240, 176);

      ctx.fillStyle = textColor;
      ctx.font = 'italic 900 116px "Space Grotesk", Impact, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(number, 128, 102);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [number, bgColor, textColor, accentColor]);

  useEffect(() => {
    return () => texture.dispose();
  }, [texture]);

  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={size} />
      <meshStandardMaterial map={texture} roughness={0.3} metalness={0.1} polygonOffset polygonOffsetFactor={-1} />
    </mesh>
  );
};

export function useTelemetryScreenTexture(
  title: string,
  primaryMetric: string,
  secondaryMetric: string,
  accentColor: string,
  mode: 'race' | 'street' | 'ev'
) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#07090e';
      ctx.fillRect(0, 0, 512, 256);

      // Border glow
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 4;
      ctx.strokeRect(6, 6, 500, 244);

      if (mode === 'race') {
        // Shift LEDs across top
        const ledColors = ['#22c55e', '#22c55e', '#22c55e', '#eab308', '#eab308', '#ef4444', '#ef4444', '#3b82f6'];
        ledColors.forEach((c, idx) => {
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.arc(56 + idx * 57, 28, 10, 0, Math.PI * 2);
          ctx.fill();
        });

        // Gear box
        ctx.fillStyle = '#111827';
        ctx.fillRect(204, 52, 104, 118);
        ctx.strokeStyle = '#374151';
        ctx.lineWidth = 2;
        ctx.strokeRect(204, 52, 104, 118);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 84px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('4', 256, 114);

        // Left / Right telemetry
        ctx.textAlign = 'left';
        ctx.fillStyle = '#9ca3af';
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText('SPEED / RPM', 24, 76);
        ctx.fillStyle = accentColor;
        ctx.font = 'bold 34px monospace';
        ctx.fillText(primaryMetric, 24, 118);

        ctx.fillStyle = '#9ca3af';
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText('DELTA / MAP', 330, 76);
        ctx.fillStyle = '#22c55e';
        ctx.font = 'bold 30px monospace';
        ctx.fillText(secondaryMetric, 330, 118);

        ctx.fillStyle = '#e5e7eb';
        ctx.font = 'bold 18px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(title.toUpperCase().slice(0, 32), 256, 214);
      } else {
        // Street / EV infotainment UI
        ctx.fillStyle = '#111827';
        ctx.fillRect(16, 16, 480, 44);
        ctx.fillStyle = accentColor;
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(title.slice(0, 28), 28, 45);

        // Map/telemetry split
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(16, 72, 260, 164);
        ctx.strokeStyle = '#1e293b';
        ctx.strokeRect(16, 72, 260, 164);

        // Route curve
        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(46, 200);
        ctx.bezierCurveTo(100, 120, 170, 190, 240, 100);
        ctx.stroke();

        ctx.fillStyle = '#f4f4f5';
        ctx.font = 'bold 28px monospace';
        ctx.fillText(primaryMetric, 294, 125);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '18px sans-serif';
        ctx.fillText(secondaryMetric, 294, 165);
        ctx.fillStyle = '#22c55e';
        ctx.font = 'bold 16px monospace';
        ctx.fillText(mode === 'ev' ? 'TRACK MODE READY' : 'SPORT+ TELEMETRY', 294, 208);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, [title, primaryMetric, secondaryMetric, accentColor, mode]);

  useEffect(() => {
    return () => texture.dispose();
  }, [texture]);

  return texture;
}
