import { direct } from './direction.mjs';
import { chromium } from 'playwright-core';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve, extname } from 'node:path';
import { hash, workspace, languages, idFor, read, save } from './shared.mjs';

// Only the local published build is served to a fresh, offline browser context.
// No accounts, session drafts, remote HTML or entered form values are read.
export async function prepare(filter = '') {
  const root = resolve('dist-journal');
  const paths = readdirSync(root,{recursive:true}).map(f=>f.replaceAll('\\','/'))
    .filter(f=>f.endsWith('index.html') && !f.startsWith('share/'))
    .map(f=>'/'+f.slice(0,-10)).sort();
  const browser = await chromium.launch(process.env.AUDIO_BROWSER
    ? {executablePath:process.env.AUDIO_BROWSER}
    : existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe') ? {channel:'chrome'} : {});
  const page = await browser.newPage({locale:'en-US',serviceWorkers:'block',reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const memory=new Map();
  await page.route('**/*', async route=>{
    const {origin,pathname}=new URL(route.request().url());
    if(origin!=='http://edition.local' || !['','.js','.css','.json'].includes(extname(pathname))) return route.abort();
    const file=resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
    if(!existsSync(file)) return route.abort();
    if(!memory.has(file)) memory.set(file,readFileSync(file));
    return route.fulfill({body:memory.get(file),contentType:({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json'})[extname(file)]});
  });
  await page.addInitScript(()=>window.addEventListener('astral-language',()=>window.translated=true));
  const rows=[];
  try {
    for (const path of paths) {
      const ids=languages.filter(l=>!filter || idFor(path,l)===filter);
      if(!ids.length) continue;
      await page.goto('http://edition.local'+path+'?lang=en',{waitUntil:'domcontentloaded'});
      await page.waitForFunction(()=>window.translated);
      for(const lang of ids) {
        if(lang!=='en') {
          await page.locator('.language-control select').selectOption(lang);
          await page.waitForFunction(l=>document.documentElement.lang===l,lang);
        }
        const {title,sections}=await page.evaluate(extract,path);
        if(errors.length || !title || !sections.length) throw Error(path+lang+' '+errors.join(' '));
        const id=idFor(path,lang);
        const episode=direct({id,path,lang,title,format:format(path),sections});
        episode.revision=hash(JSON.stringify(episode));
        save(workspace+'/scripts/'+id+'.json',episode);
        const words=sections.flatMap(s=>s.lines).join(' ').split(/\s+/).length;
        rows.push({id,path,lang,title,format:episode.format,words,revision:episode.revision});
      }
    }
  } finally {await browser.close()}
  if(!rows.length) throw Error('Unknown episode '+filter);
  const previous=filter && existsSync(workspace+'/catalog.json')?read(workspace+'/catalog.json').filter(e=>e.id!==filter):[];
  save(workspace+'/catalog.json',[...previous,...rows]);
  console.log(rows.length,'scripts prepared.',rows.reduce((n,r)=>n+r.words,0),'words. No speech generated.');
}
function format(path) {
  if(path.startsWith('/signs/')||['/research/','/artwork/','/plan/','/'].includes(path))return 'solo';
  if(path.startsWith('/casebook/')||path.endsWith('-exterior/'))return 'conversation';
  return 'essay';
}
function extract(path) {
  const clean=n=>n?.textContent.replace(/\s+/g,' ').trim()||'';
  const heading=document.querySelector('main h1');
  const title=heading?.querySelector('small + em')?[...heading.children].map(clean).join('. '):clean(heading);
  const main=document.querySelector('main').cloneNode(true);
  for(const note of document.querySelectorAll('body > .print-supplement')) main.append(note.cloneNode(true));
  for(const br of main.querySelectorAll('br'))br.replaceWith('. ');
  for(const mark of main.querySelectorAll('strong,b,small,em,span')) {
    if(/\p{L}$/u.test(mark.previousSibling?.textContent||'') && /^\p{L}/u.test(mark.textContent))mark.before('. ');
    if(/\p{L}$/u.test(mark.textContent) && /^\p{L}/u.test(mark.nextSibling?.textContent||''))mark.after('. ');
  }
  const scope=path==='/'?main.querySelector('.library-intro'):main;
  scope.querySelectorAll('.voice-edition,.task-track,nav,button,form,input,select,textarea,script,style,svg,template,[data-personal],.reading-tools,.article-contents,.credit-link,.photo-sources,.sign-strip,.orrery,.role-link,.app-extra,.own-reading,.takeaway,.personal-option,.separate-case,.print-photo,.portrait-tempo,.activity,.recall,.replay-panel,.reply-check,.demo-start,.shelf,.book-more > summary,.book-intro,.archive-status,.case-heading,.return-library,.plan-actions,.story-print,.plan-review,.planner-steps,[role=status],.related,.more-reading').forEach(n=>n.remove());
  if(path==='/plan/') scope.querySelectorAll(':scope > *:not(header,.print-supplement,.plan-study)').forEach(n=>n.remove());
  const sections=[{heading:title,lines:[]}];
  const selector='.group-reveal > strong,.locker-schedule > div,#allocation legend,#allocation label,h2,h3,p,blockquote,li,dt,dd,figcaption,summary,th,td,.essay-note,.reading-context,.portrait-situation > div';
  for(const node of scope.querySelectorAll(selector)) {
    if(node.querySelector(selector)||node.closest('h1, .chapters, .article-actions, .share, .save, .primer nav'))continue;
    const text=clean(node).replace(/\s*→\s*/g,', ').replace(/\s*·\s*/g,'. ');
    if(!text || text===title || /^https?:/.test(text))continue;
    if(node.matches('h2') || node.matches('summary') && node.closest('.portrait-situation')){
      sections.push({heading:text,lines:[]});
    }else if(sections.at(-1).lines.at(-1)!==text) sections.at(-1).lines.push(text);
  }
  return {title,sections:sections.filter(s=>s.lines.length)};
}
