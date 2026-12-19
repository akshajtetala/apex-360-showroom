# Apex 360 Showroom

A modern, responsive automotive and motorsport 3D showroom web application built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, and **Three.js** (`@react-three/fiber` and `@react-three/drei`).

## Features

- **60-Vehicle Automotive & Motorsport Database (`src/data/cars.ts`)**:
  - **Formula 1 (8 cars)**: Oracle Red Bull Racing RB20, Ferrari SF-24, Mercedes-AMG F1 W15, McLaren MCL38, Aston Martin AMR24, Williams FW46, Alpine A524, Visa Cash App RB VCARB 01.
  - **NASCAR Cup Series (8 cars)**: Hendrick Motorsports #24 Camaro ZL1, Joe Gibbs Racing #11 Camry XSE, Team Penske #12 Mustang Dark Horse, 23XI Racing #45 Camry XSE, Trackhouse Racing #1 Camaro, RFK Racing #6 Mustang, Stewart-Haas #4 Mustang, Richard Childress Racing #8 Camaro.
  - **Endurance, GT & Track Race Cars (10 cars)**: Porsche 963 LMDh, Ferrari 499P Hypercar, Lamborghini Huracán GT3 EVO2, Porsche 911 GT3 R (992), Corvette Z06 GT3.R, Ford Mustang GT3, Aston Martin Valkyrie AMR Pro, Mazda 787B, McLaren Senna GTR, Pagani Zonda R.
  - **Production Supercars, Sports Cars, Electric & SUVs (34 cars)**: Porsche 911 GT3 RS, Ferrari SF90 Stradale, Lamborghini Revuelto, McLaren 750S, Bugatti Chiron Super Sport, Koenigsegg Jesko Absolut, Pagani Utopia, Tesla Model S Plaid, Lucid Air Sapphire, Porsche Taycan Turbo GT, Rimac Nevera, Rivian R1S, Ford Bronco Raptor, Mercedes-AMG G 63, and more.
- **Real-Time Search & Quick-Filter Category Pills**: Filter across make, model, year, racing series, body style, team, or powertrain.
- **360° Exterior Turntable Stage**: Smooth drag-to-orbit controls, zoom, Auto-Rotate, Reset Camera, studio floor reflections, and live paint/livery swatches across self-contained procedural 3D chassis archetypes (F1 open-wheel, NASCAR stock car, Le Mans prototype, GT3 race car, supercar/sports coupe, EV fastback, and rugged SUV).
- **360° Interior / Cockpit Mode**: Driver's-seat 360-degree drag-to-look-around view that adapts between F1 yoke + titanium halo, NASCAR tubular roll cage + window net + switch panel, GT3 endurance telemetry, and street/EV/SUV cabins with clickable 3D info hotspots.

## Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Type-check and build for production
npm run build

# 4. Preview the production build locally
npm run preview
```

## Tech Stack

- React 18 + TypeScript
- Vite 6
- Tailwind CSS 3
- Three.js + `@react-three/fiber` + `@react-three/drei`
- Lucide React Icons
