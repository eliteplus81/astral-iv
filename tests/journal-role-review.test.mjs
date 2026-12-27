import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createServer} from 'vite';
test('Conversation meaning and sign interpretations',async t=>{
 const server=await createServer({configFile:false,server:{middlewareMode:true,watch:null,ws:false},optimizeDeps:{noDiscovery:true,include:[]}});
 try{
  const {messageDraft}=await server.ssrLoadModule('/journal/reply.ts');
  const {contextualLens}=await server.ssrLoadModule('/journal/intent.ts');
  const {readMeaning}=await server.ssrLoadModule('/journal/message-roles.ts');
  const draft=s=>messageDraft(s,x=>x).line;
  const samples=[
  "I offered to water my neighbour’s plants while she’s away. I can pop in on Wednesday and Friday but I can’t feed the cat twice a day. She needs to find someone else for that.",
  "I don't want to make a big deal of this, but I was hurt that she posted a video of me crying at the party. I want her to delete the story today and ask me next time.",
  "My sister told me she’s pregnant. I’m happy for her. I don’t want her to think I’m avoiding her, I just can’t be the one to plan the shower after my miscarriage.",
  "I want to tell my flatmate I can host her parents on Saturday but I need them to leave by 8 because I have a 5 am start.",
  "I can sew the costumes for the show. I can’t buy the fabric. Can they reimburse me before I order it?",
  "I meant she could send my CV to Maya, not to her whole team. Can she check with me before forwarding it to anyone else?"
];
  await t.test('offers, people, permission, timing and optional disclosure',()=>{
   const lines=samples.map(draft);
   assert.match(lines[0],/Wednesday and Friday.*your plants.*can’t feed the cat.*someone else/);
   assert.match(lines[1],/hurt.*delete the story today.*ask me first/);
   assert.match(lines[2],/happy for you.*not avoiding you.*can’t.*plan the shower/);
   assert.doesNotMatch(lines[2],/miscarriage|avoiding her/);
   assert.match(lines[3],/your parents on Saturday.*need them to leave by 8.*5 am/);
   assert.match(lines[4],/sew.*can’t buy.*reimburse me before I order it/);
   assert.match(lines[5],/CV to Maya.*not to your whole team.*check with me/);
   assert.equal(draft("I can call on Tuesday. Don't mention my diagnosis."),'I can call on Tuesday.');
   assert.equal(draft('Tell my roommate I can drive her cousin but I need him to leave by 8.'),'');
   assert.equal(draft(samples[3]+' They asked for space.'),'');
   assert.equal(draft(samples[3]+' But only if the train is running.'),'');
   assert.equal(draft('I want to decline because of my diagnosis.'),'');
   assert.match(draft('Tell my colleague I can meet his clients on Monday but I need them to arrive before 11.'),/your clients.*need them to arrive before 11/);
  });
  await t.test('five regional workplace handoffs',()=>{
   for(const [lang,note,expected] of [
  [
    "pt-BR",
    "Eu disse que podia revisar a proposta, mas não consigo apresentar na reunião de amanhã. Quero pedir que o Bruno apresente a parte dele.",
    "Posso revisar a proposta, mas não consigo apresentar na reunião de amanhã. Bruno, você pode apresentar sua parte?"
  ],
  [
    "pt-PT",
    "Disse que podia rever o orçamento, mas não posso ir à reunião de sexta-feira. Quero pedir que a Rita apresente a parte dela.",
    "Posso rever o orçamento, mas não posso ir à reunião de sexta-feira. Rita, podes apresentar a tua parte?"
  ],
  [
    "es",
    "Dije que podía revisar el informe, pero no puedo ir a la reunión del martes. Quiero pedirle a Luis que presente su parte.",
    "Puedo revisar el informe, pero no puedo ir a la reunión del martes. Luis, ¿puedes presentar tu parte?"
  ],
  [
    "fr",
    "J’ai dit que je pouvais relire le dossier, mais je ne peux pas venir lundi. Je voudrais demander à Manon de présenter sa partie.",
    "Je peux relire le dossier, mais je ne peux pas venir lundi. Manon, tu peux présenter ta partie ?"
  ],
  [
    "en",
    "I said I could edit the outline, but I can’t join the meeting tonight. I want to ask Nora to present her part.",
    "I can edit the outline, but I can’t join the meeting tonight. Nora, could you present your part?"
  ]
])assert.equal(readMeaning(note,lang)?.line,expected);
  });
  await t.test('twelve different approaches to caring responsibilities',()=>{
   const care="I want to help my brother look after Dad without becoming the one who schedules all his appointments.";
   const answers=Array.from({length:12},(_,i)=>contextualLens(care,i));
   assert.equal(new Set(answers).size,12);
   assert.match(answers[3],/calendar.*care/);
   assert.match(draft(care),/Dad.*schedule all the appointments/);
  });
 }finally{await server.close()}
});

