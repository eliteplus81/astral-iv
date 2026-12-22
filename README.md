# ASTRAL IV — Four-Sign Archetype Reading

An interactive 3D cosmic reading application built with **React 19**, **TypeScript**, **Three.js / React Three Fiber**, **Zustand**, and **Vite**.

Enter a birthday (Month & Day) to glide automatically across the four connected worlds of the **Four-Sign Zodiac Archetype Framework** (`docs/Four_Sign_Zodiac_Framework.md`):

1. **Inner drive** — Your birth-date sign (private motivation and rhythm)
2. **Outward Style (+4 Steps / +120°)** — Same elemental family, your genuine outward presence and natural gift
3. **Balance (±3 Steps / ±90°)** — Two signs that offer different ways to steady your judgment
4. **Whole Map** — Complete 12-world solar system blueprint, Governing Principle, and Tempo Flip
5. **In practice** — An exercise for your outward sign, with two checks, a concrete action, a way to observe the result, and a link to the underlying method

## Run Locally

Use the Node.js version in `.node-version` for local development, GitHub Actions, and hosting builds. The locked toolchain supports Node.js 20.19+ on the Node 20 line, or Node.js 22.12+.

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

**Settings** controls graphics, motion, and space appearance. Balanced 3D is the default. Reading mode keeps the chapters, atlas, and comparison available on devices that struggle with WebGL.

## Explore the worlds

Open the **World atlas** to visit any of the twelve worlds. Use **Avatar** to customize your Traveler or **Compare** to read two birthdays side by side. The reading remains available when WebGL is unavailable. Add `?mode=reading` to start without WebGL. **Enable 3D** is available in reading mode and when the app detects software graphics.

The reading flies to each chapter automatically. Entering a world lands the Traveler and gives a short walk toward its landmark. With reduced motion enabled, the Traveler settles at the landing point.

A personal reading resumes at its saved chapter. **Replay reading** at the end starts again with the same birthday and customization. A sample reading keeps your saved progress intact.

Choose **Hide HUD** (H) for a clear view. Movement and landing controls stay available while exploring. Choose **Show HUD** or press Escape to restore the reading and menus.

- **Keyboard and mouse:** Drag to look around. Choose **Explore freely** to move with WASD, land with E, return to orbit with R, or switch between walking and flying with F.
- **Touch:** **Explore freely** clears the display. Drag in the lower-left movement area to steer with the thumbstick, or drag the open scene to look around. Use the right-side controls to rise, descend, or boost. **Resume reading** returns to your chapter. On phones, open **More actions** to jump to another chapter.

Movement follows the camera on keyboard and touch. On foot, forward follows the view along the ground. In flight, looking up or down changes the direction of forward movement. Turning the Traveler leaves the camera pointed where you aimed it.

## Scripts

- `npm run dev` — Start the local Vite dev server with HMR
- `npm run build` — Type-check (`tsc -b`) and build production bundle to `dist/`
- `npm run preview` — Preview the production `dist/` build locally
- `npm run lint` — Run Oxlint checks across the codebase
- `npm test` — Check date resolution, stored profiles, and the reading and comparison flows

## Deploy

Run `npm ci`, `npm test`, `npm run lint`, and `npm run build` from the project root. The build stages the hosted experience, CC0 local models, optional compiled runtime motion-capture character packs (when `local-assets/mixamo/` is present locally; omitted cleanly in public Git clones so raw third-party assets are never committed or served standalone), and the single-file guided-reading edition at `/offline/astral_iv_offline.html`. Store the source and lockfile in Git. Deploy the generated `dist/` directory.

- **Cloudflare Pages.** For the existing Direct Upload project, publish the generated folder using the command below. For a new Git-integrated project, set the build command to `npm run build` and the output directory to `dist`. [Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/)
- **Cloudflare Workers.** Use the same build command and deploy with the static-assets config. Replace the Worker name in `wrangler.worker.jsonc` if you pick a different name in Cloudflare. [Workers static assets](https://developers.cloudflare.com/workers/static-assets/)

```sh
npm exec --yes --package=wrangler@4.169.0 -- wrangler pages deploy dist --project-name astral-iv --branch main
npm exec --yes --package=wrangler@4.169.0 -- wrangler deploy --config wrangler.worker.jsonc --dry-run
npm exec --yes --package=wrangler@4.169.0 -- wrangler deploy --config wrangler.worker.jsonc
```

[Venus in Drafts](https://venus-in-drafts.pages.dev/) (formerly Astral IV Journal) is a separate Pages project. Its articles are authored under `public/field-notes/` and `journal/`. The Vite build emits a static page for each article and bundles the TypeScript interface in `journal/`. Run `npm run build:journal`, use `npm run preview:journal` to check the build locally, and publish `dist-journal/` independently. The legacy `astral-iv-journal` Pages project redirects permanently (HTTP 301) via `cloudflare/astral-iv-journal-redirect/`.

```sh
npm exec --yes --package=wrangler@4.169.0 -- wrangler pages deploy dist-journal --project-name venus-in-drafts --branch main
npm exec --yes --package=wrangler@4.169.0 -- wrangler pages deploy cloudflare/astral-iv-journal-redirect --project-name astral-iv-journal --branch main
```

Set the optional `JOURNAL_CASEBOOK_URL` to a hosted HTTPS checkout that delivers the casebook before running the Journal build. With no URL, the free case remains available and the purchase link is omitted. Keep the full PDF outside the public directories.

The reading runs in the browser, with the birthday stored on the device. Planetary surface exploration, flight, Avatar Studio, and the twelve sign guides in the World atlas are part of the hosted experience. The built standalone edition includes the guided reading, its sign exercises, comparison, and embedded fonts in a single file. It requires WebGL. Both editions use self-hosted or embedded Fahkwang, Radley, and Barlow Condensed.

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
