# Apex Archive — 3D Vehicle Garage

A minimal 3D vehicle viewer built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, and **Three.js** (`@react-three/fiber` + `@react-three/drei`).

Opens on an editorial **Start Page** before loading any 3D canvas. Every vehicle inside the garage loads its **own distinct `.glb` model** (no duplicate placeholders), stored locally in `public/models/` with offline Draco (`public/draco/`) and Meshopt decoding.

## Included 3D Models (9 Distinct `.glb` Files)

| Vehicle | Class | File | Attribution (MIT) |
| --- | --- | --- | --- |
| 2026 Formula 1 Regulation Concept | Formula 1 | `f1-2026.glb` | `BadCodesGG/interactive-f1` |
| 2022 Formula 1 Ground-Effect Chassis | Formula 1 | `f1-2022.glb` | `BadCodesGG/interactive-f1` |
| Ferrari 458 Italia | GT & Track | `ferrari.glb` | `mrdoob/three.js` |
| Apex Concept GT3 Endurance Coupe | GT & Track | `concept-gt3.glb` | `matt-pulsipher/GT3-revisited` |
| Lamborghini Terzo Millennio | Hypercars | `terzo.glb` | `hunghdvn/car-racing` |
| Lamborghini Centenario LP 770-4 | Hypercars | `centenario.glb` | `hunghdvn/car-racing` |
| Porsche 911 Carrera S | Street Icons | `porsche-carrera.glb` | `hunghdvn/car-racing` |
| Nissan Skyline GT-R (R34) | Street Icons | `r34.glb` | `hunghdvn/car-racing` |
| Nissan Silvia Spec-R (S15) | Street Icons | `s15.glb` | `hunghdvn/car-racing` |

## Features

- **Editorial Start Page** before entering the 3D garage (no WebGL canvas until you click *Enter garage*).
- **Distinct `.glb` model per vehicle** with exact per-model bodywork material targeting (preserving glass, carbon fiber, tires, chrome, brakes, and leather).
- **Working 360° Cockpit / Onboard Cam**: Dedicated first-person look-around controller (no `OrbitControls` clipping), interior fill light, and automatic glass softening inside closed cabins.
- **Custom `.glb` / `.gltf` Upload**: Drag and drop or pick any local model.
- **Live `MPH / KM/H` Spec Conversion** for Top Speed and `0–60 mph` / `0–100 km/h`.

## Development

```bash
npm install
npm run dev
npm run build
```

## Live Demo

https://akshajtetala.github.io/apex-360-showroom/
