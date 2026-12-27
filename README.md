# COSMIC — 3D Solar System Explorer
[🌍 Live Demo](https://cosmic-3d-solar-systems.vercel.app/)

An interactive, futuristic 3D Solar System Explorer built with **React**, **Three.js**, **React Three Fiber**, **Drei**, **Tailwind CSS**, and **Lucide React**.

## Features

- **Interactive 3D Solar System**: Glowing animated Sun with Fresnel chromosphere and corona halos, all eight planets (Mercury through Neptune) with custom procedural canvas textures, Earth's rotating cloud layer and orbiting Moon, Saturn's concentric rings with Cassini Division, Uranus's extreme 97.8° axial tilt & faint rings, and an instanced rocky asteroid belt.
- **Deep Space Atmosphere**: Layered starfield combining Drei `<Stars />`, multi-color celestial point stars, and volumetric purple/blue/cyan nebula sprites.
- **Smooth Camera & Exploration**: Full OrbitControls (drag to orbit, scroll/pinch to zoom, right-drag to pan), smooth fly-to focus transitions that continuously track moving planets, and instant camera reset.
- **Telemetry Sidebar & Bottom Dock**: Click any planet, floating label, or bottom dock button to inspect diameter, distance from Sun, orbital period, rotation period, surface temperature, gravity, moons, and key facts.
- **Simulation Controls**: Play/Pause orbital animation, adjustable speed slider (`0.1x` – `5.0x`), toggle orbital paths, toggle planet labels, and keyboard shortcuts (`Space`, `R`, `←`/`→`, `O`, `L`, `Esc`).
- **Responsive Glassmorphism UI**: Optimized layouts for desktop, tablet, and mobile with an animated cosmic loading screen.

## Getting Started

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```
