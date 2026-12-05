# Detty December — Gingerbread Lagos

An interactive low-poly 3D gingerbread diorama of a Lagos street at Christmas, where "snow" is harmattan haze. Built with Three.js, Vite, and TypeScript using **procedural geometry only** — no external 3D models.

![Gingerbread Lagos](screenshots/noon.png)

## 🎄 Live Demo

**GitHub Pages:** [https://bennytimz.github.io/gingerbread-lagos/](https://bennytimz.github.io/gingerbread-lagos/)

**Auto-start guided tour:** [https://bennytimz.github.io/gingerbread-lagos/?tour=1](https://bennytimz.github.io/gingerbread-lagos/?tour=1)

---

## 🎮 Controls

| Key / Action | Description |
|--------------|-------------|
| **1** | Harmattan Noon mood |
| **2** | Lagos Sunset mood |
| **3** | Detty December Night mood |
| **T** | Toggle guided camera tour |
| **Click buildings** | Toggle building lights on/off + sparkle burst |
| **Mouse drag** | Orbit camera around scene |
| **Mouse wheel** | Zoom in/out (5–80 units) |
| **H** | Toggle HUD visibility |

### URL Parameters

| Parameter | Value | Description |
|-----------|-------|-------------|
| `tour` | `1` | Auto-start guided tour on load |

Example: `https://bennytimz.github.io/gingerbread-lagos/?tour=1`

---

## 🌅 Moods

### 1. Harmattan Noon (`1`)
Golden harmattan haze fills the air. Warm directional sunlight, subtle particle dust, windows softly lit.
![Noon](screenshots/noon.png)

### 2. Lagos Sunset (`2`)
Dramatic orange-pink sky, long shadows, windows glowing warmer as day winds down.
![Sunset](screenshots/sunset.png)

### 3. Detty December Night (`3`)
Deep blue night sky, harmattan haze settles, windows blazing with festive glow, street lamps on.
![Night](screenshots/night.png)

**Smooth 2.5-second transitions** between all moods with interpolated lighting, fog, sky color, and particle systems.

---

## 🏗️ Architecture

### Scene Composition
- **Buildings** (`src/scene/buildings.ts`): 6 procedural building types — compound house, church, face-me building, mama put stall, street signs, palm trees
- **Street Life** (`src/scene/street.ts`): Danfo buses (2), okadas (3), keke napeps (2), pedestrians (8), market stalls, traffic cones, speed bumps
- **Atmosphere** (`src/scene/atmosphere.ts`): 3 mood configs, 500-particle harmattan haze system, dynamic lights with shadows

### Interaction Systems (`src/interaction/`)
- **Controls** (`controls.ts`): OrbitControls with damping, zoom limits (5–80), polar angle limits
- **HUD** (`hud.ts`): Mood buttons, tour toggle, FPS counter, keyboard hints
- **Tour** (`tour.ts`): 6-waypoint guided camera flight with mood sync, 45-second loop
- **Clicks** (`clicks.ts`): Raycast detection, building light toggle, sparkle burst particles

---

## 🛠️ Tech Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| **Three.js** | r158+ | 3D rendering, scenes, lights, materials |
| **Vite** | 5.x | Dev server, production build |
| **TypeScript** | 5.x | Type safety, module system |
| **OrbitControls** | Built-in | Camera navigation |
| **gh-pages** | 6.x | GitHub Pages deployment |
| **ESBuild** | via Vite | Fast minification |

**No external 3D assets** — all geometry is procedural (BoxGeometry, CylinderGeometry, ConeGeometry, SphereGeometry, TorusGeometry, custom BufferGeometry).

---

## 📦 Build & Run

### Prerequisites
- Node.js 18+
- npm 9+

### Development
```bash
npm install
npm run dev
```
Opens at `http://localhost:5173` with hot reload.

### Production Build
```bash
npm run build
```
Outputs to `dist/` with base path `/gingerbread-lagos/` configured for GitHub Pages.

### Preview Production Build
```bash
npm run preview
```

---

## 🚀 Deploy to GitHub Pages

### Automatic (Recommended)
Push to `main` branch — GitHub Actions workflow (`.github/workflows/deploy.yml`) builds and deploys to `gh-pages` branch automatically.

### Manual
```bash
npm run deploy
```
Uses `gh-pages` package to push `dist/` to `gh-pages` branch.

### Workflow Details
- **Trigger:** Push to `main`
- **Build:** `npm ci && npm run build`
- **Deploy:** Upload `dist/` artifact → Deploy to GitHub Pages
- **URL:** `https://bennytimz.github.io/gingerbread-lagos/`

---

## 📁 Project Structure

```
gingerbread-lagos/
├── .github/workflows/deploy.yml   # GitHub Actions auto-deploy
├── dist/                          # Production build (generated)
├── screenshots/                   # Mood screenshots (1280x720)
│   ├── noon.png
│   ├── sunset.png
│   └── night.png
├── public/                        # Static assets (index.html)
├── src/
│   ├── main.ts                    # Entry point, render loop, mood system
│   ├── scene/
│   │   ├── index.ts               # Scene composition orchestrator
│   │   ├── buildings.ts           # 6 procedural building types
│   │   ├── street.ts              # Street life: vehicles, people, props
│   │   └── atmosphere.ts          # 3 moods, lights, harmattan particles
│   ├── interaction/
│   │   ├── controls.ts            # OrbitControls wrapper
│   │   ├── hud.ts                 # HUD UI + keyboard handling
│   │   ├── tour.ts                # Guided camera tour (6 waypoints)
│   │   └── clicks.ts              # Raycast click + sparkle bursts
│   └── utils/
│       ├── geometry.ts            # Procedural geometry helpers
│       ├── materials.ts           # Gumdrop, icing, haze materials
│       └── types.ts               # Shared TypeScript interfaces
├── index.html                     # Entry HTML (in public/)
├── package.json
├── tsconfig.json
├── vite.config.ts                 # Base path: /gingerbread-lagos/
└── README.md
```

---

## 🎨 Design Notes

### Color Palette
- **Gingerbread base:** `#8B5A2B` (dark) / `#D29A5E` (light)
- **Icing white:** `#FFF8F0`
- **Gumdrop accents:** `#E84C3D` (red), `#F4D35E` (yellow), `#4CAF50` (green), `#FF6B35` (orange)
- **Harmattan haze:** `#D4A843` (noon), `#F28C28` (sunset)
- **Night sky:** `#0D1B2A`

### Performance Targets
- **60 FPS** on 5-year-old hardware (integrated graphics)
- **< 500 KB** gzipped JS bundle
- **~2,500 triangles** total scene geometry
- **500 particles** for haze system

---

## 📄 License

MIT License — feel free to remix for your own festive dioramas!

---

## 🙏 Credits

Built for **Detty December** — celebrating Lagos at Christmas where the harmattan brings its own kind of snow.

Three.js • Vite • TypeScript • Procedural Geometry
