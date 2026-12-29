// Shared by the browser and the Worker. These are conversation cues, not
// diagnoses. Use only the two texts explicitly provided to this function.
const normalized=s=>s.normalize('NFC').toLowerCase().replace(/’/g,"'").replace(/\s+/g,' ').trim();
const roles=/(?:\bmy (?:best |close |older |younger )?(?:friend|sister|brother|cousin|aunt|uncle|wife|husband|girlfriend|boyfriend|mum|mom|mother|father|dad|partner|coworker|manager|boss|colleague|flatmate|roommate)|\b(?:ma|mon) (?:meilleure? )?(?:ami[e]?|cousine?|tante|oncle|voisine?|frère|sœur|soeur|collègue|mère|père|copine|copain|partenaire|coloc(?:ataire)?|cheffe?|patron(?:ne)?)|\b(?:minha|meu|mi) (?:melhor |mejor )?(?:irmã[o]?|herman[ao]|mãe|pai|madre|padre|amig[ao]|prim[ao]|ti[ao]|tí[ao]|colega|compañer[ao]|novi[ao]|namorad[ao]|pareja|chefe|jef[ae]))(?!\p{L})/giu;
const groupRoles=/(?:\b(?:my|our) (?:friends|roommates|flatmates|coworkers|colleagues|family|siblings|teammates)|\b(?:mis|nuestr[oa]s) (?:amig[oa]s|compañer[oa]s|herman[oa]s|familia)|\b(?:meus|minhas|noss[oa]s) (?:amig[oa]s|colegas|irmã[os]s?|família)|\b(?:mes|nos) (?:ami[e]?s|copines|copains|collègues|colocs|famille))(?!\p{L})/giu;
const privateFear=/(?:i (?:worry|am worried|'m afraid|'m embarrassed|feel (?:stupid|silly|awkward|embarrassed)|don't want (?:her|him|them|you|to make|to (?:look|seem|sound|be|come across)))[^.!?]{0,80}(?:think|sound|come across|about me|feel like|look|seem|needy|clingy|dramatic|nagging|difficult|annoying|awkward|admit|asking|saying)|without (?:sounding|looking|seeming|being (?:the |a )?(?:nagging|needy|clingy|rude))|(?:ne pas|pas) (?:avoir l'air|paraître|passer pour)|(?:j'ai |avoir )?(?:peur|honte) (?:de paraître|d'avoir l'air|de passer pour|de demander|de réclamer|de dire)|(?:tenho|fico com|estou com|sinto) (?:vergonha|medo|receio) de (?:cobrar|pedir|dizer|falar|parecer|soar|incomodar)|(?:não|no) quero (?:parecer|soar|ser |passar por)|me da (?:vergüenza|apuro) (?:decir|pedir|cobrar|parecer|molestar)|(?:medo|receio|miedo) de (?:parecer|soar|sonar)|(?:sem|sin) (?:parecer|soar|sonar)|(?:para|pra|pour) (?:não|no|ne pas) (?:parecer|soar|sonar|avoir l'air))/iu;
const directAddress=/(?:\b(?:you|your|vosotros|ustedes|tu|toi|te|você|contigo|tua|teu|podes|puedes|consegues)\b)/iu;
const pride=/(?:\bproud\b|fi[èe]re? de|orgulh|orgull)/iu;
const thirdParty=/(?:\b(?:tell|ask|about|with|because|from) (?:my|our) (?:sister|brother|friend|mother|mom|mum|father|dad|roommate|flatmate|housemate|partner|grandma|grandpa|boss|manager|colleague)|à propos de|au sujet de|sobre (?:a |o )?(?:minha|meu|mi) |a (?:tu |su )?(?:madre|hermana) de)/iu;
export function exchange(raw,before='',address=''){
 const n=normalized(raw),p=normalized(before);
 const people=[...new Set(n.match(roles)||[])];
 const groupMention=(n.match(groupRoles)||[])[0]||'';
 const group=/\b(?:ustedes|vosotros|vosotras|convosco|vocês|you all|you guys|vous tous|vous toutes|both of you|everyone in the chat)\b/iu.test(n)||(!!groupMention&&!directAddress.test(n)&&!thirdParty.test(n));
 const wish=/(?:i (?:really |still |do )?(?:want to|wanted to|wish|was hoping|would love to)|i'd (?:love|like)|j'espérais|j'aurais aimé|je voulais|je souhaite|j'ai envie|quiero |quería |me gustaría|gostava |gostaria |queria |quero |tenho vontade)/iu.test(n);
 const yieldTurn=/(?:without me|you (?:can |should )?(?:take|have|go|do|present)|go ahead|you do it|garde |vas-y|allez-y|fais (?:comme|tout)|prends |fica (?:tu|com)|podes ir|vai tu|apresentas tu|apresenta tu|vão sem mim|podem ir|vayan|vengan|sin mí|sin mi\b|quédate|hazlo tú)/iu.test(p);
 const givingWay=wish&&yieldTurn;
 const privacy=/(?:forward(?:ed|ing)?|shared? |post(?:ed|ing)? |told |encaminh|contou |contaste|publicou|partilh|compartilh|compart[ií]|reenvi|transmis|transfér|partag|publi|envoyé)/iu.test(n)
   &&/(?:privacy|private|personal|ask|permission|without|confiden|privad|privé|autoris|autoriz|demander|pergunt|pregunt|sem |sans |sin |todo mundo)/iu.test(n);
 const treatOffer=/(?:pagar(?:-lhe)? (?:um |uma |o )?(?:almoço|jantar|café)|buy (?:you|her|him) (?:a )?(?:lunch|dinner|coffee)|treat (?:you|her|him)|t'offrir (?:un |le )?(?:déjeuner|dîner|café)|invitar(?:te|la|lo) a )/iu.test(n);
 const money=(/(?:[$£€]\s*\d|\d\s*€|r\$\s*\d|lent |borrow|loan|owe |pay (?:me|you)|prêt|rembours|devolver|emprest|prestado|reembols|deve |debe |dividir a conta|presupuesto|budget|orçamento|cobrar|me lo puedo permitir|afford)/iu.test(n)||(/(?:\bpagar\b|\bpayer\b)/iu.test(n)&&!treatOffer));
 const affection=pride.test(n);
 const humour=/(?:\b(?:lol|lmao|mdr|ptdr|(?:ha){2,}|(?:ja){2,}|kkk+|rsrs+)\b|[🙃😂🤣😅])/iu.test(p);
 const professional=/(?:presentation|present |présenter|présentation|apresentar|apresentação|presentar|presentación|propos(?:al|ta)|slides?|projet|project|proyecto|report|relatório|rapport|informe|workload|shift|turno|deadline)/iu.test(n+' '+p);
 const handBack=professional&&givingWay;
 const changedWork=professional&&/(?:i(?:'ll| will| can)|je vais|je m'en occupe|eu (?:vou|faço)|yo (?:lo hago|voy))/iu.test(p)&&/(?:you (?:take|do|handle|finish)|tu (?:prennes|fasses|finisses)|te encargues|você (?:faça|assuma)|assumas|encargarte)/iu.test(n);
 const missed=/(?:miss (?:her|him|you|them)|left out|excluded|invited|sans moi|sans me|nos (?:\d+|\p{L}+) ans|amitié|saudades|convidad|invita(?:do|da)|sin mí|me exclu|me dejaron)/iu.test(n);
 const visit=/(?:chez moi|a casa|a minha casa|na minha casa|em casa|come over|drop by|show up|visit)/iu.test(n)&&/(?:avis|préven|notice|confirm|antes|first|ahead)/iu.test(n);
 const company=/(?:consulta|rendez-vous|appointment|cita|hospital|interview|entrevista)/iu.test(n)&&/(?:avec moi|comigo|with me|conmigo|accompag|acompanh|acompañ)/iu.test(n);
 const workSplit=/(?:responsible|ownership|proofread|who will|shift|\bcover\b|cobrir|recepção|qui va|à qui|a cargo|turno|quem fica|quem vai|revisar os gráficos|refazer o relatório|reescrever o texto)/iu.test(n);
 const bodyOrHabitBoundary=/(?:comentar o meu (?:peso|corpo)|falar do meu (?:corpo|peso)|comment(?:ing|s)? on my (?:weight|body|appearance)|(?:se llevó|coja|pega|pegou) (?:mi|minha) (?:ropa|roupa|chaqueta)|(?:pans|dishes|platos|louça).{0,35}(?:sink|pia|fregadero)|(?:cancelled|canceled|desmarca) .{0,35}(?:second|third|segunda|terceira|last-minute|em cima da hora))/iu.test(n);
 const waitingDecision=/(?:hasn't replied|haven't heard back|n'a pas répondu|não respondeu|no ha respondido|no contesta)/iu.test(n)&&/(?:decide|décide|decidir|tickets|billets|bilhetes|entradas|train|flight|plan|organis|combinar)/iu.test(n);
 const topic=visit?'visit':company?'company':privacy?'privacy':bodyOrHabitBoundary?'boundary':waitingDecision?'timing':money?'money':handBack||changedWork?'ownership':workSplit?'handoff':givingWay||missed?'belonging':humour?'deflect':'';
 // Require corroborating context. 'My sister' in 'can you drive my sister'
 // is an object, not an instruction to text her.
 const person=people.length===1?people[0]:'';
 const possessiveOnly=person&&new RegExp(person.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+"['’]s\\b",'iu').test(n);
 const directed=/(?:i (?:lent|miss|owe) (?:him|her|them)|proud of (?:my|her|him)|speak to|writing to|tell (?:her|him|them)|(?:avec |à )(?:ma|mon) |je veux lui dire|(?:gostava|queria) que (?:a |o )?(?:minha|meu)|quiero (?:pedirle|que me)|quero (?:pedir|dizer)|i want (?:her|him) to|pedir-lhe)/iu.test(n);
 const indirect=/(?:\b(?:he|she|they|him|her|them|él|ella|elle|il|lui|ele|ela|ses|son|sa)\b|\b(?:pediu-me|pediu pra|me pediu|me pidió|m'a demandé|asked me|le dije|eu disse|i told|quero lhe|j'aimerais lui)\b)/iu.test(n);
 const inferred=person&&!group&&!possessiveOnly&&!thirdParty.test(n)&&(!directAddress.test(n)||directed||/^(?:gostava|queria) que /iu.test(n));
 const recipient=address==='other'||address==='group'?'':address==='person'||inferred?person:'';
 const pronounOnlyAddressee=!person&&!group&&!directAddress.test(n)&&!thirdParty.test(n)&&/(?:\b(?:dela|dele)\b|(?:-lhe)\b|\b(?:want|need|tell|ask) (?:her|him)\b|\b(?:can|could|would) (?:she|he) \p{L}+|\b(?:living|staying|talking) with (?:her|him)\b|\blui (?:dire|demander|offrir|prêter)\b|\b(?:decirle|pedirle|invitarla|invitarlo)\b)/iu.test(n);
 const audience=address||(group?'group':recipient||pronounOnlyAddressee?'person':'');
 return {topic,person,recipient,audience,group,groupMention,affection,humour,privacy,money,handBack,givingWay,changedWork,missed,privateFear:privateFear.test(n)};
}
export function addressProblem(raw,line,address=''){
 const x=exchange(raw,'',address),out=normalized(line);
 if(privateFear.test(out)&&x.privateFear)return 'private';
 if(x.group&&x.groupMention&&out.includes(x.groupMention))return 'recipient';
 if(x.audience==='person'&&!x.recipient&&(/\b(?:aniversário del[ea]|festa del[ea]|pagar-lhe|dizer-lhe|pedir-lhe|(?:can|could|would) (?:she|he) \p{L}+|living with (?:her|him)|(?:her|his) (?:pans|dishes|stuff|things|clothes)|i (?:still )?like (?:him|her)|want (?:him|her) to)\b/iu.test(out)||(!directAddress.test(out)&&/\b(?:she|her|he|him|his|ela|ele|dela|dele|lui|elle|il|él|ella)\b/iu.test(out))))return 'recipient';
 if(x.recipient&&((out.match(roles)||[]).includes(x.recipient)||/\b(?:i lent (?:him|her)|i miss (?:him|her)|proud of (?:him|her)|fière de (?:lui|elle)|je veux lui dire|puis-je lui|lui prêter|con ella|quiero que (?:él|ella)|falar com ela|chez ses parents|la quiero|que la lleve|que coja mi|me pregunte antes)\b/iu.test(out)))return 'recipient';
 if(x.affection&&!pride.test(line))return 'affection';
 return '';
}

// Isolate an unambiguous private aside. Keep ambiguous sentences intact for
// review rather than discarding a request, exception, date or limit.
export function shareableNotes(text){
 return text.split(/(?<=[.!?])\s+/u).map(part=>{
   const low=normalized(part);
   if(!privateFear.test(low))return part;
   // If a private fear/shame sits before ", but / , mas / , mais / , pero" or ", and I really love", strip ONLY the fear clause and keep the real ask/affection!
   const splitLead=part.match(/^(?:(?:i (?:don['’]t want|worry|am worried|['’]m (?:afraid|embarrassed))|(?:tenho|fico com|estou com) (?:vergonha|medo|receio)|não quero (?:parecer|ser)|me da (?:vergüenza|apuro)|no quiero (?:parecer|ser)|j['’]ai (?:peur|honte)|je ne veux pas (?:avoir l['’]air|passer pour))[^.!?,;]{0,95}),?\s+(?:(?:but|mas|mais|pero)\s+|and\s+(?=i (?:really )?love\b))(.+)$/iu);
   if(splitLead&&splitLead[1].trim().length>8){
     const kept=splitLead[1].trim();
     return kept.charAt(0).toUpperCase()+kept.slice(1);
   }
   if(/[?\d€£$]/u.test(part))return part;
   if(/^(?:i (?:really )?don['’]t want to make .*about me|i (?:worry|am worried) (?:i |that i |about )|je fais .*pour ne pas avoir l['’]air|(?:tenho|tengo) (?:medo|miedo|receio|vergonha) de )/iu.test(part)&&!/\b(?:but|mais|pero|mas|and|et|e|y|because|parce que|porque)\b/iu.test(part))return '';
   return part.replace(/ (?:and |but )?I don['’]t want to make [^.?!]+about me\.?$/iu,'.');
 }).filter(Boolean).join(' ').trim();
}

// Optional wording hints derived only from the approved text. A third party
// mentioned alongside a direct addressee must never become "you" by default.
export function directNotes(text,x){
 const raw=shareableNotes(text);
 if(x.audience==='person'&&!x.recipient){
   const ptEu=/(?:-lhe|\b(?:podes|consegues|gostava|estou a|estás)\b)/iu.test(raw);
   return raw
     .replace(/\b(pagar|dizer|pedir|oferecer|mostrar|dar|enviar|emprestar)-lhe\b/giu,'$1-te')
     .replace(/\b(ao|no|do) (aniversário|jantar|almoço|casamento) del[ea]\b/giu,(_,p,n)=>p+' '+(ptEu?'teu':'seu')+' '+n)
     .replace(/\b(à|na|da) (festa|casa|consulta) del[ea]\b/giu,(_,p,n)=>p+' '+(ptEu?'tua':'sua')+' '+n)
     .replace(/\bNão quero que pense que\b/gu,ptEu?'Não quero que penses que':'Não quero que você pense que')
     .replace(/\b(living|staying|talking) with (?:her|him)\b/giu,'$1 with you')
     .replace(/\b(Can|Could|Would) (?:she|he) (\p{L}+)/gu,'$1 you $2');
 }
 if(!x.recipient||/(?:my [\p{L} ]+['’]s|her (?!back\b|by\b|the \d)\p{L}+ (?:is|was|will|has) )/iu.test(raw))return raw;
 return raw.replace(/\b(proud of|lent|miss|owe|love|happy for|told) (?:my (?:best |close |older |younger )?(?:friend|sister|brother|mom|dad|partner)|him|her|them)\b(?!['’]s)/giu,'$1 you')
  .replace(/(?:avec (?:ma|mon) (?:meilleure? )?(?:amie?|frère|sœur|soeur)|avec (?:elle|lui))\b/giu,'avec toi')
  .replace(/(fière de|fier de|contente? pour) (?:lui|elle|(?:ma|mon) (?:frère|sœur|soeur|amie?))\b/giu,'$1 toi')
  .replace(/je veux lui dire que je suis/giu,'Je suis')
  .replace(/^Gostava que (?:a minha|o meu) (?:irmã|irmão|amiga|amigo) viesse comigo/iu,'Gostava que viesses comigo')
  .replace(/^Mi (?:amiga|amigo|herman[ao]) compartió (.+?) con su (novi[ao]|pareja|familia|grupo) sin preguntarme[.]/iu,'Compartiste $1 con tu $2 sin preguntarme.')
  .replace(/Quiero que me pregunte antes de ([^.!?]+)\./iu,'¿Puedes preguntarme antes de $1?').replace(/\blui prêter/giu,'te prêter');
}
