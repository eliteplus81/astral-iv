import { roleContext } from './evidence.mjs';
import { moments, fieldwork, intentions, balanceQuestions, items, exteriorKey } from './reader.mjs';
// The four rotated points use the same angular offsets as the game.
function position(index, radius) {
  const angle = ((index - 3) * Math.PI) / 6;
  return [50 + radius * Math.cos(angle), 50 + radius * Math.sin(angle)];
}

function chart(names) {
  const ticks = Array.from({ length: 120 }, (_, i) => {
    const [x, y] = position(i / 10, i % 10 ? 34.8 : 33.6);
    const [endX, endY] = position(i / 10, 35.5);
    return `<path d="M${x} ${y}L${endX} ${endY}"/>`;
  });
  const points = names.map((name, index) => {
    const [x, y] = position(index, 35.5);
    const [labelX, labelY] = position(index, 43);
    return `<button type="button" class="orbit-node" disabled aria-label="Set ${name} as Core"
      style="left:${x}%;top:${y}%;--dx:${labelX - x}cqi;--dy:${labelY - y}cqi">
      <span>${name}</span></button>`;
  });
  return `<div class="astrolabe" role="group" aria-label="Choose your Core on the zodiac ring">
    <div class="globe"></div>
    <svg aria-hidden="true" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width=".13">
      <circle cx="50" cy="50" r="35.5"/><circle cx="50" cy="50" r="32"/>
      <circle cx="50" cy="50" r="26" stroke-dasharray=".2 1.2"/>
      ${ticks.join('')}
      <g class="chords">
        <path d="M50 14.5 L85.5 50 M50 14.5 L14.5 50" stroke="#95d9f3" stroke-dasharray=".6 .7"/>
        <path d="M50 14.5 L80.744 67.75" stroke="#ffd492"/>
        <path d="M50 18 A32 32 0 0 1 77.713 66" stroke="#ffd492" stroke-width=".38"/>
      </g>
    </svg>${points.join('')}
  </div>`;
}

