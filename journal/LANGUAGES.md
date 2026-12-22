# Language editions

English is the source language. The journal, reading app and downloadable offline reading share the dictionaries in `src/translations`. Use the language menu, or open a page with `?lang=pt-PT`, `?lang=pt-BR`, `?lang=fr`, `?lang=es` or `?lang=en`. Place the query before any # fragment. The menu saves the selection on this device as `astral.language`. Only links between the hosted Astral IV applications carry the preference across origins.

The Portuguese editions have separate wording and sign names. Portugal follows the 1945 orthography used in Best of Africa, including *acção*, *objectivo*, *projecto*, *equipa* and *Gémeos*. Brazil uses *ação*, *objetivo*, *projeto*, *equipe* and *Gêmeos*.

## Editing and review

- Keep English sign identifiers, option values and routes stable. Translate the user-facing name.
- Use complete English text as the dictionary key, collapsing internal whitespace. Add the same key to all four JSON files. Include placeholders, accessible labels, scene outcomes and captions.
- For exported text, call `t` on the author-supplied portions before adding personal data. Mark personal display elements with `translate="no"`. Never store personal answers in these dictionaries.
- The first pass used the OPUS-MT English to Romance languages model locally with editorial overrides. Long readings, grammar around variables, register and regional phrasing still need native review. No translation service runs on the reader’s device.
- Run `npm test`, `npm run build:journal` and `npm run build`. Check a portrait, a sign search with accents, a birthday lookup, a changed plan, the clipboard and a reload in each language. Test the offline file with the network disabled.

## Journal delivery

The game and offline reader use src/translationBundles.ts. The journal stages journal/translationBundles.ts in its place. English comes from the document. The other editions fetch a shared interface dictionary, the current reading and, on pages with exercises, a practice dictionary. Each URL includes a content hash for immutable caching. The active language is preloaded in the document head. Keep the preference order in scripts/journal-locales.mjs aligned with src/locale.ts and the shared-link handler in journal/client.ts.

After building, run `node scripts/check-journal-locales.mjs`. It checks each document and preview against its assets and the 180,000-byte gzip budget per translated page. When adding runtime sentences assembled from fragments, prefer a full literal translation key with placeholders. If a phrase must be assembled, include its pattern in splitTranslations and add a regression assertion. Compare the actual translated activity after opening it, including its accessible labels and copyable output.
