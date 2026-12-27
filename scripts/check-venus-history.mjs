import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const base=process.argv[2]||'http://localhost:4497/';
const browser=await chromium.launch({channel:'chrome'});
try {
 const p=await browser.newPage({viewport:{width:375,height:812}});
 p.setDefaultTimeout(8500);
 await p.goto(base,{waitUntil:'domcontentloaded'});
 await p.waitForTimeout(650);
 await p.locator('.replay-panel>summary').first().click();
 await p.locator('[id$=-meant]:visible').first().fill('I can join you on Sunday.');
 await p.locator('.draft-now:visible').first().click();
 const log=p.locator('.reply-area .vd-pattern').first();
 await log.locator(':scope>summary').click();
 await log.locator('.vd-extra-context>summary').click();
 for(const [i,choice] of ['6','2','1','0'].entries())await log.locator('select').nth(i).selectOption(choice);
 await log.locator('button').click();
 const key='venus.patterns.v1';
 const [row]=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 assert.deepEqual(Object.keys(row).sort(),['aim','at','held','opening','result','sign','step','where']);
 assert.equal(row.where,1);
 assert.equal(row.opening,0);
 const shelf=p.locator('.vd-pattern.vd-practice').first();
 for(const n of [2,3]){
   const rows=Array.from({length:n},(_,i)=>({...row,at:row.at-86400000*i,step:3,result:1}));
   await p.evaluate(([k,rows])=>localStorage.setItem(k,JSON.stringify(rows)),[key,rows]);
   await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(650);
   await shelf.locator(':scope>summary').click();
   const insights=shelf.locator('.vd-series');
   assert.equal(await insights.count(),n===3?1:0);
   if(n===3)assert.match(await insights.innerText(),/3 \/ 3.*reassuring/s);
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 }
 await shelf.locator(':scope>button').click();await shelf.locator(':scope>button').click();
 assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),null);
 console.log('Optional tags, two vs three simulated days, mobile layout and erasure OK');
} finally {await browser.close()}

