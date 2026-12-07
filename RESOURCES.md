# ASTRAL IV — Resources, Dependencies & Asset Provenance

This document inventories **every resource, software library, 3D model, font, shader/audio technique, specification, and development tool** used to build **ASTRAL IV** (both the modular React + TypeScript + Three.js codebase in this archive and the companion zero-CDN standalone offline HTML build).

---

## 1. Core Domain & Conceptual Specification

| Resource | Location | Origin / Ownership | Role in Build |
| :--- | :--- | :--- | :--- |
| **Four-Sign Zodiac Archetype Framework** | `docs/Four_Sign_Zodiac_Framework.md` | User-authored custom specification | Defines the modulo-12 four-sign geometry (`Core n`, `Exterior (n + 4) mod 12`, `Internals (n + 3) & (n + 9) mod 12`), verbatim Exterior `sells` propositions, modality inversions, Fixed-exterior business-mindedness preference, Libra decisive-disagreement priority, and ethical/non-deterministic boundaries. |

---

## 2. Runtime Libraries (`dependencies` in `package.json`)

Exact versions resolved in `package-lock.json` and verified in `node_modules`:

| Package | Spec | Installed | License | Role | Homepage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `react` | `^19.3.1` | `19.3.1` | MIT | UI component runtime | https://react.dev/ |
| `react-dom` | `^19.3.1` | `19.3.1` | MIT | Browser DOM renderer | https://react.dev/ |
| `three` | `^0.187.0` | `0.187.0` | MIT | WebGL 3D engine, glTF/GLB loader, shaders & math | https://threejs.org/ |
| `@react-three/fiber` | `^9.8.2` | `9.8.2` | MIT | React renderer for Three.js | https://github.com/pmndrs/react-three-fiber |
| `@react-three/drei` | `^10.7.9` | `10.7.9` | MIT | `OrbitControls` and R3F scene helpers | https://github.com/pmndrs/drei |
| `@react-three/postprocessing` | `^3.2.2` | `3.2.2` | MIT | React wrapper for HDR Bloom / Vignette | https://github.com/pmndrs/react-postprocessing |
| `postprocessing` | `^6.39.6` | `6.39.6` | Zlib | Multi-pass HDR bloom & composite pipeline | https://github.com/pmndrs/postprocessing |
| `zustand` | `^5.1.0` | `5.1.0` | MIT | Single-spine story & comparison state store | https://github.com/pmndrs/zustand |
| `lucide-react` | `^1.83.0` | `1.83.0` | ISC | Clean vector UI icons | https://lucide.dev |
| `@types/three` | `^0.187.0` | `0.187.0` | MIT | TypeScript definitions for Three.js | https://github.com/DefinitelyTyped/DefinitelyTyped |

---

## 3. Build, Type-Checking & Linting Toolchain (`devDependencies`)

Built and verified with **Node.js `v22.23.5`** and **npm `12.2.2`**.

| Package | Spec | Installed | License | Role | Homepage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `vite` | `^8.4.0` | `8.4.0` | MIT | Dev server & production bundler | https://vite.dev |
| `@vitejs/plugin-react` | `^6.3.0` | `6.3.0` | MIT | React JSX/Fast Refresh integration for Vite | https://github.com/vitejs/vite-plugin-react |
| `typescript` | `~7.0.2` | `7.0.2` | Apache-2.0 | Static type checker (`tsc -b`) | https://www.typescriptlang.org/ |
| `oxlint` | `^1.94.0` | `1.95.0` | MIT | Fast static linter (`npm run lint`) | https://oxc.rs/docs/guide/usage/linter |
| `@types/react` | `^19.3.0` | `19.3.3` | MIT | React TypeScript definitions | https://github.com/DefinitelyTyped/DefinitelyTyped |
| `@types/react-dom` | `^19.3.0` | `19.3.0` | MIT | React DOM TypeScript definitions | https://github.com/DefinitelyTyped/DefinitelyTyped |
| `@types/node` | `^26.6.6` | `26.6.11` | MIT | Node.js TypeScript definitions | https://github.com/DefinitelyTyped/DefinitelyTyped |

---

## 4. 3D Character Models & Upstream CC0 Asset Provenance (`public/models/`)

All four `.glb` (glTF 2.0 binary) character models in `public/models/` were compiled from **100% CC0 1.0 Public Domain** base meshes, retargeted onto a unified 38-bone ASTRAL IV skeleton, and repainted procedurally with recolorable celestial couture RGBA masks and WebP textures.

### A. Celestial Realist Models (Active Default in the Guided Reading)

- **`public/models/astral_realist_f.glb`** (2.82 MB, 11 meshes, 49 nodes, 1 skin)
- **`public/models/astral_realist_m.glb`** (3.38 MB, 11 meshes, 49 nodes, 1 skin)

