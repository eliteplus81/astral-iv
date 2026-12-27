import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'vite';
const server=await createServer({configFile:false,server:{middlewareMode:true,watch:null,ws:false},optimizeDeps:{noDiscovery:true,include:[]}});
after(()=>server.close());
const {messageDraft}=await server.ssrLoadModule('/journal/reply.ts');
const {observe,adjust}=await server.ssrLoadModule('/journal/context.ts');
const {trajectory}=await server.ssrLoadModule('/journal/trajectory.ts');
const {situationReading}=await server.ssrLoadModule('/journal/perspective.ts');
const local=lang=>{global.document={documentElement:{lang}}};
const sample=[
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
 ]
];
test('A past yes matters only for the same agreement',()=>{
 local('en');
 const [yes,s]=sample[0];
 const draft=messageDraft(s,v=>v,yes);
 assert.match(draft.line,/made it sound.*\$40.*\$180.*truck.*before you book/);
 for(const before of ['','Maybe we can split it','Can we split it?','I can only split $40','Let’s split rent','I can go Saturday','Let’s not split it','I can split it if you need me to']){
   assert.doesNotMatch(messageDraft(s,v=>v,before).line,/made it sound/);
 }
 assert.equal(adjust(s,'They asked for space'),null);
 assert.equal(observe('Can he help without me sounding rude?').situation,'other');
});
test('A public correction can be repaired without walking back the facts',()=>{
 local('fr');const [prior,s]=sample[1];
 assert.match(messageDraft(s,v=>v,prior).line,/dire « encore ».*chiffres.*pas sur ton travail/);
 assert.doesNotMatch(messageDraft(s,v=>v,'OK').line,/encore|ton travail/);
});
test('Exclusion stays with all four perspectives in each edition',()=>{
 const [before,s]=sample[2];const scene=observe(s,before);
 for(const lang of ['fr','en','pt-PT','pt-BR','es']){
   local(lang);
   for(let i=0;i<12;i++){
    const roles=[0,1,2,3].map(j=>situationReading(scene,i,j));
    assert.ok(roles.every(x=>x.length>15&&!/effort deserves/.test(x)));
    assert.equal(new Set(roles).size,4);
   }
 }
});
test('History needs matching reported evidence across days, excluding open drafts and deliberate silence',()=>{
 local('en');
 const rows=Array.from({length:6},(_,i)=>({at:Date.UTC(2026,1,1+i*2),aim:1,step:i<3?2:1,result:1,held:2,where:i<3?1:0,opening:0,sign:1}));
 for(const r of [rows.slice(0,2),rows.map(x=>({...x,at:1})),rows.map(x=>({...x,result:0,step:0})),rows.map(x=>({...x,result:5})),rows.slice(0,3).map(x=>({...x,opening:undefined}))])assert.deepEqual(trajectory(r),[]);
 assert.match(trajectory(rows).join(' '),/6 \/ 6.*Kept my limit.*3 \/ 3.*0 \/ 3/s);
 assert.match(trajectory(rows.map((x,i)=>({...x,step:i<3?1:3,opening:1}))).join(' '),/circumstances.*Direct requests/s);
});
const {gaps,contradicts}=await server.ssrLoadModule('/journal/meaning-check.js');
const {focusQuestion,candidateParts}=await server.ssrLoadModule('/journal/dialogue.ts');
const examples=[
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
 ]
];
test('A casual yes and a request to avoid a topic are inseparable',()=>{
 local('en');
 const [prior,source]=examples[0];
 const draft=messageDraft(source,s=>s,prior);
 assert.match(draft.line,/want to go for drinks with you.*birthday.*manager.*work-free/i);
 assert.ok(gaps(source,'Can we keep it work free for one night?').includes('reassure'));
 assert.doesNotMatch(situationReading(observe(source,prior),6,0),/handoff/i);
 assert.match(messageDraft('I still want to come to the picnic with her. I don’t want to talk about the breakup. Could we keep it light?',x=>x).line,/picnic with you.*breakup.*keep it light/);
});
test('Reassurance, boundaries and recipients survive across editions',()=>{
 const cases=[["I can fix the first half","She just wanted me to listen. I jumped straight into edits. I want to apologize and ask if she wants company."],["no thanks","I still want to come to the picnic with her. I don't want to talk about the breakup. Could we keep it light?"],["da igual","mi madre contó lo de mi ruptura sin preguntarme. me dolió. quiero que me pregunte antes de contar mis cosas.","es"],["esquece","a minha mãe contou à família que mudei de casa sem me perguntar. fiquei triste. quero que me pergunte antes.","pt-PT"],["Laisse tomber","Ma mère a annoncé ma grossesse sans me demander. Ça m’a fait de la peine. Je veux qu’elle me demande avant d’en parler.","fr"],["claro","Eu quero muito ver minha amiga. Não quero falar do meu ex. Podemos mudar de assunto?","pt-BR"],["ok","I want to see her. I don't want to discuss my salary. Can we talk about something else?"]];
 const patterns=[/sorry.*listen.*company/i,/picnic.*breakup.*light/,/Mamá,.*dolió.*preguntas/,/Mãe,.*triste.*perguntas-me/,/Maman,.*peine.*Tu peux/,/te ver.*ex.*Podemos/,/see you.*salary.*something else/];
 for(const [i,[before,x,lang='en']] of cases.entries()){
   local(lang);const proposal=messageDraft(x,v=>v,before);
   assert.match(proposal.line,patterns[i]);assert.deepEqual(gaps(x,proposal.line),[]);
   assert.equal(messageDraft(x,v=>v,'They asked for space').line,'');
 }
});
test('Check each request, owner and permission scope before suggesting a message',()=>{
 for(const [i,rx] of [[1,/Mãe,.*sem graça.*fala comigo antes/],[3,/£90.*train.*deposit/],[4,/you could use.*your portfolio.*Instagram.*close-up.*others/],[5,/until 3.*closing.*two hours/],[6,/mimicked.*actual name.*nickname/],[7,/hurt.*missed my show.*coming on Sunday/],[8,/relire.*réécrire.*Thomas.*ta version.*jeudi midi/]]){
   const [before,x,lang='en']=examples[i];local(lang);
   assert.match(messageDraft(x,v=>v,before).line,rx);
 }
 assert.equal(contradicts(examples[7][1],'Can you come to my show on Sunday?'),true);
 assert.equal(contradicts(examples[6][1],'Please stop laughing at my name.'),true);
 assert.ok(gaps(examples[6][1],'Please stop.').includes('identity'));
});
test('Listening is about the reply, even if the evidence is in a separate field',()=>{
 local('en');const raw="I offered to fix the CV. I just wanted you to listen.";
 assert.match(focusQuestion(raw,'','I can help'),/company/);
 assert.match(focusQuestion(raw,'','I can listen'),/advice/);
 for(let i=0;i<12;i++){
  const role=situationReading(observe(raw),i,3);
  assert.match(role,/willing to listen/);
 }
});
test('Check-ins compare only observed settings and never turn silence into rejection',()=>{
 local('en');
 const series=Array.from({length:6},(_,i)=>({at:Date.UTC(2026,1,i+1),aim:9,step:i<3?1:2,result:3,held:2,where:i<3?2:4,sign:1}));
 assert.match(trajectory(series).join(' '),/yes that sounded like a no.*Friends.*Partner or date/s);
 assert.doesNotMatch(trajectory(series.map(x=>({...x,result:4}))).join(' '),/rejection/);
 assert.doesNotMatch(trajectory(series.slice(1)).join(' '),/Partner or date/);
});
test('The editable fallback retains direct clauses and omits sensitive context', async()=>{
 local('en');

 assert.deepEqual(candidateParts("I can help Tuesday. I can't drive. Could you pick me up?",''),['I can help Tuesday.','I can’t drive.','Could you pick me up?']);
 for(const raw of ["Don't mention my diagnosis. I can help.","They asked for space. Can we talk?","My neighbour wants to borrow my car. I'm afraid of her."])assert.deepEqual(candidateParts(raw,''),['','','']);
});