export function atlas(names, exercises, values, escape) {
  // Indexed by the action illustrated in each article.
  const themes = [
    'taking initiative',
    'what you can sustain',
    'exploring alternatives',
    'care and connection',
    'personal expression',
    'getting the details right',
    'a fair exchange',
    'what lies beneath the surface',
    'possibility',
    'lasting results',
    'how a system works',
    'imagination',
  ];
  return `<section id="map" aria-labelledby="map-title">
    <div class="atlas-top">
      <div class="atlas-intro">
        <a class="return-library view-back" href="/">← Back to check-in</a>
        <h2 id="map-title">Your sign map</h2>
        <p>Pick any sign or drag the wheel—no birth chart required. Each lens compares what you meant privately (Core), what you weigh first (Balance), and how your words sound to others (Exterior).</p>
        <form hidden id="lookup">
          <div class="choose"><label for="core">Starting sign</label>
          <select id="core">${names.map((name) => `<option${name === 'Gemini' ? ' selected' : ''}>${name}</option>`).join('')}</select>
          <div class="map-prompt"><small>A question for you</small><p id="map-question"></p></div>
</div>
          <details class="birthday"><summary>Find it by birthday</summary>
            <p>Month and day stay on this device.</p>
            <div><label>Month<select id="month" required></select></label>
            <label>Day<select id="day" required></select></label>
            <button>Find my sign</button></div><p id="date-result" role="status"></p>
          </details>
        </form>
        <noscript>Gemini example · <a href="/the-twelve-signs/">View every sign</a></noscript>
      </div>
      ${chart(names)}
      <div class="legend" aria-live="polite">
        ${names
          .map(
            (name, i) => `<div data-core="${name}" ${i === 2 ? '' : 'hidden'}>
          <p hidden class="sign-focus">${escape(fieldwork.portraits[i][0])}</p>
          <dl>
            <div><dt>Core · motive</dt><dd>${name}</dd></div>
            <div><dt>Exterior · action</dt><dd>${names[(i + 4) % 12]}</dd></div>
            <div><dt>Balance · two checks</dt><dd>${names[(i + 3) % 6]} &amp; ${names[((i + 3) % 6) + 6]}</dd></div>
          </dl>
          <a class="primary-link" href="#reading?core=${name}">Explore the roles <span>↓</span></a>

        </div>`,
          )
          .join('')}
      </div>
    </div>
    <div class="map-portrait">
      <div class="map-stepper" role="group" aria-label="Twelve sign portraits">
        <button type="button" class="slide-btn" id="map-prev" aria-label="Previous sign">←</button>
        <span class="map-step-count" id="map-step-count" translate="no">03 / 12</span>
        <button type="button" class="slide-btn slide-toggle" id="map-play" data-state="paused" aria-pressed="false" aria-label="Play slideshow"><span class="icon-play" aria-hidden="true"><svg viewBox="0 0 16 16" width="12" height="12" focusable="false"><path d="M4.5 3.2L12.8 8L4.5 12.8Z" fill="currentColor"/></svg></span><span class="icon-pause" aria-hidden="true"><svg viewBox="0 0 16 16" width="12" height="12" focusable="false"><rect x="3.5" y="3" width="3.2" height="10" rx="1" fill="currentColor"/><rect x="9.3" y="3" width="3.2" height="10" rx="1" fill="currentColor"/></svg></span></button>
        <button type="button" class="slide-btn" id="map-next" aria-label="Next sign">→</button>
      </div>
      <span class="map-drag-cue">Drag wheel to spin</span>
      <a id="my-portrait" href="/signs/gemini/">Read my Gemini portrait →</a>
    </div>
    <div id="reading">${names
      .map((core, i) => {
        const e = (i + 4) % 12;
        const item = exercises[e];
        const action = items[exteriorKey(i)][1][0];
        const pace = [
          'You start something privately and give it a steady presence in public.',
          'You hold a firm aim while adapting how you present it.',
          'You weigh several options in private and sound decisive when you speak.',
        ][i % 3];
        return `<div class="reading" data-core="${core}" ${i === 2 ? '' : 'hidden'}>
        <div><h2>${core} to <em>${item.sign}</em></h2>
        ${roleContext(i)}<aside class="map-move"><small>A practical takeaway</small><p>${escape(moments.actions[i][0])}</p></aside>
        <p><b>1 · ${core} Core</b> <span>${intentions[i]}</span></p>
        <details class="map-more"><summary>Why these signs?</summary><p>The signs are symbolic prompts. They can’t tell you what someone thinks or predict how they’ll respond. Check the reading against what was actually said.</p><p>Venus in Drafts uses ${core} as a prompt for ${themes[i]}. That’s why the first question starts there. The two checks bring in ${themes[(i + 3) % 6]} and ${themes[((i + 3) % 6) + 6]}.</p><p>From ${core}, move three places either way for the two Balance checks. Four places forward gives you ${item.sign}, the outward action (Exterior).</p><p><span>${pace}</span> <span>The theme for ${item.sign} is ${values[e].toLowerCase()}.</span></p>
        <a href="/the-tempo-flip/">Explore the change in pace →</a></details></div>
        <div><h3>Two checks before you act</h3><p>Together these questions form Balance. A direct answer from the person involved carries more weight than a guess about what they might want.</p>
        <ul>${[names[(i + 3) % 6], names[((i + 3) % 6) + 6]].map((check, j) => `<li><b>${j + 2} · ${check}</b> <span>${escape(balanceQuestions[(i+3)%6 + j*6])}</span></li>`).join('')}</ul>
        <p><b>4 · ${item.sign} Exterior</b> <span>${action}</span></p>
        <a href="/${item.sign.toLowerCase()}-exterior/#my-message">Try the ${item.sign} exercise →</a></div>
      </div>`;
      })
      .join('')}</div>
  </section>`;
}

export function illustration(route) {
  if (/ledger|120-degree/.test(route)) return 'people';
  if (/quietest/.test(route)) return 'sky';
  if (/dignity/.test(route)) return 'choice';
  if (/chord/.test(route)) return 'open-chord';
  if (/people|connection|disagree|whose-view/.test(route)) return 'people';
  if (/learning|chain|value|initiative/.test(route)) return 'work';
  if (/weighing|refining/.test(route)) return 'choice';
  return 'sky';
}
