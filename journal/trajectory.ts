import {localText as l} from './intent';

export type Entry={at:number,aim:number,held:number,result:number,step:number,sign:number,where?:number,opening?:number};
export const settings=()=>[
 l('Work or study','Trabalho ou estudos','Trabalho ou estudos','Travail ou études','Trabajo o estudios'),
 l('Family','Família','Família','Famille','Familia'),
 l('Friends','Amizades','Amizades','Amitiés','Amistades'),
 l('At home','Em casa','Em casa','À la maison','En casa'),
 l('Partner or date','Relação ou encontro','Relacionamento ou encontro','Couple ou rencontre','Pareja o cita'),
 l('Another setting','Outro contexto','Outro contexto','Autre contexte','Otro contexto')];
export const openings=()=>[
 l('I reassured them first','Comecei por tranquilizar a pessoa','Tentei tranquilizar a pessoa primeiro','J’ai commencé par rassurer l’autre','Primero tranquilicé a la otra persona'),
 l('I explained my circumstances','Expliquei as circunstâncias','Expliquei a situação','J’ai expliqué ma situation','Expliqué mis circunstancias'),
 l('I made a direct request','Fiz um pedido directo','Fiz um pedido direto','J’ai formulé une demande claire','Hice una petición directa'),
 l('I joked or played it down','Brinquei ou desvalorizei','Fiz piada ou minimizei','J’ai plaisanté ou minimisé','Bromeé o le quité importancia'),
 l('I said how I felt','Disse o que sentia','Disse como me senti','J’ai dit ce que je ressentais','Dije cómo me sentía'),
 l('I started another way','Comecei de outra forma','Comecei de outro jeito','J’ai commencé autrement','Empecé de otra manera')];
