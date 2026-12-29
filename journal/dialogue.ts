import {meaning,gaps,contradicts} from './meaning-check.js';
import {localText as l, respectsSpace} from './intent';
import {sensitive,thirdParty} from './message-roles';
import {bridgeHesitationDraft, isMixedJoyHurt, mixedJoyHurtStarters} from './interpret';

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
 if(!s||sensitive(s)||sensitive(prior)||respectsSpace(s)||respectsSpace(prior)||thirdParty(s))return null;
 const finish=(line:string)=>{
  if(!line||line.length>900||gaps(s,line).length||contradicts(s,line))return null;
  const facts=s.match(/\d+(?:[.,:]\d+)*|\b(?:today|tomorrow|tonight|[a-z]+day|demain|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\b/giu)||[];
  if(facts.some(x=>!line.toLowerCase().includes(x.toLowerCase())))return null;
  return {line,hint:l('Check that this keeps what matters to you. You can edit every word.','Confirma se ficou o essencial. Podes mudar qualquer palavra.','Veja se ficou o que importa para você. Dá para editar tudo.','Vérifie que l’essentiel y est. Tu peux tout modifier.','Comprueba que diga lo importante para ti. Puedes cambiar lo que quieras.')};
 };
 // Mixed joy + friendship hurt (e.g., finding out a friend got engaged on Instagram):
 // keep today's congratulations warm and uncluttered, optionally opening a separate catch-up.
 if(!/(?:unless|only if|maybe|not sure)/iu.test(s) && isMixedJoyHurt(prior, s)){
   const starters=mixedJoyHurtStarters(prior, s);
   const wantsSeparateTalk=/\b(?:catch up|talk later|coffee|see each other|miss(?:ing)?|drifting|changing|close|hurt|magoad|saudade|conversar|café|se revoir|proche|hablar|cercan|echar de menos)\b/iu.test(s);
   const chosen=wantsSeparateTalk?starters[1]:starters[0];
   return {
     line:chosen.line,
     hint:l(
       'Keeps today’s congratulations warm and leaves space to talk about your friendship separately once things settle.',
       'Mantém os parabéns calorosos hoje e deixa espaço para falarem da amizade noutra altura, com calma.',
       'Mantém os parabéns carinhosos hoje e abre espaço para conversar sobre a amizade com calma depois.',
       'Garde les félicitations chaleureuses aujourd’hui et ouvre un moment à deux plus calme ensuite.',
       'Mantiene las felicitaciones cálidas hoy y abre espacio para hablar de vuestra amistad con calma después.',
     ),
   };
 }
 // Prior commitment revised in FR / EN / PT / ES: acknowledge what was previously promised before narrowing or rescheduling.
 const priorAgreed=/^(?:(?:oh|hey|salut|oi|olá|hola)[,! ]*)?(?:oui\b|d'accord\b|bien sûr\b|je peux\b|je vais\b|je m'en occupe|pas de souci|compte sur moi|yes\b|sure\b|i can\b|i'll\b|count me in|sim\b|posso\b|combinado\b|pode deixar|claro\b|sí\b|puedo\b|cuenta conmigo|vale\b)/iu.test(prior);
 const revisingLimit=/^(?:(?:finalement|en fait|mais|actually|na verdade|en realidad)[, ]*)?(?:je ne peux pas|je peux pas|je ne pourrai pas|je peux seulement|je ne pourrai que|i can't|i cannot|i won't be able|i can only|não posso|não consigo|só posso|só consigo|no puedo|no podré|solo puedo)\b/iu.test(s);
 if(prior && priorAgreed && revisingLimit && !/(?:i know i said|je sais que j'avais|sei que (?:disse|falei)|sé que (?:dije|había))/iu.test(s) && !/(?:she |he |they |ela |ele |elle |il |ella |él )/iu.test(s)){
   const bridgeLead=l(
     'I know I said yes earlier, and I’m revising my plan—',
     'Sei que tinha dito que sim antes—',
     'Sei que tinha falado que sim antes—',
     'Je sais que j’avais dit oui au départ—',
     'Sé que antes había dicho que sí—',
   );
   const cleanedBody=s.replace(/^(?:finalement|en fait|mais|actually|na verdade|en realidad)[, ]+/iu,'');
   const bodyLine=cleanedBody.charAt(0).toLowerCase()+cleanedBody.slice(1).replace(/([^.!?…])$/u,'$1.');
   const out=bridgeLead+bodyLine;
   if(!gaps(s,out).length&&!contradicts(s,out))return finish(out);
 }
 // Sarcastic joke -> warm vulnerability repair (runs before generic `hidden` filter because
 // "afraid of losing our Sunday breakfasts" is the honest feeling the writer wants to share).
 if(prior&&!/(?:note to self|between us|don't tell|judge me)/iu.test(s)
    &&/(?:\b(?:guess i(?:'ll| will) have to|make an appointment|squeeze me in|must be nice|sympa de prévenir|faudra prendre rendez-vous|tendré que pedir cita|vou ter (?:de|que) marcar)\b|(?:\b(?:lol|haha|mdr|jaja|kkk)\b))/iu.test(prior)
    &&/(?:excited for|happy for|glad for|proud of|love|care about|contente pour|heureuse pour|feliz por|alegro por)/iu.test(s)
    &&/(?:afraid|scared|worried|sad|miss|lose|losing|drifting|peur|triste|perdre|miedo|perder|medo)/iu.test(s)){
   const toDirect=(c:string)=>{
     const out=c.replace(/\b(?:i am|i'm) actually /gi,'I’m ');
     const partnerKeep=out.match(/\bfor (her|him)\b[^.!?;]*\bwith (him|her)\b/i);
     if(partnerKeep&&partnerKeep[1].toLowerCase()!==partnerKeep[2].toLowerCase()){
       const addressee=partnerKeep[1].toLowerCase();
       return out
         .replace(new RegExp(`\\b(for|see|losing|miss(?:ing)?) ${addressee}\\b`,'gi'),(_,v:string)=>v+' you')
         .replace(/\bmy friend\b/gi,'you')
         .replace(new RegExp(`\\b${addressee}\\b`,'gi'),'you');
     }
     return out
       .replace(/\bfor (?:her|him|them|my friend)\b/gi,'for you')
       .replace(/\bwith (?:her|him|them|my friend)\b/gi,'with you')
       .replace(/\b(?:see|losing|miss(?:ing)?) (?:her|him|them)\b/gi,(_,v:string)=>v+' you')
       .replace(/\bmy friend\b/gi,'you')
       .replace(/\b(?:her|him|them)\b/gi,'you');
   };
   const cleanBody=toDirect(s.replace(/^(?:my friend [^.!?;]+[.!;]\s*)/i,''));
   if(!/\b(?:my friend|she|he|they)\b/i.test(cleanBody)){
     const lead=l('My joke came out sharper than I meant. ','A minha piada saiu mais seca do que eu queria. ','Minha brincadeira saiu mais atravessada do que eu queria. ','Ma blague est sortie plus sèche que je ne voulais. ','Mi broma salió más cortante de lo que quería. ');
     const parts2=cleanBody.split(/,\s*(?=i(?:'m| am| just| don't)\b)/i).map(sentence).join(' ');
     return finish(lead+parts2);
   }
 }
 // Money owed / reimbursement + optional sarcasm ownership (e.g. "must be nice to have concert money lol" + sister owes $85 for groceries).
 if(!/(?:note to self|between us|don't tell|unless|maybe|not sure)/iu.test(s)
    &&/(?:[$£€]\s*\d+|\bR\$\s*\d+|\b\d+\s*(?:dollars?|euros?|pounds?|bucks?|reais)\b)/iu.test(s)
    &&/\b(?:owes? me|owed me|pay me back|send me back|reimburse me|borrow(?:ed)? from me|lent (?:her|him|them|you)|deve-me|me deve|me doit|me debe)\b/iu.test(s)){
   const amount=s.match(/(?:R\$\s*\d+(?:[.,]\d{1,2})?|[$£€]\s*\d+(?:[.,]\d{1,2})?|\d+(?:[.,]\d{1,2})?\s*(?:dollars?|euros?|pounds?|bucks?|reais))/iu)?.[0]||'';
   const reason=s.match(/\b((?:for|para|pour)\s+(?:groceries|food|rent|bills?|utilities|gas|petrol|dinner|lunch|the tickets?|tickets?|the trip|as compras|o mercado|o aluguel|a renda|les courses|la compra))\b/iu)?.[1]||'';
   const when=s.match(/\b((?:by|before|until)\s+(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|tomorrow|tonight|the end of the week|this weekend)|today|tomorrow|tonight|this week|hoje|amanhã|esta semana|aujourd['’]hui|demain|cette semaine|hoy|mañana|esta semana)\b/iu)?.[1]||'';
   const wasSarc=/(?:\b(?:must be nice|guess i(?:'ll| will) have to|make an appointment|squeeze me in|sympa de prévenir|qué suerte)\b|(?:\b(?:lol|haha|mdr|jaja|kkk)\b))/iu.test(prior)
     ||/\b(?:sarcasm|sarcastic|snarky|sharp joke|my joke|own the joke|acknowledge the sarcasm)\b/iu.test(s);
   if(amount){
     const jokeLead=wasSarc?l('My joke came out sharper than I meant. ','A minha piada saiu mais seca do que eu queria. ','Minha brincadeira saiu mais atravessada do que eu queria. ','Ma blague est sortie plus sèche que je ne voulais. ','Mi broma salió más cortante de lo que quería. '):'';
     const body=l(
       `I need the ${amount} you owe me${reason?' '+reason:''}—could you send it${when?' '+when:' when you can'}?`,
       `Preciso dos ${amount} que me deves${reason?' '+reason:''}—podes transferir${when?' '+when:' assim que puderes'}?`,
       `Preciso dos ${amount} que você me deve${reason?' '+reason:''}—consegue me mandar${when?' '+when:' quando puder'}?`,
       `J’ai besoin des ${amount} que tu me dois${reason?' '+reason:''}—tu peux me les envoyer${when?' '+when:' dès que possible'} ?`,
       `Necesito los ${amount} que me debes${reason?' '+reason:''}—¿me los puedes pasar${when?' '+when:' cuando puedas'}?`,
     );
     return finish(jokeLead+body);
   }
 }
 // Emotional closeness alongside personal space / sleeping alone (e.g. Capricorn: "head home after dinner / sleep alone on Sundays").
 if(!/(?:unless|only if|maybe|not sure)/iu.test(s)
    &&/\b(?:sleep(?:ing)? alone|my own bed|nights? to myself|space to recharge|independence|personal space|head home after|go home after|dormir sozinh[ao]|dormir seul[e]?|dormir sol[ao])\b/iu.test(s+' '+prior)
    &&/\b(?:closeness|close|affection|intima(?:cy|te)|love spending|really like|care about|warmth|enjoy|want (?:him|her|them|you) to know|not pushing|didn't mean to sound cold|carinho|proximidade|affection|proche|cariño|cercanía)\b/iu.test(s)){
   const dayMatch=(s+' '+prior).match(/\b((?:on\s+)?(?:Mondays?|Tuesdays?|Wednesdays?|Thursdays?|Fridays?|Saturdays?|Sundays?|weeknights?|weekends?)|aos domingos|le dimanche|los domingos)\b/iu)?.[1]||'';
   const afterMatch=(s+' '+prior).match(/\b(after (?:dinner|lunch|hanging out|spending the evening|the movie)|depois do jantar|après le dîner|después de cenar)\b/iu)?.[1]||'';
   const priorCool=/\b(?:head home|go home|sleep(?:ing)? alone|leave after|voltar para casa|rentrer après|irte después)\b/iu.test(prior);
   const dayPhrase=dayMatch?(/^(?:on|aos|le|los)\b/i.test(dayMatch)?dayMatch:'on '+dayMatch):'';
   const soloEn=/\bsleep(?:ing)? alone\b/i.test(s+' '+prior)
     ?`I just recharge best when I sleep alone${dayPhrase?' '+dayPhrase:''}`
     :`I just need my own space to recharge${dayPhrase?' '+dayPhrase:''}`;
   const body=l(
     `${priorCool?'I didn’t mean that to sound distant—':''}I love spending time together and want us to stay close. ${soloEn}${afterMatch?`, so wrapping up ${afterMatch} works best for me`:''}.`,
     `${priorCool?'Não quis parecer distante—':''}gosto muito de estar contigo e quero manter a nossa proximidade. Só recarrego melhor quando durmo sozinha${dayPhrase?' '+dayPhrase:''}${afterMatch?`, por isso despedirmo-nos ${afterMatch} resulta melhor para mim`:''}.`,
     `${priorCool?'Não quis soar distante—':''}adoro estar com você e quero manter nossa proximidade. Só recarrego melhor dormindo sozinha${dayPhrase?' '+dayPhrase:''}${afterMatch?`, então encerrar ${afterMatch} funciona melhor para mim`:''}.`,
     `${priorCool?'Je ne voulais pas paraître distante—':''}j’aime vraiment nos moments ensemble et je tiens à notre proximité. J’ai juste besoin de dormir seule${dayPhrase?' '+dayPhrase:''} pour me ressourcer${afterMatch?`, donc finir ${afterMatch} me convient mieux`:''}.`,
     `${priorCool?'No quería sonar distante—':''}me encanta pasar tiempo juntos y quiero mantener nuestra cercanía. Solo recargo mejor durmiendo sola${dayPhrase?' '+dayPhrase:''}${afterMatch?`, así que terminar ${afterMatch} me funciona mejor`:''}.`,
   );
   return finish(body);
 }
 // Warm disbelief meant as gratitude (e.g. "I can't believe you did that." + "Gratitude for travelling to my graduation").
 if(prior&&/\b(?:i can't believe|i cannot believe|how could you|are you kidding|j'en reviens pas|no me (?:lo )?puedo creer|não acredito)\b/iu.test(prior)
    &&/\b(?:gratitude|grateful|thank|appreciat|moved|touched|travel(?:l)?(?:ed|ing)|flew in|came all (?:this|the) way|graduation|gift|thoughtful|obrigad|gratidão|merci|gracias|gratitud)\b/iu.test(s)
    &&!/\b(?:ang(?:er|ry)|mad|upset|hurt|borrowed|stole|rude|unfair|raiva|colère|enfadad)\b/iu.test(s)){
   const forPart=s.match(/\b(for\s+[^.!?;]+|por\s+[^.!?;]+|pour\s+[^.!?;]+|d['’]avoir\s+[^.!?;]+)/iu)?.[1]?.trim()||'';
   const cleanFor=forPart
     .replace(/\b(?:her|him|them)\b/gi,'you')
     .replace(/\b(?:she|he|they) (?:travel(?:l)?ed|came|flew|made|got|did|sent|bought)\b/gi,(_,v:string)=>'you '+v);
   const line=l(
     `I meant that in the best way—thank you so much ${cleanFor||'for doing that'}. It meant a lot to me.`,
     `Disse aquilo da melhor forma—muito obrigada ${cleanFor||'por tudo'}. Significou muito para mim.`,
     `Falei aquilo no melhor sentido—muito obrigada ${cleanFor||'por isso'}. Significou muito para mim.`,
     `Je voulais dire ça dans le meilleur sens—merci beaucoup ${cleanFor||'pour ce geste'}. Ça m’a vraiment touchée.`,
     `Lo dije en el mejor sentido—muchísimas gracias ${cleanFor||'por eso'}. Significó mucho para mí.`,
   );
   return finish(line);
 }
 // Reclaiming ownership of presenting one's own internship / work project (PT-PT, PT-BR, EN, FR, ES).
 if(!/(?:unless|only if|maybe|not sure|não (?:consigo|posso) apresentar|can't present|cannot present|ne peux pas présenter|no puedo presentar)/iu.test(s)
    &&/(?:\b(?:estágio|estagio|internship|prácticas|stage)\b.*\b(?:apresent|present|reclaim|conduzir|présenter|presentar)\b|\b(?:apresent|present|reclaim|conduzir|présenter|presentar)\b.*\b(?:estágio|estagio|internship|prácticas|stage|meu (?:projecto|projeto)|my (?:own )?project|mon projet|mi proyecto)\b)/iu.test(s)){
   const built=/\b(?:built|created|developed|did the work|my own|fui eu|desenvolvi|construí|fiz|elaborei|trabalhei|construit|réalisé|desarrollé|construí|hice)\b/iu.test(s);
   const day=s.match(/\b((?:na |no |em |on |el |le )?(?:segunda(?:-feira)?|terça(?:-feira)?|quarta(?:-feira)?|quinta(?:-feira)?|sexta(?:-feira)?|sábado|domingo|amanhã|hoje|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|tomorrow|today|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|demain|lunes|martes|miércoles|jueves|viernes|mañana))\b/iu)?.[1]||'';
   const isPt=/\b(?:estágio|estagio|orientador|supervisor|apresent|projeto|projecto|gostaria|gostava|quero|queria)\b/iu.test(s);
   const isBr=isPt&&(/\b(?:você|pra|pro|projeto|equipe|meu supervisor|minha supervisora|gostaria)\b/iu.test(s)||(typeof document!=='undefined'&&document.documentElement.lang==='pt-BR'));
   const isFr=/\b(?:stage|tuteur|présenter|projet|j'aimerais|je veux|vendredi|lundi)\b/iu.test(s);
   const isEs=/\b(?:prácticas|presentar|proyecto|jefe|quiero|gustaría|viernes|lunes)\b/iu.test(s);
   const isIntern=/\b(?:estágio|estagio|internship|prácticas|stage)\b/iu.test(s);
   let ownLine='';
   if(isPt){
     const proj=isIntern?(isBr?'meu projeto de estágio':'o meu projecto de estágio'):(isBr?'meu projeto':'o meu projecto');
     const pre=built?`Como desenvolvi ${proj}, `:'';
     ownLine=isBr
       ?`${pre}gostaria de conduzir pessoalmente a apresentação${built?'':` do ${proj}`}${day?' '+day:''}. Podemos alinhar como vou apresentar?`
       :`${pre}gostava de ser eu a ${built?'apresentá-lo':`apresentar ${proj}`}${day?' '+day:''}. Podemos alinhar como conduzo a apresentação?`;
   }else if(isFr){
     const proj=isIntern?'mon projet de stage':'mon projet';
     ownLine=`${built?`Comme j’ai construit ${proj}, `:''}j’aimerais le présenter moi-même${day?' '+day:''}. Peut-on caler comment je mène la présentation ?`;
   }else if(isEs){
     const proj=isIntern?'mi proyecto de prácticas':'mi proyecto';
     ownLine=`${built?`Como desarrollé ${proj}, `:''}me gustaría presentarlo yo${day?' '+day:''}. ¿Podemos coordinar cómo llevo la presentación?`;
   }else{
     const proj=isIntern?'my internship project':'my project';
     ownLine=`${built?`Since I built ${proj}, `:''}I’d like to present it myself${day?' '+day:''}. Could we align on how I’ll walk everyone through it?`;
   }
   return finish(sentence(ownLine));
 }
 if(hidden.test(s))return null;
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
 // Lending a car or item with restrictions (preserves every day, time, and condition without returning blank).
 if(/\b(?:borrow|lend(?:ing)?)\s+(?:my |the )?(?:car|truck|van|bike|bicycle|camera|laptop|tools?|apartment|place|keys?|dress|jacket|equipment)\b/iu.test(s)
    &&!/(?:unless|maybe|not sure|don't want to lend)/iu.test(s)){
   const item=s.match(/\b(?:my |the )?(car|truck|van|bike|bicycle|camera|laptop|tools?|apartment|place|keys?|dress|jacket|equipment)\b/iu)?.[1]?.toLowerCase()||'car';
   const offerMatch=s.match(/\bI can (?:only )?lend (?:it|my [\p{L}]+|the [\p{L}]+)(?: to (?:him|her|them|you))?\s*([^.!?;,]*)/iu);
   const tailMatch=s.match(/(?:,\s*but |,\s*just |[.!;]\s*(?:but |just |please )?)(.+)$/iu);
   if(offerMatch){
     const when=offerMatch[1].trim().replace(/\s*(?:,\s*)?(?:but|just)\s*$/i,'');
     const first=`I can lend you my ${item}${when?' '+when:''}.`;
     let rawRest=tailMatch?tailMatch[1].trim():'';
     if(rawRest.toLowerCase().startsWith('i can lend'))rawRest=rawRest.replace(/^I can (?:only )?lend[^.!?;,]+(?:,\s*(?:but|just)\s*|[.!?;]\s*)/i,'').trim();
     const rest=rawRest
       .replace(/\b(?:he|she|they) (replaces|fills|returns|brings|keeps|drives|leaves|pays|checks)\b/gi,(_,v:string)=>'you '+v.toLowerCase().replace(/es$/,'e').replace(/s$/,''))
       .replace(/\b(?:he|she|they) (?:can't|cannot|won't)\b/gi,'you can’t')
       .replace(/\b(?:need|want) (?:him|her|them) to\b/gi,'need you to')
       .replace(/\b(?:him|her|them)\b/gi,'you')
       .replace(/^no smoking\b/i,'Please no smoking')
       .replace(/^not out of town\b/i,'Please keep it in town')
       .replace(/^back by /i,'Please bring it back by ')
       .replace(/^nobody else can drive it\b/i,'Please don’t let anyone else drive it');
     const second=rest?sentence(rest):'';
     if(!/\b(?:my brother|my sister|my roommate|my friend|my cousin|she|he|they)\b/i.test(first+' '+second)){
       return finish([first,second].filter(Boolean).join(' '));
     }
   }
 }
 // Social plan with a clear spending / budget limit (e.g. dinner with a $25 limit).
 if(/(?:[$£€]\s*\d+|\d+\s*(?:dollars?|euros?|pounds?|bucks?)|budget)/iu.test(s)
    &&/\b(?:dinner|lunch|brunch|drinks?|coffee|restaurant|trip|concert|gift|outing|birthday|eat out|grab food|jantar|almoço|cena|dîner)\b/iu.test(s)
    &&/(?:want to (?:go|come|join)|would love to|'d love to|still want|can (?:only )?spend|budget (?:is|of)|keep (?:it|my spend) (?:under|around|at)|max\b|limit\b|separate checks?)/iu.test(s)
    &&!/(?:unless|only if|maybe|not sure)/iu.test(s)){
   const moneyTok=s.match(/(?:[$£€]\s*\d+(?:[.,]\d{1,2})?|\d+(?:[.,]\d{1,2})?\s*(?:dollars?|euros?|pounds?|bucks?))/iu)?.[0]||'';
   const eventName=s.match(/\b(birthday dinner|dinner|lunch|brunch|drinks?|coffee|concert|trip|outing|birthday)\b/iu)?.[1]||'dinner';
   const dayMatch=s.match(/\b(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|tonight|tomorrow|this weekend|next week)\b/iu)?.[1]||'';
   const eventPhrase=dayMatch&&!eventName.toLowerCase().includes(dayMatch.toLowerCase())?`${eventName} ${dayMatch}`:eventName;
   const wantsCome=/\b(?:want to (?:go|come|join)|would love to|'d love to|still want|love to join|love to come)\b/iu.test(s);
   const noSplitDrinks=/\b(?:don't|do not|can't) want to split (?:expensive )?drinks\b|\bno (?:splitting )?drinks\b/iu.test(s);
   const skipDrinks=/\b(?:skip(?:ping)? drinks?|won't (?:be )?(?:having|ordering|getting) drinks?|not (?:having|ordering) drinks?)\b/iu.test(s);
   const separateChecks=/\b(?:separate checks?|separate bills?|pay for what i order|cover my own|pay for my own)\b/iu.test(s);
   const askSeparate=/\b(?:can|could) we (?:do |get )?separate checks?\b/iu.test(s);
   if(moneyTok){
     const parts2:string[]=[];
     if(wantsCome)parts2.push(`I’d love to come to ${eventPhrase}.`);
     const cap=/\b(?:under|around|at|max)\b/i.test(s)?`I need to keep my spend around ${moneyTok}`:`My budget is ${moneyTok}`;
     if(skipDrinks&&separateChecks){
       parts2.push(`${cap}, so I’ll skip drinks and just pay for my own meal.`);
     }else if(noSplitDrinks&&!separateChecks){
       parts2.push(`${cap}, so I’d rather not split drinks and just cover my own food.`);
     }else if(separateChecks&&!askSeparate){
       parts2.push(`${cap}, so I’ll just cover what I order on a separate check.`);
     }else{
       parts2.push(`${cap}.`);
     }
     if(askSeparate)parts2.push('Can we do separate checks?');
     return finish(parts2.join(' '));
   }
 }
 // Warmly declining a relative's or contact's professional introduction / referral (conversational, never a stiff business email).
 if(/\b(?:introduc(?:e|tion)|connect me|put me in touch|refer(?:ral)?|networking|set up a (?:call|chat|coffee) with)\b/iu.test(s)
    &&/\b(?:aunt|uncle|cousin|mom|mum|dad|mother|father|sister|brother|relative|family friend|friend|boss|manager|colleague|recruiter|firm|company|role|job|position|field)\b/iu.test(s)
    &&/(?:decline|pass\b|hold off|not looking|not interested|don't want|do not want|would rather not|'d rather not|on my own|different (?:field|direction|path)|not ready|not the right|right now)/iu.test(s)
    &&!/(?:unless|only if|maybe|not sure)/iu.test(s)){
   const reasonMatch=s.match(/\b(?:i(?:'m| am) (?:just )?(?:not looking[^.!?;,]+|not interested[^.!?;,]+|focusing on[^.!?;,]+|exploring[^.!?;,]+|happy where[^.!?;,]+|taking a break[^.!?;,]+)|i (?:just )?(?:want to look|want to explore|prefer to look|'d rather look)[^.!?;,]+|that (?:field|role|direction) isn't[^.!?;,]+)/iu)?.[0]||'';
   const cleanReason=reasonMatch
     .replace(/^i'm just /i,'I’m ')
     .replace(/^i am just /i,'I’m ')
     .replace(/^i just /i,'I ')
     .replace(/\s+(?:and|so)\s+(?:i\s+)?(?:want to|need to|would like to|'d like to)\s+(?:decline|pass|say no|turn it down|let (?:her|him|them) know)[^.!?;]*/i,'')
     .replace(/\s*(?:right now\s*){2,}/i,' right now')
     .replace(/\s+without (?:hurting|offending)[^.!?;]*/i,'')
     .replace(/(\p{L})'(\p{L})/gu,'$1’$2')
     .trim();
   const thanks='Thank you so much for thinking of me and offering to make that introduction.';
   const leadPass=/\bright now\b/i.test(cleanReason)?'I’m going to pass on it—':'I’m going to pass on it for now—';
   const decline=cleanReason
     ? `${leadPass}${cleanReason.charAt(0)==='I'?cleanReason:cleanReason.charAt(0).toLowerCase()+cleanReason.slice(1)}.`
     : 'I’m going to pass on the introduction for now, but I really appreciate you offering.';
   return finish(`${thanks} ${decline}`);
 }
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
  const index=patterns[2].test(part)||/^(?:quero que|quiero que|queria que|je veux que|i want you to) /iu.test(part)?2:patterns[1].test(part)?1:patterns[0].test(part)?0:-1;
  if(index>=0){const joined=[slots[index],sentence(part)].filter(Boolean).join(' ');if(joined.length<=160)slots[index]=joined}
 }
 return slots;
}
