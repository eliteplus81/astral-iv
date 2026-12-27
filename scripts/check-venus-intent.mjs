import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const base=process.argv[2]||'http://127.0.0.1:4395/';
const b=await chromium.launch({channel:'chrome'});
const tests=[
["Mom volunteered me to drive Grandma to every appointment because I work from home. I can do Tuesday this week only. I need Mom to ask me first next time. I love Grandma and I don't want her to feel like a burden.","Yeah, I'll figure it out.",/^Mom, I can drive Grandma this Tuesday.*every appointment.*check with me first/],
["My manager wants the slides and the sales report by 4. I can only finish one by then. Can she tell me which one to prioritize? I can do the other by 10 tomorrow.","sure I'll try to get both done today!",/slides.*sales report by 4.*10 tomorrow.*Which.*\?/],
["I said yes to drinks after pottery because I thought the whole class was going. Now I realize he meant a date. I like chatting with him in class but I don't want to date him or make next week weird.","yes!! see you there",/class.*drinks.*don’t want to go on a date/],
["My friend thinks I can take her to the market every Sunday. I only meant this week. I’m worried I sound flaky.","",/take you to the market this Sunday, not every Sunday/],
["My best friend told me she got into grad school across the country and I made it about me. I'm so proud of her and just scared we'll drift apart. I want to apologize without making her reassure me.", "lol guess I need a new best friend now",/sorry.*proud of you/i],
["ugh I laughed when my manager joked that I just made the slides pretty but I actually did the client research and built the whole forecast. can she please credit me for the analysis in tomorrow's recap without me sounding petty","haha yeah I do love a good font",/tomorrow.s recap.*client research.*forecast/i],
["I love driving Mum home after choir. I need her to let me know by noon on Tuesdays if she needs a ride.","I can't keep every Tuesday open just in case.",/driving you home.*noon on Tuesdays.*you need/i],
["I told my roommate it was fine to have her partner over but he's here five nights a week. How can I ask for two nights alone without making him feel unwelcome?","",/two nights a week without guests/i],
["I was so embarrassed after the call. Could he please send the revised invoice by Wednesday without me sounding rude?","",/could you send the revised invoice by Wednesday/i],
["would rather see her sunday after 2, friday no, still want to go.","",/Sunday.*2.*Friday/i],
["i said yes to splitting the dinner bill equally in the group chat but i didn't drink and $78 is a lot for me. my food with tax and tip was $32. can i just send that?","yeah even split is fine lol",/\$32/],
["I laughed when you called me your little helper at the opening and now I keep replaying it. I love making things with you. We both shot and edited the film and I want our names side by side as co-directors on the festival submission before you send it Friday.","",/co-directors.*Friday/i],
["ugh she called me her little helper and i just laughed?? we both shot and edited the whole film. i need her to put us both down as co-directors before she submits friday. scared she'll think i'm jealous","",/co-directors.*Friday/i],
["I said she could post the photos from my birthday but I didn't realize her account was public. I want her to take down the one of me in the kitchen and leave the others up. I don't want to make it a whole thing.","",/kitchen.*others/i],
["I said she could bring him but I want one last dinner just the two of us before I move.","",/dinner.*two of us/i]
];
const errors=[];
const open=async (path='')=>{
 const p=await b.newPage({viewport:{width:390,height:844}});
 p.setDefaultTimeout(4000);
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async value=>{window.copied=value}}}));
 await p.goto(base+path,{waitUntil:'domcontentloaded'});await p.waitForTimeout(400);return p;
};
try{
for(const [i,[meaning,said,pattern]] of tests.entries()){
 const p=await open();
 await p.locator('.replay-panel > summary').first().click();
 await p.locator('[id$="-meant"]:visible').first().fill(meaning);
 await p.locator('[id$="-said"]:visible').first().fill(said);
 await p.locator('.draft-now:visible').first().click();
 const result=p.locator('[id$="-clarify"]:visible').first();
 const value=await result.inputValue();
 console.log(i,value);
 assert.match(value,pattern);
 await p.locator('.reply-area .copy:visible').first().click();
 assert.equal(await p.evaluate(()=>window.copied),value);
 await p.locator('.sign-view summary').first().click();
 const sign=p.locator('.sign-view select').first();
 await sign.selectOption('6');
 const lens=p.locator('.context-reflection').first();
 console.log('Lens',await lens.innerText());
 assert.ok(await lens.isVisible());
 assert.equal(await result.inputValue(),value);
 assert.equal(await p.locator('.vd-mirror').first().textContent(),value);
 if(i===1){
   await result.fill('I can finish one by 4.');
   assert.match(await p.locator('.vd-review').first().innerText(),/10.*tomorrow.*question/);
 }
 await p.close();
}
const p=await open();
await p.getByLabel('Ask Vesper',{exact:true}).click();
const input=p.getByPlaceholder(/Paste notes/);
await input.fill(tests[7][0]);await input.press('Enter');
await p.waitForTimeout(400);
assert.match(await p.locator('textarea:visible').last().inputValue(),tests[7][2]);
console.log('Vesper ok');await p.close();
for (const [lang,note,expected] of [
 ['en','I want to apologize for missing the meeting','I’m sorry for missing the meeting.'],
 ['pt-PT','Quero pedir desculpa por ter chegado tarde','Desculpa por ter chegado tarde.'],
 ['pt-BR','Quero pedir desculpas por ter chegado tarde','Desculpa por ter chegado tarde.'],
 ['fr','Je voudrais m’excuser pour mon retard','Pardon pour mon retard.'],
 ['es','Quiero disculparme por llegar tarde','Perdón por llegar tarde.']
]){
 const page=await open('family-on-call/');
 await page.locator('header select').first().selectOption(lang,{force:true});
 await page.waitForFunction(l=>document.documentElement.lang===l,lang);
 await page.locator('.replay-panel>summary').first().click();
 await page.locator('[id$="-meant"]:visible').first().fill(note);
 await page.locator('.draft-now:visible').first().click();
 await page.locator('.sign-view summary').first().click();
 const picker=page.locator('.sign-view select').first();
 await picker.selectOption('3');
 assert.equal(await page.locator('[id$="-clarify"]:visible').first().inputValue(),expected);
 assert.ok(await page.locator('.context-reflection').first().isVisible());
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
 console.log(lang,'article and sign ok');
 await page.close();
}
const q=await open();
await q.getByLabel('Ask Vesper',{exact:true}).click();
const question='How do I explain this to my neighbor without sounding demanding?';
const field=q.getByPlaceholder(/Paste notes/);
await field.fill(question);
await field.press('Enter');
await q.locator('.va-choice-row:visible').filter({hasText:'Write a clearer message'}).first().click();
assert.equal(await q.locator('[id$="-meant"]:visible').first().inputValue(),question);
await q.locator('.draft-now:visible').first().click();
assert.ok(await q.locator('.reply-area .copy').first().isDisabled());
await q.locator('.intent-helper input').fill('turn the music down after ten');
await q.locator('.intent-helper button').click();
assert.equal(await q.locator('[id$="-clarify"]').first().inputValue(),'Could you turn the music down after ten?');
await q.locator('.space-first').first().click();
await q.waitForSelector('html.keeping-space');
assert.equal(await q.locator('.reply-area .copy:visible').count(),0);
console.log('Handoff, fallback and space checks passed');
assert.deepEqual(errors,[]);
}finally{await b.close()}
