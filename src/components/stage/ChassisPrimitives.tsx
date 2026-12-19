import React, { useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { PaintLivery } from '../../types/car';

export function getFinishProps(livery: PaintLivery) {
  switch (livery.finish) {
    case 'matte':
      return { roughness: 0.58, metalness: 0.28, clearcoat: 0.08, clearcoatRoughness: 0.65 };
    case 'carbon':
      return { roughness: 0.24, metalness: 0.5, clearcoat: 0.92, clearcoatRoughness: 0.12 };
    case 'metallic':
      return { roughness: 0.18, metalness: 0.84, clearcoat: 0.98, clearcoatRoughness: 0.06 };
    case 'gloss':
    default:
      return { roughness: 0.12, metalness: 0.38, clearcoat: 1.0, clearcoatRoughness: 0.04 };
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
  const rimRadius = isOffRoad ? radius * 0.55 : isOpenWheel ? radius * 0.61 : radius * 0.69;
  const spokeAngles = useMemo(() => [0, 1, 2, 3, 4, 5, 6].map((i) => (i * Math.PI * 2) / 7), []);
  const outwardSign = side === 'left' ? 1 : -1;

  // LatheGeometry for realistic rounded tire shoulders
  const tireGeom = useMemo(() => {
    const hw = width * 0.5;
    const pts = [
      new THREE.Vector2(rimRadius * 0.98, -hw * 0.88),
      new THREE.Vector2(radius * 0.92, -hw),
      new THREE.Vector2(radius, -hw * 0.72),
      new THREE.Vector2(radius, hw * 0.72),
      new THREE.Vector2(radius * 0.92, hw),
      new THREE.Vector2(rimRadius * 0.98, hw * 0.88),
    ];
    const geom = new THREE.LatheGeometry(pts, 40);
    geom.rotateZ(Math.PI / 2);
    return geom;
  }, [radius, width, rimRadius]);

  useEffect(() => {
    return () => tireGeom.dispose();
  }, [tireGeom]);

  return (
    <group position={position}>
      {/* Sculpted Tire with Rounded Shoulder */}
      <mesh geometry={tireGeom} castShadow receiveShadow>
        <meshStandardMaterial color={isOffRoad ? '#16181c' : '#0f1014'} roughness={0.82} metalness={0.08} />
      </mesh>

      {/* Open-wheel Pirelli-style sidewall ring */}
      {isOpenWheel && (
        <mesh
          position={[outwardSign * (width * 0.49), 0, 0]}
          rotation={[0, outwardSign > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}
        >
          <ringGeometry args={[radius * 0.72, radius * 0.81, 40]} />
          <meshStandardMaterial color={accentColor} roughness={0.35} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Deep-dish Alloy Rim Barrel */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[rimRadius, rimRadius, width * 0.84, 32]} />
        <meshStandardMaterial color={wheelColor} roughness={0.22} metalness={0.9} />
      </mesh>

      {/* Outer Rim Lip */}
      <mesh position={[outwardSign * (width * 0.4), 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[rimRadius * 0.97, 0.015, 10, 32]} />
        <meshStandardMaterial color="#a1a1aa" roughness={0.18} metalness={0.95} />
      </mesh>

      {/* Y-Spoke Forged Alloy Spokes */}
      {spokeAngles.map((angle, idx) => (
        <group key={idx} rotation={[angle, 0, 0]}>
          <mesh position={[outwardSign * (width * 0.34), rimRadius * 0.46, 0.025]} rotation={[0.18, 0, 0]}>
            <boxGeometry args={[0.028, rimRadius * 0.86, 0.026]} />
            <meshStandardMaterial color={wheelColor === '#09090b' ? '#3f3f46' : wheelColor} roughness={0.2} metalness={0.92} />
          </mesh>
          <mesh position={[outwardSign * (width * 0.34), rimRadius * 0.46, -0.025]} rotation={[-0.18, 0, 0]}>
            <boxGeometry args={[0.028, rimRadius * 0.86, 0.026]} />
            <meshStandardMaterial color={wheelColor === '#09090b' ? '#3f3f46' : wheelColor} roughness={0.2} metalness={0.92} />
          </mesh>
        </group>
      ))}

      {/* Center Lock Nut */}
      <mesh position={[outwardSign * (width * 0.42), 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[rimRadius * 0.21, rimRadius * 0.24, 0.05, 18]} />
        <meshStandardMaterial color={accentColor} roughness={0.25} metalness={0.75} />
      </mesh>

      {/* Carbon-Ceramic Brake Rotor & Painted Caliper */}
      <mesh position={[-outwardSign * (width * 0.08), 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[rimRadius * 0.77, rimRadius * 0.77, 0.028, 32]} />
        <meshStandardMaterial color="#52525b" roughness={0.38} metalness={0.88} />
      </mesh>
      <mesh position={[-outwardSign * (width * 0.06), rimRadius * 0.4, -rimRadius * 0.36]}>
        <boxGeometry args={[0.075, 0.13, 0.095]} />
        <meshStandardMaterial color={accentColor} roughness={0.25} metalness={0.55} />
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
      <meshStandardMaterial map={texture} roughness={0.25} metalness={0.1} polygonOffset polygonOffsetFactor={-1} />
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

      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 4;
      ctx.strokeRect(6, 6, 500, 244);

      if (mode === 'race') {
        const ledColors = ['#22c55e', '#22c55e', '#22c55e', '#eab308', '#eab308', '#ef4444', '#ef4444', '#3b82f6'];
        ledColors.forEach((c, idx) => {
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.arc(56 + idx * 57, 28, 10, 0, Math.PI * 2);
          ctx.fill();
        });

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
        ctx.fillStyle = '#111827';
        ctx.fillRect(16, 16, 480, 44);
        ctx.fillStyle = accentColor;
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(title.slice(0, 28), 28, 45);

        ctx.fillStyle = '#0f172a';
        ctx.fillRect(16, 72, 260, 164);
        ctx.strokeStyle = '#1e293b';
        ctx.strokeRect(16, 72, 260, 164);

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
