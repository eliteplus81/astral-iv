import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const base=process.argv[2]||'http://localhost:4497/';
const browser=await chromium.launch({channel:'chrome'});
try{
 const p=await browser.newPage({viewport:{width:390,height:844}});
 await p.context().grantPermissions(['clipboard-read','clipboard-write']);
 const errors=[];
 p.on('pageerror',err=>errors.push(err.message));
 p.setDefaultTimeout(8500);
 const first=s=>p.locator(s).first(),click=s=>first(s).click();
 async function go(path=''){
   await p.goto(base+path,{waitUntil:'domcontentloaded'});await p.waitForTimeout(600);
 }
 const cases=[
  [
    "yeah let's just split it lol",
    "hey i can still put $40 toward the couch but i can't split the $180 delivery fee too. can we ask your brother if we can borrow his truck before you book it?",
    "en"
  ],
  [
    "Léa, c’est encore la mauvaise version. J’avais déjà mis les chiffres à jour hier.",
    "Je voulais éviter qu’on envoie les anciens chiffres au client. J’ai peur d’avoir donné l’impression que Léa n’avait pas fait son travail devant toute l’équipe. Je voudrais lui écrire en privé sans retirer ma remarque sur les chiffres.",
    "fr"
  ],
  [
    "No worries, enjoy dinner.",
    "I felt left out when my sister invited our cousins to dinner without me. I wanted to be included.",
    "en"
  ],
  [
    "oh haha",
    "I laughed when he made fun of my accent at lunch. I actually felt embarrassed and want him to stop doing it in front of the team.",
    "en"
  ],
  [
    "haha",
    "J’ai ri quand il a imité mon accent. J’étais gênée et je veux qu’il arrête devant l’équipe.",
    "fr"
  ],
  [
    "jaja",
    "Me reí cuando él se burló de mi acento. Me dio vergüenza y quiero que deje de hacerlo delante del equipo.",
    "es"
  ],
  [
    "rs",
    "Eu ri quando ele fez uma piada sobre meu sotaque. Fiquei constrangida e quero que ele pare de fazer isso na frente da equipe.",
    "pt-BR"
  ],
  [
    "ahaha",
    "Ri-me quando ele gozou com o meu sotaque. Fiquei com vergonha e quero que ele pare de fazer isso à frente da equipa.",
    "pt-PT"
  ]
];
 const expect=[/made it sound.*\$40.*\$180.*truck.*before you book/,/dire « encore ».*chiffres.*ton travail/,/fine.*left out.*liked to be there/,/laughed.*embarrassed.*accent.*team/,/J’ai ri.*gênée.*accent.*équipe/,/Me reí.*vergüenza.*acento.*equipo/,/Eu ri.*constrangida.*sotaque.*equipe/,/Ri-me.*envergonhada.*sotaque.*equipa/];
 for(const [i,[before,goal,lang]] of cases.entries()){
   await go();
   await first('header select').selectOption(lang,{force:true});
   await p.waitForFunction(lang=>document.documentElement.lang===lang,lang);
   await click('.replay-panel>summary');
   await first('[id$=-said]:visible').fill(before);
   await first('[id$=-meant]:visible').fill(goal);
   await click('.draft-now:visible');
   const line=await first('[id$=-clarify]:visible').inputValue();
   assert.match(line,expect[i]);
   await click('.reply-area .copy:visible');
   assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),line);
   if(i===2){
    await click('.sign-view summary');await first('.sign-view select').selectOption('7');
    await click('.sign-view .role-notes>summary');
    const questions=await p.locator('.sign-view .role-notes .vd-path:visible').allInnerTexts();
    console.log('Replay questions',questions);
    assert.equal(new Set(questions).size,4);
    assert.doesNotMatch(await first('.sign-view').innerText(),/effort deserves|lamp/i);
   }
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   console.log(i,lang,'mobile width and clipboard OK');
 }
 await first('header select').selectOption('en',{force:true});
 await p.waitForTimeout(600);await go('signs/scorpio/');
 await p.getByText('Use my own situation',{exact:true}).first().click();
 await first('.own-reading [data-part=before]').fill(cases[2][0]);
 await first('.own-reading [data-part=goal]').fill(cases[2][1]);
 const area=first('.own-reading');
 assert.match(await area.locator('[data-part=after]').inputValue(),/left out/);
 assert.doesNotMatch(await area.innerText(),/effort deserves|lamp/i);
 assert.match(await area.innerText(),/reassurance literally/);
 assert.deepEqual(errors,[]);
 console.log('Scorpio portrait continuity OK');
}finally{await browser.close()}
