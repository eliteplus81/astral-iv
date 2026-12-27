// A contract shared by the local editor and the optional Worker. No storage,
// model calls or UI. Detect pairs of intentions that must survive together.
const clean=s=>s.toLowerCase().replace(/’/g,"'").replace(/\s+/g,' ').trim();
const cues={
 connection: /(?:\bi (?:really |still |do |would |absolutely )*(?:want to|wanna|love to|like to|would like to|'d love to)|i'd (?:still )?(?:love|like) to|(?<!não )quero (?:mesmo |muito |sim )?|tenho vontade de |tenho mesmo vontade de |j'ai (?:très |vraiment |toujours )?envie de |je veux (?:vraiment )?|(?<!no )(?:sí )?quiero (?:mucho )?)\s*(?:go|come|get|join|see|spend|hang|meet|have|catch|celebrate|ir|ver|estar|sair|tomar|passar|te ver|te voir|venir|aller|sortir|verre|quedar|verte|salir|pasar)\b/u,
 boundary: /(?:don't (?:want|wanna)|would rather not|i'd rather|do not want|can we (?:keep|leave|avoid|skip)|not talk|no (?:shop|work) talk|work[- ]free|não (?:quero|queria)|sem falar|prefiro|je (?:ne veux pas|préfère)|sans parler|no quiero|prefiero|sin hablar)/u,
 hurt:/(?:\bi (?:was|am|felt|feel|did feel) (?:really |actually |pretty )?(?:hurt|upset|disappointed|sad)|it hurt|fiquei (?:triste|magoada|chateada|muito sem graça)|me senti|senti-me|ça m'a fait (?:de la peine|mal)|j'ai été (?:blessée|déçue)|me dolió|me sentí)/u,
 listening:/(?:just (?:wanted|needed|want|need).*listen|(?:hear|listen to) (?:her|him|me|them|you) (?:out|instead)|(?:listen|listening|heard).{0,65}(?:advice|advising|solution|fix|edit)|(?:fix|advice|solution|edit|conseil|conselho|consejo|arreglar).{0,85}(?:listen|heard|ouvir|escut|écout|escuch)|(?:só|sólo|solo|juste).{0,45}(?:ouvisse|escut|écout|escuch))/u,
 privacy:/(?:before (?:you )?(?:share|tell|post|forward)|without (?:asking|my permission)|sem (?:me perguntar|falar comigo|a minha autorização)|antes de (?:contar|falar|partilhar|compartilhar|publicar|decir)|sans (?:me demander|mon accord)|avant d'en parler|sin (?:preguntarme|mi permiso))/u,
 permission:/(?:meant|could|allowed|agreed|said|permission|autorizei|autorizz?|autorisé|podía|dejé).{0,70}(?:use|send|post|share|forward|publish|usar|utilis|envoy|partag|public|compart)/u,
 request:/[?¿]|(?:\bplease\b|i (?:need|want) (?:him|her|them|you) to|can (?:he|she|you|we|they)|just want to know|queria pedir|podes |você pode|quero que|je voudrais que|je veux qu'elle|tu peux|peux-tu|puedes |quiero que)/u
};
export function meaning(raw,before=''){
 const s=clean(raw),previous=clean(before);
 const flags=Object.fromEntries(Object.entries(cues).map(([k,r])=>[k,r.test(s)]));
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
 for(const [kind,rx] of anchors){
   if((kind==='boundary'&&rx===cues.boundary||kind==='reassure')&&!plan.contrast)continue;
   if(kind==='listen'&&!plan.listening)continue;
   if(kind==='feeling'&&!plan.request)continue;
   if(rx.test(s)&&!rx.test(out))lost.add(kind);
 }
 if(plan.request&&!(/[?¿]|please |peux-tu|podes |por favor|s'il te plaît|i need |they need to |i want |could you|can you|i'd like |me avisa|me pergunta|me fala|me consulte|fala comigo|fale comigo|pergunta-me|perguntes|quiero que|necesito|je voudrais|je te demande|please\b|\b(?:send|tell|give|call|text|share|leave|bring|take|use|let|keep|confirm|remove) (?:me|my|the|this|that|it|us)\b|let me know|check with me|ask me |don't |do not |stop /u.test(out)))lost.add('request');
 return [...lost];
}
// A rewrite must not turn the sender's response into the recipient's
// behaviour, promote a guess to a fact, or attach a past event to a new date.
export function contradicts(raw,line){
 const s=clean(raw),v=clean(line);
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
