# Venus in Drafts

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Thoughtful, astrology-literate readers—often arriving late at night after an awkward pause, a cancelled plan, an unfair split, or an over-accommodating "sure, no worries!"—who replay conversations, soften their boundaries, and want calm, private clarity without being pushed to send more words.

## Product Purpose

Help readers decide whether to reply, draft what they mean, and notice recurring patterns in how they communicate. Keep the first draft local. Explain uncertainty and invite review of dates, questions, offers and limits. A pause or unsent message can be a complete outcome.

## Positioning

Venus in Drafts (*"Say what you truly mean and keep your peace"*) is a self-guided communication journal built on Astral IV's four-sign framework. Unlike writing assistants that generate longer messages, Venus in Drafts treats silence as a first-class healthy outcome and separates private intention, real constraints, and visible wording. The first draft runs locally. Readers may explicitly submit a reviewed excerpt for a second version via Cloudflare Workers AI. The separate private note is excluded. No account is required.

## Continuity and trust

A reader can choose a sign, bring a real situation into a portrait, consider how someone might respond and optionally return to record what happened. The sign prompts invite reflection. They are not clinical assessments. Never promise a permanent reduction in anxiety.

Check-ins keep the latest 24 sets of choices and timestamps in this browser. Silence and unsent messages are excluded from comparisons of how a message landed. Saving the draft itself is a separate choice with a 24-hour availability window. Nothing in the check-in is sent to the rewrite service.

## Operating Context

- **Homepage Check-In & Two Doors (`/`):** Opens directly into two primary actions—**"Write a clearer message"** (freeform Message Drafter that converts rough third-person notes into first-person sendable replies, keeps private notes separate, and offers tone/shortening controls) and **"Do I need to reply?"** (fast decision check validating when pausing is healthier)—paired with a 1-tap **"What’s weighing on you right now?"** check-in launching immediate 2-minute sessions (30-sec grounding breath, saying no, stretched too thin, repairing trust).
- **Vesper — Preset 3D Guided Studio (`journal/avatar.ts`, `avatar-brain.ts`, `avatar-therapy.ts`):** A customizable floating 3D orb companion (bottom-right) that runs all **8 guided reflection activities** inside its speech bubble via a swipeable 3D card deck—no external AI, 100% hand-authored across all 5 languages, with transparent stage headers, *Why:* rationales, inline editable drafts (`Base / Soft / Firm / +Ask`), *Next you control:* fallback notes, and optional localized Web Speech API read-aloud:
  1. 30-sec Breath & somatic grounding (4 steps)
  2. Do I need to reply? (2 steps)
  3. Clarify a message (private note-to-draft editor)
  4. Set a boundary (2 steps + refusal fallback)
  5. Repair trust (3 steps + private space-respecting mode)
  6. Untangle a hard choice (3 steps + self-controlled backup)
  7. 30-sec interactive rehearsals (5 cases including The Last Locker)
  8. 12 communication patterns (Polite Ambiguity Mirrors & birthday lookup)
- **Boundary & Decision Planner (`/plan/`):** Six structured situations (`own`, `decline`, `capacity` for work/Slack boundaries, `chores`, `trust`, `event`). Accounts for pushback/refusal and builds both an editable reply and a self-controlled fallback step.
- **Practice Casebook (`/casebook/`):** Interactive *"The group chat went quiet"* opener, 30-second *"The Last Locker"* fairness rehearsal, and 13 additional everyday dilemmas.
- **12 Communication Patterns (`/signs/`, `/signs/<sign>/`, `/#map`):** Interactive spinning sign wheel and twelve full portraits featuring the **Polite Ambiguity Mirror** (polite text vs. private motive vs. outside reading vs. cleaner rewrite), Core / two grounding checks (Balance) / Exterior breakdowns, 5 real-life situations, and a 30-second interactive branching dilemma.
- **Reflection Guides & Research (`/#archive`, `/research/`, `/artwork/`):** 35 searchable guides with word-for-word scripts and 4-lens message workshops; 14 peer-reviewed communication studies separating empirical evidence from symbolic sign pairings; and a single centralized photography/artwork credits gallery at `/artwork/`.

## Capabilities and Constraints

- Mobile-first TypeScript + Vite static studio (`259` built pages, `276` assets) with an optional rewrite endpoint and a voluntary price-interest poll. See journal-cloud/README.md for the data flow. No reply is delivered to its recipient by the app.
- Full 5-language parity: **English** (`en`), **Brazilian Portuguese** (`pt-BR`, `você`), **European Portuguese** (`pt-PT`, 1945 pre-AO90 orthography + `tu`), **French** (`fr`, `tu` + curly `’` + non-breaking spaces before `?`/`:`), and **Spanish** (`es`, `tú`), verified by automated tests and a `180,000 B` gzip ceiling per translated page.
- Explicit space-respect boundary lock: whenever a user selects *"They asked for space"*, copy actions stay locked across tabs/reloads to honor the boundary while private reflection remains available.
- Birth signs serve strictly as reflective communication lenses (`Core` motive, two `Balance` grounding checks, `Exterior` outward landing)—never predictive claims or excuses for harm.

## Brand Commitments

- Keep **Venus in Drafts** unchanged across languages; pair the title-case Instrument Serif wordmark with the sculpted cloisonné Venetian scallop shell-and-pearl medallion (`journal/venus.svg`).
- Use **only non-AI, credited, racially diverse contemporary human photography** with zero duplicated imagery across sections and all source links consolidated on `/artwork/`.
- Label optional AI use in plain language. Use zero 4-point sparkles, zero pulsing status dots, zero emoji UI chrome, and zero preachy disclaimers—keep copy calm, grounded, and emotionally clear.
- Give friendship, family, work, roommates, money, and group chats the same emotional care as dating.

## Evidence on Hand

- `/research/` links directly to 14 peer-reviewed studies covering text tone, irony, guilt-free refusals, listening, apologies, follow-through, and the empirical limits of astrology.
- `/casebook/` demonstrates reasoning shifts through concrete rehearsals (*The group chat went quiet*, *The Last Locker*, and 13 follow-on cases).
- `/artwork/` catalogs all `171` SHA-256-verified visual assets with creator names, licenses, and original source links.
- Verified with `69 / 69` automated tests (`tests/*.test.mjs`), Impeccable `detect` (0 anti-patterns across core routes, portraits, and articles), Impeccable `measure align`, and live desktop/mobile Playwright audits across Light and Dark themes.

## Product Principles

- **Permission to stop:** Not every pause needs a reply; helping someone put the phone down is as valuable as helping them write.
- **Faithful transformation:** Preserve the user's real dates, limits, and voice—never pass raw third-person notes off as ready-to-send text and never invent commitments.
- **Transparent guidance:** Explain what is happening, why a prompt works, and what the user still controls if the other person declines or stays silent.
- **App-grade ergonomics:** Prioritize touch/mouse swipe-and-drag gestures, immediate previews, readable mobile proportions, and calm Dark Glass and Light themes over walls of buttons.

## Accessibility & Inclusion

- Full keyboard navigation, visible offset focus rings, proper `h1 → h2 → h3` heading outlines across articles and portraits, `aria-current` navigation, and `prefers-reduced-motion` support.
- WCAG AA contrast (≥4.5:1 body, ≥3:1 large text) audited across both sculpted Dark Glass and Luminous Light themes, including selected radios, toggles, and active tabs.
- Solid opaque mobile bottom dock (`.app-tab-bar`) preventing scroll bleed, generous tap targets, and wrap-safe multilingual labels down to `360px` viewports.
