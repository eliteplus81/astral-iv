import { readFileSync } from 'node:fs';
const {heading,back,topics,terms} = JSON.parse(readFileSync(new URL('./case-index.json',import.meta.url),'utf8'));
export const caseRows = [heading,back,...terms,...Object.values(topics)];
export const caseIndex = `<details class="book-more case-index"><summary>${heading[0]}</summary>
<nav id="cases">${Object.entries(topics).map(([slug,title]) =>
  `<a href="/casebook/${slug}/">${title[0]}</a>`).join('')}</nav></details>`;
export const practiceHeader = key => topics[key]
  ? `<details class="worked separate-case" id="case-study" hidden><summary>${topics[key][0]}</summary><a href="/casebook/#cases">${back[0]}</a>`
  : '<details class="worked"><summary>Practice this pattern in a second real-life scene</summary>';
