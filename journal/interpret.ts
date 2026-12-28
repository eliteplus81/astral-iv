import { localText as l, respectsSpace } from './intent';
import { observe } from './context';
import { situationReading } from './perspective';
import { sensitive } from './message-roles';
import { getArchetypeByCore } from '../src/framework/zodiac';
import { getPoliteAmbiguityMirror } from '../src/framework/politeAmbiguity';
import { t } from '../src/locale';

export type InterpretationKind =
  | 'accusation'
  | 'sarcasm'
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
  heading: string;
  coreLine: string;
  exteriorLine: string;
  checkQuestion: string;
}

export interface MessageInterpretation {
  kind: InterpretationKind;
  cue: string;
  headline: string;
  disclaimer: string;
  angles: ReadingAngle[];
  uncertain: boolean;
  clarifyingQuestion: string;
  clarifyOptions: { id: Exclude<ToneClarifier, ''>; label: string }[];
  signBridge: SignBridge | null;
}

const clean = (s: string) => s.trim().replaceAll('’', "'").replace(/\s+/g, ' ');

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
const deferralRe = /(?<![\p{L}\p{N}])(?:play it by ear|we'll see|see how it goes|maybe next|whatever works|up to you|either works|either one|i'm easy|whenever works|we can figure it out|let's see|tanto faz|vamos vendo|logo se vê|vemos depois|como preferires|como você preferir|tanto me faz|comme tu veux|on verra|comme ça t'arrange|peu importe|quand tu veux|me da igual|ya veremos|como quieras|lo que te venga bien|a ver qué tal)(?![\p{L}\p{N}])/iu;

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
const broadYesRe = /^(?:(?:oh|hey|yeah|yes|yep|ok|okay|sim|sí|oui|vale|claro|bora|d'accord)[!,.\s]*)*(?:sure|yes|yeah|let's|i can(?!['’]t)\b|i'll|we can(?!['’]t)\b|count me in|i'm in|sounds great|sounds good|happy to|of course|i'll handle|i'll figure it out|posso\b|combinado|vamos|bora|claro|com certeza|pode ser|oui\b|je m'en occupe|je peux\b|ça marche|bien sûr|d'accord|cuenta conmigo|podemos|dale|por supuesto|lo dividimos|vale\b)/iu;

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
  const heading = l(
    `${coreName} inside → ${extName} on screen`,
    `${coreName} por dentro → ${extName} no ecrã`,
    `${coreName} por dentro → ${extName} na tela`,
    `${coreName} à l’intérieur → ${extName} à l’écran`,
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
  return { heading, coreLine, exteriorLine, checkQuestion };
}

export function interpretMessage(
  said: string,
  meant = '',
  signIndex = -1,
  toneOverride: ToneClarifier = '',
): MessageInterpretation | null {
  const s = clean(said);
  const m = clean(meant);
  if (!s || s.length < 2 || respectsSpace(s) || respectsSpace(m) || sensitive(s)) return null;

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
    uncertain: false,
    clarifyingQuestion: '',
    clarifyOptions: [] as { id: Exclude<ToneClarifier, ''>; label: string }[],
    signBridge,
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

  // Priority 1: Direct shock / accusation / heat
  if (accusationRe.test(s)) {
    const cue = formatCue(extractCue(s, accusationRe));
    return {
      ...base,
      kind: 'accusation',
      cue,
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
    if (m.length > 10 && /(?:miss|afraid|scared|sad|lose|losing|excited|happy for|disappoint|frustrat|hurt|saudade|medo|triste|feliz por|peur|triste|contente|déçue|miedo|feliz por|extrañ|perder)/iu.test(m)) {
      angles.push({
        title: l('Vulnerability hidden behind humour', 'Vulnerabilidade escondida na piada', 'Vulnerabilidade escondida no humor', 'Vulnérabilité cachée derrière l’humour', 'Vulnerabilidad detrás del humor'),
        body: l(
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

  // Priority 3: Explicit refusal / boundary (NEVER misclassified as broad yes!)
  if (refusalRe.test(s)) {
    const cue = formatCue(extractCue(s, refusalRe));
    return {
      ...base,
      kind: 'refusal',
      cue,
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
