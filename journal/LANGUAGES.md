# Language editions

English is the source language. Both **Venus in Drafts** (`venus-in-drafts.pages.dev`), the **Astral IV** 3D reading app (`astral-iv.pages.dev`), and the downloadable offline reading share the four core dictionaries in `src/translations/` (`pt-PT.json`, `pt-BR.json`, `fr.json`, `es.json` — currently `7,720` synchronized keys each), augmented at build time for Venus in Drafts by inline 5-language editorial tables in `journal/*.json` (`photo-edition.json`, `everyday.json`, `reader.json`, `fieldwork.json`, `evidence.json`, `reply-check.json`, `decision-words.json`, `case-index.json`, `essays.json`, `moments.json`, `situations.json`, `reading-scenes.json`, `reading-ui.json`, `exercise-phrases.json`, `practice-drafts.json`, `photo-context.json`, `exterior-life.json`, `transitions.json`, `replay-lines.json`).

Use the language menu, or open any page with `?lang=pt-PT`, `?lang=pt-BR`, `?lang=fr`, `?lang=es`, or `?lang=en`. Place the query before any `#` fragment. The selector persists on this device under `astral.language`, and cross-origin links between hosted Astral IV and Venus in Drafts pages preserve `?lang=`.

## Regional conventions (enforced in tests)

- **European Portuguese (`pt-PT`):** Strictly follows 1945 pre-AO90 orthography (*acção*, *objectivo*, *projecto*, *equipa*, *directamente*, *interactivo*, *facto*, *Gémeos*, *Balança*, *Caranguejo*, *Carneiro*) and warm informal second-person **`tu`** register.
- **Brazilian Portuguese (`pt-BR`):** Post-AO90 orthography (*ação*, *objetivo*, *projeto*, *equipe*, *diretamente*, *interativo*, *fato*, *Gêmeos*, *Libra*, *Câncer*, *Áries*) and **`você`** register.
- **French (`fr`):** Warm informal **`tu`** register, curly typographic apostrophes (`’`), guillemets (`« … »`), and non-breaking spaces (`\u00A0`) before `?`, `:`, and `;` so punctuation never orphans onto a new line on narrow mobile screens.
- **Spanish (`es`):** Warm informal **`tú`** register with natural conversational phrasing and full inverted punctuation (`¿…`, `¡…`).

## Vesper 5-language preset engine

**Vesper**, the zero-AI customizable 3D companion (`journal/avatar.ts`, `journal/avatar-brain.ts`, `journal/avatar-therapy.ts`), speaks all five hand-selected languages natively without calling any external model or translation service:

- All 8 guided therapy modalities, session deck cards (`STUDIO_DECK`), UI labels (`STUDIO_UI`), tone explainers, stage headers, *Why:* notes, and *Next you control:* fallbacks use compact inline 5-language `L5` tuples (`[en, pt-PT, pt-BR, fr, es]`) or shared `t()` keys.
- Natural browser Web Speech API voice ranking selects localized voices matching the active app language, and birthday/sign parsing recognizes month and sign names across all 5 languages (including accented and ASCII-folded spellings).

## Editing and review

- Keep English sign identifiers, `<option>` values, and URL routes stable; translate only user-facing labels.
- Use complete English strings as dictionary keys (collapsing internal whitespace) and add matching entries to all four `src/translations/*.json` files—or update the corresponding 5-column array when the string lives in `journal/*.json`.
- For composed headings containing sign names (such as `Your two grounding checks:` + sign `<span>`s), wrap static segments and sign names in separate `<span>` elements rather than duplicating 12 per-sign dictionary keys. Prune obsolete keys whenever copy is replaced so locale payloads stay lean.
- For exported or user-entered text, call `t()` on authored template fragments before interpolating personal text, and mark user-written nodes with `translate="no"` and `data-personal`. Never store personal drafts in translation dictionaries.
- Run `npm test` (including `tests/languages.test.mjs`, which verifies key parity, zero MT artifacts/corrupt glyphs, and regional orthography), `npm run build:journal`, `node scripts/check-journal-locales.mjs`, and `npm run build`. Verify portraits, sign search with accents, birthday lookup, Vesper sessions, drafts, clipboard copy, and reloads in every language.

## Journal delivery & gzip budget

The 3D app and offline reader use `src/translationBundles.ts`; Venus in Drafts stages `journal/translationBundles.ts` in its place. English comes directly from the HTML document. The other four editions fetch a shared UI bundle, the active page bundle, and—on interactive pages—a practice bundle, all content-hashed for immutable caching and preloaded in `<head>`. Keep locale preference order synchronized across `scripts/journal-locales.mjs`, `src/locale.ts`, and `journal/client.ts`.

After every journal build, run `node scripts/check-journal-locales.mjs`. It validates all `259` generated pages and `276` assets against the strict **`180,000 B` gzip budget** per translated page (current ceiling headroom: `fr ~178.9 kB`, `pt-PT ~176.0 kB`, `es ~175.9 kB`, `pt-BR ~173.6 kB`).
