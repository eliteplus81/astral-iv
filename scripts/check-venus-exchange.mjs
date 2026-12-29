import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import {cases,misses} from './venus-contract.mjs';
const base=process.argv[2]||'http://127.0.0.1:4597/';
const ai=process.argv.includes('--ai');
const b=await chromium.launch({channel:'chrome'});
try{
for(const [i,[lang,before,text]] of cases.entries()){
 if(i>=5&&!process.argv.includes('--all'))break;
 const p=await b.newPage({viewport:{width:i%2?360:390,height:844}});
 await p.context().grantPermissions(['clipboard-read','clipboard-write']);
 const errors=[],calls=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(r.url().endsWith('/api/studio'))calls.push(r.postDataJSON())});
 p.setDefaultTimeout(12000);
 const first=s=>p.locator(s).first(),click=s=>first(s).click();
 try{
 await p.goto(new URL('/?lang='+lang,base).href,{waitUntil:'domcontentloaded'});
 await p.waitForFunction(l=>document.documentElement.lang===l,lang);
 await click('.replay-panel>summary');
 await first('[id$=-said]:visible').fill(before);
 await first('[id$=-meant]:visible').fill(text);
 await first('.vd-ribbon-sign:visible').selectOption(String([6,3,3,5,11][i%5]));
 const q=await first('.vd-bridge-question:visible').innerText();
 const story=await first('.vd-heard-mirror:visible').innerText();
 assert.ok(q.length>10&&story.length>15);
 await click(ai?'.vd-preview:visible':'.draft-now:visible');
 const draft=first('[id$=-clarify]:visible');
 const original=await draft.inputValue();
 assert.equal(calls.length,0);
 let ms;
 if(ai){
 await first('.vd-history-choice input:visible').check();
 const at=Date.now();
 const wait=p.waitForResponse(r=>r.url().endsWith('/api/studio'));
 await click('.vd-inline>button:visible');
 const r=await wait;
 assert.ok(r.ok(),'HTTP '+r.status());
 const line=first('.vd-inline blockquote:visible');
 await line.waitFor();ms=Date.now()-at;
 assert.equal(calls.length,1);
 assert.equal(calls[0].before,before);
 assert.equal(calls[0].text,text);
 assert.equal(await draft.inputValue(),original);
 const chosen=await line.innerText();await click('.vd-inline blockquote:visible + button');
 assert.equal(await draft.inputValue(),chosen);
 }
 const value=await draft.inputValue();
 assert.ok(value.length>0,'Empty draft');
 assert.deepEqual(misses(i,value),[],value);
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow');
 const copy=first('.reply-area .copy:visible');
 assert.ok(await copy.isEnabled(),'Copy blocked: '+(await p.locator('.reply-area').first().innerText()).slice(0,280));
 await copy.click();
 await p.waitForFunction(v=>navigator.clipboard.readText().then(s=>v===s),value,{timeout:3000});
 assert.deepEqual(errors,[]);
 console.log(lang,i+1,'PASS',ms||'device',q,value);
 }catch(e){console.error(lang,i+1,'FAIL',errors,e.message.slice(0,340));process.exitCode=1}
 finally{await p.close()}
}
}finally{await b.close()}