# ASTRAL IV & Venus in Drafts

This repository houses two connected web applications built on the **Four-Sign Zodiac Archetype Framework** ([docs/Four_Sign_Zodiac_Framework.md](./docs/Four_Sign_Zodiac_Framework.md)), sharing the same modulo-12 geometry, Polite Ambiguity mirrors, Replay message engine, and 5-language localization system (`en`, `pt-BR`, `pt-PT`, `fr`, `es`):

1. **[ASTRAL IV](https://astral-iv.pages.dev/)** — An interactive 3D cosmic reading and planetary exploration app built with **React 19**, **TypeScript**, **Three.js / React Three Fiber**, **Zustand**, and **Vite** (plus a zero-CDN single-file offline edition at `/offline/astral_iv_offline.html`).
2. **[Venus in Drafts](https://venus-in-drafts.pages.dev/)** *(formerly Astral IV Journal; `astral-iv-journal.pages.dev` permanently 301-redirects here)* — A mobile-first, private, **self-guided communication therapy studio** (`journal/` + `public/field-notes/`) built as a static 259-page Vite/TypeScript site with five language editions, optional AI rewrites and a voluntary Casebook poll. No accounts are required.

---

## 1. Venus in Drafts (`https://venus-in-drafts.pages.dev/`)

> *"Say what you truly mean and keep your peace."*

A local-first studio for calming anxious spirals, deciding whether silence is healthier than sending another text, transforming messy third-person notes into one recipient-ready first-person message, holding clean boundaries with self-controlled fallbacks, and repairing trust.

- **Two Homepage Entry Doors + 1-Tap Check-In (`/`):**
  - **Write a clearer message:** Freeform Message Drafter that converts rough third-person notes into sendable first-person drafts while preserving every constraint and keeping private notes separate, with tone/shortening tools and a built-in messy-note sample.
  - **Do I need to reply?:** Structured pause check that validates when putting the phone down is the healthier choice, plus an explicit *"They asked for space"* boundary lock that pauses copying across reloads.
  - **1-Tap Check-In:** Launches instant 2-minute guided sessions (30-sec grounding breath, saying no, stretched too thin, repairing trust).
- **Vesper — Customizable Zero-AI 3D Companion (`journal/avatar.ts`, `avatar-brain.ts`, `avatar-therapy.ts`):**
  - Floating volumetric 3D orb (`sculpted` porcelain portrait or `crystal` sphere; customizable name, skin, hair, aura, coaching tone, and 5-language Web Speech API voice).
  - Swipeable 3D studio deck running all **8 guided therapy modalities** directly inside the speech bubble (30-sec grounding breath, Reply Check, Private Message Drafter with `Base / Soft / Firm / +Ask` tones, Boundary Builder, Trust Repair, Hard-Choice Untangler, 30-sec Rehearsals, and 12 Communication Patterns) with transparent stage headers, *Why:* notes, and *Next you control:* fallbacks.
- **Destinations:**
  - **Boundary & Decision Planner (`/plan/`):** Six structured situations (`own`, `decline`, `capacity` work/Slack boundaries, `chores`, `trust`, `event`) that account for refusal and build a self-controlled backup step.
  - **Practice Casebook (`/casebook/`):** *"The group chat went quiet"*, 30-second *"The Last Locker"* fairness rehearsal, and 13 additional everyday dilemmas.
  - **12 Communication Patterns (`/signs/`, `/signs/<sign>/`, `/#map`):** Interactive drag-to-spin sign wheel and 12 full portraits featuring the **Polite Ambiguity Mirror**, Core / two grounding checks / Exterior breakdowns, 5 real-life situations, and a 30-second branching dilemma.
  - **35 Reflection Guides (`/#archive`), Research (`/research/`), and Credits (`/artwork/`):** Searchable guides with word-for-word scripts and 4-lens workshops, 14 peer-reviewed studies separating research evidence from symbolic sign pairings, and centralized non-AI photography credits (`171` SHA-256-verified assets).
- **Visual System & Mobile Ergonomics:** Sculpted Dark Glass and Luminous Soft Light themes with an orbital ball switch (`#theme-toggle`), Venetian shell-and-pearl medallion mark (`journal/venus.svg`), carved diverse human portraits inside 3D botanical portals (`journal/print-art.mjs`), solid opaque mobile bottom dock, and touch/mouse swipe-and-drag gestures. See [journal/PRODUCT.md](./journal/PRODUCT.md), [journal/DESIGN.md](./journal/DESIGN.md), [journal/LANGUAGES.md](./journal/LANGUAGES.md), and [journal/audio/README.md](./journal/audio/README.md).

---

## 2. ASTRAL IV 3D Reading (`https://astral-iv.pages.dev/`)

Enter a birthday (Month & Day) to glide automatically across the four connected worlds of the **Four-Sign Zodiac Archetype Framework**:

1. **Inner drive (Core)** — Your birth-date sign (private motivation and rhythm)
2. **Outward Style (Exterior, +4 Steps / +120°)** — Same elemental family, your genuine outward presence and natural gift
3. **Balance (±3 Steps / ±90°)** — Two opposing signs offering grounded checks to steady judgment
4. **Whole Map** — Complete 12-world solar system blueprint, Governing Principle, and Tempo Flip
5. **In practice** — Outward-sign exercise, two checks, concrete action, Replay & Polite Ambiguity workspace, and direct links into Venus in Drafts

### Explore the worlds

Open the **World atlas** to visit any of the twelve consensus planetary realms, **Avatar** to customize your Traveler, or **Compare** to inspect two birthdays side by side (including texting cross-wires without compatibility scores). Reading mode (`?mode=reading`) keeps all chapters, atlas guides, and comparisons accessible without WebGL. **Hide HUD** (`H`) clears the display for flight/surface exploration; press `Escape` or **Show HUD** to restore menus.

- **Keyboard & mouse:** Drag to orbit camera; choose **Explore freely** for camera-relative `WASD` movement, `E` to enter/land, `R` to return to orbit, and `F` to toggle walking and flying.
- **Touch:** **Explore freely** exposes a floating left-thumb movement stick, open-scene camera drag, and right-side flight/ground controls.

---

## Run Locally

Use the Node.js version in `.node-version` (`Node 20.19+` or `Node 22.12+`):

```bash
npm ci
npm run dev
```

For Venus in Drafts locally:

```bash
npm run build:journal
node scripts/check-journal-locales.mjs
npm run preview:journal
```

## Scripts

- `npm run dev` — Start the local Vite dev server for Astral IV (`http://localhost:5173`)
- `npm run build` — Type-check (`tsc -b`), build Astral IV to `dist/`, and stage `/offline/astral_iv_offline.html`
- `npm run preview` — Preview the production `dist/` Astral IV build locally
- `npm run build:journal` — Type-check (`tsconfig.journal.json`) and build all 259 Venus in Drafts pages into `dist-journal/`
- `npm run preview:journal` — Preview the production `dist-journal/` Venus in Drafts build locally
- `node scripts/check-journal-locales.mjs` — Verify all 259 pages, 276 assets, and the `180,000 B` gzip budget per translated locale
- `npm run audio` — Local editorial CLI for the optional listening edition (see [journal/audio/README.md](./journal/audio/README.md))
- `npm run lint` — Run Oxlint checks across the codebase
- `npm test` — Run all `69` tests across `10` suites in `tests/` (date math, reading flows, Replay/drafter, planner refusal fallbacks, Vesper 8-modality studio, editorial parity, artwork SHA-256 provenance, and 5-language orthography)

## Deploy

Run `npm ci`, `npm test`, `npm run lint`, and the target build (`npm run build` or `npm run build:journal`) before deploying.

- **Astral IV (Cloudflare Pages & Workers):**

```sh
npx wrangler pages deploy dist --project-name=astral-iv --branch=main
npx wrangler deploy --config wrangler.worker.jsonc --dry-run
npx wrangler deploy --config wrangler.worker.jsonc
```

- **Venus in Drafts (Cloudflare Pages) & legacy redirect (`astral-iv-journal` → `venus-in-drafts` HTTP 301):**

```sh
npm run build:journal
node scripts/check-journal-locales.mjs
# Include the Pages Function and its AI and KV bindings. See journal-cloud/README.md.
cd journal-cloud
npx wrangler pages deploy --branch=main
cd ..
npx wrangler pages deploy cloudflare/astral-iv-journal-redirect --project-name=astral-iv-journal --branch=main
```

Set the optional `JOURNAL_CASEBOOK_URL` (HTTPS) before `npm run build:journal` to include an external workbook purchase link; when unset, the free Casebook remains complete and the checkout section is omitted.

## Project Structure

```text
astral-iv/
├── README.md                            # Monorepo overview, scripts, and Cloudflare deploy commands
├── RESOURCES.md                         # Full dependency, CC0 3D model, shader, font, and photography provenance
├── docs/Four_Sign_Zodiac_Framework.md   # Core four-sign framework specification
├── cloudflare/
│   ├── astral-iv-journal-redirect/      # Permanent 301 redirect from legacy astral-iv-journal.pages.dev
│   └── runtime-worker.mjs               # Workers static-asset routing helper
├── journal/                             # Venus in Drafts self-guided communication therapy studio
│   ├── PRODUCT.md / DESIGN.md / LANGUAGES.md
│   ├── avatar.ts / avatar-brain.ts / avatar-therapy.ts   # Vesper preset 3D companion & 8 therapy modalities
│   ├── conversation.ts / reply.ts / planner.ts / compare.ts / studio.ts / client.ts / browse.ts
│   ├── edition.mjs / photo-edition.mjs / portraits.mjs / planner.mjs / atlas.mjs / library.mjs / evidence.mjs
│   ├── print-art.mjs / venus.svg / venus.css / styles.css
│   ├── paintings/credits.json           # 171 SHA-256-verified non-AI photography & art entries
│   └── audio/README.md                  # Optional local listening-edition pipeline
├── public/
│   ├── field-notes/                     # Authored base HTML sources staged into dist-journal/
│   ├── fonts/                           # Self-hosted OFL fonts
│   └── models/                          # CC0-derived 3D Traveler GLB models
├── scripts/                             # Build staging (stage-journal.mjs, journal-locales.mjs, check-journal-locales.mjs, audio/)
├── src/
│   ├── audio/ / avatar/ / circle/ / config/ / framework/ / scene/ / store/ / ui/
│   ├── replay.ts / locale.ts            # Shared Replay engine & 5-language runtime
│   └── translations/{pt-PT,pt-BR,fr,es}.json  # 7,720 synchronized shared translation keys per locale
├── standalone/astral_iv_offline.html    # Zero-CDN single-file offline Astral IV edition
└── tests/                               # 10 Node test suites (69 passing checks)
```

See [RESOURCES.md](./RESOURCES.md) for the complete inventory of runtime libraries, exact versions, licenses, upstream CC0 3D character sources, procedural shaders, fonts, photography credits, and build tools.
