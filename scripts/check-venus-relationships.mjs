import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const base=process.argv[2]||'http://localhost:4497/';
const b=await chromium.launch({channel:'chrome'});
const cases=[
  [
    "if it's gonna be another work rant i'm good lol",
    "my friend and i work together and i do wanna go for drinks with her, i just don't wanna spend my whole birthday hearing about our manager. can we keep it work free for one night?"
  ],
  [
    "Deixa pra lá, mãe.",
    "minha mãe espalhou meu término no grupo da família sem me perguntar. sei que foi por carinho mas fiquei muito sem graça. queria pedir pra ela falar comigo antes",
    "pt-BR"
  ],
  [
    "I can fix the first half",
    "My friend just wanted me to listen. I went straight into editing her résumé. I want to apologise."
  ],
  [
    "yeah sounds great!!",
    "I want to go on the trip but I can only afford £90 total, including the train. Can you check with me before paying a deposit?"
  ],
  [
    "sure, use whichever ones you like",
    "I meant my flatmate could use the photos for her portfolio. I don't want my face on the salon's Instagram. Can she take the close-up down but leave the others?"
  ],
  [
    "I can help!",
    "I can cover the desk until 3, but I can’t stay for closing. Can you find someone for the last two hours?"
  ],
  [
    "haha fair",
    "My supervisor mimicked my name in front of a client. I laughed because I froze. I want her to stop and use my actual name, not a nickname."
  ],
  [
    "don't worry about it x",
    "I told my friend I wasn't upset when she missed my show. I was hurt. I don't need an apology, I just want to know if she's coming on Sunday."
  ],
  [
    "oui, je m’en occupe",
    "J’ai dit que je pouvais relire le dossier. Je ne peux pas le réécrire. Je voudrais que Thomas m’envoie sa version avant jeudi midi.",
    "fr"
  ],
  [
    "I can fix the first half",
    "She just wanted me to listen. I jumped straight into edits. I want to apologize and ask if she wants company."
  ],
  [
    "no thanks",
    "I still want to come to the picnic with her. I don't want to talk about the breakup. Could we keep it light?"
  ],
  [
    "da igual",
    "mi madre contó lo de mi ruptura sin preguntarme. me dolió. quiero que me pregunte antes de contar mis cosas.",
    "es"
  ],
  [
    "esquece",
    "a minha mãe contou à família que mudei de casa sem me perguntar. fiquei triste. quero que me pergunte antes.",
    "pt-PT"
  ],
  [
    "Laisse tomber",
    "Ma mère a annoncé ma grossesse sans me demander. Ça m’a fait de la peine. Je veux qu’elle me demande avant d’en parler.",
    "fr"
  ],
  [
    "claro",
    "Eu quero muito ver minha amiga. Não quero falar do meu ex. Podemos mudar de assunto?",
    "pt-BR"
  ],
  [
    "ok",
    "I want to see her. I don't want to discuss my salary. Can we talk about something else?"
  ]
];
const patterns=[/drinks with you.*birthday.*work-free/i,/Mãe,.*sem graça.*fala comigo antes/,/sorry.*listen/i,/£90.*deposit/,/your portfolio.*Instagram.*others/,/until 3.*closing.*hours/,/mimicked.*actual name.*nickname/,/hurt.*missed my show.*coming on Sunday/,/Thomas.*ta version.*jeudi midi/,/sorry.*listen.*company/i,/picnic.*breakup/,/Mamá,.*dolió.*preguntas/,/Mãe,.*triste.*perguntas-me/,/Maman,.*peine.*Tu peux/,/te ver.*ex.*Podemos/,/see you.*salary/];
try{
 const p=await b.newPage({viewport:{width:375,height:812}});p.setDefaultTimeout(9500);
 await p.context().grantPermissions(['clipboard-read','clipboard-write']);
 const first=s=>p.locator(s).first(),click=s=>first(s).click();
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 let calls=0;await p.route('**/api/studio',route=>{calls++;return route.fulfill({status:422,json:{reason:'meaning'}})});
 const go=async(path='')=>{
   const res=await p.goto(base+path,{waitUntil:'domcontentloaded'});
   assert.equal(res.status(),200);await p.waitForTimeout(500);
 };
 for(const [i,[sent,goal,lang='en']] of cases.entries()){
   await go();await first('header select').selectOption(lang,{force:true});
   await p.waitForFunction(lang=>document.documentElement.lang===lang,lang);
   await click('.replay-panel>summary');await first('[id$=-said]:visible').fill(sent);
   await first('[id$=-meant]:visible').fill(goal);
   await click('.draft-now:visible');
   const draft=first('[id$=-clarify]:visible'),line=await draft.inputValue();
   assert.match(line,patterns[i]);
   if(i===0){
    await click('.sign-view summary');await first('.sign-view select').selectOption('6');
    assert.doesNotMatch(await first('.sign-view').innerText(),/handoff/);
    assert.match(await first('.context-reflection').innerText(),/invitation/);
   }
   if(i===6){
    await click('.vd-inline summary');assert.equal(await first('.vd-inline textarea').inputValue(),goal);
    assert.equal(calls,0);await click('.vd-inline>button');await first('.vd-parts[open]').waitFor();
    assert.equal(await draft.inputValue(),line);
   }
   await click('.reply-area .copy:visible');
   assert.equal(await p.evaluate(()=>navigator.clipboard.readText()),line);
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   console.log(i,lang,line.slice(0,50));
 }
 assert.equal(calls,1);
 await go('signs/virgo/');
 await p.getByText('Use my own situation',{exact:true}).first().click();
 const area=first('.own-reading');
 for(const [key,text] of Object.entries({before:'I can fix the first half.',goal:'I wanted to help after the rejection.',evidence:'I just wanted you to listen.',after:'I’m sorry I went straight into edits. Want me to come over and listen?'})){
  await area.locator('[data-part='+key+']').fill(text);
 }
 await area.getByText('Compare my drafts',{exact:true}).first().click();
 assert.match(await area.locator('.compare-words').innerText(),/listen.*advice/s);
 assert.doesNotMatch(await area.locator('.compare-words').innerText(),/Which one detail/);
 assert.match(await area.locator('#role-2 + p').innerText(),/listen/);
 console.log('Virgo feedback OK');
 await p.evaluate(()=>localStorage.setItem('venus.lens.v1','Virgo'));
 await go();
 const home=first('.vd-return');
 const original=await home.innerText();
 const row={sign:5,aim:10,held:2,result:0,step:0,at:Date.now()-10000};
 for(const stage of [0,1,2]){
   await p.evaluate(([row,n])=>{if(n===2)localStorage.removeItem('venus.patterns.v1');else localStorage.setItem('venus.patterns.v1',JSON.stringify([{...row,result:n}]))},[row,stage]);
   await go();
   if(stage===2)assert.equal(await home.innerText(),original);
   else {
    assert.match(await home.innerText(),stage===0?/How did it land/:/change one sentence/);
    assert.doesNotMatch(await home.innerText(),/advice|feelings/i);
    await home.getByText('Open my check-ins').click();await first('#my-patterns[open] > details > summary').click();
    assert.match(await first('#my-patterns').innerText(),/before offering a solution/);
   }
 }
 assert.deepEqual(errors,[]);console.log('Pending, completed and erased return visits OK');
}finally{await b.close()}
