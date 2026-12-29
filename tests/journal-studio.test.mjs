import {test} from 'node:test';
import assert from 'node:assert/strict';
import {onRequest} from '../journal-cloud/functions/api/studio.js';

const origin='https://venus-in-drafts.pages.dev';
const post=(env,data)=>onRequest({env:{...env,AI:{run:(model,options)=>options.messages[0].content.startsWith('Check two proposed')?
 {response:env.verdict??{aFacts:true,aMeaning:true,bFacts:true,bMeaning:true}}:env.AI.run(model,options)}},request:new Request(origin+'/api/studio',{method:'POST',headers:{origin,'content-length':String(JSON.stringify(data).length),'content-type':'application/json'},body:JSON.stringify(data)})});
test('A deadline is not the date of an appointment. Reject changed timing in every edition',async()=>{
  for(const [lang,cutoff,wrong] of [
    ['en','by Friday','on Friday'],['pt-BR','até sexta-feira','de sexta-feira'],['pt-PT','até sexta','na sexta'],
    ['fr','avant vendredi','pour vendredi'],['es','antes del viernes','el viernes']
  ]){
    const env={PILOT:{list:async()=>({keys:[]}),put:async()=>{}},AI:{run:async()=>({response:{warm:wrong,direct:cutoff,why:'Tone.'}})}};
    const result=await post(env,{action:'draft',lang,text:cutoff,consent:true});
    assert.equal(result.status,200);
    assert.deepEqual(await result.json(),{warm:'',direct:cutoff+'.',why:''});
  }
});
test('No consent or no contact never calls the AI binding',async()=>{
  let calls=0;
  const env={AI:{run:async()=>calls++},PILOT:{list:async()=>({keys:[]}),put:async()=>{}}};
  assert.equal((await post(env,{action:'draft',lang:'en',text:'Can I call tonight?'})).status,400);
  assert.equal((await post(env,{action:'draft',lang:'en',consent:true,text:'They asked for space. Can I call tonight?'})).status,422);
  assert.equal(calls,0);
});

test('AI filters out lost constraints without discarding a usable alternative',async()=>{
 for(const [text,bad,good] of [
 ['I can only finish one by 4. Which should I prioritize? The other by 10 tomorrow.', 'I can finish one by 4.', 'I can finish either by 4 and the other by 10 tomorrow. Which comes first?'],
 ['I can help this week only. Please ask me first.', 'I can always help.', 'I can only help this week. Please check with me first.'],
 ['I can send the files at 4.', 'I can send the files.', 'I can send the files at 4.']
 ]){
 const env={PILOT:{list:async()=>({keys:[]}),put:async()=>{}},AI:{run:async()=>({response:{warm:bad,direct:good,why:'Check the deadline.'}})}};
 const res=await post(env,{action:'draft',consent:true,lang:'en',text});
 assert.equal(res.status,200);
 assert.deepEqual(await res.json(),{warm:'',direct:good,why:''});
 }
});

test('A guest deadline does not add a new request for confirmation',async()=>{
 const line='I can host your parents on Saturday. I need your parents to leave by 8 because I have a 5 am start.';
 const env={PILOT:{list:async()=>({keys:[]}),put:async()=>{}},AI:{run:async()=>({response:{warm:line+' Please confirm if this works for you.',direct:line,why:'Review.'}})}};
 const res=await post(env,{action:'draft',consent:true,lang:'en',text:"I want to tell my flatmate I can host her parents on Saturday but I need them to leave by 8 because I have a 5 am start."});
 assert.equal((await res.json()).warm,line);
});
test('AI review rejects changed recipients and sensitive explanations',async()=>{
 for(const [text,bad,good] of [
 ["I want to tell my flatmate I can host her parents on Saturday but I need them to leave by 8 because I have a 5 am start.",'I can host your parents on Saturday. You need to leave by 8 because I have a 5 am start.','I can host your parents on Saturday, but they need to leave by 8 because I have a 5 am start.'],
 ["I want to tell my flatmate I can host her parents on Saturday but I need them to leave by 8 because I have a 5 am start.",'You can host her parents on Saturday. I need your parents to leave by 8 because you have a 5 am start.','I can host your parents on Saturday, but they need to leave by 8 because I have a 5 am start.'],
 ["I want to tell my flatmate I can host her parents on Saturday but I need them to leave by 8 because I have a 5 am start.",'I can host your parents on Saturday. I need them to leave by 8 because you have a 5 am start.','I can host your parents on Saturday, but they need to leave by 8 because I have a 5 am start.'],
 ['I am happy for her but can’t plan the shower after my miscarriage.','I can’t plan the shower after my miscarriage.','I’m happy for you, but I can’t plan the shower.']
 ]){
 const env={PILOT:{list:async()=>({keys:[]}),put:async()=>{}},AI:{run:async()=>({response:{warm:bad,direct:good,why:'Review the details.'}})}};
 const res=await post(env,{action:'draft',consent:true,lang:'en',text});
 assert.equal(res.status,200);
 assert.deepEqual(await res.json(),{warm:'',direct:good,why:''});
 }
});

