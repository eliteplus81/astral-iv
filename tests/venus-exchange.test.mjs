import { test,after } from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {exchange,shareableNotes,directNotes,addressProblem} from '../journal/exchange.js';
import {cases,misses} from '../scripts/venus-contract.mjs';
const server=await createServer({configFile:false,server:{middlewareMode:true,watch:null,ws:false},optimizeDeps:{noDiscovery:true,include:[]}});
after(()=>server.close());
const {messageDraft}=await server.ssrLoadModule('/journal/reply.ts');
const {interpretMessage}=await server.ssrLoadModule('/journal/interpret.ts');
const {situationReading}=await server.ssrLoadModule('/journal/perspective.ts');
const {observe}=await server.ssrLoadModule('/journal/context.ts');
const {openingComparison}=await server.ssrLoadModule('/journal/trajectory.ts');
const lang=l=>global.document={documentElement:{lang:l}};

test('Local drafts preserve the fixed five-edition contract',()=>{
 for(const [i,[l,before,n]] of cases.entries()){
  lang(l);
  const {line}=messageDraft(n,s=>s,before);
  assert.ok(line,'blank '+(i+1));
  assert.deepEqual(misses(i,line),[],(i+1)+' '+line);
  assert.equal(addressProblem(n,line),'');
 }
});

test('Interpretations name the misunderstanding and retain the user’s sign perspective',()=>{
 for(const [i,rx] of [/money can wait/i,/permissão/i,/sans toi/i,/apresentação toda/i,/sin ti/i].entries()){
  const [l,b,n]=cases[i];lang(l);
  const r=interpretMessage(b,n,3);
  assert.match(r.headline,rx);
  const s=observe(n,b);
  for(const role of [0,1,2,3]){
   const variants=new Set(Array.from({length:12},(_,core)=>situationReading(s,core,role)));
   assert.equal(variants.size,12);
   assert.ok(!variants.has(''));
  }
 }
 for(const [i,rx] of [[8,/dinheiro/],[9,/visita/],[10,/responsibility/],[13,/presença/],[14,/responsabilidade/]]){
  const [l,b,n]=cases[i];lang(l);
  assert.match(interpretMessage(b,n,3).signBridge.coreQuestion,rx);
 }
});

test('Changing the recipient cannot convert a third party or put a private aside into a public line',()=>{
 const n=cases[0][2];
 assert.equal(exchange(n).recipient,'my sister');
 assert.equal(exchange(n,'','other').recipient,'');
 assert.equal(directNotes(n,exchange(n,'','group')),n);
 assert.equal(exchange('Can you ask my sister if she has time?').recipient,'');
 assert.equal(exchange('I miss my brother and my sister.').recipient,'');
 assert.equal(directNotes("I'm proud of my sister's work.",exchange("I'm proud of my sister's work.")),"I'm proud of my sister's work.");
 assert.equal(addressProblem(n,n),'recipient');
 assert.equal(addressProblem(n,'Could you repay the loan?'),'affection');
 assert.equal(shareableNotes(cases[2][2]),'J’espérais y aller avec ma meilleure amie pour nos dix ans d’amitié.');
 assert.match(shareableNotes('Tenho medo de parecer carente, mas preciso de ajuda.'),/ajuda/);
 assert.equal(interpretMessage('They asked for space',n,3),null);
});

test('Different openings are compared only for the same goal and context with enough actual feedback',()=>{
 const sample=Array.from({length:6},(_,i)=>({at:Date.now()-i*86400000,aim:1,held:0,step:1,result:i<3?1:3,where:2,opening:i<3?2:3,sign:3}));
 assert.deepEqual(openingComparison(sample)?.counts.map(c=>c.understood),[3,0]);
 for(const change of [{aim:2},{where:1},{result:4},{result:0},{result:5},{step:4},{opening:undefined}]){
  assert.equal(openingComparison([{...sample[0],...change},...sample.slice(1)]),null);
 }
 assert.equal(openingComparison(sample.map(x=>({...x,at:Date.now()}))),null);
});

