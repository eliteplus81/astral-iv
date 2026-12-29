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
 // Hold intention and opening constant. Compare only reported feedback.
 const known=sent.filter(r=>r.result>=1&&r.result<=3&&r.where!==undefined&&r.where<5&&r.opening!==undefined&&r.opening<5);
 const understood=(r:Entry)=>r.result===1;
 const cohorts=new Map<string,Entry[]>();
 for(const r of known){
   const key=r.aim+'-'+r.opening;
   if(!cohorts.has(key))cohorts.set(key,[]);
   cohorts.get(key)!.push(r);
 }
 for(const match of cohorts.values()){
   const contexts=settings().map((_,i)=>match.filter(r=>r.where===i)).filter(evidence);
   const difference=([a,b]:Entry[][])=>Math.abs(a.filter(understood).length/a.length-b.filter(understood).length/b.length);
   const contrast=contexts.flatMap((a,i)=>contexts.slice(i+1).map(b=>[a,b])).sort((a,b)=>difference(b)-difference(a))[0];
   if(!contrast||difference(contrast)<1/3)continue;
   insights.push(openings()[match[0].opening!]+'\n'+l('I felt understood','Senti que me compreenderam','Senti que me entenderam','Je me suis sentie comprise','Sentí que me entendieron')+' · '+contrast.map(group=>settings()[group[0].where!]+' '+rate(group,understood)).join(' · ')+'\n'+l(
    'You marked the same intention and opening in both settings. What did you spell out in one that you hoped would go without saying in the other?',
    'Assinalaste a mesma intenção e a mesma forma de começar. O que disseste claramente num caso e esperaste que ficasse subentendido no outro?',
    'Você marcou a mesma intenção e o mesmo jeito de começar. O que disse com todas as letras em um caso e deixou nas entrelinhas no outro?',
    'Tu as indiqué la même intention et la même entrée en matière. Qu’as-tu précisé dans un cas et laissé entendre dans l’autre ?',
    'Marcaste la misma intención y la misma forma de empezar. ¿Qué dijiste con todas las letras en un caso y dejaste entre líneas en el otro?'));
   break;
 }
 // Within one relationship category, show a change only for comparable entries.
 for(const current of known){
   const related=known.filter(r=>r.aim===current.aim&&r.where===current.where&&r.held===current.held);
   const newer=related.slice(0,3),older=related.slice(3,6);
   if(!evidence(newer)||!evidence(older)||newer[2].at-older[0].at<86400000||newer[0].at-older[2].at<7*86400000)continue;
   const now=newer[0].opening!,then=older[0].opening!;
   if(now===then||!newer.every(r=>r.opening===now)||!older.every(r=>r.opening===then))continue;
   insights.push(settings()[current.where!]+' · '+l('Earlier → recent','Antes → agora','Antes → agora','Avant → récemment','Antes → ahora')+'\n'+openings()[then]+' → '+openings()[now]+'\n'+l('Felt understood','Senti que me compreenderam','Senti que me entenderam','Je me suis sentie comprise','Sentí que me entendieron')+' · '+rate(older,understood)+' → '+rate(newer,understood)+'\n'+l(
    'You changed how you opened these conversations. Which opening felt more like you, regardless of the response?',
    'Mudaste a forma de começar estas conversas. Em qual te reconheces mais, seja qual for a resposta?',
    'Você mudou o jeito de começar essas conversas. Qual combina mais com você, independentemente da resposta?',
    'Tu as changé ta façon de commencer ces échanges. Laquelle te ressemble le plus, quelle que soit la réponse ?',
    'Cambiaste tu forma de empezar estas conversaciones. ¿Cuál se parece más a ti, al margen de la respuesta?'));
   break;
 }
 return insights;
}


// Compare two different openings only within the same setting and aim.
// Omit guesses, silence and unsent texts. Return evidence, never a diagnosis.
export function openingComparison(rows:Entry[]){
 const groups=new Map<string,Map<number,Entry[]>>();
 for(const row of rows.slice().sort((a,b)=>b.at-a.at)){
   if(row.step===4||row.result<1||row.result>3||row.where===undefined||row.where>=5||row.opening===undefined||row.opening>=5)continue;
   const key=row.where+'-'+row.aim;
   const group=groups.get(key)??new Map<number,Entry[]>();
   const sample=group.get(row.opening)??[];
   sample.push(row);group.set(row.opening,sample);groups.set(key,group);
 }
 for(const group of groups.values()){
   const eligible=[...group.values()].filter(evidence);
   if(eligible.length<2)continue;
   const [a,b]=eligible;
   return {aim:a[0].aim,where:a[0].where!,counts:[a,b].map(sample=>({
     opening:sample[0].opening!,total:sample.length,understood:sample.filter(x=>x.result===1).length
   }))};
 }
 return null;
}
