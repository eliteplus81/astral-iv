---
name: Venus in Drafts
description: A colourful conversation journal with quiet space to write.
colors:
  primary: "#9c1747"
  iris: "#422884"
  paper: "#fff9ef"
  ink: "#291836"
  cream: "#fffaf2"
  white: "#ffffff"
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
    fontFamily: "Instrument, Georgia, serif"
    fontSize: "clamp(3.65rem, 6.55vw, 6rem)"
    fontWeight: 400
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  body:
    fontFamily: "DM Sans, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  reading:
    fontFamily: "Radley, Georgia, serif"
    fontSize: "1.26rem"
    fontWeight: 400
    lineHeight: 1.68
  action:
    fontFamily: "DM Sans, Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 620
    lineHeight: 1.3
rounded:
  field: "8px"
  action: "1rem"
spacing:
  field: "0.75rem"
  action: "0.6rem"
components:
  write:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.cream}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
    padding: "0.84rem 0.6rem"
  decide:
    backgroundColor: "{colors.iris}"
    textColor: "{colors.white}"
    typography: "{typography.action}"
    rounded: "{rounded.action}"
    padding: "0.84rem 0.6rem"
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

# Venus in Drafts

## Overview

**Creative North Star: "An illustrated journal with room to write"**

A face catches the eye across a cut-paper sky. Fine orbit lines and bursts of colour give each section its own opening. As the reader starts typing, the artwork steps aside and her words take the foreground.

**Key Characteristics:**
- Credited photographs of contemporary life
- Distinct sign emblems and four families of colour
- Warm paper and generous space around questions

## Colors

Cherry invites writing. Iris invites a pause to decide. Both actions carry equal visual weight. Set everyday text in ink on paper. The darker vermillion, garden, violet and lagoon backgrounds anchor article titles and sign portraits. Use the matching pale foil from venus.css for details on those backgrounds.

## Typography

Instrument Serif carries display titles and the wordmark. Italicise “in” and let italic emphasis mark a second thought. DM Sans carries controls and direct questions. Radley slows the pace for sustained reading. The reading token describes a portrait opening. Later paragraphs step down in size.

## Layout

Place art beside the headline on a wide cover. Stack it above the headline on small screens. At 839px and below, move the portrait emblem into the page flow. Keep the main portrait text within 42rem. Allow both action labels to wrap, especially in translation.

**The writing rule.** Opening an editor clears the cover illustration from the reader’s path.

## Elevation & Depth

Layer the cutout, orbital drawing and foreground ink on the cover. A dark wash behind article titles keeps letters legible across a photograph. Elsewhere use flat colour and fine rules to separate sections. Reveal the cover ink only when motion is welcome.

## Shapes

Use circles for signs and orbits. Round opposing corners of Casebook photographs more deeply than the other two. Keep form corners tighter than the paired actions so readers can tell where to type.

## Components

The masthead pairs the sculpted "Folded Pause" enamel-and-brass squircle monogram in venus.svg with the title-case wordmark. Leave half a mark of clear space around standalone uses. Keep the name unchanged in every language. Use illustrated-cover.png for the homepage link preview.

The two opening disclosures share a dark hover state and a visible offset focus ring. Their expanded headings close the task. Planner fields use a warm fill and a fine blue border. Keep the language selector beside Menu and secondary navigation inside it.

**The symbol rule.** Pair each symbol with plain language. The compass introduces decisions and the eye introduces research. Reuse the same sign drawing from print-art.mjs in the library, portraits, role comparisons and interactive diagrams. Keep the instructions below the interactive marks at every width. Keep decorative marks out of the tab order.

Chapter ornaments mark recurring themes. Use intersecting circles for connection, scales for trade-offs, a pen for work or practice, and an envelope for messages. A library photo should help identify the question at thumbnail size. A photo within the reading can illustrate a specific passage.

## Do's and Don'ts

### Do
- **Do** keep artwork credits reachable and preserve the focal point in phone crops.
- **Do** check keyboard focus and long labels in all five languages.

### Don't
- **Don't** use AI imagery, hearts or romantic scenes as a default for emotional life.
- **Don't** stretch the mark, recolour it or place decorative artwork over inputs.
