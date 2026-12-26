import { seal } from './print-art.mjs';
import { practiceHeader } from './case-index.mjs';
import { explanation } from './evidence.mjs';
import { readFileSync } from 'node:fs';

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
export const { items, labels, edits } = read('./reader.json');
export const moments = read('./moments.json');
export const situations = read('./situations.json');
export const fieldwork = read('./fieldwork.json');
export const topicLines = key => fieldwork.topics[key].map(row => row[0]);
export const { intentions, balanceQuestions, reflections, exteriorLandings } = read('./role-prompts.json');
const signs = read('../src/framework/signExercises.json').map(s => s.sign);
const topics = {
  'the-four-roles': 'Gemini', 'the-twelve-signs': 'Aquarius',
  'the-tempo-flip': 'Sagittarius', 'connection-and-compatibility': 'Cancer',
  'disagree-without-leaving-it-open': 'Aquarius', 'initiative-and-consistency': 'Aries',
  'learning-and-creative-work': 'Leo', 'the-next-person-in-the-chain': 'Capricorn',
  'the-value-people-can-use': 'Pisces', 'understanding-other-people': 'Cancer',
  'weighing-two-perspectives': 'Libra', 'when-refining-delays-the-decision': 'Virgo',
  'whose-view-is-missing': 'Libra',
};
export const exteriorKey = core => signs[(core+4)%12].toLowerCase() + '-exterior';
export function coreFor(key) {
  const i = signs.findIndex((_, n) => exteriorKey(n) === key);
  const c = i < 0 ? signs.indexOf(topics[key]) : i;
  if (c < 0) throw Error('Missing conversation context ' + key);
  return c;
}
export function checks(i) {
  return [3,9].map(offset => {
    const n = (i+offset)%12;
    return `<div>${seal(n)}<b>${signs[n]}</b><p>${balanceQuestions[n]}</p></div>`;
  }).join('');
}

export function editPair(key) {
  const [before, after] = edits[key];
  const label = key === 'when-refining-delays-the-decision' ? 'Keep this private' : 'Cleaner phrasing';
  return `<div class="word-edit" style="--edit-art:url('/art/${key}.webp')">
    <div class="edit-before"><small>Before</small><p>${before[0]}</p></div>
    <aside class="fact-turn">${moments.frames[key][0]}</aside>
    <div class="edit-after"><small>${label}</small><p>${after[0]}</p></div>
  </div>`;
}

export function writer(i, key = exteriorKey(i), showEdit = false, context, portrait = false) {
  const e = (i+4)%12;
  const [question, alternative] = topicLines(key);
  const paired = key === 'weighing-two-perspectives';
  const facts = key === 'understanding-other-people';
  const goal = paired ? 'What I’d say if I were completely honest' : facts ? 'The meaning I added' : 'What mattered to you that the message left out?';
  const evidence = paired ? 'How I’d say it with care' : facts ? 'Their exact words' : 'What did they say in return, if anything?';
  const label = (role, text) => `<label><span>${text}</span><textarea data-part="${role}" data-personal rows="2" autocomplete="off" maxlength="1400"></textarea></label>`;
  return `<div class="own-reading" id="my-message">
    <h2>Untangle your own message through all 4 lenses</h2>
    <p>Separate what you meant from how your first draft sounded, weigh two grounded checks, and shape a reply you feel good sending.</p>
    ${label('before','What do you remember saying?')}
    <small>${portrait ? 'This reading starts from the sign you chose.' : 'This reading starts from the topic. Use it only if it fits.'}</small>
    <p class="role-title" id="role-0">${seal(i)}<span>Core</span> · <b>${signs[i]}</b></p>
    <p>${context?.motive ?? (showEdit ? question : intentions[i])}</p>
    <details class="another-lens"><summary>Does this interpretation fit?</summary><p>Keep only what fits. Write your own reason instead.</p><a href="/the-twelve-signs/">Try a different perspective</a></details>
    ${label('goal',goal)}
    <p class="role-title" id="role-1">Balance</p>
    <div class="reader-pair">${context ? context.questions.map((q,j) => '<div>'+seal((i+(j?9:3))%12)+'<b>'+signs[(i+(j?9:3))%12]+'</b><p>'+q+'</p></div>').join('') : checks(i)}</div>
    <p>One answer may matter more. A firm limit on time, money or contact can rule out an option you’d otherwise prefer.</p>
    ${label('evidence',evidence)}
    <p class="role-title" id="role-2">${seal(e)}<span>Exterior</span> · <b>${signs[e]}</b></p>
    ${showEdit ? '<p>'+alternative+'</p>' : '<p>'+(context?.reflection ?? items[key][1][0])+'</p>'}
    ${label('after','What do you want to say now?')}
    <div class="compare-words" hidden>
      <h3>Compare the two lines</h3>
      <b>What I said</b><p translate="no" data-personal></p>
      <b>What I’d say now</b><p translate="no" data-personal></p>
      <div hidden><b>${paired || facts ? goal : 'What mattered to me'}</b><p translate="no" data-personal data-reference="goal"></p></div>
      <div hidden><b>${paired || facts ? evidence : 'What I heard back'}</b><p translate="no" data-personal data-reference="evidence"></p></div>
      <p>${context?.reflection ?? question}</p>
    </div>
    <small>Copies your polished reply straight to your clipboard.</small>
    <p>If they asked for space, respect that request. You can finish here with a private draft and no follow-up.</p>
    <div class="write-actions" hidden>
      <label><input type="checkbox" checked> <span>Private for now · copying off</span></label>
      <button type="button" class="leave-here">I’m done without sending</button>
      <p class="finished" role="status" hidden>You can leave it here. Nothing was sent.</p>
      <button type="button" data-space>They asked for space</button>
      <button type="button" class="copy-line" disabled>Copy reply</button>
      <button type="button" class="erase">Erase my draft</button>
      <small role="status"></small>
    </div>
    <small>Stays private in your browser — ready whenever you want to copy.</small>
  </div>`;
}

