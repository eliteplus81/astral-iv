import { localText as l, respectsSpace } from './intent';
import { observe } from './context';
import { situationReading } from './perspective';
import { sensitive } from './message-roles';
import { getArchetypeByCore } from '../src/framework/zodiac';
import { getPoliteAmbiguityMirror } from '../src/framework/politeAmbiguity';
import { t } from '../src/locale';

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
  kind: 'retreat' | 'deferral' | 'reassurance' | 'broadYes' | 'correction' | 'fixIt' | 'laughOff' | 'abrupt' | 'general';
  headline: string;
  disclaimer: string;
  angles: ReadingAngle[];
  signBridge: SignBridge | null;
}

const clean = (s: string) => s.trim().replaceAll('’', "'").replace(/\s+/g, ' ');

const retreatRe = /(?:\b(?:idk|i don't know|not sure|unsure|don't think|maybe we shouldn't|maybe we should skip|shouldn't do this|forget it|never ?mind|i'm good lol|skip it|call it off)\b|anymore\b|\b(?:não sei se|talvez não dev|deixa (?:pra|para) lá|esquece|melhor não)\b|\b(?:je (?:ne )?sais pas si|on devrait peut-être pas|laisse tomber|oublie|laisse faire)\b|\b(?:no sé si|quizá no deberíamos|mejor no|da igual|déjalo|olvídalo)\b)/iu;
const deferralRe = /(?:\b(?:play it by ear|we'll see|see how it goes|maybe next|whatever works|up to you|either works|either one|i'm easy|whenever works|we can figure it out|let's see)\b|\b(?:tanto faz|vamos vendo|logo se vê|vemos depois|como preferires|como você preferir|tanto me faz)\b|\b(?:comme tu veux|on verra|comme ça t'arrange|peu importe|quand tu veux)\b|\b(?:me da igual|ya veremos|como quieras|lo que te venga bien|vamos viendo|a ver qué tal)\b)/iu;
const reassuranceRe = /(?:\b(?:no worries|all good|it's fine|i'm fine|don't worry|no stress|no problem|no big deal|totally fine|totally get it|you're fine)\b|\b(?:sem problema|tudo bem|tranquil[oa]|não faz mal|não te preocupes|não se preocupe|tá tudo bem)\b|\b(?:pas de souci|t'inquiète|c'est rien|c'est pas grave|tout va bien|tkt)\b|\b(?:no pasa nada|no te preocupes|todo bien|tranqui|sin problema|no es nada)\b)/iu;
const broadYesRe = /^(?:(?:oh|hey|yeah|yes|yep|ok|okay|sim|sí|oui|vale|claro|bora|d'accord)[!,.\s]*)*(?:sure|yes|yeah|let's|i can|i'll|we can|count me in|i'm in|go ahead|sounds great|sounds good|use whichever|happy to|of course|i'll handle|i'll figure it out|posso|combinado|vamos|bora|claro|com certeza|pode ser|oui|je m'en occupe|je peux|ça marche|bien sûr|d'accord|cuenta conmigo|podemos|dale|por supuesto|lo dividimos|vale)\b/iu;
const correctionRe = /(?:\b(?:again|wrong version|already (?:sent|updated|fixed|told|said)|obviously|clearly|actually|finally|about time|as usual|must be nice)\b|\b(?:encore|mauvaise version|déjà (?:mis|envoyé|dit)|évidemment|comme d'hab)\b|\b(?:de novo|outra vez|mais uma vez|versão errada|como sempre|pelos vistos|até que enfim)\b|\b(?:otra vez|versión equivocada|ya lo había|obviamente|por fin|qué suerte)\b)/iu;
const fixItRe = /(?:\b(?:i can fix|let me fix|you should|why don't you|just do|i'll edit|i can edit|here's what to do|have you tried)\b|\b(?:posso (?:arrumar|corrigir|resolver)|devias |você devia |faz assim)\b|\b(?:je peux (?:corriger|régler|refaire)|tu devrais |il suffit de )\b|\b(?:puedo (?:arreglar|corregir)|deberías |haz esto)\b)/iu;
const laughOffRe = /^(?:(?:oh|ah|eh|well|pois|bon|bueno)[,\s]*)?(?:haha+|he+he+|lol+|lmao+|rs+|kkk+|ahaha+|jaja+|mdr+)(?:[\s,!.]*(?:fair|true|same|wow|ok|okay|sure|fine|classic|claro|vale|né|oui))?[!.\s?]*$/iu;

export function buildSignBridge(signIndex: number, said: string, meant: string): SignBridge | null {
  if (!Number.isInteger(signIndex) || signIndex < 0 || signIndex > 11) return null;
  const arch = getArchetypeByCore(signIndex);
  const mirror = getPoliteAmbiguityMirror(signIndex);
  const coreName = t(arch.core.name);
  const extName = t(arch.exterior.name);
  const balA = t(arch.internals[0].name);
  const balB = t(arch.internals[1].name);
  const scene = observe(meant || said, said);
  const specificCore = meant.trim() ? situationReading(scene, signIndex, 0) : '';
  const specificExt = meant.trim() ? situationReading(scene, signIndex, 3) : '';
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

export function interpretMessage(said: string, meant = '', signIndex = -1): MessageInterpretation | null {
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

  if (retreatRe.test(s)) {
    const angles: ReadingAngle[] = [
      {
        title: l('Pulling out of the whole thing', 'Desistir de tudo', 'Desistir de tudo', 'Tout laisser tomber', 'Echarte atrás del todo'),
        body: l(
          'They might hear you backing out of the entire plan or project, rather than hesitating over one specific part.',
          'Podem achar que estás a desistir de todo o plano ou projecto, e não apenas de um detalhe específico.',
          'Podem achar que você está desistindo do plano ou projeto inteiro, e não apenas de uma parte específica.',
          'L’autre peut croire que tu renonces à tout le projet ou au plan, et pas seulement à un point précis.',
          'Pueden pensar que te bajas de todo el plan o proyecto, y no solo de una parte concreta.',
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
      kind: 'retreat',
      headline: l(
        'A broad hesitation can sound like a full no.',
        'Uma hesitação vaga pode soar a um não definitivo.',
        'Uma hesitação vaga pode soar como um não definitivo.',
        'Une hésitation floue peut sonner comme un non complet.',
        'Una duda amplia puede sonar como un no rotundo.',
      ),
      disclaimer,
      angles,
      signBridge,
    };
  }

  if (deferralRe.test(s)) {
    return {
      kind: 'deferral',
      headline: l(
        'Open-ended phrasing splits neatly into two opposite readings.',
        'Uma frase em aberto divide-se facilmente em duas leituras opostas.',
        'Uma frase em aberto se divide facilmente em duas leituras opostas.',
        'Une formule ouverte se prête facilement à deux lectures opposées.',
        'Una frase abierta puede leerse de dos formas opuestas.',
      ),
      disclaimer,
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
      signBridge,
    };
  }

  if (reassuranceRe.test(s)) {
    return {
      kind: 'reassurance',
      headline: l(
        'Polite reassurance often hides the part that still matters to you.',
        'Uma resposta tranquilizadora esconde muitas vezes o que ainda te pesa.',
        'Uma resposta tranquilizadora costuma esconder o que ainda importa para você.',
        'Une réponse rassurante cache souvent ce qui compte encore pour toi.',
        'Una respuesta tranquilizadora suele tapar lo que aún te importa.',
      ),
      disclaimer,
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
      signBridge,
    };
  }

  if (correctionRe.test(s)) {
    return {
      kind: 'correction',
      headline: l(
        'A factual correction can land like a judgement when shorthand sneaks in.',
        'Uma correcção factual pode soar a julgamento quando entra um atalho mais duro.',
        'Uma correção factual pode soar como julgamento quando entra um tom mais seco.',
        'Une correction factuelle peut sonner comme un reproche quand le ton se durcit.',
        'Una corrección de datos puede sonar a reproche cuando se cuela un tono seco.',
      ),
      disclaimer,
      angles: [
        {
          title: l('Questioning their competence', 'Pôr em causa o trabalho deles', 'Questionar o trabalho da pessoa', 'Remettre en cause son travail', 'Cuestionar su trabajo'),
          body: l(
            'Words like “again” or “already” can shift attention from the detail you were fixing to whether they dropped the ball.',
            'Palavras como «outra vez» ou «já» desviam o foco do pormenor para a ideia de que a pessoa falhou.',
            'Palavras como “de novo” ou “já” tiram o foco do detalhe e fazem parecer uma cobrança sobre a pessoa.',
            'Des mots comme « encore » ou « déjà » déplacent l’attention du détail corrigé vers un reproche personnel.',
            'Palabras como «otra vez» o «ya» desvían el foco del dato hacia la idea de que la persona falló.',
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
      signBridge,
    };
  }

  if (fixItRe.test(s)) {
    return {
      kind: 'fixIt',
      headline: l(
        'Offering a quick fix can sound different from offering company.',
        'Oferecer uma solução rápida pode soar diferente de oferecer companhia.',
        'Oferecer uma solução rápida pode soar diferente de oferecer companhia.',
        'Proposer vite une solution ne sonne pas comme offrir sa présence.',
        'Ofrecer una solución rápida no siempre suena igual que acompañar.',
      ),
      disclaimer,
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
      signBridge,
    };
  }

  if (laughOffRe.test(s)) {
    return {
      kind: 'laughOff',
      headline: l(
        'A quick laugh over text hides whether it actually landed okay.',
        'Um riso rápido por mensagem esconde se caiu bem ou não.',
        'Uma risada rápida por mensagem esconde se pegou bem ou não.',
        'Un rire rapide par message cache si cela t’a vraiment convenu.',
        'Una risa rápida por mensaje oculta si de verdad te sentó bien.',
      ),
      disclaimer,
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
      signBridge,
    };
  }

  if (broadYesRe.test(s)) {
    return {
      kind: 'broadYes',
      headline: l(
        'A warm, easy yes can stretch wider than the part you meant.',
        'Um sim fácil pode esticar-se para além da parte que tinhas em mente.',
        'Um sim fácil pode se estender além da parte que você tinha em mente.',
        'Un oui facile peut s’étendre plus loin que ce que tu avais en tête.',
        'Un sí rápido puede abarcar más de lo que tenías en mente.',
      ),
      disclaimer,
      angles: [
        {
          title: l('Covering more than one piece', 'Abranger mais do que uma parte', 'Cobrir mais do que uma parte', 'Couvrir plus qu’un seul point', 'Abarcar más de una parte'),
          body: l(
            'They might take your yes to include extra costs, repeat favours, or a wider use than you pictured.',
            'Podem entender o teu sim como válido para custos extra, favores repetidos ou um uso mais amplo.',
            'Podem entender seu sim como válido para gastos extras, favores recorrentes ou um uso mais amplo.',
            'L’autre peut entendre ton oui comme valable pour d’autres frais, des services répétés ou un usage plus large.',
            'Pueden entender tu sí como válido para gastos extra, favores repetidos o un uso más amplio.',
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
      signBridge,
    };
  }

  if (s.length <= 18) {
    return {
      kind: 'abrupt',
      headline: l(
        'Very short replies leave lots of room for guesswork.',
        'Respostas muito curtas deixam muito espaço para suposições.',
        'Respostas muito curtas deixam muito espaço para suposições.',
        'Un message très bref laisse beaucoup de place aux suppositions.',
        'Una respuesta muy breve deja mucho margen para suponer.',
      ),
      disclaimer,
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
      signBridge,
    };
  }

  return {
    kind: 'general',
    headline: l(
      'On screen, the words arrive without the context in your head.',
      'No ecrã, as palavras chegam sem o contexto que tens na cabeça.',
      'Na tela, as palavras chegam sem o contexto que está na sua cabeça.',
      'À l’écran, tes mots arrivent sans tout le contexte que tu as en tête.',
      'En pantalla, tus palabras llegan sin el contexto que tienes en la cabeza.',
    ),
    disclaimer,
    angles: [
      {
        title: l('Read strictly at face value', 'Lido estritamente à letra', 'Lido exatamente ao pé da letra', 'Lu strictement au pied de la lettre', 'Leído estrictamente al pie de la letra'),
        body: l(
          'They only see this line, so they may treat it as your whole stance rather than a piece of a larger thought.',
          'Só vêem esta frase, por isso podem tomá-la como a tua posição inteira e não apenas parte do que pensas.',
          'Só veem essa frase, então podem encará-la como sua posição inteira e não só parte do que você pensa.',
          'L’autre ne voit que cette phrase et peut la prendre pour ta position complète plutôt qu’une partie de ta pensée.',
          'Solo ven esta frase, así que pueden tomarla como toda tu postura y no solo una parte de lo que piensas.',
        ),
      },
      {
        title: l('Filling in the missing “why”', 'Preencher o «porquê» que falta', 'Preencher o “porquê” que faltou', 'Imaginer le « pourquoi » manquant', 'Rellenar el «por qué» que falta'),
        body: l(
          'When the care, worry, or limit stays unspoken, people naturally guess a reason — and often guess the wrong one.',
          'Quando o cuidado, o receio ou o limite fica por dizer, é natural adivinhar um motivo — e muitas vezes o errado.',
          'Quando o cuidado, o receio ou o limite fica de fora, é natural tentar adivinhar o motivo — e muitas vezes errar.',
          'Quand le soin, l’inquiétude ou la limite reste implicite, on devine vite une raison — souvent la mauvaise.',
          'Cuando el cuidado, el miedo o el límite no se nombran, la otra persona suele imaginar un motivo — a menudo equivocado.',
        ),
      },
    ],
    signBridge,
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

  // English hesitation-to-clarification bridge
  const enAffirm = raw.match(/^(?:i\s+(?:actually|really|still|do)\s+(?:want to|wanna|would like to)|i\s+(?:want to|wanna|would like to))\s+((?:submit|send|publish|release|post|do|finish|keep|join|go|make|share|move forward with|go ahead with)\b[^.!?;]+?)(?:\s+(?:after|once we|once i|as long as we|if we|without|except|just without|just after|once)\s+([^.!?;]+))?(?:[.!;]\s*(.*))?$/iu);
  if (enAffirm && !/\b(?:he|she|they)\s+(?:wants?|needs?|said|told|thinks?)\b/i.test(raw)) {
    const coreAction = enAffirm[1].trim().replace(/\s*,\s*just$/i, '');
    const conditionPart = enAffirm[2]?.trim() || '';
    const trailing = enAffirm[3]?.trim() || '';
    // Also detect inline ", I just need to ..." or "but I need to ..."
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

  // Spanish / Portuguese / French hesitation bridge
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
