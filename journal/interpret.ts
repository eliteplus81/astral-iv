import {readExchange} from './exchange-reading';
import { localText as l, respectsSpace, contextualLens } from './intent';
import { observe } from './context';
import { situationReading } from './perspective';
import { sensitive } from './message-roles';
import { getArchetypeByCore } from '../src/framework/zodiac';
import { getPoliteAmbiguityMirror } from '../src/framework/politeAmbiguity';
import { t } from '../src/locale';

export type InterpretationKind =
  | 'mixedJoyHurt'
  | 'warmShock'
  | 'accusation'
  | 'sarcasm'
  | 'coolBoundary'
  | 'refusal'
  | 'retreat'
  | 'deferral'
  | 'reassurance'
  | 'correction'
  | 'fixIt'
  | 'permissionYes'
  | 'broadYes'
  | 'laughOff'
  | 'abrupt'
  | 'uncertain';

export type ToneClarifier = 'sarcasm' | 'literal' | 'frustrated' | '';

export interface ReadingAngle {
  title: string;
  body: string;
}

export interface SignBridge {
  signName: string;
  heading: string;
  coreQuestion: string;
  coreLine: string;
  exteriorLine: string;
  checkQuestion: string;
}

export interface SignDraftSuggestion {
  signName: string;
  why: string;
  line: string;
}

export interface DraftStarter {
  label: string;
  line: string;
}

export interface MissingDetailPrompt {
  key: 'private' | 'addressee' | 'promise' | 'want';
  question: string;
  placeholder: string;
  chips: string[];
}

export interface MessageInterpretation {
  kind: InterpretationKind;
  cue: string;
  contradiction: string;
  headline: string;
  disclaimer: string;
  angles: ReadingAngle[];
  uncertain: boolean;
  clarifyingQuestion: string;
  clarifyOptions: { id: Exclude<ToneClarifier, ''>; label: string }[];
  signBridge: SignBridge | null;
  draftStarters?: DraftStarter[];
}

const clean = (s: string) => s.trim().replaceAll('’', "'").replace(/\s+/g, ' ');