test('Warmth never excuses harm or introduces blame in any language',async()=>{
 for(const [lang,bad,good] of [
  ['en','I know you didn’t mean any harm.','Please stop.'],
  ['fr','Je sais que tu voulais bien faire.','Je te demande d’arrêter.'],
  ['es','Sé que solo bromeabas.','Por favor, para.'],
  ['pt-BR','Sei que não foi por mal.','Por favor, pare.'],
  ['pt-PT','Sei que não fizeste por mal.','Peço-te que pares.'],
  ['en','I enjoyed our lunch.','I laughed at lunch.'],
  ['en','I felt uncomfortable.','I felt embarrassed.'],
  ['en','I’m probably too sensitive.','I felt uncomfortable.']
 ]){
  const env={PILOT:{list:async()=>({keys:[]}),put:async()=>{}},AI:{run:async()=>({response:{warm:bad+' '+good,direct:good,why:bad}})}};
  const res=await post(env,{action:'draft',lang,text:good,consent:true});
  assert.equal(res.status,200);
  const data=await res.json();assert.equal(data.warm,'');assert.equal(data.why,'');assert.equal(data.direct,good);
 }
});
test('Only verified variants are returned. No speculative rationale is shown',async()=>{
 const env={PILOT:{list:async()=>({keys:[]}),put:async()=>{}},AI:{run:async()=>({response:{warm:'Can you come on Sunday?',direct:'Are you coming on Sunday?',why:'She liked this one best.'}})}};
 const input={action:'draft',lang:'en',text:'Will you come on Sunday?',consent:true};
 for(const verdict of [{},{aFacts:'true',aMeaning:'true'},{aFacts:true,aMeaning:false,bFacts:false,bMeaning:true}]){
   assert.equal((await post({...env,verdict},input)).status,422);
 }
 assert.deepEqual(await (await post({...env,verdict:{bMeaning:true,bFacts:true}},input)).json(),{warm:'',direct:'Are you coming on Sunday?',why:''});
 assert.equal((await (await post(env,input)).json()).why,'');
});
test('Two-stage Worker passes only the submitted text and candidates to the review',async()=>{
 const requests=[];
 const text='Could you let me know by noon?';
 const env={PILOT:{list:async()=>({keys:[]}),put:async()=>{}},AI:{run:async(model,options)=>{
   requests.push(options);
   assert.equal(options.response_format.type,'json_schema');
   return requests.length===1?{response:{warm:'Would you let me know by noon?',direct:'Please let me know by noon.'}}:{response:{aFacts:false,aMeaning:true,bFacts:true,bMeaning:true}};
 }}};
 const result=await onRequest({env,request:new Request(origin+'/api/studio',{method:'POST',headers:{origin,'content-length':'120','content-type':'application/json'},body:JSON.stringify({action:'draft',lang:'en',consent:true,text})})});
 assert.equal(result.status,200);
 assert.equal(requests.length,2);
 assert.deepEqual(JSON.parse(requests[1].messages[1].content),{source:text,a:'Would you let me know by noon?',b:'Please let me know by noon.'});
 assert.deepEqual(await result.json(),{warm:'',direct:'Please let me know by noon.',why:''});
});

test('AI strips unsolicited confirmation requests and rejects formal corporate email voice for family',async()=>{
 const env={PILOT:{list:async()=>({keys:[]}),put:async()=>{}},AI:{run:async()=>({response:{warm:'Dear Aunt, Thank you for offering to facilitate an introduction. Best regards.',direct:'Thank you for offering to connect us, I am going to pass for now. Please let me know if that works for you.'}})}};
 const res=await post(env,{action:'draft',lang:'en',consent:true,text:'My aunt offered to introduce me to her boss. I want to thank her and pass for now.'});
 assert.equal(res.status,200);
 const body=await res.json();
 assert.equal(body.warm,'');
 assert.equal(body.direct,'Thank you for offering to connect us, I am going to pass for now.');
});

test('Reject unsupported addresses or renewed criticism even when the reviewer approves',async()=>{
 for(const [lang,before,text,warm,direct] of [
 ['es','Sin prisa','Necesito la llave antes del sábado.','Mamá, necesito la llave antes del sábado.','Necesito la llave antes del sábado, aunque dije que no había prisa.'],
 ['pt-BR','Dá uma olhada na aba de custos antes de pedir de novo.','Quero mostrar pra colega onde estão os valores sem fazer ela passar vergonha no grupo da equipe.','Olha a aba de custos antes de pedir de novo.','Os valores estão na aba de custos.'],
 ['en','Hi','I need the key by Friday.','Hey Sophie, I need the key by Friday.','I need the key by Friday.']
 ]){
 const env={PILOT:{list:async()=>({keys:[]}),put:async()=>{}},AI:{run:async()=>({response:{warm,direct}})}};
 const res=await post(env,{action:'draft',lang,text,before,shareBefore:true,consent:true});
 assert.equal(res.status,200);assert.deepEqual(await res.json(),{warm:'',direct,why:''});
 }
});
