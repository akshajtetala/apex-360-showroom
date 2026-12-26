# Apex Archive — 3D Motorsport & Production Vehicle Studio

A flagship 3D vehicle showroom built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, **Framer Motion**, and **Three.js** (`@react-three/fiber` + `@react-three/drei`).

Opens on a calm editorial **Start Page** before loading WebGL. All **33 verified real-world `.glb` models** (zero concepts, zero fictional builds, zero external texture URIs) live locally in `public/models/` with offline Draco and Meshopt decompression.

## Highlights

- **33 Real Production & Motorsport `.glb` Cars** across `F1` (6), `WEC / LMH` (3), `GT3 & DTM` (2), `WRC / RALLY` (4), `HYPERCAR` (6), and `TRACK HOMOLOGATED` (12).
- **Authentic Liveries by Default**: Original UV textures, sponsors, and decals load untouched. Clicking a custom paint swatch overrides only the car's bodywork material (preserving glass, carbon fiber, tires, chrome, brakes, and interiors), with one-click **Orig** restore.
- **Fixed 360° Cockpit / Onboard Views**: Double-sided interior materials (`THREE.DoubleSide`), softened glass opacity inside cabins, cockpit fill bounce light, and a collision-free first-person look-around camera.
- **Interactive Studio Controls**:
  - **H-Pattern Gear-Stick Slider** (6-speed paginated gate for browsing the entire garage)
  - **Braking Speed-Streak Transitions** tinted to the active car's accent color
  - **Speedometer Gauge** (`-120°` to `+120°` needle synced with `MPH / KM/H`)
  - **One Detail Per Chapter** camera zooms (`Showroom`, `Front / Lights`, `Engine / Aero`, `Diffuser / Wing`, `Wheels / Brakes`, `Cockpit`)
  - **0–60 mph Launch Preview & Comparison Modal** (head-to-head acceleration, top speed, horsepower, power-to-weight)
  - **Light / Dark Studio Theme Toggle** (persisted in `localStorage`, smoothly cross-fading UI + 3D cyclorama lighting with **zero `.glb` reload**)
  - **Custom `.GLB` Uploader** with metadata form (Series, Name, 0–60 mph, Top Speed, HP)

## Missing Series Drop-In Checklist

No verified CC-BY `.glb` assets were available for these series in our source set — drop them in anytime via **Upload .GLB**:
- **NASCAR Cup Series**: Chevrolet Camaro ZL1 / Toyota Camry XSE / Ford Mustang Dark Horse
- **INDYCAR Series**: Dallara IR-18 Honda / Chevrolet
- **Formula E (Gen3)**: Jaguar I-Type 6 / Porsche 99X Electric

## Development

```bash
npm install
npm run dev
npm run build
```

> *Fan project, not linked to the brands. Performance figures are reference estimates. 3D models are licensed under CC BY / MIT via Sketchfab, Three.js, and GitHub contributors.*
