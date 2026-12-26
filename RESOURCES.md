# ASTRAL IV & Venus in Drafts — Resources, Dependencies & Asset Provenance

This document inventories **every resource, software library, 3D model, curated photograph, font, shader/audio technique, specification, and development tool** used to build **ASTRAL IV** (the React + TypeScript + Three.js 3D application and zero-CDN standalone offline HTML build) and **Venus in Drafts** (the companion self-guided communication therapy studio in `journal/`).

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
| `playwright-core` | `1.64.1` | `1.64.1` | Apache-2.0 | Headless browser verification & visual QA automation | https://playwright.dev/ |
| `@breezystack/lamejs` | `1.2.7` | `1.2.7` | LGPL-3.0 | Local offline MP3 encoding for the optional listening edition CLI (`scripts/audio/`; never bundled into browser clients) | https://github.com/breezystack/lamejs |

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

## 6. Typography, Icons, Photography & Venus in Drafts Assets

### A. Self-Hosted Typography & Icons

| Resource | Usage | Source / License |
| :--- | :--- | :--- |
| **Instrument Serif** | Venus in Drafts display headings & wordmark (`journal/type/`) | **SIL Open Font License 1.1 (OFL-1.1)** |
| **DM Sans** | Venus in Drafts UI controls, forms, check-ins, and Vesper dialogue (`journal/type/`) | **SIL Open Font License 1.1 (OFL-1.1)** |
| **Fahkwang** | Astral IV wordmark, openings, world names, and landings | [SIL Open Font License 1.1](public/fonts/fahkwang-OFL.txt) |
| **Radley** | Long-form reading prose across Astral IV and Venus in Drafts | [SIL Open Font License 1.1](public/fonts/radley-OFL.txt) |
| **Barlow Condensed** | Astral IV navigation, flight actions, and field labels | [SIL Open Font License 1.1](public/fonts/barlowcondensed-OFL.txt) |
| **JetBrains Mono** | Eyebrow metadata & structural tags (Astral IV `index.html`) | Google Fonts — **SIL Open Font License 1.1 (OFL-1.1)** |
| **System Font Fallback** | Standalone offline HTML (`standalone/astral_iv_offline.html`) | OS-native serif/sans/monospace stacks (zero network requests / zero CDN) |
| **Lucide Icons** | Astral IV UI icons (`lucide-react` in React; minimal inline `<svg>` in standalone HTML) | Lucide (`lucide.dev`) — **ISC License** |
| **Venus in Drafts Sculpted Mark & Vector System** | `journal/venus.svg`, generated `favicon.ico`, `journal/print-art.mjs` (3D botanical cutout portals, enamel sign seals, two-tone desk/studio icons), and `journal/avatar.ts` (Vesper volumetric 3D orb) | Original authored vector artwork (zero emoji chrome, zero AI sparkles) |
| **Astral IV Mark** | `public/favicon.svg` (browser tab icon) | Original Astral IV artwork |
| **Vite Template Scaffold Files** | `public/icons.svg` and `src/assets/{hero.png,react.svg,vite.svg}` (unused Vite template files) | Vite React-TS starter template — **MIT License** |

### B. Curated Non-AI Photography & Artwork (`journal/paintings/`)

- **171 credited visual entries** tracked with SHA-256 file integrity hashes in `journal/paintings/credits.json` and verified on every build (`scripts/stage-journal.mjs`) and test run (`tests/journal-editorial.test.mjs`).
- Comprises contemporary, racially diverse, **non-AI human photography** (Unsplash License, Pexels License, and Creative Commons attributions) processed into unique, non-duplicated cutouts and editorial thumbnails across `/`, `/plan/`, `/signs/`, `/signs/<sign>/`, `/casebook/`, `/research/`, and all 35 guides, alongside map/sky illustrations.
- All creator names, licenses, and original source links are consolidated cleanly on `/artwork/` rather than stamped onto individual photographs.

### C. Localized Dictionaries & Zero-AI Guided Studio

- **5 hand-maintained editions** (`en`, `pt-BR`, `pt-PT` 1945 pre-AO90 orthography, `fr`, `es`) spanning `7,720` shared keys in `src/translations/*.json`, inline 5-language editorial banks in `journal/*.json`, and Vesper's 8 preset therapy modalities in `journal/avatar-therapy.ts` / `journal/avatar-brain.ts` (browser-native Web Speech API synthesis; zero runtime AI calls).

---

## 7. Offline Build, Asset Pipeline & QA Tools Used During Development

These tools were used during development and asset compilation and are **not required at runtime** to run `npm install && npm run dev`:

- **Python 3.12 (`3.12.16`)**, **NumPy**, **Pillow (PIL)**, and **libwebp (`cwebp 1.3.2`)** — Used in the offline avatar compiler scripts to parse MakeHuman `.obj`/`.mhclo`/`.target.gz` and VRoid `.vrm` files, retarget the 38-bone skeleton, repaint celestial couture RGBA masks, compress WebP textures, and export the four `.glb` models plus the gzipped base64 pack for the standalone offline HTML build.
- **Playwright (`playwright-core 1.64.1`) + Headless Chrome** — Used for automated desktop (`1440×900`) and Retina mobile (`360×780 @ 2x`) visual, contrast, overflow, i18n, and zero-error verification across both Astral IV and Venus in Drafts, paired with Impeccable (`detect` / `measure align`).
- **Look-Dev Concept Exploration** — Early visual direction explorations were referenced during shader look-dev (not bundled in application code or runtime assets).

---

## 8. License Summary

- **Codebase, Shaders & Vector Art:** Custom-authored for ASTRAL IV and Venus in Drafts.
- **Third-Party Runtime Packages:** Exclusively permissive open-source licenses (**MIT**, **ISC**, **Zlib**, **Apache-2.0**). The optional offline MP3 CLI dev dependency (`@breezystack/lamejs`, LGPL-3.0) runs only during local editorial audio encoding and is never shipped in client bundles.
- **Fonts:** **SIL Open Font License 1.1 (OFL-1.1)**. The built offline edition embeds the faces and notices.
- **Curated Photography (`journal/paintings/`):** Credited non-AI contemporary photography (Unsplash License, Pexels License, CC BY / public domain) with SHA-256 verification and centralized attributions at `/artwork/`.
- **3D Character Base Assets (Public Repository & Offline Edition):** **100% CC0 1.0 Public Domain** (MakeHuman/MPFB2 CC0 packs and VRoid official CC0 samples). Optional hosted Cinema Mocap character packs (Adobe Mixamo, royalty-free for hosted games under Adobe's Mixamo Terms) are compiled exclusively at build time into non-downloadable in-app `.apak` runtime bundles and are excluded from the public repository and offline download.
- **Runtime Copyleft / Non-Commercial Restrictions:** None.
