import {test} from 'node:test';
import assert from 'node:assert/strict';
import {onRequest} from '../journal-cloud/functions/api/studio.js';
const primary='@cf/deepseek-ai/deepseek-v4.1-flash-1214',backup='@cf/openai/gpt-oss-120b';
const writer={warm:'Can you come on Sunday?',direct:'Are you coming on Sunday?'};
const review={aFacts:true,aMeaning:true,bFacts:true,bMeaning:true};
const origin='https://venus-in-drafts.pages.dev';
async function run(sequence,input={}){
 const calls=[],keys=[];
 const body=JSON.stringify({action:'draft',lang:'en',text:'Will you come on Sunday?',consent:true,...input});
 const result=await onRequest({request:new Request(origin+'/api/studio',{method:'POST',headers:{origin,'content-type':'application/json','content-length':String(body.length)},body}),env:{
  PILOT:{list:async()=>({keys:[]}),put:async k=>keys.push(k)},
  AI:{run:async(model,options)=>{
   calls.push(model);assert.equal(options.reasoning_effort,model===primary?'none':'low');
   const v=sequence.shift();
   if(v instanceof Error)throw v;
   return {response:v};
  }}
 }});
 return {calls,keys,status:result.status,body:await result.json(),headers:result.headers};
}
test('Uses Flash on both stages in all editions without availability probes',async()=>{
 for(const lang of ['en','fr','es','pt-BR','pt-PT']){
 const r=await run([writer,review],{lang});
 assert.equal(r.status,200);assert.deepEqual(r.calls,[primary,primary]);
 assert.equal(r.keys.length,1);assert.equal(r.headers.get('x-editor-reviewer'),'deepseek-v4.1-flash-1214');
 }
});
test('Unavailable Flash falls back once and the next request automatically upgrades',async()=>{
 const first=await run([new Error('model not available'),writer,review]);
 assert.deepEqual(first.calls,[primary,backup,backup]);
 assert.equal(first.status,200);assert.equal(first.keys.length,1);
 assert.equal(first.headers.get('x-editor-writer'),'gpt-oss-120b');
 const second=await run([writer,review]);assert.deepEqual(second.calls,[primary,primary]);
});
test('Reviewer outage keeps writer result private until verification',async()=>{
 const r=await run([writer,new Error('model not enabled'),review]);
 assert.equal(r.status,200);assert.deepEqual(r.calls,[primary,primary,backup]);
 assert.equal(r.headers.get('x-editor-writer'),'deepseek-v4.1-flash-1214');
 assert.equal(r.headers.get('x-editor-reviewer'),'gpt-oss-120b');
 const fail=await run([writer,new Error('model not enabled'),new Error('model unavailable')]);
 assert.equal(fail.status,503);assert.equal(fail.body.warm,undefined);
});
test('No extra inference after negative reviews, malformed answers, quota or consent failures',async()=>{
 for(const value of [new Error('quota exceeded'),new Error('rate limit'),new Error('blocked by policy'),{},'SKIP']){
 const r=await run([value]);assert.deepEqual(r.calls,[primary]);assert.ok(r.status>=400);
 }
 const denied=await run([writer,{aFacts:false,bFacts:false}]);
 assert.deepEqual(denied.calls,[primary,primary]);assert.equal(denied.status,422);
 for(const input of [{consent:false},{text:'They asked for space.'},{before:'Private'}]){
 const r=await run([],input);assert.deepEqual(r.calls,[]);assert.equal(r.keys.length,0);
 }
});
test('Embedded verdicts and mixed prose never count as approval',async()=>{
 for(const value of ['Maybe '+JSON.stringify(review),JSON.stringify(review)+' rejected','<think>'+JSON.stringify(review)+'</think>']){
  const r=await run([writer,value]);
  assert.equal(r.status,422);assert.equal(r.body.warm,undefined);
  assert.match(r.headers.get('server-timing'),/writer-primary;dur=\d+, reviewer-primary;dur=\d+/);
 }
 const broken=await run(['analysis '+JSON.stringify(writer)]);
 assert.equal(broken.status,422);assert.deepEqual(broken.calls,[primary]);
});
test('Cancellation prevents a subsequent model call',async()=>{
 const {editorSession}=await import('../journal-cloud/editor-model.js');
 const abort=new AbortController();
 let called=0;
 const generate=editorSession({run(){called++}}, {},abort.signal);
 abort.abort();
 await assert.rejects(generate('Writer',{}),/cancelled/);
 assert.equal(called,0);
});

test('An old dismissal must not reappear as the current conclusion',async()=>{
 const r=await run([{warm:"I miss our walks. I guess you can go alone.",direct:'I miss our walks. Can I join you next time?'},review],{text:'I miss our walks. Can I come next time?',before:'I guess you can go alone.',shareBefore:true});
 assert.equal(r.status,200);assert.equal(r.body.warm,'');assert.match(r.body.direct,/join you/);
});