// Context-sensitive intention signals (used so "I can't believe you did that" adapts to gratitude vs. anger!)
const warmIntentRe = /(?<![\p{L}\p{N}])(?:gratitude|grateful|thank(?:s|ful|ing)?|appreciat\w*|moved|touched|amazed|thrilled|surprised|sweet|thoughtful|kind(?:ness)?|generous|travel(?:l)?(?:ed|ing)|flew in|came all (?:this|the) way|graduation|birthday|gift|love[ds]?|affection|closeness|close to|obrigad[ao]|gratidão|grata|agradec|emocionad[ao]|surpresa|carinho|merci|reconnaiss|touchée?|émue?|voyag|gratitud|agradecid[ao]|emocionad[ao]|cariño|viaj[oó])(?![\p{L}\p{N}])/iu;
const angerIntentRe = /(?<![\p{L}\p{N}])(?:ang(?:er|ry)|mad\b|furious|upset|hurt|betray|borrowed|stole|took my|without asking|lied|broke|rude|unfair|disrespect|raiva|mago|zangad|colère|blessé|enfadad|dolió|sin permiso|sem pedir)/iu;
const coolBoundaryRe = /(?<![\p{L}\p{N}])(?:head home after|go home after|leave after|sleep(?:ing)? alone|my own bed|night(?:s)? to myself|need to be alone|don't stay over|not staying over|voltar para casa|ir para casa depois|dormir sozinh[ao]|rentrer après|dormir seul[e]?|irte después|dormir sol[ao])(?![\p{L}\p{N}])/iu;
const closenessIntentRe = /(?<![\p{L}\p{N}])(?:closeness|close|affection|intima(?:cy|te)|love spending|really like|care about|want (?:him|her|them|you) to know|enjoy|special|not pushing|not cold|warmth|proximidade|carinho|gosto muito|intimité|affection|proche|cercanía|cariño|intimidad)/iu;
const moneyOwedIntentRe = /(?<![\p{L}\p{N}])(?:owes? me|owed me|pay me back|groceries|rent|bills?|money back|[$£€]\s*\d+|deve-me|me deve|me doit|me debe)/iu;
const bigNewsRe = /(?<![\p{L}\p{N}])(?:engaged|engagement|getting married|wedding|pregnant|pregnancy|having a baby|new job|promotion|moving away|bought a house|big news|noiv[ao]|noivado|casamento|grávida|gravidez|promoção|fiançailles|fiancée?|mariage|enceinte|comprometid[ao]|compromiso|boda|embarazada)(?![\p{L}\p{N}])/iu;
const onlineSecondhandRe = /(?<![\p{L}\p{N}])(?:instagram|social media|facebook|tiktok|online|story|stories|posted|post|feed|found out (?:from|through|on|via)|heard (?:from|through)|didn't tell me|didn't hear it from|last to know|descobri (?:no|pelo|nas|por)|soube (?:pelo|pela|por)|redes sociais|découvert sur|appris (?:sur|par)|réseaux|me enteré (?:por|en)|redes sociales|subió|publicó)(?![\p{L}\p{N}])/iu;
const joyWithHurtRe = /(?<![\p{L}\p{N}])(?:happy for|excited for|glad for|thrilled for|congratulat|congrats|proud of|love her|love him|feliz por|alegre por|contente por|parabéns|orgulho|contente pour|heureuse pour|félicitations|feliz por|alegro por|enhorabuena|felicidades)(?![\p{L}\p{N}])/iu;
const friendshipHurtRe = /(?<![\p{L}\p{N}])(?:hurt|left out|drifting|changing friendship|friendship (?:is )?chang|not as close|growing apart|sad|stung|sting|distant|secondhand|magoad[ao]|triste|afastando|afastando-nos|mudando|a mudar|de fora|blessée?|déçue?|éloign|à l'écart|doli[oó]|duele|distanci|cambiando|aparte)(?![\p{L}\p{N}])/iu;

export function isMixedJoyHurt(said: string, meant: string): boolean {
  const combined = clean(said + ' ' + meant);
  if (!combined) return false;
  const hasNews = bigNewsRe.test(combined);
  const hasOnline = onlineSecondhandRe.test(combined);
  const hasJoy = joyWithHurtRe.test(combined);
  const hasHurt = friendshipHurtRe.test(combined);
  return (hasNews && (hasOnline || hasHurt)) || (hasJoy && hasHurt && (hasOnline || /\b(?:friendship|friend|amizade|amiga|amitié|amie|amistad|amiga)\b/iu.test(combined)));
}

export function mixedJoyHurtStarters(said: string, meant: string): DraftStarter[] {
  const combined = clean(said + ' ' + meant);
  const isEngagement = /(?:\b(?:engaged|engagement|noiv[ao]|noivado|fiançailles|fiancée?|comprometid[ao]|compromiso)\b)/iu.test(combined);
  const isWedding = /(?:\b(?:wedding|getting married|casamento|mariage|boda)\b)/iu.test(combined);
  const newsWord = isEngagement
    ? l('your engagement', 'pelo teu noivado', 'pelo seu noivado', 'pour tes fiançailles', 'por tu compromiso')
    : isWedding
    ? l('the wedding news', 'pelo casamento', 'pelo casamento', 'pour ton mariage', 'por tu boda')
    : l('your news', 'pela novidade', 'pela novidade', 'pour cette belle nouvelle', 'por esta gran noticia');
  return [
    {
      label: l(
        'Draft warm congratulations today',
        'Enviar parabéns genuínos hoje',
        'Mandar parabéns de coração hoje',
        'Envoyer des félicitations chaleureuses aujourd’hui',
        'Enviar felicitaciones sinceras hoy',
      ),
      line: l(
        `Congratulations on ${newsWord}! I’m genuinely happy for you and wishing you both all the best.`,
        `Muitos parabéns ${newsWord}! Fico mesmo feliz por ti e desejo-vos tudo de bom.`,
        `Parabéns ${newsWord}! Fico feliz de verdade por você e desejo tudo de melhor para vocês.`,
        `Toutes mes félicitations ${newsWord} ! Je suis vraiment heureuse pour toi et je vous souhaite tout le bonheur possible.`,
        `¡Muchísimas felicidades ${newsWord}! Me alegro muchísimo por ti y os deseo todo lo mejor.`,
      ),
    },
    {
      label: l(
        'Celebrate today + open a later catch-up',
        'Celebrar hoje + combinar conversa a sós',
        'Celebrar hoje + abrir espaço para conversar depois',
        'Féliciter aujourd’hui + proposer de se revoir bientôt',
        'Celebrar hoy + abrir un encuentro después',
      ),
      line: l(
        `Congratulations on ${newsWord}! I’m genuinely so happy for you. Once the excitement settles, I’d love to grab coffee and catch up just the two of us.`,
        `Muitos parabéns ${newsWord}! Fico mesmo muito feliz por ti. Quando a agitação acalmar, gostava muito de tomar um café contigo para pormos a conversa em dia.`,
        `Parabéns ${newsWord}! Fico feliz de verdade por você. Quando a correria acalmar, ia adorar tomar um café só nós duas para colocar o papo em dia.`,
        `Félicitations ${newsWord} ! Je suis sincèrement très heureuse pour toi. Quand l’agitation sera retombée, j’aimerais beaucoup qu’on prenne un café toutes les deux pour se retrouver.`,
        `¡Enhorabuena ${newsWord}! Me alegro muchísimo por ti. Cuando baje el ritmo, me encantaría tomar un café las dos para ponernos al día.`,
      ),
    },
  ];
}

// 1. Direct shock / accusation / heat (checked BEFORE yes/permission!)
const accusationRe = /(?<![\p{L}\p{N}])(?:i can't believe|i cannot believe|how could you|why would you|you (?:never|always)|are you (?:kidding|serious)|seriously\?|what were you thinking|that was (?:so )?(?:rude|unfair|selfish|inconsiderate|mean)|j'en reviens pas|je n'arrive pas à croire|comment tu (?:as pu|peux)|tu (?:fais|oublies) toujours|tu ne .{0,18} jamais|no me (?:lo )?puedo creer|cómo pudiste|siempre haces|nunca me|não acredito que|como (?:pudeste|você pôde)|você nunca|tu nunca)(?![\p{L}\p{N}])/iu;

// 2. Sarcasm / teasing cushion / concealed vulnerability / passive-aggressive humour
const laughTagRe = /(?:\b(?:lol|lmao|haha+|hehe+|mdr+|ptdr|jaja+|kkk+|rs+|ahaha+)\b|[😅🙂🙃😂🤣])/iu;
const sarcasticPhraseRe = /(?<![\p{L}\p{N}])(?:guess i(?:'ll| will) have to|make an appointment to see|squeeze me in|must be nice|love that for me|so glad you (?:told|asked|included)|thanks for (?:telling|asking|letting me know|nothing)|nice to know|have fun without me|don't forget about (?:me|us)|hope i make the cut|well,? okay then|glad one of us|sympa de prévenir|merci d'avoir (?:demandé|prévenu|pensé|vérifié|attendu)|faudra prendre rendez-vous|si tu trouves un créneau|bon bah tant pis|c'est cool pour toi|visiblement|apparemment|heureusement que|on sent que|tendré que pedir cita|qué bien que avises|gracias por contar conmigo|gracias por avisar|se nota que|qué suerte|vou ter (?:de|que) (?:marcar hora|agendar)|que bom que avis(?:ou|aste)|obrigad[ao] por avisar|adoro saber por último)(?![\p{L}\p{N}])/iu;
const ironicWordWithLaughRe = /(?<![\p{L}\p{N}])(?:great|awesome|lovely|amazing|perfect|cool|nice|fun|sure|totally|obviously|clearly|of course|whatever|fine|wow|génial|super|sympa|parfait|trop bien|sympathique|bien sûr|genial|perfecto|estupendo|qué bien|ótimo|maravilha|incrível|claro|beleza|fixe)(?![\p{L}\p{N}])/iu;

// 3. Explicit refusal / clear boundary (strictly never confused with broad yes!)
const refusalRe = /(?<![\p{L}\p{N}])(?:i (?:can't|cannot|won't|will not|don't want to|do not want to|have to pass|need to pass|can't make|won't be able|am not able|'m not able|am unable|'m unable|have to sit this one out)|not going to be able|won't work for me|count me out|not this time|je (?:ne peux pas|peux pas|ne pourrai pas|ne veux pas|veux pas|vais passer mon tour)|no (?:puedo|voy a poder|podré|quiero|me da|puedo ir)|não (?:posso|consigo|vou poder|quero|dá para mim|vai dar))(?![\p{L}\p{N}])/iu;

// 4. Broad pull-back / hesitation
const retreatRe = /(?<![\p{L}\p{N}])(?:idk|i don't know|not sure|unsure|don't think|maybe we shouldn't|maybe we should skip|shouldn't do this|forget it|never ?mind|i'm good lol|skip it|call it off|anymore|não sei se|talvez não dev[\p{L}]*|deixa (?:pra|para) lá|esquece|melhor não|je (?:ne )?sais pas si|on devrait peut-être pas|laisse tomber|oublie|laisse faire|no sé si|quizá no deberíamos|mejor no|da igual|déjalo|olvídalo)(?![\p{L}\p{N}])/iu;

// 5. Vague deferral / hedging
const deferralRe = /(?<![\p{L}\p{N}])(?:play it by ear|we'll see|see how it goes|maybe next|whatever works|up to you|either works|either one|i'm easy|whenever works|we can figure it out|let's see|tanto faz|vamos vendo|logo se vê|vemos depois|como preferires|como você preferir|por mim tudo bem|o que decidirem|tanto me faz|comme tu veux|on verra|comme ça t'arrange|ce que vous voulez|peu importe|quand tu veux|me da igual|ya veremos|como quieras|por mí lo que|lo que digan|lo que te venga bien|a ver qué tal)(?![\p{L}\p{N}])/iu;

// 6. Casual reassurance masking hurt or limits
const reassuranceRe = /(?<![\p{L}\p{N}])(?:no worries|all good|it's fine|i'm fine|don't worry|no stress|no problem|no big deal|totally fine|totally get it|you're fine|sem problema|tudo bem|tranquil[oa]|não faz mal|não te preocupes|não se preocupe|tá tudo bem|pas de souci|t'inquiète|c'est rien|c'est pas grave|tout va bien|tkt|no pasa nada|no te preocupes|todo bien|tranqui|sin problema|no es nada)(?![\p{L}\p{N}])/iu;

// 7. Sharp / public correction
const correctionRe = /(?<![\p{L}\p{N}])(?:again|wrong version|already (?:sent|updated|fixed|told|said)|obviously|clearly|actually|finally|about time|as usual|encore|mauvaise version|déjà (?:mis|envoyé|dit)|évidemment|comme d'hab|de novo|outra vez|mais uma vez|versão errada|como sempre|pelos vistos|até que enfim|otra vez|versión equivocada|ya lo había|obviamente|por fin)(?![\p{L}\p{N}])/iu;

// 8. Jumping to fix instead of listening
const fixItRe = /(?:\b(?:i can fix|let me fix|you should|why don't you|just do|i'll edit|i can edit|here's what to do|have you tried)\b|\b(?:posso (?:arrumar|corrigir|resolver)|devias |você devia |faz assim)\b|\b(?:je peux (?:corriger|régler|refaire)|tu devrais |il suffit de )\b|\b(?:puedo (?:arreglar|corregir)|deberías |haz esto)\b)/iu;

// 9. Enthusiastic permission (negation-safe!)
const permissionYesRe = /(?:\b(?:go ahead|use whichever|use whatever|feel free|of course you can|take whatever|borrow it whenever|help yourself|post whichever|share whichever)\b|\b(?:vas-y|fais-toi plaisir|prends ce que tu veux|utilise celles que tu veux|bien sûr que tu peux)\b|\b(?:puedes usar|usa las que quieras|claro que puedes|adelante|coge lo que quieras)\b|\b(?:pode(?:s)? usar|usa as que quiser(?:es)?|claro que pode(?:s)?|fica à vontade|esteja à vontade)\b)/iu;

// 10. Broad / reflexive yes to work, plans, or splitting costs (STRICTLY negation-safe: i can(?!['’]t))
const negationGuardRe = /(?:\b(?:can't|cannot|won't|will not|don't|do not|didn't|never|not |nope|nah)\b|\b(?:não|nunca|nem)\b|\b(?:ne |pas |jamais|non)\b|\b(?:no |nunca|tampoco)\b)/iu;
const broadYesRe = /^(?:(?:oh|hey|yeah|yes|yep|ok|okay|sim|sí|oui|vale|claro|bora|d'accord)[!,.\s]*)*(?:sure|yes|yeah|let's|i can(?!['’]t)\b|i'll|we can(?!['’]t)\b|count me in|i'm in|sounds great|sounds good|happy to|of course|i'll handle|i'll figure it out|pode deixar|deixa comigo|eu dou uma olhada|eu vejo isso|posso\b|combinado|vamos|bora|claro|com certeza|pode ser|oui\b|je m'en occupe|je peux\b|ça marche|bien sûr|d'accord|cuenta conmigo|podemos|dale|por supuesto|está perfecto|lo dividimos|vale\b)/iu;

// 11. Pure laugh-off
const laughOffRe = /^(?:(?:oh|ah|eh|well|pois|bon|bueno)[,\s]*)?(?:haha+|he+he+|lol+|lmao+|rs+|kkk+|ahaha+|jaja+|mdr+|ptdr)(?:[\s,!.]*(?:fair|true|same|wow|ok|okay|sure|fine|classic|claro|vale|né|oui))?[!.\s?]*$/iu;

function extractCue(s: string, re: RegExp): string {
  const m = s.match(re);
  return m ? m[0].trim() : '';
}

function formatCue(rawCue: string): string {
  if (!rawCue) return '';
  const pretty = rawCue.replace(/'/g, '’');
  return l(`“${pretty}”`, `«${pretty}»`, `“${pretty}”`, `« ${pretty} »`, `«${pretty}»`);
}

function isSarcasticMessage(s: string): { hit: boolean; cue: string } {
  const direct = extractCue(s, sarcasticPhraseRe);
  if (direct) {
    const laugh = extractCue(s, laughTagRe);
    return {
      hit: true,
      cue: laugh && !direct.toLowerCase().includes(laugh.toLowerCase())
        ? `${formatCue(direct)} + ${formatCue(laugh)}`
        : formatCue(direct),
    };
  }
  const laugh = extractCue(s, laughTagRe);
  if (laugh && s.length > 16) {
    // Ironic praise/agreement + laugh cushion, or a complaint/dig + laugh cushion
    const ironic = extractCue(s, ironicWordWithLaughRe);
    const dig = extractCue(s, /(?<![\p{L}\p{N}])(?:without me|last to know|too busy|no time|forgot|again|of course|already|finally|so much for|only took|sans moi|trop occupé[es]?|encore|comme d'hab|oublié[es]?|sin mí|demasiado ocupad[oa]|otra vez|sem mim|esquec(?:eu|este|i)|de novo|outra vez)(?![\p{L}\p{N}])/iu);
    if (dig) return { hit: true, cue: `${formatCue(dig)} + ${formatCue(laugh)}` };
    if (ironic && !broadYesRe.test(s)) return { hit: true, cue: `${formatCue(ironic)} + ${formatCue(laugh)}` };
    if (/[!?…]/.test(s) && /\b(?:you|tu|vous|você|te|ton|ta|tes|your|seu|sua)\b/iu.test(s)) {
      return { hit: true, cue: formatCue(laugh) };
    }
  }
  return { hit: false, cue: '' };
}

function clarifierChoices(): { id: Exclude<ToneClarifier, ''>; label: string }[] {
  return [
    {
      id: 'sarcasm',
      label: l('I was joking or hiding hurt', 'Estava a brincar ou a disfarçar mágoa', 'Estava brincando ou escondendo mágoa', 'Je plaisantais ou je cachais une peine', 'Bromeaba o escondía que me dolió'),
    },
    {
      id: 'literal',
      label: l('I meant it literally', 'Quis dizer isto à letra', 'Quis dizer exatamente isso', 'Je le pensais au premier degré', 'Lo decía literalmente'),
    },
    {
      id: 'frustrated',
      label: l('I felt frustrated or sharp', 'Estava frustrada ou seca', 'Estava frustrada ou seca', 'J’étais frustrée ou sèche', 'Estaba frustrada o seca'),
    },
  ];
}

export function buildSignBridge(signIndex: number, said: string, meant: string): SignBridge | null {
  if (!Number.isInteger(signIndex) || signIndex < 0 || signIndex > 11) return null;
  const arch = getArchetypeByCore(signIndex);
  const mirror = getPoliteAmbiguityMirror(signIndex);
  const coreName = t(arch.core.name);
  const extName = t(arch.exterior.name);
  const balA = t(arch.internals[0].name);
  const balB = t(arch.internals[1].name);
  const scene = observe(meant || said, said);
  const hasContext = (meant + ' ' + said).trim().length > 2;
  const specificCore = hasContext ? situationReading(scene, signIndex, 0) : '';
  const specificExt = hasContext ? situationReading(scene, signIndex, 3) : '';
  const coreQuestion = (hasContext ? (specificCore || contextualLens(meant || said, signIndex)) : contextualLens('reflection', signIndex)) || t(mirror.privateMeaning);
  const heading = l(
    `${coreName} inside → ${extName} on screen`,
    `${coreName} por dentro → ${extName} no ecrã`,
    `${coreName} por dentro → ${extName} na tela`,
    `${coreName} · ton intention → ${extName} · ce qui peut se lire`,
    `${coreName} por dentro → ${extName} en pantalla`,
  );
  const coreLine = specificCore || t(mirror.privateMeaning);
  const exteriorLine = specificExt || t(mirror.outsideReading);
  const checkQuestion = l(
    `Balance checks (${balA} & ${balB}): does your wording protect both what matters to you and what they need to know?`,
    `Equilíbrio (${balA} e ${balB}): as tuas palavras protegem tanto o que importa para ti como o que a outra pessoa precisa de saber?`,
    `Equilíbrio (${balA} e ${balB}): suas palavras protegem o que importa para você e deixam claro o que a outra pessoa precisa saber?`,
    `Points d’équilibre (${balA} et ${balB}) : tes mots protègent-ils à la fois ce qui compte pour toi et ce que l’autre doit comprendre ?`,
    `Equilibrio (${balA} y ${balB}): ¿tus palabras protegen lo que te importa y dejan claro lo que la otra persona necesita saber?`,
  );
  return { signName: coreName, heading, coreQuestion, coreLine, exteriorLine, checkQuestion:scene.tension?[balA+' · '+situationReading(scene,signIndex,1),balB+' · '+situationReading(scene,signIndex,2)].join('\n'):checkQuestion };
}

/**
 * Proactively establish ONE missing key detail before drafting:
 * 1) What stays private, 2) Who the message is addressed to,
 * 3) What was previously promised, or 4) What she actually wants now.
 */
export function missingDetailPrompt(
  said: string,
  meant: string,
  privateNote = '',
  unsafeReason = '',
): MissingDetailPrompt {
  const s = clean(said);
  const m = clean(meant);
  const p = clean(privateNote);
  const hasPrivateWorry = unsafeReason === 'private-fear'
    || (!p && /\b(?:afraid|worried|scared|embarrassed|ashamed|needy|desperate|guilty|medo|vergonha|receio|peur|honte|miedo|vergüenza)\b/iu.test(m));
  if (hasPrivateWorry) {
    return {
      key: 'private',
      question: l(
        'Which part is just for you to keep private (and leave out of the text)?',
        'Que parte queres guardar só para ti (fora da mensagem)?',
        'Qual parte você quer guardar só para você (fora da mensagem)?',
        'Quelle partie préfères-tu garder privée (hors du message) ?',
        '¿Qué parte prefieres guardar solo para ti (fuera del mensaje)?',
      ),
      placeholder: l(
        'e.g., sounding needy, or my budget',
        'ex.: receio de insistir ou orçamento',
        'ex.: medo de insistir ou orçamento',
        'ex. : peur d’insister ou mon budget',
        'ej.: miedo a insistir o presupuesto',
      ),
      chips: [
        l('Keep worries private', 'Guardar receios em privado', 'Deixar medos no privado', 'Garder mes craintes privées', 'Dejar mis miedos en privado'),
        l('Leave out my reason', 'Deixar o motivo de fora', 'Deixar o motivo de fora', 'Ne pas donner la raison', 'No dar el motivo'),
      ],
    };
  }
  const hasThirdPerson = unsafeReason === 'mixed-pronouns' || unsafeReason === 'third-person'
    || (/\b(?:she|he|her|him|they|them|ela|ele|elle|il|ella|él)\b/iu.test(m) && !/\b(?:you|your|tu|ton|ta|tes|vous|você|contigo|teu|tua|seu|sua)\b/iu.test(m));
  if (hasThirdPerson) {
    return {
      key: 'addressee',
      question: l(
        'Who are you sending this message to?',
        'Para quem vais enviar esta mensagem?',
        'Para quem você vai enviar essa mensagem?',
        'À qui adresses-tu ce message ?',
        '¿A quién le vas a enviar este mensaje?',
      ),
      placeholder: l(
        'e.g., my close friend / my sister / my partner / my manager',
        'ex.: uma amiga / a minha irmã / o meu parceiro / a chefia',
        'ex.: minha amiga / minha irmã / meu parceiro / minha chefe',
        'ex. : mon amie / ma sœur / mon partenaire / ma cheffe',
        'ej.: mi amiga / mi hermana / mi pareja / mi jefa',
      ),
      chips: [
        l('My friend', 'Minha amiga', 'Minha amiga', 'Mon amie', 'Mi amiga'),
        l('Family', 'Família', 'Família', 'Ma famille', 'Mi familia'),
        l('My partner', 'Meu parceiro', 'Meu parceiro', 'Mon partenaire', 'Mi pareja'),
        l('Work / colleague', 'Trabalho', 'Trabalho', 'Travail / collègue', 'Trabajo'),
      ],
    };
  }
  const hintsPriorCommitment = !s && /\b(?:promised|agreed|said yes|said i would|said i'd|changed my mind|cancel|reschedule|backed out|prometi|combinado|tinha dito|mudei de ideias?|j'avais (?:dit|promis|accepté)|changé d'avis|finalement|había (?:dicho|prometido)|cambié de idea)\b/iu.test(m);
  if (hintsPriorCommitment) {
    return {
      key: 'promise',
      question: l(
        'What did you previously promise or agree to?',
        'O que tinhas prometido ou combinado antes?',
        'O que você tinha prometido ou combinado antes?',
        'Qu’avais-tu promis ou accepté auparavant ?',
        '¿Qué habías prometido o acordado antes?',
      ),
      placeholder: l(
        'e.g., I said I could help Saturday / I said no rush',
        'ex.: disse que podia ajudar no sábado / disse sem pressa',
        'ex.: falei que podia ajudar no sábado / falei sem pressa',
        'ex. : j’avais dit que je pouvais aider samedi / pas pressé',
        'ej.: dije que podía ayudar el sábado / sin prisa',
      ),
      chips: [
        l('I said yes earlier', 'Disse que sim antes', 'Falei que sim antes', 'J’avais dit oui avant', 'Dije que sí antes'),
        l('I offered to help', 'Ofereci-me para ajudar', 'Me ofereci para ajudar', 'J’avais proposé d’aider', 'Me ofrecí a ayudar'),
      ],
    };
  }
  return {
    key: 'want',
    question: l(
      'What do you actually want from this message right now?',
      'O que queres mesmo com esta mensagem agora?',
      'O que você realmente quer com essa mensagem agora?',
      'Que souhaites-tu concrètement avec ce message maintenant ?',
      '¿Qué quieres lograr concretamente con este mensaje ahora?',
    ),
    placeholder: l(
      'e.g., ask to catch up / set a clear limit / congratulate today and talk later',
      'ex.: combinar conversa / pôr um limite claro / dar os parabéns hoje',
      'ex.: chamar para conversar / colocar um limite / dar parabéns hoje',
      'ex. : proposer un café / poser une limite / féliciter aujourd’hui',
      'ej.: quedar para hablar / poner un límite claro / felicitar hoy',
    ),
    chips: isMixedJoyHurt(s, m)
      ? [
          l('Congratulate warmly today', 'Dar parabéns genuínos hoje', 'Dar parabéns de coração hoje', 'Féliciter chaleureusement aujourd’hui', 'Felicitar con cariño hoy'),
          l('Celebrate + catch up later', 'Celebrar + conversar depois', 'Celebrar + conversar depois', 'Féliciter + se voir plus tard', 'Celebrar + hablar después'),
        ]
      : [
          l('Ask for a specific change', 'Pedir uma mudança concreta', 'Pedir uma mudança concreta', 'Demander un changement précis', 'Pedir un cambio concreto'),
          l('Set a calm limit', 'Pôr um limite calmo', 'Colocar um limite calmo', 'Poser une limite calme', 'Poner un límite tranquilo'),
          l('Reconnect warmly', 'Retomar com carinho', 'Retomar com carinho', 'Reprendre contact doucement', 'Retomar con cercanía'),
        ],
  };
}

export function interpretMessage(said:string,meant='',signIndex=-1,toneOverride:ToneClarifier=''):MessageInterpretation|null {
  const reading=baseReading(said,meant,signIndex,toneOverride);
  if(!reading||reading.kind==='mixedJoyHurt'||reading.kind==='warmShock'||toneOverride==='literal')return reading;
  const focused=readExchange(said,meant,toneOverride);
  if(!focused)return reading;
  if(reading.kind!=='uncertain'&&reading.kind!=='laughOff'&&!focused.contrast)return reading;
  return {...reading,headline:focused.headline,cue:focused.cue,angles:focused.angles,contradiction:reading.kind==='sarcasm'?reading.contradiction:''};
}

function baseReading(
  said: string,
  meant = '',
  signIndex = -1,
  toneOverride: ToneClarifier = '',
): MessageInterpretation | null {
  const s = clean(said);
  const m = clean(meant);
  if (respectsSpace(s) || respectsSpace(m) || sensitive(s) || sensitive(m)) return null;

  const disclaimer = l(
    'Plausible possibilities — only they know how it actually landed.',
    'Possibilidades plausíveis — só a outra pessoa sabe como realmente recebeu a mensagem.',
    'Possibilidades plausíveis — só a outra pessoa sabe como realmente recebeu a mensagem.',
    'Pistes possibles — seule l’autre personne sait comment elle l’a vraiment reçu.',
    'Posibilidades plausibles — solo la otra persona sabe cómo le llegó de verdad.',
  );
  const signBridge = buildSignBridge(signIndex, s, m);
  const base = {
    disclaimer,
    contradiction: '',
    uncertain: false,
    clarifyingQuestion: '',
    clarifyOptions: [] as { id: Exclude<ToneClarifier, ''>; label: string }[],
    signBridge,
  };

  // Mixed legitimate feelings (e.g. discovering a friend's engagement on Instagram):
  // works BOTH before sending (said is empty) AND when revising a quick congrats!
  if (!toneOverride && isMixedJoyHurt(s, m)) {
    return {
      ...base,
      kind: 'mixedJoyHurt',
      cue: '',
      disclaimer: l(
        'Two legitimate feelings can sit side by side without cancelling each other out.',
        'Dois sentimentos legítimos podem coexistir sem se anularem um ao outro.',
        'Dois sentimentos legítimos podem existir juntos sem um anular o outro.',
        'Deux émotions légitimes peuvent coexister sans s’annuler.',
        'Dos sentimientos legítimos pueden convivir sin anularse entre sí.',
      ),
      contradiction: l(
        'You can be genuinely happy for their news and still feel hurt about hearing it secondhand or noticing the friendship change. Putting both in the same congratulatory text usually makes the joy feel guarded and the hurt feel rushed.',
        'Podes estar genuinamente feliz pela novidade e ao mesmo tempo magoada por saberes de forma indirecta ou sentires a amizade a mudar. Misturar os dois nos parabéns costuma esfriar a alegria e apressar a mágoa.',
        'Você pode ficar feliz de verdade pela novidade e ainda sentir mágoa por saber por fora ou ver a amizade mudando. Misturar os dois nos parabéns costuma travar a alegria e apressar a mágoa.',
        'Tu peux être vraiment heureuse pour cette nouvelle tout en ressentant une peine de l’apprendre ainsi ou de voir l’amitié évoluer. Tout mêler dans les félicitations rend souvent la joie retenue et la peine précipitée.',
        'Puedes alegrarte de verdad por su noticia y a la vez sentir dolor por enterarte así o notar que la amistad cambia. Mezclar ambos en la felicitación suele enfriar la alegría y apresurar el dolor.',
      ),
      headline: l(
        'Separate what belongs in today’s congratulations from what deserves its own conversation.',
        'Separa o que pertence aos parabéns de hoje do que merece uma conversa própria.',
        'Separe o que cabe nos parabéns de hoje do que merece uma conversa separada.',
        'Sépare ce qui appartient aux félicitations d’aujourd’hui de ce qui mérite sa propre conversation.',
        'Separa lo que corresponde a la felicitación de hoy de lo que merece una conversación aparte.',
      ),
      angles: [
        {
          title: l('What belongs in today’s congratulations', 'O que pertence aos parabéns de hoje', 'O que cabe nos parabéns de hoje', 'Ce qui appartient aux félicitations d’aujourd’hui', 'Lo que corresponde a la felicitación de hoy'),
          body: l(
            'A warm, uncluttered note celebrating their milestone—so your care for them lands cleanly without a hidden sting.',
            'Uma mensagem calorosa e limpa a celebrar o momento—para que o teu carinho chegue sem qualquer espinho.',
            'Uma mensagem carinhosa e leve celebrando o momento—para seu carinho chegar limpo, sem alfinetada.',
            'Un message chaleureux et simple pour célébrer leur moment—pour que ton affection arrive sans pique cachée.',
            'Un mensaje cálido y limpio celebrando su momento—para que tu cariño llegue sin ninguna espina.',
          ),
        },
        {
          title: l('What deserves a separate conversation', 'O que merece uma conversa própria', 'O que merece uma conversa separada', 'Ce qui mérite une conversation à part', 'Lo que merece una conversación aparte'),
          body: l(
            'Naming that you miss feeling close or wish you’d stayed in each other’s loop—once the celebration rush settles, in a calm one-on-one moment.',
            'Dizer que sentes falta da proximidade ou que gostarias de continuar por perto—quando a agitação passar, numa conversa calma a sós.',
            'Dizer que sente falta da proximidade ou que queria continuar mais perto—quando a correria passar, numa conversa calma só de vocês.',
            'Dire que votre proximité te manque ou que tu aimerais rester dans sa boucle—une fois l’agitation passée, dans un vrai moment à deux.',
            'Decir que echas de menos la cercanía o que te gustaría seguir más cerca—cuando baje el revuelo, en una charla tranquila a solas.',
          ),
        },
      ],
      draftStarters: mixedJoyHurtStarters(s, m),
    };
  }

  if (!s || s.length < 2) return null;
  const contradictionFor = (kind: InterpretationKind): string => {
    if (!m && kind !== 'coolBoundary') return '';
    switch (kind) {
      case 'warmShock':
        return l('You meant gratitude and amazement, while the words alone look like complaint until you name what moved you.', 'Quiseste mostrar gratidão, mas as palavras sozinhas parecem queixa até dizeres o que te emocionou.', 'Você quis mostrar gratidão, mas as palavras sozinhas parecem reclamação até dizer o que emocionou.', 'Tu voulais exprimer ta gratitude, mais ces mots seuls ressemblent à un reproche sans dire ce qui t’a touchée.', 'Querías expresar gratitud, pero esas palabras solas parecen queja hasta que dices qué te emocionó.');
      case 'accusation':
        return l('The heat arrives on screen before the concrete boundary or hurt behind it.', 'A força do tom chega ao ecrã antes do limite concreto que importa.', 'O peso do tom chega antes do limite concreto que importa.', 'La charge arrive à l’écran avant le fait concret qui compte.', 'La carga llega primero a la pantalla, antes del hecho concreto que importa.');
      case 'sarcasm':
        return moneyOwedIntentRe.test(m)
          ? l('You have a real practical need underneath, while the joke wraps your ask in a sting.', 'Há uma necessidade prática real por trás, mas a piada embrulha o pedido numa alfinetada.', 'Há uma necessidade prática real por trás, mas a piada embrulha o pedido numa alfinetada.', 'Tu as un vrai besoin concret dessous, mais la blague enveloppe ta demande d’une pique.', 'Hay una necesidad práctica real detrás, pero la broma envuelve tu petición en una pulla.')
          : l('Your real feeling sits underneath, while text only carries the surface edge.', 'O teu sentimento real fica escondido, enquanto o texto só leva a ponta afiada.', 'Seu sentimento real fica escondido, enquanto o texto só carrega a ponta afiada.', 'Ton vrai ressenti reste caché dessous, tandis que le texte ne porte que la pique.', 'Tu sentimiento real queda debajo, mientras el texto solo muestra el filo.');
      case 'coolBoundary':
        return l('You want closeness alongside personal space, while the message only states an exit time.', 'Queres proximidade junto com espaço pessoal, mas a mensagem só marca uma hora de saída.', 'Você quer proximidade junto com espaço pessoal, mas a mensagem só marca uma hora para ir embora.', 'Tu veux de la proximité tout en gardant ton espace, mais le message ne donne qu’une heure de départ.', 'Quieres cercanía junto con tu espacio, pero el mensaje solo marca una hora de salida.');
      case 'refusal':
        return l('Your no is clear on screen; any care or wish for another time stays unspoken.', 'O teu não é claro no ecrã; o carinho ou vontade de outra altura fica por dizer.', 'Seu não é claro na tela; o carinho ou vontade de outro dia fica por dizer.', 'Ton non est clair ; l’affection ou l’envie d’un autre moment restent invisibles.', 'Tu no queda claro; el cariño o las ganas de otro momento siguen sin decirse.');
      case 'retreat':
        return l('You only want one safeguard or adjustment, while broad hesitation sounds like walking away.', 'Só queres um ajuste concreto, mas o recuo vago soa a desistir de tudo.', 'Você só quer um ajuste concreto, mas o recuo vago soa como desistir de tudo.', 'Tu veux juste un ajustement précis, mais l’hésitation large donne l’impression de tout lâcher.', 'Solo quieres un ajuste concreto, pero dudar de todo suena a abandonar el plan.');
      case 'reassurance':
        return l('You’re keeping the surface smooth while still carrying hurt or a limit underneath.', 'Estás a suavizar a superfície enquanto ainda guardas mágoa ou um limite por dentro.', 'Você está suavizando a superfície enquanto guarda mágoa ou um limite por dentro.', 'Tu adoucis la surface tout en gardant une peine ou une limite dessous.', 'Suavizas la superficie mientras guardas un dolor o un límite por dentro.');
      case 'deferral':
        return l('You want breathing room without disappointing them, while open wording makes them guess.', 'Queres espaço sem desiludir, mas deixar em aberto obriga a outra pessoa a adivinhar.', 'Você quer espaço sem decepcionar, mas deixar em aberto faz a pessoa adivinhar.', 'Tu veux garder de la marge sans décevoir, mais le flou laisse l’autre deviner.', 'Quieres margen sin decepcionar, pero dejarlo abierto les obliga a adivinar.');
      case 'broadYes':
      case 'permissionYes':
        return l('Your yes looks unlimited on screen, while your real ceiling stays inside your head.', 'O teu sim parece sem limites no ecrã, enquanto o teu tecto real fica por dizer.', 'Seu sim parece sem limites na tela, enquanto seu teto real fica só na sua cabeça.', 'Ton oui paraît sans limite à l’écran, alors que ton vrai plafond reste tacite.', 'Tu sí parece ilimitado en pantalla, mientras tu límite real sigue en tu cabeza.');
      default:
        return '';
    }
  };

  // Explicit user clarifier overrides take immediate priority when chosen.
  if (toneOverride === 'sarcasm') {
    const laugh = extractCue(s, laughTagRe);
    const cue = laugh ? formatCue(laugh) : '';
    return {
      ...base,
      kind: 'sarcasm',
      cue,
      headline: l(
        'Humour wrapped around a real feeling can sound like a guilt trip — or get brushed off as just a joke.',
        'Uma piada a envolver um sentimento real pode soar a chantagem emocional — ou passar despercebida.',
        'Uma brincadeira em volta de um sentimento real pode soar como cobrança — ou ser levada só na esportiva.',
        'L’humour autour d’une vraie peine peut passer pour un reproche déguisé — ou être pris pour une simple blague.',
        'El humor alrededor de un sentimiento real puede sonar a reproche — o quedarse solo en broma.',
      ),
      angles: [
        {
          title: l('Heard as a guilt trip or passive dig', 'Lido como indireta ou pressão', 'Lido como indireta ou cobrança', 'Entendu comme un reproche déguisé', 'Leído como indirecta o reproche'),
          body: l(
            'They may feel the sting through the playful wording and hear resentment or pressure instead of closeness.',
            'Podem sentir o desconforto por trás da brincadeira e ouvir ressentimento ou pressão em vez de proximidade.',
            'Podem sentir a alfinetada por trás da brincadeira e ouvir cobrança em vez de carinho.',
            'L’autre peut sentir la pique derrière le ton léger et entendre du reproche plutôt que de l’attachement.',
            'Pueden notar la espina detrás del tono ligero y escuchar presión o resentimiento en vez de cercanía.',
          ),
        },
        {
          title: l('Brushed off as harmless banter', 'Levado apenas como brincadeira', 'Levado só como brincadeira', 'Pris pour une simple plaisanterie', 'Tomado como una broma más'),
          body: l(
            'Or they may laugh back and miss the sadness, insecurity, or disappointment you were trying to cushion.',
            'Ou podem rir de volta e não notar a tristeza, insegurança ou desilusão que estavas a amortecer.',
            'Ou podem rir de volta e nem perceber a tristeza, insegurança ou decepção que você tentou suavizar.',
            'Ou l’autre peut rire en retour et passer complètement à côté de la tristesse ou de la crainte dessous.',
            'O pueden reírse de vuelta y no notar la tristeza, inseguridad o decepción que intentabas suavizar.',
          ),
        },
      ],
    };
  }

  if (toneOverride === 'frustrated') {
    return {
      ...base,
      kind: 'accusation',
      cue: '',
      headline: l(
        'Frustration travels faster than context over text.',
        'A frustração chega mais depressa do que o contexto por mensagem.',
        'A frustração chega mais rápido do que o contexto por mensagem.',
        'La frustration passe plus vite que le contexte par message.',
        'La frustración llega más rápido que el contexto por mensaje.',
      ),
      angles: [
        {
          title: l('Triggering defensiveness first', 'Activar logo a defensiva', 'Ativar a defensiva primeiro', 'Mettre l’autre sur la défensive', 'Activar la defensiva primero'),
          body: l(
            'They may react to the sharpness in your wording before taking in the concrete issue that upset you.',
            'Podem reagir primeiro à dureza das palavras antes de ouvirem o problema concreto que te incomodou.',
            'Podem reagir primeiro ao tom seco antes de entender o problema concreto que incomodou você.',
            'L’autre risque de réagir au ton vif avant d’entendre le fait précis qui t’a dérangée.',
            'Pueden reaccionar primero a la dureza del tono antes de escuchar el hecho concreto que te molestó.',
          ),
        },
        {
          title: l('Unclear what repair you want', 'Sem clareza sobre o que precisas', 'Sem clareza sobre o que você precisa', 'Sans savoir ce que tu attends ensuite', 'Sin saber qué necesitas ahora'),
          body: l(
            'They can feel that you’re upset, without knowing whether you want an apology, a change next time, or space.',
            'Percebem que estás chateada, mas não sabem se queres um pedido de desculpa, uma mudança ou espaço.',
            'Percebem que você está chateada, mas não sabem se quer desculpas, mudança ou espaço.',
            'L’autre sent ta contrariété sans savoir si tu attends des excuses, un changement concret ou du recul.',
            'Notan tu enfado sin saber si buscas una disculpa, un cambio concreto o espacio.',
          ),
        },
      ],
    };
  }

  if (toneOverride === 'literal') {
    return {
      ...base,
      kind: 'abrupt',
      cue: '',
      headline: l(
        'Even literal wording can feel starker on screen than in your voice.',
        'Mesmo palavras literais podem soar mais secas no ecrã do que na tua voz.',
        'Mesmo palavras literais podem soar mais secas na tela do que na sua voz.',
        'Même des mots pris au premier degré peuvent sembler plus secs à l’écrit qu’à l’oral.',
        'Incluso palabras literales pueden sonar más secas en pantalla que en tu voz.',
      ),
      angles: [
        {
          title: l('Taken plainly as stated', 'Levado simplesmente como foi dito', 'Entendido exatamente como foi dito', 'Pris simplement au mot', 'Entendido tal como se dijo'),
          body: l(
            'They may read your message straightforwardly and accept it without reading hidden tension into it.',
            'Podem ler a mensagem de forma simples e aceitá-la sem procurar tensão escondida.',
            'Podem ler sua mensagem de forma direta e aceitar sem procurar tensão escondida.',
            'L’autre peut lire ton message simplement et le prendre tel quel sans y chercher de sous-entendu.',
            'Pueden leer tu mensaje tal cual y aceptarlo sin buscar segundas intenciones.',
          ),
        },
        {
          title: l('Missing your vocal warmth', 'Sem o calor do teu tom de voz', 'Sem o calor do seu tom de voz', 'Sans la chaleur de ta voix', 'Sin la calidez de tu voz'),
          body: l(
            'If there’s care or flexibility you assumed they already knew, it won’t show unless you add one brief line.',
            'Se há carinho ou abertura que assumiste que já sabiam, não aparece sem uma frase breve.',
            'Se existe carinho ou abertura que você achou óbvio, isso só aparece se você colocar em uma frase curta.',
            'S’il y a de l’affection ou de la souplesse que tu pensais évidentes, elles ne se voient pas sans un mot explicite.',
            'Si hay cariño o flexibilidad que dabas por sentados, no se ven a menos que añadas una frase breve.',
          ),
        },
      ],
    };
  }

  // Priority 1: Direct disbelief / shock — CONTEXT-SENSITIVE (gratitude vs. blame!)
  if (accusationRe.test(s)) {
    const cue = formatCue(extractCue(s, accusationRe));
    if (m && warmIntentRe.test(m) && !angerIntentRe.test(m)) {
      return {
        ...base,
        kind: 'warmShock',
        cue,
        contradiction: contradictionFor('warmShock'),
        headline: l(
          `${cue} can look like anger on screen — even when you meant gratitude and amazement.`,
          `${cue} pode parecer zanga no ecrã — mesmo quando querias mostrar gratidão.`,
          `${cue} pode parecer bronca na tela — mesmo quando você quis mostrar gratidão.`,
          `${cue} peut ressembler à un reproche à l’écrit — même quand tu voulais dire merci.`,
          `${cue} puede parecer enfado en pantalla — incluso cuando querías agradecer.`,
        ),
        angles: [
          {
            title: l('Misread as frustration on first glance', 'Lido como zanga à primeira vista', 'Lido como bronca à primeira vista', 'Pris pour de l’agacement au premier coup d’œil', 'Leído como enfado a primera vista'),
            body: l(
              `Without tone of voice or what moved you, ${cue} looks identical to a complaint until you add one warm line.`,
              `Sem o tom de voz nem o motivo, ${cue} parece idêntico a uma queixa até juntares uma frase calorosa.`,
              `Sem tom de voz nem o motivo, ${cue} parece idêntico a uma reclamação até colocar uma frase carinhosa.`,
              `Sans intonation ni contexte, ${cue} ressemble à une plainte tant que tu ne nommes pas ce qui t’a touchée.`,
              `Sin tono de voz ni contexto, ${cue} suena igual que una queja hasta que nombras qué te emocionó.`,
            ),
          },
          {
            title: l('Heard as moved delight', 'Ouvido como alegria emocionada', 'Ouvido como alegria emocionada', 'Entendu comme une vraie émotion', 'Escuchado como alegría emocionada'),
            body: l(
              'If they already know how excited you were, they may hear the warmth—adding one concrete thank-you removes all doubt.',
              'Se já sabem o quanto ficaste feliz, podem ouvir o carinho—um obrigado concreto tira qualquer dúvida.',
              'Se já sabem o quanto você ficou feliz, podem ouvir o carinho—um obrigado concreto tira qualquer dúvida.',
              'S’ils connaissent ton enthousiasme, ils peuvent sentir la chaleur—un merci précis lève tout doute.',
              'Si ya saben cuánto te ilusionaba, notarán el cariño—un gracias concreto despeja toda duda.',
            ),
          },
        ],
      };
    }
    return {
      ...base,
      kind: 'accusation',
      cue,
      contradiction: contradictionFor('accusation'),
      headline: l(
        `${cue} lands with real heat — they may hear blame before they hear what hurt you.`,
        `${cue} chega com força — podem ouvir acusação antes de perceberem o que te magoou.`,
        `${cue} chega com peso — podem ouvir acusação antes de entender o que machucou você.`,
        `${cue} arrive avec de la charge — l’autre peut entendre un reproche avant ta peine.`,
        `${cue} llega con mucha carga — pueden oír acusación antes de entender qué te dolió.`,
      ),
      angles: [
        {
          title: l('Hearing an attack or verdict', 'Ouvir um ataque ou julgamento', 'Ouvir um ataque ou julgamento', 'Entendre une attaque personnelle', 'Escuchar un ataque o reproche'),
          body: l(
            `Leading with ${cue} often triggers self-defence immediately, shifting the conversation to whether they’re a bad person instead of what happened.`,
            `Começar por ${cue} costuma activar logo a defensiva, desviando a conversa do que aconteceu para quem tem culpa.`,
            `Começar com ${cue} costuma ativar a defensiva na hora, desviando a conversa do que aconteceu para quem está errado.`,
            `Commencer par ${cue} déclenche souvent une réaction défensive avant même qu’on parle des faits.`,
            `Empezar con ${cue} suele poner a la otra persona a la defensiva antes de hablar de lo ocurrido.`,
          ),
        },
        {
          title: l('Feeling the shock, unsure what you need', 'Sentir o choque sem saber o que precisas', 'Sentir o impacto sem saber o que fazer', 'Sentir le choc sans savoir quoi faire', 'Notar el impacto sin saber qué necesitas'),
          body: l(
            'They can feel how shaken or angry you are, without knowing whether you want an explanation, a repair, or time apart.',
            'Sentem o teu choque ou raiva, mas não sabem se queres uma explicação, uma reparação ou distância.',
            'Sentem seu choque ou raiva, sem saber se você quer explicação, reparo ou espaço.',
            'L’autre perçoit ton choc sans savoir si tu veux une explication, des excuses ou de la distance.',
            'Notan tu enfado o sorpresa, sin saber si quieres una explicación, una disculpa o espacio.',
          ),
        },
      ],
    };
  }

  // Priority 2: Sarcasm / teasing cushion / concealed vulnerability
  const sarcasm = isSarcasticMessage(s);
  if (sarcasm.hit) {
    const angles: ReadingAngle[] = [
      {
        title: l('Heard as a guilt trip or subtle dig', 'Lido como chantagem emocional ou indireta', 'Lido como cobrança ou indireta', 'Entendu comme une pique ou un reproche', 'Leído como indirecta o chantaje emocional'),
        body: l(
          `Even phrased lightly (${sarcasm.cue}), the joke can land like resentment or pressure rather than warmth.`,
          `Mesmo em tom leve (${sarcasm.cue}), a piada pode soar a ressabiamento ou pressão em vez de carinho.`,
          `Mesmo em tom leve (${sarcasm.cue}), a brincadeira pode soar como cobrança ou ressentimento em vez de carinho.`,
          `Même formulée sur le ton de la plaisanterie (${sarcasm.cue}), la remarque peut sonner comme une pique ou une culpabilisation.`,
          `Aunque suene ligero (${sarcasm.cue}), el chiste puede caer como reproche o presión en lugar de cariño.`,
        ),
      },
      {
        title: l('Laughed off as harmless banter', 'Levado apenas na brincadeira', 'Levado só na brincadeira', 'Pris pour une simple blague', 'Tomado como una simple broma'),
        body: l(
          'Or they may laugh back and completely miss the sadness, insecurity, or disappointment sitting underneath.',
          'Ou podem rir de volta e não perceber a tristeza, o receio ou a desilusão que estava por baixo.',
          'Ou podem rir de volta e nem perceber a tristeza, insegurança ou decepção que estava por trás.',
          'Ou l’autre peut rire en retour et passer complètement à côté de la tristesse, de la crainte ou de la frustration dessous.',
          'O pueden reírse de vuelta y no ver la tristeza, inseguridad o frustración que hay debajo.',
        ),
      },
    ];
    if (m.length > 10 && /(?:miss|afraid|scared|sad|lose|losing|excited|happy for|disappoint|frustrat|hurt|owes?|groceries|rent|saudade|medo|triste|feliz por|peur|triste|contente|déçue|miedo|feliz por|extrañ|perder)/iu.test(m)) {
      angles.push({
        title: moneyOwedIntentRe.test(m)
          ? l('Practical ask buried inside a dig', 'Pedido prático escondido na ironia', 'Pedido prático escondido na ironia', 'Demande concrète cachée sous la pique', 'Petición práctica oculta en la ironía')
          : l('Vulnerability hidden behind humour', 'Vulnerabilidade escondida na piada', 'Vulnerabilidade escondida no humor', 'Vulnérabilité cachée derrière l’humour', 'Vulnerabilidad detrás del humor'),
        body: moneyOwedIntentRe.test(m)
          ? l('They hear the sting about spending before hearing that you genuinely need what’s owed.', 'Ouvem a crítica aos gastos antes de perceberem que precisas mesmo do que te devem.', 'Ouvem a alfinetada antes de entender que você precisa do que te devem.', 'L’autre entend la pique sur ses dépenses avant ton vrai besoin concret.', 'Escuchan la pulla antes de entender que realmente necesitas lo que te deben.')
          : l(
            'What you actually meant — caring deeply while feeling uneasy about what changes — isn’t visible inside a sarcastic line.',
            'O que querias mesmo dizer — o carinho misturado com o receio de perder proximidade — fica invisível numa piada irónica.',
            'O que você realmente sentiu — carinho misturado com medo de perder proximidade — fica invisível numa piada irônica.',
            'Ce que tu voulais vraiment exprimer — ton attachement ou ta crainte — reste invisible derrière l’ironie.',
            'Lo que realmente sentías — cariño mezclado con miedo a distanciarse — queda invisible detrás de la ironía.',
          ),
      });
    }
    return {
      ...base,
      kind: 'sarcasm',
      cue: sarcasm.cue,
      contradiction: contradictionFor('sarcasm'),
      headline: l(
        'A joke wrapped around a sting can read like a guilt trip — or get laughed off completely.',
        'Uma piada em torno de uma mágoa pode soar a cobrança — ou ser levada só na brincadeira.',
        'Uma piada em volta de uma mágoa pode soar como cobrança — ou ser levada só na brincadeira.',
        'Une blague autour d’une pointe de peine peut sonner comme un reproche — ou être prise à la légère.',
        'Una broma alrededor de algo que duele puede sonar a reproche — o quedarse solo en chiste.',
      ),
      angles,
    };
  }

  // Priority 2b: Cool logistical departure / solo limit that leaves affection off-screen
  if (coolBoundaryRe.test(s) && (closenessIntentRe.test(m) || !warmIntentRe.test(s))) {
    const cue = formatCue(extractCue(s, coolBoundaryRe));
    return {
      ...base,
      kind: 'coolBoundary',
      cue,
      contradiction: contradictionFor('coolBoundary'),
      headline: l(
        `Your plan (${cue}) comes through clearly — the affection behind it stays off-screen.`,
        `O teu plano (${cue}) passa com clareza — o carinho por trás fica fora do ecrã.`,
        `Seu plano (${cue}) fica claro — o carinho por trás fica fora da tela.`,
        `Ton plan (${cue}) est clair — l’affection qui l’accompagne reste hors écran.`,
        `Tu plan (${cue}) queda claro — el cariño detrás se queda fuera de pantalla.`,
      ),
      angles: [
        {
          title: l('Heard as cooling off or pushing them out', 'Lido como distância ou frieza', 'Lido como distância ou frieza', 'Entendu comme une prise de distance', 'Leído como frialdad o distancia'),
          body: l(
            'Naming when they should leave without naming that you enjoy being close can sound like you want distance rather than rest.',
            'Marcar a hora de saída sem dizer que gostas da proximidade pode soar a afastamento e não a descanso.',
            'Marcar a hora de ir embora sem dizer que gosta da companhia pode soar como distância em vez de descanso.',
            'Donner l’heure du départ sans dire ton attachement peut sonner comme un recul plutôt qu’un besoin de repos.',
            'Marcar la hora de salida sin nombrar el cariño puede sonar a distancia y no a descanso.',
          ),
        },
        {
          title: l('Taken plainly as a routine', 'Entendido apenas como rotina', 'Entendido só como rotina', 'Pris simplement comme une habitude', 'Entendido solo como una rutina'),
          body: l(
            'They may respect your routine and still wonder privately how close you want to be.',
            'Podem respeitar a tua rotina e ainda assim perguntar-se o quanto queres estar próxima.',
            'Podem respeitar sua rotina e ainda ficar em dúvida sobre o quanto você quer proximidade.',
            'L’autre peut respecter ton rythme tout en se demandant quelle place il a vraiment.',
            'Pueden respetar tu rutina y aun así dudar de cuánta cercanía quieres.',
          ),
        },
      ],
    };
  }

  // Priority 3: Explicit refusal / boundary (NEVER misclassified as broad yes!)
  if (refusalRe.test(s)) {
    const cue = formatCue(extractCue(s, refusalRe));
    return {
      ...base,
      kind: 'refusal',
      cue,
      contradiction: contradictionFor('refusal'),
      headline: l(
        `Your limit (${cue}) is clear — the only ambiguity is whether it sounds personal.`,
        `O teu limite (${cue}) está claro — a única dúvida é se soa pessoal.`,
        `Seu limite (${cue}) está claro — a única dúvida é se soa pessoal.`,
        `Ta limite (${cue}) est claire — la seule ambiguïté est de savoir si cela paraît personnel.`,
        `Tu límite (${cue}) está claro — la única duda es si suena personal.`,
      ),
      angles: [
        {
          title: l('Taken cleanly as a practical limit', 'Entendido como limite prático', 'Entendido como limite prático', 'Compris comme une limite pratique', 'Entendido como límite práctico'),
          body: l(
            'They may appreciate the directness and read it simply as your schedule, budget, or bandwidth — nothing personal.',
            'Podem valorizar a clareza e ler apenas como uma questão de agenda, orçamento ou energia — nada pessoal.',
            'Podem valorizar a clareza e entender apenas como agenda, orçamento ou energia — nada pessoal.',
            'L’autre peut apprécier ta franchise et y voir simplement une question d’emploi du temps ou d’énergie.',
            'Pueden agradecer la claridad y leerlo simplemente como agenda, presupuesto o energía.',
          ),
        },
        {
          title: l('Sounding cooler than you feel', 'Soar mais frio do que sentes', 'Soar mais frio do que você sente', 'Paraître plus distant que tu ne le sens', 'Sonar más frío de lo que sientes'),
          body: l(
            'If you still care about the relationship or want another time, a standalone no won’t show that unless you name it.',
            'Se continuas a querer estar perto ou combinar outra altura, um não isolado não mostra isso sem o dizeres.',
            'Se você ainda quer manter a proximidade ou combinar outro dia, um não sozinho não mostra isso.',
            'Si tu tiens au lien ou veux proposer un autre moment, un non isolé ne le montre pas sans un mot de chaleur.',
            'Si sigues valorando el vínculo o quieres otro momento, un no a secas no lo muestra por sí solo.',
          ),
        },
      ],
    };
  }

  // Priority 4: Broad pull-back / hesitation
  if (retreatRe.test(s)) {
    const cue = formatCue(extractCue(s, retreatRe));
    const angles: ReadingAngle[] = [
      {
        title: l('Pulling out of the whole thing', 'Desistir de tudo', 'Desistir de tudo', 'Tout laisser tomber', 'Echarte atrás del todo'),
        body: l(
          `Phrasing like ${cue} can make them think you’re backing out of the entire plan or project, rather than hesitating over one specific part.`,
          `Expressões como ${cue} podem fazê-los achar que estás a desistir de todo o plano ou projecto, e não de um detalhe.`,
          `Expressões como ${cue} podem fazê-los achar que você está desistindo de tudo, e não apenas de uma parte.`,
          `Une formule comme ${cue} peut laisser croire que tu renonces à tout le projet, et pas seulement à un point précis.`,
          `Expresiones como ${cue} pueden hacer pensar que abandonas todo el plan, y no solo una parte concreta.`,
        ),
      },
      {
        title: l('Doubting them or the shared work', 'Duvidar do trabalho em conjunto', 'Duvidar do trabalho em conjunto', 'Douter du travail commun', 'Dudar del trabajo en común'),
        body: l(
          'Without the real reason named, a vague pull-back can sound like quiet dissatisfaction with the work or with them.',
          'Sem o verdadeiro motivo dito, um recuo vago pode soar a insatisfação silenciosa com o trabalho ou com a pessoa.',
          'Sem o motivo real na mensagem, um recuo vago pode soar como insatisfação com o trabalho ou com a pessoa.',
          'Sans la vraie raison, un recul flou peut passer pour une déception silencieuse envers le projet ou la personne.',
          'Sin nombrar el motivo real, dar marcha atrás de forma vaga puede sonar a descontento con el trabajo o con la persona.',
        ),
      },
    ];
    if (m.length > 10) {
      angles.push({
        title: l('Missing the real condition', 'Sem ver o verdadeiro motivo', 'Sem ver a condição real', 'Sans voir la vraie raison', 'Sin ver la condición real'),
        body: l(
          'They can’t see the personal boundary or fix you had in mind — only the hesitation on screen.',
          'Não conseguem ver o limite pessoal ou ajuste que tinhas em mente — apenas a hesitação no ecrã.',
          'Não dá para ver o limite pessoal ou ajuste que você tinha em mente — só a hesitação na tela.',
          'L’autre ne voit ni ta limite personnelle ni l’ajustement auquel tu penses — seulement le doute affiché.',
          'No pueden ver el límite personal o el cambio que tenías en mente — solo la duda en pantalla.',
        ),
      });
    }
    return {
      ...base,
      kind: 'retreat',
      cue,
      contradiction: contradictionFor('retreat'),
      headline: l(
        'A broad hesitation can sound like a full no.',
        'Uma hesitação vaga pode soar a um não definitivo.',
        'Uma hesitação vaga pode soar como um não definitivo.',
        'Une hésitation floue peut sonner comme un non complet.',
        'Una duda amplia puede sonar como un no rotundo.',
      ),
      angles,
    };
  }

  // Priority 5: Deferral / hedging
  if (deferralRe.test(s)) {
    const cue = formatCue(extractCue(s, deferralRe));
    return {
      ...base,
      kind: 'deferral',
      cue,
      contradiction: contradictionFor('deferral'),
      headline: l(
        `${cue} splits neatly into two opposite readings.`,
        `${cue} divide-se facilmente em duas leituras opostas.`,
        `${cue} se divide facilmente em duas leituras opostas.`,
        `${cue} se prête facilement à deux lectures opposées.`,
        `${cue} puede leerse de dos formas opuestas.`,
      ),
      angles: [
        {
          title: l('Keeping the time free for you', 'Guardar o tempo livre para ti', 'Guardar o horário livre para você', 'Garder ce créneau libre pour toi', 'Guardar el hueco libre para ti'),
          body: l(
            'They might hold the time open assuming you still want to meet once the day gets closer.',
            'Podem guardar esse horário livre, assumindo que ainda queres encontrar-te quando o dia chegar.',
            'Podem segurar esse horário livre, achando que você ainda quer se encontrar quando o dia chegar.',
            'L’autre peut bloquer ce créneau en pensant que tu as toujours envie qu’on se voie.',
            'Pueden dejar el hueco libre dando por hecho que sigues queriendo quedar cuando se acerque el día.',
          ),
        },
        {
          title: l('Making other plans instead', 'Fazer outros planos', 'Fazer outros planos', 'Prévoir autre chose', 'Hacer otros planes'),
          body: l(
            'Or they might read the openness as polite distance and book something else so they don’t feel pushy.',
            'Ou podem ler essa abertura como distância educada e marcar outra coisa para não parecerem insistentes.',
            'Ou podem ler essa abertura como um recuo educado e marcar outra coisa para não insistir.',
            'Ou bien y lire une prise de distance polie et organiser autre chose pour ne pas insister.',
            'O pueden leerlo como distancia educada y hacer otro plan para no sentirse insistentes.',
          ),
        },
      ],
    };
  }

  // Priority 6: Casual reassurance
  if (reassuranceRe.test(s)) {
    const cue = formatCue(extractCue(s, reassuranceRe));
    return {
      ...base,
      kind: 'reassurance',
      cue,
      contradiction: contradictionFor('reassurance'),
      headline: l(
        `Saying ${cue} often hides the part that still matters to you.`,
        `Dizer ${cue} esconde muitas vezes o que ainda te pesa.`,
        `Dizer ${cue} costuma esconder o que ainda importa para você.`,
        `Dire ${cue} cache souvent ce qui compte encore pour toi.`,
        `Decir ${cue} suele tapar lo que aún te importa.`,
      ),
      angles: [
        {
          title: l('Taken completely at face value', 'Levado totalmente à letra', 'Levado totalmente ao pé da letra', 'Pris au pied de la lettre', 'Tomado al pie de la letra'),
          body: l(
            'They may genuinely believe everything is settled and have no idea you felt hurt, stretched, or left out.',
            'Podem acreditar mesmo que está tudo resolvido e não fazer ideia de que ficaste magoada, sobrecarregada ou de fora.',
            'Podem acreditar de verdade que está tudo bem e nem imaginar que você ficou magoada, cansada ou de fora.',
            'L’autre peut sincèrement croire que tout est réglé, sans imaginer que tu t’es sentie blessée ou mise de côté.',
            'Pueden creer de verdad que todo está resuelto y no imaginar que te dolió o te sentiste aparte.',
          ),
        },
        {
          title: l('Subtly pulling back', 'Um afastamento subtil', 'Um afastamento sutil', 'Un léger retrait', 'Un alejamiento sutil'),
          body: l(
            'If your reply was shorter than usual, they might sense stiffness without knowing what went wrong.',
            'Se a resposta foi mais curta do que o normal, podem notar frieza sem perceberem o que correu mal.',
            'Se sua resposta foi mais curta que o normal, podem sentir distância sem saber o que aconteceu.',
            'Si ta réponse était plus brève que d’habitude, l’autre peut sentir une retenue sans savoir pourquoi.',
            'Si tu respuesta fue más breve de lo normal, pueden notar distancia sin saber qué pasó.',
          ),
        },
      ],
    };
  }

  // Priority 7: Public / blunt correction
  if (correctionRe.test(s)) {
    const cue = formatCue(extractCue(s, correctionRe));
    return {
      ...base,
      kind: 'correction',
      cue,
      headline: l(
        `A word like ${cue} can turn a factual fix into a personal sting.`,
        `Uma palavra como ${cue} pode transformar uma correcção num ataque pessoal.`,
        `Uma palavra como ${cue} pode transformar uma correção em crítica pessoal.`,
        `Un mot comme ${cue} peut transformer une correction factuelle en reproche personnel.`,
        `Una palabra como ${cue} puede convertir una corrección en un reproche personal.`,
      ),
      angles: [
        {
          title: l('Questioning their competence', 'Pôr em causa o trabalho deles', 'Questionar o trabalho da pessoa', 'Remettre en cause son travail', 'Cuestionar su trabajo'),
          body: l(
            `${cue} shifts focus from the detail you were fixing to whether they dropped the ball.`,
            `${cue} desvia o foco do pormenor para a ideia de que a pessoa falhou.`,
            `${cue} tira o foco do detalhe e faz parecer uma cobrança sobre a pessoa.`,
            `${cue} déplace l’attention du détail corrigé vers un reproche sur leur sérieux.`,
            `${cue} desvía el foco del dato hacia la idea de que la persona falló.`,
          ),
        },
        {
          title: l('Heavier in a group', 'Mais pesado em grupo', 'Mais pesado em grupo', 'Plus lourd devant d’autres', 'Más duro delante de otros'),
          body: l(
            'Even an accurate catch feels sharper on screen when other people are reading along.',
            'Mesmo uma correcção certa soa mais dura no ecrã quando há outras pessoas a ler.',
            'Mesmo uma correção certa soa mais dura na tela quando outras pessoas estão acompanhando.',
            'Même une correction juste paraît plus vive à l’écrit quand d’autres personnes lisent l’échange.',
            'Incluso una corrección acertada suena más cortante en pantalla cuando otras personas la leen.',
          ),
        },
      ],
    };
  }

  // Priority 8: Fix-it instead of listening
  if (fixItRe.test(s)) {
    const cue = formatCue(extractCue(s, fixItRe));
    return {
      ...base,
      kind: 'fixIt',
      cue,
      headline: l(
        `Jumping straight to ${cue} can sound different from offering company.`,
        `Saltar logo para ${cue} pode soar diferente de oferecer companhia.`,
        `Ir direto para ${cue} pode soar diferente de oferecer companhia.`,
        `Passer tout de suite à ${cue} ne sonne pas comme offrir ta présence.`,
        `Ir directo a ${cue} no siempre suena igual que acompañar.`,
      ),
      angles: [
        {
          title: l('Rushing past how they feel', 'Saltar por cima do que sentem', 'Pular o que a pessoa sente', 'Passer trop vite sur son ressenti', 'Saltarte cómo se siente'),
          body: l(
            'If they shared something raw just to be heard, jumping straight into edits or advice can feel like closing the moment.',
            'Se partilharam algo difícil só para serem ouvidos, passar logo para conselhos pode parecer pressa em fechar o assunto.',
            'Se a pessoa desabafou só para ser ouvida, ir direto para conselhos pode parecer pressa em encerrar o assunto.',
            'Si l’autre avait surtout besoin d’être écouté, passer tout de suite aux solutions peut donner l’impression de clore le sujet.',
            'Si te lo contó solo para desahogarse, pasar directo a soluciones puede parecer prisa por cerrar el tema.',
          ),
        },
        {
          title: l('Unasked-for critique', 'Crítica não pedida', 'Crítica sem pedido', 'Critique non demandée', 'Crítica no pedida'),
          body: l(
            'Stepping in to fix their draft or problem can accidentally read like you think they couldn’t handle it.',
            'Intervir logo para corrigir pode soar, sem querer, a achar que não conseguiriam resolver sozinhos.',
            'Entrar logo para consertar pode soar, sem querer, como achar que a pessoa não daria conta.',
            'Proposer de corriger tout de suite peut laisser croire, sans le vouloir, que l’autre ne s’en sort pas.',
            'Ofrecerte a arreglarlo enseguida puede dar a entender, sin querer, que crees que no puede hacerlo.',
          ),
        },
      ],
    };
  }

  // Priority 9: Enthusiastic permission (negation-safe)
  if (!negationGuardRe.test(s) && permissionYesRe.test(s)) {
    const cue = formatCue(extractCue(s, permissionYesRe));
    return {
      ...base,
      kind: 'permissionYes',
      cue,
      contradiction: contradictionFor('permissionYes'),
      headline: l(
        `Open permission (${cue}) can sound like an unlimited green light.`,
        `Uma autorização aberta (${cue}) pode soar a luz verde sem limites.`,
        `Uma autorização aberta (${cue}) pode soar como sinal verde sem limites.`,
        `Un accord large (${cue}) peut passer pour un feu vert sans limite.`,
        `Un permiso abierto (${cue}) puede sonar a luz verde sin límites.`,
      ),
      angles: [
        {
          title: l('Covering audiences or uses you didn’t picture', 'Abranger usos ou públicos que não imaginavas', 'Cobrir usos ou públicos que você não imaginava', 'Couvrir des usages ou publics imprévus', 'Abarcar usos o públicos que no imaginabas'),
          body: l(
            'They may assume your okay applies to posting publicly, forwarding to others, or borrowing without checking again.',
            'Podem assumir que a autorização vale para publicar em público, reenviar a outros ou usar sem confirmar.',
            'Podem achar que o seu sim vale para postar em público, encaminhar para outros ou usar sem perguntar.',
            'L’autre peut croire que ton accord vaut aussi pour un partage public, un transfert ou un nouvel usage.',
            'Pueden suponer que tu permiso también sirve para publicar en abierto, reenviar o usar sin preguntar.',
          ),
        },
        {
          title: l('No dividing line visible yet', 'Nenhuma fronteira visível ainda', 'Nenhum limite visível ainda', 'Aucune limite visible pour l’instant', 'Ningún límite visible todavía'),
          body: l(
            'Unless your limit sits in the same sentence, they have no signal for which parts are off-limits.',
            'Sem um limite na mesma frase, não têm sinal de que parte preferias manter reservada.',
            'Sem um limite na mesma frase, não há sinal de qual parte você preferia guardar.',
            'Sans limite nommée dans le même message, l’autre n’a aucun repère sur ce qui reste privé.',
            'Sin un límite en el mismo mensaje, no tienen señal de qué parte preferías mantener fuera.',
          ),
        },
      ],
    };
  }

  // Priority 10: Reflexive / broad yes (STRICTLY negation-safe!)
  if (!negationGuardRe.test(s) && broadYesRe.test(s)) {
    const cue = formatCue(extractCue(s, broadYesRe));
    return {
      ...base,
      kind: 'broadYes',
      cue,
      contradiction: contradictionFor('broadYes'),
      headline: l(
        `A warm, easy yes (${cue}) can stretch wider than the part you meant.`,
        `Um sim fácil (${cue}) pode esticar-se para além da parte que tinhas em mente.`,
        `Um sim fácil (${cue}) pode se estender além da parte que você tinha em mente.`,
        `Un oui facile (${cue}) peut s’étendre plus loin que ce que tu avais en tête.`,
        `Un sí rápido (${cue}) puede abarcar más de lo que tenías en mente.`,
      ),
      angles: [
        {
          title: l('Covering more than one piece', 'Abranger mais do que uma parte', 'Cobrir mais do que uma parte', 'Couvrir plus qu’un seul point', 'Abarcar más de una parte'),
          body: l(
            'They might take your yes to include extra costs, repeat favours, or a wider commitment than you pictured.',
            'Podem entender o teu sim como válido para custos extra, favores repetidos ou um compromisso mais amplo.',
            'Podem entender seu sim como válido para gastos extras, favores recorrentes ou um compromisso maior.',
            'L’autre peut entendre ton oui comme valable pour d’autres frais, des services répétés ou un engagement plus large.',
            'Pueden entender tu sí como válido para gastos extra, favores repetidos o un compromiso mayor.',
          ),
        },
        {
          title: l('Looking completely effortless', 'Parecer sem esforço nenhum', 'Parecer totalmente tranquilo', 'Paraître sans aucun effort', 'Parecer que no te cuesta nada'),
          body: l(
            'Because you kept it upbeat, they may not see your time, budget, or energy ceiling until you name it.',
            'Como mantiveste o tom leve, podem não ver o teu limite de tempo, orçamento ou energia até o dizeres.',
            'Como você manteve o tom leve, podem não perceber seu limite de tempo, orçamento ou energia até você falar.',
            'Comme le ton était léger, l’autre ne voit ni ta limite de temps, ni ton budget, ni ta fatigue tant que tu ne les nommes pas.',
            'Como mantuviste el tono ligero, pueden no ver tu límite de tiempo, presupuesto o energía hasta que lo nombres.',
          ),
        },
      ],
    };
  }

  // Priority 11: Quick laugh-off alone
  if (laughOffRe.test(s)) {
    return {
      ...base,
      kind: 'laughOff',
      cue: formatCue(s),
      headline: l(
        'A quick laugh over text hides whether it actually landed okay.',
        'Um riso rápido por mensagem esconde se caiu bem ou não.',
        'Uma risada rápida por mensagem esconde se pegou bem ou não.',
        'Un rire rapide par message cache si cela t’a vraiment convenu.',
        'Una risa rápida por mensaje oculta si de verdad te sentó bien.',
      ),
      angles: [
        {
          title: l('Green light to keep going', 'Sinal verde para continuar', 'Sinal verde para continuar', 'Feu vert pour continuer', 'Luz verde para seguir igual'),
          body: l(
            'They may read a laugh as genuine amusement and assume the joke or comment was totally welcome.',
            'Podem ler o riso como boa disposição genuína e assumir que a piada ou comentário não incomodou nada.',
            'Podem ler a risada como diversão de verdade e achar que a piada ou comentário foi super bem recebido.',
            'L’autre peut prendre ce rire au premier degré et penser que la blague ou la remarque ne t’a pas gênée.',
            'Pueden leer la risa como diversión genuina y asumir que la broma o el comentario no te molestó.',
          ),
        },
        {
          title: l('Smoothing over awkwardness', 'Disfarçar o embaraço', 'Disfarçar o constrangimento', 'Lisser un malaise', 'Suavizar la incomodidad'),
          body: l(
            'Or they might notice it was brief without knowing whether you were busy or quietly uncomfortable.',
            'Ou podem notar que foi curto, sem saber se estavas ocupada ou silenciosamente desconfortável.',
            'Ou podem notar que foi curto, sem saber se você estava ocupada ou quieta por desconforto.',
            'Ou sentir que c’était bref, sans savoir si tu étais occupée ou simplement mal à l’aise.',
            'O notar que fue breve, sin saber si estabas ocupada o incómoda en silencio.',
          ),
        },
      ],
    };
  }

  // Priority 12: Very short closed replies
  if (s.length <= 16) {
    return {
      ...base,
      kind: 'abrupt',
      cue: formatCue(s),
      headline: l(
        'Very short replies leave lots of room for guesswork.',
        'Respostas muito curtas deixam muito espaço para suposições.',
        'Respostas muito curtas deixam muito espaço para suposições.',
        'Un message très bref laisse beaucoup de place aux suppositions.',
        'Una respuesta muy breve deja mucho margen para suponer.',
      ),
      angles: [
        {
          title: l('Cooler or more final than you felt', 'Mais frio ou definitivo do que sentias', 'Mais frio ou definitivo do que você sentia', 'Plus sec ou définitif que tu ne le pensais', 'Más frío o tajante de lo que sentías'),
          body: l(
            'Without tone of voice, a one- or two-word text often lands firmer or more distant than intended.',
            'Sem tom de voz, uma resposta de uma ou duas palavras soa muitas vezes mais seca ou distante do que querias.',
            'Sem tom de voz, uma resposta de uma ou duas palavras costuma soar mais seca ou distante do que você queria.',
            'Sans le ton de la voix, une réponse d’un ou deux mots paraît souvent plus sèche ou distante que prévu.',
            'Sin el tono de voz, un mensaje de una o dos palabras suele sonar más seco o distante de lo previsto.',
          ),
        },
        {
          title: l('Just busy shorthand', 'Apenas pressa do momento', 'Só pressa do momento', 'Juste un message rapide', 'Solo prisa del momento'),
          body: l(
            'Or they may assume you were simply rushing and miss that anything is still on your mind.',
            'Ou podem assumir que estavas só com pressa e não notar que o assunto ainda te ocupa a cabeça.',
            'Ou podem achar que você só estava na correria e nem notar que algo ainda ficou na sua cabeça.',
            'Ou l’autre peut croire que tu étais simplement pressée et ne pas voir que quelque chose te reste sur le cœur.',
            'O pueden pensar que solo ibas con prisa y no notar que algo todavía te da vueltas.',
          ),
        },
      ],
    };
  }

  // Priority 13: Honest uncertainty — don't bluff with one generic boilerplate!
  const isQuestion = /[?¿]/.test(s);
  const isExclaim = /[!¡]/.test(s);
  const angles: ReadingAngle[] = isQuestion
    ? [
        {
          title: l('Heard as a genuine open question', 'Ouvido como pergunta genuína', 'Ouvido como pergunta genuína', 'Entendu comme une vraie question', 'Escuchado como pregunta abierta'),
          body: l(
            'They may take your question at face value and answer the logistics without sensing any tension behind it.',
            'Podem responder à pergunta literalmente, sem notar qualquer tensão por trás.',
            'Podem responder à pergunta de forma direta, sem perceber nenhuma tensão por trás.',
            'L’autre peut répondre littéralement à ta question sans sentir de tension cachée.',
            'Pueden responder a tu pregunta literalmente sin notar tensión detrás.',
          ),
        },
        {
          title: l('Heard as testing or hinting', 'Ouvido como indireta ou teste', 'Ouvido como indireta ou teste', 'Entendu comme un sous-entendu', 'Escuchado como indirecta o prueba'),
          body: l(
            'If a question is really carrying a preference or frustration, they may feel put on the spot without knowing what answer you hoped for.',
            'Se a pergunta leva uma preferência ou frustração escondida, podem sentir-se pressionados sem saber o que esperavas.',
            'Se a pergunta carrega uma preferência ou frustração escondida, podem se sentir testados sem saber o que você queria.',
            'Si la question porte une préférence ou une gêne implicite, l’autre peut se sentir testé sans savoir ce que tu attendais.',
            'Si la pregunta esconde una preferencia o molestia, pueden sentirse a prueba sin saber qué esperabas.',
          ),
        },
      ]
    : [
        {
          title: isExclaim
            ? l('Read with extra intensity', 'Lido com mais intensidade', 'Lido com mais intensidade', 'Lu avec plus d’intensité', 'Leído con más intensidad')
            : l('Read purely at face value', 'Lido apenas à letra', 'Lido apenas ao pé da letra', 'Lu strictement au premier degré', 'Leído estrictamente al pie de la letra'),
          body: isExclaim
            ? l(
                'Exclamation marks can signal genuine warmth — or heightened frustration depending on what happened just before.',
                'Pontos de exclamação podem soar a entusiasmo genuíno — ou a irritação, consoante o que aconteceu antes.',
                'Pontos de exclamação podem soar como entusiasmo — ou irritação, dependendo do que veio antes.',
                'Les points d’exclamation peuvent signaler de l’élan — ou de l’agacement selon le contexte juste avant.',
                'Las exclamaciones pueden sonar a entusiasmo — o a enfado según lo que pasó justo antes.',
              )
            : l(
                'Without vocal cues, they may take the words literally and miss any unspoken care, worry, or limit behind them.',
                'Sem tom de voz, podem levar as palavras à letra e não notar o cuidado, receio ou limite por trás.',
                'Sem tom de voz, podem levar as palavras ao pé da letra e não notar o cuidado, receio ou limite por trás.',
                'Sans intonation, l’autre peut prendre ces mots au pied de la lettre et manquer ce qui reste implicite.',
                'Sin tono de voz, pueden tomar las palabras al pie de la letra y perder el cuidado o límite implícito.',
              ),
        },
        {
          title: l('Read through the history between you', 'Lido à luz do vosso histórico', 'Lido pelo histórico entre vocês', 'Lu à travers votre historique', 'Leído según vuestro historial'),
          body: l(
            'Tone here depends heavily on what was happening right before you hit send — which text alone doesn’t show.',
            'O tom aqui depende muito do que aconteceu logo antes de enviares — algo que o texto sozinho não mostra.',
            'O tom aqui depende muito do que aconteceu logo antes de enviar — algo que o texto sozinho não mostra.',
            'Le ton dépend beaucoup de ce qui venait de se passer — ce que le message seul ne dit pas.',
            'El tono aquí depende mucho de lo que pasó justo antes de enviar — algo que el texto solo no muestra.',
          ),
        },
      ];

  return {
    ...base,
    kind: 'uncertain',
    cue: '',
    uncertain: true,
    headline: l(
      'This line depends on tone — I don’t want to guess how you meant it.',
      'Esta frase depende muito do tom — não quero adivinhar o que sentias.',
      'Essa frase depende muito do tom — não quero adivinhar como você quis dizer.',
      'Cette phrase dépend beaucoup du ton — je ne veux pas deviner à ta place.',
      'Esta frase depende mucho del tono — no quiero adivinar cómo la dijiste.',
    ),
    clarifyingQuestion: l(
      'Which was closer to how you felt when you sent it?',
      'O que se aproxima mais do que sentias quando a enviaste?',
      'O que chega mais perto do que você sentia quando enviou?',
      'Qu’est-ce qui ressemble le plus à ce que tu ressentais en l’envoyant ?',
      '¿Qué se acerca más a lo que sentías al enviarlo?',
    ),
    clarifyOptions: clarifierChoices(),
    angles,
  };
}

/**
 * Bridge a retreating earlier message (e.g. "yeah idk if we should submit this anymore")
 * with an affirmative-plus-condition intention (e.g. wanting to submit after removing
 * a private voicemail from Mum). Preserves every user detail without inventing facts.
 */
export function bridgeHesitationDraft(said: string, meant: string): { line: string; hint: string } | null {
  const prior = clean(said);
  const raw = clean(meant);
  if (!prior || !raw || respectsSpace(prior) || respectsSpace(raw) || sensitive(raw) || sensitive(prior)) return null;
  if (!retreatRe.test(prior)) return null;

  const polish = (text: string) => text
    .trim()
    .replace(/\bi\b/g, 'I')
    .replace(/(\p{L})'(\p{L})/gu, '$1’$2')
    .replace(/^(\p{Ll})/u, c => c.toUpperCase())
    .replace(/([^.!?…])$/u, '$1.');

  const enAffirm = raw.match(/^(?:i\s+(?:actually|really|still|do)\s+(?:want to|wanna|would like to)|i\s+(?:want to|wanna|would like to))\s+((?:submit|send|publish|release|post|do|finish|keep|join|go|make|share|move forward with|go ahead with)\b[^.!?;]+?)(?:\s+(?:after|once we|once i|as long as we|if we|without|except|just without|just after|once)\s+([^.!?;]+))?(?:[.!;]\s*(.*))?$/iu);
  if (enAffirm && !/\b(?:he|she|they)\s+(?:wants?|needs?|said|told|thinks?)\b/i.test(raw)) {
    const coreAction = enAffirm[1].trim().replace(/\s*,\s*just$/i, '');
    const conditionPart = enAffirm[2]?.trim() || '';
    const trailing = enAffirm[3]?.trim() || '';
    const inlineSplit = !conditionPart ? coreAction.match(/^(.+?)(?:,\s*(?:i\s+)?(?:just\s+)?(?:need to|want to|have to)|,\s*but\s+(?:i\s+)?(?:just\s+)?(?:need to|want to|have to|was thinking about))\s+(.+)$/iu) : null;
    if (conditionPart || inlineSplit || trailing) {
      const action = inlineSplit ? inlineSplit[1].trim() : coreAction;
      const cond = conditionPart || (inlineSplit ? inlineSplit[2].trim() : '');
      const opening = `I do want to ${action}.`;
      let bridge = '';
      if (cond) {
        const cleanCond = cond
          .replace(/^i\s+was\s+thinking\s+about\s+/i, '')
          .replace(/^(?:we\s+)?(?:remove|cut|take out|edit out|leave out)\b/i, m => m.replace(/^(?:we\s+)?/i, '').replace(/^remove/i, 'removing').replace(/^cut/i, 'cutting').replace(/^take out/i, 'taking out').replace(/^edit out/i, 'editing out').replace(/^leave out/i, 'leaving out'));
        bridge = `When I said that, I was thinking about ${cleanCond}.`;
      }
      const rest = trailing
        ? trailing
          .replace(/^(?:when i said that,?\s*)?(?:i was thinking about )/i, m => bridge ? '' : 'When I said that, ' + m)
          .replace(/^because\s+/i, '')
          .trim()
        : '';
      const restLine = rest ? (/^when i said that/i.test(rest) || bridge ? polish(rest) : `When I said that, ${rest[0].toLowerCase() + rest.slice(1).replace(/([^.!?…])$/u, '$1.')}`) : '';
      const line = [opening, bridge, restLine].filter(Boolean).join(' ').replace(/\s+/g, ' ').replace(/(\p{L})'(\p{L})/gu, '$1’$2');
      return {
        line,
        hint: l(
          'Bridges your earlier hesitation with what you actually want—check every detail before copying.',
          'Liga a tua hesitação anterior ao que queres de facto—confirma os pormenores antes de copiar.',
          'Liga sua hesitação anterior ao que você quer de fato—confira os detalhes antes de copiar.',
          'Relie ton hésitation de départ à ce que tu veux vraiment—vérifie chaque détail avant de copier.',
          'Conecta tu duda anterior con lo que realmente quieres—revisa cada detalle antes de copiar.',
        ),
      };
    }
  }

  const esAffirm = raw.match(/^(?:en realidad |sí )?quiero ((?:enviar|presentar|publicar|seguir|hacer|ir|compartir)[^.!?;]+?)(?:\s+(?:después de|tras|sin|solo si|si quitamos)\s+([^.!?;]+))?(?:[.!;]\s*(.*))?$/iu);
  if (esAffirm && (esAffirm[2] || esAffirm[3])) {
    const open = `Sí quiero ${esAffirm[1].trim()}.`;
    const cond = esAffirm[2] ? `Cuando dije eso, estaba pensando en ${esAffirm[2].trim()}.` : '';
    const tail = esAffirm[3] ? polish(esAffirm[3]) : '';
    return {
      line: [open, cond, tail].filter(Boolean).join(' '),
      hint: l('', '', '', '', 'Conecta tu duda anterior con lo que realmente quieres—revisa cada detalle antes de copiar.'),
    };
  }
  const frAffirm = raw.match(/^(?:en fait )?je veux (?:bien |vraiment )?((?:soumettre|envoyer|publier|continuer|faire|venir|partager)[^.!?;]+?)(?:\s+(?:après avoir|sans|une fois qu'on|si on retire)\s+([^.!?;]+))?(?:[.!;]\s*(.*))?$/iu);
  if (frAffirm && (frAffirm[2] || frAffirm[3])) {
    const open = `Je veux vraiment ${frAffirm[1].trim()}.`;
    const cond = frAffirm[2] ? `Quand j’ai dit ça, je pensais à ${frAffirm[2].trim()}.` : '';
    const tail = frAffirm[3] ? polish(frAffirm[3]) : '';
    return {
      line: [open, cond, tail].filter(Boolean).join(' '),
      hint: l('', '', '', 'Relie ton hésitation de départ à ce que tu veux vraiment—vérifie chaque détail avant de copier.', ''),
    };
  }
  const ptAffirm = raw.match(/^(?:na verdade )?(?:eu )?quero (?:mesmo |sim )?((?:enviar|submeter|publicar|continuar|fazer|ir|partilhar|compartilhar)[^.!?;]+?)(?:\s+(?:depois de|sem|assim que|se tirarmos)\s+([^.!?;]+))?(?:[.!;]\s*(.*))?$/iu);
  if (ptAffirm && (ptAffirm[2] || ptAffirm[3])) {
    const br = typeof document !== 'undefined' && document.documentElement.lang === 'pt-BR';
    const open = (br ? 'Eu quero sim ' : 'Quero mesmo ') + ptAffirm[1].trim() + '.';
    const cond = ptAffirm[2] ? (br ? `Quando falei aquilo, eu estava pensando em ${ptAffirm[2].trim()}.` : `Quando disse aquilo, estava a pensar em ${ptAffirm[2].trim()}.`) : '';
    const tail = ptAffirm[3] ? polish(ptAffirm[3]) : '';
    return {
      line: [open, cond, tail].filter(Boolean).join(' '),
      hint: l('', 'Liga a tua hesitação anterior ao que queres de facto—confirma os pormenores antes de copiar.', 'Liga sua hesitação anterior ao que você quer de fato—confira os detalhes antes de copiar.', '', ''),
    };
  }

  return null;
}

/**
 * Actively connect the user's selected sign lens to their reply draft.
 * Uses ONLY facts and feelings already present in `said`, `meant`, and `currentDraft`.
 */
export function signGuidedDraft(
  signIndex: number,
  said: string,
  meant: string,
  currentDraft: string,
): SignDraftSuggestion | null {
  if (!Number.isInteger(signIndex) || signIndex < 0 || signIndex > 11) return null;
  const draft = currentDraft.trim();
  const s = clean(said);
  const m = clean(meant);
  if (!draft || respectsSpace(s) || respectsSpace(m) || sensitive(s) || sensitive(m)) return null;

  const arch = getArchetypeByCore(signIndex);
  const signName = t(arch.core.name);
  const hasWarmLead = /(?:\b(?:love|care|close|closeness|enjoy|appreciate|grateful|thank|excited|happy for|glad|proud|mean(?:s|t) a lot|carinho|gosto|proxim|obrigad|adoro|j’aime|merci|proche|affection|cariño|cercan|gracias|me encanta)\b)/iu.test(draft);
  const hasJokeOwn = /(?:\b(?:joke|sharper|snarky|sarcas|piada|brincadeira|blague|pique|broma|cortante)\b)/iu.test(draft);
  const hasRevisitBridge = /^(?:i know i said|i said (?:it was|no worries|i was) fine|disse que|falei que|j’ai dit|dije que)/iu.test(draft);
  const lcFirst = (x: string) => x.startsWith('I ') || x.startsWith('I’') ? x : x.charAt(0).toLowerCase() + x.slice(1);

  // 1. Cool boundary + unspoken affection (e.g. Capricorn: "head home after dinner / sleep alone on Sundays")
  if ((coolBoundaryRe.test(s) || coolBoundaryRe.test(draft) || coolBoundaryRe.test(m)) && closenessIntentRe.test(m) && !hasWarmLead) {
    const lead = l(
      'I love spending time together and want us to stay close. ',
      'Gosto muito de estar contigo e quero que continuemos próximos. ',
      'Adoro estar com você e quero que a gente continue próximo. ',
      'J’aime vraiment nos moments ensemble et je tiens à notre proximité. ',
      'Me encanta pasar tiempo juntos y quiero que sigamos cerca. ',
    );
    return {
      signName,
      why: l(
        `${signName} lens: your boundary is clear—opening with why closeness matters ensures they hear your affection as well as the plan.`,
        `Lente de ${signName}: o limite está claro—começar pelo carinho garante que ouvem a proximidade além do plano.`,
        `Lente de ${signName}: seu limite está claro—começar pelo carinho garante que ouvem a proximidade além do plano.`,
        `Regard ${signName} : ta limite est claire—ouvrir sur ton attachement permet d’entendre le lien autant que le plan.`,
        `Mirada ${signName}: tu límite es claro—empezar por el cariño asegura que escuchen el afecto además del plan.`,
      ),
      line: lead + draft,
    };
  }

  // 2. Sarcastic prior message whose current draft doesn't yet own the edge
  if (isSarcasticMessage(s).hit && !hasJokeOwn) {
    const lead = l(
      'My joke came out sharper than I meant. ',
      'A minha piada saiu mais seca do que eu queria. ',
      'Minha brincadeira saiu mais atravessada do que eu queria. ',
      'Ma blague est sortie plus sèche que je ne voulais. ',
      'Mi broma salió más cortante de lo que quería. ',
    );
    return {
      signName,
      why: l(
        `${signName} lens: owning the dry joke in one short line clears defensiveness so your real ask lands cleanly.`,
        `Lente de ${signName}: assumir a ironia numa frase curta reduz a defensiva para que o pedido real chegue claro.`,
        `Lente de ${signName}: assumir a ironia em uma frase curta tira a defensiva para o pedido real chegar claro.`,
        `Regard ${signName} : reconnaître la pique en une phrase désamorce la défensive pour laisser passer ta vraie demande.`,
        `Mirada ${signName}: reconocer la broma en una frase baja la defensiva para que tu petición llegue clara.`,
      ),
      line: lead + draft,
    };
  }

  // 3. Reassuring signs (Cancer 3, Libra 6, Pisces 11) softening a real boundary or hurt
  if ([3, 6, 11].includes(signIndex)) {
    const softLead = /^(?:no worries(?: at all)?[!.,\s]+|it['’]s (?:totally )?fine[!.,\s]+|all good[!.,\s]+|sorry to bother(?: you)?[!.,\s]+|tudo bem[!.,\s]+|sem problema[!.,\s]+|pas de souci[!.,\s]+|no pasa nada[!.,\s]+)/iu;
    if (softLead.test(draft) && draft.replace(softLead, '').trim().length > 10) {
      const stripped = draft.replace(softLead, '').trim();
      const crisp = stripped.charAt(0).toUpperCase() + stripped.slice(1);
      return {
        signName,
        why: l(
          `${signName} lens: dropping the reflexive reassurance lets your actual boundary be heard the first time.`,
          `Lente de ${signName}: retirar o apaziguamento automático ajuda a que o teu limite seja ouvido à primeira.`,
          `Lente de ${signName}: tirar o “tudo bem” automático ajuda seu limite real a ser ouvido de primeira.`,
          `Regard ${signName} : retirer l’apaisement réflexe permet à ta vraie limite d’être entendue du premier coup.`,
          `Mirada ${signName}: quitar el apaciguamiento reflejo permite que tu límite real se escuche a la primera.`,
        ),
        line: crisp,
      };
    }
    if (reassuranceRe.test(s) && !hasRevisitBridge && /(?:hurt|disappoint|need|limit|prefer|mago|decepc|blessé|déçue|dolió)/iu.test(m)) {
      const bridge = l('I know I said it was fine earlier, but ', 'Sei que disse que estava tudo bem antes, mas ', 'Sei que falei que estava tudo bem antes, mas ', 'Je sais que j’ai dit que ça allait tout à l’heure, mais ', 'Sé que antes dije que no pasaba nada, pero ');
      return {
        signName,
        why: l(
          `${signName} lens: naming that you smoothed it over first makes it safe to bring up what actually mattered.`,
          `Lente de ${signName}: reconhecer que suavizaste antes abre espaço para dizer o que realmente importou.`,
          `Lente de ${signName}: reconhecer que suavizou antes abre espaço para dizer o que realmente importou.`,
          `Regard ${signName} : nommer que tu avais d’abord lissé les choses rend plus simple de dire ce qui compte.`,
          `Mirada ${signName}: nombrar que antes lo suavizaste abre espacio para decir lo que realmente importó.`,
        ),
        line: bridge + lcFirst(draft),
      };
    }
  }

  // 4. Warm shock ("I can't believe you did that." meant as gratitude)
  if (accusationRe.test(s) && warmIntentRe.test(m) && !angerIntentRe.test(m) && !/(?:best way|meant that|thank|obrigad|merci|gracias)/iu.test(draft)) {
    const lead = l('I meant that in the best way—', 'Disse aquilo da melhor forma—', 'Falei aquilo no melhor sentido—', 'Je voulais dire ça dans le meilleur sens—', 'Lo dije en el mejor sentido—');
    return {
      signName,
      why: l(
        `${signName} lens: adding one explicit cue of gratitude keeps your disbelief from being misread as frustration.`,
        `Lente de ${signName}: juntar um sinal claro de gratidão evita que o espanto seja lido como zanga.`,
        `Lente de ${signName}: colocar um sinal claro de gratidão evita que o espanto pareça bronca.`,
        `Regard ${signName} : ajouter une marque claire de gratitude évite que ta surprise soit lue comme un reproche.`,
        `Mirada ${signName}: añadir una señal clara de gratitud evita que tu sorpresa se lea como enfado.`,
      ),
      line: lead + lcFirst(draft),
    };
  }

  // 5. Practical / assertive signs (Capricorn 9, Virgo 5, Aquarius 10, Aries 0, Scorpio 7) setting a limit while still valuing the person
  if ([0, 5, 7, 9, 10].includes(signIndex) && !hasWarmLead && /\b(?:can['’]t|cannot|won['’]t|pass on|decline|don['’]t want|não posso|não consigo|ne peux pas|no puedo)\b/iu.test(draft) && /\b(?:appreciate|care|love|value|excited|happy for|grateful|enjoy|gosto|carinho|aprecio|tiens à|cariño)\b/iu.test(m)) {
    const warmOpen = l(
      'I really value our time together. ',
      'Valorizo muito o nosso tempo juntos. ',
      'Valorizo muito nosso tempo juntos. ',
      'Je tiens beaucoup à notre lien. ',
      'Valoro mucho nuestro tiempo juntos. ',
    );
    return {
      signName,
      why: l(
        `${signName} lens: your limit is crisp—adding one brief line of warmth keeps directness from sounding cold.`,
        `Lente de ${signName}: o teu limite está nítido—juntar uma frase curta de proximidade evita soar frio.`,
        `Lente de ${signName}: seu limite está nítido—colocar uma frase curta de carinho evita soar frio.`,
        `Regard ${signName} : ta limite est nette—une phrase chaleureuse évite que la franchise paraisse froide.`,
        `Mirada ${signName}: tu límite es nítido—añadir una frase breve de cercanía evita que suene frío.`,
      ),
      line: warmOpen + draft,
    };
  }

  // 6. Leo (4) / Ownership framing — keep confidence crisp without apologizing for taking credit
  if (signIndex === 4 && /\b(?:sorry to ask|desculpa pedir|desculpe pedir|pardon de demander|perdón por pedir)\b/iu.test(draft)) {
    const cleaned = draft.replace(/^(?:sorry to ask,?\s*but\s*|desculp[ae] pedir,?\s*mas\s*|pardon de demander,?\s*mais\s*|perdón por pedir,?\s*pero\s*)/iu, '');
    const crisp = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
    return {
      signName,
      why: l(
        `${signName} lens: you don’t need to apologize for owning your work—lead plainly with what you built.`,
        `Lente de ${signName}: não precisas de pedir desculpa por assumir o teu trabalho—começa directamente pelo que fizeste.`,
        `Lente de ${signName}: você não precisa pedir desculpa por assumir seu trabalho—vá direto ao que construiu.`,
        `Regard ${signName} : tu n’as pas à t’excuser de porter ton travail—commence simplement par ta contribution.`,
        `Mirada ${signName}: no hace falta disculparte por defender tu trabajo—empieza directamente por lo que hiciste.`,
      ),
      line: crisp,
    };
  }

  return null;
}
