import {meaning,gaps,contradicts} from './meaning-check.js';
import {localText as l, respectsSpace} from './intent';
import {sensitive,thirdParty} from './message-roles';
import {bridgeHesitationDraft} from './interpret';

export function gapLabel(key:string){
 const labels:Record<string,string>={
  reassure:l('what you still want','o que ainda queres','o que você ainda quer','ce dont tu as toujours envie','lo que aún quieres'),
  reason:l('the occasion','a ocasião','a ocasião','l’occasion','la ocasión'),
  boundary:l('your limit','o teu limite','seu limite','ta limite','tu límite'),
  feeling:l('how you felt','como te sentiste','como você se sentiu','ce que tu as ressenti','cómo te sentiste'),
  listen:l('the request to listen','o pedido para ouvir','o pedido de escuta','la demande d’écoute','la petición de escuchar'),
  identity:l('how to address you','como te devem tratar','como chamar você','comment t’appeler','cómo llamarte'),
  permission:l('what you allowed','o que autorizaste','o que você autorizou','ce que tu as autorisé','lo que autorizaste')
 };
 return labels[key]||l('your request','o teu pedido','seu pedido','ta demande','tu petición');
}
export function track(raw:string,before=''){
 const m=meaning(raw,before);
 if(m.listening)return 'listen';
 if(m.contrast)return 'connection';
 if(m.privacy&&m.audience==='family')return 'disclosure';
 if(m.hurt&&m.reopening&&m.request)return 'revisit';
 return '';
}
export function focusQuestion(raw:string,before:string,draft:string){
 if(!raw||sensitive(raw)||respectsSpace(raw)||respectsSpace(before))return '';
 const key=track(raw,before);
 if(key==='listen'){
   if(/listen|hear you out|ouvir|escutar|écout|escuch/i.test(draft))
    return l('You’ve offered to listen. Could they accept that offer without agreeing to advice too?','Ofereceste-te para ouvir. Podem aceitar sem ter de ouvir conselhos?','Você se ofereceu para ouvir. Dá para aceitar sem ter que ouvir conselhos também?','Tu proposes d’écouter. Peut-on dire oui sans accepter de conseils ?','Te has ofrecido a escuchar. ¿Puede aceptar sin tener que recibir consejos?');
   return l('Does your reply offer the company they asked for, or another way to solve the problem?','Estás a oferecer a companhia que te pediram ou outra solução?','Sua resposta oferece a companhia que a pessoa pediu ou outra solução?','Tu proposes la présence qu’on t’a demandée ou une autre solution ?','¿Ofreces la compañía que te pidieron u otra solución?');
 }
 if(key==='connection')return l('Could they tell you want to see them even if they only read the first sentence?','Só pela primeira frase, percebe-se que queres estar com a pessoa?','Só pela primeira frase, dá para perceber que você quer ver essa pessoa?','Dès la première phrase, comprend-on que tu as envie de la voir ?','¿Se entiende desde la primera frase que quieres ver a esa persona?');
 if(key==='disclosure')return l('Loving someone and letting them tell your story are two separate decisions. Who gets to share the news?','Podes gostar da pessoa e querer ser tu a contar. Quem decide quando se fala do assunto?','Você pode amar essa pessoa e querer contar do seu jeito. Quem decide quando dar a notícia?','Tu peux aimer cette personne et vouloir l’annoncer toi-même. Qui choisit le moment ?','Puedes querer a esa persona y querer contarlo tú. ¿Quién elige el momento?');
 if(key==='revisit')return l('What might your reassurance have settled for them that still feels unsettled for you?','O que pode ter ficado resolvido para a outra pessoa e não para ti?','O que pareceu resolvido para a outra pessoa e ainda incomoda você?','Qu’est-ce qui semblait réglé pour l’autre mais te travaille encore ?','¿Qué pudo dar por resuelto la otra persona que a ti aún te pesa?');
 return '';
}
const sentence=(s:string)=>s.trim().replace(/^(\p{Ll})/u,c=>c.toUpperCase()).replace(/\bi\b/g,'I').replace(/(\p{L})'(\p{L})/gu,'$1’$2').replace(/([^.!?…])$/u,'$1.');
const clean=(s:string)=>s.trim().replaceAll('’',"'").replace(/\s+/g,' ');
const hidden=/(?:note to self|between us|don't tell|afraid|scared|i worry|i'm worried|não conte|tenho medo|me da miedo|j'ai peur|no le digas)/iu;
// Each transformation consumes a specific speech act. Unknown clauses stay
// available for review rather than being pasted into someone's message.
export function composeDialogue(raw:string,before:string){
 const s=clean(raw),prior=clean(before),m=meaning(s,prior);
 if(!s||sensitive(s)||sensitive(prior)||respectsSpace(s)||respectsSpace(prior)||thirdParty(s)||hidden.test(s))return null;
 const finish=(line:string)=>{
  if(!line||line.length>900||gaps(s,line).length||contradicts(s,line))return null;
  const facts=s.match(/\d+(?:[.,:]\d+)*|\b(?:today|tomorrow|tonight|[a-z]+day|demain|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\b/giu)||[];
  if(facts.some(x=>!line.toLowerCase().includes(x.toLowerCase())))return null;
  return {line,hint:l('Check that this keeps what matters to you. You can edit every word.','Confirma se ficou o essencial. Podes mudar qualquer palavra.','Veja se ficou o que importa para você. Dá para editar tudo.','Vérifie que l’essentiel y est. Tu peux tout modifier.','Comprueba que diga lo importante para ti. Puedes cambiar lo que quieras.')};
 };
 const segments=m.clauses;
 // Separate the speaker's description of their own behaviour from what
 // the other person asked for. Only offer an apology when explicitly wanted.
 if(m.listening&&/\b(?:i want to|i should|i need to|i'd like to) apologi[sz]e\b/iu.test(s)
    &&!/(?:but |unless|except|tomorrow|yesterday|before|after|don't|didn't|not |instead of me)/iu.test(s)
    &&/(?:she|he|they|you|my (?:friend|mother|father|mum|mom|dad|partner|sister|brother|colleague|wife|husband)) (?:said .*?)?(?:just |only )?(?:wanted|needed) (?:me |you )?to listen/iu.test(s)
    &&/(?:I (?:went|jumped|rushed) (?:straight |right )?into|I (?:offered|gave|started|tried)) .{0,38}(?:fix|edit|solv|advice|suggest|help)/iu.test(s)){
   const company=/ask if (?:she|he|they|you) (?:wants?|would like) (?:some )?company[.!]?$/iu.test(s);
   if(!company&&!/apologi[sz]e[.!]?$/iu.test(s))return null;
   return finish('I’m sorry I jumped in with advice when you wanted me to listen.'+(company?' Would you like some company?':''));
 }
 // Preserve direct, already usable clauses in their original language.
 // A third-person addressee is converted only inside an explicit invitation.
 const lang=typeof document==='undefined'?'en':document.documentElement.lang;
 if(m.contrast&&m.audience==='friend'&&segments.length===3&&segments[2].endsWith('?')){
   const invitation=segments[0],limit=segments[1],ask=segments[2];
   const grammar:Record<string,[RegExp,string,RegExp,RegExp]>={
    'pt-BR':[/\bver (?:minha amiga|meu amigo|a minha amiga|o meu amigo|ela|ele)(?=[.!]|$)/iu,'te ver',/^não quero /iu,/^(?:podemos|será que|a gente pode|que tal) /iu],
    'pt-PT':[/\bver (?:a minha amiga|o meu amigo)(?=[.!]|$)/iu,'ver-te',/^não quero /iu,/^(?:podemos|que tal) /iu],
    fr:[/\bvoir (?:ma copine|mon amie?)(?=[.!]|$)/iu,'te voir',/^je ne veux pas /iu,/^(?:on peut|est-ce|ça te) /iu],
    es:[/\bver a mi amig[ao](?=[.!]|$)/iu,'verte',/^no quiero /iu,/^¿?(?:podemos|te parece|qué tal) /iu]
   };
   const rule=grammar[lang];
   if(rule&&rule[0].test(invitation)&&rule[2].test(limit)&&rule[3].test(ask)&&/^(?:eu quero|quero|j'ai envie de|je veux|quiero|sí quiero) /iu.test(invitation)){
    return finish([invitation.replace(rule[0],rule[1]),limit,ask].map(sentence).join(' '));
   }
 }
 if(m.contrast&&!/(?:don.t want to (?:tell|share|reveal|mention)|keep (?:it|this) private)/iu.test(s)){
  const yes=s.match(/\bi (?:really |still |do )*(?:want to|wanna|would love to|'d love to) ((?:go|come|get|join|see|spend|hang|meet|have|catch|celebrate)\b[^,!.?]*?)(?=,|[.!?]| (?:but|and i (?:just )?don't) )/iu);
  const ask=segments.find(x=>/^(?:can|could|would) (?:we|you) .+\?$/iu.test(x));
  const no=segments.find(x=>/^(?:but )?i (?:just |really )?(?:don't|do not) (?:wanna|want to) /iu.test(x));
  if(yes&&no&&segments.length<=3&&(!ask||segments.at(-1)===ask)&&!/\b(?:him and her|them and|maybe|not sure|if|unless|except|also|instead)\b/iu.test(s)){
   const plan=yes[1].replace(/\bsee my (?:friend|sister|brother|partner|mom|dad)\b/i,'see you').replace(/\bwith (?:her|him|them)\b/i,'with you').replace(/^see (?:her|him|them)\b/i,'see you');
   const boundary=no.replace(/^but /i,'').replace(/wanna /i,'want to ').replace(/hearing about /i,'talking about ');
   if(!/\b(?:she|he|they|her|his|him|their|them)\b/i.test(plan+' '+boundary)){
    const opening=m.reopening?'I might have given the wrong impression. ':'';
    return finish(opening+sentence('I do want to '+plan)+' '+sentence(boundary)+(ask?' '+sentence(ask.replace(/work free/i,'work-free')):''));
   }
  }
 }
 // Bridge a retreating earlier text (e.g. "yeah idk if we should submit this anymore")
 // with what the writer actually wants and the specific reason behind their hesitation.
 const hesitationBridge=bridgeHesitationDraft(prior,s);
 if(hesitationBridge)return hesitationBridge;
 // Apology + held boundary notes (e.g. "I owe my sister an apology for snapping at her. I still need her to check with me before she lends my stuff to anyone.").
 const enApology=s.match(/^(?:I owe (?:my [\p{L} -]+?|her|him|them|[\p{Lu}][\p{L}-]+) an apology|I (?:need|want|should|have|'d like|would like) to apologi[sz]e(?: to (?:my [\p{L} -]+?|her|him|them|[\p{Lu}][\p{L}-]+))?)(?: for ([^.!?;]+?))?(?:[.!;]\s*|,?\s+(?:but|and|though)\s+)(.*)$/iu);
 if(enApology&&!/\b(?:unless|maybe|not sure)\b/i.test(s)){
   const toYou=(chunk:string)=>chunk
     .replace(/\b(at|to|with|for|on) (?:her|him|them)\b/gi,'$1 you')
     .replace(/\b(need|want) (?:her|him|them) to\b/gi,'$1 you to')
     .replace(/\b(?:she|he|they) (lends|borrows|uses|takes|posts|shares|gives|brings|invites|checks|tells|puts|leaves|moves|touches|throws)\b/gi,(_,v:string)=>'you '+v.toLowerCase().replace(/es$/,'e').replace(/s$/,''))
     .replace(/\b(?:her|his|their) (?=(?:stuff|things|clothes|friends|guests|partner|turn|share|part|mess|dishes|music|room|car|keys?)\b)/gi,'your ')
     .replace(/\b(?:her|him|them)\b/gi,'you');
   const reason=enApology[1]?toYou(enApology[1].trim()):'';
   const rest=toYou(enApology[2].trim().replace(/^(?:but|and)\s+/i,''));
   if(rest&&!/\b(?:my sister|my brother|my friend|my roommate|she|he|they)\b/i.test(reason+' '+rest)){
     const sorry=reason?`I’m sorry for ${reason}.`:'I’m sorry.';
     const tail=sentence(rest);
     return finish(`${sorry} ${tail}`);
   }
 }
 // Spanish / Portuguese / French apology + boundary notes.
 const esApology=s.match(/^(?:le debo una disculpa a (?:mi [\p{L} -]+?|ella|él)|(?:quiero|necesito|debo) disculparme con (?:mi [\p{L} -]+?|ella|él))(?: por ([^.!?;]+?))?(?:[.!;]\s*|,?\s+(?:pero|aunque)\s+)(.*)$/iu);
 if(esApology){
   const esFix=(chunk:string)=>chunk
     .replace(/\b(contestar|hablar|responder|gritar|tratar)le\b/gi,'$1te')
     .replace(/\bcon (?:ella|él)\b/gi,'contigo')
     .replace(/\b(pregunte|avise|limpie|lave|recoja|baje|pague|devuelva|deje|respete|saque|ordene|friegue|envíe|confirme|pare|quite|borre|pida|consulte)\b/giu,(_,v:string)=>v+'s')
     .replace(/\bsu (parte|turno|música|pareja|cuarto|habitación|ropa|comida)\b/giu,'tu $1')
     .replace(/\bsus (platos|cosas|amigos|visitas|zapatos|trastos)\b/giu,'tus $1');
   const reason=esApology[1]?esFix(esApology[1].trim()):'';
   const rest=esFix(esApology[2].trim().replace(/^pero\s+/i,''));
   if(rest)return finish((reason?`Perdón por ${reason}.`:'Perdón.')+' '+sentence(rest));
 }
 const ptApology=s.match(/^(?:(?:eu )?devo desculpas? (?:à|ao|para a|pra|para o|pro) (?:minha |meu )?[\p{L} -]+?|(?:eu )?(?:quero|preciso) pedir desculpas? (?:à|ao|para a|pra|para o|pro) (?:minha |meu )?[\p{L} -]+?)(?: por ([^.!?;]+?))?(?:[.!;]\s*|,?\s+mas\s+)(.*)$/iu);
 if(ptApology){
   const br=lang==='pt-BR';
   const ptFix=(chunk:string)=>chunk
     .replace(/\bcom (?:ela|ele)\b/gi,br?'com você':'contigo')
     .replace(/\bque (?:ela|ele) (fale|pergunte|avise|limpe|lave|pague|devolva|deixe|respeite)\b/giu,(_,v:string)=>br?'que você '+v:'que '+v+'s');
   const reason=ptApology[1]?ptFix(ptApology[1].trim()):'';
   const rest=ptFix(ptApology[2].trim().replace(/^mas\s+/i,''));
   if(rest)return finish((reason?`Desculpa por ${reason}.`:'Desculpa.')+' '+sentence(rest));
 }
 const frApology=s.match(/^(?:je dois des excuses à (?:ma |mon )?[\p{L} -]+?|je (?:veux|dois|voudrais) m'excuser auprès de (?:ma |mon )?[\p{L} -]+?)(?: (?:pour|de) ([^.!?;]+?))?(?:[.!;]\s*|,?\s+mais\s+)(.*)$/iu);
 if(frApology){
   const frFix=(chunk:string)=>chunk
     .replace(/\blui avoir\b/gi,'t’avoir')
     .replace(/\bqu'(?:elle|il) me (demande|prévienne|dise|rende)\b/giu,(_,v:string)=>'que tu me '+v+'s')
     .replace(/\bqu'(?:elle|il) (nettoie|lave|range|paie|baisse|respecte)\b/giu,(_,v:string)=>'que tu '+v+'s');
   const reason=frApology[1]?frFix(frApology[1].trim()):'';
   const rest=frFix(frApology[2].trim().replace(/^mais\s+/i,''));
   if(rest)return finish((reason?`Pardon ${/^t’avoir\b/i.test(reason)?'de ':'pour '}${reason}.`:'Pardon.')+' '+sentence(rest));
 }
 // Spanish natural housemate / shared-living request composer.
 if(/(?:compañer[ao] de (?:piso|cuarto|casa)|compi de piso|roomie)/iu.test(s)&&!/(?:quizás|talvez|no sé si|a menos que)/iu.test(s)){
   const esSubj=(chunk:string)=>chunk
     .replace(/\b(?:que )?(?:ella|él) /gi,'que ')
     .replace(/\b(avise|limpie|lave|recoja|baje|pague|pregunte|devuelva|deje|respete|saque|ordene|friegue|envíe|confirme|pare|quite|borre|pida|consulte|comparta|haga)\b/giu,(_,v:string)=>v+'s')
     .replace(/\bsu (parte|turno|música|pareja|cuarto|habitación|ropa|comida)\b/giu,'tu $1')
     .replace(/\bsus (platos|cosas|amigos|visitas|zapatos|trastos)\b/giu,'tus $1');
   const esReq=s.match(/(?:quiero|necesito) (?:pedirle|decirle) a (?:mi )?(?:compañer[ao] de (?:piso|cuarto|casa)|compi de piso|roomie) que (.+?)[.!?]?$/iu);
   if(esReq){
     const body=esSubj(esReq[1].trim());
     const lead=/^necesito que\b/i.test(body)?sentence(body):/^podemos\b/i.test(body)?`¿${body[0].toUpperCase()+body.slice(1).replace(/[.?]+$/,'')}?`:`Necesito que ${body.replace(/[.!?]+$/,'')}.`;
     return finish(lead);
   }
   const esChores=s.match(/(?:estoy cansad[ao]|harta|harto) de ([^.!?]+)[.!] (?:quiero|necesito) que (?:nos )?(.+?)[.!?]?$/iu);
   if(esChores){
     const opener=/no pasaba nada|da igual/i.test(s)?'Sé que dije que no pasaba nada, pero ':'';
     const action=esSubj(esChores[2].trim()).replace(/[.!?]+$/,'');
     const q=/^repart/i.test(action)?`¿Podemos ${action.replace(/^repartamos\b/i,'repartirnos')}?`:`¿Podemos acordar cómo ${action}?`;
     return finish(`${opener}No puedo seguir ${esChores[1].trim().replace(/^limpiar\b/i,'limpiando').replace(/^hacer\b/i,'haciendo')}. ${q}`);
   }
 }
 // Redirect a grant, refusal and request to the same person. Keep the
 // object and the requested exception verbatim, including "leave ... up".
 if(m.permission&&segments.length===3){
  const grant=segments[0].match(/^I (?:meant|said|thought) (?:my [\p{L}-]+|she|he|they) could ((?:use|share|send|publish|post|forward) .+)[.!]$/iu);
  const ask=segments[2].match(/^(?:can|could) (?:she|he|they|you) (.+)\?$/iu);
  if(grant&&ask&&/^i (?:don't want|didn't agree|didn't say|only want|am not okay)/i.test(segments[1])&&!/\b(?:she|he|they|him|her|his|their|them)\b/i.test(segments[1]+ask[1])){
   const scope=grant[1].replace(/\b(for|on|in|with) (?:her|his|their) /i,'$1 your ');
   if(!/\b(?:her|his|their|them)\b/i.test(scope))return finish('I meant you could '+scope+'. '+sentence(segments[1])+' Could you '+ask[1]+'?');
  }
 }
 // A request can include both a stop and a replacement behaviour.
 const stop=s.match(/^my ([\p{L}-]+) ((?:mimicked|mocked|mispronounced|made fun of|joked about) my [^.!?]+)[.!] (I (?:laughed|smiled|went quiet)[^.!?]*)[.!] I want (?:her|him|them) to stop and (.+?)[.!]?$/iu);
 if(stop&&!/\b(?:she|he|they|her|him|them|unless|maybe)\b/i.test(stop.slice(2).join(' '))){
  return finish('When you '+stop[2]+', '+stop[3]+'. Please stop and '+stop[4]+'.');
 }
 const wants=s.match(/(?:i (?:just )?want to know|can (?:she|he|they) let me know) (?:if|whether) (?:she's|he's|they're|she is|he is|they are) ([^!?\.]+)[.!?]?$/iu);
 const impact=segments.find(x=>/^(?:I was|I felt|It) (?:really )?(?:hurt|sad|disappointed|upset)[.!]$/iu.test(x));
 if(wants&&impact&&segments.length<=4&&!/\b(?:she|her|he|him|they|them)\b/i.test(wants[1])){
  const event=segments[0].match(/^I told my [\p{L}-]+ I (?:wasn't upset|was fine|didn't mind) when (?:she|he|they) ([^.!?]+)[.!]$/iu);
  if(event)return finish('I said I was fine, but '+sentence(impact).replace(/[.!]$/,'')+' when you '+event[1]+'. '+(/i don't need an apology/i.test(s)?'I don’t need an apology. ':'')+'Are you '+wants[1]+'?');
 }
 // Split a declared ability from an explicit limit and named request.
 if(segments.length===3){
  const offer=segments[0].match(/^j'ai dit que je pouvais (.+)[.!]$/iu);
  const ask=segments[2].match(/^(?:je (?:voudrais|veux|souhaite|préférerais) que) (\p{Lu}[\p{L}-]*) (m'envoie|me donne|me confirme|me transmette|me rende|me fasse parvenir) (.+?)[.!?]?$/iu);
  if(offer&&ask&&/^je ne peux pas /iu.test(segments[1])&&!/^(il|elle|on|tu|nous|ils|elles)$/i.test(ask[1])){
    const verb:Record<string,string>={"m'envoie":'m’envoyer','me donne':'me donner','me confirme':'me confirmer','me transmette':'me transmettre','me rende':'me rendre','me fasse parvenir':'me faire parvenir'};
    const object=ask[3].replace(/^sa /i,'ta ').replace(/^son /i,'ton ').replace(/^ses /i,'tes ');
    return finish('Je peux '+offer[1]+', mais '+sentence(segments[1]).replace(/^Je /,'je ')+' '+ask[1]+', tu peux '+verb[ask[2].toLowerCase()]+' '+object+' ?');
  }
 }
 if(m.privacy&&m.audience==='family'){
  // Voluntary limits on disclosure. Keep the event private when the
  // reader wants control over telling it. Use only explicitly named feelings.
  if(segments.length===3&&!/(?:unless|except|salvo|sauf|seulement si|hasta|só se|só quando|a menos|nunca mais|plus jamais|nunca más)/iu.test(s)){
   const first=segments[0],feeling=segments[1],request=segments[2];
   const family=first.match(/^(?:(?:a |o )?minh[ao]|mi|ma|mon|my) (m[aã]e|irmã|pai|irmão|madre|mamá|hermana|padre|mère|sœur|père|mom|mum|sister|dad|brother) /iu);
   if(family&&/(?:contou|espalhou|anunciou|contó|anunció|annoncé|raconté|dit |told|shared|announced|posted)/iu.test(first)
       &&/^(?:me dolió|ça m'a fait de la peine|fiquei (?:triste|magoada|chateada|muito sem graça)|i (?:felt|was) (?:hurt|upset|sad|disappointed))[.!]?$/iu.test(feeling)
       &&/(?:ask me first|me pregunte antes|me pergunte antes|me demande avant|ask me before)/iu.test(request)
       &&!/(?: and | ou | et | y | e |, |[;:])/iu.test(request)){
    const relative=family[1].replace(/^mère$/iu,'maman').replace(/^père$/iu,'papa').replace(/^madre$/iu,'mamá').replace(/^padre$/iu,'papá');
    const name=/^(?:mãe|pai|mamá|papá|maman|papa|mom|dad|mum)$/iu.test(relative)?relative[0].toUpperCase()+relative.slice(1)+', ':'';
    const restart=m.reopening?l('I know I said to leave it, but I’d like to come back to this.','Sei que disse para esqueceres, mas queria voltar ao assunto.','Eu disse pra deixar pra lá, mas queria voltar nesse assunto.','J’ai dit de laisser tomber, mais j’aimerais qu’on en reparle.','Dije que daba igual, pero me gustaría retomar el tema.'):'';
    const reaction=sentence(feeling).replace(/[.!]$/,'');
    const body=reaction+l(' when you shared my news without asking me. Could you ask me first next time?',' quando contaste sem me perguntares. Para a próxima, perguntas-me antes?',' quando você contou sem falar comigo. Da próxima vez, fala comigo antes?',' que tu en parles sans me demander. Tu peux me demander avant d’en parler la prochaine fois ?',' que lo contaras sin preguntarme. ¿Me preguntas antes la próxima vez?');
    const text=[restart,body].filter(Boolean).join(' ');
    return finish(name+(name&&lang!=='en'?text[0].toLowerCase()+text.slice(1):text));
   }
  }
  const who=s.match(/^(?:a )?minh[ao] (mãe|irmã|irmão|prima|tia) (?:espalhou|contou|comentou|falou sobre|compartilhou|divulgou) (.+?) sem me perguntar[.!] /iu);
  if(who&&/(?:queria|quero|gostaria de) pedir (?:pra|para) (?:ela|ele) falar comigo antes[.!]?$/iu.test(s)&&!/\b(?:ele|ela|outra|mas também)\b/iu.test(who[2])){
   const relative=who[1][0].toUpperCase()+who[1].slice(1);
   const br=lang==='pt-BR';
   const pronoun=br?'você contou':'contaste';
   const opener=m.reopening?(br?'eu disse pra deixar pra lá, mas queria voltar nesse assunto. ':'disse para esqueceres, mas queria voltar ao assunto. '):'';
   const feels=/fiquei muito sem graça/i.test(s)?(br?'fiquei muito sem graça':'fiquei constrangida'):(s.match(/fiquei (?:triste|chateada|magoada)/iu)?.[0]||'');
   const shared=br?who[2].replace(/^meu término no grupo da família$/iu,'no grupo da família que meu namoro acabou').replace(/^meu término\b/iu,'que meu namoro acabou'):who[2];
   const body=feels?feels+' quando '+pronoun+' '+shared+' sem me perguntar'+(br?'':'es'):'queria ter sido eu a contar '+who[2];
   return finish(relative+', '+opener+(opener?sentence(body):body+'.')+' '+(/sei que foi por carinho/i.test(s)?'Sei que foi por carinho. ':'')+(br?'Da próxima vez, fala comigo antes?':'Para a próxima, falas comigo primeiro?'));
  }
 }
 return null;
}

// Assist even when there isn't enough context for a complete message.
// Retain only direct clauses with an explicit speaker or request. A partial
// selection is editable and never becomes a draft until the user chooses it.
export function candidateParts(raw:string,before:string){
 const slots=['','',''];
 if(hidden.test(raw)||sensitive(raw)||thirdParty(raw)||respectsSpace(raw)||respectsSpace(before))return slots;
 const plan=meaning(raw,before);
 const patterns=[
 /^(?:i (?:can |could |would love to |want to |do want to |still want to |am happy to )|i'd love to |i was hurt|i felt |je peux |j'ai envie de |je voudrais |j'ai été |ça m'a fait |(?:eu )?(?:quero |posso |consigo |fiquei |gostaria de )|(?:yo )?(?:puedo |quiero |me sentí |me dolió ))/iu,
 /^(?:i (?:can only|can't |cannot |won't |don't want |need to leave |have to leave )|je ne (?:peux|veux) |(?:eu )?não (?:posso|quero|consigo) |(?:yo )?no (?:puedo|quiero) )/iu,
 /^(?:can (?:we|you) |could (?:we|you) |would you |please |peux-tu |tu peux |est-ce que tu |on peut |podes |podemos |você pode |dá pra |¿?(?:puedes|podemos|podrías) )/iu
 ];
 for(const segment of plan.clauses){
  const part=clean(segment).replace(/^(?:but |mas |mais |pero )/iu,'');
  if(part.length>158||/(?:\b(?:he|she|they|them|her|him|their|his|ela|ele|ela|dela|dele|él|ella|elle|lui|il|my friend|my mother|tell|mention|maybe|unless|secret|afraid|si jamais|peut-être|talvez|quizás)\b|je voudrais que|i want to ask|i need to tell|quero (?:pedir|dizer)|quiero (?:pedir|decir))/iu.test(part))continue;
  const index=patterns[2].test(part)?2:patterns[1].test(part)?1:patterns[0].test(part)?0:-1;
  if(index>=0&&!slots[index])slots[index]=sentence(part);
 }
 return slots;
}
