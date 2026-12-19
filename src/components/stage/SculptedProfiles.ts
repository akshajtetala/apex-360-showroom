import * as THREE from 'three';

/**
 * Creates a smooth, beveled 3D automotive side-profile extruded along X
 * and centered at x = 0. Front of car faces +Z, rear faces -Z.
 */
export function createSideProfileGeometry(
  points: Array<[number, number]>,
  width: number,
  bevelSize = 0.06,
  bevelThickness = 0.08
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);

  for (let i = 1; i < points.length; i++) {
    const [z, y] = points[i];
    const [prevZ, prevY] = points[i - 1];
    const midZ = (prevZ + z) / 2;
    const midY = (prevY + y) / 2;
    shape.quadraticCurveTo(prevZ, prevY, midZ, midY);
  }
  const last = points[points.length - 1];
  shape.lineTo(last[0], last[1]);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize,
    bevelThickness,
    curveSegments: 24,
  });

  // ExtrudeGeometry extrudes along +Z from 2D (x, y).
  // Rotate so 2D X -> +Z (car length) and extrusion depth -> X (car width, centered).
  geom.rotateY(-Math.PI / 2);
  geom.translate(width / 2, 0, 0);
  geom.computeVertexNormals();
  return geom;
}

/**
 * Creates a sculpted Formula 1 monocoque + nose + engine cover side profile.
 */
export function createF1MonocoqueGeometry(): THREE.ExtrudeGeometry {
  const profile: Array<[number, number]> = [
    [-1.95, 0.14], // rear diffuser exit
    [-1.85, 0.42], // rear crash structure
    [-1.15, 0.68], // engine cover slope
    [-0.35, 0.86], // airbox roll hoop
    [0.05, 0.82],  // behind cockpit
    [0.18, 0.56],  // cockpit rim
    [0.75, 0.54],  // forward bulkhead
    [1.35, 0.42],  // front suspension bulkhead
    [2.15, 0.22],  // sculpted nose slope
    [2.52, 0.15],  // nose tip
    [2.48, 0.11],  // nose underside
    [1.2, 0.11],   // front floor
    [-1.95, 0.11], // flat floor
  ];
  return createSideProfileGeometry(profile, 0.48, 0.05, 0.07);
}

/**
 * Creates a sculpted NASCAR Next Gen Cup stock car silhouette.
 */
export function createNascarBodyGeometry(): THREE.ExtrudeGeometry {
  const profile: Array<[number, number]> = [
    [-2.35, 0.22], // rear bumper bottom
    [-2.38, 0.68], // rear decklid edge
    [-1.85, 0.72], // trunk
    [-1.25, 1.02], // fastback rear window
    [-0.55, 1.24], // roof rear
    [0.35, 1.24],  // roof front
    [0.98, 0.82],  // windshield base
    [1.75, 0.74],  // hood
    [2.32, 0.58],  // nose
    [2.38, 0.18],  // front valence
    [2.1, 0.14],   // splitter underside
    [-2.35, 0.16], // rocker sill
  ];
  return createSideProfileGeometry(profile, 1.72, 0.07, 0.11);
}

/**
 * Creates a sculpted Le Mans Prototype (LMDh / Hypercar) central tub & canopy.
 */
export function createPrototypeBodyGeometry(): THREE.ExtrudeGeometry {
  const profile: Array<[number, number]> = [
    [-2.25, 0.16],
    [-2.28, 0.46],
    [-1.4, 0.54],
    [-0.55, 0.92], // engine bay / snorkel
    [0.25, 0.94],  // teardrop canopy peak
    [0.95, 0.62],  // sloped windshield
    [1.65, 0.48],  // low nose
    [2.32, 0.22],  // front splitter lip
    [2.28, 0.12],
    [-2.25, 0.12],
  ];
  return createSideProfileGeometry(profile, 1.12, 0.06, 0.09);
}

/**
 * Creates a sleek sculpted Supercar / GT3 mid-engine wedge silhouette.
 */
export function createSupercarBodyGeometry(): THREE.ExtrudeGeometry {
  const profile: Array<[number, number]> = [
    [-2.22, 0.22], // rear diffuser top
    [-2.26, 0.58], // rear deck
    [-1.45, 0.66], // engine cover
    [-0.75, 0.98], // fastback buttress
    [0.12, 1.06],  // roof peak
    [0.92, 0.64],  // raked windshield
    [1.72, 0.52],  // front fenders/hood
    [2.28, 0.24],  // front aero nose
    [2.22, 0.14],  // front splitter
    [-2.22, 0.14], // flat underbody
  ];
  return createSideProfileGeometry(profile, 1.74, 0.07, 0.1);
}

/**
 * Creates a balanced Front-Engine Sports Car / Grand Tourer silhouette.
 */
export function createSportsCarBodyGeometry(): THREE.ExtrudeGeometry {
  const profile: Array<[number, number]> = [
    [-2.18, 0.22],
    [-2.22, 0.64], // rear haunch
    [-1.55, 0.72], // short deck
    [-0.85, 1.08], // rear glass
    [-0.1, 1.12],  // roof apex
    [0.65, 0.72],  // windshield base
    [1.62, 0.66],  // long sculpted hood
    [2.22, 0.36],  // grille nose
    [2.18, 0.16],
    [-2.18, 0.16],
  ];
  return createSideProfileGeometry(profile, 1.7, 0.07, 0.1);
}

/**
 * Creates an aerodynamic Electric Fastback Sedan silhouette.
 */
export function createElectricFastbackGeometry(): THREE.ExtrudeGeometry {
  const profile: Array<[number, number]> = [
    [-2.28, 0.24],
    [-2.32, 0.68],
    [-1.6, 0.86],  // fastback tail
    [-0.7, 1.18],  // panoramic roof rear
    [0.25, 1.2],   // roof peak
    [1.05, 0.78],  // forward-cab windshield
    [1.82, 0.64],  // low aero hood
    [2.32, 0.34],  // flush nose
    [2.26, 0.17],
    [-2.28, 0.17],
  ];
  return createSideProfileGeometry(profile, 1.76, 0.07, 0.11);
}

/**
 * Creates a rugged Performance / Off-Road SUV silhouette.
 */
export function createSuvBodyGeometry(): THREE.ExtrudeGeometry {
  const profile: Array<[number, number]> = [
    [-2.22, 0.38], // high departure angle
    [-2.28, 0.96], // tailgate
    [-2.05, 1.56], // upright D-pillar
    [-0.5, 1.64],  // flat roof
    [0.85, 1.6],   // roof header
    [1.35, 1.04],  // upright windshield
    [2.15, 0.96],  // high hood
    [2.24, 0.52],  // bumper
    [2.05, 0.34],  // skid plate approach
    [-2.22, 0.34],
  ];
  return createSideProfileGeometry(profile, 1.78, 0.07, 0.1);
}

/**
 * Creates a smooth curved Titanium Halo tube for Formula 1.
 */
export function createF1HaloTubeGeometry(): THREE.TubeGeometry {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.27, 0.62, -0.04),
    new THREE.Vector3(-0.26, 0.79, 0.28),
    new THREE.Vector3(0, 0.82, 0.52),
    new THREE.Vector3(0.26, 0.79, 0.28),
    new THREE.Vector3(0.27, 0.62, -0.04),
  ]);
  return new THREE.TubeGeometry(curve, 32, 0.028, 12, false);
}
