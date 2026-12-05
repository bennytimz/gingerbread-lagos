# Gingerbread Lagos — Design Blueprint

## Overview
Interactive low-poly 3D gingerbread diorama of a Lagos street at Christmas, where "snow" is harmattan haze. Built with Three.js + Vite + TypeScript.

## Layout
- **Street**: Single road running horizontally (Z-axis), ~40 units long
- **Left side (North)**: Yoruba compound house with courtyard, then church with bell tower
- **Right side (South)**: Face-me-I-face-you two-storey building, mama-put food stall
- **Road center**: Yellow danfo bus looping, palm trees along edges
- **Street sign**: "Detty December Close" at one end
- **Camera**: Orbit controls, starting position looking down the street

## Color Palette
| Element | Hex | Usage |
|---------|-----|-------|
| Gingerbread dark | #5D3A1A | Building walls, structural beams |
| Gingerbread medium | #8B5E3C | Roof bases, window frames |
| Gingerbread light | #C19A6B | Highlights, courtyard floors |
| Icing white | #F5F0E8 | Trim, snow/haze accents |
| Gumdrop red | #E84C3D | Roof accents, church roof |
| Gumdrop green | #3DA85C | Roof accents, palm fronds |
| Gumdrop yellow | #F4D35E | Window glow, danfo bus, street lights |
| Gumdrop orange | #F28C28 | Harmattan haze, sunset |
| Gumdrop pink | #E8A5C8 | Sunset sky |
| Night sky | #0D1B2A | Night mood background |
| Harmattan gold | #D4A843 | Noon haze, warm highlights |

## Scope Boundaries
- **Geometry ONLY**: BoxGeometry, CylinderGeometry, ConeGeometry, SphereGeometry (tiny)
- **No external assets**: All materials, textures, models generated in code
- **Target**: 60fps on normal laptop (integrated graphics)
- **Particle count**: ~500 harmattan haze particles max
- **No post-processing**: Keep render pipeline simple
- **No physics**: Simple animation loops only

## Agent Handoff Points

### Builder A — Buildings
- Yoruba compound house: courtyard (box), rooms around (boxes), icing trim on edges
- Church: main nave (box), bell tower (cylinder + cone), Christmas lights on roof edge
- Face-me-I-face-you: two floors (boxes), corridor, balcony railings (thin boxes)
- All: gumdrop roof cones, glowing candy windows (emissive materials)

### Builder B — Street Life
- Danfo bus: box body, cylinder wheels, yellow + black stripes, loop animation on road
- Mama-put stall: box counter, cone candy umbrella, glowing pots
- Palm trees: cylinder trunk (candy-cane striped), cone fronds (green)
- Street sign: pole (cylinder), sign board (box) with text texture
- Tiny people: simple capsule shapes walking on sidewalk

### Builder C — Atmosphere
- Harmattan haze: particle system (Points), gold/orange colors, slow drift
- Three lighting moods (switchable):
  1. **Harmattan Noon**: Hazy gold directional light, warm ambient, fog
  2. **Lagos Sunset**: Orange-pink directional low angle, stronger fog, window glows on
  3. **Detty December Night**: Dark sky, string lights on buildings, glowing windows, fireworks particles
- Smooth transitions between moods (2-3 seconds)

### Builder D — Interaction + HUD
- OrbitControls: orbit, zoom, pan (disabled pan)
- Click building → toggle lights + sparkle burst (tiny particles)
- Mood buttons: 3 buttons for the 3 moods
- **T key / Tour button**: 75-second guided camera tour
  - Passes every landmark
  - Cycles all 3 moods during tour
- HUD: Dark semi-transparent overlay
  - Title: "Detty December — Gingerbread Lagos"
  - Footer: "Built with Factory Workstreams for #Guildmas"
- URL mode: `?tour=1` auto-starts tour, hides HUD

### Publisher — Deploy & Docs
- README with concept, agent split, controls, screenshots
- 3 screenshots (one per mood) via Playwright
- GitHub repo: `bennytimz/gingerbread-lagos`
- Deploy to GitHub Pages
- Report live URL

## Technical Stack
- **Three.js r158+** (ES modules)
- **Vite 5+** for dev/build
- **TypeScript 5+** strict mode
- **No external model loaders** — all geometry procedural
- **gh-pages** or GitHub Actions for deploy

## File Structure (Target)
```
gingerbread-lagos/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── src/
│   ├── main.ts              # Entry, scene setup, render loop
│   ├── scene/
│   │   ├── buildings.ts     # Builder A exports
│   │   ├── street.ts        # Builder B exports
│   │   ├── atmosphere.ts    # Builder C exports
│   │   └── index.ts         # Scene composition
│   ├── interaction/
│   │   ├── controls.ts      # OrbitControls wrapper
│   │   ├── hud.ts           # HUD + mood buttons
│   │   ├── tour.ts          # 75-second guided tour
│   │   └── clicks.ts        # Raycast click handling
│   ├── utils/
│   │   ├── materials.ts     # Shared material factory
│   │   ├── geometry.ts      # Helper geometry functions
│   │   └── colors.ts        # Palette constants
│   └── types.ts             # Shared types
└── public/
    └── vite.svg
```

## Commit Strategy
Each builder commits their module + scene integration. Publisher commits README, screenshots, deploy config.

---
*This blueprint is the single source of truth. Agents should reference it and not deviate without orchestrator approval.*
