import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { preview } from 'vite';
import { chromium } from 'playwright-core';
import { workspace, read, languages } from './shared.mjs';

const root=resolve(process.argv[2]);
const rows=read(workspace+'/catalog.json');
for(const row of rows){
  const page=readFileSync(join(root,row.path,'index.html'),'utf8');
  const versions=JSON.parse(page.match(/id="listening-editions">([^<]+)</)[1]);
  const meta=versions[row.lang];
  assert(meta.fixture&&existsSync(join(root,meta.url))&&existsSync(join(root,meta.transcript)),row.id);
  assert(!readFileSync(join('dist-journal',row.path,'index.html'),'utf8').includes('listening-editions'));
}
const server=await preview({configFile:false,build:{outDir:root},preview:{host:'127.0.0.1',port:4378,strictPort:true}});
const browser=await chromium.launch(process.env.AUDIO_BROWSER?{executablePath:process.env.AUDIO_BROWSER}:existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe')?{channel:'chrome'}:{});
try{
  const p=await browser.newPage({viewport:{width:360,height:820},reducedMotion:'reduce'});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(6500);
  const audio=p.locator('.voice-edition audio');
  const toggle=p.locator('.voice-edition > summary');
  const media=[];
  p.on('request',r=>{if(/\.mp3|transcript-/.test(r.url()))media.push(r.url())});
  async function open(path,lang){
    media.length=0;
    await p.goto('http://127.0.0.1:4378/'+path+'?lang='+lang,{waitUntil:'domcontentloaded'});
    await p.waitForFunction(l=>document.documentElement.lang===l&&document.querySelector('.language-control select')?.value===l,lang);
    await toggle.waitFor({state:'visible'});
    assert.equal(media.length,0,'Eager requests '+path);
    await toggle.click();
    await p.waitForFunction(()=>document.querySelector('.voice-edition audio')?.readyState>=1&&document.querySelector('.voice-fields option')?.textContent.includes('0:00'));
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),path+' overflow');
  }
  for(const lang of languages){
    await open('signs/gemini/',lang);
    await p.locator('.voice-fields select').last().selectOption('1.25');
    await p.locator('.voice-fields select').first().selectOption({index:1});
    await p.waitForFunction(()=>{const a=document.querySelector('.voice-edition audio');return a.currentTime>4&&!a.paused&&a.playbackRate===1.25});
    await toggle.click();
    assert(await audio.evaluate(a=>a.paused));
    await p.reload();
    await p.waitForFunction(l=>document.documentElement.lang===l,lang);
    await toggle.click();
    await p.waitForFunction(()=>document.querySelector('.voice-edition audio')?.currentTime>=4);
    await audio.evaluate(a=>a.play());
    await p.locator('.language-control select').selectOption(lang==='fr'?'es':'fr');
    await p.waitForFunction(()=>!document.querySelector('.voice-edition')?.open);
    assert.equal(await audio.count(),1);
    console.log('Resume, seek, speed and switch',lang);
  }
  for(const [i,path] of ['','gemini-exterior/','signs/','plan/','research/','casebook/','casebook/gemini-exterior/','family-on-call/','artwork/','share/fr/gemini-exterior/'].entries()){
    await open(path,path.startsWith('share')?'fr':languages[i%5]);
    await p.locator('.voice-panel details summary').click();
    await toggle.evaluate(n=>{n.scrollIntoView();scrollBy(0,-95)});
    await p.screenshot({path:workspace+'/example-'+i+'.jpg'});
    console.log(path,'OK');
  }
  // The live build must handle partial rollout and a broken media connection.
  await p.route('**/signs/gemini/', async route=>{
    const text=readFileSync(join(root,'signs/gemini/index.html'),'utf8');
    const markup=text.replace(/id="listening-editions">([^<]+)</,(_,raw)=>{
      const only={en:JSON.parse(raw).en};
      return 'id="listening-editions">'+JSON.stringify(only)+'<';
    });
    await route.fulfill({body:markup,contentType:'text/html; charset=utf-8'});
  });
  await p.goto('http://127.0.0.1:4378/signs/gemini/');
  await p.locator('.language-control select').selectOption('en');
  await toggle.waitFor({state:'visible'});
  await p.route('**/*.mp3',r=>r.abort(),{times:1});
  await toggle.click();
  await p.locator('.voice-panel button:visible').click();
  await p.waitForFunction(()=>document.querySelector('.voice-edition audio')?.readyState>=1);
  await p.locator('.language-control select').selectOption('pt-PT');
  await toggle.waitFor({state:'detached'});
  console.log('Partial rollout and failed media retry OK');
  assert.deepEqual(errors,[]);
  console.log('Checked',rows.length,'fixture entries.');
}finally{await browser.close();await server.close()}
