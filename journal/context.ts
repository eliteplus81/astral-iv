import {exchange} from './exchange.js';
import {frame} from './meaning-check.js';
import { localText as l, respectsSpace } from './intent';
import {track} from './dialogue';
import { sensitive } from './message-roles';

// Local only. "before" is the reader's sent message. It may establish a
// commitment or a tone cue, never new facts to copy out of a private note.
export type Situation='listen'|'connection'|'disclosure'|'revisit'|'repair'|'belonging'|'respect'|'terms'|'permission'|'load'|'disappointment'|'sarcasm'|'declining'|'friction'|'ownership'|'other';
export type Feeling='shame'|'guilt'|'excluded'|'resentment'|'affection'|'fear'|'hurt'|'';
export type Scene={
 topic?:string;
 tension?:string;
 situation:Situation; feeling:Feeling; audience:'work'|'family'|'friends'|'home'|'';
 agreed:boolean; reassured:boolean; authority:boolean; denied:boolean;
};
const normalize=(s:string)=>s.trim().replaceAll('’',"'").replace(/\s+/g,' ');
const money=/(?:[$£€]|\b(?:pay|paid|cost|fee|afford|budget|reimburse|pagar|pago|custo|taxa|frete|entrega|prix|frais|payer|coût|gastos|coste|precio|pagar|cobrar|envío)\b)/iu;
const split=/\b(?:split|halves|go half|share the cost|divide|divid\w*|repart\w*|partag\w*|moitié|meias|mitad|metade|meio|rach\w*)\b/iu;
const refusal=/(?:can['’]t|cannot|won't|don't want to|can't afford|not able|not available|não (?:posso|consigo|quero|dá)|no (?:puedo|quiero)|je ne (?:peux|veux)|je peux pas|pas les moyens)/iu;
const exclusion=/(?:left out|excluded|not invited|without me(?=[.!?,]|$| (?:last|this|on|at|to|yesterday|again|and)\b)|didn.t invite|wasn.t invited|include me|invite me|forgot to invite|de fora|sem mim\b|exclu[ií]|não me convid|à l'écart|sans moi\b|pas invit|mise de côté|sin mí|no me invitar|no me incluy|fuera del grupo)/iu;
const humour=/(?:made fun|mak(?:e|ing) jokes? about|jokes? about|jok(?:ed|ing) about|mocked|laughed at|teas(?:ed|ing)|mimicked|gozou|zombou|tirou sarro|faz(?:em|endo)? piadas?|piada|brincadeira|moqu[ée]|blagues? sur|imité|burl[oó]|hac(?:en|iendo) bromas?|bromas? sobre|imitó)/iu;
const publicSetting=/(?:in public|in front of|everyone|whole team|on the call|group chat|devant|public|équipe|réunion|frente|diante|reunião|equipa|equipe|grupo|delante|reunión|equipo)/iu;
const correction=/(?:correct(?:ed|ion|ing)?|wrong version|old (?:numbers|figures)|updated|corrig|correc|ancienne?|chiffres|mauvaise version|mis à jour|versão|números|dados|versión|cifras|datos)/iu;
const revising=/(?:tone|too harsh|sounded|came across|embarrass|apologi|didn.t mean|unfair|privat|not retract|stand by|privé|impression|retirer|excuse|désol|tom|desculp|parecer|privad|retirar|disculp|sonó|tono)/iu;
const restricted=/(?:didn.t mean|not (?:for|to)|without asking|permission|paid ad|consent|only for|don.t want .{0,35}(?:posted|shared|tagged|up|online|public|website)|untag|pas pour|publicité|sans mon accord|sem pedir|anúncio|não autorizei|não para|sin permiso|no para|anuncio|sin preguntarme)/iu;
const dissemination=/(?:post(?:ed|ing)?|forward|share|publish|use|used|tag(?:ged|ging)?|untag|photos?|pictures?|pics?|video|clip|footage|advert|ad\b|publ|partag|diffus|annonc|vidéo|vídeo|compart|divulg|fotos?|reenvi|usar|utilis|publicar)/iu;
const soften=/(?:no worries|no stress|it.s fine|all good|don.t worry|sem problema|tranquil[oa]|não faz mal|não te preocupes|t'inquiète|pas de souci|c'est rien|no pasa nada|no te preocupes)/iu;
const yes=/^(?:(?:oh|haha|ok|hey|yeah|yes|sim|sí|oui|d'accord|vale|claro|okey)[!,.\s]*)*(?:sure|let.s|i can|i.ll|we can|count me in|i.m in|sounds good|posso|combinado|vamos(?!\s+vendo\b)|bora|pode ser|on peut|on partage|je peux|je vais|ça marche|cuenta conmigo|podemos|dale|vamos a|lo dividimos)/iu;
const sarcasmCue=/(?:\bguess i(?:'ll| will) have to\b|\bmake an appointment\b|\bsqueeze me in\b|\bmust be nice\b|\bsarcas\w*\b|\bironi\w*\b|\bguilt trip\b|\bsympa de prévenir\b|\bfaudra prendre rendez-vous\b|\btendré que pedir cita\b|\bvou ter (?:de|que) marcar\b|(?:\b(?:lol|haha|mdr|jaja|kkk)\b).{0,80}(?:\b(?:afraid|sad|miss|lose|losing|hurt|frustrat|upset|triste|peur|miedo|mago)\b))/iu;
const disappointmentCue=/(?:\b(?:disappoint\w*|let me down|let down|forgot to (?:pick|collect|meet|call|text|tell)|gave away (?:my|the)|stood me up|flaked|cancelled (?:on me|twenty|last-minute|again)|canceled (?:on me|twenty|last-minute|again)|second time this month|terceira vez|desmarca em cima da hora|didn't show|losing our|drifting apart|missed my|decepc\w*|desilus\w*|déçue?|oublié de|esqueceu de|olvidó|canceló)\b)/iu;
const decliningCue=/(?:\b(?:introduc(?:e|tion)|networking|referral|borrow my|lend (?:my|it|the)|only spend|budget (?:is|of)|keep it (?:under|around)|pass on|turn down|declin(?:e|ing)|esgotad[ao]|exhausted|burnt out|burned out|preciso de descansar|need to rest|épuisée?|agotad[ao]|emprunter|prêter|présenter à|prestar|emprestar|orçamento|presupuesto)\b)/iu;
const frictionCue=/(?:\b(?:can't believe|cannot believe|snapp(?:ed|ing)|owe .{0,25}an apology|yelled at|argued|dishes|chores|platos|j'en reviens pas|no me puedo creer|não acredito)\b)/iu;
const ownershipCue=/(?:\b(?:estágio|estagio|internship|my (?:own )?(?:project|presentation)|meu (?:projecto|projeto)|mon projet|mi proyecto)\b.*\b(?:apresent|present|reclaim|conduzir|ser eu a|eu mesm[ao]|présenter|presentar)\b|\b(?:apresent|present|reclaim)\b.*\b(?:estágio|estagio|internship|meu (?:projecto|projeto)|mon projet|mi proyecto)\b)/iu;
const no=/\b(?:not|never|no|can't|cannot|don't|won't|não|nunca|pas|jamais|unless|maybe|might|talvez|quizás|peut-être|if|si|se)\b|[?¿]/iu;
export function observe(intention:string,before=''):Scene{
 const s=normalize(intention), prior=normalize(before), all=s+' '+prior;
 const authority=/(?:my boss|my manager|team lead|supervisor|orientador[a]?|director|professor|chef[e]?|responsable|supérieur|gerente|diretor|jef[ea]|encargad[oa])/iu.test(s);
 const audience=authority||/\b(?:work|colleague|client|team|coworker|co-worker|job|trabalho|cliente|équ[ií]pe|équipe|collègue|boulot|bureau|trabajo|equipo|equipe|equipa|colega)\b/iu.test(s)?'work':
 /\b(?:sister|brother|mum|mom|dad|cousins?|family|grandma|parents|família|irmã|irmão|mãe|pai|famille|sœur|soeur|frère|mère|père|familia|herman[oa]|madre|padre)\b/iu.test(s)?'family':
 /(?:roommate|flatmate|housemate|coloc|colega de casa|colega de quarto|compañer[oa] de piso)/iu.test(s)?'home':
 /\b(?:friend|bestie|amig[oa]|ami[e]?|copine)\b/iu.test(s)?'friends':'';
 const denied=refusal.test(s);
 const reassured=soften.test(prior);
 const agreed=!!prior&&!no.test(prior)&&!/(?:\bonly\b|\bexcept\b|\bbut\b|\bsolo\b|\bsó\b|\bapenas\b|\bseulement\b|\bsauf\b|\bpero\b|\bmais\b|\bmas\b|\d|[$€£])/iu.test(prior)&&(yes.test(prior)||/^(?:ok|yeah|yes|sim|sí|oui|d'accord|vale|claro)[!. ,]*$/iu.test(prior)||split.test(prior)&&split.test(s));
 const feeling:Feeling=exclusion.test(s)?'excluded':
 /(?:embarrassed|ashamed|humiliated|gênée|honte|humiliée|vergonha|constrangid|vergüenza|avergonzada)/iu.test(s)?'shame':
 /(?:guilty|guilt|culpab|culpa|remords)/iu.test(s)?'guilt':
 /(?:resent|fed up|tired of|always me|marre|toujours moi|cansad[ao] de|sempre eu|fart[ao] de|siempre yo|harta de)/iu.test(s)?'resentment':
 /(?:afraid|scared|terrified|worried|peur|medo|miedo|temo|préoccupée)/iu.test(s)?'fear':
 /(?:felt hurt|i was hurt|i.m hurt|disappointed|mago[ou]|decepc|blessée|déçue|dolió|decepcion)/iu.test(s)?'hurt':
 /(?:i love|care about|i miss|j'aime|me manques|adoro|saudade|gosto de|te quiero|echo de menos)/iu.test(s)?'affection':'';
 const treatOffer=/(?:pagar(?:-lhe)? (?:um |uma |o )?(?:almoço|jantar|café)|buy (?:you|her|him) (?:a )?(?:lunch|dinner|coffee)|treat (?:you|her|him)|t'offrir (?:un |le )?(?:déjeuner|dîner|café)|invitar(?:te|la|lo) a )/iu.test(s);
 const situation:Situation=track(s,prior)|| (exclusion.test(s)?'belonging':humour.test(s)?'respect':
 publicSetting.test(all)&&correction.test(all)&&revising.test(s)?'repair':
 restricted.test(s)&&dissemination.test(s)?'permission':
 ownershipCue.test(s)&&!/\b(?:não (?:consigo|posso) apresentar|can['’]?t present|cannot present|ne peux pas présenter|no puedo presentar)\b/iu.test(s)?'ownership':
 disappointmentCue.test(all)||(reassured&&feeling==='hurt')?'disappointment':
 (money.test(s)&&!treatOffer)&&(split.test(all)||denied&&agreed)?'terms':
 (agreed&&denied)||feeling==='resentment'?'load':
 sarcasmCue.test(all)?'sarcasm':
 decliningCue.test(s)?'declining':
 frictionCue.test(all)?'friction':'other');
 const cues=exchange(s,prior);
 const topic=cues.topic==='belonging'&&!cues.givingWay?'':cues.topic;
 return {topic,situation,feeling,tension:frame(s,prior).tension,audience:situation==='connection'&&/friend|amig|copine/i.test(s)?'friends':audience,agreed,reassured,authority,denied};
}

export function feelingPrompt(scene:Scene){
 const {feeling,authority,situation}=scene;
 if(authority&&situation==='respect')return l('If this person has power over your work, you can keep a record or speak privately with someone you trust before choosing whether to reply.','Se esta pessoa tem poder sobre o teu trabalho, podes guardar um registo ou falar em privado com alguém de confiança antes de responder.','Se essa pessoa tem poder sobre seu trabalho, você pode guardar um registro ou falar em particular com alguém de confiança antes de responder.','Si cette personne a du pouvoir sur ton travail, tu peux garder une trace ou en parler en privé à une personne de confiance avant de répondre.','Si esa persona tiene poder sobre tu trabajo, puedes guardar un registro o hablar en privado con alguien de confianza antes de responder.');
 if(feeling==='excluded')return l('A polite answer can hide how much you wanted to be there. What would you like them to know now?','Uma resposta educada pode esconder a vontade de estar presente. O que queres dizer agora?','Uma resposta educada pode esconder a vontade de estar junto. O que quer dizer agora?','Une réponse polie peut cacher ton envie d’être là. Qu’aimerais-tu dire maintenant ?','Una respuesta amable puede ocultar tus ganas de estar allí. ¿Qué te gustaría decir ahora?');
 if(feeling==='shame'||situation==='respect')return l('You can name the impact without deciding what they meant. A laugh in the moment doesn’t cancel a boundary now.','Podes dizer como te afectou sem adivinhar a intenção. Teres rido na altura não te impede de pôr um limite agora.','Você pode dizer como se sentiu sem adivinhar a intenção. Ter rido na hora não impede você de colocar um limite agora.','Tu peux dire ce que tu as ressenti sans deviner ses intentions. Même si tu as ri sur le moment, tu peux poser une limite maintenant.','Puedes decir cómo te afectó sin adivinar sus intenciones. Aunque te rieras en ese momento, puedes poner un límite ahora.');
 if(feeling==='guilt')return l('What did you actually agree to? Feeling guilty can make a request feel like a debt.','O que aceitaste de facto? A culpa pode fazer um pedido parecer uma dívida.','Com o que você realmente concordou? A culpa pode fazer um pedido parecer uma dívida.','À quoi as-tu vraiment dit oui ? La culpabilité peut transformer une demande en dette à tes yeux.','¿A qué dijiste que sí? La culpa puede hacer que una petición parezca una deuda.');
 if(feeling==='resentment')return l('If this keeps falling to you, which part would you like someone else to take next time?','Se isto acaba sempre nas tuas mãos, que parte queres passar a outra pessoa da próxima vez?','Se isso sempre sobra para você, que parte gostaria que outra pessoa assumisse da próxima vez?','Si ça retombe toujours sur toi, quelle part aimerais-tu passer à quelqu’un d’autre la prochaine fois ?','Si siempre te toca a ti, ¿de qué te gustaría que se encargara otra persona la próxima vez?');
 if(feeling==='fear')return l('Which reaction have you actually heard, and which are you preparing for?','Que reacção já ouviste e qual estás a antecipar?','Que reação você viu e qual está antecipando?','Quelle réaction as-tu constatée et laquelle anticipes-tu ?','¿Qué reacción has visto y cuál estás anticipando?');
 if(feeling==='affection')return l('What would you still like to offer if you knew the relationship was secure?','O que ainda gostarias de oferecer se soubesses que a relação estava segura?','O que ainda gostaria de oferecer se soubesse que a relação está segura?','Si tu savais votre lien solide, qu’aurais-tu encore envie de proposer ?','Si supieras que el vínculo es sólido, ¿qué te gustaría ofrecer?');
 if(feeling==='hurt')return l('Which part hurt, and what would you like to happen differently next time?','O que te magoou e o que queres que mude da próxima vez?','O que machucou e o que você quer que mude da próxima vez?','Qu’est-ce qui t’a blessée et que voudrais-tu changer la prochaine fois ?','¿Qué te dolió y qué te gustaría cambiar la próxima vez?');
 return '';
}


type DraftAdjustment={line:string; hint:string};
const tidy=(s:string)=>s.replace(/^hey[,! ]+/i,'').replace(/\bi\b/g,'I')
 .replace(/([.!?]\s+)(\p{Ll})/gu,(_,sep,c)=>sep+c.toUpperCase())
 .replace(/^(\p{Ll})/u,c=>c.toUpperCase()).replace(/(\p{L})'(\p{L})/gu,'$1’$2');
const containsMeta=/\b(?:i (?:want|need) to (?:tell|ask|say|explain|sound)|i want (?:him|her|them) to|she |he |they |i'm worried|i feel cheap|i'm scared|note to self|quero (?:pedir|dizer)|je voudrais lui|j'ai peur|quiero pedir)/iu;
const remedy=()=>l('Acknowledge the words you regret. Keep the point you stand by.','Reconhece as palavras que lamentas e mantém o que defendes.','Reconheça as palavras que gostaria de mudar e mantenha o ponto que defende.','Reviens sur les mots que tu regrettes, tout en gardant le fond de ta remarque.','Revisa las palabras que lamentas sin retirar lo que sigues defendiendo.');
function repairLine(s:string,before:string):DraftAdjustment{
 const hint=remedy();
 // Use only the cue and topic. Never quote the old message or attribute
 // blame to the colleague. Never fabricate a concession about the facts.
 const known=before.match(/\b(?:again|still|obviously|clearly|encore|toujours|évidemment|de novo|outra vez|mais uma vez|outra vez|otra vez|siempre)\b/iu)?.[0];
 const data=/(?:numbers|figures|chiffres|cifras|números|valores)/iu.test(s+' '+before);
 const version=/(?:version|versão|versión)/iu.test(s+' '+before);
 const what=data?l('the figures','os números','os números','les chiffres','las cifras'):version?l('the version','a versão','a versão','la version','la versión'):'';
 if(!what||!before||!correction.test(before)||!/(?:\bi (?:corrected|said|told|pointed|wrote|want|was)|my (?:tone|comment|correction)|ma remarque|j'ai|j’avais|je voulais|je voudrais|corrigi|disse|quis|quero|falei|minha|dije|quiero|corregí|mi comentario)/iu.test(s)||/\d|(?:do not|don't|ne veux pas|não quero|no quiero) (?:apologi|m'excus|pedir|disculp)/iu.test(s))return {line:'',hint};
 const word=known?l('“'+known+'”','«'+known+'»','“'+known+'”','« '+known+' »','«'+known+'»'):'';
 const audience=/(?:everyone|whole team|équipe|grupo|equipo|equipe|equipa|devant|public|in front of)/iu.test(s);
 if(!audience)return {line:'',hint};
 const first=word?l('I wish I’d left out '+word+' in front of everyone.','Devia ter evitado dizer '+word+' à frente de toda a gente.','Eu podia ter evitado dizer '+word+' na frente de todo mundo.','J’aurais dû éviter de dire '+word+' devant tout le monde.','Podría haber evitado decir '+word+' delante de todos.'):
 l('I wish I’d raised that with you privately.','Devia ter falado contigo em privado.','Eu devia ter falado com você em particular.','J’aurais dû t’en parler en privé.','Tendría que habértelo comentado en privado.');
 const point=l('I was questioning '+what+', not your work.','A minha dúvida era sobre '+what+', não sobre o teu trabalho.','Minha dúvida era sobre '+what+', não sobre o seu trabalho.','Ma remarque portait sur '+what+', pas sur ton travail.','Mi comentario era sobre '+what+', no sobre tu trabajo.');
 return {line:first+' '+point,hint};
}
function dignity(s:string):DraftAdjustment{
 const hint=l('Name what happened and what you want to stop. You don’t owe them reassurance about their intentions.','Diz o que aconteceu e o que queres que pare. Não tens de justificar a intenção da outra pessoa.','Diga o que aconteceu e o que quer que pare. Você não precisa justificar a intenção da outra pessoa.','Dis ce qui s’est passé et ce que tu veux voir cesser. Tu n’as pas à justifier ses intentions.','Di qué pasó y qué quieres que deje de pasar. No tienes que justificar sus intenciones.');
 // An actual boundary or stop wish must be present. A description of a joke
 // alone isn't permission to escalate it into a confrontation.
 const stopSignal=/(?:stop\b|no more|don't do|not do |drop (?:it|that|the topic)|lay off|cut (?:it|that) out|knock it off|leave (?:it|that) alone|tired of|getting old|doesn't feel funny|not funny|bothers? me|bothered me|hurts? me|actually hurts?|uncomfortable|arrêt|ne (?:fasse|fait) plus|laisser ce sujet|me pèse|pare[ms]?\b|parar\b|deix(?:e|ar)|ficando chato|já chega|deje[ns]?\b|dejar\b|no vuelva|ya me molesta)/iu;
 if(!stopSignal.test(s))return {line:'',hint};
 if(/(?:unless|only if|maybe|not sure|don't want (?:him|her|them) to stop|do not want (?:him|her|them) to stop|not ready to say|talvez|peut-être|quizás)/iu.test(s))return {line:'',hint};
 const inFront=/(?:in front of (?:the|our) team|devant (?:toute )?l'équipe|frente (?:à|da|de toda a) equi[pa]+|delante del equipo)/iu.test(s);
 const laugh=/(?:I laughed|j'ai ri|(?:eu )?ri(?:-me)?\b|me reí)/iu.test(s);
 const embarrassed=/(?:embarrassed|gênée|vergonha|constrangid|vergüenza)/iu.test(s);
 const hurtFeel=/(?:\bhurt(?:s|ing)?\b|bother(?:s|ed)? me|stings?|stung|getting old|tired of)/iu.test(s);
 const marker=s.match(/\b(?:made fun of|joked about|mocked|teased me about|mimicked) (my (?:accent|voice|name|pronunciation|clothes|hair|appearance|height|weight|lunch|family|work|presentation|stutter|outfit|food|writing|English|Spanish|French))\b/iu);
 const when=s.match(/\b(?:at lunch|during the meeting|in the meeting|yesterday|earlier|this morning|on the call|at dinner|whenever we hang out|at the party)\b/iu)?.[0];
 if(marker&&/\b(?:he|she|they|you|my (?:manager|boss|colleague|friend|friends|supervisor)) (?:made fun of|joked about|mocked|teased me about|mimicked) /iu.test(s)){
    const first=(laugh?'I laughed'+(when?' '+when:'')+', but I felt ':'I felt ')+(embarrassed?'embarrassed':'uncomfortable')+' when you '+marker[0]+(!laugh&&when?' '+when:'')+'. ';
    return {line:(embarrassed||/uncomfortable/i.test(s)?first:'')+(embarrassed||/uncomfortable/i.test(s)?'Please don’t do that':'Please stop '+(/joked/i.test(marker[0])?'joking about ':'making fun of ')+marker[1])+(inFront?' in front of the team':'')+'.',hint};
 }
 if(/(?:mon accent|meu sotaque|mi acento)/iu.test(s)){
    const feeling=embarrassed?(laugh?l('I laughed, but it embarrassed me. ','Ri-me, mas fiquei envergonhada. ','Eu ri, mas fiquei constrangida. ','J’ai ri, mais ça m’a gênée. ','Me reí, pero me dio vergüenza. '):l('I felt embarrassed. ','Fiquei envergonhada. ','Fiquei constrangida. ','Ça m’a gênée. ','Me dio vergüenza. ')):'';
    return {line:feeling+l('Please stop joking about my accent','Peço-te que pares de fazer piadas sobre o meu sotaque','Por favor, pare de fazer piadas sobre meu sotaque','Je te demande d’arrêter les blagues sur mon accent','Por favor, deja de hacer bromas sobre mi acento')+(inFront?l(' in front of the team',' à frente da equipa',' na frente da equipe',' devant l’équipe',' delante del equipo'):'')+'.',hint};
 }
 // General teasing / personal jokes (e.g. friends joking about being single, dating life, relationship status, age, body).
 const topicMatch=s.match(/\b(?:(?:keep(?:s)?\s+)?(?:joking|making jokes?|teasing me|teasing)|joked|made jokes?|made fun of|teased me)\s+(?:about\s+)?((?:me\s+)?(?:still\s+)?being single|my (?:dating life|love life|relationship status|personal life|singleness|age|body|weight|job|salary|career|family|diet|habits?)(?:\s+and\s+(?:me\s+)?(?:still\s+)?being single)?|when i(?:'ll| will) (?:find someone|settle down|get married|date)|not having a (?:partner|boyfriend|girlfriend))/iu);
 if(topicMatch){
    const rawTopic=topicMatch[1].trim().replace(/\s+and\s+$/i,'');
    const topicLabel=/^when i/i.test(rawTopic)?'my dating life':rawTopic;
    const opener=laugh
      ? `I laughed${when?' '+when:''}, but the jokes about ${topicLabel} actually ${hurtFeel&&/hurt/i.test(s)?'hurt':embarrassed?'embarrass me':'bother me'}. `
      : hurtFeel && /hurt/i.test(s)
        ? `The jokes about ${topicLabel} actually hurt. `
        : /getting old|tired of/i.test(s)
          ? `The jokes about ${topicLabel} are getting old for me. `
          : /uncomfortable/i.test(s)
            ? `The jokes about ${topicLabel} make me uncomfortable. `
            : `I’d rather we leave the jokes about ${topicLabel} alone. `;
    const closer=/\b(?:drop|lay off|leave|cut)\b/i.test(s)
      ? 'Could we drop that topic?'
      : /\bstop\b/i.test(s)
        ? 'Please stop joking about it.'
        : 'Could we leave that topic alone?';
    return {line:(opener+closer).replace(/\s+/g,' ').trim(),hint};
 }
 // Multilingual personal-teasing boundaries (e.g. being single / dating life).
 if(/(?:solter[ao]|estar solteir[ao]|célibataire|vie amoureuse|vida amorosa)/iu.test(s)){
    return {
      line: l(
        'The jokes about me being single are getting old for me. Could we drop that topic?',
        'As piadas sobre eu estar solteira já me cansam. Podemos deixar esse assunto de lado?',
        'As piadas sobre eu estar solteira já estão ficando chatas. Podemos deixar esse assunto de lado?',
        'Les blagues sur le fait que je suis célibataire commencent à me peser. On peut laisser ce sujet de côté ?',
        'Las bromas sobre que estoy soltera ya me incomodan. ¿Podemos dejar ese tema?',
      ),
      hint,
    };
 }
 return {line:'',hint};
}
function permission(s:string):DraftAdjustment{
 const hint=l('Keep the original permission separate from the new use. Say what needs to stop while you decide.','Separa a autorização inicial do novo uso. Diz o que deve parar enquanto decides.','Separe a autorização inicial do novo uso. Diga o que precisa parar enquanto decide.','Distingue ton accord initial du nouvel usage. Précise ce que tu veux suspendre en attendant.','Distingue tu permiso inicial del nuevo uso. Di qué quieres pausar mientras decides.');
 const grant=s.match(/^(?:I told [\p{L} -]+? (?:she|he|they|you) could|I said (?:she|he|they|you) could|I agreed (?:she|he|they|you) could) (use|share|post) (the [\p{L} -]+?) (on|in|for) (?:her|his|their|your) ([\p{L} -]+)[.!] /iu);
 const limit=s.match(/I (?:didn't|did not) mean (?:she|he|they|you) could (?:use|share|post) it ((?:in|on|for) [\p{L} -]+)[.!] /iu);
 const action=s.match(/(?:Can|Could) (?:she|he|they|you) ((?:pause|remove|take down|stop|delete) [^.!?]+)\??$/iu);
 if(grant&&limit&&action&&limit.index&&action.index&&limit.index===grant[0].length&&limit.index+limit[0].length===action.index&&!/\b(?:she|he|they|her|him|their|his|because|guilty|afraid|worried)\b/iu.test(action[1])){
   return {line:'I said you could '+grant[1]+' '+grant[2]+' '+grant[3]+' your '+grant[4]+', not '+limit[1]+'. Could you '+action[1].replace(/(\p{L})'(\p{L})/gu,'$1’$2')+'?',hint};
 }
 // General photo / graduation / social-media permission composer (handles 1-4 sentences cleanly without blank drafts).
 if(/\b(?:unless|only if|maybe|not sure|don't want to ask)\b/i.test(s))return {line:'',hint};
 const mediaWord=s.match(/\b(graduation photos?|graduation pictures?|graduation pics?|photos?|pictures?|pics?|videos?|clips?)\b/iu)?.[1]?.toLowerCase()||'photos';
 const platform=s.match(/\b(?:on |to )?(Instagram|Facebook|TikTok|LinkedIn|Twitter|X|social media|(?:the |our |their )?(?:school's |department's |university's )?website|publicly|online)\b/iu)?.[0]?.trim()||'';
 const formatPlatform=(p:string)=>!p?'':/^(?:publicly|online)$/i.test(p)?p.toLowerCase():/^(?:on|to)\s+/i.test(p)?p:'on '+p;
 const okMatch=s.match(/\b(?:i(?:'m| am) (?:okay|ok|fine) with|i meant (?:my [\p{L}-]+|she|he|they|you) could (?:share|use|post|take)|i said (?:my [\p{L}-]+|she|he|they|you) could (?:share|use|post|take)|leave|keep)\s+([^.!?;,]+?)(?:,?\s*(?:but |not |and not )|[.!?;]|$)/iu);
 const notOkMatch=s.match(/\b(?:not\s+(?:the\s+(?:solo|close[- ]?up|individual|unflattering|candid)\s+(?:ones?|photos?|pictures?|shots?)|post(?:ing)? (?:it|them) publicly|post(?:ing)? (?:it|them) (?:on|to) [^.!?]+|tagging me|on [^.!?]+)|(?:don't|do not) want (?:the\s+[^.!?]+|my\s+[^.!?]+|them|it) (?:up|posted|shared|used|online|public|on [^.!?]+))\b/iu);
 const wantsTakeDown=/\b(?:take (?:it |them |the [^.!?]+? )?down|remove|delete)\b/iu.test(s);
 const wantsUntag=/\buntag(?:ging)? me\b/iu.test(s);
 const wantsAskFirst=/\b(?:ask me|check with me|get my permission)\s*(?:first|before\b[^.!?]*)?/iu.test(s);
 const specificRemove=s.match(/\b(?:take down|remove|delete)\s+((?:the|those|these|my)\s+(?:solo|close[- ]?up|individual|unflattering|graduation)?\s*(?:ones?|photos?|pictures?|pics?|shots?))/iu)?.[1];
 if(wantsTakeDown||wantsUntag||wantsAskFirst||notOkMatch){
   const pieces:string[]=[];
   if(okMatch&&!/\b(?:she|he|they|her|him|their|his)\b/i.test(okMatch[1])){
     const allowed=okMatch[1].trim().replace(/\btheir\b/gi,'your').replace(/\b(?:her|his)\b/gi,'your');
     if(/\bi (?:meant|said)\b/i.test(okMatch[0])){
       const notPart=notOkMatch?`, ${notOkMatch[0].replace(/^(?:i )?(?:don['’]t|do not) want /i,'not ')}`:'';
       pieces.push(`I meant you could ${allowed}${notPart}.`);
     }else{
       const cleanedNot=notOkMatch?notOkMatch[0].replace(/^(?:not |(?:i )?(?:don['’]t|do not) want )/i,''):'';
       pieces.push(`I’m fine with ${allowed} staying up${cleanedNot?`, but I’d rather not have ${cleanedNot}${platform&&!cleanedNot.toLowerCase().includes(platform.toLowerCase())?' '+formatPlatform(platform):''}`:''}.`);
     }
   }else if(/\bwithout asking\b/i.test(s)){
     pieces.push(`I wasn’t expecting my ${mediaWord} to be shared ${platform?formatPlatform(platform)+' ':''}without checking with me first.`);
   }else if(notOkMatch){
     pieces.push(`I’m not comfortable having my ${mediaWord} ${platform?formatPlatform(platform):'shared like that'}.`);
   }
   const formatTakeDown=(target:string)=>{
     if(/\bremove\b/i.test(s))return `remove ${target}`;
     return /^(?:it|them)$/i.test(target)?`take ${target} down`:`take down ${target}`;
   };
   const asks:string[]=[];
   if(wantsUntag&&wantsTakeDown){
     asks.push(`untag me and ${formatTakeDown(specificRemove||(mediaWord.endsWith('s')?'them':'it'))}`);
   }else if(wantsTakeDown){
     asks.push(formatTakeDown(specificRemove||(mediaWord.endsWith('s')?'them':'it')));
   }else if(wantsUntag){
     asks.push('untag me');
   }
   if(wantsAskFirst){
     const askClause=s.match(/\b((?:ask|check with) me (?:first|before (?:posting|sharing|tagging)[^.!?]*))\b/iu)?.[1]||'check with me before posting photos of me';
     asks.push(askClause.trim());
   }
   if(asks.length){
     const joined=asks.length===2?`${asks[0]} and ${asks[1]}`:asks[0];
     pieces.push(`Could you ${joined}?`);
   }
   if(pieces.length)return {line:pieces.join(' ').replace(/\s+/g,' ').replace(/(\p{L})'(\p{L})/gu,'$1’$2').trim(),hint};
 }
 return {line:'',hint};
}
// Do not carry an agreement about another item into a new negotiation.
function sharedAgreement(prior:string,now:string){
 if(!split.test(prior))return false;
 const words:string[]=now.toLowerCase().match(/\p{L}+/gu)||[];
 const neutral=/^(?:yeah|yes|yep|ok|okay|let|s|just|i|we|can|could|it|that|everything|costs?|the|a|all|do|go|half|lol|haha|sure|fine|even|equally|is|sounds|good|sim|vamos|bora|a|gente|meio|isso|tudo|os|as|despesas|custos|o|ao|pela|oui|on|peut|les|tout|ça|frais|sí|lo|los|gastos|podemos|todo|la|en|entre|dos|el|por|vale)$/iu;
 return (prior.match(/\p{L}+/gu)||[]).every(w=>neutral.test(w)||split.test(w)||words.includes(w.toLowerCase()));
}
function moneyChange(s:string,scene:Scene):DraftAdjustment|null{
 if(!scene.agreed||!scene.denied||!split.test(s)||containsMeta.test(s)||!money.test(s))return null;
 if(!/^(?:(?:hey|hi)[,! ]+)?(?:i can |i could |posso |eu posso |consigo |je peux |puedo )/iu.test(s))return null;
 if(/(?:\bi (?:think|feel|wonder|guess|hate|wish|know (?:she|he|they))|maybe|if only|perhaps|sem parecer|sans avoir|sin parecer|só entre nós|private|secret|afraid|guilty|cheap|scared|embarrassed)/iu.test(s))return null;
 const clauses=s.split(/(?<=[.!?])\s+/u);
 if(clauses.length>3||clauses.slice(1).some(x=>!/^(?:can |could |would |i (?:can't|cannot)|não |mas |podemos |dá para|est-ce |on peut |je ne |¿|no puedo)/iu.test(x)))return null;
 const back=l('I realise I made it sound like I could split everything.','Quando disse que podíamos dividir, dei a entender que era tudo.','Quando falei em dividir, pareceu que eu estava incluindo tudo.','En disant qu’on pouvait partager, j’ai laissé entendre que je parlais de tout.','Al decir que podíamos repartir los gastos, di a entender que incluía todo.');
 const line=tidy(s).replace(/\s+but I (can’t|cannot)/u,', but I $1');
 return {line:back+' '+line,hint:l('Your earlier yes could cover more than you meant. Clarify the part you can cover before anyone commits.','O teu sim pode ter parecido mais abrangente. Diz que parte podes pagar antes de avançarem.','Seu sim pode ter parecido mais amplo. Diga qual parte pode pagar antes de fechar o combinado.','Ton oui pouvait sembler plus large que prévu. Précise ta part avant que quelqu’un s’engage.','Tu sí pudo parecer más amplio. Aclara tu parte antes de que alguien se comprometa.')};
}
function inclusion(s:string,scene:Scene):DraftAdjustment|null{
 const hint=practiceBelonging(scene);
 if(!/(?:my (?:sister|brother|friend|family|cousin)|she |he |they |ma (?:sœur|famille|copine)|mon (?:frère|amie)|minha (?:irmã|amiga|família)|mi (?:hermana|amiga|familia))/iu.test(s))return null;
 if(!/(?:felt left out|felt excluded|fiquei de fora|senti.me (?:excluída|de fora)|me senti (?:excluída|de fora)|me sentí (?:excluida|fuera)|sentie (?:exclue|à l'écart|mise de côté))/iu.test(s)||/\d|(?:unless|not sure|don.t want|didn.t want|ne veux pas|não quero|no quiero)/iu.test(s))return {line:'',hint};
 const included=/(?:wanted to be included|wanted to go|wanted to be there|invite me|include me|queria ir|queria estar|gostava de ter ido|habría gustado ir|quería ir|j'aurais aimé (?:y être|venir))/iu.test(s);
 const next=/(?:next time|próxima vez|la prochaine fois|próxima ocasión)/iu.test(s);
 if(!included&&!next)return {line:'',hint};
 const first=scene.reassured?l('I know I made it sound like I was fine. ','Sei que dei a entender que estava tudo bem. ','Sei que pareceu que estava tudo bem. ','Je sais que j’ai laissé entendre que ça allait. ','Sé que di a entender que estaba bien. '):'';
 const line=first+l('I felt left out.','Senti-me de fora.','Me senti de fora.','Je me suis sentie à l’écart.','Me sentí excluida.')+(included?l(' I would have liked to be there.',' Gostava de ter ido.',' Eu queria ter ido.',' J’aurais aimé être là.',' Me habría gustado estar allí.'):'')+(next?l(' Could you include me next time?',' Podes avisar-me da próxima vez?',' Você pode me chamar da próxima vez?',' Tu peux me prévenir la prochaine fois ?',' ¿Me avisas la próxima vez?'):'');
 return {line,hint};
}
const practiceBelonging=(scene:Scene)=>scene.reassured?l('You can explain what your first reply left out without guessing why they didn’t invite you.','Podes dizer o que ficou por dizer sem adivinhar porque não te convidaram.','Dá para dizer o que faltou sem adivinhar por que não chamaram você.','Tu peux préciser ce que tu n’as pas dit sans deviner pourquoi on ne t’a pas invitée.','Puedes aclarar lo que callaste sin adivinar por qué no te invitaron.'):feelingPrompt(scene);
export function adjust(raw:string,before:string):DraftAdjustment|null{
 const s=normalize(raw),prior=normalize(before);
 if(!s||respectsSpace(s)||respectsSpace(prior)||sensitive(s)||sensitive(prior))return null;
 const scene=observe(s,prior);
 let result:DraftAdjustment|null=null;
 switch(scene.situation){
   case 'belonging':result=inclusion(s,scene);break;
   case 'terms':if(sharedAgreement(prior,s))result=moneyChange(s,scene);break;
   case 'respect':if(/(?:\b(?:he|she|they) |want (?:him|her|them) |\bil |\belle |\bele |\bela |él |\bella |my (?:boss|manager|supervisor|colleagues?|friends?|family|relatives?|cousins?)|mis amig[ao]s?|mes ami[e]?s?|minhas? amig[ao]s?)/iu.test(s))result=dignity(s);break;
   case 'repair':result=repairLine(s,prior);break;
   case 'permission':if(/(?:I didn't mean|I did not mean|I agreed .* could|without asking|graduation|untag|take .{0,28}down|remove|don't want .{0,35}(?:posted|shared|up|online|website))/i.test(s))result=permission(s);break;
   case 'disclosure':if(restricted.test(s)&&dissemination.test(s)&&/\b(?:photos?|pictures?|pics?|videos?|clips?|graduation|untag|Facebook|Instagram|TikTok|social media|website)\b/iu.test(s))result=permission(s);break;
 }
 // If the draft would drop an amount or time, leave the choice with the reader.
 if(result?.line&&((s.match(/\d+(?:[.:,]\d+)*/g)||[]).some(n=>!result.line.includes(n))||result.line.length>900))return {...result,line:''};
 return result;
}


export function lineLabels(scene:Scene){
 switch(scene.situation){
 case 'listen':return [l('What they asked for','O que me pediram','O que me pediram','Ce qu’on m’a demandé','Lo que me pidieron'),l('Where I jumped ahead','Em que me precipitei','Onde me adiantei','Ce que j’ai fait trop vite','En qué me adelanté'),l('How I can be there','Como posso estar presente','Como posso dar apoio','Comment être là','Cómo puedo acompañar')];
 case 'connection':return [l('What I still want to do together','O que ainda quero fazer contigo','O que ainda quero fazer com você','Ce que j’ai envie de faire ensemble','Lo que quiero hacer contigo'),l('What I want to leave out','O que quero deixar de fora','O que prefiro evitar','Ce que je préfère éviter','Lo que prefiero evitar'),l('What would work for us?','O que nos dava jeito?','O que funciona para nós?','Qu’est-ce qui nous conviendrait ?','¿Qué nos vendría bien?')];
 case 'disclosure':return [l('What was shared','O que foi contado','O que foi contado','Ce qui a été raconté','Lo que se contó'),l('What I wanted to choose','O que queria decidir','O que eu queria decidir','Ce que je voulais décider','Lo que quería decidir'),l('What to ask me first','O que me devem perguntar antes','O que quero que me perguntem antes','Ce qu’il faut me demander avant','Qué quiero que me pregunten antes')];
 case 'revisit':return [l('What I said then','O que disse na altura','O que eu disse na hora','Ce que j’ai dit sur le moment','Lo que dije entonces'),l('How I felt','Como me senti','Como me senti','Ce que j’ai ressenti','Cómo me sentí'),l('What I need to know now','O que preciso de saber agora','O que preciso saber agora','Ce que j’ai besoin de savoir','Qué necesito saber ahora')];
 case 'repair':return [
  l('What I wish I’d said differently','O que queria ter dito de outra forma','O que eu queria ter dito de outro jeito','Ce que j’aurais aimé dire autrement','Lo que habría dicho de otra manera'),
  l('The point I still stand by','O ponto que mantenho','O ponto que mantenho','Le point que je maintiens','Lo que sigo defendiendo'),
  l('How I’d like to follow up','Como quero retomar a conversa','Como quero retomar a conversa','La suite que je propose','Cómo quiero retomar la conversación')];
 case 'respect':return [
  l('What happened','O que aconteceu','O que aconteceu','Ce qui s’est passé','Qué pasó'),
  l('How it affected me, if I want to say','Como me afectou, se quiser dizer','Como me afetou, se quiser contar','Ce que j’ai ressenti, si je veux le dire','Cómo me afectó, si quiero contarlo'),
  l('What I want to stop','O que quero que pare','O que quero que pare','Ce que je veux voir cesser','Qué quiero que pare')];
 case 'terms':return [
  l('What my first reply sounded like','O que a minha resposta deu a entender','O que minha resposta deu a entender','Ce que ma réponse laissait entendre','Lo que di a entender'),
  l('What I can actually cover','Quanto posso pagar','Quanto posso pagar','Ce que je peux payer','Lo que puedo pagar'),
  l('What we still need to decide','O que falta decidir','O que falta combinar','Ce qui reste à décider','Lo que nos falta decidir')];
 case 'permission':return [
  l('What I agreed to','O que autorizei','O que autorizei','Ce que j’ai autorisé','Lo que autoricé'),
  l('Where my permission ends','Onde termina a autorização','Até onde vai minha autorização','La limite de mon accord','Hasta dónde llega mi permiso'),
  l('What needs to change now','O que precisa de mudar agora','O que precisa mudar agora','Ce qui doit changer maintenant','Qué tiene que cambiar ahora')];
 case 'belonging':return [
  l('What my first reply left out','O que ficou por dizer','O que deixei de dizer','Ce que je n’ai pas dit','Lo que me callé'),
  l('Why being there mattered','Porque era importante estar presente','Por que era importante estar lá','Pourquoi j’avais envie de venir','Por qué me importaba estar allí'),
  l('What I’d like next time','O que gostaria da próxima vez','O que eu gostaria da próxima vez','Ce que j’aimerais la prochaine fois','Qué me gustaría la próxima vez')];
 default:return [l('What I want them to know','O que quero que saibam','O que quero dizer','Ce que je veux dire','Lo que quiero decir'),l('My limit or deadline','O meu limite ou prazo','Meu limite ou prazo','Ma limite ou mon délai','Mi límite o plazo'),l('What I want to ask','O que quero pedir','O que quero pedir','Ma demande','Lo que quiero pedir')];
 }
}

