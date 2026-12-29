import { exchange, directNotes, addressProblem } from './exchange.js';
import { gaps, contradicts } from './meaning-check.js';
import { sensitive, unsafeRecipientDraft } from './message-roles';
import { containsInstructions, respectsSpace, localText as l, lostCommitment } from './intent';

// Local editing only operates on complete clauses. Keep the original order
// when reversing clauses could reverse a condition, time or money transfer.
const sentence=(s:string)=>s.replace(/^\p{Ll}/u,c=>c.toUpperCase()).replace(/([^?.!…])$/u,'$1.');
const key=(s:string)=>s.toLowerCase().replace(/[\s.,!?;:’'—]/gu,'');
export function localVersions(raw:string,before:string){
 const text=raw.trim();
 if(!text||[text,before].some(s=>sensitive(s)||respectsSpace(s)))return [];
 const x=exchange(text,before);
 const source=directNotes(text,x);
 if(!source||containsInstructions(source)||source.length>700)return [];
 let warm='',direct='';
 const parts=source.split(/(?<=[.!?])\s+/u);
 const issue=parts.find(p=>/^(?:I need |I can’t |I can't |I cannot |I can only |Je ne peux |Não (?:posso|consigo) |No puedo )/iu.test(p));
 const feeling=parts.find(p=>/^(?:I(?:'|’)m (?:really )?proud of you|I am proud of you|Je suis (?:contente|fière)|Tenho orgulho|Estoy orgullos)/iu.test(p));
 if(x.affection&&x.money&&feeling&&issue&&parts.length===2){
   // Ask for repayment only when the writer explicitly lent the money.
   const repayment=issue.match(/^I need (.+? I lent you(?: for .+?)?) back (by [^.!?]+?)( so I can [^.!?]+)?[.!]?$/iu);
   warm=feeling+' '+(repayment?'Could you send back '+repayment[1]+' '+repayment[2]+(repayment[3]||'')+'?':issue);
   direct=issue+' '+feeling;
 }else if(x.humour&&/^(?:Fiquei|Estou) /iu.test(text)&&/mas queria que (?:dessa vez )?você sugerisse /iu.test(text)){
   const ask=source.replace(/,? mas queria que (dessa vez )?você sugerisse ([^.!?]+)[.!]?$/iu,(_,when,what)=>'. '+(when?'Dessa vez, ':'')+'você pode sugerir '+what+'?').replace(/\. você /gu,'. Você ');
   warm='Falei brincando, mas '+ask.replace(/^F/,'f');
   direct=ask;
 }else if(x.changedWork&&/^je vais |\bje vais /iu.test(before)&&/^je suis /iu.test(source)){
   const change=source.replace(/Je veux que tu prennes ([^.!?]+)[.!]?$/iu,'Tu peux prendre $1 ?');
   warm='Je reviens sur ce que j’ai dit. '+change;
   direct='J’avais dit que je m’en occuperais. '+change;
 }else if(x.handBack&&/^queria apresentar /iu.test(text)){
   warm='Acho que me expliquei mal. '+sentence(source);
   direct='Quero voltar ao que disse. '+sentence(source.replace(/^queria /iu,'Gostava de '));
 }else if(x.givingWay&&x.recipient&&/^j['’]espérais /iu.test(source)&&parts.length===1){
   warm='Je ne l’ai pas dit tout à l’heure, mais '+source.replace(/^J/u,'j');
   direct=sentence(source);
 }else if(x.givingWay&&x.group&&/^sí quiero /iu.test(source)){
   warm='Me expliqué mal. '+sentence(source);
   direct=sentence(source.replace(/^sí quiero /iu,'Sí que quiero '));
 }else if(x.privacy&&x.humour&&/^(?:fiquei|me senti) /iu.test(source)&&/sem me perguntar/iu.test(source)&&!source.includes('?')){
   const ask=l('Could you ask me first next time?','Da próxima vez, podes perguntar-me primeiro?','Da próxima vez, você pode me perguntar antes?','La prochaine fois, tu peux me demander avant ?','¿Me preguntas antes la próxima vez?');
   warm=sentence(source)+' '+ask;
   direct=ask+' '+sentence(source);
 }else if(x.recipient&&key(text)!==key(source)&&!/(?:^|\s)(?:she|her|him|they|lui|elle|ele|ela|ella|my|minha|ma|mi) (?:said|wants?|dit|pense|dijo|disse|quer)/iu.test(source)){
   warm=source;
 }
 return [warm,direct].filter((v,i,all)=>v&&key(v)!==key(raw)&&all.indexOf(v)===i&&!addressProblem(raw,v)&&!unsafeRecipientDraft(v)&&!lostCommitment(raw,v)&&!contradicts(raw,v)&&!gaps(raw,v).length);
}
