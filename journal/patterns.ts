import {t} from '../src/locale';
import {localText as l,respectsSpace} from './intent';

const key='venus.patterns.v1';
import {trajectory,openingComparison,settings,openings,type Entry} from './trajectory';
const el=<K extends keyof HTMLElementTagNameMap>(k:K,text='')=>{const n=document.createElement(k);n.textContent=text;return n};
const button=(label:string,click:()=>void)=>{const b=el('button',label);b.type='button';b.onclick=click;return b};
const title=()=>l('My conversation patterns','Os meus padrões de conversa','Meus padrões de conversa','Mes habitudes en conversation','Mis hábitos al hablar');
const aims=()=>[l('Help once','Ajudar uma vez','Ajudar uma vez','Aider une fois','Ayudar una vez'),l('Set a limit','Pôr um limite','Colocar um limite','Poser une limite','Poner un límite'),l('Ask for help','Pedir ajuda','Pedir ajuda','Demander de l’aide','Pedir ayuda'),l('Repair trust','Recuperar a confiança','Recuperar a confiança','Rétablir la confiance','Recuperar la confianza'),l('Show I care','Mostrar carinho','Demonstrar carinho','Montrer mon affection','Mostrar cariño'),l('Ask for clarity','Pedir esclarecimentos','Pedir clareza','Demander une précision','Pedir claridad'),
 l('Feel included','Sentir que faço parte','Me sentir incluída','Me sentir incluse','Sentirme incluida'),
 l('Correct a misunderstanding','Desfazer um mal-entendido','Desfazer um mal-entendido','Dissiper un malentendu','Aclarar un malentendido'),
 l('Clarify permission','Esclarecer o que autorizei','Esclarecer o que autorizei','Préciser mon accord','Aclarar mi permiso'),
 l('Say yes with a limit','Dizer sim com um limite','Dizer sim com um limite','Dire oui en posant une limite','Decir que sí con un límite'),
 l('Listen before giving advice','Ouvir antes de aconselhar','Ouvir antes de dar conselhos','Écouter avant de conseiller','Escuchar antes de aconsejar'),
 l('Keep personal news private','Decidir a quem contar','Escolher para quem contar','Choisir à qui en parler','Decidir a quién contárselo')];
const held=()=>[l('My time','O meu tempo','Meu tempo','Mon temps','Mi tiempo'),l('Money','Dinheiro','Dinheiro','L’argent','Dinero'),l('My feelings','O que sinto','O que sinto','Mes sentiments','Mis sentimientos'),l('What I need','Do que preciso','Do que preciso','Mes besoins','Lo que necesito'),l('Saying no','Dizer não','Dizer não','Dire non','Decir que no'),l('Nothing this time','Nada desta vez','Nada dessa vez','Rien cette fois','Nada esta vez')];
const outcomes=()=>[l('Still open','Em aberto','Em aberto','En attente','Pendiente'),l('They understood','Perceberam','Entenderam','On m’a comprise','Me entendieron'),l('They heard a promise','Ouviram uma promessa','Entenderam como promessa','On a entendu une promesse','Entendieron una promesa'),l('They heard a rejection','Soou a rejeição','Soou como rejeição','On a entendu un refus','Sonó a rechazo'),l('No clear feedback','Sem resposta clara','Sem retorno claro','Pas de retour clair','Sin respuesta clara'),l('I left it unsent','Não enviei','Não enviei','Je n’ai rien envoyé','No lo envié')];
const steps=()=>[l('Still thinking','Ainda a pensar','Ainda pensando','Je réfléchis','Sigo pensando'),l('I held my limit','Mantive o limite','Mantive meu limite','J’ai tenu ma limite','Mantuve mi límite'),l('I agreed to more','Aceitei mais','Aceitei mais','J’ai accepté davantage','Acepté más'),l('I asked directly','Pedi directamente','Pedi diretamente','J’ai demandé clairement','Lo pedí directamente'),l('I chose to pause','Decidi esperar','Resolvi esperar','J’ai choisi d’attendre','Decidí esperar')];
const lesson=(i:number)=>[
 l('Next time, put the end of the offer in the same sentence as the yes.','Da próxima vez, diz até quando podes ajudar logo ao dizer sim.','Da próxima vez, diga até quando pode ajudar junto com o sim.','La prochaine fois, précise la fin de ton engagement dès le oui.','La próxima vez, di hasta cuándo puedes ayudar al decir que sí.'),
 l('Name what you can spend before the group books.','Diz quanto podes gastar antes da reserva.','Diga quanto pode gastar antes da reserva.','Précise ton budget avant la réservation.','Di cuánto puedes gastar antes de reservar.'),
 l('Name what hurt without guessing why they did it.','Diz o que te magoou sem adivinhar a intenção.','Diga o que machucou sem adivinhar a intenção.','Dis ce qui t’a blessée sans deviner les intentions.','Di qué te dolió sin adivinar sus motivos.'),
 l('Ask for one action they can recognise as done.','Pede uma acção concreta com um fim claro.','Peça uma ação concreta com um fim claro.','Demande une action dont la fin sera claire.','Pide una acción con un final claro.'),
 l('If another date would still be a no, decline the invitation itself.','Se noutra data também dirias não, recusa o convite em si.','Se em outra data a resposta ainda for não, recuse o convite em si.','Si tu refuserais aussi un autre jour, décline l’invitation elle-même.','Si otro día también dirías que no, rechaza la invitación en sí.'),
 l('Which words would you keep next time?','Que palavras voltarias a usar?','Que palavras usaria de novo?','Quels mots garderais-tu ?','¿Qué palabras repetirías?')][i];
