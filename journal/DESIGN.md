---
name: Venus in Drafts
description: A sculpted, luminous self-guided communication journal in Light and Dark Glass themes.
colors:
  primary: "#9c1747"
  iris: "#422884"
  paper: "#fcf9ff"
  ink: "#291836"
  cream: "#fffaf2"
  white: "#ffffff"
  dark-bg: "#0e081c"
  dark-surface: "#150d28"
  dark-ink: "#f4eefc"
  gold-foil: "#ffdb9d"
  hover: "#281737"
  focus: "#8b4467"
  field: "#fff2e0"
  field-line: "#4235d8"
  wordmark: "#75163c"
  vermillion: "#591633"
  garden: "#083f3e"
  violet: "#30206a"
  lagoon: "#11395a"
typography:
  display:
    fontFamily: "Instrument, Instrument Serif, Georgia, serif"
    fontSize: "clamp(2.45rem, 6.2vw, 5.4rem)"
    fontWeight: 400
    lineHeight: 0.98
    letterSpacing: "-0.03em"
  body:
    fontFamily: "DM Sans, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.58
  reading:
    fontFamily: "Radley, Georgia, serif"
    fontSize: "1.18rem"
    fontWeight: 400
    lineHeight: 1.66
  action:
    fontFamily: "DM Sans, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 620
    lineHeight: 1.3
rounded:
  field: "10px"
  action: "1rem"
  card: "1.25rem"
spacing:
  field: "0.75rem"
  action: "0.6rem"
components:
  write:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.cream}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
    padding: "0.84rem 0.75rem"
  decide:
    backgroundColor: "{colors.iris}"
    textColor: "{colors.white}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
    padding: "0.84rem 0.75rem"
  action-hover:
    backgroundColor: "{colors.hover}"
    textColor: "{colors.white}"
  planner-input:
    backgroundColor: "{colors.field}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "0.7rem 0.75rem"
  menu:
    textColor: "{colors.ink}"
    padding: "12px 0"
---

# Venus in Drafts — Visual & Interaction System

## Overview

**Creative North Star: "A sculpted, luminous communication studio—never flat, never paperish, with quiet room to write."**

Every screen pairs real, background-removed human portraiture emerging from lush 3D sculpted botanical portals with dimensional tactile controls, calm typography, and app-native swipe/drag interactions. As soon as a user opens a drafting drawer or guided session, decorative media steps aside so her words hold center stage.

**Key Characteristics:**
- Sculpted dimensional depth (soft offset shadows, bevel rims, luminous foil accents) rather than flat 2D paper cards
- Full **Sculpted Dark Glass** and **Luminous Soft Light** dual theme system with a tactile orbital sun/moon ball switch (`#theme-toggle`)
- Racially diverse, non-AI contemporary human photographs carved cleanly out of their backgrounds inside palette-matched 3D botanical portals (`print-art.mjs`), with zero image reuse across sections
- Centralized artwork provenance at `/artwork/` (never cluttering photographs with attached source bars)
- Zero AI indicators (no 4-point `✦` sparkles, no pulsing status dots, no idle floating animations, no decorative `backdrop-filter: blur(...)`) and zero Apple/Unicode emoji UI chrome

## Colors & Dual Theme System

- **Paired Action Anchors:** Cherry (`#9c1747`) invites writing a clearer reply; Iris (`#422884`) invites pausing to check whether a reply is needed. Both carry equal visual weight and sculpted tactile elevation.
- **Four Editorial Press Families:** `vermillion` (`#591633`), `garden` (`#083f3e`), `iris`/`violet` (`#30206a`), and `lagoon` (`#11395a`) anchor the hero plates, destination banners (`/plan/`, `/signs/`, `/casebook/`, `/research/`), sign portraits, and Vesper session deck auras.
- **Sculpted Dark Glass (default dark scheme):** Deep indigo-obsidian canvas (`#0e081c`), layered midnight surfaces (`#150d28`), luminous ivory ink (`#f4eefc`), and warm gold foil (`#ffdb9d`) with ≥4.5:1 body contrast across all cards, forms, and selected states (including *The Last Locker* and planner controls).
- **Luminous Soft Light:** Soft pearl-lavender canvas (`#fcf9ff`) with tinted lilac depth panels, deep plum ink (`#291836`), and crisp surface borders—never muddy gray text on tinted surfaces.
- **Theme Switch (`#theme-toggle`):** Tactile pill track containing a circular orbital ball knob with crisp vector sun and moon glyphs that slides smoothly between Light and Dark modes (`localStorage` key `venus.theme`).

## Typography

