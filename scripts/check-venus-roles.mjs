import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const base=process.argv[2]||'http://127.0.0.1:4497/';
const b=await chromium.launch({channel:'chrome'});
try{
 const p=await b.newPage({viewport:{width:390,height:844}});
 p.setDefaultTimeout(8000);
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const first=s=>p.locator(s).first(),click=s=>first(s).click();
 const go=async(path='')=>{await p.goto(base+path,{waitUntil:'domcontentloaded'});await p.waitForTimeout(650)};
 const shot=()=>{};
 const submissions=[];
 await p.route('**/api/studio',route=>{submissions.push(route.request().postDataJSON());return route.fulfill({status:422,json:{}})});
 await p.context().grantPermissions(['clipboard-read','clipboard-write']);const checks=[["I can do it!","I offered to water my neighbour’s plants while she’s away. I can pop in on Wednesday and Friday but I can’t feed the cat twice a day. She needs to find someone else for that."],["it’s fine lol","I don't want to make a big deal of this, but I was hurt that she posted a video of me crying at the party. I want her to delete the story today and ask me next time."],["congrats!!","My sister told me she’s pregnant. I’m happy for her. I don’t want her to think I’m avoiding her, I just can’t be the one to plan the shower after my miscarriage."],["I’m easy","I want to tell my flatmate I can host her parents on Saturday but I need them to leave by 8 because I have a 5 am start."],["sure","I can sew the costumes for the show. I can’t buy the fabric. Can they reimburse me before I order it?"],["go ahead","I meant she could send my CV to Maya, not to her whole team. Can she check with me before forwarding it to anyone else?"]];for(const [i,[said,note]] of checks.entries()){await go();await click('.replay-panel>summary');await first('[id$=-meant]:visible').fill(note);await first('[id$=-said]:visible').fill(said);await click('.draft-now:visible');const line=await first('[id$=-clarify]:visible').inputValue();assert.ok(line);await click('.reply-area .copy:visible');assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),line);console.log(i,line);if(i===2||i===3){await click('.vd-inline summary');await p.waitForTimeout(300);assert.equal(await first('.vd-inline textarea').inputValue(),i===2?line:note);await shot(40+i)}}
 assert.deepEqual(submissions,[]);
 for(const [lang,note,expected] of [["pt-BR","Eu disse que podia revisar a proposta, mas não consigo apresentar na reunião de amanhã. Quero pedir que o Bruno apresente a parte dele.","Posso revisar a proposta, mas não consigo apresentar na reunião de amanhã. Bruno, você pode apresentar sua parte?"],["pt-PT","Disse que podia rever o orçamento, mas não posso ir à reunião de sexta-feira. Quero pedir que a Rita apresente a parte dela.","Posso rever o orçamento, mas não posso ir à reunião de sexta-feira. Rita, podes apresentar a tua parte?"],["es","Dije que podía revisar el informe, pero no puedo ir a la reunión del martes. Quiero pedirle a Luis que presente su parte.","Puedo revisar el informe, pero no puedo ir a la reunión del martes. Luis, ¿puedes presentar tu parte?"],["fr","J’ai dit que je pouvais relire le dossier, mais je ne peux pas venir lundi. Je voudrais demander à Manon de présenter sa partie.","Je peux relire le dossier, mais je ne peux pas venir lundi. Manon, tu peux présenter ta partie ?"],["en","I said I could edit the outline, but I can’t join the meeting tonight. I want to ask Nora to present her part.","I can edit the outline, but I can’t join the meeting tonight. Nora, could you present your part?"]]){
  await go();await first('header select').selectOption(lang,{force:true});
  await p.waitForFunction(lang=>document.documentElement.lang===lang,lang);
  await click('.replay-panel>summary');await first('[id$=-meant]:visible').fill(note);await click('.draft-now:visible');
  assert.equal(await first('[id$=-clarify]:visible').inputValue(),expected);
  await click('.reply-area .copy:visible');
  assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),expected);
  await click('.sign-view summary');await first('.sign-view select').selectOption('3');
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  console.log(lang,'clipboard and layout OK');
 }
 await go('signs/cancer/');
 await p.getByText('Use my own situation',{exact:true}).first().click();
 await first('.own-reading [data-part=goal]').fill("I want to help my brother look after Dad without becoming the one who schedules all his appointments.");
 assert.match(await first('.own-reading #role-0 + p').innerText(),/calendar.*care/);
 assert.match(await first('.own-reading [data-part=after]').inputValue(),/Dad.*schedule/);
 assert.match(await first('.own-reading #role-2 + p').innerText(),/actually agreed/);
 console.log('Caregiving role sequence OK');
 for(let i=0;i<2;i++){
  await go();await click('.replay-panel>summary');await first('[id$=-meant]:visible').fill(i?'I can call on Friday but not every day.':'I can help move on Sunday.');await click('.draft-now:visible');
  const log=first('.reply-area .vd-pattern');await log.locator(':scope>summary').click();
  for(const choice of await log.locator('select:visible').all())await choice.selectOption('0');
  await log.locator('button').click();await go();
  const h=first('.vd-pattern.vd-practice');await h.locator(':scope>summary').click();await h.locator('details summary').first().click();
  await h.locator('select').nth(0).selectOption(i?'1':'2');await h.locator('select').nth(1).selectOption(i?'1':'2');
  await h.locator('details button').first().click();
  if(i)assert.match(await h.innerText(),/held your limit and felt understood/);
 }
 assert.deepEqual(errors,[]);console.log('Two saved outcomes and personalised reflection OK');
}finally{await b.close()}

