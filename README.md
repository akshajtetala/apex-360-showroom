# Apex 360 Showroom — Motorsport 3D Configurator

A flagship, full-viewport 3D motorsport configurator built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, and **Three.js** (`@react-three/fiber` + `@react-three/drei`).

## Highlights

- **Real `.glb` 3D Rendering & Offline Draco Decompression**: Uses `useGLTF` with local Draco decoders (`public/draco/`) and the official Three.js `ferrari.glb` (`public/models/ferrari.glb`) for zero-CORS high-detail rendering with a live loading progress bar.
- **Dynamic Bodywork Paint & Material Finishes**: Traverses loaded `.glb` meshes (`scene.traverse`) to dynamically update body paint color, metallic flake, and clearcoat gloss (`Gloss`, `Metallic`, `Matte`, `Carbon`) while keeping glass, carbon fiber, tires, wheels, brakes, and interior leather intact.
- **Custom `.GLB` Drop-In Studio**: Drag and drop or use **Upload .GLB** to inspect custom Formula 1, NASCAR, or GT3 `.glb` / `.gltf` models directly inside the studio stage.
- **Strictly Motorsport-Only 26-Car Lineup (`src/data/cars.ts`)**:
  - **Formula 1 (8)**: Red Bull RB20, Ferrari SF-24, Mercedes-AMG F1 W15, McLaren MCL38, Aston Martin AMR24, Williams FW46, Alpine A524, Visa Cash App RB VCARB 01.
  - **NASCAR Cup Series (8)**: Hendrick #24, Joe Gibbs #11, Team Penske #12, 23XI #45, Trackhouse #1, RFK #6, Stewart-Haas #4, RCR #8.
  - **Endurance & Hypercar (5)**: Ferrari 499P, Porsche 963 LMDh, Aston Martin Valkyrie AMR Pro, Mazda 787B, Pagani Zonda R.
  - **GT3 & Track (5)**: Lamborghini Huracán GT3 EVO2, Porsche 911 GT3 R (992), Corvette Z06 GT3.R, Ford Mustang GT3, McLaren Senna GTR.
- **Live Telemetry & `MPH / KM/H` Conversion**: Real-time unit switcher converting `Top Speed` and `0–60 mph` / `0–100 km/h` acceleration with tabular numerals.
- **Full-Viewport Frosted-Glass UI**: `100vw × 100vh` canvas with collapsible vehicle browser drawer, collapsible telemetry/spec card, clickable 3D cockpit hotspots, smooth damped camera transitions (`Exterior 360°`, `Front 3/4`, `Rear 3/4`, `Wheel / Aero`, `Cockpit 360°`), and studio lighting toggle.

## Local Development

```bash
npm install
npm run dev
npm run build
```

## Live Demo

https://akshajtetala.github.io/apex-360-showroom/
