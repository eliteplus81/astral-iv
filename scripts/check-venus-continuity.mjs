import assert from 'node:assert/strict';
import {chromium} from 'playwright-core';
const base=process.argv[2]||'http://127.0.0.1:4497/';
const browser=await chromium.launch({channel:'chrome'});
const errors=[];
try{
for(const [lang,message,expected] of [
 ['en','I can meet Tuesday. I need Ana to send the agenda by Monday.','Ana, I can meet Tuesday. Could you send the agenda by Monday?'],
 ['fr','Je peux venir lundi. Je voudrais demander de confirmer avant dimanche.','Je peux venir lundi. Est-ce que tu pourrais confirmer avant dimanche ?'],
 ['es','Puedo ir el martes. Quiero pedirte confirmar antes del lunes.','Puedo ir el martes. ¿Podrías confirmar antes del lunes?'],
 ['pt-PT','Posso ir na quinta. Quero pedir para confirmar até terça.','Posso ir na quinta. Podes confirmar até terça?'],
 ['pt-BR','Posso ir no sábado. Quero pedir para confirmar até sexta.','Posso ir no sábado. Você pode confirmar até sexta?']
]){
 const page=await browser.newPage({viewport:{width:lang==='en'?390:360,height:844}});
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(8000);
 const first=s=>page.locator(s).first();
 const click=async s=>first(s).click();
 const sent=[];
 await page.route('**/api/studio',route=>{sent.push(route.request().postDataJSON());return route.fulfill({status:422,json:{}})});
 await page.goto(base,{waitUntil:'domcontentloaded'});
 await page.waitForTimeout(650);
 await first('header select').selectOption(lang,{force:true});
 await page.waitForFunction(lang=>document.documentElement.lang===lang,lang);
 await click('.replay-panel>summary');
 await first('[id$="-meant"]:visible').fill(message);
 await click('.vd-preview:visible');
 await page.waitForFunction(()=>document.querySelector('.vd-inline[open] textarea')?.value);
 assert.equal(sent.length,0);
 assert.equal(await first('.vd-inline textarea').inputValue(),message);
 await click('.vd-source button:last-child');
 assert.equal(await first('.vd-inline textarea').inputValue(),expected);
 await click('.vd-source button:first-of-type');
 assert.equal(sent.length,0);
 await click('.vd-inline>button');
 // A valid private draft remains editable after a rejected AI reply.
 await first('.vd-inline div button:visible').waitFor();
 assert.equal(await first('.vd-parts').evaluate(e=>e.open),false);
 assert.deepEqual(sent,[{action:'draft',consent:true,text:message,lang}]);
 const draft=first('[id$="-clarify"]:visible');
 assert.equal(await draft.inputValue(),expected);
 await click('.vd-parts summary');
 await first('.vd-parts[open]').waitFor();
 await click('.vd-inline summary');
 assert.ok(await first('.vd-parts[open]').isVisible());
 await click('.sign-view summary');
 await first('.sign-view select').selectOption('1');
 await click('.vd-pattern.vd-links summary');
 const log=first('.vd-pattern.vd-links');
 await log.locator('select').nth(0).selectOption('0');
 await log.locator('select').nth(1).selectOption('0');
 await log.locator('button').click();
 const rows=await page.evaluate(()=>JSON.parse(localStorage.getItem('venus.patterns.v1')));
 assert.equal(rows.length,1);
 assert.deepEqual(Object.keys(rows[0]).sort(),['aim','at','held','result','sign','step']);
 assert.equal(rows[0].sign,1);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.reload({waitUntil:'domcontentloaded'});await page.waitForTimeout(550);
 const shelf=first('.vd-pattern.vd-practice');
 await shelf.locator(':scope>summary').click();
 await shelf.locator(':scope > details > summary').click();
 await shelf.locator('select').nth(0).selectOption('2');
 await shelf.locator('select').nth(1).selectOption('1');
 await shelf.locator('details button').first().click();
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('venus.patterns.v1'))[0].result),2);
 await shelf.locator(':scope>button').click();
 await shelf.locator(':scope>button').click();
 assert.equal(await page.evaluate(()=>localStorage.getItem('venus.patterns.v1')),null);
 console.log(lang,'review, fallback, save, outcome, erasure passed');
 await page.close();
}
assert.deepEqual(errors,[]);
}finally{await browser.close()}