test('Unseen 5-language scenarios resolve single/group addressees, strip private shame without losing deadlines, and keep sign questions relevant',async()=>{
 const {meaning}=await import('../journal/meaning-check.js');
 // PT-BR friend money: infers recipient + strips shame while keeping deadline
 const br='Paguei os R$ 140 do Uber e dos ingressos da minha amiga no show do mês passado. Tenho vergonha de cobrar, mas preciso desse dinheiro até quinta-feira pra pagar o cartão.';
 assert.equal(exchange(br).recipient,'minha amiga');
 assert.equal(exchange(br).privateFear,true);
 assert.match(shareableNotes(br),/preciso desse dinheiro até quinta-feira/i);
 assert.doesNotMatch(shareableNotes(br),/vergonha/i);
 assert.equal(addressProblem(br,'Eu paguei os R$ 140 da minha amiga. Tenho vergonha de cobrar.'),'private');
 assert.equal(addressProblem(br,'Eu paguei os R$ 140 da minha amiga até quinta-feira.'),'recipient');

 // EN roommate: strips "nagging roommate" without losing "I really love living with her", infers person addressee, and blocks 3rd-person leak
 lang('en');
 const room="I don't want to be the nagging roommate, and I really love living with her, but her pans have been sitting in the sink for four days and I can't cook dinner. Can she wash them tonight before 9?";
 assert.equal(exchange(room).audience,'person');
 assert.equal(addressProblem(room,"I really love living with her, but her pans are in the sink. Could she wash them tonight before 9?"),'recipient');
 assert.equal(addressProblem(room,"I really love living with you, but your pans are in the sink. Could you wash them tonight before 9?"),'');
 assert.match(shareableNotes(room),/^I really love living with her, but her pans/i);
 assert.doesNotMatch(shareableNotes(room),/nagging/i);

 // PT-PT exhaustion + treating friend to lunch is declining (NOT money), pronoun-only addressee is person, & benign reassurance is NOT privateFear
 lang('pt-PT');
 const pt='Estou completamente esgotada esta semana e não consigo ir ao aniversário dela no sábado à noite. Não quero que pense que estou chateada, só preciso de descansar e quero pagar-lhe um almoço na próxima semana.';
 assert.notEqual(exchange(pt,'Vamos vendo então').topic,'money');
 assert.equal(exchange(pt,'Vamos vendo então').audience,'person');
 assert.equal(exchange(pt,'Vamos vendo então').privateFear,false);
 assert.match(directNotes(pt,exchange(pt,'Vamos vendo então')),/ao teu aniversário.*penses.*pagar-te/);
 assert.equal(meaning(pt).request,false);
 assert.equal(observe(pt,'Vamos vendo então').situation,'declining');

 // PT-PT family body-comment boundary gets Cancer boundary reflection, NEVER invalidating "pedir consolo"
 const ptMom='A minha mãe anda a comentar o meu peso sempre que jantamos em família. Gosto muito de ir almoçar ao domingo, mas quero pedir-lhe para não voltar a falar do meu corpo à mesa.';
 assert.equal(exchange(ptMom,'Está tudo bem, mãe, não te preocupes!').topic,'boundary');
 assert.doesNotMatch(interpretMessage('Está tudo bem, mãe, não te preocupes!',ptMom,3).signBridge.coreQuestion,/consolo/i);

 // FR partner silence gets timing topic (not hosting-visit parents) + infers mon copain
 lang('fr');
 const fr="Mon copain n'a pas répondu depuis hier soir alors qu'on devait organiser le week-end chez ses parents. J'ai peur d'avoir l'air jalouse ou étouffante, mais j'ai besoin qu'on décide ce soir pour les billets de train.";
 assert.equal(exchange(fr,'Non mais t’inquiète, profite bien de ta soirée !').recipient,'mon copain');
 assert.equal(exchange(fr,'Non mais t’inquiète, profite bien de ta soirée !').topic,'timing');
 assert.match(shareableNotes(fr),/besoin qu'on décide ce soir/i);
 assert.doesNotMatch(shareableNotes(fr),/jalouse/i);

 // ES group dinner infers plural group & rejects third-person "mis amigos"
 lang('es');
 const es='El restaurante que eligieron mis amigos cuesta 60 € por persona y este mes no me lo puedo permitir. Me da vergüenza decir que no tengo dinero, pero quiero ir a tomar algo después o proponer un sitio de máximo 25 €.';
 assert.equal(exchange(es,'Por mí lo que digan todos, está perfecto!').group,true);
 assert.equal(addressProblem(es,'El restaurante que eligieron mis amigos cuesta 60 €.'),'recipient');
 assert.match(shareableNotes(es),/25 €/);
 assert.doesNotMatch(shareableNotes(es),/vergüenza/i);
});