function pick(parent:HTMLElement,label:string,options:string[],index=-1){
 const wrap=el('label',label),s=el('select');s.autocomplete='off';
 if(index<0)s.add(new Option('—',''));
 options.forEach((v,i)=>s.add(new Option(v,String(i))));
 s.value=index<0?'':String(index);wrap.append(s);parent.append(wrap);return s;
}
function optionalContext(parent:HTMLElement,r?:Entry){
 const area=el('details');area.className='vd-extra-context';
 area.append(el('summary',l('Compare conversations over time · optional','Comparar conversas ao longo do tempo · opcional','Comparar conversas ao longo do tempo · opcional','Comparer mes échanges au fil du temps · facultatif','Comparar conversaciones a lo largo del tiempo · opcional')));
 area.append(el('p',l('Choose only what you want to keep. A recurring pattern needs at least three matching check-ins on different days.','Escolhe apenas o que queres guardar. Um padrão requer pelo menos três registos semelhantes em mais de um dia.','Escolha só o que quer guardar. Um padrão exige pelo menos três registros semelhantes em mais de um dia.','Choisis seulement ce que tu veux garder. Une tendance demande au moins trois bilans similaires répartis sur plusieurs jours.','Elige solo lo que quieras guardar. Una tendencia requiere al menos tres registros parecidos en varios días.')));
 const where=pick(area,l('Who was this with?','Com quem foi?','Com quem foi?','Dans quel contexte ?','¿Con quién fue?'),settings());
 const opening=pick(area,l('How did I start?','Como comecei?','Como comecei?','Comment ai-je commencé ?','¿Cómo empecé?'),openings());
 where.value=r?.where===undefined?'':String(r.where);opening.value=r?.opening===undefined?'':String(r.opening);
 area.append(el('small',l('Blank choices won’t be kept.','Os campos em branco não são guardados.','Campos em branco não serão salvos.','Les champs vides ne sont pas enregistrés.','No se guardan los campos vacíos.')));
 parent.append(area);
 return ()=>({where:where.value===''?undefined:+where.value,opening:opening.value===''?undefined:+opening.value});
}
function followUp(r:Entry){
 if(r.result===5||r.step===4)return l('You chose to pause. Has anything changed that needs a decision?','Decidiste esperar. Mudou alguma coisa que exija uma decisão?','Você decidiu esperar. Algo mudou e precisa de uma decisão?','Tu as fait une pause. Y a-t-il du nouveau qui demande une décision ?','Decidiste esperar. ¿Ha cambiado algo que requiera una decisión?');
 if(r.result===4)return l('There was no clear feedback. What do you know from what happened next?','Sem resposta clara, o que sabes pelo que aconteceu depois?','Sem uma resposta clara, o que deu para perceber depois?','Sans réponse claire, qu’as-tu appris de la suite ?','Sin una respuesta clara, ¿qué sabes por lo que pasó después?');
 if(r.result===3&&r.aim===9)return l('Which part sounded like a no? Where did you say what you still wanted?','Que parte soou a recusa? Onde disseste o que ainda querias?','O que soou como um não? Onde você disse o que ainda queria?','Qu’est-ce qui a été pris pour un refus ? Où as-tu dit ce qui te faisait envie ?','¿Qué sonó a rechazo? ¿Dónde dijiste lo que seguías queriendo?');
 if(r.aim===9)return l('Did they hear both the invitation and the limit?','Perceberam o convite e o limite?','A pessoa entendeu o convite e o limite?','L’autre a-t-il entendu à la fois ton envie et ta limite ?','¿Se entendieron tanto la invitación como el límite?');
 if(r.aim===10)return l('What did you learn by waiting before offering a solution?','O que descobriste ao esperar antes de propor uma solução?','O que você percebeu ao esperar antes de sugerir uma solução?','Qu’as-tu appris en attendant avant de proposer une solution ?','¿Qué descubriste al esperar antes de ofrecer una solución?');
 if(r.aim===11)return l('Who got to decide when the news was shared this time?','Quem decidiu desta vez quando contar?','Desta vez, quem escolheu quando contar?','Cette fois, qui a choisi le moment d’en parler ?','¿Quién decidió esta vez cuándo contarlo?');
 if(r.aim===6)return l('Have you felt more included since then? What did they actually say or do?','Desde então, sentes que fazes mais parte do grupo? O que disseram ou fizeram?','Desde então você se sentiu mais incluída? O que disseram ou fizeram?','Depuis, est-ce que tu te sens plus incluse ? Qu’a dit ou fait la personne ?','¿Desde entonces te has sentido más incluida? ¿Qué dijeron o hicieron?');
 if(r.aim===7)return l('Did they hear the distinction between your tone and the point you made?','Perceberam a diferença entre o tom e o que querias dizer?','A pessoa percebeu a diferença entre seu tom e o que quis dizer?','La personne a-t-elle distingué le ton et le fond de ta remarque ?','¿La otra persona distinguió el tono del fondo de tu comentario?');
 if(r.aim===8)return l('Did the use you questioned actually stop or change?','A utilização que questionaste parou ou mudou?','O uso que você questionou parou ou mudou?','L’usage que tu as contesté a-t-il cessé ou changé ?','¿Cesó o cambió el uso que cuestionaste?');
 if(r.aim===0)return l('Was the next favour a fresh request or an expectation?','O favor seguinte foi um novo pedido ou algo dado como certo?','O favor seguinte foi um novo pedido ou já contavam com você?','Pour le service suivant, on te l’a demandé ou on a compté sur toi d’office ?','¿El siguiente favor te lo pidieron o lo dieron por hecho?');
 return lesson(r.held);
}
const error=()=>l('Couldn’t update this browser.','Não foi possível actualizar.','Não foi possível atualizar.','Mise à jour impossible.','No se pudo actualizar.');
function read():Entry[]{
 try{
  const rows=JSON.parse(localStorage.getItem(key)||'[]');
  return Array.isArray(rows)?rows.filter(r=>r && Number.isSafeInteger(r.at)&&r.at>0&&r.at<=Date.now()&&[r.aim,r.held,r.result,r.step,r.sign+1].every((v,i)=>Number.isInteger(v)&&v>=0&&v<[12,6,6,5,13][i])&&[r.where,r.opening].every(v=>v===undefined||Number.isInteger(v)&&v>=0&&v<6)).slice(0,24):[];
 }catch{return []}
}
function store(rows:Entry[]){
 try{if(rows.length)localStorage.setItem(key,JSON.stringify(rows.slice(0,24)));else localStorage.removeItem(key)}
 catch{return false}
 window.dispatchEvent(new Event('venus-history'));return true;
}
export function tracker(anchor:Element,source:HTMLTextAreaElement,sign:()=>number,blocked:()=>boolean,unsent=false){
 const box=el('details');box.className='vd-pattern vd-links';box.translate=false;anchor.after(box);
 function render(){
  box.open=false;box.replaceChildren(el('summary',l('Remember what was hard','Guardar o que me custou dizer','Guardar o que foi difícil dizer','Garder une trace de ce qui m’a coûté','Recordar qué me costó')));
  box.append(el('p',l('Only these choices, the date and selected sign stay in this browser. No message text. Anyone using it could see the last 24 entries until you erase them.','Só ficam neste navegador as escolhas, a data e o signo seleccionado. Sem mensagens. Quem o usar pode ver os últimos 24 registos até os apagares.','Só as escolhas, a data e o signo ficam neste navegador. Sem mensagens. Quem usar pode ver os últimos 24 registros até você apagar.','Seuls tes choix, la date et le signe restent dans ce navigateur. Aucun message. Les 24 dernières entrées restent visibles ici jusqu’à leur suppression.','Solo se guardan tus elecciones, la fecha y el signo en este navegador. Sin mensajes. Quien lo use puede ver las últimas 24 entradas hasta que las borres.')));
  const a=pick(box,l('What did I mean to do?','O que queria fazer?','O que eu queria fazer?','Mon intention','Mi intención'),aims());
  const h=pick(box,l('What did I hold back?','O que guardei para mim?','O que deixei de dizer?','Ce que j’ai gardé pour moi','¿Qué me callé?'),held());
  const context=optionalContext(box);
  const status=el('p');status.setAttribute('role','status');
  const history=el('p');history.hidden=true;box.append(history);
  const save=button(l('Save for a check-in','Guardar para rever','Salvar para rever','Garder pour plus tard','Guardar para revisar'),()=>{
   if(blocked()||respectsSpace(source.value)||save.disabled)return;
   const ok=store([{at:Date.now(),aim:+a.value,held:+h.value,sign:sign(),result:unsent?5:0,step:unsent?4:0,...context()},...read()]);
   status.textContent=ok?lesson(+h.value)+' '+l('Saved. Add the outcome on Home.','Guardado. Acrescenta o resultado no início.','Salvo. Inclua o resultado no início.','Enregistré. Ajoute la suite sur l’accueil.','Guardado. Añade el resultado en Inicio.'):error();
   if(ok){save.disabled=a.disabled=h.disabled=true;box.querySelectorAll('select').forEach(s=>s.disabled=true);}
  });
  save.disabled=true;a.onchange=h.onchange=()=>{save.disabled=!a.value||!h.value;status.textContent=h.value?lesson(+h.value):'';
   const prior=read().filter(row=>a.value&&h.value&&row.aim===+a.value&&row.held===+h.value);
   history.hidden=!prior.length;
   if(prior.length)history.textContent=insight(prior)||l('Last time with this pattern','Da última vez com este padrão','Da última vez com esse padrão','La dernière fois dans ce cas','La última vez con este patrón')+' · '+outcomes()[prior[0].result]+' · '+steps()[prior[0].step]};
  box.append(save,status);
 }
 render();source.addEventListener('input',render);window.addEventListener('astral-language',render);
 return {box,render};
}
// Compare like with like. The saved choices describe a reader's report,
// never another person's motives. Open and silent outcomes are inconclusive.
function insight(rows:Entry[]){
 const known=rows.filter(r=>r.step!==4&&r.result>=1&&r.result<=3);
 for(const now of known){
   const matches=known.filter(r=>r.aim===now.aim&&r.held===now.held);
   if(matches.length<2)continue;
   const last=matches[1];
   const topic=aims()[now.aim]+' · '+held()[now.held]+'\n';
   if(last.result!==1&&now.result===1&&now.step===1)
    return topic+l('This time you held your limit and felt understood. Last time the same intention landed differently. What words would you keep for next time?','Desta vez mantiveste o limite e sentiste que te perceberam. Antes, a mesma intenção soou de outra forma. Que palavras queres repetir?','Dessa vez você manteve seu limite e se sentiu compreendida. Antes, a mesma intenção soou diferente. Que palavras vale repetir?','Cette fois tu as tenu ta limite et tu t’es sentie comprise. Avant, la même intention avait été reçue autrement. Quels mots garderais-tu ?','Esta vez mantuviste tu límite y te sentiste comprendida. Antes, la misma intención se entendió de otra forma. ¿Qué palabras repetirías?');
   if(now.result===2&&last.result===2&&now.aim===0)
    return topic+l('Twice you meant to help once and heard that it sounded like a promise. Try saying when the favour ends before you explain why.','Por duas vezes quiseste ajudar só uma vez e disseram-te que pareceu uma promessa. Diz primeiro quando termina a ajuda.','Duas vezes você quis ajudar só uma vez e ouviu que parecia uma promessa. Diga primeiro quando a ajuda termina.','Deux fois, un coup de main ponctuel a été compris comme une promesse. Précise quand ton aide prend fin avant de te justifier.','Dos veces ofreciste ayuda puntual y te dijeron que sonó a promesa. Aclara cuándo acaba la ayuda antes de explicar por qué.');
   if(now.step===2&&last.step===2)
    return topic+l('In both conversations you agreed to more. At what point did your answer change? A pause just before that moment could give you room to choose.','Nas duas conversas aceitaste mais. Quando mudou a tua resposta? Uma pausa nesse ponto pode dar-te espaço para escolher.','Nas duas conversas você aceitou mais. Quando sua resposta mudou? Uma pausa nesse ponto pode dar espaço para escolher.','Les deux fois, tu as accepté davantage. Quand ta réponse a-t-elle changé ? Marquer une pause à cet instant peut te laisser le choix.','En ambas conversaciones aceptaste más. ¿Cuándo cambió tu respuesta? Una pausa en ese momento puede darte margen para elegir.');
   if(now.result===3&&last.result===3)
    return topic+l('Both times your words were heard as a rejection. If you meant to decline only one part, what would you still welcome?','As duas respostas soaram a rejeição. Se só querias recusar uma parte, o que aceitarias?','As duas respostas soaram como rejeição. Se só queria recusar uma parte, o que aceitaria?','Les deux réponses ont été reçues comme un rejet. Si tu refusais une seule chose, à quoi dirais-tu oui ?','Ambas respuestas se entendieron como rechazo. Si solo querías rechazar una parte, ¿qué aceptarías?');
   if(now.result===1&&last.result===1)
    return topic+l('You felt understood both times. What did you make clear early enough that you didn’t need to explain it twice?','Sentiste que te perceberam das duas vezes. O que ficou claro logo de início?','Você se sentiu compreendida nas duas vezes. O que ficou claro desde o início?','Tu t’es sentie comprise les deux fois. Qu’as-tu rendu clair dès le début ?','Te sentiste comprendida las dos veces. ¿Qué dejaste claro desde el principio?');
 }
 return '';
}
// Never echo the contents of a saved check-in onto the welcome screen.
export function returnPrompt(index:number){
 const rows=read().filter(x=>x.sign===index);
 if(!rows.length)return '';
 if(trajectory(rows).length||openingComparison(rows))return l('You have enough check-ins to compare. Open your patterns to see what changed.','Já podes comparar registos. Abre os teus padrões para ver o que mudou.','Já dá para comparar registros. Abra seus padrões para ver o que mudou.','Tu peux maintenant comparer tes échanges. Ouvre ton historique pour voir ce qui a changé.','Ya puedes comparar tus conversaciones. Abre el historial para ver qué cambió.');
 if(rows.some(x=>!x.result))return l('How did it land? Add what happened when you’re ready.','Como correu? Regista o que aconteceu quando quiseres.','Como foi? Quando quiser, registre o que aconteceu.','Comment ça s’est passé ? Tu peux ajouter la suite quand tu veux.','¿Cómo fue? Cuando quieras, añade lo que pasó.');
 if(rows.length>=2)return l('You have '+rows.length+' check-ins ready to compare. Open your patterns to see what repeats.','Tens '+rows.length+' registos prontos para comparar. Abre os teus padrões para ver o que se repete.','Você tem '+rows.length+' registros prontos para comparar. Abra seus padrões para ver o que se repete.','Tu as '+rows.length+' bilans à comparer. Ouvre tes habitudes pour voir ce qui revient.','Tienes '+rows.length+' registros para comparar. Abre tus hábitos para ver qué se repite.');
 return l('If you could change one sentence from last time, which would it be?','Se pudesses mudar uma frase da última conversa, qual seria?','Se pudesse mudar uma frase da última conversa, qual seria?','Si tu pouvais changer une phrase de la dernière conversation, laquelle choisirais-tu ?','Si pudieras cambiar una frase de la última conversación, ¿cuál sería?');
}
export function installPatterns(home:Element|null,portrait:Element|null){
 const holder=el('details');holder.className='vd-practice vd-pattern';holder.id='my-patterns';holder.translate=false;
 (portrait||home)?.after(holder);
 function refresh(){
  const rows=read();holder.hidden=!rows.length;holder.replaceChildren();if(!rows.length)return;
  const open=rows.filter(r=>!r.result).length;
  const series=trajectory(rows);
  const comparison=openingComparison(rows);
  const openingCounts=new Map<number,number>();
  const heldCounts=new Map<number,number>();
  const completed=rows.filter(r=>r.result!==5&&r.step!==4&&(r.result!==0||r.step!==0));
  for(const r of completed){
   if(r.opening!==undefined&&r.opening<5)openingCounts.set(r.opening,(openingCounts.get(r.opening)||0)+1);
   if(r.held!==5)heldCounts.set(r.held,(heldCounts.get(r.held)||0)+1);
  }
  const topOpening=[...openingCounts.entries()].sort((a,b)=>b[1]-a[1]).find(([kind,n])=>n>=3&&new Set(completed.filter(r=>r.opening===kind).map(r=>new Date(r.at).toDateString())).size>=2);
  const topHeld=[...heldCounts.entries()].sort((a,b)=>b[1]-a[1]).find(([kind,n])=>n>=3&&new Set(completed.filter(r=>r.held===kind).map(r=>new Date(r.at).toDateString())).size>=2);
  const habitCount=Number(Boolean(comparison))+series.length+(topOpening&&!series.length?1:0)+(topHeld&&!series.length?1:0);
  const summaryParts=[
   title(),
   rows.length>=2?rows.length+' '+l('check-ins','registos','registros','bilans','registros'):'',
   habitCount?l('habit spotted','padrão detectado','padrão notado','habitude repérée','hábito detectado'):(open+' '+l('open','em aberto','em aberto','en attente','pendientes'))
  ].filter(Boolean);
  holder.append(el('summary',summaryParts.join(' · ')));
  if(comparison){
    const card=el('section');card.className='vd-early-habit';
    card.append(el('h3',l('Same goal, different openings','Mesmo objectivo, começos diferentes','Mesmo objetivo, começos diferentes','Même intention, deux façons de commencer','Mismo objetivo, dos formas de empezar')),
      el('p',settings()[comparison.where]+' · '+aims()[comparison.aim]));
    for(const c of comparison.counts){
      card.append(el('p',openings()[c.opening]+'\n'+outcomes()[1]+' · '+c.understood+' / '+c.total));
    }
    card.append(el('small',l(
      'Only check-ins with feedback count. The people or circumstances may have changed too. Which opening left room to say what mattered?',
      'Só contam conversas em que recebeste uma resposta clara. As pessoas e as circunstâncias também podem ter mudado. Que início te ajudou a dizer o essencial?',
      'Só entram conversas em que você recebeu uma resposta clara. As pessoas ou as circunstâncias também podem ter mudado. Qual começo ajudou você a dizer o que importava?',
      'Seuls les échanges avec un retour clair comptent. Les personnes ou les circonstances ont aussi pu changer. Quel début t’a aidée à dire ce qui comptait ?',
      'Solo cuentan las conversaciones con una respuesta clara. Las personas o las circunstancias también pudieron cambiar. ¿Qué inicio te ayudó a decir lo que importaba?')));
    holder.append(card);
  }
  if(series.length){
   holder.append(el('h2',l('What keeps coming up?','O que se repete?','O que se repete?','Qu’est-ce qui revient ?','¿Qué se repite?')));
   for(const message of series){const p=el('p',message);p.className='vd-insight vd-series';holder.append(p)}
   holder.append(el('small',l('Based on the choices you saved. A change in circumstances can change the numbers.','Com base nas tuas escolhas. As circunstâncias também podem mudar os números.','Com base nas suas escolhas. As circunstâncias também podem mudar os números.','D’après tes choix enregistrés. Les circonstances peuvent aussi changer ces chiffres.','Según lo que guardaste. Las circunstancias también pueden cambiar las cifras.')));
  }
  const meaning=series.length?'':insight(rows);
  if(meaning){const story=el('p',meaning);story.className='vd-insight';holder.append(story)}
  if(!series.length&&!comparison&&(topOpening||topHeld)){
   const card=el('section');card.className='vd-early-habit';
   card.append(el('h3',l('Early habit comparison','Primeira comparação de hábitos','Primeira comparação de hábitos','Première comparaison d’habitudes','Primera comparación de hábitos')));
   if(topOpening){
    const [kind,count]=topOpening;
    card.append(el('p',l(`In ${count} of ${completed.length} check-ins, you started with: “${openings()[kind]}”.`,`Em ${count} de ${completed.length} registos começaste por: «${openings()[kind]}».`,`Em ${count} de ${completed.length} registros você começou com: “${openings()[kind]}”.`,`Dans ${count} bilans sur ${completed.length}, tu as commencé par : « ${openings()[kind]} ».`,`En ${count} de ${completed.length} registros empezaste con: «${openings()[kind]}».`)));
   }
   if(topHeld){
    const [kind,count]=topHeld;
    card.append(el('p',l(`What you held back most often (${count}/${completed.length}): ${held()[kind]}. ${lesson(kind)}`,`O que mais guardaste para ti (${count}/${completed.length}): ${held()[kind]}. ${lesson(kind)}`,`O que você mais guardou (${count}/${completed.length}): ${held()[kind]}. ${lesson(kind)}`,`Ce que tu as le plus gardé pour toi (${count}/${completed.length}) : ${held()[kind]}. ${lesson(kind)}`,`Lo que más te callaste (${count}/${completed.length}): ${held()[kind]}. ${lesson(kind)}`)));
   }
   holder.append(card);
  }
  // Compare only explicit feedback. Silence and unsent entries never count
  // as evidence of how another person interpreted the message.
  for(const [i,aim] of aims().entries()){
   const answered=rows.filter(r=>r.step!==4&&r.aim===i&&r.result>=1&&r.result<=3);
   if(answered.length<2)continue;
   const line=el('p',aim+'\n'+[1,2,3].filter(v=>answered.some(r=>r.result===v)).map(v=>outcomes()[v]+' · '+answered.filter(r=>r.result===v).length+' / '+answered.length).join('\n'));
   line.className='vd-track';holder.append(line);
  }
  const status=el('p');status.setAttribute('role','status');
  for(const r of rows){
   const item=el('details');const when=new Date(r.at).toLocaleString(document.documentElement.lang,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
   item.append(el('summary',when+' · '+aims()[r.aim]+' → '+outcomes()[r.result]),el('p',held()[r.held]+' · '+followUp(r)));
   const events=[aims()[r.aim],r.opening===undefined?'':openings()[r.opening],r.step?steps()[r.step]:'',r.result?outcomes()[r.result]:''].filter(Boolean);
   if(events.length>1){const sequence=el('p',events.join(' → '));sequence.className='vd-track';item.append(sequence)}
   if(r.sign>=0){
     const sign='Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces'.split(' ')[r.sign];
     const link=el('a',t(sign));link.href='/signs/'+sign.toLowerCase()+'/';
     item.append(link);
   }
   const result=pick(item,l('What did they actually tell you?','O que te disseram de facto?','O que disseram de fato?','Qu’a vraiment dit la personne ?','¿Qué te dijeron de verdad?'),outcomes(),r.result);
   const step=pick(item,l('What did you do?','O que fizeste?','O que você fez?','Qu’as-tu fait ?','¿Qué hiciste?'),steps(),r.step);
   const context=optionalContext(item,r);
   const commit=(erase:boolean)=>{
    const next=read().flatMap(x=>x.at!==r.at?[x]:erase?[]:[{...x,result:+result.value,step:+step.value,...context()}]);
    if(!store(next))status.textContent=error();else holder.querySelector('summary')?.focus({preventScroll:true});
   };
   item.append(button(l('Update','Actualizar','Atualizar','Actualiser','Actualizar'),()=>commit(false)),button(l('Erase entry','Apagar registo','Apagar registro','Effacer','Borrar entrada'),()=>commit(true)));
   holder.append(item);
  }
  const clear=button(l('Erase all patterns','Apagar todos os padrões','Apagar todos os padrões','Tout effacer','Borrar todos los patrones'),()=>{
   if(clear.dataset.ready){if(!store([]))status.textContent=error();return}
   clear.dataset.ready='true';clear.textContent=l('Confirm erasure','Confirmar eliminação','Confirmar exclusão','Confirmer la suppression','Confirmar borrado');
  });holder.append(clear,status);
 }
 for(const ev of ['storage','venus-history','astral-language','pageshow'])window.addEventListener(ev,refresh);
 refresh();
}