| Upstream Source | Assets Used | Author / Copyright Holder at CC0 Release | License |
| :--- | :--- | :--- | :--- |
| **MakeHuman / MPFB2 (`hm08`)** | Adult anatomical base mesh, Male/Female body morphs, `game_engine` skeleton & bone weights, and MPFB2 global facial anthropometry targets (blended African, Asian, Caucasian universal skin relief & 6 heritage morphs) | MakeHuman Community / MPFB2 (`makehumancommunity.org`) | **CC0 1.0 Public Domain** |
| **MakeHuman System Assets Pack** (`system_assets_cc0.zip`) | High-poly realistic eyes, eyebrows, eyelashes, boots (`shoes03`), and 5 hairstyles (`short02`, `long01`, `short04`, `afro01` coils, `bob01`) | Data Collection AB, Joel Palmius, Jonas Hauquier (explicit Sept 2020 CC0 release) | **CC0 1.0 Public Domain** |
| **MakeHuman Community — Dress01** (`dress01_cc0.zip`) | Grecian halter gown (`toigo_halter_dress_knee_length`), repainted with celestial silk/embroidery/metallic masks | MRT (`makehumancommunity.org`) | **CC0 1.0 Public Domain** |
| **MakeHuman Community — Suits02** (`suits02_cc0.zip`) | Tunic, trousers, and boots (`rehmanpolanski_viking_tunic`, `rehmanpolanski_viking_pants`, `rehmanpolanski_viking_boots`), repainted with celestial couture masks | Rehman Polanski (`makehuman.org`) | **CC0 1.0 Public Domain** |

### B. Stylized Astral Models (Bundled Secondary Style)

- **`public/models/astral_traveler.glb`** (4.00 MB, 19 meshes, 57 nodes, 1 skin)
- **`public/models/astral_traveler_m.glb`** (3.09 MB, 17 meshes, 55 nodes, 1 skin)

| Upstream Source | Embedded VRM Title & Permissions | Assets Used | License |
| :--- | :--- | :--- | :--- |
| **VRoid Studio Official CC0 Sample Models** | `Victoria Rubin` (`allowedUserName: Everyone`, `commercialUssageName: Allow`, `licenseName: CC0`) | Feminine stylized base body, face, gown, and flowing hair | **CC0 1.0 Public Domain** |
| **VRoid Studio Official CC0 Sample Models** | `HairSample_Male` (`commercialUssageName: Allow`, `licenseName: CC0`) | Masculine stylized base body and garments | **CC0 1.0 Public Domain** |
| **VRoid Studio Official CC0 Sample Models** | `Vita`, `Darkness Shibu`, `Sendagaya Shino` (`commercialUssageName: Allow`, `licenseName: CC0`) | Alternate shared stylized hair meshes (swept, bob, long straight) | **CC0 1.0 Public Domain** |

*(Note: All four files shipped in `public/models/` and the public GitHub repository are 100% CC0 1.0 Public Domain. The hosted live production deployment additionally compiles optional local Mixamo motion-captured character packages from the gitignored `local-assets/mixamo/` directory into app-internal `.apak` runtime bundles served exclusively to the live game client under `/runtime/*`; raw Mixamo files are never committed to Git, never exposed as standalone downloadable `.glb` files, and never embedded in the standalone offline HTML download. Public clones without `local-assets/mixamo/` automatically build and run using the CC0 Celestial Realist default.)*

---

## 5. Custom Procedural Graphics, Shaders & Audio (Zero External Media Files)

Every planet, moon, ring system, star, galaxy, nebula, ribbon, particle wake, and ambient sound is **100% procedurally generated in code**—no third-party planetary textures, skybox images, or audio samples are used.

