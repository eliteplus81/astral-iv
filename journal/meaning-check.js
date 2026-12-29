// A contract shared by the local editor and the optional Worker. No storage,
// model calls or UI. Detect pairs of intentions that must survive together.
const clean=s=>s.toLowerCase().replace(/’/g,"'").replace(/\s+/g,' ').trim();
const cues={
 connection: /(?:\bi (?:really |still |do |would |absolutely )*(?:want to|wanna|love to|like to|would like to|'d love to)|i'd (?:still )?(?:love|like) to|(?<!não )quero (?:mesmo |muito |sim )?|tenho vontade de |tenho mesmo vontade de |j'ai (?:très |vraiment |toujours )?envie de |je veux (?:vraiment )?|(?<!no )(?:sí )?quiero (?:mucho )?)\s*(?:go|come|get|join|see|spend|hang|meet|have|catch|celebrate|ir|ver|estar|sair|tomar|passar|te ver|te voir|venir|aller|sortir|verre|quedar|verte|salir|pasar)\b/u,
 boundary: /(?:don't (?:want|wanna)|would rather not|i'd rather|do not want|can we (?:keep|leave|avoid|skip)|not talk|no (?:shop|work) talk|work[- ]free|não (?:quero|queria)|sem falar|prefiro|je (?:ne veux pas|préfère)|sans parler|no quiero|prefiero|sin hablar)/u,
 hurt:/(?:\bi (?:was|am|felt|feel|did feel) (?:really |actually |pretty )?(?:hurt|upset|disappointed|sad)|it (?:really )?hurt|i miss|fiquei (?:muito )?(?:triste|magoad[ao]|chatead[ao]|muito sem graça|decepcionad[ao])|me senti|senti-me|me machucou|me magoou|doeu|com saudade|ça m'a fait (?:de la peine|mal)|j'ai été (?:blessée?|déçue?)|je suis (?:triste|blessée?|déçue?)|tu me manques|me doli[oó]|me duele|me sent[ií]|me dio (?:tristeza|pena)|me lastim[oó]|me afect[oó]|estoy (?:triste|dolida|decepcionada)|te extraño|te echo de menos)/u,
 listening:/(?:just (?:wanted|needed|want|need).*listen|(?:hear|listen to) (?:her|him|me|them|you) (?:out|instead)|(?:listen|listening|heard).{0,65}(?:advice|advising|solution|fix|edit)|(?:fix|advice|solution|edit|conseil|conselho|consejo|arreglar).{0,85}(?:listen|heard|ouvir|escut|écout|escuch)|(?:só|sólo|solo|juste).{0,45}(?:ouvisse|escut|écout|escuch))/u,
 privacy:/(?:before (?:you )?(?:share|tell|post|forward)|without (?:asking|my permission)|sem (?:me perguntar|falar comigo|a minha autorização)|antes de (?:contar|falar|partilhar|compartilhar|publicar|decir)|sans (?:me demander|mon accord)|avant d'en parler|sin (?:preguntarme|mi permiso))/u,
 permission:/(?:meant|could|allowed|agreed|said|permission|autorizei|autorizz?|autorisé|podía|dejé).{0,70}(?:use|send|post|share|forward|publish|usar|utilis|envoy|partag|public|compart)/u,
 request:/[?¿]|(?:\bplease\b|i (?:need|want) (?:him|her|them|you) to|can (?:he|she|you|we|they)|just want to know|queria pedir|preciso que|podes |você pode|quero que|je voudrais que|je veux qu'elle|tu peux|peux-tu|puedes |quiero que)/u
};
const hurtOut=/(?:\b(?:hurt|sad|upset|disappointed|stung|miss(?:ed|ing)?|painful|heavy)\b|triste|magoad|magoou|chatead|machuc|doeu|saudade|sem graça|decepcion|peine|bless|déçu|manque|doli[oó]|duele|pena|lastim|afect|extrañ|echo de menos)/u;
export function meaning(raw,before=''){
 const s=clean(raw),previous=clean(before);
 const flags=Object.fromEntries(Object.entries(cues).map(([k,r])=>[k,r.test(s)]));
 // A wish to avoid pressuring or worrying about how someone feels describes tone/worry, not a request to act.
 flags.request=cues.request.test(s.replace(/não quero que (?:(?:te |você |se )?(?:sinta[ms]?|pense[ms]?|ache[ms]?|fique[ms]?)|(?:ele|ela) (?:pense|ache|fique))[^.!?;]*|no quiero que (?:(?:te )?(?:sientas|sienta|pienses|piense|creas|crea))[^.!?;]*/gu,''));
 const contrast=flags.connection&&flags.boundary;
 const audience=/(?:my friend|minha amiga|meu amigo|ma copine|mon amie?|mi amig[ao])/u.test(s)?'friend':
 /(?:my (?:mom|mum|mother|father|dad|sister|brother)|minha (?:mãe|irmã)|meu (?:pai|irmão)|ma (?:mère|sœur)|mi (?:madre|mamá|hermana))/u.test(s)?'family':
 /(?:manager|supervisor|boss|colleague|colega|collègue|chef|jefe|jefa)/u.test(s)?'work':'';
 const reopening=/(?:i'm good|never mind|forget it|don't worry|no big deal|no worries|it.s fine|i'm fine|deixa (?:pra|para) lá|não faz mal|esquece|laisse tomber|pas grave|da igual|déjalo|no pasa nada)/u.test(previous);
 const clauses=raw.trim().split(/(?<=[.!?;])\s+|,\s+(?=(?:i |can |could |i'|je |eu |mas |pero |mais |queria ))|\s+(?=but i |mas eu |pero no |mais je )/iu).map(x=>x.trim()).filter(Boolean);
 return {...flags,contrast,audience,reopening,clauses};
}
const anchors=[
 ['reassure',cues.connection],['boundary',cues.boundary],
 ['reason',/birthday|aniversário|cumpleaños|anniversaire/u],
 ['identity',/actual name|real name|nome (?:verdadeiro|certo)|vrai prénom|nombre real/u],
 ['identity',/nickname|apelido|alcunha|surnom|apodo/u],
 ['permission',/portfolio|portfólio|portafolio/u],['permission',/instagram/u],
 ['permission',/close[- ]up|gros plan|primeiro plano|primer plano/u],
 ['permission',/(?:leave|keep).{0,20}(?:others|rest)|(?:others|rest).{0,22}(?:stay|remain)/u],
 ['boundary',/before (?:you )?(?:share|tell|post|forward)|ask me (?:first|before)|check with me (?:first|before)|(?:me pergunta|pergunt[ae]|falar comigo|me consulte|fala comigo|fale comigo|me perguntar|fales comigo).{0,35}antes|avant d'en parler|pregúntame antes/u],
 ['feeling',cues.hurt],['listen',/listen|hear you out|ouvir|escutar|écout|escuch/u]
];
export function gaps(raw,line){
 const s=clean(raw),out=clean(line),plan=meaning(raw),lost=new Set();
 if(!s||!out)return [];
 const mixedCongrats=/(?:engaged|engagement|wedding|noiv[ao]|noivado|casamento|fiançailles|mariage|compromiso|boda)/u.test(s)&&/(?:happy (?:for|that|she|he|they|you)|congrat|feliz (?:por|que)|parabéns|contente? (?:pour|que)|félicitations|enhorabuena)/u.test(s);
 for(const [kind,rx] of anchors){
   if((kind==='boundary'&&rx===cues.boundary||kind==='reassure')&&!plan.contrast)continue;
   if(kind==='permission'&&!plan.permission&&!plan.privacy)continue;
   if(kind==='listen'&&!plan.listening)continue;
   if(kind==='feeling'){
     if(mixedCongrats&&/(?:congrat|happy for you|parabéns|félicitations|enhorabuena|felicidades)/u.test(out))continue;
     if(!plan.request&&!plan.hurt)continue;
     if(rx.test(s)&&!hurtOut.test(out))lost.add(kind);
     continue;
   }
   if(rx.test(s)&&!rx.test(out))lost.add(kind);
 }
 if(plan.request&&!(/[?¿]|please |peux-tu|tu peux|tu pourrais|on peut|merci de|podes |você pode|consegue |poderia |por favor|s'il te plaît|i need |they need to |i want |could you|can you|i'd like |preciso que|te peço|peço-te|peço que|gostaria que|gostava que|queria que|sugere |sugira |sugerir |pode sugerir|marca outro|marcar outro|propõe |proponha |me avisa|avisa-me|me pergunta|me fala|me consulte|fala comigo|fale comigo|me manda|me devolve|me diz|diz-me|pergunta-me|perguntes|quiero que|necesito|te pido|avísame|dime|devuélveme|mándame|je voudrais|je te demande|please\b|\b(?:send|tell|give|call|text|share|leave|bring|take|use|let|keep|confirm|remove) (?:me|my|the|this|that|it|us)\b|let me know|check with me|ask me |don't |do not |não faç|no hagas|n'envoie pas|ne fais pas|stop /u.test(out)))lost.add('request');
 return [...lost];
}
// A rewrite must not turn the sender's response into the recipient's
// behaviour, promote a guess to a fact, or attach a past event to a new date.
export function contradicts(raw,line){
 const s=clean(raw),v=clean(line);
 // Compare independently of which composer produced the line.
 if(/\b(?:they|them) (?:can come|to leave|need to leave|have to leave)/u.test(s)&&/\b(?:you can come|you to leave|you need to leave|you have to leave)/u.test(v)&&!/\b(?:you can come|you to leave|you need to leave|you have to leave)/u.test(s))return true;
 if(/\b(?:too old|demasiado velha|velha demais|trop vieille|demasiado mayor)\b/u.test(v)&&/(?:worried|sounded|receio|medo|peur|miedo)/u.test(s))return true;
 if(/(?:you (?:didn't mean any harm|meant well)|foi sem querer|tu voulais bien faire|no fue tu intención)/u.test(v)&&!/(?:didn't mean any harm|meant well|foi sem querer|tu voulais bien faire|no fue tu intención)/u.test(s))return true;
 if(/(?:^|[.!?] )(?:i want to make sure (?:she|he|they) knows?|quero mostrar (?:pra|para)|je veux lui expliquer|quiero decirle a )/u.test(v))return true;
 if(/\b(?:i admire (?:her|him) for|i'm grateful (?:he|she)|i feel (?:stupid|silly) asking)\b/u.test(v))return true;
 if(/(?:i (?:still )?want to come|i'd love to come)/u.test(s)&&/\b(?:can't|cannot) host/u.test(s)&&(!/\b(?:come|join|there|attend|make it)\b/u.test(v)||!/\b(?:can't|cannot|unable|won't|not able)\b.{0,25}host/u.test(v)))return true;
 if(/(?:ask me before|pergunta-me antes|me pergunte antes|demande-moi avant|pregúntame antes)/u.test(s)&&!/(?:ask me|check with me|pergunta|pergunte|demande|preg[uú]nt)/u.test(v))return true;
 if(/\b(?:flew|flown|flying) (?:in|out|here|over|to)\b/u.test(s)&&/\b(?:thank|grateful|touched)\b/u.test(s)&&!/\b(?:flew|flown|fly|flying|flight)\b/u.test(v))return true;
 if(/(?:\bby|avant|antes de|até) \d/u.test(s)&&!/\d/u.test(v))return true;
 if(/(?:i laughed|j'ai ri|eu ri|ri-me|me reí)/u.test(s)&&!/(?:you laughed|you were laughing|he laughed|she laughed|they laughed)/u.test(s)&&/(?:stop laughing|you laughed|you were laughing|you laughing)/u.test(v))return true;
 if(/(?:my friend|my flatmate|my sister|my mom|minha mãe|ma mère|mi madre)/u.test(v)&&/(?:can she|could she|want her to|pedir pra ela|pedir para ela|demander à ma mère|pedirle a mi madre)/u.test(s))return true;
 if(/(?:liked best|favou?rite|preferred|gostou mais|préférée?|favorita|le gustó más)/u.test(v)&&!/(?:liked best|favou?rite|preferred|gostou mais|préférée?|favorita|le gustó más)/u.test(s))return true;
 if(/missed my (\p{L}+)/u.test(s)){
   const event=s.match(/missed my (\p{L}+)/u)[1];
   if(v.includes('my '+event+' on ')&&!s.includes('my '+event+' on '))return true;
 }
 if(/(?:don't need|don't want|not asking for) an apology/u.test(s)&&/(?:you should apologize|owe me an apology|i need an apology)/u.test(v))return true;
 return false;
}

export function frame(raw,before=''){
 const intent=meaning(raw,before), prior=clean(before), now=clean(raw);
 const parts=raw.trim().split(/(?<=[.!?])\s+| (?=but I need it )/u).map(text=>({
   text, private:/^(?:i (?:feel (?:silly|stupid|awkward) asking|meant it as a compliment|want to make sure (?:he|she) knows how much it meant|don't want (?:her|him) to think)|i'm (?:worried it sounded|embarrassed my )|fiquei nervosa e acho que|j'ai peur d'avoir|me preocupa que parezca)/u.test(clean(text))&&!/[?0-9]|\b(?:please|need|can|could|tomorrow|today|by|before)\b/iu.test(text)
 }));
 const priorCommitment=/(?:\b(?:yes|yeah|sure|i can|i'll|i will|count me in|of course|oui|d'accord|je peux|je vais|je m'en occupe|bien sûr|pas de souci|compte sur moi|sim|posso|combinado|pode deixar|claro|sí|puedo|cuenta conmigo|vale)\b)/u.test(prior)&&/(?:\b(?:can't|cannot|won't|only|instead|reschedule|change|cancel|ne peux|peux pas|ne pourrai|finalement|changer|annuler|décaler|seulement|não posso|não consigo|só |mudar|cancelar|no puedo|no podré|solo |cambiar|cancelar)\b)/u.test(now);
 const explicitPastPromise=/(?:j'avais (?:dit|promis|accepté|proposé)|je m'étais engagé|i (?:promised|agreed|said i would|said i'd|offered to)|eu tinha (?:dito|prometido|combinado)|tinha dito que|había (?:dicho|prometido|quedado))/u.test(now);
 const shift=/(?:\bkeep (?:it|the|my)|podes ficar|pode ficar|garde |quédate)/u.test(prior)&&/(?: back\b|de volta|rendre|devuelv)/u.test(now)?'return':
 /(?:no rush|take your time|sem pressa|pas pressé|pas urgent|sin prisa)/u.test(prior)&&/(?:\bby\b|tonight|until|até |avant |antes del? |para el )/u.test(now)?'timing':
 priorCommitment||explicitPastPromise?'commitment':
 intent.reopening?'reopen':'';
 const tension=/(?:can't host|cannot host|can't have .+ over|não posso receber|pas recevoir|no puedo recibir|ask me before (?:telling|inviting))/u.test(now)?'permission':
 /(?:sem .*vergonha|sem .*constrang|sans .*embarras|sin .*vergüenza|without .*embarrass)/u.test(now)?'dignity':
 shift==='return'||shift==='timing'?'revision':
 /\b(?:grateful|thankful|touched|admire|agradecer|admiro|remercier|agradecida)\b/u.test(now)?'recognition':'';
 return {...intent,parts,shift,tension};
}
