import {performance} from 'node:perf_hooks';
const base=process.argv[2]||'https://venus-in-drafts.pages.dev';
const examples=[
['en','honestly I’m just glad you told me','I am relieved my brother told me he is moving out. I am also hurt he told our cousins first. I want to ask if we can have dinner before he leaves.'],
['pt-BR','pode deixar comigo mãe','Consigo levar a vó na consulta de terça, mas não posso ficar responsável por todas as consultas. Quero pedir pra minha mãe combinar um rodízio com meus irmãos.'],
['fr','OK fais comme tu veux','Je suis déçue que tu aies annulé encore une fois. Je veux toujours te voir mais je voudrais que tu proposes une date cette fois.'],
['es','Bueno, como quieras','Me dolió que hicieras bromas sobre mi acento delante del equipo. Me reí porque me puse nerviosa. Quiero pedirte que no lo vuelvas a hacer.'],
['pt-PT','Sim, eu trato disso','Posso rever o teu relatório até quinta-feira, mas não posso apresentá-lo por ti na sexta-feira. Quero saber se consegues apresentá-lo tu.'],
['en',"Cute that you two have a Sunday thing now lol. Guess I'm off the hook.","I introduced my two closest friends and now they go to the flea market without me. I'm glad they clicked. I miss our Sundays and I want to be invited sometimes without making her feel like she has to choose."],
['pt-BR','Tá tudo bem','Fiquei magoada quando você contou sobre o meu término no grupo da família. Queria contar do meu jeito. Da próxima vez quero que me pergunte antes.'],
['fr','Ça va, t’inquiète','Je suis contente que tu aies eu le poste. Ça me fait aussi de la peine de ne plus travailler avec toi. Est-ce qu’on peut déjeuner ensemble vendredi ?'],
['es','Sí, me encargo','Puedo llevar a tu madre al médico el lunes, pero no puedo hacerlo todas las semanas. ¿Puedes organizar los demás viajes con tus hermanos?'],
['pt-PT','Não faz mal','Fiquei triste por não me teres convidado. Gostava de ir convosco da próxima vez, mas não quero que te sintas obrigada.'] ,
["en","That works for me","I can host your parents on Saturday, but they need to leave by 8 because I have a 5 am start. I want to make sure you know I am still happy to see them."],["pt-BR","Já mandei a planilha ontem. Dá uma olhada na aba de custos antes de pedir de novo.","Quero mostrar pra colega onde estão os valores sem fazer ela passar vergonha no grupo da equipe."],["fr","C’est pas grave, laisse tomber","Je tiens à notre amitié. Je peux te prêter 30 € cette fois, mais je ne peux pas te prêter 80 €. Je voudrais que tu me rembourses avant vendredi."],["es","Sí, puedes usar las fotos","Le di permiso para usar las fotos en su portafolio, no en anuncios. Quiero pedirle que retire el anuncio hoy. Me sigue pareciendo bien que las use en su portafolio."],["pt-PT","Claro que sim","Posso ficar com a tua filha no sábado de manhã, mas não consigo ficar com ela todos os sábados. Podes perguntar-me antes de combinares a próxima vez?"]
];
const todo=examples.slice(+process.argv[3]||0,+process.argv[4]||5);
const times=[];
const count=todo.length;
if(process.argv.includes('--browser')){
 const {chromium}=await import('playwright-core');
 const browser=await chromium.launch({channel:'chrome'});
 try{
 for(const [lang,before,text] of todo){
  const page=await browser.newPage({viewport:{width:390,height:844}});
  page.setDefaultTimeout(10000);
  const first=s=>page.locator(s).first(),click=s=>first(s).click();
  try{
   await page.goto(new URL('/?lang='+lang,base).href,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(id=>document.documentElement.lang===id,lang);
   await click('.replay-panel>summary');
   await first('[id$=-said]:visible').fill(before);
   await first('[id$=-meant]:visible').fill(text);
   await click('.vd-preview:visible');
   await first('.vd-history-choice input:visible').check();
   const wait=page.waitForResponse(r=>r.url().endsWith('/api/studio'),{timeout:35000});
   const start=performance.now();
   await click('.vd-inline>button:visible');
   const response=await wait;
   if(!response.ok())throw Error('HTTP '+response.status()+' '+(response.headers()['x-editor-checks']||response.headers()['server-timing']));
   await first('.vd-inline blockquote:visible').waitFor();
   const ms=Math.round(performance.now()-start);
   console.log(lang,ms,response.headers()['x-editor-revision'],response.headers()['server-timing'],await page.locator('.vd-inline blockquote:visible').allTextContents());
   times.push(ms);
  }catch(e){console.error(lang,e.message.slice(0,180))}
  finally{await page.close()}
 }
 }finally{await browser.close()}
}
async function job(){
 while(todo.length){
 const [lang,before,text]=todo.shift();
 const start=performance.now();
 try{
 const r=await fetch(new URL('/api/studio',base),{method:'POST',headers:{'content-type':'application/json',origin:new URL(base).origin},body:JSON.stringify({lang,before,text,consent:true,shareBefore:true,action:'draft'}),signal:AbortSignal.timeout(35000)});
 const data=await r.text(),ms=Math.round(performance.now()-start);
 console.log(lang,r.status,ms,r.headers.get('x-editor-writer'),r.headers.get('x-editor-reviewer'),r.headers.get('x-editor-revision'),r.headers.get('server-timing'),r.headers.get('x-editor-checks')||'',data.startsWith('{')?data.slice(0,1100):'Non-JSON response');
 if(r.ok && (JSON.parse(data).warm||JSON.parse(data).direct))times.push(ms)
 }catch(e){console.log(lang,e.message)}
 }
}
if(!process.argv.includes("--browser"))await Promise.all([job(),job()]);
if(times.length!==count)process.exitCode=1;
times.sort((a,b)=>a-b);
const mid=Math.floor(times.length/2);
console.log('completed',times.length,'of',count,'median ms',!times.length?null:times.length%2?times[mid]:(times[mid]+times[mid-1])/2,'max ms',times.at(-1)??null);