test('Recurring days allow a weekday modifier but no invented appointment or changed day',async()=>{
 const text='I miss our Sundays. Can I join sometimes?';
 for(const wrong of ['Can I join next Sunday?', 'I miss our Saturdays. Can I join sometimes?','Can I join on Sunday?']){
 const direct='I miss our Sunday walks. Can I join sometimes?';
 const r=await run([{warm:wrong,direct},review],{text});
 assert.equal(r.status,200);assert.equal(r.body.warm,'');assert.equal(r.body.direct,direct);
 }
});

test('A pair stays a pair without inventing a group',async()=>{
 const direct="I'm glad you two clicked. Can I come too?";
 for(const warm of ["I'm glad you and the guys clicked.","I'm glad you and the friends clicked."]){
 const r=await run([{warm,direct},review],{text:"I'm glad my two closest friends clicked. Can I come too?"});
 assert.equal(r.status,200);assert.equal(r.body.warm,'');assert.equal(r.body.direct,direct);
 }
});

import {meaning} from '../journal/meaning-check.js';
test('Tone guidance does not mask a separate request',()=>{
 for(const tone of ['Não quero que te sintas obrigada','No quiero que te sientas presionada']){
  assert.equal(meaning(tone).request,false);
  assert.equal(meaning(tone+'… OK?').request,true);
 }
 assert.equal(meaning('Não quero que publiques isto').request,true);
});

test('An approved alternative still cannot expose private instructions or invent a messenger',async()=>{
 for(const [lang,text,warm,direct] of [
  ['en','I miss our walks. I want to go without making her feel pressured.', 'I miss our walks. Can I come without making you feel pressured?', 'I miss our walks. Can I come too?'],
  ['pt-BR','Quero mostrar pra colega onde estão os valores.', 'Pode mostrar pra ela onde estão os valores.', 'Os valores estão aqui.']
 ]){
  const r=await run([{warm,direct},review],{lang,text});
  assert.equal(r.status,200);assert.equal(r.body.warm,'');assert.equal(r.body.direct,direct);
 }
});

test('5-language safeguards: accent-free PT-BR/ES weekdays, natural ES/FR refusals, IG engagement, and ES emotional context',async()=>{
 // PT-BR unaccented weekdays ("sabado", "terca") match properly accented AI output ("sábado", "terça") without false 422
 const br=await run([{
   warm:'Não consigo ir sábado, mas posso na terça.',
   direct:'Sábado não dá para mim, mas terça eu consigo.'
 },review],{lang:'pt-BR',text:'Nao consigo ir sabado, mas posso terca.'});
 assert.equal(br.status,200);
 assert.match(br.body.warm,/sábado.*terça/i);

 // Natural Spanish refusal phrasing ("no voy a poder") and French ("je ne pourrai pas") pass cleanly
 const esRef=await run([{
   warm:'Gracias por invitarme, pero el viernes no voy a poder ir.',
   direct:'El viernes no podré ir.'
 },review],{lang:'es',text:'No puedo ir el viernes.'});
 assert.equal(esRef.status,200);
 assert.match(esRef.body.warm,/no voy a poder/i);

 const frRef=await run([{
   warm:'Je sais que j’avais dit oui pour samedi, mais je ne pourrai pas venir finalement.',
   direct:'Je ne pourrai pas venir samedi finalement.'
 },review],{lang:'fr',before:'Oui bien sûr, je viens samedi.',shareBefore:true,text:'Finalement je ne peux pas venir samedi.'});
 assert.equal(frRef.status,200);
 assert.match(frRef.body.warm,/j’avais dit oui/i);

 // EN Instagram engagement congrats (including standalone "Congratulations!" / "Congrats!") passes cleanly
 const enIg=await run([{
   warm:'Congratulations! I’m so happy for you and would love to catch up once things settle.',
   direct:'Congrats! I’m really happy for you and hope we can grab coffee soon.'
 },review],{lang:'en',text:'I found out my friend got engaged on Instagram. I am happy for her and want to congratulate her today.'});
 assert.equal(enIg.status,200);
 assert.match(enIg.body.warm,/Congratulations/i);
 assert.match(enIg.body.direct,/Congrats/i);

 // ES emotional context stripped into cold logistics is caught, while preserving the feeling passes
 const esFeel=await run([{
   warm:'¿Podemos vernos esta semana?',
   direct:'Me dolió no verte ayer, pero me gustaría que nos viéramos esta semana.'
 },review],{lang:'es',text:'Me dolió mucho que no vinieras. Quiero verte esta semana.'});
 assert.equal(esFeel.status,200);
 assert.equal(esFeel.body.warm,'');
 assert.match(esFeel.body.direct,/Me dolió/i);
});