// A discussion entered twice in one sitting cannot establish a trend.
// Counts refer to selected categories only. An old entry with no tag is
// unknown, not evidence against that category. Do not infer emotional ease.
const days=(a:Entry[])=>new Set(a.map(r=>new Date(r.at).toDateString())).size;
const rate=(a:Entry[],test:(r:Entry)=>boolean)=>a.filter(test).length+' / '+a.length;
const evidence=(a:Entry[])=>a.length>=3&&days(a)>=2;
export function trajectory(history:Entry[]){
 const insights:string[]=[];
 const rows=history.slice().sort((a,b)=>b.at-a.at);
 const sent=rows.filter(x=>x.result!==5&&x.step!==4);
 const attempts=sent.filter(r=>r.opening!==undefined&&(r.result!==0||r.step!==0));
 const repeated=(sample:Entry[],kind:number)=>{
   const hits=sample.filter(r=>r.opening===kind);
   return evidence(hits)&&hits.length*2>sample.length;
 };
 const hide=attempts.filter(x=>x.held===2);
 if(repeated(hide,0)){
   insights.push(openings()[0]+' · '+rate(hide,r=>r.opening===0)+'\n'+l('When you marked feelings as hard to share, you often started by reassuring the other person. Did that leave space to say what hurt?','Quando assinalaste que era difícil falar do que sentias, começaste muitas vezes por tranquilizar a outra pessoa. Sobrou espaço para dizer o que te magoou?','Quando marcou que era difícil falar do que sentia, você costumava tranquilizar a pessoa primeiro. Sobrou espaço para dizer o que machucou?','Quand tu as indiqué avoir gardé tes sentiments pour toi, tu as souvent commencé par rassurer l’autre. Restait-il de la place pour dire ce qui t’avait blessée ?','Cuando marcaste que te habías guardado lo que sentías, a menudo empezaste tranquilizando a la otra persona. ¿Quedó espacio para decir qué te dolió?'));
 }
 // Compare the opening to feedback, without reading silence as rejection.
 const together=sent.filter(x=>x.result>=1&&x.result<=3).filter(x=>x.aim===9);
 if(evidence(together.filter(x=>x.result===3))&&together.filter(x=>x.result===3).length*2>together.length){
  insights.push(l('A yes that sounded like a no','Um sim que soou a recusa','Um sim que soou como um não','Un oui compris comme un refus','Un sí que sonó a rechazo')+' · '+rate(together,r=>r.result===3)+'\n'+l('You wanted to say yes with a limit. You recorded that the other person heard a rejection. Which part did you put first?','Querias dizer sim com um limite. Registaste que a outra pessoa ouviu uma recusa. O que disseste primeiro?','Você queria dizer sim com um limite e marcou que a pessoa ouviu uma recusa. O que veio primeiro na sua resposta?','Tu voulais dire oui en posant une limite. Tu as indiqué que l’autre a compris un refus. Qu’as-tu dit en premier ?','Querías decir que sí con un límite. Anotaste que la otra persona entendió un rechazo. ¿Qué dijiste primero?'));
 }
 const limits=attempts.filter(x=>x.aim===1||x.aim===9);
 if(repeated(limits,1)){
   insights.push(openings()[1]+' · '+rate(limits,r=>r.opening===1)+'\n'+l('In these boundary conversations you usually gave the reason first. If the circumstances changed, would you still want the same limit?','Ao pôr limites, costumas começar pela razão. Se a situação mudasse, quererias manter o limite?','Nessas conversas sobre limites, você costumava começar pelo motivo. Se a situação mudasse, ainda manteria o limite?','Pour poser une limite, tu as souvent commencé par te justifier. Si la situation changeait, garderais-tu cette limite ?','Al poner límites solías empezar por el motivo. Si las circunstancias cambiaran, ¿mantendrías el mismo límite?'));
 }
 const boundaries=sent.filter(r=>(r.aim===1||r.aim===9)&&(r.step===1||r.step===2));
 // Pick the largest evidenced difference, with a fixed tie break.
 const groups=settings().map((_,i)=>boundaries.filter(r=>r.where===i)).filter(evidence);
 const pairs=groups.flatMap((a,i)=>groups.slice(i+1).map(b=>[a,b]));
 const held=(r:Entry)=>r.step===1;
 const distance=([a,b]:Entry[][])=>Math.abs(a.filter(held).length/a.length-b.filter(held).length/b.length);
 const pair=pairs.sort((a,b)=>distance(b)-distance(a))[0];
 if(pair&&distance(pair)>=1/3){
   const [first,second]=pair;
   insights.push(l('Kept my limit','Mantive o limite','Mantive meu limite','J’ai tenu ma limite','Mantuve mi límite')+'\n'+settings()[first[0].where!]+' · '+rate(first,held)+'\n'+settings()[second[0].where!]+' · '+rate(second,held)+'\n'+l('These are the two settings where your recorded outcomes differ most. What made it possible to hold your limit on one occasion? Could that help in the other setting?','Registaste resultados diferentes nos dois contextos. O que te permitiu manter o limite numa das vezes? Resultaria no outro contexto?','Você registrou resultados diferentes nos dois ambientes. O que ajudou a manter seu limite em uma ocasião? Serviria no outro contexto?','Tu as noté des résultats différents dans ces deux contextes. Qu’est-ce qui t’a permis de tenir ta limite une fois ? Est-ce que ça pourrait t’aider ailleurs ?','Registraste resultados distintos en estos dos entornos. ¿Qué te permitió mantener tu límite una vez? ¿Te serviría en el otro entorno?'));
 }
 // Compare the last three completed actions with the previous three.
 const completed=sent.filter(r=>r.step>=1&&r.step<=3);
 const recent=completed.slice(0,3),earlier=completed.slice(3,6);
 const direct=(r:Entry)=>r.step===3;
 if(evidence(recent)&&evidence(earlier)&&recent[0].at-earlier[2].at>=7*86400000&&recent.filter(direct).length-earlier.filter(direct).length>=2){
   insights.push(l('Direct requests','Pedidos directos','Pedidos diretos','Demandes directes','Peticiones directas')+' · '+rate(earlier,direct)+' → '+rate(recent,direct)+'\n'+l('You recorded more direct requests in your latest three conversations than in the previous three. Did it feel easier, or were the situations different?','Nos últimos três registos fizeste mais pedidos directos do que nos três anteriores. Foi mais fácil ou as situações eram diferentes?','Você fez mais pedidos diretos nos últimos três registros do que nos três anteriores. Foi mais fácil ou as situações eram diferentes?','Tu as noté davantage de demandes directes dans tes trois derniers échanges que dans les trois précédents. Était-ce plus facile, ou les situations étaient-elles différentes ?','Anotaste más peticiones directas en las tres últimas conversaciones que en las tres anteriores. ¿Fue más fácil o eran situaciones distintas?'));
 }
 return insights;
}

