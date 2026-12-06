# ASTRAL IV — Four-Sign Archetype Reading

An interactive 3D cosmic reading application built with **React 19**, **TypeScript**, **Three.js / React Three Fiber**, **Zustand**, and **Vite**.

Enter a birthday (Month & Day) to glide automatically across the four connected worlds of the **Four-Sign Zodiac Archetype Framework** (`docs/Four_Sign_Zodiac_Framework.md`):

1. **Inner Engine** — Your birth-date sign (private motivation and rhythm)
2. **Outward Style (+4 Steps / +120°)** — Same elemental family, your genuine outward presence and natural gift
3. **Balance Scale (±3 Steps / ±90°)** — Two equal opposite counterweights that keep judgment grounded
4. **Whole Map** — Complete 12-world solar system blueprint, Governing Principle, and Tempo Flip
5. **Living It** — Scrollable personal reading with 4-part flow, growth path, blind spot, practical moment-by-moment guidance, and 1-on-1 **Compare Someone**

## Run Locally

Use the Node.js version in `.node-version` for local development, GitHub Actions, and hosting builds. The locked toolchain supports Node.js 20.19+ on the Node 20 line, or Node.js 22.12+.

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

**Settings** controls graphics, motion, and space appearance. Balanced 3D is the default. Reading mode keeps the chapters, atlas, and comparison available on devices that struggle with WebGL.

## Explore the worlds

Open **12 Planets** to enter any of the twelve themed realms or fly to it from orbit. Use **Avatar Studio** to customize your Traveler and **Compare** to read a second birthday's archetype alongside yours. The reading remains available when WebGL is unavailable. Add `?mode=reading` to open it without starting WebGL. **Enable 3D** is available in reading mode and when the app detects software graphics.

The reading flies to each chapter automatically. Entering a world lands the Traveler and gives a short walk toward its landmark. With reduced motion enabled, the Traveler settles at the landing point.

A personal reading resumes at its saved chapter. **Replay reading** at the end starts again with the same birthday and customization. A sample reading keeps your saved progress intact.

Choose **Hide HUD** (H) for a clear view. Movement and landing controls stay available while exploring. Choose **Show HUD** or press Escape to restore the reading and menus.

- **Keyboard and mouse:** Drag to look around. Choose **Explore freely** to move with WASD, land with E, return to orbit with R, or switch between walking and flying with F.
- **Touch:** Drag to look around. Choose **Explore freely** to reveal the on-screen movement controls.

## Scripts

- `npm run dev` — Start the local Vite dev server with HMR
- `npm run build` — Type-check (`tsc -b`) and build production bundle to `dist/`
- `npm run preview` — Preview the production `dist/` build locally
- `npm run lint` — Run Oxlint checks across the codebase
- `npm test` — Check date resolution, stored profiles, and the reading and comparison flows

## Deploy

Run `npm ci`, `npm test`, `npm run lint`, and `npm run build` from the project root. The build stages the hosted experience, local models, and the single-file guided-reading edition at `/offline/astral_iv_offline.html`. Store the source and lockfile in Git. Deploy the generated `dist/` directory.

- **Cloudflare Pages.** For the existing Direct Upload project, publish the generated folder using the command below. For a new Git-integrated project, set the build command to `npm run build` and the output directory to `dist`. [Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/)
- **Cloudflare Workers.** Use the same build command and deploy with the static-assets config. Replace the Worker name in `wrangler.worker.jsonc` if you pick a different name in Cloudflare. [Workers static assets](https://developers.cloudflare.com/workers/static-assets/)

```sh
npm exec --yes --package=wrangler@4.169.0 -- wrangler pages deploy dist --project-name astral-iv --branch main
npm exec --yes --package=wrangler@4.169.0 -- wrangler deploy --config wrangler.worker.jsonc --dry-run
npm exec --yes --package=wrangler@4.169.0 -- wrangler deploy --config wrangler.worker.jsonc
```

The reading runs in the browser, with the birthday stored on the device. Planetary surface exploration, flight, and Avatar Studio are part of the hosted experience. The standalone edition keeps the guided reading and comparison in a single file, requires WebGL, and uses system fonts. The hosted app loads its typography from Google Fonts.

## Project Structure

```text
astral-iv/
├── RESOURCES.md                         # Full inventory of libraries, CC0 3D assets, shaders & licenses
├── docs/Four_Sign_Zodiac_Framework.md   # Core four-sign framework specification
├── standalone/astral_iv_offline.html    # Zero-CDN single-file offline version (open directly in browser)
├── public/models/                       # Sculpted 3D Traveler GLB models (CC0-derived)
├── src/
│   ├── audio/                           # Web Audio ambient soundscape
│   ├── avatar/                          # Ethereal Traveler renderer & kinematics
│   ├── circle/                          # 1-on-1 relational bridge analysis
│   ├── config/                          # App metadata & camera/universe scale
│   ├── framework/                       # 12 signs, modulo-12 math & 60 protocols
│   ├── scene/                           # Photorealistic Milky Way, planets & autopilot rig
│   ├── store/                           # Zustand single-spine story state
│   └── ui/                              # Welcome screen & 5-chapter Story HUD
└── vite.config.ts
```

See [RESOURCES.md](./RESOURCES.md) for the complete inventory of runtime libraries, exact versions, licenses, upstream CC0 3D character sources, procedural shaders, fonts, and build tools used to create ASTRAL IV.
