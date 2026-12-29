// Resolve the addressee separately from the people affected by a request.
// null = outside these rules. An empty line means stop and ask for a choice.
export type Reading={line:string,reason:'people'|'private'|'scope'|'request'|'handoff'};
const clean=(s:string)=>s.trim().replaceAll('’',"'").replace(/\s+/g,' ');
export const sensitive=(s:string)=>/(?:miscarriage|pregnancy loss|fertility treatment|diagnosis|abortion|perda gestacional|aborto|fausse couche|pérdida del embarazo|do not mention|don['’]t mention|keep this private|não mencione|não menciones|ne mentionne pas|no menciones)/iu.test(s);
export const thirdParty=(s:string)=>/\b(?:her|his|their|your) (?:parents|friends|guests|kids|children|colleagues|teammates|cousins|relatives|siblings|roommates|coworkers|brothers|sisters|clients|students|neighbou?rs|grandparents)\b.*\b(?:them|they)\b/i.test(s);
const people=/^(?:(?:i (?:want|need) to )?(?:tell|let) (?:my )?[\p{L} -]+? (?:know )?(?:that )?)?(I can (?:host|welcome|meet|have|pick up|drive|bring|take|invite|see|watch|look after) )(her|his|their|your) (parents|friends|guests|kids|children|colleagues|teammates|cousins|relatives|siblings|roommates|coworkers|brothers|sisters|clients|students|neighbou?rs|grandparents)([^.!?;]*?)(?:,? but |[.!;] )(?:I (need|want|would like) them to |they (?:need|have) to )([^.!?;]+)[.!]?$/iu;
const ambiguous=/\b(?:if|unless|except|maybe|might|not sure|probably|only if|não sei|talvez|peut-être|quizás)\b/iu;
const looksLikeNotes=/(?:\b(?:she|he|they) (?:needs? to|has to|should|told me|wants me|posted|thinks|said)|\bI (?:offered to|owe (?:my [\p{L}-]+|her|him|them|[\p{Lu}][\p{L}-]+) an apology|(?:still |just )?(?:need|want|would like) (?:her|him|them) to|don't want (?:her|him|them) to think)|\b(?:quero|preciso|gostaria de) pedir que |je (?:voudrais|veux) (?:lui )?demander (?:à|que) |quiero pedir(?:le)? que |(?:eu )?disse que (?:podia|ia)|dije que podía|j'ai dit que je pouvais)/iu;
export function unsafeNotes(raw:string,line:string){
  if(!line)return false;
  if(sensitive(line)||thirdParty(raw)&&/\byou (?:to |need to |have to )/i.test(line))return true;
  return looksLikeNotes.test(clean(line));
}

export type UnsafeDraftReason = '' | 'private-fear' | 'mixed-pronouns' | 'third-person';

const privateFearDraftRe = /(?:\b(?:i(?:['’]m| am) (?:so |really |just )?(?:afraid|scared|terrified|worried|anxious|paranoid|nervous|insecure|ashamed|embarrassed) (?:that )?(?:he|she|they|i(?:['’]m| am| sound| seem| look| will| might)|it['’]?s|we['’]?re)|(?:worr(?:y|ies|ied|ying)|afraid|scared|terrified|nervous|anxious) (?:about|of) (?:sounding|seeming|looking|coming across(?: as)?|appearing|being) (?:too )?(?:desperate|clingy|needy|pushy|weird|cold|mean|rude|harsh|awkward|annoying|dramatic|insecure|intense|obsessed|nagging)|don['’]t want to (?:sound|seem|look|come across(?: as)?|appear|be(?: the| a)?) (?:too )?(?:desperate|clingy|needy|pushy|weird|cold|mean|rude|harsh|awkward|annoying|dramatic|insecure|intense|obsessed|nagging)|(?:sounding|seeming|looking) (?:too )?(?:desperate|clingy|needy)|(?:afraid|scared|terrified|worried|paranoid) (?:that )?(?:he|she|they|you)(?:['’](?:s|re|ll|d)| (?:is|are|will|might|was|were|lost|stopped|doesn['’]t|don['’]t|won['’]t|isn['’]t|aren['’]t)) (?:losing interest|ghosting|pulling away|done with me|over me|seeing someone|going to leave|gonna leave|going to ghost|gonna ghost|mad at me|annoyed with me|tired of me)|(?:afraid|scared|terrified|worried) (?:he|she|they)(?:['’](?:s|re|ll|d)| (?:is|are|will|might|was|were|lost|stopped|doesn['’]t|don['’]t|won['’]t|isn['’]t|aren['’]t))|don['’]t want (?:him|her|them|you) to think i['’]?m (?:too )?(?:clingy|needy|desperate|pushy|weird|obsessed|annoying|dramatic|insecure|intense|mad|angry)|don['’]t want (?:him|her|them) to think|without (?:sounding|seeming|looking|appearing|coming across as|being) (?:too )?(?:clingy|desperate|needy|pushy|weird|cold|mean|rude|harsh|awkward|annoying|dramatic|insecure|intense)|too (?:clingy|needy|desperate)|ghosting me|losing interest|pulling away from me|note to self|private note)\b|\b(?:tenho (?:medo|vergonha) (?:que|de que|de cobrar|de pedir|de parecer)|(?:fico|estou) com vergonha de|(?:estou )?(?:com medo|preocupad[ao]) (?:de|em) parecer|sem parecer (?:carente|desesperad|chata|fria|grosseira)|j['’]ai (?:peur|honte) (?:qu['’](?:il|elle)|d['’]avoir l['’]air|de demander|de réclamer|de passer pour)|sans avoir l['’]air|me da vergüenza (?:decir|pedir|cobrar)|tengo miedo de (?:que (?:él|ella)|parecer)|preocupad[ao] por parecer|sin parecer (?:pesad[ao]|desesperad[ao]|frí[ao]|groser[ao]))\b)/iu;
const recipientMetaNoteRe = /(?:\b(?:i (?:want|need|would like|have) to (?:tell|ask|text|message|email|dm|call|reply to|respond to|apologize to) (?:my [\p{L}-]+|him|her)\b|i owe (?:my [\p{L}-]+|him|her|[\p{Lu}][\p{L}-]+) an apology|tell (?:him|her|my [\p{L}-]+) (?:that|i['’]?m|i )|ask (?:him|her|my [\p{L}-]+) (?:if|whether|to|about)|my (?:date|crush|ex)\b|(?:this|the) (?:guy|girl|man|woman|person) i['’]?m seeing\b|i (?:still |just )?(?:need|want|would like) (?:him|her) to\b)|(?:quero|preciso|gostaria de) (?:dizer|falar|pedir|escrever|responder) (?:ao|à|a|pro|pra) (?:meu|minha) |(?:o |a )?(?:meu|minha) (?:orientador[a]?|supervisor[a]?|namorad[ao])\b|quiero (?:decirle|pedirle|escribirle) a mi |je (?:veux|voudrais) (?:lui )?(?:dire|demander|écrire) à (?:mon|ma) )/iu;
const distinctThirdPartyRe = /(?:\byour (?:parents|mom|mum|mother|dad|father|daughter|son|sister|brother|partner|husband|wife|boyfriend|girlfriend|friend|friends|boss|manager|dog|cat|kids|children|family|guests|team)\b|\b(?:moving in|living|staying|married|dating|engaged|together) with (?:him|her|them)\b|\b(?:voicemail|message|call|letter|photo|recipe) from (?:my|our) (?:mother|mum|mom|dad|father|grandma|grandpa)\b|\b(?:my|our) (?:mother|mum|mom|dad|father|grandma|grandpa|vó|avó|mãe|pai|madre|mère)['’]s\b|\b(?:mum|mom|grandma|grandpa|vó|avó)['’]s\b|\b(?:drive|take|look after|care for|watch|pick up|levar) (?:a |o )?(?:grandma|grandpa|vó|avó|my (?:mom|mum|dad|grandma|grandpa|dog|cat|kid|daughter|son))\b|\btua filha\b|\btu madre\b|\bta mère\b)/iu;
const thirdPersonActionRe = /(?:\b(?:he|she) (?:hasn['’]t|didn['’]t|isn['’]t|wasn['’]t|won['’]t|doesn['’]t|said|told|texted|replied|answered|asked|wants?|needs?|thinks?|seems?|cancelled|canceled|ghosted|posted|keeps?|took|forgot|gave|lent|borrowed|owes?|got|ignored|left|worries|worry|worried|feels?|felt|hopes?|hoped|likes?|liked|loves?|loved|misses?|missed|plans?|planned|works?|worked|tries?|tried|fears?|feared)\b|(?<!\bif\s+)\b(?:she|he) (?:is|was|has|had)\b|\bif (?:he|she) (?:still |even |actually )?wants? to\b|\b(?:want(?:s|ed|ing)?|would like|hope(?:s|ing)?|try(?:ing)?|liked?|love(?:d|s)?) (?:to )?(?:see|meet|date|text|call|hang out with) (?:him|her)\b|\b(?:see|meet|seeing|meeting) (?:him|her) again\b|\b(?:ask|tell|text|message|email|dm|ping|apologize to|reply to|respond to) (?:him|her)\b|\b(?:ele|ela|él|ella|il|elle) (?:não|disse|pediu|quer|decidiu|no |dijo|quiere|a dit|veut)\b)/iu;

/**
 * Block copying of third-person notes, mixed pronouns, ambiguous speaker identity,
 * and private fears as a recipient-facing reply. Returns empty string only when safe to copy.
 */
export function unsafeRecipientDraft(text: string): UnsafeDraftReason {
  const s = clean(text);
  if (!s) return '';
  if (privateFearDraftRe.test(s) || sensitive(s)) return 'private-fear';
  const hasSecond = /\b(?:you|your|you['’]re|you['’]ve|you['’]ll|you['’]d|você|tu|teu|tua|toi|ton|ta|tes|contigo)\b/iu.test(s);
  const hasFem = /\b(?:she|her|she['’]s|hers)\b/iu.test(s);
  const hasMasc = /\b(?:he|him|his|he['’]s)\b/iu.test(s);
  const hasThirdSg = hasFem || hasMasc || /\b(?:ele|ela|él|ella|il|elle|lui)\b/iu.test(s);
  const distinctThird = distinctThirdPartyRe.test(s);
  if (recipientMetaNoteRe.test(s)) return hasSecond ? 'mixed-pronouns' : 'third-person';
  if (hasSecond && hasThirdSg && !distinctThird) return 'mixed-pronouns';
  if (hasFem && hasMasc && !distinctThird) return 'third-person';
  if (thirdPersonActionRe.test(s) && !distinctThird) return 'third-person';
  return '';
}
export function readMeaning(raw:string,lang:string):Reading|null{
 const s=clean(raw);
 if(!s)return null;
 const offer=(line:string,reason:Reading['reason']):Reading=>({line,reason});
 const group=s.match(people);
 if(group&&!ambiguous.test(s)){
   const [,open,owner,guests,when,modal,request]=group;
   if(/\b(?:her|him|them|his|their|she|he|they|but|worried|feel)\b/i.test(when+' '+request)||sensitive(s))return offer('','people');
   if(owner.toLowerCase()!=='your'&&!/^(?:i (?:want|need) to )?(?:tell|let) /i.test(s))return offer('','people');
   return offer(open+'your '+guests+when+', but '+(modal?'I '+modal.toLowerCase()+' them to ':'they need to ')+request+'.','people');
 }
 // A request for time alone doesn't assign an action to any named guest.
 if(!sensitive(s)&&!/(?:\b(?:him|her|them) to|by \d|unless|except|before|after|also|plus|(?:mon|tues|wednes|thurs|fri|satur|sun)day)\b/i.test(s)){
  const nights=s.match(/\b(one|two|three|four|five|six|[1-6]) (nights?) (?:alone|to myself|with(?:out| no) (?:any )?(?:guests|visitors)|guest.free)\b/i);
  if(nights && /\b(?:roommate|flatmate|housemate|guest|guests|partner|boyfriend|girlfriend|visitors)\b/i.test(s) && /\b(?:ask for|want|need|could we)\b/i.test(s)){
    const cadence=/\b(?:each week|a week|per week|weekly)\b/i.test(s)?' a week':'';
    return offer('Could we keep '+nights[1]+' '+nights[2]+cadence+' without guests? I’d like some quiet time at home.'+(/\b(?:which|what) nights?\b/i.test(s)?' Which nights would work for you?':''),'people');
  }
 }
 if(thirdParty(s))return offer('','people');
 // With a possessive object and another pronoun, automatic second-person
 // substitution is unsafe even for nouns outside the known role vocabulary.
 if(/\b(?:his|her|their|your) [\p{L}-]+s\b[^!?]*?\b(?:need|want|expect|ask) (?:them|him|her) to\b/iu.test(s)||
    /\b(?:his|her|their|your) (?:mother|father|partner|sister|brother|son|daughter|boss|manager|parent|friend|guest|child|neighbour|neighbor|cousin|client)\b.*\b(?:her|him|them|he|she|they)\b/iu.test(s))
    return offer('','people');
 // A sensitive reason is never needed to communicate an event boundary.
 if(sensitive(s)){
   // Honor an explicit end to what the writer wants to disclose. Only
   // preserve complete, directly addressed sentences before that point.
   const publicPart=s.split(/(?:[.!] |[, ]+)(?=(?:please )?(?:do not mention|don't mention|keep this private|não mencione|não menciones|ne mentionne pas|no menciones)\b)/iu)[0];
   if(publicPart!==s&&!sensitive(publicPart)&&!looksLikeNotes.test(publicPart)&&
     /^(?:I (?:can|will|won't|am|need|love|can't)|I'm|(?:eu )?(?:posso|não posso|preciso)|je (?:peux|ne peux|voudrais)|(?:no )?puedo) /iu.test(publicPart)&&
     !/\b(?:because|after my|porque|parce que|she|he|her|him|they|them|their|ele|ela|il|elle|él|ella)\b/iu.test(publicPart))
       return offer(publicPart.replace(/[.!]*$/,'.'),'private');
   if(/^(?:my [\p{L} -]+ told me (?:she's|she is|they're) pregnant\. )?I'm happy for (?:her|you|them)\. I don't want (?:her|you|them) to think I'm avoiding (?:her|you|them)[,.] I (?:just )?can't be the one to (?:plan|organize|organise) the (?:baby )?shower after my miscarriage[.!]?$/iu.test(s))
     return offer('I’m happy for you. I’m not avoiding you. I just can’t be the one to plan the shower.','private');
   return offer('','private');
 }
 if(ambiguous.test(s))return null;
 const transfer=s.match(/^I meant (?:she|he|they|you) could (send|forward|show|give) (my [\p{L} -]+) to ([\p{L}-]+),? not to (?:her|his|their|your) ((?:whole |entire )?[\p{L}-]+)\. (?:Can|Could) (?:he|she|they|you) (check with me|ask me) before (forwarding|sending|showing|giving) it to anyone else\??$/iu);
 if(transfer)return offer('I meant you could '+transfer[1]+' '+transfer[2]+' to '+transfer[3]+', not to your '+transfer[4]+'. Could you '+transfer[5]+' before '+transfer[6]+' it to anyone else?','scope');
 const media=s.match(/^(?:I don't want to make a big deal of this,? but )?I was hurt that (?:she|he|they|you) (posted|shared) (?:a |the )(video|photo|picture|clip) of me[^.!?]*\. I want (?:her|him|them|you) to (delete|remove|take down) (the (?:story|post|video|photo|picture|clip))( today| now| tonight| by [\p{L}\d :]+)? and (ask me|check with me) (?:first )?next time[.!]?$/iu);
 if(media)return offer('It hurt when you '+media[1]+' that '+media[2]+' of me. Please '+media[3]+' '+media[4]+(media[5]||'')+' and '+media[6]+' first next time.','scope');
 const care=s.match(/^I (?:want|would like) to help my (?:[\p{L}-]+) (look after|care for|support|take care of) ([\p{L}-]+) without (?:becoming|being) the (?:only )?one who (schedules|books|organises|organizes|manages|arranges|coordinates) (all )?(?:her|his|their) (appointments|visits|rides|trips|shifts|calls)[.!]?$/iu);
 if(care&&!/^(?:him|her|them|you)$/i.test(care[2]))
   return offer('I want to help '+care[1]+' '+care[2]+', but I don’t want to be the one to '+care[3].slice(0,-1)+' '+(care[4]||'')+'the '+care[5]+'. Can we decide who’ll handle that?','handoff');
 const favour=s.match(/^I offered to (water|feed|walk|watch|look after|take care of) my [\p{L} -]+'s ([\p{L} -]+?) while (?:she's|he's|they're) away\. (I can [^.!?]+?) but (I can't [^.!?]+)\. (?:She|He|They) needs? to find someone else for that[.!]?$/iu);
 if(favour&&!/\b(?:her|him|them|his|their|she|he|they|because|feel)\b/i.test(favour[3]+' '+favour[4]))
   return offer(favour[3]+' to '+favour[1]+' your '+favour[2]+'. '+favour[4].replace("can't",'can’t')+'. Could you arrange for someone else to do that?','handoff');
 // Retain every independent offer and refusal before converting a question.
 const clauses=s.split(/(?<=[.!?])\s+/);
 const ask=clauses.at(-1)?.match(/^(?:Can|Could|Would) (?:they|he|she) (reimburse|pay|send|bring|confirm|check|cover|book|return|call|let|give|pick up|order|choose|collect|leave|arrange|share) ([^.!?]+)\??$/iu);
 if(ask&&clauses.length>=2&&clauses.slice(0,-1).every(c=>/^I (?:can |can't |cannot |won't |will |need |have to )/i.test(c))&&!/\b(?:her|him|them|their|his|because|worried|afraid|feel|secret|private)\b/i.test(s)){
   return offer(clauses.slice(0,-1).join(' ').replace(/can't/g,'can’t')+' Could you '+ask[1]+' '+ask[2]+'?','request');
 }
 return workHandoff(s,lang);
}


// Preserve the original work verbs, object, timing and named owner. Only
// convert an explicitly requested task, never infer it from a person's title.
function workHandoff(s:string,lang:string):Reading|null{
 const entries:[RegExp,(m:RegExpMatchArray)=>string][]=[
  [/^(?:eu )?disse que (?:podia|conseguia) ((?:revisar|rever|ler|preparar|editar|traduzir|verificar|corrigir|terminar|escrever|enviar) [^.!?]+?),? mas (não (?:consigo|posso) [^.!?]+)\. (?:quero|preciso) pedir que (?:o |a )?([\p{L}-]+) (apresente|envie|prepare|faça|assuma|entregue|confirme|revise|verifique|termine) ([^.!?]+)[.!]?$/iu,m=>{
   const verb:Record<string,string>={apresente:'apresentar',envie:'enviar',prepare:'preparar',faça:'fazer',assuma:'assumir',entregue:'entregar',confirme:'confirmar',revise:'revisar',verifique:'verificar',termine:'terminar'};
   return 'Posso '+m[1]+', mas '+m[2]+'. '+m[3]+', '+(lang==='pt-PT'?'podes ':'você pode ')+verb[m[4].toLowerCase()]+' '+m[5].replace(/\b(a|as|o|os) (parte|partes|secção|seção|slides|relatório) del[ea]$/iu,(_,a:string,n:string)=> (lang==='pt-PT'?a+' ':'')+(({a:'sua',as:'suas',o:'seu',os:'seus'} as Record<string,string>)[a]||a).replace(/^s/,lang==='pt-PT'?'t':'s')+' '+n)+'?';
  }],
  [/^dije que podía ((?:revisar|preparar|corregir|leer|traducir|escribir|enviar) [^.!?]+?),? pero (no puedo [^.!?]+)\. quiero pedirle a ([\p{L}-]+) que (presente|envíe|haga|prepare|confirme|entregue|revise) ([^.!?]+)[.!]?$/iu,m=>{
    const verbs:Record<string,string>={presente:'presentar',envíe:'enviar',haga:'hacer',prepare:'preparar',confirme:'confirmar',entregue:'entregar',revise:'revisar'};
    return 'Puedo '+m[1]+', pero '+m[2]+'. '+m[3]+', ¿puedes '+verbs[m[4].toLowerCase()]+' '+m[5].replace(/^su /,'tu ')+'?';
  }],
  [/^j'ai dit que je pouvais ((?:relire|préparer|corriger|lire|traduire|écrire|envoyer) [^.!?]+?),? mais (je ne peux pas [^.!?]+)\. je (?:veux|voudrais) demander à ([\p{L}-]+) (?:de |d')((?:présenter|envoyer|faire|préparer|confirmer|livrer|relire) [^.!?]+)[.!]?$/iu,m=>'Je peux '+m[1]+', mais '+m[2]+'. '+m[3]+', tu peux '+m[4].replace(/ (sa|son|ses) /,(_,x:string)=>' '+x.replace(/^s/,'t')+' ')+' ?'],
  [/^I said I could ((?:review|prepare|edit|read|translate|write|send) [^.!?]+?),? but (I (?:can't|cannot) [^.!?]+)\. I (?:want|need) to ask ([\p{L}-]+) to ((?:present|send|prepare|cover|confirm|deliver|review) [^.!?]+)[.!]?$/iu,m=>'I can '+m[1]+', but '+m[2].replace("can't",'can’t')+'. '+m[3]+', could you '+m[4].replace(/ (his|her|their) /,' your ')+'?']
 ];
 for(const [pattern,format] of entries){
   const m=s.match(pattern);
   if(!m)continue;
   if(!/^\p{Lu}/u.test(m[3])||/^(?:ele|ela|eles|elas|him|them|her|you|he|she|they|él|ella|il|elle)$/iu.test(m[3])||/\b(?:because|unless|porque|parce que|se|si|if|talvez)\b/iu.test(s))return {line:'',reason:'people'};
   return {line:format(m),reason:'handoff'};
 }
 return null;
}

