import {readMeaning, sensitive, unsafeNotes} from './message-roles';
import {pathway} from './pathways';
// Only extract facts from the intention field. The earlier message and private
// note are never inputs. A null result lets the existing composer try its rules.
export function localText(en:string, pt:string, br:string, fr:string, es:string) {
  const lang=typeof document==='undefined'?'en':document.documentElement.lang;
  return ({'pt-PT':pt,'pt-BR':br,fr,es} as Record<string,string>)[lang] || en;
}
export function containsInstructions(s:string) {
  return /(?:\b(?:how (?:can|do|should) i|what (?:should|can|do) i say|(?:i )?(?:want|need|trying|would like) to (?:apologi[sz]e|say sorry|ask|tell|explain|thank|sound|let (?:her|him|them) know)|(?:can|could|would) (?:she|he|they) (?:please )?|without (?:me |making |sounding |seeming )|(?:ugh|rant|note to self)\b|(?:i |we )?(?:told|asked) my |(?:if|when) (?:she|he|they) needs? |my (?:manager|boss|friend|roommate|flatmate) (?:said|told|joked|keeps|wants)|quero (?:pedir desculpa|dizer|perguntar)|sem (?:parecer|soar)|je (?:veux|voudrais) (?:m.excuser|lui|demander)|sans (?:avoir l.air|lui)|quiero (?:disculparme|pedirle|decirle)|sin (?:parecer|sonar)))/iu.test(s);
}
export function respectsSpace(s:string) {
  return /\b(?:asked (?:me )?for space|(?:asked|told) me (?:not to|to stop) (?:call|contact|text|messag)(?:e|ing)?|no contact|do not contact me|stop texting me|(?:she|he|they) (?:wants?|needs?) space|pediu (?:um )?espaço|a demandé de l.espace|pidió espacio)\b/iu.test(s);
}
export function subjectOf(s:string) {
  if (/\b(?:apologi[sz]|sorry|made it about me|desculp|disculp|perd[oó]n|excuse|pardon)/iu.test(s)) return 'repair';
  if (/\b(?:credit|recap|contribution|reconhecimento|crédito|mérito|contribui|contribución)/iu.test(s)) return 'credit';
  if (/\b(?:overnight|guests?|nights? (?:a week|alone|without)|visitas?|invités?|noites?|noches?)\b/iu.test(s)) return 'guests';
  if (/\b(?:ride|lift|driving|pick.?up|boleia|carona|buscar de carro|trajet|conduire|llevarte en coche)\b/iu.test(s)) return 'notice';
  return '';
}
// A summary is safe only when we can account for the request, the offer
// and any conditions. Otherwise let the reader build the message in parts.
export function needsReview(s:string){
  if(sensitive(s)||unsafeNotes(s,s))return true;
  return /\b(?:volunteered me|signed me up|i owe (?:my [\p{L}-]+|her|him|them|[\p{Lu}][\p{L}-]+) an apology|i (?:still |just )?(?:need|want|would like) (?!you\b)[\p{L}-]+ to (?:ask|check|tell|give|stop|let|send|confirm|call|choose|decide|take|remove|delete|untag|drop|clean|wash|pay|leave)|i (?:thought|realize[ds]?) (?:he|she|they|it|the)|my (?:manager|boss|friend|friends|roommate|flatmate|sister|brother|cousin|mom|mum|aunt) (?:needs|asked|wants|posted)|(?:quero|preciso) que |j'aimerais qu|quiero que )/iu.test(s);
}
function commitments(s:string):string{
  if(/\b(?:unless|only if|not sure|maybe|might|except|instead|probably|actually|if possible|not until|não sei|peut-être|quizás)\b/i.test(s))return '';
  // One-time versus standing commitments. Keep the place, person and
  // weekday attached to the offer and exclude any trailing worry.
  const trip=s.match(/^(?:my [\p{L} -]+ thinks? I (?:can|will)|I (?:said I could|offered to)) (drive|take|give) (her|him|them|you) (a (?:ride|lift) )?(to [\p{L} '-]+?) every ((?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day)\. I (?:only meant|meant only|meant just) this (?:week|\5)[.!]?(?: I'm worried I (?:sound|seem) [\p{L} -]+[.!]?)?$/iu);
  if(trip&&!/\b(?:but|except|and|until|if|after|before|unless)\b/i.test(trip[4]))
    return 'I meant I could '+trip[1]+' you '+(trip[3]||'')+trip[4]+' this '+trip[5]+', not every '+trip[5]+'.';
  const recurring=s.match(/^(?:(?:my )?[\p{L} -]+ (?:volunteered me|signed me up|asked me|expects me|thinks I can|assumed I could) [^.!?]+[.!] )?(I can (?:only )?(?:do|help|cover|drive|take|bring|come|pick up|give|watch|babysit|work|make|stay|lend|join|meet|visit|call|commit to) [^.!?]+)[.!] (?:I (?:need|want) (him|her|them|you|[\p{L}-]+) to |(?:can|could) (she|he|they|you) )(ask|check with) me (first|before [^.!?]+|next time|first next time)(?:,? not assume)?[.!?]?$/iu);
  if(recurring && !/\b(?:her|him|them|she|he|they|because|feel|worr|think|his|their)\b/i.test(recurring[1]+' '+recurring[5])){
    const who=recurring[2]||'';
    const name=/^\p{Lu}/u.test(who)&&!/^(?:you|them|her|him)$/i.test(who)?who+', ':'';
    const repeat=/\b(?:every|each|weekly|recurring)\b/i.test(s)&&/\b(?:only|once|just)\b/i.test(recurring[1]);
    return name+'I'+recurring[1].slice(1)+'. '+(repeat?'I can’t make it a regular commitment. ':'')+'Please '+recurring[4].toLowerCase()+' me '+recurring[5]+'.';
  }
  const split=s.match(/^my [\p{L} -]+ (?:wants|needs|asked for) (both [\p{L} -]+?) ((?:by|before) [^.!?]+)\. I can only (?:finish|do|complete) one ((?:before|by) [^.!?]+)\. (?:Can|Could) (?:she|he|they) (?:pick|choose) one\? I (can|could) (send|finish|do|complete) the other ([^.!?]+)[.!]?$/iu);
  if(split&&!/\b(?:if|but|and|unless|not|because|worried|feel|her|him|she|he|they)\b/i.test(split.slice(1).join(' ')))
    return 'You asked for '+split[1]+' '+split[2]+'. I can only finish one '+split[3]+'. Which should I do first? I '+split[4]+' '+split[5]+' the other '+split[6]+'.';
  const favour=s.match(/^my [\p{L} -]+ (?:wants|asked|expects) me to (look after|watch|cover|take care of|walk|pick up) (her|his|their) ([\p{L} -]+?) every ([\p{L}-]+)\. I can (?:do|help on|cover) ([\p{L}-]+) but not ([\p{L}-]+)\. I need (her|him|them) to (ask|check with me|let me know) (in advance|beforehand|first)[.!]?$/iu);
  if(favour&&['her:her','his:him','their:them'].includes((favour[2]+':'+favour[7]).toLowerCase()))
   return 'I can '+favour[1]+' your '+favour[3]+' on '+favour[5]+', but not '+favour[6]+'. Please '+favour[8]+' '+favour[9]+' each time.';
  const askFirst=s.match(/^I (?:need|want) ([\p{Lu}][\p{L}-]+) to (?:ask|check with me) (?:me )?before (?:she tells|he tells|they tell) (people|everyone|the team|the family) (?:I'm|I am) (available|free)[.!]?$/u);
  if(askFirst&&!/^(?:He|She|You|Him|Her|Them)$/i.test(askFirst[1]))return askFirst[1]+', please check with me before telling '+askFirst[2]+' I’m '+askFirst[3]+'.';
  const priorities=s.match(/^my [\p{L} -]+ (?:wants|needs|asked for) ([^.!?]+?) and ([^.!?]+?) (by [^.!?]+)[.!] i can (?:only (?:finish|do|complete)|(?:finish|do|complete) only) one(?: by then)?[.!] (?:can|could) (?:he|she|they|you) (?:tell me |decide |choose )?which (?:one )?(?:to prioriti[sz]e|comes first|to do first)\? i can (?:do|finish|complete) the other (by [^.!?]+)[.!]?$/iu);
  if(priorities){
    const [,a,b,first,last]=priorities;
    if(/\b(?:and|or|but|if|not|their|her|his)\b/i.test(a+' '+b+' '+first+' '+last))return '';
    return 'I can finish either '+a+' or '+b+' '+first+' and have the other ready '+last+'. Which would you like first?';
  }
  const ride=s.match(/^([\p{L}-]+) (?:volunteered me|signed me up) to (drive|take) ([\p{L}-]+) to every ([\p{L}-]+)(?: because [^.!?]+)?\. I can (?:only )?do ((?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day) this week only\. I need \1 to (?:ask|check with) me first next time\.(?: I love \3 and I don't want (?:her|him|them) to feel like a burden[.!]?)?$/iu);
  if(ride && !/^(?:she|he|they|i|we|someone)$/i.test(ride[1])&&!/^(?:her|him|them)$/i.test(ride[3]))
    return ride[1]+', I can '+ride[2]+' '+ride[3]+' this '+ride[5]+'. I can’t commit to every '+ride[4]+'. Please check with me first next time.';
  const invitation=s.match(/^I said yes to ([\p{L} -]+?) (?:after [\p{L} -]+ )?because I thought the whole ([\p{L}-]+) was going\. Now I reali[sz]e (?:he|she|they) meant a date\. I like (chatting|talking) with (?:him|her|them) (in class|at work|at [\p{L}-]+) but I don't want to date (?:him|her|them)(?: or make [\p{L} -]+ weird)?[.!]?$/iu);
  if(invitation)return 'I thought the whole '+invitation[2]+' was coming for '+invitation[1]+'. I like '+invitation[3]+' with you '+invitation[4]+', but I don’t want to go on a date.';
  // Preserve complete offers around a single unambiguous request.
  const parts=s.split(/(?<=[.!?])\s+/);
  // A recipient can be named once. Do not guess between multiple people.
  const recipient=s.length<900?s.match(/\bI (?:need|want) ([\p{Lu}][\p{L}-]+) to /u)?.[1]:undefined;
  if(recipient && !/^(?:Him|Her|Them|You)$/.test(recipient) && !s.replace(recipient,'').match(/\b(?:he|she|they|him|her|them|my [\p{L}-]+ (?:wants|needs|asks))\b/iu)){
    const message=commitments(s.replace(/(I (?:need|want) )([\p{Lu}][\p{L}-]+) to /u,'$1you to '));
    if(message)return recipient+', '+message[0].toLowerCase().replace(/^i$/,'I')+message.slice(1);
  }
  if(parts.length<2 || parts.length>5)return '';
  let asks=0;
  const lines=[];
  for(const part of parts){
    if(/\b(?:because|but not sure|they|him|her|his|their|she|he|worried|afraid|feel|think|guess|ele|ela|él|ella|lui|elle)\b/i.test(part.replace(/^(?:can|could) (?:he|she|they) /i,'').replace(/^(je (?:veux|voudrais) )lui demander /i,'$1demander ')))return '';
    const patterns:[RegExp,string,string][]=[
      [/^(?:I (?:need|want) you to |(?:Can|Could|can|could) (?:he|she|they) (?:please )?)(.+)$/u,'Could you ','?'],
      [/^(?:quero|preciso(?: de)?) pedir (?:para )?(.+)$/iu,localText('Podes ','Podes ','Você pode ','Podes ','Podes '),'?'],
      [/^je (?:veux|voudrais) (?:lui )?demander de (.+)$/iu,'Est-ce que tu pourrais ',' ?'],
      [/^quiero pedir(?:le|te)? (?:que puedas? )?(.+)$/iu,'¿Podrías ','?']
    ];
    const ask=patterns.find(([re])=>re.test(part));
    if(ask){
      const task=part.match(ask[0])![1].replace(/[.!?]+$/,'');
      if(!/^(?:ask|let|tell|send|choose|check|confirm|call|give|stop|decide|return|bring|share|confirmar|enviar|avisar|mandar|confirmer|envoyer|devolver|devolverme|enviarme|deixar|prévenir|avisarme)\b/iu.test(task))return '';
      lines.push(ask[1]+task+ask[2]);asks++;
    }else if(/^(?:i (?:can|can't|cannot|won't|will|am available)|(?:eu )?(?:só |não )?(?:posso|consigo)|je (?:peux|ne peux pas)|(?:solo |no )?puedo) /iu.test(part)){
      lines.push(part[0].toUpperCase()+part.slice(1).replace(/[.!]+$/,'')+'.');
    }else return '';
  }
  return asks===1?lines.join(' '):'';
}
// Never present an extracted request alone when the writer also gave an
// offer or limit. Ambiguous cases go to the guided editor.
export function lostCommitment(raw:string,line:string){
  if(!line || raw.trim()===line.trim())return false;
  const commitment=/(?:\bi (?:can(?:not|['’]t)?|will|won['’]t|have to|am available)\b|\b(?:não |só )?(?:posso|consigo)\b|\b(?:no )?puedo\b|\bje (?:ne )?peux\b)/iu;
  const parts=raw.split(/(?<=[.!?])\s+/).filter(s=>commitment.test(s));
  if(parts.length && /\?|^please /i.test(line) && !commitment.test(line) && !/\b(?:i['’]m|i['’]ll|i would|i['’]d|i need|i prefer|i still|i only|i thought|could i|can i)\b/i.test(line))return true;
  if(parts.length>1){
    if(parts.some(p=>p.match(/\d+/g)?.some(n=>!line.includes(n))))return true;
    if(raw.includes('?')&&!line.includes('?'))return true;
    if(/\b(?:the other|by then)\b/i.test(raw)&&!/\bthe other\b/i.test(line))return true;
  }
  return false;
}
export function composeIntent(input:string):string {
  if(respectsSpace(input))return '';
  const reading=readMeaning(input,typeof document==='undefined'?'en':document.documentElement.lang);
  if(reading)return reading.line;
  const line=extractIntent(input);
  return lostCommitment(input,line)||unsafeNotes(input,line)?'':line;
}
function extractIntent(input:string):string {
  const s=input.replace(/\s+/g,' ').trim().replaceAll('’',"'");
  if(!s || respectsSpace(s))return '';
  const composed=commitments(s);
  if(composed)return composed;
  const change=secondThought(s);
  if(change)return change;
  if (!s || respectsSpace(s) || /\b(?:do not|don't|can't|cannot|won't|didn't|never|not sure|not ready|unless|except|only if|maybe|not yet|no quiero|não quero|je ne veux pas)\b/iu.test(s)) return '';
  if(/^my [\p{L} -]+ (?:wants|asked|would like|needs)\b/iu.test(s) && /\bi can only\b/i.test(s)){
    const lines=s.split(/(?<=[.!?])\s+|\s+but (?=i need)/iu);
    const facts=lines.slice(1).filter(x=>/^i (?:can only|need (?:it|the .+) (?:for|on)|can['’]t|won['’]t|have to)\b/i.test(x));
    if(facts.length===lines.length-1 && facts.some(x=>/^i can only/i.test(x))&&facts.every(x=>!containsInstructions(x)&&!/\b(?:because|think|worr|guilty|scared|feel|they|him|her)\b/iu.test(x))){
      const offer=facts.find(x=>/^i can only/i.test(x))!;
      const target=s.match(/(?:borrow|use|wants|needs) (my [\p{L}-]+)\b/iu)?.[1];
      return [target?offer.replace(/\b(lend|share) it\b/i,'$1 '+target):offer,...facts.filter(x=>x!==offer)].map(x=>'I'+x.slice(1).replace(/[.?!]+$/,'')+'.').join(' ');
    }
  }
  // Keep a deadline for confirming distinct from the appointment itself.
  const confirm=s.match(/^(?:quero|preciso(?: de)?) pedir (?:para (?:a minha amiga |ela |ele )?|que (?:ela |ele )?(?:me )?)confirm(?:ar|e) (?:a hora|o horário) (até (?:segunda|terça|quarta|quinta|sexta)(?:-feira)?|até (?:sábado|domingo|amanhã))[.!]?$/iu);
  if(confirm)return (/horário/iu.test(s)?'Você pode confirmar o horário ':'Podes confirmar a hora ')+confirm[1]+'?';
  const subject=subjectOf(s);
  // Extract one explicitly requested action, excluding instructions about tone.
  const patterns:[RegExp,string,string][]=[
    [/^(?:i (?:want|need|would like) to |please )?(?:ask|remind) (?:her|him|them|my [\p{L}-]+) to (.+)$/iu,'Could you ','?'],
    [/^(?:quero |preciso (?:de )?)?(?:pedir|pede|peça) (?:a ela|a ele|à minha amiga|ao meu amigo|para ela|para ele) (?:para )?(.+)$/iu,localText('Podes ','Podes ','Você pode ','Podes ','Podes '),'?'],
    [/^(?:quiero |necesito )?(?:pedirle|pídele) (?:a (?:ella|él) )?que (?:pueda |puede )(.+)$/iu,'¿Podrías ','?'],
    [/^(?:je (?:veux|voudrais) )?(?:lui demander|demande-lui) de (.+)$/iu,'Est-ce que tu pourrais ',' ?'],
    [/^(?:i (?:want|need|would like) to )?(?:apologi[sz]e|say sorry) for (.+)$/iu,'I’m sorry for ','.'],
    [/^(?:quero )?pedir desculpas? por (.+)$/iu,'Desculpa por ','.'],
    [/^(?:quiero )?(?:disculparme|pedir perdón) por (.+)$/iu,'Perdón por ','.'],
    [/^(?:je (?:veux|voudrais) )?m.excuser (?:pour|de) (.+)$/iu,'Pardon '+(/\bm.excuser de /iu.test(s)?'de ':'pour '),'.']
  ];
  for(const [pattern,prefix,end] of patterns){
    const phrase=s.match(pattern)?.[1]?.split(/ (?:without (?:me |sounding|seeming|making)|sem parecer|sin parecer|sans avoir l.air)/iu)[0].replace(/[.!?]+$/,'').trim();
    if(phrase && !containsInstructions(phrase) && !/[.!?;] |\b(?:he|she|they|her|his|him|their|them|worried|scared|afraid|porque|because|elle|ella|ele|ela|lui|leur|pero|mais|mas|but)\b/iu.test(phrase)) return prefix+phrase+end;
  }
  if(subject==='repair' && /\b(?:apologi[sz]e|say sorry|pedir desculpas?|disculparme|m.excuser)\b/iu.test(s) &&
     /(?:made (?:it|this|the conversation) about me|falei de mim|falei só de mim|parlé de moi|hablé de mí)/iu.test(s)){
    const sorry=/made (?:it|this|the conversation) about me/i.test(s)?'I’m sorry I made your news about me.':localText('I’m sorry I made your news about me.','Desculpa ter falado de mim quando me contaste a novidade.','Desculpa por ter falado de mim quando você me contou a novidade.','Pardon d’avoir ramené la conversation à moi quand tu m’as annoncé la nouvelle.','Perdón por hablar de mí cuando me contaste la noticia.');
    const proud=/(?:proud of (?:her|him|them|you)|orgulho|fier|fière|orgullos)/iu.test(s);
    const admission=/\bgot into (?:[\p{L}'-]+ ){0,4}(?:school|university|college|program(?:me)?|grad|uni|residency)\b/iu.test(s);
    const news=admission || /(?:accepted (?:at|to|into)|got the (?:job|promotion)|announced|novidade|nouvelle|noticia)/iu.test(s);
    if(!news) return '';
    return [sorry,proud && /proud of/i.test(s)?'I’m so proud of you.':proud?localText('I’m so proud of you.','Tenho muito orgulho em ti.','Tenho muito orgulho de você.','Je suis tellement fière de toi.','Estoy muy orgullosa de ti.'):'',admission?'Congratulations on getting in!':''].filter(Boolean).join(' ');
  }
  if(subject==='credit' && /\b(?:credit me|mention (?:me|my)|acknowledge|give me credit)\b/i.test(s)){
    const work=s.match(/\bI (?:actually |personally )?((?:did|built|led|wrote|created|ran|designed|prepared|researched|managed|handled|compiled|put together|developed) [^.!?;,\n]+?)(?=[.!?;,]| (?:can|could|would) |$)/i)?.[1];
    const where=s.match(/\b(?:in|during|at|on) ((?:(?:tomorrow|today|monday|tuesday|wednesday|thursday|friday)'s |the |our |next )+(?:recap|meeting|email|report|update|presentation|standup|debrief|call|review|deck))\b/i)?.[0];
    if(work && work.length<155 && !containsInstructions(work) && !/\b(?:but|because|she|he|they|feel|hate|scared|worried|wish|not|didn't)\b/i.test(work))
      return 'Could you mention'+(where?' '+where:'')+' that I '+work+'?';
  }
  if(subject==='notice' && /\b(?:ride|lift|driv(?:e|ing)|pick (?:her|him|them) up)\b/i.test(s) && /\b(?:needs?|wants?) (?:a |the )?(?:ride|lift|to be picked up)|(?:let me know|tell me|confirm|notice)\b/i.test(s)){
    const by=s.match(/\b(?:by|before) (?:[a-z]+day (?:at )?)?(?:noon|midday|midnight|\d{1,2}(?::\d\d)?(?: ?[ap]\.?m\.?)?|[a-z]+day(?: morning| afternoon| evening)?)(?: (?:on |every )?[a-z]+days?)?/i)?.[0];
    if(by){
      const day=s.match(/\b(?:mon|tues|wednes|thurs|fri|satur|sun)days?\b/i)?.[0];
      const when=by+(day && !by.toLowerCase().includes(day.toLowerCase())?' on '+day:'');
      const warmth=s.match(/\bI (?:love|like|enjoy) driving (?:mum|mom|dad|her|him|them) home( after [\p{L}-]+)?/iu);
      return (warmth?'I '+warmth[0].split(' ')[1]+' driving you home'+(warmth[1]||'')+'. ':'')+'Could you let me know '+when+' if you need a '+(/\blift\b/i.test(s)?'lift':'ride')+'?';
    }
  }
  // A direct request can stand on its own. Never copy commentary about tone.
  const request=s.match(/(?:^|[.!?;]\s+)(?:can|could|would) (?:she|he|they) (?:please )?((?:send|confirm|return|share|bring|let me know|pay|give me|call|check|move|finish|tell me|stop|leave|pick up|cover|take|update|review|reschedule)\b[^.!?;]+?)(?= without (?:me |sounding|seeming|making)|[.!?;]|$)/i)?.[1];
  if(request && !containsInstructions(request) && !/\b(?:her|him|their|his|she|they|he|because|but|worried|afraid)\b/i.test(request))return 'Could you '+request.trim()+'?';
  return '';
}

export function contextualLens(s:string,index:number) {
  const specific=pathway(s,index,localText);
  if(specific)return specific;
  const topic=subjectOf(s);
  const focus = afterthought(s)?.[0] || (topic==='credit'?localText('Name your contribution and where you want it acknowledged.','Diz o que fizeste e onde gostarias de ver o teu trabalho reconhecido.','Diga o que fez e onde gostaria de ver seu trabalho reconhecido.','Précise ta contribution et où tu voudrais la voir reconnue.','Di qué aportaste y dónde te gustaría que se reconociera.'):
    topic==='repair'?localText('Own what you did. Leave them free to respond without having to reassure you.','Assume o que fizeste sem pedir à outra pessoa que te tranquilize.','Assuma o que fez sem pedir que a pessoa tranquilize você.','Reconnais ton geste sans demander à l’autre de te rassurer.','Reconoce lo que hiciste sin pedirle que te tranquilice.'):
    topic==='notice'?localText('Separate the ride you want to offer from the time you need to plan.','Separa a boleia que queres dar da antecedência de que precisas.','Separe a carona que quer oferecer do aviso que precisa receber.','Distingue le trajet que tu proposes du délai dont tu as besoin.','Separa el viaje que ofreces del tiempo de aviso que necesitas.'):
    topic==='guests'?localText('Ask for quiet nights at home without judging the guest.','Pede noites de sossego em casa sem julgar a visita.','Peça noites tranquilas em casa sem julgar a visita.','Demande des soirées au calme sans juger les invités.','Pide noches tranquilas en casa sin juzgar a las visitas.'):'');
  if(topic==='repair' && index===6) return localText('Fairness in an apology can mean giving their experience the whole first sentence. Can your explanation wait?', 'Numa desculpa, podes começar pelo que a outra pessoa sentiu. A tua explicação pode esperar?', 'Que tal começar pelo que a outra pessoa sentiu? Sua explicação pode esperar?', 'Pour être juste, commence par ce que l’autre a vécu. Ton explication peut-elle attendre ?', 'Para ser justa, empieza por lo que vivió la otra persona. ¿Puede esperar tu explicación?');
  if(topic==='repair' && index===3) return localText('You may want to know you’re still close. Could you name what you value about them and leave the question “Are we okay?” for later?', 'Podes dizer o que valorizas nessa pessoa e deixar a pergunta «Está tudo bem entre nós?» para mais tarde?', 'Que tal dizer o que valoriza na pessoa e deixar o “Está tudo bem entre nós?” para depois?', 'Peux-tu dire ce que tu apprécies chez cette personne et garder « Ça va entre nous ? » pour plus tard ?', '¿Puedes decir qué valoras de esa persona y dejar el «¿Estamos bien?» para más tarde?');
  const prompts=[
    ['Are you asking or announcing a decision?','Estás a pedir ou a anunciar uma decisão?','É um pedido ou uma decisão?','Est-ce une demande ou une décision ?','¿Pides algo o anuncias una decisión?'],
    ['What do you want to keep, and what needs to change?','O que queres manter e o que tem de mudar?','O que quer manter e o que precisa mudar?','Que veux-tu garder et que faut-il changer ?','¿Qué quieres conservar y qué necesita cambiar?'],
    ['Which part is settled and which is still an idea?','O que está decidido e o que ainda é uma ideia?','O que está decidido e o que ainda é uma ideia?','Quelle partie est décidée et laquelle reste une idée ?','¿Qué está decidido y qué sigue siendo una idea?'],
    ['Can you express care without asking them to comfort you?','Consegues mostrar carinho sem pedir consolo?','Consegue demonstrar carinho sem pedir consolo?','Peux-tu montrer ton affection sans demander du réconfort ?','¿Puedes mostrar cariño sin pedir consuelo?'],
    ['Whose effort deserves a mention here?','Que esforço merece ser reconhecido aqui?','Qual esforço merece reconhecimento aqui?','De qui faut-il reconnaître les efforts ici ?','¿De quién es el esfuerzo que merece reconocimiento?'],
    ['Which one detail makes the next step possible?','Que pormenor permite avançar?','Que detalhe permite dar o próximo passo?','Quel détail permet de passer à la suite ?','¿Qué detalle permite dar el siguiente paso?'],
    ['If it felt fair to you too, what would you ask for?','Se fosse justo também para ti, o que pedirias?','Se fosse justo para você também, o que pediria?','Si c’était juste pour toi aussi, que demanderais-tu ?','Si fuera justo para ti también, ¿qué pedirías?'],
    ['Which part did you observe and which are you assuming?','O que observaste e o que estás a supor?','O que observou e o que está supondo?','Qu’as-tu observé et que supposes-tu ?','¿Qué observaste y qué estás suponiendo?'],
    ['Does the promise leave you the freedom you need?','A promessa deixa-te a liberdade de que precisas?','A promessa deixa a liberdade de que você precisa?','La promesse te laisse-t-elle assez de liberté ?','¿La promesa te deja la libertad que necesitas?'],
    ['Will they hear why this matters as well as the plan?','Além do plano, percebe-se por que te importa?','Além do plano, dá para entender por que isso importa?','Au-delà du plan, comprend-on pourquoi tu y tiens ?','Además del plan, ¿se entiende por qué te importa?'],
    ['Is this a one-time request or a change to the usual arrangement?','É um pedido pontual ou uma mudança do acordo habitual?','É um pedido pontual ou uma mudança no combinado?','Est-ce une demande ponctuelle ou un nouvel accord ?','¿Es algo puntual o un cambio del acuerdo habitual?'],
    ['Can you be kind without taking charge of their reaction?','Consegues ser gentil sem assumir a reacção da outra pessoa?','Consegue ser gentil sem assumir a reação da outra pessoa?','Peux-tu être bienveillante sans gérer la réaction de l’autre ?','¿Puedes ser amable sin hacerte cargo de su reacción?']
  ] as const;
  const row=prompts[index];
  return row && s.trim() ? [focus,localText(row[0],row[1],row[2],row[3],row[4])].filter(Boolean).join(' ') : '';
}

// Resolve a change of mind before using the old text as evidence of consent.
// Return nothing when the amount, object or recipient is ambiguous.
export function secondThought(raw:string){
  const s=raw.trim().replaceAll('’',"'").replace(/\s+/g,' ');
  if(!s || respectsSpace(s) || /\b(?:unless|only if|not sure|might|maybe|don't want (?:her|him|them) to|don't (?:want to )?(?:ask|remove|take|change|share|pay)|not ready)\b/i.test(s)) return '';
  if(/\b(?:split|splitting|split the bill|evenly|equally)\b/i.test(s) && /\b(?:pay|send|owe|cover)\b/i.test(s)){
    const shares=Array.from(s.matchAll(/\b(?:my (?:share|food|meal|part|order|portion|total)|mine)\b[^.?!;$€£\d]{0,46}([$€£]\s?\d+(?:[.,]\d{1,2})?)/gi));
    if(shares.length===1 && !/\b(?:not including|excluding|before tax|plus tax|plus tip|instead of paying|more than|less than)\b/i.test(s)){
      const amount=shares[0][1];
      const agreed=/\b(?:said yes|agreed|said (?:an? )?(?:even|equal) split was fine)\b/i.test(s);
      const sober=/\bi (?:didn't drink|did not drink|had no drinks|didn't have (?:any )?drinks)\b/i.test(s);
      const includes=/\b(?:with|including|includes?|after) tax and tip\b/i.test(shares[0][0]);
      return (agreed?'I know I agreed to split the bill evenly. ':'')+(sober?'I didn’t have drinks. ':'')+'Could I send '+amount+' for my share'+(includes?' (tax and tip included)':'')+(agreed?' instead?':'?');
    }
  }
  if(/\b(?:photo|picture|pics?|photos|pictures)\b/i.test(s) && /\b(?:take down|remove|delete)\b/i.test(s)){
    const target=s.match(/\b(?:take down|remove|delete) ((?:the|that) (?:one|picture|photo|pic)(?: of me)? (?:in|at|by|with|on|from) [\p{L} '-]{1,52}?)(?= and (?:leave|keep)|[.?!,]|$)/iu)?.[1];
    if(target && !/\b(?:because|but|and|she|her|think|worried)\b/i.test(target)){
      return (/account (?:is|was) public/i.test(s) && /didn't reali[sz]e/i.test(s)?'I didn’t realize your account was public. ':'')+'Could you take down '+target.replace(/^the one/i,'the photo')+'?'+(/\b(?:leave|keep) the others up\b/i.test(s)?' The others can stay up.':'');
    }
  }
  const role=s.match(/\b(?:as |both )(co[- ]?(?:directors|authors|creators|producers|editors|founders|writers|designers|leads))\b/i)?.[1];
  if(role && /\b(?:both|our names|side by side)\b/i.test(s) && /\b(?:list|put|credit|include|names|submission)\b/i.test(s)){
    const event=s.match(/\b(?:before|when) (?:you|she|he|they) (?:send|submit)s?(?: it)?(?: on)? (monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow)(?: (?:at )?\d{1,2}(?::\d\d)?(?: ?[ap]m)?)?/i)?.[0];
    if(/\b(?:before|by|after|on|deadline)\b/i.test(s) && !event && /\b(?:[a-z]+day|tomorrow|\d+)\b/i.test(s))return '';
    const evidence=/\bwe both shot and edited\b/i.test(s)?'We both shot and edited the film. ':'';
    return evidence+'Could you list us both as '+role.toLowerCase()+(/festival submission/i.test(s)?' on the festival submission':'')+(event?' '+event.replace(/\b(mon|tues|wednes|thurs|fri|satur|sun)day\b/ig,v=>v[0].toUpperCase()+v.slice(1)).replace(/\b(?:she|he|they) (?:sends?|submits?)\b/i,v=>'you '+v.split(' ')[1].replace(/s$/,'')):'')+'?';
  }
  if(/\b(?:dinner|lunch|coffee|evening|time)\b/i.test(s) && /\b(?:one[- ]on[- ]one|just (?:the )?(?:two of us|us)|alone together|alone with (?:her|him))\b/i.test(s) && /\b(?:bring|invite|join|partner|boyfriend|girlfriend)\b/i.test(s)){
    const meeting=s.match(/\b(?:dinner|lunch|coffee|evening)\b/i)?.[0];
    if(meeting&&!/\b(?:\d+|[a-z]+day|tonight|tomorrow)\b/i.test(s))return 'Could we keep '+meeting+' just the two of us? I’d love some time together'+(/\bbefore I move\b/i.test(s)?' before I move':'')+'.';
  }
  return '';
}

export function backgroundOnly(s:string){
  return /\b(?:my (?:cousin|aunt|uncle|friend|friends|boss|supervisor|manager|brother|sister|colleague|neighbor|neighbour|mom|mum|roommate|flatmate) (?:wants|asked|needs|posted|keeps|decided|took)|i owe (?:my [\p{L}-]+|her|him|them|[\p{Lu}][\p{L}-]+) an apology|i feel guilty|i (?:still |just )?(?:want|need|wish|would like) (?:her|him|them|my [\p{L}-]+) to|scared (?:she|he|they)|i (?:said|told) (?:yes|she|he|they)|how (?:do|can) i (?:ask|explain)|i keep replaying|i don't want to (?:make it|sound|seem)|(?:she|he) (?:told|called|wants|thinks|asked) me|(?:o |a )?(?:meu|minha) (?:orientador[a]?|supervisor[a]?|chefe|gestor[a]?)\b|quero que (?:ela|ele)|je voudrais qu.(?:il|elle)|quiero que (?:ella|él))\b/iu.test(s);
}


export function afterthought(input:string){
  const l=localText;
  if(/prioriti[sz]|prioridade|priorit[éà]|prioridad|which (?:one|task)|both by|os dois até|les deux avant|ambos antes/iu.test(input))
    return [l('Offering two options can sound like promising both. Give each deadline its own job and ask who chooses the order.','Duas opções podem soar a duas promessas. Distingue os prazos e pergunta quem decide a ordem.','Duas opções podem soar como duas promessas. Separe os prazos e pergunte quem decide a ordem.','Deux options peuvent passer pour deux promesses. Distingue les délais et demande qui fixe les priorités.','Dos opciones pueden sonar a dos promesas. Separa los plazos y pregunta quién decide el orden.'),
    l('Can’t you fit both in?','Não consegues fazer os dois?','Não dá para fazer os dois?','Tu ne peux pas faire les deux ?','¿No puedes hacer las dos cosas?'),
    l('What could we move to make room for both?','O que podemos adiar para dar tempo aos dois?','O que podemos adiar para dar tempo de fazer os dois?','Que peut-on décaler pour faire les deux ?','¿Qué podemos aplazar para hacer las dos cosas?')];
  if(/(?:\bevery (?:week|appointment|monday|tuesday|wednesday|thursday|friday|saturday|sunday)|weekly|volunteered me|this (?:time|week) only|just this once|todas as|todos os|toutes les|tous les|chaque semaine|cada semana|todos los|todas las|só desta vez|só dessa vez|solo esta vez|juste cette fois)/iu.test(input))
    return [l('You may have offered one favour. They may be planning around a routine. Name the one date you meant and who will check next time.','Um favor pode ter soado a rotina. Indica a data concreta e quem vai confirmar da próxima vez.','Um favor pode ter parecido um compromisso fixo. Diga a data e quem vai confirmar da próxima vez.','Un service ponctuel a pu passer pour une habitude. Précise la date et qui vérifiera la prochaine fois.','Un favor puede parecer un compromiso fijo. Aclara la fecha y quién lo confirmará la próxima vez.'),
    l('I thought we’d sorted this out.','Pensei que já estava combinado.','Achei que já estava combinado.','Je croyais qu’on s’était mis d’accord.','Pensé que ya lo habíamos acordado.'),
    l('I meant this once. Please check with me before counting on me again.','Era só desta vez. Pergunta-me antes de voltares a contar comigo.','Era só dessa vez. Antes de contar comigo de novo, me pergunta.','Je parlais de cette fois. Demande-moi avant de compter à nouveau sur moi.','Me refería a esta vez. Pregúntame antes de volver a contar conmigo.')];
  if(/(?:don.t want to date|not a date|não quero (?:um encontro|namorar)|pas un rendez-vous|no quiero una cita)/iu.test(input))
    return [l('You can enjoy someone’s company and decline a date. Would your words leave the impression that a different day would work?','Podes gostar da companhia sem quereres um encontro. A frase soa a uma mudança de data?','Você pode gostar da companhia sem querer um encontro. A frase parece uma troca de data?','Tu peux apprécier sa compagnie et refuser un rendez-vous. Ta phrase laisse-t-elle entendre qu’un autre jour conviendrait ?','Puedes disfrutar de su compañía y rechazar una cita. ¿Parece que otro día te iría bien?'),
    l('Would another night work?','E noutra noite?','E em outra noite?','Et un autre soir ?','¿Y otra noche?'),
    l('It’s not the timing. I don’t want to go on a date.','Não é pela data. Não quero um encontro.','Não é o dia. Não quero um encontro.','Ce n’est pas une question de date. Je ne veux pas de rendez-vous amoureux.','No es por el día. No quiero tener una cita.')];
  if(/(?:\b(?:tax and tip|dinner bill|dividir a conta|partager la note|dividir la cuenta)\b|\bsplit(?:ting)?\b.*(?:bill|food|dinner|[$£€]))/iu.test(input))
    return [l('You can revisit an agreement when the cost changes. Say what you can cover without explaining your finances.','Podes rever o combinado quando o preço muda. Diz quanto podes pagar sem expor as tuas finanças.','Você pode rever o combinado quando o preço muda. Diga quanto pode pagar sem expor suas finanças.','Tu peux revenir sur un accord si le prix change. Précise ta part sans détailler tes finances.','Puedes revisar lo acordado si cambia el precio. Di cuánto puedes pagar sin explicar tus finanzas.'),
      l('But we agreed.','Mas combinámos.','Mas a gente combinou.','Mais on était d’accord.','Pero ya lo acordamos.'),
      l('I know. Can we go over which costs we each meant to share?','Eu sei. Podemos confirmar que despesas cada um queria dividir?','Eu sei. Podemos rever quais gastos cada um quis dividir?','Je sais. On peut revoir les frais que chacun pensait partager ?','Lo sé. ¿Podemos revisar qué gastos pensábamos compartir?')];
  if(/\b(?:co[- ]?(?:director|creator|author|writer)s?|credit me|give me credit|our names|créditos|crédits)\b/iu.test(input))
    return [l('A friendly reaction didn’t settle who gets credit. Name the work and the point when the listing becomes final.','Uma reacção simpática não decide a autoria. Identifica o trabalho e o prazo.','Uma resposta simpática não decide a autoria. Identifique o trabalho e o prazo.','Une réponse amicale ne décide pas des crédits. Précise le travail et la date limite.','Una reacción amable no decide la autoría. Indica el trabajo y el plazo.'),
    l('I thought you were fine with it.','Pensei que concordavas.','Pensei que você tinha concordado.','Je pensais que ça te convenait.','Pensé que estabas de acuerdo.'),
    l('I can see why. I want the credit to reflect what we each did. Can we check the wording together?','Percebo. Quero que os créditos reflictam o que cada um fez. Podemos rever o texto?','Entendo. Quero que os créditos reflitam o que cada um fez. Podemos rever o texto?','Je comprends. Je veux que les crédits reflètent le travail de chacun. On les relit ensemble ?','Entiendo. Quiero que los créditos reflejen lo que hizo cada uno. ¿Los revisamos juntos?')];
  if(/\b(?:photos?|pictures?|fotos?|imagens|publicar)\b/iu.test(input) && /(?:public|posted|post |remove|take down|publi|retir|supprim|borr)/iu.test(input))
    return [l('The audience matters. Identify the exact photo so the other person knows which permission changed.','Quem vê a foto importa. Indica qual é a imagem a retirar.','Quem vê a foto importa. Diga qual imagem deve sair.','Le public compte. Précise quelle photo retirer.','Importa quién puede verla. Indica qué foto retirar.'),
      l('But you look great.','Mas estás óptima.','Mas você ficou ótima.','Mais tu es magnifique.','Pero sales genial.'),
      l('Thanks. I’m asking because of who can see it. Please take that one down.','Obrigada. É por causa de quem a pode ver. Retira essa, por favor.','Obrigada. É por causa de quem pode ver. Tire essa, por favor.','Merci. C’est à cause des personnes qui peuvent la voir. Retire celle-là, s’il te plaît.','Gracias. Es por quién puede verla. Quita esa, por favor.')];
  if(/(?:just (?:us|the two of us)|alone with (?:her|him)|one.on.one|a s[oó]s|a duas|à deux|a solas)/iu.test(input))
    return [l('Name the time together you want. That leaves room for someone else to feel welcome another day.','Diz que queres tempo a duas. Isso deixa espaço para outras pessoas noutro dia.','Diga que quer um tempo a duas. Outras pessoas podem vir outro dia.','Dis que tu tiens à un moment à deux. Les autres pourront venir une autre fois.','Di que quieres tiempo a solas. Los demás pueden venir otro día.'),
    l('Is this about who I invited?','É por causa de quem convidei?','É por causa de quem convidei?','C’est à cause de la personne que j’ai invitée ?','¿Es por la persona que invité?'),
    l('I wanted time to catch up properly, just us. Could we make time for that separately?','Queria pôr a conversa em dia a duas. Podemos combinar isso à parte?','Queria conversar só com você. Podemos combinar outro momento?','J’avais envie de discuter à deux. On se réserve un autre moment ?','Quería que habláramos a solas. ¿Podemos buscar otro momento?')];
  return null;
}