export function readerEdition(page, key) {
  const i = coreFor(key);
  const title = items[key][0][0];
  const intro = items[key][1][0];
  const sign = key.endsWith('-exterior');
  const prefix = sign ? '<small>'+signs[(i+4)%12] + ' Exterior</small>' : '';
  const old = page.match(/<div class="opening">([\s\S]*?)<div class="reading-tools">/)[1];
  const background = old.replace(/<h1>([\s\S]*?)<\/h1>/, '<h3>$1</h3>');
  const directory = key === 'the-twelve-signs';
  const extra = directory ? '<div id="my-message"><p class="fact-turn">'+moments.frames[key][0]+'</p><h2 id="decision">'+topicLines(key)[0]+'</h2><p>'+topicLines(key)[1]+'</p><nav class="sign-options">' + signs.map(s => `<a id="${s.toLowerCase()}" href="/${s.toLowerCase()}-exterior/"><b>${s}</b><span>${items[s.toLowerCase()+'-exterior'][0][0]}</span></a>`).join('') + '</nav></div>' : '';
  const primer = key === 'the-four-roles' ? '<p>Balance means weighing two perspectives. One may matter more when the facts change.</p>' : '';
  page = page.replace('id="decision"', 'id="practice-decision"').replaceAll('href="#decision"', 'href="#practice-decision"')
    .replace('id="apply"', 'id="practice-apply"');
  if (directory) for (const name of signs) page = page.replaceAll('"'+name.toLowerCase()+'"','"practice-'+name.toLowerCase()+'"').replaceAll('"#'+name.toLowerCase()+'"','"#practice-'+name.toLowerCase()+'"');
  return page.replaceAll('id="role-', 'id="example-role-').replace(old, `<h1>${sign ? prefix+' <em>'+title+'</em>' : title}</h1><p>${intro}</p>${sign ? '<div class="action-key">Exterior is the part someone else can see or hear. Several people could say the same thing for quite different reasons.</div>' : ''}`)
    .replace(/<title>[^]*?<\/title>/, '<title>'+title+' | Astral IV Journal</title>')
    .replace(/<meta (?:name="description"|property="og:description"|property="og:title") [^>]*>/g,
      tag => tag.replace(/content="[^"]*"/, 'content="'+(tag.includes('og:title') ? title : intro)+'"'))
    .replace('href="#practice-decision">Try the exercise ↓',directory ? 'href="#my-message">Choose a sign' : 'href="#decision">Try the example')
    .replace('<div class="post-body">', `<div class="post-body">${explanation(key)}${extra}
      ${primer}<div id="apply">${directory ? '' : `<div id="decision" class="scene-example">${editPair(key)}
      <details class="revision other-way"><summary>What if the facts change?</summary><p>${topicLines(key)[1]}</p></details></div>
      <div id="replay" data-replay="${i}" data-own-first></div>
      <details class="personal-option"><summary>Deep dive: map your message through the 4 signs</summary>${writer(i,key,true)}</details>`}</div>
      ${sign ? '<a class="return-library" href="/signs/'+signs[i].toLowerCase()+'/"><span>'+signs[i]+'</span> <span>Core</span> →</a>' : ''}
      ${practiceHeader(key)}${background}`)
    .replace(/<\/div>\s*<details class="app-extra">/, '</details></div><details class="app-extra">');
}
