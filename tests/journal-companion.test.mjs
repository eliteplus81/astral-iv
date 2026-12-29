import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {onRequest} from '../journal-cloud/functions/api/studio.js';
import {contradicts} from '../journal/meaning-check.js';
const server=await createServer({configFile:false,server:{middlewareMode:true,watch:null,ws:false},optimizeDeps:{noDiscovery:true,include:[]}});
after(()=>server.close());
const {messageDraft,addressRecipient}=await server.ssrLoadModule('/journal/reply.ts');
const {observe}=await server.ssrLoadModule('/journal/context.ts');
const {trajectory}=await server.ssrLoadModule('/journal/trajectory.ts');
const {situationReading}=await server.ssrLoadModule('/journal/perspective.ts');
const samples=[["I can’t believe you did that","I’m so touched that you flew in for my graduation. I meant it as a compliment and I want to thank you."],
["must be nice to have concert money lol","My sister still owes me $85 for Mom’s birthday cake. I feel stupid asking again but I need it for groceries by Friday. I don’t want her to think I’m judging what she spends."],
["You really didn't have to do that","I'm grateful she brought me dinner after my move. I want to make sure she knows how much it meant."],
["You really didn't have to do that","I'm embarrassed my dad called my landlord for me. I want him to let me handle it myself next time."],
["no rush, whenever","I do need the keys back by 8 tomorrow morning because the cleaner is coming. Could you leave them with the concierge tonight?"],
["That's brave of you 😅","I meant I admire her for going back to school at 30. I'm worried it sounded like I think she's too old."],
["lol since when is my place the default afterparty?","I still want to come to dinner on Saturday. I can't host after because my roommate works at 6. Please ask me before telling everyone they can come over."],
["Já mandei a planilha ontem. Dá uma olhada na aba de custos antes de pedir de novo.","Quero mostrar pra colega onde estão os valores sem fazer ela passar vergonha no grupo da equipe.","pt-BR"],
["lol keep the sweater, it looks better on you anyway","I feel silly asking for it back. I actually want my grandma's hand-knit sweater back by Friday."],
["Pronto, apresente então a doutora. Fica mais simples.","Fiquei nervosa e acho que a minha orientadora de estágio percebeu que eu não queria apresentar. Fiz o mapa das zonas de sombra e gostava de ser eu a explicá-lo na reunião de quinta-feira. Só preciso de ensaiar com ela na quarta.","pt-PT"],
["Pas urgent","J’ai besoin de la clé avant samedi.","fr"],
["Sin prisa","Necesito la llave antes del sábado.","es"]];
test('Keep commitments and omit private fears across five editions',()=>{
 const required=[/you flew in/,/pay me back.*85.*by Friday/,/you brought me dinner/,/you let me handle it/,/no rush.*8.*tonight/,/admire you.*school at 30/,/can.t host.*ask me.*they can/,/aba de custos/,/could keep it.*back by Friday/,/mapa.*consigo na quarta/,/pressait pas.*avant samedi/,/prisa.*antes del sábado/];
 samples.forEach(([sent,text,lang='en'],i)=>{
 global.document={documentElement:{lang}};
 const {line}=messageDraft(text,s=>s,sent);
 assert.match(line,required[i]);assert.doesNotMatch(line,/too old|stupid|groceries|silly|vergonha|nervosa/);
 });
 assert.equal(addressRecipient(samples[6][1],'en'),'');
 assert.equal(contradicts(samples[6][1],samples[6][1].replace('they can','you can')),true);
 assert.equal(contradicts(samples[0][1],'Thank you for my graduation.'),true);
});
test('All twelve sign paths use four distinct questions in the current situation',()=>{
 for(const i of [0,4,6,7,8,10,11]){
 const [sent,text,lang='en']=samples[i];global.document={documentElement:{lang}};
 const scene=observe(text,sent);
 assert.ok(scene.tension);
 const readings=new Set();
 for(let core=0;core<12;core++)for(let role=0;role<4;role++)readings.add(situationReading(scene,core,role));
 assert.equal(readings.size,48);
 }
});
test('History requires comparable entries and feedback',()=>{
 global.document={documentElement:{lang:'en'}};
 const entries=Array.from({length:6},(_,i)=>({at:Date.now()-i*2*86400000,where:i<3?0:1,aim:2,held:1,result:i<3?1:2,step:1,opening:3,sign:-1}));
 const show=a=>trajectory(a).join(' ');
 assert.match(show(entries),/Work or study 3 \/ 3.*Family 0 \/ 3/);
 for(const change of [{result:4},{result:0},{aim:3},{where:undefined},{opening:undefined},{step:4}])assert.doesNotMatch(show([{...entries[0],...change},...entries.slice(1)]),/same intention/);
 assert.match(show(entries.map((x,i)=>({...x,where:1,opening:i<3?2:0}))),/Earlier → recent/);
});
test('Separate consent and isolated verification of prior context',async()=>{
 const requests=[],origin='https://venus-in-drafts.pages.dev';
 const env={PILOT:{list:async()=>({keys:[]}),put:async()=>{}},AI:{run:async(_,opts)=>{
 requests.push(opts);return {response:requests.length===1?{warm:'I know I said no rush. Please return my bag by Friday.',direct:'Give my bag back by Friday.'}:{aMeaning:true,aFacts:true,bMeaning:false,bFacts:true}};
 }}};
 const post=extra=>onRequest({env,request:new Request(origin+'/api/studio',{method:'POST',headers:{origin,'content-length':'200','content-type':'application/json'},body:JSON.stringify({action:'draft',lang:'en',consent:true,text:'Please return my bag by Friday.',before:'No rush',...extra})})});
 assert.equal((await post({})).status,400);
 assert.equal((await post({shareBefore:true,before:'They asked for space'})).status,422);
 assert.equal(requests.length,0);
 const res=await post({shareBefore:true});
 assert.equal(res.status,200);assert.equal((await res.json()).direct,'');
 assert.equal(requests.length,2);
 for(const opts of requests)assert.equal(JSON.parse(opts.messages[1].content).earlierMessage,'No rush');
 assert.deepEqual(requests[0].response_format.json_schema.required,['warm','direct']);assert.match(requests[0].messages[0].content,/desired outcome/);
 assert.equal(JSON.parse(requests[1].messages[1].content).privateConcern,undefined);
});