| Subsystem | Source Files | Technique / Implementation |
| :--- | :--- | :--- |
| **12 Bespoke Planetary Biomes** | `src/scene/shaders/planetUberShader.ts`, `src/scene/components/ZodiacPlanet.tsx` | Custom GLSL ES fragment/vertex uber-shader generating 12 distinct procedural planetary worlds (volcanic basalt, ocean worlds, gas-giant bands, alpine jade biosphere, Venusian cloud decks, ice giants, solar photosphere) with real-time central-star daylight terminators, Rayleigh atmospheres, and procedural cratered moons. |
| **Cassini Planetary Ring Shader** | `src/scene/shaders/ringShader.ts` | Custom GLSL multi-scale icy/silicate ringlet shader with analytical planetary umbra shadow projection and Mie forward scattering. |
| **Deep-Field Milky Way & Nebulae** | `src/scene/shaders/nebulaSkybox.ts`, `src/scene/components/NebulaSkybox.tsx`, `src/scene/components/SpiralGalaxies.tsx`, `src/scene/components/CosmicDustAndStars.tsx` | Custom 8-tap value-noise astrophotography skybox shader, procedural Hubble-style spiral galaxy disks with dust lanes, and spectral starfield/dust point buffers. |
| **Central Star & Four-Sign Geometry** | `src/scene/components/ConvergenceNexus.tsx`, `src/scene/components/ZodiacRing.tsx`, `src/scene/components/CircleConstellation3D.tsx` | Procedural animated G-type central star, brushed-brass armillary rings, Mie corona flare billboard, progressive `+120°` golden / `±90°` violet arcs, and 1-on-1 relational 3D bridges. |
| **Traveler Shading & Silk Physics** | `src/avatar/EtherealAvatar.tsx`, `src/avatar/sculptedAvatarGeometry.ts`, `src/avatar/skinnedAnimeMaterial.ts` | Custom GLSL skin/hair/silk shader, 38-bone procedural zero-G kinematics, real-time Verlet-style Hagoromo celestial silk ribbons, and Canvas2D radial-gradient wake particles. |
| **Ambient Soundscape** | `src/audio/etherealAudio.ts` | Pure browser **Web Audio API** synthesis generating calm element-attuned harmonic drones and lock chimes (no `.mp3`/`.wav` files). |
| **3D Role Badges** | `src/scene/components/ZodiacPlanet.tsx` | Dynamic HTML5 Canvas2D sprite textures drawn at runtime. |

---

## 6. Typography, Icons & Template Files

| Resource | Usage | Source / License |
| :--- | :--- | :--- |
| **Fahkwang** | Wordmark, openings, world names, and landings | [SIL Open Font License 1.1](public/fonts/fahkwang-OFL.txt) |
| **Radley** | Reading titles, book-style prose, and italic exercises | [SIL Open Font License 1.1](public/fonts/radley-OFL.txt) |
| **Barlow Condensed** | Navigation, flight actions, and field labels | [SIL Open Font License 1.1](public/fonts/barlowcondensed-OFL.txt) |
| **JetBrains Mono** | Eyebrow metadata & structural tags (React `index.html`) | Google Fonts — **SIL Open Font License 1.1 (OFL-1.1)** |
| **System Font Fallback** | Standalone offline HTML (`standalone/astral_iv_offline.html`) | OS-native serif/sans/monospace stacks (zero network requests / zero CDN) |
| **Lucide Icons** | UI icons (`lucide-react` in React; minimal inline `<svg>` in standalone HTML) | Lucide (`lucide.dev`) — **ISC License** |
| **Astral IV Mark** | `public/favicon.svg` (browser tab icon) | Astral IV artwork |
| **Vite Template Scaffold Files** | `public/icons.svg` and `src/assets/{hero.png,react.svg,vite.svg}` (unused Vite template files) | Vite React-TS starter template — **MIT License** |

---

## 7. Offline Build, Asset Pipeline & QA Tools Used During Development

These tools were used during development and asset compilation and are **not required at runtime** to run `npm install && npm run dev`:

- **Python 3.12 (`3.12.16`)**, **NumPy**, **Pillow (PIL)**, and **libwebp (`cwebp 1.3.2`)** — Used in the offline avatar compiler scripts to parse MakeHuman `.obj`/`.mhclo`/`.target.gz` and VRoid `.vrm` files, retarget the 38-bone skeleton, repaint celestial couture RGBA masks, compress WebP textures, and export the four `.glb` models plus the gzipped base64 pack for the standalone offline HTML build.
- **Playwright (`1.65.2`) + Headless Chromium (ANGLE SwiftShader WebGL)** — Used for automated desktop (`1280×720`) and Retina mobile (`390×844 @ 2x`) visual and zero-error verification across Welcome, Chapters 1–5, and 1-on-1 Compare Someone.
- **Look-Dev Concept Exploration** — Early visual direction explorations were referenced during shader look-dev (not bundled in application code or runtime assets).

---

## 8. License Summary

- **Codebase & Shaders:** Custom-authored for ASTRAL IV.
- **Third-Party Runtime & Build Packages:** Exclusively permissive open-source licenses (**MIT**, **ISC**, **Zlib**, **Apache-2.0**).
- **Fonts:** **SIL Open Font License 1.1 (OFL-1.1)**. The built offline edition embeds the faces and notices.
- **3D Character Base Assets (Public Repository & Offline Edition):** **100% CC0 1.0 Public Domain** (MakeHuman/MPFB2 CC0 packs and VRoid official CC0 samples). Optional hosted Cinema Mocap character packs (Adobe Mixamo, royalty-free for hosted games under Adobe's Mixamo Terms) are compiled exclusively at build time into non-downloadable in-app `.apak` runtime bundles and are excluded from the public repository and offline download.
- **Copyleft / Non-Commercial Restrictions:** None.