- **Instrument Serif** carries display titles, editorial section headings, and the `Venus in Drafts` wordmark (italic `in` marks the brand voice and secondary thoughts). Display headings stay non-italic unless intentionally styled for an emphasis phrase (`<em>`).
- **DM Sans** carries UI controls, guidance notes, check-in pills, forms, and Vesper's speech bubble copy for crisp scannability at mobile widths.
- **Radley** carries sustained long-form reading passages inside essays, sign portraits, and reflection guides, keeping reading measures around `58–68ch`.
- All four faces (`Instrument Serif`, `DM Sans`, `Radley`, `Barlow Condensed`) are self-hosted under `type/` and `../public/fonts/` with preload hints in the head.

## Layout & App-Native Mobile Ergonomics

- **Desktop (`≥840px`):** Two-column cover pairing the headline, value lead, paired action doors, and 4-pill Check-In card beside the interactive 3-plate cutout portrait slideshow, followed by a balanced 3-column Edition Desks grid and collapsible 12-pattern accordion.
- **Mobile (`360px`–`839px`):** Single-column flow keeping headline, lead, cutout medallion + slide selector, both primary buttons, sample trigger, and check-in header framed cleanly above the fold with zero horizontal overflow across all 5 languages.
- **Solid Opaque Mobile Tab Bar (`.app-tab-bar`):** Fixed 5-tab bottom navigation (`Check-in`, `Reply`, `Boundaries`, `Practice`, `Guides`) rendered with a 100% opaque surface (`#fcf9ff` Light / `#150d28` Dark) so scrolled headings never bleed through behind tab labels.
- **The Writing Rule:** Opening the Message Drafter or Reply Checker clears cover artwork out of the user's path and keeps step progress (`Your words` → `Your draft`) immediately legible.

## Elevation, Depth & Custom Artwork (`print-art.mjs`, `venus.svg`)

- **Brand Emblem (`venus.svg` & `favicon.ico`):** A sculpted cloisonné Venetian scallop shell cradling a luminous pearl inside a gilded bevel medallion—distinctive, dimensional, and non-lettermark. Keep `Venus in Drafts` unchanged in every language.
- **Lush 3D Botanical Cutout Portals:** Hero slides and destination banners (`/plan/`, `/signs/`, `/signs/<sign>/`, `/casebook/`, `/research/`) frame carved human portraits inside layered radial orbital flutes, veined lacquer fronds, 3D sculpted blossoms, golden lace filigree, gilded crescents, and luminous pearl beads—strictly zero 4-point star/sparkle glyphs.
- **Consistent Sign Seals & Two-Tone Icons:** Reuses unified enamel sign medallions (`seal(i)`) across `/signs/`, `/signs/<sign>/`, `/#map`, the 12-sign carousel, and library cards, paired with two-tone vector icons across the Edition Desks and Vesper's 8-card studio deck.

## Interactive Surfaces, Gestures & Vesper Avatar (`avatar.ts`)

- **Swipe & Drag Everywhere:** Unified pointer/touch swipe and drag support across the 3-plate hero slideshow, 12-sign pattern carousel, interactive spinning astrolabe wheel (`/#map`), Quick Preview bottom sheet (`#quick-preview`), and Vesper's 8-card therapy deck—always paired with accessible keyboard/button fallbacks.
- **Vesper Volumetric 3D Orb & Speech Bubble:**
  - Floating bottom-right convex glass sphere supporting two customizable 3D forms (`sculpted` multi-lit portrait default, or `crystal` luminous sphere) with customizable name, skin tone, hair style/shade, aura palette, coaching tone, and 5-language voice settings (`localStorage` key `venus.avatar.v2`).
  - Clean anchored speech bubble with unified header (name, inline `step / total` pill, audio/customize/close tools, hairline progress track), swipeable 3D session deck, full-border editorial `Why:` and `Next you control:` callouts (never side-bar accent strips), unified editable draft box with `Base / Soft / Firm / +Ask` tone switcher, and crisp tail clearance above the orb down to `360×640` viewports.

## Do's and Don'ts

### Do
- **Do** keep all photography human, diverse, non-AI, non-duplicated, and credited centrally on `/artwork/`.
- **Do** test both Light and Dark Glass themes, keyboard focus, non-breaking punctuation in French (`\u00A0:` / `\u00A0?`), and wrapping labels down to `360px` in all 5 languages.
- **Do** validate rendered pages with `impeccable detect --no-advisory` (`0` anti-patterns) and `impeccable measure align` (`0` findings) before shipping.

### Don't
- **Don't** add AI indicators (4-point `✦` sparkles, pulsing status dots, neon zero-offset glow halos, idle float animations, or decorative `backdrop-filter: blur`).
- **Don't** attach raw source URLs or license bars directly onto photographs, repeat images across sections, or use Apple/Unicode emojis as UI icons.
- **Don't** fall back to flat paper cards, bare letter monograms, or translucent mobile tab bars that let scrolled copy bleed through.
