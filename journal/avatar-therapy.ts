import { t } from '../src/locale';
import { getArchetypeByCore } from '../src/framework/zodiac';
import { getPoliteAmbiguityMirror } from '../src/framework/politeAmbiguity';
import { messageDraft, repairOpening, toneOptions, withQuestion } from './reply';
import { unsafeRecipientDraft } from './message-roles';
import type { AppLocale, AvatarAction, AvatarReply } from './avatar-brain';

/** Compact 5-language tuple: [en, pt-PT (1945 + tu), pt-BR (você), fr (tu), es (tú)] */
export type L5 = readonly [string, string, string, string, string];

export type QuickTabId =
  | 'studio'
  | 'ground'
  | 'check'
  | 'draft'
  | 'bound'
  | 'repair'
  | 'decide'
  | 'rehearse'
  | 'pattern';

export function activeAppLocale(explicit?: AppLocale): AppLocale {
  if (explicit) return explicit;
  if (typeof document !== 'undefined') {
    const raw = (document.documentElement.lang || '').trim();
    if (raw === 'pt-PT' || raw === 'pt-BR' || raw === 'fr' || raw === 'es' || raw === 'en') return raw;
    if (raw.toLowerCase().startsWith('pt-br')) return 'pt-BR';
    if (raw.toLowerCase().startsWith('pt')) return 'pt-PT';
    if (raw.toLowerCase().startsWith('fr')) return 'fr';
    if (raw.toLowerCase().startsWith('es')) return 'es';
  }
  return 'en';
}

const LOCALE_IDX: Record<AppLocale, 0 | 1 | 2 | 3 | 4> = {
  en: 0,
  'pt-PT': 1,
  'pt-BR': 2,
  fr: 3,
  es: 4,
};

export function L(tuple: L5, locale?: AppLocale): string {
  return tuple[LOCALE_IDX[activeAppLocale(locale)]];
}

const SIGN_SLUGS = [
  'aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo',
  'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces',
] as const;

export type SessionDeckCard = {
  id: QuickTabId;
  run: string;
  aura: 'garden' | 'iris' | 'rose' | 'lagoon';
  title: L5;
  sub: L5;
  icon: string;
};

/** 8 sculpted 3D swipeable cards powering the clutter-free In-Bubble Therapy Deck (zero emojis, 5 languages). */
export const STUDIO_DECK: readonly SessionDeckCard[] = [
  {
    id: 'ground',
    run: 'tx:ground:0',
    aura: 'garden',
    title: ['30-sec Breath', 'Respirar 30s', 'Respirar 30s', 'Pause 30 s', 'Pausa 30 s'],
    sub: [
      '4 steps · Calm urgency before texting',
      '4 passos · Acalmar antes de responder',
      '4 passos · Acalmar antes de responder',
      '4 étapes · Apaiser l’urgence avant d’écrire',
      '4 pasos · Calmar la urgencia antes de escribir',
    ],
    icon: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"><circle cx="12" cy="12" r="8.2" fill="currentColor" fill-opacity=".14" stroke-opacity=".45"/><circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2.2M12 19v2.2M2.8 12H5M19 12h2.2"/></svg>',
  },
  {
    id: 'check',
    run: 'tx:check:0',
    aura: 'iris',
    title: ['Do I need to reply?', 'Preciso de responder?', 'Preciso responder?', 'Dois-je répondre ?', '¿Tengo que responder?'],
    sub: [
      '2 steps · Test whether pausing is healthier',
      '2 passos · Ver se pausar é mais saudável',
      '2 passos · Ver se pausar é mais saudável',
      '2 étapes · Vérifier si le silence est plus sain',
      '2 pasos · Ver si pausar es más sano',
    ],
    icon: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12a7.5 7.5 0 1 1 2.7 5.8L4 19l1-3.2A7.4 7.4 0 0 1 4.5 12Z" fill="currentColor" fill-opacity=".14"/><path d="M10 9.5v5M14 9.5v5"/></svg>',
  },
  {
    id: 'draft',
    run: 'tx:draft:0',
    aura: 'rose',
    title: ['Clarify a message', 'Clarificar mensagem', 'Clarificar mensagem', 'Clarifier un message', 'Aclarar un mensaje'],
    sub: [
      'Private editor · Rewrite notes & adjust tone',
      'Editor · Reescrever notas e ajustar o tom',
      'Editor · Reescrever notas e ajustar o tom',
      'Éditeur · Reformuler tes notes et doser le ton',
      'Editor · Reescribir notas y ajustar el tono',
    ],
    icon: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4.5L19 9.5a2.1 2.1 0 0 0-3-3L5.5 17 4 20Z" fill="currentColor" fill-opacity=".16"/><path d="M13.5 7.5l3 3M13 20h7"/></svg>',
  },
  {
    id: 'bound',
    run: 'tx:bound:0',
    aura: 'lagoon',
    title: ['Set a boundary', 'Pôr um limite', 'Impor um limite', 'Poser une limite', 'Poner un límite'],
    sub: [
      '2 steps · Clean script + refusal backup',
      '2 passos · Frase limpa + plano de reserva',
      '2 passos · Frase limpa + plano reserva',
      '2 étapes · Phrase nette + plan B en cas de refus',
      '2 pasos · Frase clara + respaldo propio',
    ],
    icon: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5 5 6.5v5.2c0 4.5 3 7.6 7 8.8 4-1.2 7-4.3 7-8.8V6.5l-7-3Z" fill="currentColor" fill-opacity=".15"/><path d="M9 12h6"/></svg>',
  },
  {
    id: 'repair',
    run: 'tx:repair:0',
    aura: 'rose',
    title: ['Repair trust', 'Reparar confiança', 'Reparar confiança', 'Réparer la confiance', 'Reparar confianza'],
    sub: [
      '3 steps · Own harm or respect their space',
      '3 passos · Assumir o erro ou dar espaço',
      '3 passos · Assumir o erro ou dar espaço',
      '3 étapes · Réparer sans excuses ou laisser l’espace',
      '3 pasos · Asumir sin excusas o dar espacio',
    ],
    icon: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 14.5C6.2 9.6 9.2 7.5 12 7.5C14.8 7.5 17.8 9.6 19.5 14.5" fill="currentColor" fill-opacity=".14"/><path d="M5.5 16.5H18.5"/><path d="M9 11.8L12 15.2L15 11.8"/></svg>',
  },
  {
    id: 'decide',
    run: 'tx:decide:0',
    aura: 'iris',
    title: ['Untangle a choice', 'Destrinçar escolha', 'Desembaraçar escolha', 'Démêler un choix', 'Aclarar decisión'],
    sub: [
      '3 steps · Weigh real limits & lock a backup',
      '3 passos · Pesar limites reais e plano B',
      '3 passos · Pesar limites reais e plano B',
      '3 étapes · Peser tes vraies limites + plan B',
      '3 pasos · Pesar límites reales y respaldo',
    ],
    icon: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.2" fill="currentColor" fill-opacity=".14"/><path d="m15.5 8.5-2.2 5.2-5.2 2.2 2.2-5.2 5.2-2.2Z"/></svg>',
  },
  {
    id: 'rehearse',
    run: 'tx:rehearse:0',
    aura: 'garden',
    title: ['30-sec rehearsals', 'Ensaios de 30s', 'Ensaios de 30s', 'Mises en situation', 'Ensayos de 30 s'],
    sub: [
      '5 cases · Practice tough chats safely first',
      '5 casos · Treinar conversas difíceis antes',
      '5 casos · Treinar conversas difíceis antes',
      '5 cas · T’entraîner sans risque avant d’envoyer',
      '5 casos · Practicar sin riesgo antes de enviar',
    ],
    icon: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="14" rx="4" fill="currentColor" fill-opacity=".14"/><polygon points="10,9 16,12 10,15" fill="currentColor" fill-opacity=".85" stroke="none"/></svg>',
  },
  {
    id: 'pattern',
    run: 'tx:pattern:0',
    aura: 'lagoon',
    title: ['12 patterns', '12 padrões', '12 padrões', '12 schémas', '12 patrones'],
    sub: [
      'Tone mirrors · What you meant vs. how it reads',
      'Espelhos · O que quiseste dizer vs. como soa',
      'Espelhos · O que você quis dizer vs. como soa',
      'Miroirs · Ton intention vs ce qui est lu dehors',
      'Espejos · Tu intención vs. cómo se lee fuera',
    ],
    icon: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"><circle cx="9.2" cy="12" r="5.5" fill="currentColor" fill-opacity=".14"/><circle cx="14.8" cy="12" r="5.5"/></svg>',
  },
];

// ── Shared Compact UI Labels (all 5 hand-selected languages) ──
export const STUDIO_UI = {
  tabs: {
    studio: ['Studio', 'Estúdio', 'Estúdio', 'Studio', 'Estudio'] as L5,
    ground: ['Breathe', 'Respirar', 'Respirar', 'Respirer', 'Respirar'] as L5,
    check: ['Reply?', 'Responder?', 'Responder?', 'Répondre ?', '¿Responder?'] as L5,
    draft: ['Draft', 'Rascunho', 'Rascunho', 'Brouillon', 'Borrador'] as L5,
    bound: ['Say no', 'Dizer não', 'Dizer não', 'Dire non', 'Decir no'] as L5,
    repair: ['Repair', 'Reparar', 'Reparar', 'Réparer', 'Reparar'] as L5,
    decide: ['Decide', 'Decidir', 'Decidir', 'Décider', 'Decidir'] as L5,
    rehearse: ['Practice', 'Praticar', 'Praticar', 'Pratiquer', 'Practicar'] as L5,
    pattern: ['Patterns', 'Padrões', 'Padrões', 'Schémas', 'Patrones'] as L5,
  },
  backToDeck: ['Sessions', 'Sessões', 'Sessões', 'Séances', 'Sesiones'] as L5,
  swipeHint: ['Swipe cards · tap to begin', 'Desliza · toca para começar', 'Deslize · toque para começar', 'Glisse · touche pour ouvrir', 'Desliza · toca para abrir'] as L5,
  whyLabel: ['Why:', 'Porquê:', 'Por quê:', 'Pourquoi :', 'Por qué:'] as L5,
  howLabel: ['How it works:', 'Como funciona:', 'Como funciona:', 'Fonctionnement :', 'Cómo funciona:'] as L5,
  fallbackLabel: ['Next you control:', 'O que controlas:', 'O que você controla:', 'Ce que tu contrôles :', 'Lo que tú controlas:'] as L5,
  studioSub: ['Guided communication studio', 'Estúdio de comunicação guiada', 'Estúdio de comunicação guiada', 'Studio de communication guidée', 'Estudio de comunicación guiada'] as L5,
  copyShort: ['Copy', 'Copiar', 'Copiar', 'Copier', 'Copiar'] as L5,
  copiedShort: ['Copied', 'Copiado', 'Copiado', 'Copié', 'Copiado'] as L5,
  listenShort: ['Listen', 'Ouvir', 'Ouvir', 'Écouter', 'Escuchar'] as L5,
  segBase: ['Base', 'Base', 'Base', 'Base', 'Base'] as L5,
  segSoft: ['Soft', 'Suave', 'Suave', 'Doux', 'Suave'] as L5,
  segFirm: ['Firm', 'Firme', 'Firme', 'Ferme', 'Firme'] as L5,
  segAsk: ['+Ask', '+Perg.', '+Perg.', '+Quest.', '+Preg.'] as L5,
  toneExplain: {
    base: [
      'Base · Keeps every detail and limit you stated, written plainly in first person.',
      'Base · Mantém todos os detalhes e limites que indicaste, de forma clara na primeira pessoa.',
      'Base · Mantém cada detalhe e limite que você indicou, de forma clara em primeira pessoa.',
      'Base · Garde chaque détail et limite que tu as donnés, simplement à la 1re personne.',
      'Base · Conserva cada detalle y límite que diste, de forma clara en primera persona.',
    ] as L5,
    soft: [
      'Soft · Adds a warm opening to lower defensiveness while keeping your actual boundary unchanged.',
      'Suave · Junta uma abertura cordial para reduzir a defensiva sem mudar o teu limite real.',
      'Suave · Adiciona uma abertura cordial para reduzir a defensiva sem mudar seu limite real.',
      'Doux · Ajoute une ouverture chaleureuse pour apaiser sans changer ta limite réelle.',
      'Suave · Añade una apertura cálida para bajar la defensiva sin cambiar tu límite real.',
    ] as L5,
    firm: [
      'Firm · Cuts extra apologies and filler words so your boundary lands cleanly on the first read.',
      'Firme · Retira desculpas a mais e rodeios para o teu limite ficar nítido à primeira leitura.',
      'Firme · Corta desculpas extras e rodeios para seu limite ficar nítido na primeira leitura.',
      'Ferme · Coupe les excuses superflues pour que ta limite passe nettement dès la 1re lecture.',
      'Firme · Quita disculpas de más y rodeos para que tu límite quede claro a la primera.',
    ] as L5,
    ask: [
      'Ask · Adds one calm closing question so the next move sits cleanly on their side.',
      'Perg. · Junta uma pergunta final calma para deixar o passo seguinte limpo do lado deles.',
      'Perg. · Adiciona uma pergunta final calma para deixar o próximo passo com eles.',
      'Quest. · Ajoute une question finale calme pour leur passer la balle clairement.',
      'Preg. · Añade una pregunta final serena para dejar el siguiente paso de su lado.',
    ] as L5,
  },
  copyDraft: ['Copy draft', 'Copiar rascunho', 'Copiar rascunho', 'Copier le brouillon', 'Copiar borrador'] as L5,
  copied: ['Copied! Read it once calmly before sending.', 'Copiado! Lê-o uma vez com calma antes de enviares.', 'Copiado! Leia uma vez com calma antes de enviar.', 'Copié ! Relis-le une fois calmement avant d’envoyer.', '¡Copiado! Léelo una vez con calma antes de enviarlo.'] as L5,
  readAloud: ['Read aloud', 'Ler em voz alta', 'Ler em voz alta', 'Lire à voix haute', 'Leer en voz alta'] as L5,
  softer: ['Softer tone', 'Tom mais suave', 'Tom mais suave', 'Ton plus doux', 'Tono más suave'] as L5,
  firmer: ['Shorter & firmer', 'Mais curto e firme', 'Mais curto e firme', 'Plus court et ferme', 'Más corto y firme'] as L5,
  addQuestion: ['End with a question', 'Terminar com pergunta', 'Terminar com pergunta', 'Finir par une question', 'Cerrar con pregunta'] as L5,
  ownDig: ['Own a dig / repair', 'Assumir a farpa', 'Assumir a indireta', 'Reconnaître une pique', 'Asumir la pulla'] as L5,
  resetDraft: ['Original version', 'Versão original', 'Versão original', 'Version d’origine', 'Versión original'] as L5,
  studioMenu: ['All sessions', 'Todas as sessões', 'Todas as sessões', 'Toutes les séances', 'Todas las sesiones'] as L5,
  thisPage: ['About this page', 'Sobre esta página', 'Sobre esta página', 'Sur cette page', 'Sobre esta página'] as L5,
  donePause: ['Done for now', 'Fico por aqui', 'Fechar por agora', 'C’est bon pour ce soir', 'Listo por ahora'] as L5,
  editHint: ['Editable draft message', 'Rascunho editável', 'Rascunho editável', 'Brouillon modifiable', 'Borrador editable'] as L5,
  openFullDrafter: ['Open page editor', 'Abrir editor da página', 'Abrir editor da página', 'Ouvrir l’éditeur complet', 'Abrir editor completo'] as L5,
  privateBadge: ['Private plan · Not to send', 'Plano privado · Não enviar', 'Plano privado · Não enviar', 'Plan privé · Ne pas envoyer', 'Plan privado · No enviar'] as L5,
  draftBadge: ['Editable draft', 'Rascunho editável', 'Rascunho editável', 'Brouillon modifiable', 'Borrador editable'] as L5,
  placeholder: [
    'Paste notes, a birthday, or ask…',
    'Notas, aniversário ou pergunta…',
    'Notas, aniversário ou pergunta…',
    'Notes, date ou question…',
    'Notas, cumpleaños o pregunta…',
  ] as L5,
};

function draftControls(loc?: AppLocale, extra: AvatarAction[] = []): AvatarAction[] {
  return [
    { label: L(STUDIO_UI.copyDraft, loc), run: 'act:copy-inline-draft', primary: true },
    { label: L(STUDIO_UI.softer, loc), run: 'tx:draft:soft' },
    { label: L(STUDIO_UI.firmer, loc), run: 'tx:draft:firm' },
    { label: L(STUDIO_UI.readAloud, loc), run: 'act:read-inline-draft' },
    ...extra,
  ];
}

function quickDraftActions(loc?: AppLocale, extra: AvatarAction[] = []): AvatarAction[] {
  return [
    { label: L(STUDIO_UI.copyDraft, loc), run: 'act:copy-inline-draft', primary: true },
    { label: L(STUDIO_UI.readAloud, loc), run: 'act:read-inline-draft' },
    ...extra,
  ];
}

// ── Studio Home Menu (`tx:menu`) ──
export function getTherapyStudioMenu(name: string, loc?: AppLocale): AvatarReply {
  const safeName = name || 'Vesper';
  return {
    showDeck: true,
    stage: L([
      'Guided Studio · Choose a session or type freely',
      'Estúdio Guiado · Escolhe uma sessão ou escreve',
      'Estúdio Guiado · Escolha uma sessão ou escreva',
      'Studio Guidé · Choisis une séance ou écris',
      'Estudio Guiado · Elige una sesión o escribe',
    ], loc),
    text: L([
      `I’m ${safeName}. Whenever a text or conversation feels tangled, we work through it step by step right here—so you always know whether to pause, what to say, and what you still control.`,
      `Sou ${safeName}. Sempre que uma mensagem ou conversa parece emaranhada, trabalhamos nela passo a passo aqui—para saberes sempre se deves pausar, o que dizer e o que controlas.`,
      `Sou ${safeName}. Sempre que uma mensagem ou conversa parece embolada, trabalhamos nela passo a passo aqui—para você saber se deve pausar, o que dizer e o que continua sob seu controle.`,
      `Je suis ${safeName}. Dès qu’un message ou une discussion pèse, on avance ensemble étape par étape ici—pour savoir s’il faut faire pause, quoi dire et ce que tu contrôles encore.`,
      `Soy ${safeName}. Cuando un mensaje o conversación te pesa, lo trabajamos paso a paso aquí—para saber siempre si conviene pausar, qué decir y qué sigue bajo tu control.`,
    ], loc),
    why: L([
      'Swipe the 8 guided cards above to start an exercise right here, or type a rough note, birthday, or question below. Every step is hand-written and stays privately on your device.',
      'Desliza os 8 cartões acima para começar um exercício aqui dentro, ou escreve uma nota solta, um aniversário ou uma pergunta abaixo. Cada passo é escrito à mão e fica em privado no teu dispositivo.',
      'Deslize os 8 cartões acima para começar um exercício aqui dentro, ou escreva uma nota solta, aniversário ou pergunta abaixo. Cada passo é escrito à mão e fica em privado no seu aparelho.',
      'Glisse les 8 cartes ci-dessus pour lancer un exercice ici, ou tape une note en vrac, une date ou une question ci-dessous. Chaque étape est écrite à la main et reste en privé sur ton appareil.',
      'Desliza las 8 tarjetas de arriba para abrir un ejercicio aquí dentro, o escribe notas sueltas, un cumpleaños o una pregunta abajo. Cada paso está escrito a mano y se queda en privado en tu dispositivo.',
    ], loc),
    actions: [
      { label: L(['30-sec grounding breath', 'Pausa de 30s para respirar', 'Pausa de 30s para respirar', 'Pause calme de 30 s', 'Pausa de 30 s para respirar'], loc), run: 'tx:ground:0', primary: true },
      { label: L(['Do I need to reply?', 'Preciso mesmo de responder?', 'Preciso mesmo responder?', 'Dois-je répondre ?', '¿Tengo que responder?'], loc), run: 'tx:check:0' },
      { label: L(['Draft a clearer message', 'Escrever mensagem clara', 'Escrever mensagem clara', 'Clarifier mon message', 'Redactar un mensaje claro'], loc), run: 'tx:draft:0' },
      { label: L(['Say no / set a boundary', 'Dizer não / pôr um limite', 'Dizer não / impor limite', 'Dire non / poser une limite', 'Decir no / poner un límite'], loc), run: 'tx:bound:0' },
      { label: L(['Repair trust calmly', 'Reparar confiança', 'Reparar confiança', 'Réparer la confiance', 'Reparar la confianza'], loc), run: 'tx:repair:0' },
      { label: L(['Untangle a hard choice', 'Destrinçar uma escolha', 'Desembaraçar uma escolha', 'Démêler un choix difficile', 'Aclarar una decisión'], loc), run: 'tx:decide:0' },
      { label: L(['30-sec rehearsals', 'Ensaios de 30 segundos', 'Ensaios de 30 segundos', 'Mises en situation (30 s)', 'Ensayos de 30 segundos'], loc), run: 'tx:rehearse:0' },
      { label: L(['12 communication patterns', '12 padrões de comunicação', '12 padrões de comunicação', '12 schémas relationnels', '12 patrones de comunicación'], loc), run: 'tx:pattern:0' },
    ],
  };
}

// ── MODULE 1: Somatic Grounding & Spiral Reset (`tx:ground:*`) ──
function runGrounding(step: string, loc?: AppLocale): AvatarReply {
  if (step === '1') {
    return {
      tourStep: 2,
      tourTotal: 4,
      stage: L([
        'Grounding · Step 2 of 4 · Physical Anchor',
        'Acalmar · Passo 2 de 4 · Âncora Física',
        'Acalmar · Passo 2 de 4 · Âncora Física',
        'Ancrage · Étape 2 sur 4 · Corps au présent',
        'Calma · Paso 2 de 4 · Anclaje Físico',
      ], loc),
      text: L([
        'Anchor your body first: press both feet flat on the floor, rest your hands off the keyboard, and spot 3 steady objects in the room.',
        'Ancora primeiro o corpo: assenta os dois pés no chão, afasta as mãos do teclado e repara em 3 objectos firmes à tua volta.',
        'Ancore primeiro o corpo: apoie os dois pés no chão, solte as mãos do teclado e observe 3 objetos firmes à sua volta.',
        'Ancre d’abord ton corps : pose les deux pieds bien à plat au sol, éloigne tes mains du clavier et repère 3 objets stables autour de toi.',
        'Ancla primero el cuerpo: apoya ambos pies en el suelo, suelta el teclado y ubica 3 objetos firmes a tu alrededor.',
      ], loc),
      why: L([
        'Looking away from the screen and noticing the room around you gives you a steadier pause than re-reading a tense thread. Stepping out of the chat breaks the urge to fire off a defensive text. Next, we’ll separate raw facts from what anxiety is guessing.',
        'Desviar os olhos do ecrã e reparar na sala à tua volta dá uma pausa mais firme do que reler uma conversa tensa. Afastar as mãos do teclado trava o impulso de responder na defensiva. A seguir, separamos factos reais do que o receio imagina.',
        'Tirar os olhos da tela e reparar no ambiente à sua volta dá uma pausa mais firme do que reler uma conversa tensa. Soltar o teclado freia o impulso de mandar uma resposta defensiva. Em seguida, separamos fatos reais do que a ansiedade supõe.',
        'Détacher ton regard de l’écran et repérer la pièce autour de toi offre une pause plus stable que relire un fil tendu. Poser les mains freine l’envie d’envoyer un message défensif. Ensuite, on sépare les faits réels de ce que la peur imagine.',
        'Apartar la vista de la pantalla y notar la habitación a tu alrededor te da una pausa más firme que releer un chat tenso. Soltar el teclado frena el impulso de responder a la defensiva. Luego separaremos hechos reales de lo que supone la ansiedad.',
      ], loc),
      actions: [
        { label: L(['Next: Facts vs. story', 'Seguinte: Factos vs. história', 'Próximo: Fatos vs. história', 'Suivant : Faits vs scénario', 'Siguiente: Hechos vs. historia'], loc), run: 'tx:ground:2', primary: true },
        { label: L(['Skip to calm move', 'Ir para o próximo passo', 'Ir para o passo calmo', 'Passer au choix calme', 'Ir al paso calmado'], loc), run: 'tx:ground:3' },
        { label: L(['Restart 30s breath', 'Recomeçar 30s de respiração', 'Recomeçar 30s de respiração', 'Relancer les 30 s', 'Reiniciar 30 s'], loc), run: 'tx:ground:0' },
      ],
    };
  }
  if (step === '2') {
    return {
      tourStep: 3,
      tourTotal: 4,
      stage: L([
        'Grounding · Step 3 of 4 · Facts vs. Assumptions',
        'Acalmar · Passo 3 de 4 · Factos vs. Suposições',
        'Acalmar · Passo 3 de 4 · Fatos vs. Suposições',
        'Ancrage · Étape 3 sur 4 · Faits vs Scénario',
        'Calma · Paso 3 de 4 · Hechos vs. Suposiciones',
      ], loc),
      text: L([
        'Separate what is literally on the screen from the story fear is adding. Ask honestly: is someone waiting on a concrete time or plan—or are you texting just to quiet discomfort?',
        'Separa o que está literalmente no ecrã da história que o receio acrescenta. Pergunta-te com franqueza: há alguém à espera de uma hora ou plano concreto—ou vais escrever só para calar o desconforto?',
        'Separe o que está literalmente na tela da história que o medo acrescenta. Pergunte com sinceridade: alguém está esperando um horário ou plano concreto—ou você quer mandar mensagem só para aliviar o desconforto?',
        'Sépare ce qui est réellement écrit à l’écran du scénario que la peur ajoute. Demande-toi honnêtement : quelqu’un attend-il une heure ou un plan concret, ou écris-tu juste pour calmer ton malaise ?',
        'Separa lo que dice literalmente la pantalla de la historia que añade el miedo. Pregúntate con honestidad: ¿alguien espera una hora o un plan concreto, o escribes solo para calmar la incomodidad?',
      ], loc),
      why: L([
        'Under stress, the brain fills silence or short texts with the worst-case motive (“they’re upset with me”). Naming whether a real logistics item is pending immediately tells you whether a reply is actually needed or just an anxiety reflex.',
        'Sob tensão, a mente preenche silêncios ou respostas curtas com o pior cenário (“estão zangados comigo”). Confirmar se há algo prático pendente mostra logo se precisas mesmo de responder ou se é só ansiedade.',
        'Sob estresse, a mente preenche silêncio ou respostas curtas com o pior cenário (“estão bravos comigo”). Checar se há algo prático pendente mostra na hora se responder é necessário ou apenas reflexo de ansiedade.',
        'Sous tension, le cerveau comble le silence par le pire scénario (« on m’en veut »). Vérifier s’il y a vraiment un point concret en attente te montre aussitôt si une réponse est utile ou juste un réflexe anxieux.',
        'Bajo tensión, la mente llena el silencio con el peor escenario (“están enfadados conmigo”). Revisar si hay un dato práctico pendiente muestra al instante si responder hace falta o es solo reflejo ansioso.',
      ], loc),
      actions: [
        { label: L(['Waiting on a concrete plan', 'Há um plano concreto à espera', 'Há um plano concreto esperando', 'Quelqu’un attend un plan concret', 'Esperan un plan concreto'], loc), run: 'tx:check:plan', primary: true },
        { label: L(['Texting to quiet anxiety', 'Só para calar a ansiedade', 'Só para aliviar a ansiedade', 'J’écris juste par anxiété', 'Solo para calmar la ansiedad'], loc), run: 'tx:check:anxious' },
        { label: L(['Next: Pick one calm move', 'Seguinte: Escolher um passo', 'Próximo: Escolher um passo', 'Suivant : Choisir un geste calme', 'Siguiente: Elegir un paso'], loc), run: 'tx:ground:3' },
      ],
    };
  }
  if (step === '3') {
    return {
      tourStep: 4,
      tourTotal: 4,
      stage: L([
        'Grounding · Step 4 of 4 · Choose Your Next Move',
        'Acalmar · Passo 4 de 4 · Escolher o Próximo Passo',
        'Acalmar · Passo 4 de 4 · Escolher o Próximo Passo',
        'Ancrage · Étape 4 sur 4 · Choisir la Suite',
        'Calma · Paso 4 de 4 · Elegir tu Siguiente Paso',
      ], loc),
      text: L([
        'Your body is steadier and the facts are clearer. Now pick the single lightest action that matches your situation—you can draft a line, set a boundary, or leave the chat closed until morning.',
        'O corpo está mais sereno e os factos estão mais claros. Escolhe agora o único passo mais leve para o teu caso—podes redigir uma frase, pôr um limite ou deixar a conversa fechada até amanhã.',
        'Seu corpo está mais calmo e os fatos estão mais claros. Agora escolha o passo mais leve para o seu caso—você pode escrever uma frase, impor um limite ou deixar o chat fechado até amanhã.',
        'Ton corps est plus calme et les faits sont plus clairs. Choisis maintenant le geste le plus léger pour ta situation—écrire une ligne, poser une limite ou fermer la discussion jusqu’à demain.',
        'Tu cuerpo está más sereno y los hechos más claros. Elige ahora el paso más ligero para tu caso—puedes redactar una frase, poner un límite o dejar el chat cerrado hasta mañana.',
      ], loc),
      why: L([
        'Picking one deliberate move closes the overthinking loop. Choosing to pause until morning is just as valid and complete as sending a text.',
        'Escolher um único passo deliberado encerra o ciclo de ruminação. Decidir pausar até amanhã é tão válido e completo como enviar uma mensagem.',
        'Escolher um único passo consciente encerra o ciclo de ruminação. Decidir pausar até amanhã é tão válido e completo quanto mandar uma mensagem.',
        'Choisir un seul geste clair referme la boucle de rumination. Décider d’attendre demain est une réponse aussi complète et saine qu’envoyer un message.',
        'Elegir un solo paso consciente cierra el bucle mental. Decidir pausar hasta mañana es igual de válido y completo que enviar un mensaje.',
      ], loc),
      actions: [
        { label: L(['Do I need to reply?', 'Preciso de responder?', 'Preciso responder?', 'Dois-je répondre ?', '¿Tengo que responder?'], loc), run: 'tx:check:0', primary: true },
        { label: L(['Draft one calm line', 'Escrever uma frase calma', 'Escrever uma frase calma', 'Écrire une phrase calme', 'Escribir una frase calma'], loc), run: 'tx:draft:0' },
        { label: L(['Say no cleanly', 'Dizer não com clareza', 'Dizer não com clareza', 'Dire non clairement', 'Decir no con claridad'], loc), run: 'tx:bound:decline' },
        { label: L(['Pause for tonight', 'Pausar por esta noite', 'Pausar por hoje', 'Faire pause pour ce soir', 'Pausar por hoy'], loc), run: 'tx:check:wait' },
      ],
    };
  }
  // Step 0: 30s breathing ring
  return {
    tourStep: 1,
    tourTotal: 4,
    breathing: true,
    stage: L([
      'Grounding · Step 1 of 4 · 30-Second Reset',
      'Acalmar · Passo 1 de 4 · Pausa de 30 Segundos',
      'Acalmar · Passo 1 de 4 · Pausa de 30 Segundos',
      'Ancrage · Étape 1 sur 4 · Pause de 30 Secondes',
      'Calma · Paso 1 de 4 · Pausa de 30 Segundos',
    ], loc),
    text: L([
      'Follow the ring above for thirty slow seconds—drop your shoulders and unclench your jaw. Urgency in your chest does not mean anyone needs a reply this minute.',
      'Segue o anel acima durante trinta segundos sem pressa—baixa os ombros e descontrai o maxilar. A urgência no peito não significa que alguém precise de resposta neste instante.',
      'Acompanhe o anel acima por trinta segundos sem pressa—solte os ombros e relaxe o maxilar. A urgência no peito não significa que alguém precise de resposta neste minuto.',
      'Suis le cercle ci-dessus pendant trente secondes lentes—relâche tes épaules et desserre la mâchoire. L’urgence dans ta poitrine ne veut pas dire que quelqu’un attend une réponse à la minute.',
      'Sigue el círculo de arriba durante treinta segundos lentos—baja los hombros y relaja la mandíbula. La urgencia en el pecho no significa que alguien necesite respuesta en este minuto.',
    ], loc),
    why: L([
      'Three slow 10-second breath cycles give you a brief pause so you don’t send words you’ll replay later. When the ring finishes (or whenever you feel ready), tap below for Step 2.',
      'Três ciclos lentos de 10 segundos dão-te uma pausa breve para não enviares palavras de que te arrependas. Quando o círculo terminar (ou quando te sentires pronto), segue para o Passo 2.',
      'Três ciclos lentos de 10 segundos dão uma pausa breve para você não enviar palavras no impulso. Quando o círculo terminar (ou quando quiser), siga para o Passo 2.',
      'Trois cycles lents de 10 secondes t’offrent une courte pause pour éviter d’écrire sous le coup de l’émotion. Quand le cercle s’achève (ou dès que tu es prêt), passe à l’étape 2.',
      'Tres ciclos lentos de 10 segundos te dan una breve pausa para no escribir por impulso. Cuando termine el círculo (o cuando estés listo), pasa al Paso 2.',
    ], loc),
    actions: [
      { label: L(['Next: Body anchor', 'Seguinte: Ancorar o corpo', 'Próximo: Ancorar o corpo', 'Suivant : Ancrage corporel', 'Siguiente: Anclar el cuerpo'], loc), run: 'tx:ground:1', primary: true },
      { label: L(['Facts vs. story check', 'Factos vs. história', 'Fatos vs. história', 'Faits vs scénario', 'Hechos vs. historia'], loc), run: 'tx:ground:2' },
      { label: L(['Do I need to reply?', 'Preciso de responder?', 'Preciso responder?', 'Dois-je répondre ?', '¿Tengo que responder?'], loc), run: 'tx:check:0' },
    ],
  };
}

// ── MODULE 2: In-Bubble "Do I Need to Reply?" Decision Studio (`tx:check:*`) ──
function runReplyCheck(sub: string, loc?: AppLocale): AvatarReply {
  const stageStep1 = L([
    'Reply Check · Step 1 of 2 · What’s Actually Happening',
    'Responder? · Passo 1 de 2 · O Que Se Passa de Facto',
    'Responder? · Passo 1 de 2 · O Que Está Acontecendo',
    'Répondre ? · Étape 1 sur 2 · Vérifier la Situation',
    '¿Responder? · Paso 1 de 2 · Qué Ocurre de Verdad',
  ], loc);
  const stageStep2 = L([
    'Reply Check · Step 2 of 2 · Recommended Move',
    'Responder? · Passo 2 de 2 · Passo Recomendado',
    'Responder? · Passo 2 de 2 · Passo Recomendado',
    'Répondre ? · Étape 2 sur 2 · Geste Recommandé',
    '¿Responder? · Paso 2 de 2 · Paso Recomendado',
  ], loc);
  switch (sub) {
    case 'plan':
      return {
        tourStep: 2,
        tourTotal: 2,
        stage: stageStep2,
        text: L([
          'When a real time, seat, or deadline depends on you, send just the clear logistical answer—no long apology. Pick what fits best:',
          'Quando uma hora, lugar ou prazo depende de ti, envia só a resposta prática—sem desculpas longas. Escolhe o que encaixa melhor:',
          'Quando um horário, lugar ou prazo depende de você, envie só a resposta prática—sem desculpas longas. Escolha o que encaixa melhor:',
          'Quand une heure, une place ou une échéance dépend de toi, envoie uniquement la réponse concrète—sans t’excuser longuement. Choisis ce qui correspond :',
          'Cuando una hora, lugar o plazo depende de ti, envía solo la respuesta práctica—sin disculpas largas. Elige lo que mejor encaje:',
        ], loc),
        why: L([
          'Separating logistics from emotions lets you close the open loop quickly without getting pulled into over-explaining. Each choice below builds a ready-to-edit draft right here.',
          'Separar o lado prático das emoções fecha o assunto depressa sem te puxar para explicações longas. Cada opção abaixo prepara já um rascunho editável aqui.',
          'Separar o lado prático das emoções fecha o assunto rápido sem cair em justificativas longas. Cada opção abaixo monta um rascunho editável aqui.',
          'Séparer le concret de l’émotionnel boucle l’échange vite sans te faire sur-expliquer. Chaque choix ci-dessous prépare un brouillon modifiable ici.',
          'Separar lo práctico de lo emocional cierra el asunto rápido sin caer en explicaciones largas. Cada opción prepara un borrador editable aquí.',
        ], loc),
        actions: [
          { label: L(['Confirm briefly', 'Confirmar em poucas palavras', 'Confirmar rapidamente', 'Confirmer brièvement', 'Confirmar brevemente'], loc), run: 'tx:check:plan-yes', primary: true },
          { label: L(['Ask for time to check', 'Pedir tempo para ver', 'Pedir tempo para ver', 'Demander un délai', 'Pedir tiempo para revisar'], loc), run: 'tx:check:plan-time' },
          { label: L(['Decline cleanly', 'Recusar com clareza', 'Recusar com clareza', 'Décliner clairement', 'Declinar con claridad'], loc), run: 'tx:bound:decline' },
          { label: L(['Draft from my notes', 'Rascunhar pelas minhas notas', 'Criar com minhas notas', 'Rédiger avec mes notes', 'Redactar con mis notas'], loc), run: 'tx:draft:0' },
        ],
      };
    case 'plan-yes':
      return {
        stage: stageStep2,
        text: L([
          'Short, reliable, zero over-explaining. Tap any word inside the box to adjust the time or place, tune the tone below it, then copy:',
          'Curto, claro e sem explicações a mais. Toca no texto abaixo para ajustar a hora ou o local, ajusta o tom e copia:',
          'Curto, claro e sem explicações demais. Toque no texto abaixo para ajustar hora ou local, regule o tom e copie:',
          'Court, fiable, sans sur-expliquer. Touche le texte ci-dessous pour ajuster l’heure, règle le ton puis copie :',
          'Corto, claro y sin explicar de más. Toca el texto para ajustar hora o lugar, elige el tono y copia:',
        ], loc),
        why: L([
          'A single concrete confirmation shows reliability and respects both people’s time—no cushioning needed.',
          'Uma única confirmação clara transmite confiança e respeita o tempo de ambos—sem precisar de floreados.',
          'Uma confirmação direta transmite confiança e respeita o tempo dos dois—sem precisar de rodeios.',
          'Une confirmation simple montre ta fiabilité et respecte le temps de chacun—sans en rajouter.',
          'Una confirmación concreta transmite confianza y respeta el tiempo de ambos—sin adornos.',
        ], loc),
        draft: L([
          'Confirmed—I’ll be there at the agreed time.',
          'Confirmado—lá estarei à hora combinada.',
          'Confirmado—estarei lá no horário combinado.',
          'Confirmé—je serai là à l’heure prévue.',
          'Confirmado—estaré allí a la hora acordada.',
        ], loc),
        actions: draftControls(loc, [{ label: L(STUDIO_UI.studioMenu, loc), run: 'tx:menu' }]),
      };
    case 'plan-time':
      return {
        stage: stageStep2,
        text: L([
          'Buying yourself clean breathing room beats rushing into a yes you’ll regret. Edit the deadline inside the box to match your real week:',
          'Ganhar margem com clareza é muito melhor do que dizer sim à pressa e arrependeres-te. Edita o prazo na caixa para combinar com a tua semana:',
          'Ganhar espaço com clareza é muito melhor do que dizer sim correndo e se arrepender. Edite o prazo na caixa para caber na sua semana:',
          'Te donner un vrai délai vaut mieux qu’un oui précipité que tu regretteras. Ajuste l’échéance dans le cadre selon ta semaine :',
          'Darte un plazo claro vale mucho más que decir sí con prisa y arrepentirte. Edita el plazo en la caja según tu semana:',
        ], loc),
        why: L([
          'Naming when you will answer relieves the pressure to decide immediately while still showing care and follow-through.',
          'Indicar quando vais responder retira a pressão de decidir já, mantendo consideração e compromisso.',
          'Dizer quando vai responder tira a pressão de decidir na hora, mantendo consideração e respeito.',
          'Dire quand tu répondras enlève la pression de décider tout de suite tout en restant fiable.',
          'Indicar cuándo responderás quita la presión de decidir ya, manteniendo cuidado y claridad.',
        ], loc),
        draft: L([
          'Got your message. I’ll check my week and confirm with you by tomorrow evening.',
          'Recebi a tua mensagem. Vou ver a minha semana e confirmo-te amanhã ao fim do dia.',
          'Recebi sua mensagem. Vou olhar minha semana e te confirmo amanhã no fim do dia.',
          'Bien reçu ton message. Je vérifie ma semaine et je te confirme demain soir.',
          'Recibí tu mensaje. Reviso mi semana y te confirmo mañana por la tarde.',
        ], loc),
        actions: draftControls(loc, [{ label: L(STUDIO_UI.studioMenu, loc), run: 'tx:menu' }]),
      };
    case 'space':
      return {
        privateDraft: true,
        stage: stageStep2,
        text: L([
          'Hold the pause—do not send a message right now. When someone asks for space, texting to explain or reassure adds pressure. Keep your next step private until they reopen the door.',
          'Mantém a pausa—não envies mensagem agora. Quando alguém pede espaço, escrever para explicar ou acalmar aumenta a pressão. Guarda o teu próximo passo em privado até que voltem a abrir a porta.',
          'Sustente a pausa—não envie mensagem agora. Quando alguém pede espaço, mandar texto para explicar ou acalmar aumenta a pressão. Guarde seu próximo passo em privado até reabrirem a porta.',
          'Respecte la pause—n’envoie rien maintenant. Quand quelqu’un demande de l’espace, écrire pour expliquer ou rassurer ajoute de la pression. Garde ta démarche privée jusqu’à ce qu’il ou elle revienne.',
          'Mantén la pausa—no envíes nada ahora. Cuando alguien pide espacio, escribir para explicar o calmar añade presión. Guarda tu siguiente paso en privado hasta que vuelva a abrir la puerta.',
        ], loc),
        why: L([
          'Copying is intentionally turned off on this card so nothing nudges you into breaking their boundary. Giving real space builds more safety and trust than any follow-up explanation could.',
          'A opção de copiar está desactivada de propósito neste cartão para não te empurrar a quebrar o espaço deles. Dar espaço real gera mais confiança do que qualquer explicação extra.',
          'A opção de copiar fica desativada de propósito neste cartão para não incentivar uma mensagem impulsiva. Dar espaço de verdade gera mais confiança do que qualquer explicação extra.',
          'La copie est volontairement désactivée sur cette carte pour ne pas te pousser à rompre leur limite. Offrir un vrai espace inspire bien plus confiance qu’un long message d’explication.',
          'Copiar está desactivado a propósito en esta tarjeta para no empujarte a romper su espacio. Dar espacio real genera más confianza que cualquier explicación extra.',
        ], loc),
        draft: L([
          'Private commitment: I will honour their request for space, avoid sending a check-in text, and put my energy into my own evening.',
          'Compromisso privado: vou respeitar o pedido de espaço, não vou enviar mensagens de verificação e vou dedicar a energia à minha noite.',
          'Compromisso privado: vou respeitar o pedido de espaço, não vou mandar mensagem para testar e vou cuidar da minha noite.',
          'Engagement privé : je respecte sa demande d’espace, je n’envoie pas de message de relance et je me recentre sur ma soirée.',
          'Compromiso privado: respetaré su pedido de espacio, no enviaré mensajes para tantear y dedicaré mi energía a mi tarde.',
        ], loc),
        actions: [
          { label: L(['Private trust-repair plan', 'Plano privado de reparação', 'Plano privado de reparo', 'Plan privé de réparation', 'Plan privado de reparación'], loc), run: 'tx:repair:space', primary: true },
          { label: L(['30-sec grounding breath', 'Respirar 30 segundos', 'Respirar 30 segundos', 'Respirer 30 secondes', 'Respirar 30 segundos'], loc), run: 'tx:ground:0' },
          { label: L(STUDIO_UI.donePause, loc), run: 'act:close' },
        ],
      };
    case 'silence':
      return {
        tourStep: 2,
        tourTotal: 2,
        stage: stageStep2,
        text: L([
          'You have full permission NOT to send anything. A read receipt or quiet chat is not an emergency. Wait 24 hours—or, only if a real deadline is passing, send one calm logistical line with zero guilt.',
          'Tens plena permissão para NÃO enviar nada. Uma leitura sem resposta não é uma emergência. Espera 24 horas—ou, só se houver um prazo real a passar, envia uma única frase prática sem culpa.',
          'Você tem total permissão para NÃO enviar nada. Uma mensagem visualizada sem resposta não é emergência. Espere 24 horas—ou, só se houver um prazo real passando, envie uma frase prática sem culpa.',
          'Tu as tout à fait le droit de NE RIEN envoyer. Un message lu sans réponse n’est pas une urgence. Attends 24 heures—ou, seulement si une vraie date approche, envoie une seule ligne concrète sans culpabilité.',
          'Tienes pleno permiso para NO enviar nada. Un leído sin respuesta no es una emergencia. Espera 24 horas—o, solo si pasa un plazo real, envía una línea práctica sin culpa.',
        ], loc),
        why: L([
          'Why silence feels so loud: our brains treat unanswered messages as social uncertainty and push us to send a “just checking in!” test. Letting 24 hours pass protects your dignity and gives them room to reply naturally.',
          'Porque o silêncio pesa tanto: o cérebro lê mensagens sem resposta como incerteza social e empurra-te a testar o terreno. Deixar passar 24 horas protege a tua serenidade e dá-lhes espaço para responderem naturalmente.',
          'Por que o silêncio pesa tanto: o cérebro interpreta o vácuo como ameaça social e empurra você a mandar um “oi, tudo bem?” para testar. Esperar 24 horas protege sua calma e deixa a conversa respirar.',
          'Pourquoi le silence pèse autant : ton cerveau lit l’attente comme un doute relationnel et te pousse à relancer pour te rassurer. Laisser 24 heures préserve ta sérénité et laisse l’autre répondre librement.',
          'Por qué el silencio pesa tanto: el cerebro lee la falta de respuesta como incertidumbre y te empuja a escribir para tantear. Dejar pasar 24 horas protege tu calma y les da espacio natural.',
        ], loc),
        actions: [
          { label: L(['Wait 24h & close thread', 'Esperar 24h e fechar', 'Esperar 24h e fechar', 'Attendre 24 h et fermer', 'Esperar 24 h y cerrar'], loc), run: 'tx:check:wait', primary: true },
          { label: L(['Calm deadline check-in', 'Frase calma de prazo', 'Frase calma de prazo', 'Relance logistique calme', 'Mensaje calmo por plazo'], loc), run: 'tx:check:silence-line' },
          { label: L(['Rehearse “Short replies”', 'Ensaiar “Respostas curtas”', 'Ensaiar “Respostas curtas”', 'Pratiquer « Réponses courtes »', 'Ensayar “Respuestas cortas”'], loc), run: 'tx:rehearse:short:0' },
        ],
      };
    case 'silence-line':
      return {
        stage: stageStep2,
        text: L([
          'Send this only if you genuinely need the time slot sorted—zero chasing, zero passive tension:',
          'Envia isto só se precisares mesmo de organizar o teu horário—sem perseguir nem pressionar:',
          'Envie isso só se precisar mesmo organizar sua agenda—sem cobrar nem pressionar:',
          'Envoie ceci uniquement si tu as besoin d’organiser ton planning—zéro pression, zéro reproche :',
          'Envía esto solo si de verdad necesitas organizar tu semana—sin perseguir ni presionar:',
        ], loc),
        why: L([
          'Anchoring your message to a real scheduling need keeps it grounded and warm instead of sounding like an emotional test.',
          'Ligar a mensagem a uma necessidade prática de agenda mantém-na calma e clara em vez de soar a teste emocional.',
          'Ancorar a mensagem numa necessidade real de agenda mantém o tom leve e objetivo em vez de parecer cobrança.',
          'Relier ton message à un vrai besoin d’organisation le garde léger et net, sans sous-entendu émotionnel.',
          'Anclar el mensaje a una necesidad real de agenda lo mantiene sereno y claro en vez de sonar a prueba emocional.',
        ], loc),
        draft: L([
          'No rush on chatting—just checking whether Saturday still works so I can plan my week.',
          'Sem pressa para conversar—só a confirmar se sábado ainda te dá jeito para eu organizar a semana.',
          'Sem pressa para conversar—só confirmando se sábado ainda funciona para eu organizar minha semana.',
          'Aucune urgence pour discuter—je vérifie juste si samedi tient toujours afin d’organiser ma semaine.',
          'Sin prisa para charlar—solo confirmo si el sábado sigue en pie para organizar mi semana.',
        ], loc),
        actions: draftControls(loc, [{ label: L(['Wait instead', 'Prefiro esperar', 'Prefiro esperar', 'Finalement attendre', 'Mejor esperar'], loc), run: 'tx:check:wait' }]),
      };
    case 'stung':
      return {
        tourStep: 2,
        tourTotal: 2,
        stage: stageStep2,
        text: L([
          'Pause before replying. Answering while stung turns a passing moment into permanent screenshots. Give yourself a few minutes to settle first, then decide whether to drop it or name your boundary once.',
          'Faz uma pausa antes de responderes. Responder a quente transforma um momento tenso em palavras permanentes. Dá-te uns minutos para assentar primeiro e decide depois se vale resposta ou um limite calmo.',
          'Faça uma pausa antes de responder. Responder no calor do momento transforma tensão passageira em texto permanente. Dê a si uns minutos para acalmar primeiro e decida depois se vale resposta ou um limite calmo.',
          'Fais une pause avant de répondre. Répondre à vif grave une tension passagère dans le marbre. Accorde-toi quelques minutes pour souffler d’abord, puis choisis entre laisser passer ou poser une limite calme.',
          'Haz una pausa antes de responder. Contestar en caliente convierte un mal momento en texto permanente. Date unos minutos para serenarte primero y luego decide si dejarlo pasar o poner un límite tranquilo.',
        ], loc),
        why: L([
          'When you feel hurt or cornered, the defensive brain prioritizes “winning” the exchange over protecting the relationship or your peace. Even 30 seconds of slowing down restores choice.',
          'Quando te sentes magoado, o impulso defensivo quer “ganhar” a troca em vez de proteger a tua paz. Mesmo 30 segundos de pausa devolvem-te o discernimento.',
          'Quando você se sente ferido, o modo defensivo quer “vencer” a discussão em vez de proteger sua paz. Até 30 segundos de pausa devolvem sua escolha.',
          'Quand tu es blessé, le réflexe défensif cherche à « gagner » l’échange plutôt qu’à protéger ta paix. Trente secondes de pause suffisent à retrouver du choix.',
          'Cuando te sientes herido, el impulso defensivo busca “ganar” el intercambio en vez de cuidar tu paz. Solo 30 segundos de pausa te devuelven el control.',
        ], loc),
        actions: [
          { label: L(['30-sec grounding breath', 'Respirar 30 segundos', 'Respirar 30 segundos', 'Respirer 30 secondes', 'Respirar 30 segundos'], loc), run: 'tx:ground:0', primary: true },
          { label: L(['Get a calm breather line', 'Frase para ganhar tempo', 'Frase para ganhar fôlego', 'Phrase pour prendre du recul', 'Frase para tomar aire'], loc), run: 'tx:check:stung-line' },
          { label: L(['Turn my vent into a draft', 'Transformar desabafo em texto', 'Transformar desabafo em texto', 'Transformer mes notes', 'Convertir mis notas'], loc), run: 'tx:draft:0' },
        ],
      };
    case 'stung-line':
      return {
        stage: stageStep2,
        text: L([
          'Names the sting cleanly without escalating or defending yourself:',
          'Nomeia o impacto com calma, sem escalar nem te justificares:',
          'Nomeia o impacto com calma, sem escalar nem entrar na defensiva:',
          'Nomme l’impact avec calme, sans escalade ni justification :',
          'Nombra el impacto con serenidad, sin escalar ni justificarte:',
        ], loc),
        why: L([
          'Stating your own boundary (“I’m taking a breather”) stops a heated thread without accusing the other person or disappearing without a word.',
          'Declarar o teu próprio limite (“vou fazer uma pausa”) trava uma escalada sem acusar o outro nem desaparecer sem explicação.',
          'Declarar seu próprio limite (“vou dar um tempo”) freia a escalada sem acusar a outra pessoa nem sumir do nada.',
          'Énoncer ta propre limite (« je prends du recul ») arrête l’escalade sans accuser l’autre ni disparaître.',
          'Nombrar tu propio límite (“me tomo un respiro”) frena la escalada sin acusar ni desaparecer sin avisar.',
        ], loc),
        draft: L([
          'That landed sharply for me. I’m going to take a breather and come back to this when we can talk calmly.',
          'Isso bateu-me de forma dura. Vou fazer uma pausa e volto a isto quando pudermos falar com calma.',
          'Isso soou duro para mim. Vou dar um tempo e volto a esse assunto quando pudermos conversar com calma.',
          'Ça m’a semblé sec. Je vais prendre un peu de recul et j’y reviendrai quand on pourra en parler calmement.',
          'Eso me sonó duro. Voy a tomarme un respiro y vuelvo a esto cuando podamos hablar con calma.',
        ], loc),
        actions: draftControls(loc, [{ label: L(['Actually, just pause', 'Afinal vou só pausar', 'Melhor só pausar', 'Finalement, juste attendre', 'Mejor solo pausar'], loc), run: 'tx:check:wait' }]),
      };
    case 'followup':
      return {
        tourStep: 2,
        tourTotal: 2,
        stage: stageStep2,
        text: L([
          'Resist the double-text. Sending a second paragraph to cushion a clear message teaches both of you to second-guess your words. Only follow up if you truly crossed a line or got a concrete fact wrong.',
          'Resiste à segunda mensagem. Enviar outro parágrafo para suavizar o que já estava claro faz-te duvidar das tuas próprias palavras. Só escrevas de novo se tiveres magoado alguém ou errado um facto concreto.',
          'Resista à segunda mensagem. Mandar outro parágrafo para amortecer algo já claro enfraquece seu próprio limite. Só escreva de novo se tiver machucado alguém ou errado um fato concreto.',
          'Résiste au double message. Envoyer un second paragraphe pour adoucir une phrase claire affaiblit tes propres limites. Ne relance que si tu as vraiment blessé quelqu’un ou commis une erreur de fait.',
          'Resiste al doble mensaje. Enviar otro párrafo para suavizar algo ya claro debilita tu propio límite. Solo vuelve a escribir si heriste a alguien o diste mal un dato concreto.',
        ], loc),
        why: L([
          'Most post-send regret is just vulnerability after being direct—not proof that you were harsh. Letting your clear sentence stand builds real self-trust.',
          'Quase todo o arrependimento logo após enviar é apenas desconforto por teres sido directo—não prova que foste duro. Deixar a frase clara de pé reforça a tua autoconfiança.',
          'Quase todo arrependimento pós-envio é apenas vulnerabilidade por ter sido direto—não sinal de que você foi rude. Deixar sua frase clara de pé fortalece sua autoconfiança.',
          'La plupart des regrets après envoi viennent juste d’avoir été direct—pas d’avoir été dur. Laisser ta phrase claire tenir debout renforce la confiance en toi.',
          'Casi todo el arrepentimiento tras enviar es solo vulnerabilidad por haber sido claro—no señal de dureza. Dejar tu frase firme fortalece tu seguridad.',
        ], loc),
        actions: [
          { label: L(['It was clear—I’ll leave it', 'Estava claro—deixo assim', 'Estava claro—vou deixar', 'C’était clair—je laisse ainsi', 'Quedó claro—lo dejo así'], loc), run: 'tx:check:wait', primary: true },
          { label: L(['I crossed a line / repair', 'Passei dos limites / reparar', 'Passei do ponto / reparar', 'J’ai dépassé la borne / réparer', 'Me pasé / quiero reparar'], loc), run: 'tx:repair:0' },
          { label: L(['Check my tone pattern', 'Ver o meu padrão de tom', 'Ver meu padrão de tom', 'Voir mon schéma de ton', 'Ver mi patrón de tono'], loc), run: 'tx:pattern:0' },
        ],
      };
    case 'anxious':
      return {
        stage: stageStep2,
        text: L([
          'You do not need to send anything tonight. Notice how much lighter your shoulders feel when you take “managing their mood right now” off your to-do list.',
          'Não precisas de enviar nada esta noite. Repara como os ombros ficam mais leves quando tiras da tua lista a obrigação de gerir o humor de outra pessoa agora.',
          'Você não precisa enviar nada hoje à noite. Note como seus ombros ficam mais leves ao tirar da sua lista a tarefa de controlar o humor de outra pessoa agora.',
          'Tu n’as rien besoin d’envoyer ce soir. Remarque à quel point tes épaules s’allègent dès que tu retires de ta liste le besoin de gérer leur humeur à la minute.',
          'No necesitas enviar nada esta noche. Nota cuánto se relajan tus hombros al quitar de tu lista la urgencia de calmar el ánimo de otra persona ahora.',
        ], loc),
        why: L([
          'Texting purely to soothe anxious discomfort gives 30 seconds of relief and hours of waiting for their reaction. Staying with the pause makes it easier over time to wait without needing an immediate reply.',
          'Escrever só para aliviar ansiedade dá 30 segundos de alívio e horas de espera tensa. Ficar em paz com a pausa torna mais fácil, com o tempo, esperar sem precisar de resposta imediata.',
          'Escrever só para aliviar a ansiedade dá 30 segundos de alívio e horas de espera tensa. Ficar bem com a pausa torna mais fácil, com o tempo, esperar sem precisar de resposta imediata.',
          'Écrire juste pour calmer l’angoisse soulage 30 secondes puis relance des heures d’attente. Accepter la pause rend peu à peu plus facile d’attendre sans réponse immédiate.',
          'Escribir solo para calmar la ansiedad alivia 30 segundos y abre horas de espera tensa. Sostener la pausa hace más fácil con el tiempo esperar sin necesitar respuesta inmediata.',
        ], loc),
        actions: [
          { label: L(['Hold the pause & close', 'Manter a pausa e fechar', 'Manter a pausa e fechar', 'Garder la pause et fermer', 'Mantener pausa y cerrar'], loc), run: 'act:close', primary: true },
          { label: L(['30-sec grounding breath', 'Respirar 30 segundos', 'Respirar 30 segundos', 'Respirer 30 secondes', 'Respirar 30 segundos'], loc), run: 'tx:ground:0' },
          { label: L(['Write an unsent note', 'Escrever nota privada', 'Escrever nota privada', 'Écrire une note privée', 'Escribir nota privada'], loc), run: 'tx:draft:private' },
        ],
      };
    case 'wait':
      return {
        stage: stageStep2,
        text: L([
          'Pause locked in. Choosing not to send is a complete, grounded decision. Put the phone face-down for 20 minutes and let tomorrow’s calmer version of you decide if anything still needs words.',
          'Pausa assumida. Escolher não enviar é uma decisão completa e sensata. Pousa o telemóvel virado para baixo durante 20 minutos e deixa que amanhã decidas com calma se ainda faz falta dizer algo.',
          'Pausa escolhida. Decidir não enviar é uma resposta completa e madura. Deixe o celular virado para baixo por 20 minutos e deixe sua versão mais calma de amanhã decidir se algo ainda precisa de resposta.',
          'Pause validée. Choisir de ne pas envoyer est une décision complète et saine. Pose ton téléphone face contre table 20 minutes et laisse ta version plus calme de demain décider si des mots restent nécessaires.',
          'Pausa confirmada. Elegir no enviar es una decisión completa y sana. Deja el teléfono boca abajo 20 minutos y deja que tu versión más serena de mañana decida si aún hacen falta palabras.',
        ], loc),
        fallback: L([
          'Step away from the thread for 20 minutes. If it still matters tomorrow, come back and draft one calm sentence—not tonight while the moment still feels raw.',
          'Afasta-te da conversa durante 20 minutos. Se amanhã ainda importar, volta e escreve uma frase calma—não hoje enquanto o momento ainda pesa.',
          'Afaste-se da conversa por 20 minutos. Se ainda importar amanhã, volte e escreva uma frase calma—não hoje enquanto o assunto ainda está quente.',
          'Éloigne-toi du fil pendant 20 minutes. Si ça compte encore demain, reviens rédiger une phrase calme—pas ce soir tant que c’est encore à vif.',
          'Aléjate del chat 20 minutos. Si mañana sigue importando, vuelve y redacta una frase serena—no hoy mientras el momento sigue a flor de piel.',
        ], loc),
        actions: [
          { label: L(STUDIO_UI.donePause, loc), run: 'act:close', primary: true },
          { label: L(['30-sec grounding breath', 'Respirar 30 segundos', 'Respirar 30 segundos', 'Respirer 30 secondes', 'Respirar 30 segundos'], loc), run: 'tx:ground:0' },
          { label: L(STUDIO_UI.studioMenu, loc), run: 'tx:menu' },
        ],
      };
    default:
      return {
        tourStep: 1,
        tourTotal: 2,
        stage: stageStep1,
        text: L([
          'Before you type a single word, pick which situation matches what is actually happening right now. We’ll check whether you truly need to reply—or whether pausing protects you more:',
          'Antes de escreveres uma só palavra, escolhe o que retrata de facto o que se passa agora. Vamos verificar se precisas mesmo de responder—ou se pausar te protege mais:',
          'Antes de digitar uma palavra, escolha o que retrata de fato o que está acontecendo agora. Vamos checar se responder é mesmo necessário—ou se pausar protege mais você:',
          'Avant d’écrire un seul mot, vérifie ce qui se passe vraiment maintenant : on regarde ensemble s’il faut répondre ou si faire pause te protège davantage.',
          'Antes de escribir una sola palabra, elige qué refleja lo que ocurre de verdad ahora. Comprobaremos si hace falta responder o si pausar te cuida más:',
        ], loc),
        why: L([
          'Most writing tools assume you should always send more words. Here, Step 1 tests whether silence is actually the healthiest boundary before you spend energy drafting.',
          'A maioria das ferramentas parte do princípio de que deves responder sempre. Aqui, o Passo 1 testa se o silêncio é o limite mais saudável antes de gastares energia a escrever.',
          'A maioria das ferramentas assume que você sempre deve responder. Aqui, o Passo 1 testa se o silêncio é o limite mais saudável antes de você gastar energia escrevendo.',
          'La plupart des outils te poussent à écrire plus. Ici, l’étape 1 vérifie d’abord si le silence est la limite la plus saine avant de dépenser ton énergie à rédiger.',
          'Casi todas las herramientas te empujan a escribir más. Aquí, el Paso 1 comprueba si pausar es el límite más sano antes de gastar energía redactando.',
        ], loc),
        actions: [
          { label: L(['Waiting on a concrete plan', 'Esperam plano ou hora', 'Esperam plano ou hora', 'Quelqu’un attend un plan', 'Esperan un plan o hora'], loc), run: 'tx:check:plan', primary: true },
          { label: L(['Read receipt / silence', 'Visto / silêncio no chat', 'Visualizado / silêncio', 'Vu / silence dans le fil', 'Visto / silencio en el chat'], loc), run: 'tx:check:silence' },
          { label: L(['Message stung or felt cold', 'A mensagem magoou ou foi fria', 'A mensagem doeu ou foi fria', 'Le message m’a piqué', 'El mensaje dolió o fue frío'], loc), run: 'tx:check:stung' },
          { label: L(['They asked for space', 'Pediram espaço', 'Pediram espaço', 'On m’a demandé de l’espace', 'Pidieron espacio'], loc), run: 'tx:check:space' },
          { label: L(['Want to fix a text I sent', 'Quero corrigir o que enviei', 'Quero corrigir o que enviei', 'Je veux rattraper un envoi', 'Quiero arreglar lo que envié'], loc), run: 'tx:check:followup' },
        ],
      };
  }
}

// ── MODULE 3: Full In-Bubble Message Drafter & Live Tone Studio (`tx:draft:*`) ──
const DRAFT_TEMPLATES: Record<string, { intro: L5; line: L5 }> = {
  dinner: {
    intro: [
      'Honest about your budget while keeping the warmth—edit any day or detail directly below:',
      'Sincero sobre o orçamento sem perder o carinho—edita qualquer detalhe directamente abaixo:',
      'Sincero sobre o orçamento sem perder o carinho—edite qualquer detalhe direto abaixo:',
      'Honnête sur ton budget tout en gardant la chaleur—ajuste n’importe quel détail ci-dessous :',
      'Honesto sobre tu presupuesto sin perder el cariño—edita cualquier detalle abajo:',
    ],
    line: [
      'I can’t make dinner Saturday—my budget is tight this month. I’d still love to catch up for coffee next week.',
      'Não consigo ir ao jantar de sábado—este mês tenho o orçamento mais apertado. Adorava pôr a conversa em dia num café na próxima semana.',
      'Não consigo ir ao jantar de sábado—meu orçamento está apertado este mês. Ainda adoraria tomar um café na semana que vem.',
      'Je ne peux pas venir au dîner samedi—mon budget est serré ce mois-ci. J’aimerais beaucoup qu’on se voie autour d’un café la semaine prochaine.',
      'No puedo ir a la cena el sábado—este mes voy justa de presupuesto. Aun así me encantaría vernos para un café la semana que viene.',
    ],
  },
  work: {
    intro: [
      'Clear work hours without defensiveness—edit your time window directly below:',
      'Horário de trabalho claro sem estares na defensiva—edita a tua hora abaixo:',
      'Horário de trabalho claro sem ficar na defensiva—edite seu horário abaixo:',
      'Horaires clairs sans te justifier—ajuste ton créneau directement ci-dessous :',
      'Horario claro sin justificarte—ajusta tu horario directamente abajo:',
    ],
    line: [
      'I’m offline after 6 pm and over the weekend. I’ll pick this up first thing Monday morning.',
      'Desligo depois das 18h e ao fim-de-semana. Retomo isto logo na segunda-feira de manhã.',
      'Fico offline depois das 18h e no fim de semana. Retomo isso logo na segunda de manhã.',
      'Je déconnecte après 18 h et le week-end. Je reprends ça dès lundi matin.',
      'Desconecto después de las 18 h y el fin de semana. Lo retomo a primera hora el lunes.',
    ],
  },
  cancel: {
    intro: [
      'Cancels cleanly in one breath—no over-explaining, no guilt spiral:',
      'Desmarca com clareza num só fôlego—sem justificações longas nem culpa:',
      'Desmarca com clareza de uma vez—sem textão de desculpas nem culpa:',
      'Annule proprement en une phrase—sans te justifier ni t’embourber :',
      'Cancela con claridad en un respiro—sin excusas largas ni culpa:',
    ],
    line: [
      'I won’t be able to make it tonight after all. I’m sorry for the late change—let’s pick another day next week.',
      'Afinal não vou conseguir ir hoje à noite. Peço desculpa pela mudança em cima da hora—combinamos outro dia na próxima semana.',
      'Não vou conseguir ir hoje à noite, afinal. Desculpe pela mudança em cima da hora—vamos combinar outro dia semana que vem.',
      'Je ne pourrai finalement pas venir ce soir. Désolé pour le changement tardif—calons un autre jour la semaine prochaine.',
      'Al final no voy a poder ir esta noche. Siento el cambio con poca antelación—fijemos otro día la semana que viene.',
    ],
  },
  time: {
    intro: [
      'Protects your decision time so you don’t say yes under pressure:',
      'Protege o teu tempo de decisão para não dizeres sim sob pressão:',
      'Protege seu tempo de decisão para não dizer sim sob pressão:',
      'Protège ton temps de réflexion pour éviter un oui sous pression :',
      'Protege tu tiempo de decisión para no decir sí bajo presión:',
    ],
    line: [
      'Thanks for asking. Let me check my schedule and get back to you by tomorrow afternoon.',
      'Obrigado por perguntares. Deixa-me ver a minha agenda e respondo-te amanhã à tarde.',
      'Obrigada por perguntar. Vou olhar minha agenda e te respondo amanhã à tarde.',
      'Merci de me demander. Je vérifie mon emploi du temps et je te réponds demain après-midi.',
      'Gracias por preguntar. Reviso mi agenda y te confirmo mañana por la tarde.',
    ],
  },
};

export type RelationshipTone = 'work' | 'dating' | 'family' | 'friend';

/** Detect relationship context so personal/dating drafts never receive stiff corporate phrasing. */
export function detectRelationship(text: string): RelationshipTone {
  const s = text || '';
  if (/\b(?:boss|manager|supervisor|colleague|coworker|client|team|shift|schedule|deadline|project|slides|invoice|meeting|office|slack|intern|internship|handoff|workday|monday morning|orientador|chefe|equipe|equipa|turno|reunião|planilha|collègue|bureau|réunion|jefe|oficina|reunión|proyecto)\b/iu.test(s)) {
    return 'work';
  }
  if (/\b(?:date|dating|boyfriend|girlfriend|partner|crush|ex|kiss|sex|sleep over|sleeping alone|staying over|seeing each other|texted since|losing interest|clingy|namorad[ao]|ficante|encontro|pareja|cita|copain|copine|rendez-vous)\b/iu.test(s)) {
    return 'dating';
  }
  if (/\b(?:mom|mum|mother|dad|father|sister|brother|parents|grandma|grandpa|aunt|uncle|cousin|family|mãe|pai|irmã|irmão|vó|avó|família|mère|père|sœur|frère|famille|madre|padre|hermana|hermano|familia)\b/iu.test(s)) {
    return 'family';
  }
  return 'friend';
}

/** Transform any active in-bubble draft cleanly (zero AI, deterministic across all 5 languages). */
export function transformInlineDraft(
  mode: 'soft' | 'firm' | 'ask' | 'repair' | 'reset',
  currentDraft: string,
  originalDraft: string,
  sourceNote: string,
  loc?: AppLocale,
): AvatarReply {
  const base = (currentDraft || originalDraft || '').trim();
  if (!base) return runDrafter('0', loc);
  const rel = detectRelationship(`${sourceNote || ''} ${base}`);

  if (mode === 'reset') {
    return {
      text: L([
        'Back to your original draft—edit any word directly below:',
        'De volta ao rascunho original—edita qualquer palavra abaixo:',
        'De volta ao rascunho original—edite qualquer palavra abaixo:',
        'Retour à ta version d’origine—modifie n’importe quel mot ci-dessous :',
        'De vuelta al borrador original—edita cualquier palabra abajo:',
      ], loc),
      draft: originalDraft || base,
      actions: draftControls(loc, [
        { label: L(STUDIO_UI.addQuestion, loc), run: 'tx:draft:ask' },
      ]),
    };
  }

  if (mode === 'soft') {
    const opts = toneOptions(sourceNote || base, base, t, false);
    let softened = opts.find(([lbl]) => /soft|suav|doux|warmer|afectuosa|acolhedora|chaleureux|cálido/i.test(lbl))?.[1] || '';
    if (!softened || softened === base) {
      const activeLoc = activeAppLocale(loc);
      const warmLead = rel === 'work'
        ? L([
            'Thanks for reaching out—',
            'Obrigado pela mensagem—',
            'Obrigada por falar comigo—',
            'Merci de m’avoir écrit—',
            'Gracias por escribir—',
          ], activeLoc)
        : rel === 'dating'
        ? L([
            'Hey—',
            'Olha—',
            'Oi—',
            'Coucou—',
            'Oye—',
          ], activeLoc)
        : L([
            'Just wanted to say—',
            'Queria só dizer-te—',
            'Queria só te dizer—',
            'Je voulais juste te dire—',
            'Solo quería decirte—',
          ], activeLoc);
      const alreadyWarm = /^(?:thanks|thank you|hey|hi|just wanted|obrigad|merci|gracias|hola|olá|oi|coucou|oye|olha|queria só|je voulais juste|solo quería)/i.test(base);
      if (!alreadyWarm) {
        const keepCap = activeLoc === 'en' && /^I(?:\s|['’])/.test(base);
        const tail = keepCap ? base : `${base.charAt(0).toLowerCase()}${base.slice(1)}`;
        softened = `${warmLead}${tail}`;
      } else if (activeLoc === 'en') {
        if (/\bso I have to say no\b/i.test(base)) {
          softened = base.replace(/\bso I have to say no\b/i, 'so I’ll need to pass this time');
        } else if (/\bcan['’]t\b(?!\s+be able)/i.test(base)) {
          softened = base.replace(/\bcan['’]t\b/i, 'won’t be able to');
        } else if (/\bwon['’]t\b(?!\s+be able)/i.test(base)) {
          softened = base.replace(/\bwon['’]t\b/i, 'am not able to');
        } else {
          softened = /appreciate|smooth week|understanding|hope that’s okay/i.test(base)
            ? base
            : rel === 'work'
              ? `${base.replace(/[.!]+$/, '')}. I really appreciate you understanding.`
              : `${base.replace(/[.!]+$/, '')}. Hope that feels okay to you.`;
        }
      } else if (activeLoc === 'pt-PT') {
        if (/tenho de dizer não/i.test(base)) {
          softened = base.replace(/tenho de dizer não/i, 'desta vez vou ter de passar');
        } else if (/não consigo/i.test(base)) {
          softened = base.replace(/não consigo/i, 'desta vez não vou conseguir');
        } else {
          softened = /compreensão|óptima semana/i.test(base)
            ? base
            : `${base.replace(/[.!]+$/, '')}. Obrigado pela compreensão.`;
        }
      } else if (activeLoc === 'pt-BR') {
        if (/preciso dizer não/i.test(base)) {
          softened = base.replace(/preciso dizer não/i, 'desta vez vou precisar passar');
        } else if (/não consigo/i.test(base)) {
          softened = base.replace(/não consigo/i, 'desta vez não vou conseguir');
        } else {
          softened = /compreensão|ótima semana/i.test(base)
            ? base
            : `${base.replace(/[.!]+$/, '')}. Obrigada pela compreensão.`;
        }
      } else if (activeLoc === 'fr') {
        if (/je dois donc dire non/i.test(base)) {
          softened = base.replace(/je dois donc dire non/i, 'je dois donc passer mon tour cette fois');
        } else if (/je ne peux pas/i.test(base)) {
          softened = base.replace(/je ne peux pas/i, 'je ne vais pas pouvoir cette fois');
        } else {
          softened = /compréhension|belle semaine/i.test(base)
            ? base
            : `${base.replace(/[.!]+$/, '')}. Merci pour ta compréhension.`;
        }
      } else {
        if (/tengo que decir que no/i.test(base)) {
          softened = base.replace(/tengo que decir que no/i, 'esta vez tendré que pasar');
        } else if (/no puedo/i.test(base)) {
          softened = base.replace(/no puedo/i, 'esta vez no voy a poder');
        } else {
          softened = /entenderlo|buena semana/i.test(base)
            ? base
            : `${base.replace(/[.!]+$/, '')}. Gracias por entenderlo.`;
        }
      }
    }
    return {
      text: L([
        'Softened the opening while keeping your limit intact:',
        'Suavizei a abertura mantendo o teu limite intacto:',
        'Suavizei a abertura mantendo seu limite intacto:',
        'J’ai adouci l’ouverture tout en gardant ta limite intacte :',
        'Suavicé la apertura manteniendo intacto tu límite:',
      ], loc),
      draft: softened,
      actions: draftControls(loc, [
        { label: L(STUDIO_UI.addQuestion, loc), run: 'tx:draft:ask' },
        { label: L(STUDIO_UI.resetDraft, loc), run: 'tx:draft:reset' },
      ]),
    };
  }

  if (mode === 'firm') {
    let firmer = base
      .replace(/^(?:thanks for (?:asking|reaching out|checking in|thinking of me|understanding)[—–,.\s]+|hey[—–,.\s]+|just wanted to say[—–,.\s]+|olha[—–,.\s]+|oi[—–,.\s]+|coucou[—–,.\s]+|oye[—–,.\s]+|queria só (?:dizer-te|te dizer)[—–,.\s]+|je voulais juste te dire[—–,.\s]+|solo quería decirte[—–,.\s]+|obrigad[oa] por (?:perguntares|perguntar|falar comigo|pensares em mim|lembrar de mim)[—–,.\s]+|obrigad[oa] pela mensagem[—–,.\s]+|merci d['’]avoir pensé à moi[—–,.\s]+|merci de m['’]avoir écrit[—–,.\s]+|merci de me demander[—–,.\s]+|gracias por (?:escribir|preguntar|pensar en mí)[—–,.\s]+)/iu, '')
      .replace(/\b(?:i’m really sorry,?\s*|i'm really sorry,?\s*|just wanted to say\s+|i just\s+|just wanted to check in\s+)/giu, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
    // A later sentence can hold the limit or deadline. Keep every clause.
    const direct = toneOptions(sourceNote || base,base,t,false).find(([name])=>/more direct|mais dire[ct]|plus direct|más directo/i.test(name));
    if(direct) firmer=direct[1];
    if (firmer) firmer = firmer.charAt(0).toUpperCase() + firmer.slice(1);
    if (!firmer || firmer === base) {
      firmer = base.replace(/\s+if that’s okay\.?$/iu, '.');
    }
    return {
      text: L([
        'Trimmed the extra cushioning so your limit lands cleanly on the first read:',
        'Cortei as justificações a mais para o teu limite passar com clareza à primeira leitura:',
        'Cortei os rodeios extras para seu limite ficar claro na primeira leitura:',
        'J’ai coupé le superflu pour que ta limite passe nettement dès la première lecture :',
        'Recorté rodeos para que tu límite quede claro a la primera lectura:',
      ], loc),
      draft: firmer || base,
      actions: draftControls(loc, [
        { label: L(STUDIO_UI.resetDraft, loc), run: 'tx:draft:reset' },
      ]),
    };
  }

  if (mode === 'ask') {
    let asked = withQuestion(base, sourceNote || base, t);
    const genericQ = t('Does that work for you?');
    if (!asked || (rel !== 'work' && asked.endsWith(genericQ))) {
      const q = rel === 'work'
        ? L([
            'Does that work on your end?',
            'Funciona do teu lado?',
            'Isso funciona para você?',
            'Est-ce que ça fonctionne de ton côté ?',
            '¿Te encaja así?',
          ], loc)
        : L([
            'How does that sound to you?',
            'O que achas?',
            'O que você acha?',
            'Qu’est-ce que tu en penses ?',
            '¿Cómo lo ves?',
          ], loc);
      asked = /[?？]$/.test(base) ? base : `${base.replace(/[.!]+$/, '')}. ${q}`;
    }
    return {
      text: L([
        'Added one calm closing question so the ball is cleanly in their court:',
        'Juntei uma pergunta final calma para deixar a decisão limpa do lado deles:',
        'Adicionei uma pergunta final calma para passar a bola com clareza:',
        'J’ai ajouté une question finale calme pour leur passer la balle clairement :',
        'Añadí una pregunta final serena para dejarles el paso claro:',
      ], loc),
      draft: asked,
      actions: draftControls(loc, [
        { label: L(STUDIO_UI.resetDraft, loc), run: 'tx:draft:reset' },
      ]),
    };
  }

  // mode === 'repair'
  const repaired = repairOpening(sourceNote || base, base, '', t, 'dig');
  return {
    text: L([
      'Owned the sharp edge upfront without writing a defensive essay:',
      'Assumi o tom duro logo no início sem escrever um tratado defensivo:',
      'Assumi o tom duro logo no início sem cair na defensiva:',
      'J’ai reconnu la pique d’entrée sans écrire un long texte défensif :',
      'Reconocí el tono duro al inicio sin escribir una defensa larga:',
    ], loc),
    draft: repaired || base,
    actions: draftControls(loc, [
      { label: L(STUDIO_UI.resetDraft, loc), run: 'tx:draft:reset' },
    ]),
  };
}

function runDrafter(sub: string, loc?: AppLocale): AvatarReply {
  const stageEditor = L([
    'Message Drafter · Private Editor',
    'Rascunho · Editor Privado',
    'Rascunho · Editor Privado',
    'Brouillon · Éditeur Privé',
    'Borrador · Editor Privado',
  ], loc);
  if (sub.startsWith('tpl:')) {
    const key = sub.slice(4);
    const tpl = DRAFT_TEMPLATES[key] || DRAFT_TEMPLATES.dinner;
    return {
      stage: stageEditor,
      text: L(tpl.intro, loc),
      why: L([
        'Tap directly inside the draft box to change any day, name, or limit. Use Base / Soft / Firm / +Ask underneath to hear and compare how each wording lands before copying.',
        'Toca directamente na caixa do rascunho para mudar qualquer dia, nome ou limite. Usa Base / Suave / Firme / +Perg. abaixo para comparar como cada tom soa antes de copiares.',
        'Toque direto na caixa do rascunho para mudar dia, nome ou limite. Use Base / Suave / Firme / +Perg. abaixo para comparar como cada tom soa antes de copiar.',
        'Touche directement le cadre pour ajuster un jour, un prénom ou une limite. Utilise Base / Doux / Ferme / +Quest. dessous pour comparer chaque ton avant de copier.',
        'Toca dentro del borrador para cambiar día, nombre o límite. Usa Base / Suave / Firme / +Preg. abajo para comparar cómo suena cada tono antes de copiar.',
      ], loc),
      draft: L(tpl.line, loc),
      actions: draftControls(loc, [
        { label: L(STUDIO_UI.addQuestion, loc), run: 'tx:draft:ask' },
        { label: L(['More templates', 'Mais modelos', 'Mais modelos', 'Autres modèles', 'Más plantillas'], loc), run: 'tx:draft:0' },
      ]),
    };
  }
  if (sub === 'private') {
    return {
      stage: L([
        'Unsent Space · Private Release (Not Sent)',
        'Espaço Não Enviado · Desabafo Privado',
        'Espaço Não Enviado · Desabafo Privado',
        'Espace Non Envoyé · Défouloir Privé',
        'Espacio No Enviado · Desahogo Privado',
      ], loc),
      text: L([
        'Type whatever messy, unfiltered feeling is looping in your head into the box below—it stays strictly on your device and you don’t have to send a single word. When you feel lighter, pick a next step or close.',
        'Escreve abaixo tudo o que te pesa sem filtros—fica apenas no teu dispositivo e não tens de enviar uma única palavra. Quando te sentires mais leve, escolhe o passo seguinte ou fecha.',
        'Digite abaixo tudo o que está pesando sem filtros—fica só no seu aparelho e você não precisa enviar nada. Quando sentir alívio, escolha o próximo passo ou feche.',
        'Écris ci-dessous tout ce qui te pèse sans filtre—ça reste uniquement sur ton appareil et tu n’as rien à envoyer. Quand tu te sens plus léger, choisis la suite ou ferme.',
        'Escribe abajo todo lo que te pesa sin filtros—queda solo en tu dispositivo y no tienes que enviar nada. Cuando te sientas más ligero, elige el siguiente paso o cierra.',
      ], loc),
      why: L([
        'Putting raw thoughts into words lowers emotional intensity in the brain—often once you see what you really feel, the urge to send a heated text fades on its own.',
        'Passar pensamentos intensos para palavras reduz a carga emocional—muitas vezes, mal vês escrito o que sentes, passa a vontade de enviar uma mensagem a quente.',
        'Colocar pensamentos intensos no papel reduz a carga emocional—muitas vezes, só de ver escrito o que sente, a vontade de mandar uma mensagem quente já passa.',
        'Mettre des pensées brutes en mots réduit la charge émotionnelle—souvent, le simple fait de le voir écrit fait retomber l’envie d’envoyer un message à vif.',
        'Poner los pensamientos crudos en palabras baja la intensidad emocional—muchas veces, al verlo escrito, se disipa el impulso de escribir en caliente.',
      ], loc),
      actions: [
        { label: L(['30-sec grounding breath', 'Respirar 30 segundos', 'Respirar 30 segundos', 'Respirer 30 secondes', 'Respirar 30 segundos'], loc), run: 'tx:ground:0', primary: true },
        { label: L(['Do I need to reply?', 'Preciso de responder?', 'Preciso responder?', 'Dois-je répondre ?', '¿Tengo que responder?'], loc), run: 'tx:check:0' },
        { label: L(STUDIO_UI.donePause, loc), run: 'act:close' },
      ],
    };
  }
  return {
    stage: stageEditor,
    text: L([
      'Paste your rough notes or messy vent right in the box below (even third-person like “Need to tell Sarah I can’t make dinner Saturday, budget is tight”) and I’ll turn it into one calm, editable text right here—or start from a ready template:',
      'Cola as tuas notas soltas na caixa abaixo (mesmo na terceira pessoa, ex.: “Preciso dizer à Sara que não posso ir sábado, orçamento apertado”) e transformo-as já numa mensagem calma e editável—ou parte de um modelo:',
      'Cole suas notas soltas na caixa abaixo (mesmo em terceira pessoa, ex.: “Preciso dizer pra Sara que não posso sábado, grana curta”) e transformo agora numa mensagem calma e editável—ou comece de um modelo:',
      'Colle tes notes en vrac dans le champ ci-dessous (même à la 3e personne, ex. « Il faut dire à Alex que je ne peux pas samedi, je suis épuisée ») et j’en fais un message clair et modifiable ici—ou pars d’un modèle :',
      'Pega tus notas sueltas en la caja de abajo (incluso en tercera persona, ej. “Decirle a Sara que no puedo cenar el sábado, presupuesto ajustado”) y las convierto en un mensaje claro aquí—o parte de una plantilla:',
    ], loc),
    why: L([
      'Removes framing phrases (“I need to tell…”, “How do I say…”) while keeping every day, boundary, and condition you gave, so you can adjust the tone and copy only when it feels right.',
      'Retira as expressões de rascunho (“Preciso dizer…”) mantendo cada dia, limite e condição que deste, para ajustares o tom e copiares só quando estiver certo.',
      'Remove as expressões de rascunho (“Preciso dizer…”) mantendo cada dia, limite e condição que você deu, para ajustar o tom e copiar só quando sentir firmeza.',
      'Retire les tournures de brouillon (« Il faut dire… ») tout en gardant chaque date et limite, pour ajuster le ton et copier seulement quand c’est juste.',
      'Quita los rodeos de borrador (“Cómo le digo…”) manteniendo cada fecha, límite y condición que diste, para ajustar el tono y copiar solo cuando te encaje.',
    ], loc),
    actions: [
      { label: L(['Decline dinner (budget)', 'Recusar jantar (orçamento)', 'Recusar jantar (orçamento)', 'Décliner un dîner (budget)', 'Declinar cena (presupuesto)'], loc), run: 'tx:draft:tpl:dinner', primary: true },
      { label: L(['After-hours boundary', 'Limite pós-horário', 'Limite pós-horário', 'Limite hors horaires', 'Límite fuera de horario'], loc), run: 'tx:draft:tpl:work' },
      { label: L(['Cancel kindly', 'Desmarcar com calma', 'Desmarcar com calma', 'Annuler proprement', 'Cancelar con calma'], loc), run: 'tx:draft:tpl:cancel' },
      { label: L(['Ask for time', 'Pedir tempo para decidir', 'Pedir tempo para decidir', 'Demander un délai', 'Pedir tiempo'], loc), run: 'tx:draft:tpl:time' },
      { label: L(['Private unsent vent', 'Desabafo privado (não enviar)', 'Desabafo privado (não enviar)', 'Défouloir privé (ne pas envoyer)', 'Desahogo privado (no enviar)'], loc), run: 'tx:draft:private' },
    ],
  };
}

/** Format an inline draft produced from freeform user notes with full in-bubble refinement controls. */
export function buildInlineDraftReply(line: string, loc?: AppLocale): AvatarReply {
  return {
    stage: L([
      'Message Drafter · Ready to Edit & Tune',
      'Rascunho · Pronto a Editar e Ajustar',
      'Rascunho · Pronto para Editar e Ajustar',
      'Brouillon · Prêt à Ajuster et Copier',
      'Borrador · Listo para Editar y Ajustar',
    ], loc),
    text: L([
      'Read this as if it just landed on their phone. Check the details and edit anything that doesn’t sound like you.',
      'Lê como se a mensagem acabasse de chegar ao telemóvel da outra pessoa. Confirma os pormenores e ajusta o tom.',
      'Leia como se a mensagem tivesse acabado de chegar ao celular da outra pessoa. Confira os detalhes e ajuste o tom.',
      'Imagine que cette personne vient de recevoir ton message. Vérifie les détails et ajuste le ton.',
      'Imagina que esa persona acaba de recibir tu mensaje. Revisa los detalles y ajusta el tono.',
    ], loc),
    draft: line,
    actions: [
      { label: L(STUDIO_UI.copyDraft, loc), run: 'act:copy-inline-draft', primary: true },
      { label: L(STUDIO_UI.softer, loc), run: 'tx:draft:soft' },
      { label: L(STUDIO_UI.firmer, loc), run: 'tx:draft:firm' },
      { label: L(STUDIO_UI.addQuestion, loc), run: 'tx:draft:ask' },
      { label: L(STUDIO_UI.ownDig, loc), run: 'tx:draft:repair' },
      { label: L(STUDIO_UI.readAloud, loc), run: 'act:read-inline-draft' },
    ],
  };
}

// ── MODULE 4: In-Bubble Boundary & Refusal Studio (`tx:bound:*`) ──
function runBoundaries(sub: string, loc?: AppLocale): AvatarReply {
  const pushbackBtn: AvatarAction = {
    label: L(['If they push back', 'E se insistirem?', 'E se insistirem?', 'S’ils insistent', '¿Y si insisten?'], loc),
    run: 'tx:bound:pushback',
  };
  const backBtn: AvatarAction = {
    label: L(['More boundaries', 'Mais limites', 'Mais limites', 'Autres limites', 'Más límites'], loc),
    run: 'tx:bound:0',
  };

  const st1 = L([
    'Boundaries · Step 1 of 2 · Choose Your Approach',
    'Limites · Passo 1 de 2 · Escolher a Abordagem',
    'Limites · Passo 1 de 2 · Escolher a Abordagem',
    'Limites · Étape 1 sur 2 · Choisir ton Approche',
    'Límites · Paso 1 de 2 · Elegir tu Enfoque',
  ], loc);
  const st2 = L([
    'Boundaries · Step 2 of 2 · Script & Backup Plan',
    'Limites · Passo 2 de 2 · Frase e Plano de Reserva',
    'Limites · Passo 2 de 2 · Frase e Plano Reserva',
    'Limites · Étape 2 sur 2 · Phrase et Plan B',
    'Límites · Paso 2 de 2 · Frase y Respaldo Propio',
  ], loc);

  switch (sub) {
    case 'decline':
      return {
        tourStep: 1,
        tourTotal: 2,
        stage: st1,
        text: L([
          'One clean sentence beats a long apology. Pick how warm or firm you want your no to sound—next you’ll get an editable script plus a backup step if they push back:',
          'Uma frase limpa vale mais do que um pedido de desculpas longo. Escolhe quão cordial ou firme queres o teu não—a seguir recebes a frase editável e um plano de reserva se insistirem:',
          'Uma frase limpa vale mais que um textão de desculpas. Escolha quão cordial ou firme quer o seu não—em seguida você recebe a frase editável e um plano reserva se insistirem:',
          'Une phrase nette vaut mieux qu’une longue excuse. Choisis le degré de chaleur ou de fermeté—ensuite tu auras ta phrase modifiable et ton plan B s’ils insistent :',
          'Una frase limpia vale más que una disculpa larga. Elige cuán cálido o firme quieres tu no—luego tendrás tu frase editable y un respaldo si insisten:',
        ], loc),
        why: L([
          'Why we skip detailed excuses: giving three private reasons hands the other person three objections to argue against (“Oh, I can fix that for you!”). Naming your limit once stays respectful and unarguable.',
          'Porque evitamos desculpas detalhadas: dar três motivos privados entrega ao outro três argumentos para rebater. Nomear o limite uma vez continua respeitoso e firme.',
          'Por que evitar desculpas longas: dar três motivos privados entrega à outra pessoa três pontos para negociar. Nomear o limite uma vez continua respeitoso e claro.',
          'Pourquoi éviter les excuses détaillées : donner trois raisons privées offre trois prises pour te faire changer d’avis. Nommer ta limite une fois reste respectueux et clair.',
          'Por qué evitamos excusas largas: dar tres motivos privados ofrece tres puntos para negociar. Nombrar tu límite una vez sigue siendo respetuoso y claro.',
        ], loc),
        actions: [
          { label: L(['Warm & clear', 'Caloroso e claro', 'Caloroso e claro', 'Chaleureux et clair', 'Cálido y claro'], loc), run: 'tx:bound:decline:warm', primary: true },
          { label: L(['Firm & closed door', 'Firme e porta fechada', 'Firme e sem brecha', 'Ferme et sans porte ouverte', 'Firme y sin dejar puerta abierta'], loc), run: 'tx:bound:decline:firm' },
          { label: L(['Protect my energy/budget', 'Proteger energia/orçamento', 'Proteger energia/orçamento', 'Protéger mon énergie/budget', 'Proteger energía/presupuesto'], loc), run: 'tx:bound:decline:energy' },
          pushbackBtn,
        ],
      };
    case 'decline:warm':
      return {
        tourStep: 2,
        tourTotal: 2,
        stage: st2,
        text: L([
          'Warm without leaving room for guilt. Edit any wording inside the card below, compare tones underneath, and keep your self-controlled step in mind after sending:',
          'Cordial sem abrir espaço para culpa. Edita qualquer palavra no cartão abaixo, compara os tons e mantém o teu passo próprio após enviares:',
          'Cordial sem abrir brecha para culpa. Edite qualquer palavra no cartão abaixo, compare os tons e mantenha seu passo próprio após enviar:',
          'Chaleureux sans laisser place à la culpabilité. Ajuste un mot dans le cadre, compare les tons et garde ton étape personnelle après l’envoi :',
          'Cálido sin abrir puerta a la culpa. Edita cualquier palabra abajo, compara tonos y sostén tu paso propio al enviarlo:',
        ], loc),
        fallback: L([
          'Once sent, stop justifying and keep the evening or bandwidth you cleared—even if they feel briefly disappointed.',
          'Depois de enviares, não te justifiques mais e protege o tempo que libertaste—mesmo que fiquem momentaneamente desapontados.',
          'Depois de enviar, pare de se justificar e proteja o tempo que você liberou—mesmo se houver uma decepção passageira.',
          'Une fois envoyé, ne te justifie plus et protège ton temps—même s’il y a une légère déception passagère.',
          'Una vez enviado, deja de justificarte y protege el tiempo que liberaste—aunque haya una decepción pasajera.',
        ], loc),
        draft: L([
          'Thanks for thinking of me—I won’t be able to take this on, so I have to say no. Wishing you a smooth week.',
          'Obrigado por pensares em mim—não consigo assumir isto, por isso tenho de dizer não. Desejo-te uma óptima semana.',
          'Obrigada por lembrar de mim—não consigo assumir isso, então preciso dizer não. Desejo uma ótima semana.',
          'Merci d’avoir pensé à moi—je ne peux pas prendre ça en charge, je dois donc dire non. Belle semaine à toi.',
          'Gracias por pensar en mí—no puedo asumir esto, así que tengo que decir que no. Que tengas buena semana.',
        ], loc),
        actions: draftControls(loc, [pushbackBtn, backBtn]),
      };
    case 'decline:firm':
      return {
        tourStep: 2,
        tourTotal: 2,
        stage: st2,
        text: L([
          'Closes the door cleanly—no “maybe next time” that invites another round of pressure:',
          'Fecha a porta com nitidez—sem “talvez da próxima vez” que convida nova pressão:',
          'Fecha a porta com clareza—sem “talvez numa próxima” que convida nova cobrança:',
          'Ferme la porte nettement—pas de « peut-être une autre fois » qui relance la pression :',
          'Cierra la puerta con limpieza—sin “tal vez la próxima” que invite a más presión:',
        ], loc),
        fallback: L([
          'If they negotiate or ask twice, repeat your limit once calmly and step out of the loop—you do not need their agreement for a no to stand.',
          'Se insistirem ou perguntarem duas vezes, repete o limite uma vez com calma e sai do ciclo—não precisas de aprovação deles para o teu não valer.',
          'Se insistirem ou perguntarem de novo, repita o limite uma vez com calma e encerre—você não precisa da aprovação deles para seu não valer.',
          'S’ils insistent, répète ta limite une seule fois calmement et clos l’échange—ton non n’a pas besoin de leur accord pour tenir.',
          'Si insisten o preguntan otra vez, repite tu límite una sola vez con calma y cierra el tema—tu no no necesita su permiso para valer.',
        ], loc),
        draft: L([
          'I can’t commit to this, so please count me out. I want to be direct now so you can make other plans.',
          'Não posso comprometer-me com isto, por isso não contes comigo. Prefiro ser directo agora para poderes organizar outra solução.',
          'Não posso me comprometer com isso, então não conte comigo. Prefiro ser direto agora para você poder organizar outra solução.',
          'Je ne peux pas m’engager là-dessus, ne compte donc pas sur moi. Je préfère être clair tout de suite pour que tu puisses t’organiser autrement.',
          'No puedo comprometerme con esto, así que no cuentes conmigo. Prefiero ser claro ahora para que puedas organizarte de otro modo.',
        ], loc),
        actions: draftControls(loc, [pushbackBtn, backBtn]),
      };
    case 'decline:energy':
      return {
        tourStep: 2,
        tourTotal: 2,
        stage: st2,
        text: L([
          'Names your limit calmly without apologizing for having real capacity limits:',
          'Nomeia o teu limite com calma sem pedires desculpa por teres limites reais:',
          'Nomeia seu limite com calma sem pedir desculpa por ter limites reais:',
          'Nomme ta limite sereinement sans t’excuser d’avoir une capacité réelle :',
          'Nombra tu límite con serenidad sin disculparte por tener límites reales:',
        ], loc),
        fallback: L([
          'Keep your calendar blocked and treat your rest as a real commitment you don’t cancel under guilt.',
          'Mantém o teu calendário bloqueado e trata o descanso como um compromisso real que não cancelas por culpa.',
          'Mantenha sua agenda bloqueada e trate seu descanso como um compromisso real que não se cancela por culpa.',
          'Garde ton agenda bloqué et traite ton repos comme un vrai engagement qu’on n’annule pas par culpabilité.',
          'Mantén tu agenda bloqueada y trata tu descanso como un compromiso real que no cancelas por culpa.',
        ], loc),
        draft: L([
          'I’m at capacity right now and need to protect my rest, so I’m going to sit this one out.',
          'Estou no meu limite neste momento e preciso de proteger o meu descanso, por isso vou ficar de fora desta vez.',
          'Estou no meu limite agora e preciso proteger meu descanso, então vou ficar de fora desta vez.',
          'Je suis au maximum de ma capacité en ce moment et j’ai besoin de préserver mon repos, je vais donc passer mon tour.',
          'Estoy al límite de capacidad ahora y necesito cuidar mi descanso, así que esta vez no participaré.',
        ], loc),
        actions: draftControls(loc, [pushbackBtn, backBtn]),
      };
    case 'pushback':
      return {
        stage: L([
          'Boundaries · Handling Pushback Calmly',
          'Limites · Lidar Com Insistência Com Calma',
          'Limites · Lidar Com Insistência Com Calma',
          'Limites · Répondre à l’Insistance',
          'Límites · Manejar la Insistencia Con Calma',
        ], loc),
        text: L([
          'When someone pushes back or guilt-trips after you said no, use the broken-record rule: acknowledge their spot briefly, repeat your limit once, and do not add fresh excuses.',
          'Quando alguém insiste ou tenta criar culpa depois de dizeres não, usa a regra do disco riscado: reconhece o aperto deles, repete o limite uma vez e não dês novas desculpas.',
          'Quando alguém insiste ou tenta gerar culpa depois do seu não, use a regra do disco riscado: reconheça o aperto deles, repita seu limite uma vez e não crie desculpas novas.',
          'Quand quelqu’un insiste ou culpabilise après ton non, applique la règle du disque rayé : reconnais leur contrainte, répète ta limite une fois et n’ajoute aucune excuse.',
          'Cuando alguien insiste o busca culpa tras tu no, usa la regla del disco rayado: reconoce su apuro brevemente, repite tu límite una vez y no des excusas nuevas.',
        ], loc),
        why: L([
          'Adding new reasons signals that your first boundary wasn’t final and invites another round of negotiation. Calm repetition shows your answer is settled.',
          'Dar motivos novos sinaliza que o primeiro limite não era definitivo e convida nova negociação. Repetir com calma mostra que a decisão está fechada.',
          'Inventar novos motivos sinaliza que o primeiro limite era negociável e abre outra rodada de cobrança. Repetir com calma mostra que a decisão está firme.',
          'Ajouter de nouvelles raisons laisse croire que ta limite est négociable. Répéter calmement montre que ta réponse est définitive.',
          'Dar motivos nuevos sugiere que tu límite es negociable e invita a otra ronda de presión. Repetir con calma deja claro que la respuesta está cerrada.',
        ], loc),
        fallback: L([
          'Stop replying to follow-up persuasion and keep the time you protected. You are responsible for communicating clearly, not for fixing their frustration.',
          'Deixa de responder a insistências repetidas e mantém o tempo protegido. És responsável por comunicar com clareza, não por resolver a frustração deles.',
          'Pare de responder a insistências repetidas e proteja seu tempo. Você é responsável por falar com clareza, não por resolver a frustração deles.',
          'Ne réponds plus aux relances insistantes et garde ton temps protégé. Tu es responsable de ta clarté, pas de leur frustration.',
          'Deja de responder a la persuasión repetida y protege tu tiempo. Eres responsable de hablar claro, no de resolver su frustración.',
        ], loc),
        draft: L([
          'I hear that this puts you in a tight spot, and I’m still not able to take it on. I hope it comes together smoothly.',
          'Percebo que isso te deixe numa situação apertada, mas continuo sem poder assumir isto. Espero que consigas resolver tudo bem.',
          'Entendo que isso aperte as coisas aí, mas continuo sem conseguir assumir. Espero que consiga resolver tudo bem.',
          'Je comprends que ça te mette dans une situation délicate, et je ne peux toujours pas le prendre en charge. J’espère que ça va s’arranger au mieux.',
          'Entiendo que esto te deja en un apuro, y aun así sigo sin poder asumirlo. Espero que salga bien.',
        ], loc),
        actions: draftControls(loc, [
          { label: L(['30-sec grounding breath', 'Respirar 30 segundos', 'Respirar 30 segundos', 'Respirer 30 secondes', 'Respirar 30 segundos'], loc), run: 'tx:ground:0' },
          backBtn,
        ]),
      };
    case 'capacity':
      return {
        tourStep: 1,
        tourTotal: 2,
        stage: st1,
        text: L([
          'Stretched too thin? State your real bandwidth clearly instead of silently burning out. Pick the work or energy boundary you need right now:',
          'Com sobrecarga? Declara a tua capacidade real com clareza em vez de te esgotares em silêncio. Escolhe o limite de trabalho ou energia:',
          'Sobrecarregado? Declare sua capacidade real com clareza em vez de se esgotar em silêncio. Escolha o limite de trabalho ou energia:',
          'Débordé ? Énonce ta vraie disponibilité clairement au lieu de t’épuiser en silence. Choisis la limite professionnelle ou d’énergie voulue :',
          '¿Sobrecargado? Expresa tu capacidad real con claridad en vez de agotarte en silencio. Elige el límite laboral o de energía:',
        ], loc),
        why: L([
          'Silently absorbing extra work trains people to assume you have unlimited room. Naming your exact limit early keeps quality high and prevents resentment.',
          'Absorver trabalho extra em silêncio leva os outros a assumir que tens margem infinita. Nomear o limite cedo protege a qualidade e evita desgaste.',
          'Absorver demandas extras em silêncio faz os outros acharem que você tem folga infinita. Nomear o limite cedo evita esgotamento e ressentimento.',
          'Absorber des tâches en silence laisse croire que tu es toujours disponible. Nommer ta limite tôt protège ton énergie et évite le ressentiment.',
          'Absorber trabajo extra en silencio hace creer que tienes margen infinito. Nombrar tu límite a tiempo evita agotamiento y resentimiento.',
        ], loc),
        actions: [
          { label: L(['Protect after-hours / weekend', 'Proteger pós-horário / fim-de-semana', 'Proteger pós-horário / fim de semana', 'Protéger mes soirées / week-ends', 'Proteger tardes / fin de semana'], loc), run: 'tx:bound:cap:hours', primary: true },
          { label: L(['Offer smaller scope (review only)', 'Oferecer apoio limitado', 'Oferecer escopo menor', 'Limiter mon périmètre', 'Ofrecer alcance menor'], loc), run: 'tx:bound:cap:scope' },
          { label: L(['Ask what drops if this is urgent', 'Perguntar o que sai se for urgente', 'Perguntar o que sai se for urgente', 'Demander quoi décaler si c’est urgent', 'Preguntar qué se pospone'], loc), run: 'tx:bound:cap:tradeoff' },
          pushbackBtn,
        ],
      };
    case 'cap:hours':
      return {
        tourStep: 2,
        tourTotal: 2,
        stage: st2,
        text: L([
          'Sets a calm, professional line without sounding defensive—edit your exact cutoff hour below:',
          'Define um limite calmo e profissional sem estares na defensiva—ajusta a tua hora exacta abaixo:',
          'Define um limite calmo e profissional sem parecer defensivo—ajuste seu horário exato abaixo:',
          'Pose une limite calme et professionnelle sans te défendre—ajuste ton heure exacte ci-dessous :',
          'Marca un límite profesional y sereno sin ponerte a la defensiva—ajusta tu hora exacta abajo:',
        ], loc),
        fallback: L([
          'Silence work notifications after your cutoff time—don’t wait for someone else’s permission to log off.',
          'Silencia as notificações de trabalho depois da tua hora—não esperes permissão de ninguém para desligar.',
          'Silencie notificações do trabalho após o horário—não espere permissão de ninguém para desconectar.',
          'Coupe les notifications pro après ton heure—n’attends le feu vert de personne pour déconnecter.',
          'Silencia notificaciones laborales tras tu hora—no esperes permiso de nadie para desconectar.',
        ], loc),
        draft: L([
          'I step away from messages after 6 pm and on weekends so I can reset. I’ll review this first thing Monday and update you by noon.',
          'Desligo das mensagens depois das 18h e aos fins-de-semana para descansar. Vejo isto logo na segunda-feira de manhã e dou-te retorno até ao meio-dia.',
          'Fico fora das mensagens após as 18h e nos fins de semana para descansar. Olho isso na segunda de manhã e te atualizo até o meio-dia.',
          'Je coupe mes messages après 18 h et le week-end pour souffler. Je regarde ça lundi matin en priorité et je te fais un retour avant midi.',
          'Desconecto de los mensajes después de las 18 h y los fines de semana para descansar. Lo reviso el lunes a primera hora y te escribo antes del mediodía.',
        ], loc),
        actions: draftControls(loc, [pushbackBtn, backBtn]),
      };
    case 'cap:scope':
      return {
        tourStep: 2,
        tourTotal: 2,
        stage: st2,
        text: L([
          'Separates offering a clean hand from silently owning the entire project:',
          'Separa dar uma ajuda pontual de assumir o projecto inteiro em silêncio:',
          'Separa dar uma ajuda pontual de assumir o projeto inteiro em silêncio:',
          'Sépare un coup de main ciblé d’une prise en charge totale en silence :',
          'Separa echar una mano puntual de cargar con todo el proyecto en silencio:',
        ], loc),
        fallback: L([
          'Send only the review notes you promised—do not step in to rewrite their file or rescue the deadline.',
          'Envia apenas os comentários que prometeste—não reescrevas o ficheiro deles nem salves o prazo sozinho.',
          'Envie apenas os comentários prometidos—não refaça o arquivo deles nem salve o prazo sozinho.',
          'Envoie uniquement les remarques promises—ne réécris pas leur document à leur place.',
          'Envía solo las notas prometidas—no rehagas su archivo ni rescates su fecha límite.',
        ], loc),
        draft: L([
          'I can review your draft for 20 minutes on Wednesday, but I can’t take ownership of the edits or final slides.',
          'Posso rever o teu rascunho durante 20 minutos na quarta-feira, mas não posso assumir as alterações nem os diapositivos finais.',
          'Posso revisar seu rascunho por 20 minutos na quarta, mas não consigo assumir as edições nem os slides finais.',
          'Je peux relire ton brouillon pendant 20 minutes mercredi, mais je ne peux pas prendre en charge les modifications ni la présentation finale.',
          'Puedo revisar tu borrador 20 minutos el miércoles, pero no puedo asumir las ediciones ni la presentación final.',
        ], loc),
        actions: draftControls(loc, [pushbackBtn, backBtn]),
      };
    case 'cap:tradeoff':
      return {
        tourStep: 2,
        tourTotal: 2,
        stage: st2,
        text: L([
          'Puts the prioritization decision back where it belongs instead of absorbing invisible overtime:',
          'Devolve a decisão de prioridade a quem decide em vez de absorveres horas extra invisíveis:',
          'Devolve a decisão de prioridade para quem decide em vez de absorver hora extra invisível:',
          'Replace l’arbitrage des priorités au bon endroit au lieu d’absorber des heures cachées :',
          'Devuelve la decisión de prioridad a su sitio en lugar de absorber horas extra invisibles:',
        ], loc),
        fallback: L([
          'Hold your normal stop time until they confirm in writing which existing task moves out.',
          'Mantém a tua hora normal de saída até confirmarem qual das tarefas actuais sai desta semana.',
          'Mantenha seu horário normal até confirmarem qual tarefa atual sai desta semana.',
          'Garde ton heure de fin habituelle tant qu’ils ne confirment pas quelle tâche décale.',
          'Mantén tu hora habitual de cierre hasta que confirmen qué tarea actual se mueve.',
        ], loc),
        draft: L([
          'My week is full with X and Y. If you need this finished by Thursday, which of those two should move to next week?',
          'A minha semana está cheia com X e Y. Se precisas disto pronto até quinta-feira, qual desses dois deve passar para a próxima semana?',
          'Minha semana está cheia com X e Y. Se você precisa disso pronto até quinta, qual desses dois deve ir para a semana que vem?',
          'Ma semaine est déjà complète avec X et Y. Si tu as besoin de ça pour jeudi, lequel des deux veux-tu décaler à la semaine prochaine ?',
          'Mi semana ya está llena con X e Y. Si necesitas esto para el jueves, ¿cuál de esos dos movemos a la próxima semana?',
        ], loc),
        actions: draftControls(loc, [pushbackBtn, backBtn]),
      };
    case 'chores':
      return {
        tourStep: 1,
        tourTotal: 2,
        stage: st1,
        text: L([
          'When you’re still sending reminders, the work isn’t actually shared. Pick what matches your home right now—including if they refuse to share turns:',
          'Se ainda és tu quem manda lembretes, o trabalho não está realmente dividido. Escolhe o que retrata a tua casa agora—mesmo que recusem revezar:',
          'Se você ainda precisa mandar lembretes, a tarefa não está dividida de verdade. Escolha o que retrata sua casa agora—mesmo se recusarem revezar:',
          'Si tu envoies encore des rappels, la charge n’est pas vraiment partagée. Choisis ta situation actuelle—même s’ils refusent d’alterner :',
          'Si sigues mandando recordatorios, la carga no está realmente repartida. Elige lo que pasa en tu casa ahora—incluso si se niegan a turnarse:',
        ], loc),
        why: L([
          'Tracking, reminding, and noticing what needs doing is hidden emotional labor. Naming what’s really happening lets us build either a clean agreement or a boundary you control completely yourself.',
          'Acompanhar, lembrar e reparar no que falta é trabalho invisível. Nomear o que se passa permite criar um acordo claro ou um limite que controlas por inteiro.',
          'Acompanhar, lembrar e notar o que falta é trabalho invisível. Nomear o cenário real permite montar um acordo claro ou um limite que você controla sozinho.',
          'Suivre, rappeler et anticiper est une charge mentale invisible. Nommer la réalité permet de poser soit un accord net, soit une limite que tu contrôles seul.',
          'Seguir, recordar y notar lo pendiente es carga invisible. Nombrar lo real permite armar un acuerdo claro o un límite que controles por completo.',
        ], loc),
        actions: [
          { label: L(['They won’t take turns (refusal)', 'Não querem revezar (recusa)', 'Não querem revezar (recusa)', 'Ils refusent de partager', 'Se niegan a turnarse'], loc), run: 'tx:bound:chores:refuse', primary: true },
          { label: L(['We agreed, but it keeps slipping', 'Combinámos, mas falha sempre', 'Combinamos, mas sempre falha', 'On s’est mis d’accord, mais ça glisse', 'Lo acordamos, pero siempre falla'], loc), run: 'tx:bound:chores:slips' },
          { label: L(['Haven’t set a clear rule yet', 'Ainda não há regra clara', 'Ainda não combinamos regra', 'Pas encore de règle claire', 'Aún no hay regla clara'], loc), run: 'tx:bound:chores:new' },
        ],
      };
    case 'chores:refuse':
      return {
        tourStep: 2,
        tourTotal: 2,
        stage: st2,
        text: L([
          'Stop negotiating turns they already refused. State plainly what you will cover and move to a boundary you control yourself—no chasing, no scorekeeping:',
          'Deixa de negociar turnos que já recusaram. Diz claramente o que vais cobrir e passa a um limite que controlas sozinho—sem perseguir nem somar ressentimentos:',
          'Pare de negociar turnos que já recusaram. Diga com clareza o que você vai cobrir e passe a um limite sob seu controle—sem cobrar nem acumular rancor:',
          'Arrête de négocier un partage qu’ils ont déjà refusé. Dis simplement ce que tu prends en charge et passe à une limite que tu contrôles seul :',
          'Deja de negociar turnos que ya rechazaron. Di claramente qué cubrirás tú y pasa a un límite que controles por tu cuenta:',
        ], loc),
        fallback: L([
          'Handle ONLY your own share, stop sending reminders, and let the unfinished part stay visibly with them.',
          'Faz APENAS a tua parte, pára de mandar lembretes e deixa o que faltar visivelmente do lado deles.',
          'Faça APENAS a sua parte, pare de mandar lembretes e deixe o restante visivelmente do lado deles.',
          'Gère UNIQUEMENT ta part, arrête les rappels et laisse ce qui reste de leur côté.',
          'Haz SOLO tu parte, deja de enviar recordatorios y deja lo pendiente visiblemente de su lado.',
        ], loc),
        draft: L([
          'I’d like us to share the work fairly. Since taking turns isn’t working, I’ll handle my own share and stop tracking the rest. If you want to divide this differently later, let me know what you’re taking on.',
          'Gostava que dividíssemos o trabalho de forma justa. Como revezar não está a resultar, vou tratar da minha parte e deixar de controlar o resto. Se quiseres dividir isto doutra forma depois, diz-me o que vais assumir.',
          'Queria que dividíssemos as tarefas de forma justa. Como revezar não está funcionando, vou cuidar da minha parte e parar de cobrar o resto. Se quiser dividir diferente depois, me diga o que você vai assumir.',
          'J’aimerais qu’on partage les tâches équitablement. Comme alterner ne fonctionne pas, je vais gérer ma part et arrêter de suivre le reste. Si tu veux répartir autrement plus tard, dis-moi ce que tu prends en charge.',
          'Me gustaría que repartiéramos las tareas de forma justa. Como turnarnos no funciona, me encargaré de mi parte y dejaré de llevar el control del resto. Si luego quieres repartirlo distinto, dime qué vas a asumir.',
        ], loc),
        actions: draftControls(loc, [backBtn]),
      };
    case 'chores:slips':
      return {
        tourStep: 2,
        tourTotal: 2,
        stage: st2,
        text: L([
          'Resets the agreement cleanly without keeping score or turning it into a fight:',
          'Volta a alinhar o combinado sem guardar rancor nem transformar isto numa discussão:',
          'Realinha o combinado sem cobrança passiva nem desgaste desnecessário:',
          'Recadre l’accord proprement sans tenir de comptes ni lancer une dispute :',
          'Reajusta el acuerdo con calma sin llevar la cuenta ni escalar a pelea:',
        ], loc),
        fallback: L([
          'If it slips again after this check-in, stop reminding and switch to handling only your own share.',
          'Se voltar a falhar depois desta conversa, pára de lembrar e passa a tratar apenas da tua parte.',
          'Se falhar de novo depois desta conversa, pare de cobrar e passe a cuidar apenas da sua parte.',
          'Si ça glisse encore après ce point, arrête les rappels et passe uniquement à ta part.',
          'Si vuelve a fallar después de esto, deja de recordar y ocúpate solo de tu parte.',
        ], loc),
        draft: L([
          'I’d like us to share the chores fairly. We tried our last plan and it’s been slipping—can we agree today on who handles what and by when?',
          'Gostava que dividíssemos as tarefas de forma justa. Tentámos o último plano mas tem falhado—podemos combinar hoje quem trata de quê e até quando?',
          'Queria que dividíssemos as tarefas de forma justa. Tentamos o último combinado mas tem falhado—podemos definir hoje quem faz o quê e até quando?',
          'J’aimerais qu’on partage les tâches équitablement. Notre dernier plan a glissé—peut-on fixer aujourd’hui qui fait quoi et pour quand ?',
          'Me gustaría repartir las tareas de forma justa. El último plan se nos fue cayendo—¿podemos acordar hoy quién hace qué y para cuándo?',
        ], loc),
        actions: draftControls(loc, [
          { label: L(['What if they still refuse?', 'E se continuarem a recusar?', 'E se ainda recusarem?', 'Et s’ils refusent encore ?', '¿Y si siguen negándose?'], loc), run: 'tx:bound:chores:refuse' },
          backBtn,
        ]),
      };
    case 'chores:new':
      return {
        tourStep: 2,
        tourTotal: 2,
        stage: st2,
        text: L([
          'Makes invisible work visible in one calm question instead of building quiet resentment:',
          'Torna o trabalho invisível claro numa única pergunta calma em vez de acumulares silêncio:',
          'Torna o trabalho invisível claro em uma pergunta calma em vez de acumular desgaste:',
          'Rend la charge invisible concrète en une seule question calme :',
          'Hace visible la carga invisible en una sola pregunta serena:',
        ], loc),
        fallback: L([
          'If they avoid setting a split, state clearly what you will handle on your own and stop covering the rest silently.',
          'Se evitarem combinar a divisão, define claramente o que vais cobrir sozinho e deixa de tapar o resto em silêncio.',
          'Se evitarem definir a divisão, diga claramente o que você vai cobrir sozinho e pare de cobrir o resto em silêncio.',
          'S’ils évitent de trancher, fixe clairement ce que tu prends seul et arrête de compenser en silence.',
          'Si evitan acordar el reparto, define qué cubrirás tú y deja de compensar el resto en silencio.',
        ], loc),
        draft: L([
          'We haven’t set a clear split for the house tasks yet. When is a good 10 minutes this week to decide who handles what?',
          'Ainda não definimos uma divisão clara para as tarefas cá de casa. Quando tens 10 minutos esta semana para combinarmos quem trata de quê?',
          'Ainda não definimos uma divisão clara para as tarefas da casa. Quando você tem 10 minutos esta semana para combinarmos quem cuida de quê?',
          'On n’a pas encore posé de répartition claire pour les tâches de la maison. Quand as-tu 10 minutes cette semaine pour décider qui gère quoi ?',
          'Aún no fijamos un reparto claro de las tareas de casa. ¿Cuándo tienes 10 minutos esta semana para decidir quién se encarga de qué?',
        ], loc),
        actions: draftControls(loc, [backBtn]),
      };
    case 'event':
      return {
        tourStep: 1,
        tourTotal: 2,
        stage: st1,
        text: L([
          'Keep group plans clear without carrying everyone else’s hesitation. Pick what fits best:',
          'Mantém os planos de grupo claros sem carregares a indecisão de toda a gente. Escolhe o que encaixa:',
          'Mantenha os planos em grupo claros sem carregar a indecisão de todo mundo. Escolha o que encaixa:',
          'Garde un plan de groupe net sans porter l’hésitation de tout le monde. Choisis ce qui correspond :',
          'Mantén el plan grupal claro sin cargar con la indecisión de todos. Elige lo que encaje:',
        ], loc),
        why: L([
          'Open-ended plans trap the organizer into chasing silent group chats. Setting a cutoff or stepping back cleanly respects everyone’s time.',
          'Planos sem prazo prendem quem organiza a perseguir chats silenciosos. Definir hora limite ou recuar respeita o tempo de todos.',
          'Planos sem prazo prendem quem organiza a ficar cobrando grupos silenciosos. Dar um prazo ou recuar respeita o tempo de todos.',
          'Un plan sans échéance oblige l’organisateur à relancer sans fin. Poser une limite ou passer la main respecte le temps de chacun.',
          'Un plan sin plazo atrapa a quien organiza persiguiendo chats mudos. Fijar hora límite o dar un paso atrás respeta el tiempo de todos.',
        ], loc),
        actions: [
          { label: L(['Set a clear RSVP cutoff', 'Definir prazo de confirmação', 'Definir prazo de confirmação', 'Fixer une heure limite', 'Fijar hora límite'], loc), run: 'tx:bound:event:cutoff', primary: true },
          { label: L(['Step back from hosting', 'Deixar de organizar desta vez', 'Abrir mão de organizar', 'Ne pas organiser cette fois', 'Dejar de organizar esta vez'], loc), run: 'tx:bound:event:host' },
          backBtn,
        ],
      };
    case 'event:cutoff':
      return {
        tourStep: 2,
        tourTotal: 2,
        stage: st2,
        text: L([
          'Replaces endless group-chat nudging with one clear, friendly clock:',
          'Substitui insistências sem fim por uma hora clara e tranquila:',
          'Substitui cobranças sem fim por um horário claro e leve:',
          'Remplace les relances sans fin par un repère net et détendu :',
          'Cambia los recordatorios infinitos por una hora clara y amable:',
        ], loc),
        fallback: L([
          'Book strictly for the people who replied by the cutoff—no extra last-minute nudges.',
          'Reserva apenas para quem respondeu até ao prazo—sem mais lembretes de última hora.',
          'Reserve apenas para quem respondeu até o prazo—sem novas cobranças de última hora.',
          'Réserve uniquement pour les réponses reçues à temps—sans relance supplémentaire.',
          'Reserva solo para quienes respondan antes de la hora límite—sin recordatorios extra.',
        ], loc),
        draft: L([
          'Quick update: I’m booking the table tonight at 7 pm. Let me know before then if you’d like a seat—otherwise we’ll catch you next time.',
          'Actualização rápida: vou fazer a reserva hoje às 19h. Avisa-me até lá se quiseres lugar—senão fica para a próxima.',
          'Atualização rápida: vou fazer a reserva hoje às 19h. Me avise até lá se quiser lugar—se não der, nos vemos na próxima.',
          'Petit point : je réserve la table ce soir à 19 h. Dis-moi avant si tu veux une place—sinon ce sera pour la prochaine fois.',
          'Aviso rápido: reservo la mesa hoy a las 19 h. Avísame antes si quieres sitio—si no, nos vemos en la próxima.',
        ], loc),
        actions: draftControls(loc, [backBtn]),
      };
    case 'event:host':
      return {
        tourStep: 2,
        tourTotal: 2,
        stage: st2,
        text: L([
          'Steps out of default hosting gracefully while still showing warmth:',
          'Sai do papel automático de anfitrião com leveza sem perder o carinho:',
          'Sai do papel automático de anfitrião com leveza sem perder o carinho:',
          'Quitte le rôle d’hôte par défaut avec élégance tout en gardant la chaleur :',
          'Sale del rol automático de anfitrión con calma y cercanía:',
        ], loc),
        fallback: L([
          'Let someone else pick up the logistics—resist stepping back in to quietly rescue it.',
          'Deixa outra pessoa pegar na organização—resiste a voltar atrás para salvar tudo em silêncio.',
          'Deixe outra pessoa assumir a organização—resista a voltar para salvar tudo em silêncio.',
          'Laisse quelqu’un d’autre prendre le relais—ne rattrape pas l’organisation en silence.',
          'Deja que otra persona organice—resiste volver a rescatarlo en silencio.',
        ], loc),
        draft: L([
          'I won’t be able to host this time around, though I’d still love to attend if someone else wants to organize.',
          'Desta vez não vou conseguir receber nem organizar, mas adorava aparecer se outra pessoa quiser pegar nisto.',
          'Desta vez não consigo organizar nem receber em casa, mas adoraria participar se outra pessoa quiser tocar.',
          'Je ne pourrai pas recevoir cette fois-ci, mais je viendrai avec plaisir si quelqu’un d’autre souhaite organiser.',
          'Esta vez no puedo ser anfitrión ni organizar, pero me encantará asistir si alguien más quiere encargarse.',
        ], loc),
        actions: draftControls(loc, [backBtn]),
      };
    default:
      return {
        stage: L([
          'Boundaries · Pick Your Situation',
          'Limites · Escolhe a Tua Situação',
          'Limites · Escolha Sua Situação',
          'Limites · Choisis ta Situation',
          'Límites · Elige tu Situación',
        ], loc),
        text: L([
          'Build a boundary right here in 2 quick steps. Pick what you’re facing—each path gives you an editable message plus a concrete fallback step you control yourself even if they push back:',
          'Constrói um limite aqui mesmo em 2 passos rápidos. Escolhe o que estás a enfrentar—cada caminho dá-te uma mensagem editável e um passo que controlas sozinho mesmo que insistam:',
          'Construa um limite aqui mesmo em 2 passos rápidos. Escolha o que está enfrentando—cada caminho traz uma mensagem editável e um passo sob seu controle mesmo se insistirem:',
          'Construis une limite ici en 2 étapes rapides. Choisis ta situation—chaque parcours te donne un message modifiable plus une étape que tu contrôles même s’ils insistent :',
          'Construye un límite aquí en 2 pasos rápidos. Elige qué enfrentas—cada camino te da un mensaje editable y un respaldo que controlas tú incluso si insisten:',
        ], loc),
        why: L([
          'A real boundary isn’t about forcing someone else to agree—it’s naming your limit clearly and knowing in advance what YOU will do if they test it.',
          'Um limite real não obriga ninguém a concordar—é declarar onde paras e saber de antemão o que TU vais fazer se o testarem.',
          'Um limite real não depende de convencer ninguém—é declarar onde você para e saber antes o que VOCÊ vai fazer se insistirem.',
          'Une vraie limite ne dépend pas de leur accord—c’est nommer ton cadre et savoir d’avance ce que TU feras s’ils le testent.',
          'Un límite real no depende de que estén de acuerdo—es nombrar tu marco y saber de antemano qué harás TÚ si lo prueban.',
        ], loc),
        actions: [
          { label: L(['Say no to a request', 'Dizer não a um pedido', 'Dizer não a um pedido', 'Dire non à une demande', 'Decir no a una petición'], loc), run: 'tx:bound:decline', primary: true },
          { label: L(['Work / stretched too thin', 'Trabalho / sobrecarga', 'Trabalho / sobrecarga', 'Travail / surmenage', 'Trabajo / sobrecarga'], loc), run: 'tx:bound:capacity' },
          { label: L(['Uneven chores / mental load', 'Tarefas desiguais', 'Tarefas desiguais', 'Tâches inégales', 'Tareas desiguales'], loc), run: 'tx:bound:chores' },
          { label: L(['Group event / hosting', 'Evento / organizar', 'Evento / organizar', 'Événement / recevoir', 'Evento / organizar'], loc), run: 'tx:bound:event' },
          pushbackBtn,
        ],
      };
  }
}

// ── MODULE 5: In-Bubble Trust Repair & Space Protocol (`tx:repair:*`) ──
const REPAIR_ADMIT: Record<string, L5> = {
  promise: [
    'I didn’t keep my promise.',
    'Não cumpri a minha promessa.',
    'Eu não cumpri minha promessa.',
    'Je n’ai pas tenu ma promesse.',
    'No cumplí mi promesa.',
  ],
  words: [
    'What I said was hurtful.',
    'O que eu disse foi magoante.',
    'O que eu disse machucou você.',
    'Ce que j’ai dit était blessant.',
    'Lo que dije fue hiriente.',
  ],
  secret: [
    'I shared something you told me in confidence without asking you.',
    'Partilhei algo que me confiaste sem te pedir permissão.',
    'Compartilhei algo que você me contou em confiança sem perguntar.',
    'J’ai partagé quelque chose que tu m’avais confié sans te demander.',
    'Compartí algo que me contaste en confianza sin preguntarte.',
  ],
  joke: [
    'My joke missed the mark and landed hurtfully.',
    'A minha piada passou dos limites e magoou-te.',
    'Minha piada passou do ponto e te machucou.',
    'Ma blague était déplacée et t’a blessé.',
    'Mi broma estuvo fuera de lugar y te hirió.',
  ],
};

const REPAIR_STEP: Record<string, Record<string, L5>> = {
  promise: {
    act: [
      'I’ll cover the part I still can and confirm what’s left today.',
      'Vou tratar hoje da parte que ainda depende de mim e confirmar-te o resto.',
      'Vou resolver hoje a parte que ainda depende de mim e te confirmar o resto.',
      'Je prends en charge aujourd’hui ce que je peux encore faire et je te confirme le reste.',
      'Me encargaré hoy de la parte que aún puedo cubrir y te confirmo el resto.',
    ],
    done: [
      'I’ve already taken a concrete step to put it right.',
      'Já dei um passo concreto para corrigir isto.',
      'Já tomei uma atitude concreta para corrigir isso.',
      'J’ai déjà fait un pas concret pour réparer ça.',
      'Ya di un paso concreto para enmendarlo.',
    ],
    check: [
      'I’ll check what I can reliably put right before making any new promise.',
      'Vou verificar o que consigo corrigir de facto antes de prometer seja o que for.',
      'Vou checar o que consigo corrigir de verdade antes de fazer outra promessa.',
      'Je vérifie d’abord ce que je peux vraiment réparer avant de faire une nouvelle promesse.',
      'Revisaré qué puedo enmendar de verdad antes de hacer otra promesa.',
    ],
  },
  words: {
    act: [
      'I’ll correct what I said directly without shifting blame.',
      'Vou corrigir directamente o que disse sem te culpar.',
      'Vou corrigir diretamente o que disse sem transferir a culpa.',
      'Je vais corriger ce que j’ai dit sans rejeter la faute sur toi.',
      'Voy a corregir lo que dije sin echar culpas.',
    ],
    done: [
      'I’ve taken a step to make amends.',
      'Já dei um passo para reparar o erro.',
      'Já tomei uma atitude para reparar o erro.',
      'J’ai déjà fait un geste pour réparer.',
      'Ya di un paso para enmendarlo.',
    ],
    check: [
      'I’m taking time to listen rather than making excuses.',
      'Estou disposto a ouvir-te sem arranjar desculpas.',
      'Quero te ouvir sem inventar desculpas.',
      'Je prends le temps d’écouter plutôt que de me chercher des excuses.',
      'Me tomo el tiempo de escuchar sin poner excusas.',
    ],
  },
  secret: {
    act: [
      'If I can limit the spread without repeating it further, I will.',
      'Se puder travar o alcance sem repetir o assunto, vou fazê-lo.',
      'Se eu puder conter o alcance sem repetir o assunto, vou fazer isso.',
      'Si je peux en limiter la diffusion sans rien répéter, je le ferai.',
      'Si puedo frenar que se siga difundiendo sin repetirlo, lo haré.',
    ],
    done: [
      'I’ve taken a step to protect your privacy.',
      'Já tomei uma medida para proteger a tua privacidade.',
      'Já tomei uma atitude para proteger sua privacidade.',
      'J’ai déjà agi pour protéger ta vie privée.',
      'Ya tomé una medida para proteger tu privacidad.',
    ],
    check: [
      'I’ll keep everything private and wait for your lead before contacting anyone else.',
      'Vou manter tudo em sigilo e esperar pela tua orientação antes de falar com mais alguém.',
      'Vou manter tudo em sigilo e esperar sua orientação antes de falar com qualquer outra pessoa.',
      'Je garde tout confidentiel et j’attends ton avis avant de contacter qui que ce soit.',
      'Mantendré todo en privado y esperaré tu señal antes de hablar con alguien más.',
    ],
  },
  joke: {
    act: [
      'I’m owning it plainly instead of brushing it off as humor.',
      'Assumo-o claramente em vez de me esconder atrás do humor.',
      'Assumo isso de frente em vez de dizer que era só brincadeira.',
      'Je l’assume clairement au lieu de me cacher derrière l’humour.',
      'Lo asumo con claridad en vez de escudarme en que era broma.',
    ],
    done: [
      'I’ve already cleared it up so it doesn’t linger.',
      'Já esclareci o assunto para não ficar no ar.',
      'Já deixei claro para não ficar no ar.',
      'J’ai déjà clarifié les choses pour que ça ne traîne pas.',
      'Ya lo aclaré para que no quede en el aire.',
    ],
    check: [
      'I’ll pause before turning a tender topic into a joke again.',
      'Vou parar e pensar antes de fazer piadas com algo sensível.',
      'Vou pausar antes de fazer piada com algo sensível de novo.',
      'Je ferai pause avant de plaisanter sur un sujet sensible.',
      'Haré una pausa antes de bromear con algo sensible.',
    ],
  },
};

const REPAIR_FUTURE: Record<string, L5> = {
  promise: [
    'Next time I’ll tell you early if I can’t follow through.',
    'Da próxima vez aviso-te cedo se não conseguir cumprir.',
    'Da próxima vez vou te avisar cedo se não conseguir cumprir.',
    'La prochaine fois, je te préviendrai tôt si je ne peux pas tenir.',
    'La próxima vez te avisaré con tiempo si no puedo cumplir.',
  ],
  words: [
    'Going forward, I’ll pause before speaking when I’m upset.',
    'Daqui em diante vou fazer uma pausa antes de falar quando estiver alterado.',
    'Daqui pra frente vou pausar antes de falar quando estiver chateado.',
    'Désormais, je ferai une pause avant de parler quand je suis contrarié.',
    'De ahora en adelante haré una pausa antes de hablar cuando esté molesto.',
  ],
  secret: [
    'Next time I’ll ask before sharing anything personal.',
    'Da próxima vez pergunto-te antes de partilhar qualquer coisa pessoal.',
    'Da próxima vez vou perguntar antes de compartilhar algo pessoal.',
    'La prochaine fois, je te demanderai avant de partager quoi que ce soit de personnel.',
    'La próxima vez preguntaré antes de compartir algo personal.',
  ],
  joke: [
    'I’ll check my tone instead of making jokes at your expense.',
    'Vou ter atenção ao tom em vez de fazer piadas à tua custa.',
    'Vou cuidar do meu tom em vez de fazer piada às suas custas.',
    'Je ferai attention à mon ton au lieu de plaisanter à tes dépens.',
    'Cuidaré mi tono en lugar de bromear a tu costa.',
  ],
};

function runRepair(sub: string, loc?: AppLocale): AvatarReply {
  if (sub === 'space') {
    return {
      privateDraft: true,
      tourStep: 3,
      tourTotal: 3,
      stage: L([
        'Trust Repair · Respecting Space (Private Plan)',
        'Reparar Confiança · Respeitar Espaço (Plano Privado)',
        'Reparar Confiança · Respeitar Espaço (Plano Privado)',
        'Réparer · Respecter l’Espace (Plan Privé)',
        'Reparar · Respetar Espacio (Plan Privado)',
      ], loc),
      text: L([
        'Private Repair Plan—do not send a message right now. Respecting their request for space IS the repair. Follow through quietly on what you control, and let them decide if and when they reopen the conversation.',
        'Plano privado de reparação—não envies mensagem agora. Respeitar o pedido de espaço É a verdadeira reparação. Cumpre em silêncio o que depende de ti e deixa-os decidir se e quando querem voltar a falar.',
        'Plano privado de reparo—não envie mensagem agora. Respeitar o pedido de espaço É o verdadeiro reparo. Cumpra em silêncio o que depende de você e deixe que decidam se e quando querem conversar.',
        'Plan privé de réparation—n’envoie rien maintenant. Respecter leur demande d’espace EST la réparation. Agis discrètement sur ce que tu contrôles et laisse-les décider quand rouvrir le dialogue.',
        'Plan privado de reparación—no envíes nada ahora. Respetar su pedido de espacio ES la reparación. Cumple en silencio lo que depende de ti y déjales decidir cuándo reabrir la charla.',
      ], loc),
      why: L([
        'Why copying is paused here: texting someone who asked for space puts your urgency to be forgiven ahead of their safety. Quiet consistency speaks louder than any apology paragraph.',
        'Porque a cópia está pausada aqui: escrever a quem pediu espaço põe a tua urgência de perdão acima do bem-estar deles. Coerência silenciosa fala mais alto do que qualquer texto.',
        'Por que copiar está pausado aqui: mandar mensagem para quem pediu espaço coloca sua pressa de perdão acima do limite deles. Consistência silenciosa fala mais alto que qualquer textão.',
        'Pourquoi la copie est désactivée ici : écrire à quelqu’un qui a demandé de l’espace place ton besoin de soulagement avant sa sécurité. La constance silencieuse répare plus vite qu’un long message.',
        'Por qué copiar está pausado aquí: escribir a quien pidió espacio pone tu urgencia de alivio por encima de su límite. La constancia silenciosa repara más que cualquier discurso.',
      ], loc),
      draft: L([
        'Private plan: I won’t contact them while they want space. I’ll keep everything private, follow through quietly on what I can fix on my own, and if they reopen the conversation, I’ll apologize without excuses and listen.',
        'Plano privado: não os vou contactar enquanto quiserem espaço. Vou manter tudo privado, corrigir em silêncio o que depende de mim e, se reabrirem a conversa, pedir desculpa sem justificações e escutar.',
        'Plano privado: não vou mandar mensagem enquanto quiserem espaço. Vou manter tudo em sigilo, corrigir em silêncio o que depende de mim e, se reabrirem a conversa, pedir desculpas sem desculpas esfarrapadas e ouvir.',
        'Plan privé : je ne les contacte pas tant qu’ils veulent de l’espace. Je garde tout confidentiel, je répare discrètement ce qui dépend de moi et, s’ils reviennent, je présenterai des excuses sans justification et j’écouterai.',
        'Plan privado: no los contactaré mientras pidan espacio. Mantendré todo en privado, corregiré en silencio lo que depende de mí y, si reabren la charla, pediré disculpas sin excusas y escucharé.',
      ], loc),
      actions: [
        { label: L(['30-sec grounding breath', 'Respirar 30 segundos', 'Respirar 30 segundos', 'Respirer 30 secondes', 'Respirar 30 segundos'], loc), run: 'tx:ground:0', primary: true },
        { label: L(['Start repair over', 'Recomeçar reparação', 'Recomeçar reparo', 'Recommencer', 'Volver a empezar'], loc), run: 'tx:repair:0' },
        { label: L(STUDIO_UI.donePause, loc), run: 'act:close' },
      ],
    };
  }

  const parts = sub.split(':');
  if (parts[0] === '1' && parts[1]) {
    const what = parts[1];
    return {
      tourStep: 2,
      tourTotal: 3,
      stage: L([
        'Trust Repair · Step 2 of 3 · Concrete Action',
        'Reparar Confiança · Passo 2 de 3 · Acção Concreta',
        'Reparar Confiança · Passo 2 de 3 · Ação Concreta',
        'Réparer · Étape 2 sur 3 · Geste Concret',
        'Reparar · Paso 2 de 3 · Acción Concreta',
      ], loc),
      text: L([
        'Real repair pairs an apology with concrete action. What can you actually put right?',
        'Uma reparação real junta pedido de desculpa e acção concreta. O que podes corrigir de facto?',
        'Um reparo real une desculpa e ação concreta. O que você pode corrigir de fato?',
        'Une vraie réparation associe des excuses à un geste concret. Que peux-tu réellement réparer ?',
        'Una reparación real une disculpa y acción concreta. ¿Qué puedes enmendar de verdad?',
      ], loc),
      why: L([
        'Words alone ask the other person to absorb the cost while hoping you change. Naming one concrete action you already took—or will take today—rebuilds trust through behavior.',
        'Palavras sozinhas pedem ao outro que confie às cegas. Nomear uma acção concreta que já fizeste—ou vais fazer hoje—reconstrói a confiança pelos factos.',
        'Palavras sozinhas pedem à outra pessoa que confie no vazio. Nomear uma ação concreta que você já fez—ou vai fazer hoje—reconstrói a confiança na prática.',
        'Les mots seuls demandent à l’autre d’espérer. Nommer un geste concret déjà fait—ou que tu fais aujourd’hui—reconstruit la confiance par les actes.',
        'Las palabras solas piden fe ciega. Nombrar una acción concreta ya hecha—o que harás hoy—reconstruye la confianza con hechos.',
      ], loc),
      actions: [
        { label: L(['I can act today', 'Posso agir hoje', 'Posso agir hoje', 'Je peux agir aujourd’hui', 'Puedo actuar hoy'], loc), run: `tx:repair:2:${what}:act`, primary: true },
        { label: L(['I already took that step', 'Já dei esse passo', 'Já tomei essa atitude', 'J’ai déjà fait ce geste', 'Ya di ese paso'], loc), run: `tx:repair:2:${what}:done` },
        { label: L(['Need to check first', 'Preciso de confirmar antes', 'Preciso checar antes', 'Je dois vérifier d’abord', 'Debo comprobar primero'], loc), run: `tx:repair:2:${what}:check` },
      ],
    };
  }
  if (parts[0] === '2' && parts[1] && parts[2]) {
    const [, what, step] = parts;
    return {
      tourStep: 3,
      tourTotal: 3,
      stage: L([
        'Trust Repair · Step 3 of 3 · Honor Their Timeline',
        'Reparar Confiança · Passo 3 de 3 · Respeitar o Tempo Deles',
        'Reparar Confiança · Passo 3 de 3 · Respeitar o Tempo Deles',
        'Réparer · Étape 3 sur 3 · Respecter leur Rythme',
        'Reparar · Paso 3 de 3 · Respetar su Ritmo',
      ], loc),
      text: L([
        'Where are they right now regarding contact? Next I’ll build either a zero-pressure repair draft or a private space plan.',
        'Como estão em relação a falar agora? A seguir monto uma mensagem sem pressão ou um plano privado de espaço.',
        'Como eles estão em relação a conversar agora? Em seguida eu monto um rascunho sem pressão ou um plano privado de espaço.',
        'Où en sont-ils par rapport au contact ? Ensuite je prépare un message sans pression ou un plan privé d’espace.',
        '¿Cómo están respecto a hablar ahora? Luego armaré un mensaje sin presión o un plan privado de espacio.',
      ], loc),
      why: L([
        'A genuine apology leaves the other person completely free to reply on their own schedule—or take space without guilt.',
        'Um pedido de desculpa genuíno deixa a outra pessoa livre para responder no seu tempo—ou pedir espaço sem culpa.',
        'Um pedido de desculpas genuíno deixa a outra pessoa livre para responder no tempo dela—ou pedir espaço sem culpa.',
        'Des excuses sincères laissent l’autre totalement libre de répondre à son rythme—ou de garder son espace.',
        'Una disculpa genuina deja a la otra persona libre de responder a su ritmo—o tomar espacio sin culpa.',
      ], loc),
      actions: [
        { label: L(['Willing to talk', 'Disponíveis para falar', 'Dispostos a conversar', 'Prêts à en parler', 'Dispuestos a hablar'], loc), run: `tx:repair:3:${what}:${step}:open`, primary: true },
        { label: L(['I don’t know yet', 'Ainda não sei', 'Ainda não sei', 'Je ne sais pas encore', 'Aún no lo sé'], loc), run: `tx:repair:3:${what}:${step}:unsure` },
        { label: L(['They asked for space', 'Pediram espaço', 'Pediram espaço', 'Ils ont demandé de l’espace', 'Pidieron espacio'], loc), run: 'tx:repair:space' },
      ],
    };
  }
  if (parts[0] === '3' && parts[1] && parts[2] && parts[3]) {
    const [, what, step, state] = parts;
    if (state === 'space') return runRepair('space', loc);
    const admit = L(REPAIR_ADMIT[what] || REPAIR_ADMIT.words, loc);
    const own = L([
      'I was wrong, and I’m sorry I hurt you.',
      'Errei, e peço desculpa por te ter magoado.',
      'Eu errei e sinto muito por ter te machucado.',
      'J’ai eu tort, et je suis désolé de t’avoir blessé.',
      'Me equivoqué y siento mucho haberte herido.',
    ], loc);
    const actLine = L((REPAIR_STEP[what] || REPAIR_STEP.words)[step] || REPAIR_STEP.words.act, loc);
    const futureLine = L(REPAIR_FUTURE[what] || REPAIR_FUTURE.words, loc);
    const closeLine = state === 'open'
      ? L([
          'I’m ready to listen if you want to tell me how this affected you.',
          'Estou pronto para te ouvir se quiseres contar-me como isto te afectou.',
          'Estou pronto para ouvir se você quiser me contar como isso te afetou.',
          'Je suis prêt à t’écouter si tu veux me dire comment ça t’a touché.',
          'Estoy listo para escucharte si quieres contarme cómo te afectó.',
        ], loc)
      : L([
          'You don’t owe me a reply.',
          'Não me deves resposta.',
          'Você não me deve resposta.',
          'Tu ne me dois aucune réponse.',
          'No me debes respuesta.',
        ], loc);
    return {
      tourStep: 3,
      tourTotal: 3,
      stage: L([
        'Trust Repair · Complete 4-Part Draft',
        'Reparar Confiança · Rascunho Completo',
        'Reparar Confiança · Rascunho Completo',
        'Réparer · Message Complet en 4 Points',
        'Reparar · Borrador Completo en 4 Partes',
      ], loc),
      text: L([
        'Your repair draft follows the 4-part clinical repair structure: name what happened, own the harm without “but”, state your concrete step, and leave them free on timing:',
        'O teu rascunho segue a estrutura em 4 partes da reparação real: nomeia o acto, assume o impacto sem “mas”, diz o passo concreto e respeita o tempo deles:',
        'Seu rascunho segue a estrutura em 4 partes do reparo real: nomeia o ato, assume o impacto sem “mas”, diz o passo concreto e respeita o tempo deles:',
        'Ton message suit la structure en 4 points d’une vraie réparation : nommer l’acte, reconnaître l’impact sans « mais », poser un geste concret et respecter leur rythme :',
        'Tu borrador sigue la estructura en 4 partes de una reparación real: nombrar el acto, asumir el daño sin “pero”, decir el paso concreto y respetar su tiempo:',
      ], loc),
      fallback: L([
        'Follow through on what you offered even if they don’t reply right away—forgiveness stays on their timetable.',
        'Cumpre o que prometeste mesmo que não respondam já—o perdão fica sempre ao ritmo deles.',
        'Cumpra o que ofereceu mesmo que não respondam logo—o perdão fica sempre no tempo deles.',
        'Tiens ton geste concret même sans réponse immédiate—le pardon reste à leur rythme.',
        'Cumple lo que ofreciste aunque no respondan enseguida—el perdón queda siempre a su ritmo.',
      ], loc),
      draft: `${admit} ${own} ${actLine} ${futureLine} ${closeLine}`,
      actions: draftControls(loc, [
        { label: L(['Start another repair', 'Outra reparação', 'Outro reparo', 'Autre réparation', 'Otra reparación'], loc), run: 'tx:repair:0' },
      ]),
    };
  }

  return {
    tourStep: 1,
    tourTotal: 3,
    stage: L([
      'Trust Repair · Step 1 of 3 · Name What Happened',
      'Reparar Confiança · Passo 1 de 3 · Nomear o Acontecido',
      'Reparar Confiança · Passo 1 de 3 · Nomear o Ocorrido',
      'Réparer · Étape 1 sur 3 · Nommer les Faits',
      'Reparar · Paso 1 de 3 · Nombrar lo Ocurrido',
    ], loc),
    text: L([
      'In 3 quick steps we’ll build either an honest, excuse-free repair message or a private space plan. First, what do you want to take responsibility for?',
      'Em 3 passos rápidos vamos construir ou uma mensagem honesta sem desculpas ou um plano privado de espaço. Primeiro, pelo que queres assumir responsabilidade?',
      'Em 3 passos rápidos vamos montar ou uma mensagem honesta sem desculpas ou um plano privado de espaço. Primeiro, pelo que você quer assumir responsabilidade?',
      'En 3 étapes rapides, on construit soit un message sincère sans excuses, soit un plan privé d’espace. D’abord, de quoi veux-tu prendre la responsabilité ?',
      'En 3 pasos rápidos armaremos un mensaje honesto sin excusas o un plan privado de espacio. Primero, ¿de qué quieres hacerte responsable?',
    ], loc),
    why: L([
      'Why structure matters: when we feel guilty, we accidentally bury apologies in explanations (“I only did it because…”). Walking through 3 calm choices keeps accountability crisp and safe to receive.',
      'Porque a estrutura importa: quando sentimos culpa, enterramos desculpas em justificações (“só fiz isto porque…”). Estes 3 passos mantêm a responsabilidade limpa e segura.',
      'Por que a estrutura importa: quando sentimos culpa, enterramos desculpas em justificativas (“eu só fiz porque…”). Esses 3 passos mantêm a responsabilidade clara e segura.',
      'Pourquoi cette structure aide : sous le coup de la culpabilité, on noie souvent ses excuses dans des justifications. Ces 3 étapes gardent une responsabilité simple et recevable.',
      'Por qué importa la estructura: por culpa solemos enterrar disculpas en justificaciones (“solo lo hice porque…”). Estos 3 pasos mantienen la responsabilidad clara y segura.',
    ], loc),
    actions: [
      { label: L(['Broke a promise', 'Quebrei uma promessa', 'Quebrei uma promessa', 'Promesse non tenue', 'Incumplí una promesa'], loc), run: 'tx:repair:1:promise', primary: true },
      { label: L(['Spoke hurtfully', 'Falei de forma magoante', 'Falei algo que machucou', 'Paroles blessantes', 'Hablé de forma hiriente'], loc), run: 'tx:repair:1:words' },
      { label: L(['Shared a secret', 'Partilhei um segredo', 'Compartilhei um segredo', 'Secret partagé', 'Compartí un secreto'], loc), run: 'tx:repair:1:secret' },
      { label: L(['A joke landed badly', 'Uma piada magoou', 'Uma piada pegou mal', 'Une blague a blessé', 'Una broma salió mal'], loc), run: 'tx:repair:1:joke' },
      { label: L(['They asked for space', 'Pediram espaço', 'Pediram espaço', 'Ils veulent de l’espace', 'Pidieron espacio'], loc), run: 'tx:repair:space' },
    ],
  };
}

// ── MODULE 6: In-Bubble Hard Choice & Tradeoff Untangler (`tx:decide:*`) ──
function runDecision(sub: string, loc?: AppLocale): AvatarReply {
  const parts = sub.split(':');
  if (parts[0] === '1' && parts[1]) {
    const kind = parts[1];
    const promptByKind: Record<string, L5> = {
      guilt: [
        'Imagine saying yes today—how will you feel the night before? Compare that to letting them feel mildly disappointed for one afternoon.',
        'Imagina dizeres sim hoje—como te vais sentir na véspera? Compara isso com deixá-los ligeiramente desapontados durante uma tarde.',
        'Imagine dizer sim hoje—como você vai se sentir na véspera? Compare com deixá-los um pouco decepcionados por uma tarde.',
        'Imagine dire oui aujourd’hui—comment te sentiras-tu la veille ? Compare cela au fait de les laisser un peu déçus un après-midi.',
        'Imagina decir sí hoy—¿cómo te sentirás la víspera? Compáralo con dejarlos algo decepcionados una tarde.',
      ],
      two: [
        'Separate what sounds impressive from what actually fits your real week, sleep, and budget. Which test wins right now?',
        'Separa o que parece brilhante do que cabe de facto na tua semana, sono e orçamento. Que critério pesa mais agora?',
        'Separe o que parece brilhante do que realmente cabe na sua semana, sono e orçamento. Qual critério pesa mais agora?',
        'Sépare ce qui brille sur le papier de ce qui tient vraiment dans ta semaine, ton sommeil et ton budget. Quel critère l’emporte ?',
        'Separa lo que suena brillante de lo que de verdad cabe en tu semana, sueño y presupuesto. ¿Qué pesa más ahora?',
      ],
      wait: [
        'Does waiting actually bring a new concrete fact—or just prolong dread? Pick what is true here.',
        'Esperar traz mesmo um facto novo—ou apenas prolonga a angústia? Escolhe o que é verdade neste caso.',
        'Esperar traz mesmo um fato novo—ou só prolonga o desgaste? Escolha o que é verdade aqui.',
        'Est-ce qu’attendre apporte vraiment un fait nouveau—ou prolonge juste l’angoisse ? Choisis ce qui est vrai ici.',
        '¿Esperar trae un dato nuevo real—o solo alarga la angustia? Elige lo que es cierto aquí.',
      ],
      speak: [
        'If you stay quiet today, will resentment quietly bill you later? Pick the honest path that fits your energy.',
        'Se ficares calado hoje, o ressentimento vai cobrar a factura mais tarde? Escolhe o caminho honesto que cabe na tua energia.',
        'Se ficar calado hoje, o ressentimento vai cobrar a conta depois? Escolha o caminho honesto que cabe na sua energia.',
        'Si tu te tais aujourd’hui, le ressentiment te présentera-t-il la facture plus tard ? Choisis la voie honnête adaptée à ton énergie.',
        'Si callas hoy, ¿el resentimiento te pasará factura después? Elige el camino honesto que cabe en tu energía.',
      ],
    };
    return {
      tourStep: 2,
      tourTotal: 3,
      stage: L([
        'Decision Check · Step 2 of 3 · Reality vs. Pressure',
        'Decisão · Passo 2 de 3 · Realidade vs. Pressão',
        'Decisão · Passo 2 de 3 · Realidade vs. Pressão',
        'Décision · Étape 2 sur 3 · Réalité vs Pression',
        'Decisión · Paso 2 de 3 · Realidad vs. Presión',
      ], loc),
      text: L(promptByKind[kind] || promptByKind.guilt, loc),
      why: L([
        'In Step 2 we compare short-term relief against what actually fits your real week. Next, Step 3 turns your pick into a clear message plus a backup plan you control on your own.',
        'No Passo 2 comparamos o alívio imediato com o que cabe de facto na tua semana real. No Passo 3 transformamos a tua escolha numa frase clara e num plano B que controlas sozinho.',
        'No Passo 2 comparamos o alívio imediato com o que realmente cabe na sua semana. No Passo 3 transformamos sua escolha em uma frase clara e um plano B sob seu controle.',
        'À l’étape 2, on compare le soulagement immédiat à ce qui tient vraiment dans ta semaine. L’étape 3 transformera ton choix en message clair + plan B sous ton contrôle.',
        'En el Paso 2 comparamos el alivio inmediato con lo que cabe de verdad en tu semana. El Paso 3 convertirá tu elección en una frase clara y un respaldo propio.',
      ], loc),
      actions: [
        { label: L(['Protect my real limits', 'Proteger os meus limites', 'Proteger meus limites', 'Protéger mes limites réelles', 'Proteger mis límites reales'], loc), run: `tx:decide:2:${kind}:limit`, primary: true },
        { label: L(['Have one direct, calm ask', 'Fazer um pedido directo e calmo', 'Fazer um pedido direto e calmo', 'Faire une demande claire et calme', 'Hacer una petición directa'], loc), run: `tx:decide:2:${kind}:talk` },
        { label: L(['Wait for one missing fact', 'Esperar por um facto em falta', 'Esperar um fato que falta', 'Attendre un fait manquant', 'Esperar un dato que falta'], loc), run: `tx:decide:2:${kind}:pause` },
      ],
    };
  }
  if (parts[0] === '2' && parts[1] && parts[2]) {
    const [, , stance] = parts;
    const decStage3 = L([
      'Decision Check · Step 3 of 3 · Plan & Fallback',
      'Decisão · Passo 3 de 3 · Plano e Reserva',
      'Decisão · Passo 3 de 3 · Plano e Reserva',
      'Décision · Étape 3 sur 3 · Plan et Plan B',
      'Decisión · Paso 3 de 3 · Plan y Respaldo',
    ], loc);
    if (stance === 'limit') {
      return {
        tourStep: 3,
        tourTotal: 3,
        stage: decStage3,
        text: L([
          'Decision locked: choose real capacity over guilt. Self-controlled fallback: if they push back or stay silent, hold your choice without renegotiating.',
          'Decisão firme: escolhe a tua capacidade real em vez da culpa. Plano de reserva sob o teu controlo: se insistirem ou ficarem em silêncio, mantém a escolha sem renegociar.',
          'Decisão firme: escolha sua capacidade real em vez da culpa. Plano reserva sob seu controle: se insistirem ou ficarem em silêncio, mantenha sua escolha sem renegociar.',
          'Décision posée : choisis ta capacité réelle plutôt que la culpabilité. Plan B sous ton contrôle : s’ils insistent ou se taisent, tiens ton choix sans renégocier.',
          'Decisión tomada: elige tu capacidad real sobre la culpa. Respaldo bajo tu control: si insisten o callan, sostén tu elección sin renegociar.',
        ], loc),
        fallback: L([
          'If they push back or stay silent, hold your choice calmly without reopening negotiations.',
          'Se insistirem ou ficarem em silêncio, mantém a tua escolha com calma sem reabrir negociações.',
          'Se insistirem ou ficarem em silêncio, mantenha sua escolha com calma sem reabrir a negociação.',
          'S’ils insistent ou restent silencieux, tiens ton choix calmement sans rouvrir le débat.',
          'Si insisten o guardan silencio, sostén tu decisión con calma sin reabrir la negociación.',
        ], loc),
        draft: L([
          'I’ve thought it through and I need to protect my schedule this week, so I’m going to pass on this.',
          'Pensei bem e preciso de proteger a minha agenda esta semana, por isso vou passar desta vez.',
          'Pensei bem e preciso proteger minha agenda esta semana, então vou passar desta vez.',
          'J’y ai réfléchi et je dois préserver mon emploi du temps cette semaine, je vais donc passer mon tour.',
          'Lo pensé bien y necesito proteger mi semana, así que esta vez voy a pasar.',
        ], loc),
        actions: draftControls(loc, [
          { label: L(['If they push back', 'E se insistirem?', 'E se insistirem?', 'S’ils insistent', '¿Y si insisten?'], loc), run: 'tx:bound:pushback' },
          { label: L(['New choice', 'Nova escolha', 'Nova escolha', 'Nouveau choix', 'Otra decisión'], loc), run: 'tx:decide:0' },
        ]),
      };
    }
    if (stance === 'talk') {
      return {
        tourStep: 3,
        tourTotal: 3,
        stage: decStage3,
        text: L([
          'Decision locked: make one concrete, calm ask—and pre-decide your self-controlled fallback so a no never leaves you stuck:',
          'Decisão firme: faz um único pedido claro e calmo—com plano de reserva definido antes para um não nunca te prender:',
          'Decisão firme: faça um pedido claro e calmo—com plano reserva já definido para um não nunca te deixar sem saída:',
          'Décision posée : formule une demande claire et calme—avec ton plan B déjà prêt pour qu’un refus ne te bloque jamais :',
          'Decisión tomada: haz una petición clara y serena—con tu respaldo listo para que un no nunca te deje bloqueado:',
        ], loc),
        fallback: L([
          'If they say no, accept the answer cleanly without pushing and move directly to your own Option B.',
          'Se disserem não, aceita a resposta sem insistir e avança directamente para a tua Opção B.',
          'Se disserem não, aceite a resposta com leveza e siga direto para sua própria Opção B.',
          'S’ils disent non, accepte la réponse simplement et passe directement à ton option B.',
          'Si dicen que no, acepta la respuesta con calma y pasa directamente a tu propia Opción B.',
        ], loc),
        draft: L([
          'I’d like to find a setup that works for both of us—would you be open to doing X instead? Totally fine to say no if that doesn’t fit.',
          'Gostava de encontrar uma solução que resulte para ambos—estarias aberto a fazermos X em vez disso? Sem problema se não der.',
          'Queria achar um jeito que funcione para nós dois—toparia fazermos X em vez disso? Tudo bem dizer não se não encaixar.',
          'J’aimerais trouver un arrangement qui nous convienne à tous les deux—serais-tu partant pour X à la place ? Aucun souci si ça ne colle pas.',
          'Me gustaría encontrar un acuerdo que nos funcione a ambos—¿te abrirías a hacer X en su lugar? Sin problema si no encaja.',
        ], loc),
        actions: draftControls(loc, [
          { label: L(['New choice', 'Nova escolha', 'Nova escolha', 'Nouveau choix', 'Otra decisión'], loc), run: 'tx:decide:0' },
        ]),
      };
    }
    return {
      tourStep: 3,
      tourTotal: 3,
      stage: decStage3,
      text: L([
        'Decision locked: pause on purpose until the one missing fact arrives. Edit the deadline below so everyone knows when to expect your answer:',
        'Decisão firme: pausa de propósito até chegar o facto em falta. Edita o prazo abaixo para todos saberem quando esperar resposta:',
        'Decisão firme: pause de propósito até chegar o fato que falta. Edite o prazo abaixo para todo mundo saber quando esperar sua resposta:',
        'Décision posée : fais pause volontairement jusqu’à ce que le fait manquant arrive. Ajuste l’échéance ci-dessous :',
        'Decisión tomada: pausa a propósito hasta tener el dato que falta. Edita el plazo abajo para que sepan cuándo esperar tu respuesta:',
      ], loc),
      fallback: L([
        'Set a personal cutoff (e.g. tomorrow at 6 pm)—if no new update arrives by then, choose the lighter option automatically.',
        'Define um prazo pessoal (ex.: amanhã às 18h)—se nada mudar até lá, escolhe automaticamente a opção mais leve.',
        'Defina um prazo pessoal (ex.: amanhã às 18h)—se nada chegar até lá, escolha automaticamente a opção mais leve.',
        'Fixe-toi une limite (ex. demain 18 h)—sans nouvelle d’ici là, choisis automatiquement l’option la plus légère.',
        'Fíjate un límite personal (ej. mañana a las 18 h)—si no hay novedad, elige automáticamente la opción más ligera.',
      ], loc),
      draft: L([
        'I’m going to hold off deciding until I have the rest of the details, and I’ll let you know by tomorrow at 6 pm.',
        'Vou aguardar antes de decidir até ter o resto dos detalhes, e aviso-te amanhã até às 18h.',
        'Vou esperar o resto dos detalhes antes de decidir, e te aviso até amanhã às 18h.',
        'Je préfère attendre d’avoir tous les détails avant de trancher, et je te redis ça demain avant 18 h.',
        'Voy a esperar a tener todos los detalles antes de decidir y te aviso mañana antes de las 18 h.',
      ], loc),
      actions: draftControls(loc, [
        { label: L(['Try The Last Locker', 'Praticar “O Último Cacifo”', 'Praticar “O Último Armário”', 'Essayer « Le dernier casier »', 'Probar “La última taquilla”'], loc), run: 'tx:rehearse:locker:0' },
      ]),
    };
  }

  return {
    tourStep: 1,
    tourTotal: 3,
    stage: L([
      'Decision Check · Step 1 of 3 · Name the Tension',
      'Decisão · Passo 1 de 3 · Nomear o Dilema',
      'Decisão · Passo 1 de 3 · Nomear o Dilema',
      'Décision · Étape 1 sur 3 · Nommer la Tension',
      'Decisión · Paso 1 de 3 · Nombrar la Tensión',
    ], loc),
    text: L([
      'In 3 short steps we’ll separate real limits from guilt and lock in a backup you control even if someone says no. Which tension fits best?',
      'Em 3 passos curtos vamos separar limites reais da culpa e garantir um plano B que controlas mesmo que alguém diga não. Qual dilema encaixa melhor?',
      'Em 3 passos curtos vamos separar limites reais da culpa e travar um plano B sob seu controle mesmo se alguém disser não. Qual dilema encaixa melhor?',
      'En 3 étapes courtes, on sépare tes vraies limites de la culpabilité et on verrouille un plan B même en cas de refus. Quelle tension te parle le plus ?',
      'En 3 pasos cortos separaremos límites reales de la culpa y dejaremos un respaldo propio incluso si dicen no. ¿Qué tensión encaja mejor?',
    ], loc),
    why: L([
      'Why decisions feel paralyzing: we keep hoping for an option with zero awkwardness. Naming your self-controlled fallback upfront removes the fear of their reaction.',
      'Porque decidir paralisa: ficamos à espera de uma opção sem desconforto nenhum. Definir antes o teu plano de reserva retira o medo da reacção deles.',
      'Por que decidir paralisa: ficamos esperando uma opção sem nenhum desconforto. Definir antes seu plano reserva tira o medo da reação deles.',
      'Pourquoi une décision bloque : on espère une option sans aucun malaise. Fixer ton plan B d’avance enlève la peur de leur réaction.',
      'Por qué decidir bloquea: esperamos una opción sin ninguna incomodidad. Fijar antes tu respaldo quita el miedo a su reacción.',
    ], loc),
    actions: [
      { label: L(['Energy vs. guilt yes', 'Energia vs. dizer sim por culpa', 'Energia vs. sim por culpa', 'Énergie vs oui par culpabilité', 'Energía vs. sí por culpa'], loc), run: 'tx:decide:1:guilt', primary: true },
      { label: L(['Two good options', 'Duas boas opções', 'Duas boas opções', 'Deux bonnes options', 'Dos buenas opciones'], loc), run: 'tx:decide:1:two' },
      { label: L(['Act now vs. wait', 'Agir agora vs. esperar', 'Agir agora vs. esperar', 'Agir maintenant vs attendre', 'Actuar ahora vs. esperar'], loc), run: 'tx:decide:1:wait' },
      { label: L(['Speak up vs. stay quiet', 'Falar vs. ficar calado', 'Falar vs. ficar quieto', 'Parler vs me taire', 'Hablar vs. callar'], loc), run: 'tx:decide:1:speak' },
    ],
  };
}

// ── MODULE 7: In-Bubble Real-Life Conversation Rehearsals (`tx:rehearse:*`) ──
function runRehearsal(sub: string, loc?: AppLocale): AvatarReply {
  const moreBtn: AvatarAction = {
    label: L(['More rehearsals', 'Mais ensaios', 'Mais ensaios', 'Autres mises en situation', 'Más ensayos'], loc),
    run: 'tx:rehearse:0',
  };

  // 7a. The Last Locker (3-step interactive case study right in the bubble!)
  if (sub.startsWith('locker:')) {
    const step = sub.slice(7);
    if (step === '0') {
      return {
        tourStep: 1,
        tourTotal: 3,
        stage: L([
          'Rehearsal · The Last Locker · Step 1 of 3',
          'Ensaio · O Último Cacifo · Passo 1 de 3',
          'Ensaio · O Último Armário · Passo 1 de 3',
          'Mise en situation · Le Dernier Casier · 1/3',
          'Ensayo · La Última Taquilla · Paso 1 de 3',
        ], loc),
        text: L([
          'One locker is left for two school clubs (Track & Drama). Go with your gut right now—who gets it?',
          'Sobra apenas um cacifo para dois clubes (Atletismo e Teatro). Vai pelo instinto agora—quem fica com ele?',
          'Sobrou um único armário para dois grupos (Atletismo e Teatro). Vá pelo instinto agora—quem fica com ele?',
          'Il ne reste qu’un casier pour deux clubs (Athlétisme et Théâtre). À l’instinct maintenant, tu fais quoi ?',
          'Queda una sola taquilla para dos clubes (Atletismo y Teatro). Por instinto ahora mismo, ¿qué decides?',
        ], loc),
        why: L([
          'What this exercise trains: practicing a low-stakes puzzle helps you notice how fast we jump to win-lose compromises before checking whether one missing fact changes the whole situation.',
          'O que este exercício treina: praticar um caso simples ajuda-te a notar como saltamos depressa para soluções de perder/ganhar antes de confirmar se falta um facto decisivo.',
          'O que este exercício treina: praticar um caso leve ajuda a perceber como pulamos rápido para acordos ruins antes de checar se falta um fato decisivo.',
          'Ce que cet exercice entraîne : tester un cas simple montre à quel point on saute vers un compromis perdant-perdant avant de vérifier si un fait manquant change tout.',
          'Qué entrena este ejercicio: practicar un caso neutro te muestra lo rápido que saltamos a acuerdos incómodos antes de preguntar por el dato que falta.',
        ], loc),
        actions: [
          { label: L(['Give it to Track', 'Dar ao Atletismo', 'Dar para Atletismo', 'Le donner à l’Athlétisme', 'Dársela a Atletismo'], loc), run: 'tx:rehearse:locker:1:track', primary: true },
          { label: L(['Give it to Drama', 'Dar ao Teatro', 'Dar para Teatro', 'Le donner au Théâtre', 'Dársela a Teatro'], loc), run: 'tx:rehearse:locker:1:drama' },
          { label: L(['Split it in half', 'Dividi-lo a meio', 'Dividir ao meio', 'Le couper en deux', 'Dividirla a la mitad'], loc), run: 'tx:rehearse:locker:1:split' },
        ],
      };
    }
    if (step.startsWith('1:')) {
      return {
        tourStep: 2,
        tourTotal: 3,
        stage: L([
          'Rehearsal · The Last Locker · Step 2 of 3 (New Fact)',
          'Ensaio · O Último Cacifo · Passo 2 de 3 (Facto Novo)',
          'Ensaio · O Último Armário · Passo 2 de 3 (Fato Novo)',
          'Mise en situation · Le Dernier Casier · 2/3 (Fait Nouveau)',
          'Ensayo · La Última Taquilla · Paso 2 de 3 (Dato Nuevo)',
        ], loc),
        text: L([
          'New fact arrives: both teams take their gear home every evening, and Track trains Mon/Wed while Drama rehearses Tue/Thu! Notice how instantly the problem stopped being “space” and became “time”.',
          'Chega um facto novo: ambas as equipas levam o material para casa ao fim do dia, e o Atletismo treina 2.ª/4.ª enquanto o Teatro ensaia 3.ª/5.ª! Repara como o problema deixou logo de ser “espaço” e passou a ser “tempo”.',
          'Chega um fato novo: as duas equipes levam o material para casa todo dia, e o Atletismo treina seg/qua enquanto o Teatro ensaia ter/qui! Note como o gargalo deixou de ser “espaço” e virou “tempo”.',
          'Un fait nouveau arrive : les deux équipes ramènent leurs affaires chez elles chaque soir, et l’Athlétisme s’entraîne lun/mer tandis que le Théâtre répète mar/jeu ! Le problème n’était plus l’espace, mais le temps.',
          'Llega un dato nuevo: ambos grupos llevan su equipo a casa cada tarde, y Atletismo entrena lun/mié mientras Teatro ensaya mar/jue. Mira cómo el cuello de botella dejó de ser “espacio” y pasó a ser “tiempo”.',
        ], loc),
        why: L([
          'Why this applies to real texting: half of stressful conversations feel impossible only because we haven’t asked one clarifying question about schedule, budget, or timing yet.',
          'Como isto se aplica às tuas mensagens: metade das conversas tensas parecem sem saída apenas porque ainda não fizemos uma pergunta simples sobre horários, orçamento ou prazos.',
          'Como isso se aplica às suas conversas: metade das discussões parecem sem saída só porque ainda não fizemos uma pergunta simples sobre horário, orçamento ou prazo.',
          'Comment ça s’applique à tes messages : la moitié des situations tendues semblent bloquées simplement parce qu’on n’a pas encore posé une question sur les horaires ou les contraintes.',
          'Cómo aplica a tus chats: la mitad de las charlas tensas parecen imposibles solo porque aún no preguntamos por un dato concreto de horario o presupuesto.',
        ], loc),
        actions: [
          { label: L(['See the shift & takeaway', 'Ver a mudança e a lição', 'Ver a virada e a lição', 'Voir le déclic et la leçon', 'Ver el cambio y la lección'], loc), run: 'tx:rehearse:locker:2', primary: true },
          { label: L(['Apply to my own choice', 'Aplicar à minha escolha', 'Aplicar na minha escolha', 'Appliquer à mon choix', 'Aplicar a mi decisión'], loc), run: 'tx:decide:0' },
        ],
      };
    }
    return {
      tourStep: 3,
      tourTotal: 3,
      stage: L([
        'Rehearsal · The Last Locker · Step 3 of 3 (Takeaway)',
        'Ensaio · O Último Cacifo · Passo 3 de 3 (Lição)',
        'Ensaio · O Último Armário · Passo 3 de 3 (Lição)',
        'Mise en situation · Le Dernier Casier · 3/3 (À Retenir)',
        'Ensayo · La Última Taquilla · Paso 3 de 3 (Aprendizaje)',
      ], loc),
      text: L([
        'Takeaway: before forcing a painful compromise or picking sides, ask one clarifying question about timing or constraints. One missing fact often unlocks a solution nobody argued over:',
        'Lição: antes de forçares um compromisso doloroso ou escolheres lados, faz uma pergunta simples sobre horários ou limites. Um único facto em falta desbloqueia muitas vezes uma solução sem conflito:',
        'Lição: antes de forçar um acordo ruim ou escolher um lado, faça uma pergunta simples sobre horários ou limites. Um único fato que faltava costuma destravar uma solução sem atrito:',
        'À retenir : avant d’imposer un compromis douloureux ou de trancher à l’aveugle, pose une question sur les horaires ou les contraintes. Un seul fait manquant débloque souvent la solution :',
        'Aprendizaje: antes de forzar un acuerdo incómodo o elegir bando, haz una pregunta sobre horarios o límites. Un solo dato faltante suele destrabar una salida sin conflicto:',
      ], loc),
      draft: L([
        'Since Track uses it Mon/Wed and Drama uses it Tue/Thu—and gear goes home daily—both teams get the full locker on their days.',
        'Como o Atletismo usa à 2.ª/4.ª e o Teatro à 3.ª/5.ª—e o material vai para casa todos os dias—cada equipa usa o cacifo inteiro nos seus dias.',
        'Como o Atletismo usa seg/qua e o Teatro ter/qui—e o material vai pra casa todo dia—cada grupo usa o armário inteiro nos seus dias.',
        'Comme l’Athlétisme l’utilise lun/mer et le Théâtre mar/jeu—et que tout rentre chez soi chaque soir—chaque club profite du casier entier sur ses jours.',
        'Como Atletismo la usa lun/mié y Teatro mar/jue—y el equipo vuelve a casa cada día—cada grupo dispone de la taquilla completa en sus días.',
      ], loc),
      actions: quickDraftActions(loc, [
        { label: L(['Untangle my own choice', 'Destrinçar a minha escolha', 'Desembaraçar minha escolha', 'Démêler mon propre choix', 'Aclarar mi propia decisión'], loc), run: 'tx:decide:0' },
        moreBtn,
      ]),
    };
  }

  // 7b. The Quiet Group Chat
  if (sub.startsWith('group:')) {
    const step = sub.slice(6);
    const gStage = L([
      'Rehearsal · Quiet Group Chat',
      'Ensaio · Grupo Silencioso',
      'Ensaio · Grupo Silencioso',
      'Mise en situation · Groupe Silencieux',
      'Ensayo · Chat Silencioso',
    ], loc);
    if (step === '0') {
      return {
        tourStep: 1,
        tourTotal: 2,
        stage: gStage,
        text: L([
          'You suggested Saturday dinner. Four read receipts, zero replies after 6 hours. Pick your honest first impulse—next we’ll see how it lands on their screen:',
          'Sugeriste jantar sábado. Quatro visualizações, zero respostas ao fim de 6 horas. Escolhe o teu impulso real—a seguir vemos como soa do lado deles:',
          'Você sugeriu jantar sábado. Quatro visualizações, zero respostas depois de 6 horas. Escolha seu impulso real—em seguida vemos como soa na tela deles:',
          'Tu as proposé un dîner samedi. Quatre « vu », zéro réponse après 6 heures. Choisis ton premier réflexe—ensuite on voit comment il est perçu :',
          'Propusiste cenar el sábado. Cuatro vistos, cero respuestas tras 6 horas. Elige tu impulso real—luego vemos cómo suena en su pantalla:',
        ], loc),
        actions: [
          { label: L(['“Never mind, totally fine!”', '“Esqueçam, não faz mal!”', '“Deixa pra lá, tudo bem!”', '« Laissez tomber, pas grave ! »', '“Da igual, olvídalo”'], loc), run: 'tx:rehearse:group:1:retreat', primary: true },
          { label: L(['“Guess everyone’s busy”', '“Pelos vistos estão ocupados”', '“Pelo visto tá todo mundo ocupado”', '« Je vois que tout le monde est occupé »', '“Veo que todos están ocupados”'], loc), run: 'tx:rehearse:group:1:sting' },
          { label: L(['Set one calm booking cutoff', 'Dar uma hora calma para reservar', 'Dar uma hora calma pra reservar', 'Poser une heure calme de résa', 'Dar una hora serena para reservar'], loc), run: 'tx:rehearse:group:1:calm' },
        ],
      };
    }
    const mode = step.slice(2);
    const insight = mode === 'calm'
      ? L([
          'Spot on. Silence in a group chat is usually polite hesitation, not cruelty. One calm cutoff removes the chase and puts the choice cleanly in their hands:',
          'Em cheio. O silêncio num grupo costuma ser hesitação educada, não frieza. Um prazo calmo acaba com a espera tensa e deixa a escolha limpa do lado deles:',
          'Na mosca. Silêncio em grupo costuma ser hesitação educada, não frieza. Um prazo calmo elimina a ansiedade e deixa a escolha clara nas mãos deles:',
          'Bien vu. Le silence d’un groupe est souvent de l’hésitation polie, pas de la froideur. Une échéance calme coupe court à l’attente :',
          'Exacto. El silencio grupal suele ser duda educada, no frialdad. Una hora límite serena corta la persecución:',
        ], loc)
      : L([
          'That impulse feels protective in the moment, yet on their screen it adds awkwardness or makes you shrink. Silence in a group chat is usually polite hesitation—try one calm cutoff instead:',
          'Esse impulso parece proteger-te no instante, mas no ecrã deles cria desconforto ou encolhe o teu pedido. O silêncio num grupo costuma ser hesitação—experimenta antes um prazo calmo:',
          'Esse impulso parece proteger na hora, mas na tela deles gera climão ou encolhe seu convite. Silêncio em grupo costuma ser hesitação—experimente um prazo calmo:',
          'Ce réflexe protège sur le coup, mais sur leur écran il crée un malaise ou efface ton envie. Le silence d’un groupe est souvent de l’hésitation—essaie plutôt une heure limite calme :',
          'Ese impulso parece proteger al instante, pero en su pantalla genera tensión o encoge tu invitación. El silencio grupal suele ser duda—prueba mejor una hora límite serena:',
        ], loc);
    return {
      tourStep: 2,
      tourTotal: 2,
      stage: gStage,
      text: insight,
      draft: L([
        'Booking a table for Saturday at 7—let me know by Thursday at 5 pm if you’d like a seat!',
        'Vou reservar mesa para sábado às 19h—avisem até quinta às 17h se quiserem lugar!',
        'Vou reservar mesa pra sábado às 19h—me avisem até quinta às 17h se quiserem lugar!',
        'Je réserve une table samedi à 19 h—dis-moi avant jeudi 17 h si tu veux une place !',
        'Reservo mesa para el sábado a las 19 h—avísame antes del jueves a las 17 h si quieres sitio.',
      ], loc),
      actions: draftControls(loc, [moreBtn]),
    };
  }

  // 7c. Expensive Dinner Split
  if (sub.startsWith('dinner:')) {
    const step = sub.slice(7);
    const dStage = L([
      'Rehearsal · Expensive Dinner Split',
      'Ensaio · Jantar Caro em Grupo',
      'Ensaio · Jantar Caro em Grupo',
      'Mise en situation · Dîner Hors Budget',
      'Ensayo · Cena Cara en Grupo',
    ], loc);
    if (step === '0') {
      return {
        tourStep: 1,
        tourTotal: 2,
        stage: dStage,
        text: L([
          'The Expensive Dinner · A friend picks a pricey tasting-menu restaurant for a group birthday and everyone replies “Sounds amazing!!”. Your budget is tight this month. What’s your gut move?',
          'O Jantar Caro · Um amigo escolhe um restaurante caro de menu fixo para um aniversário e todos respondem “Óptimo!!”. Este mês tens o orçamento apertado. O que te apetece fazer?',
          'O Jantar Caro · Um amigo escolhe um restaurante caro de menu fechado para o aniversário e todos respondem “Amei!!”. Seu orçamento está apertado este mês. Qual seu impulso?',
          'Le dîner trop cher · Un ami choisit un restaurant hors budget pour un anniversaire et tout le monde répond « Génial !! ». Ton budget est serré ce mois-ci. Ton premier réflexe ?',
          'La cena cara · Un amigo elige un restaurante muy caro de menú cerrado para un cumpleaños y todos responden “¡Genial!”. Vas justo de presupuesto este mes. ¿Qué te sale hacer?',
        ], loc),
        actions: [
          { label: L(['Go anyway & resent the bill', 'Ir na mesma e ficar ressentido', 'Ir mesmo assim e ficar mal', 'Y aller quand même à regret', 'Ir igual y resentirme'], loc), run: 'tx:rehearse:dinner:1:absorb', primary: true },
          { label: L(['Cancel late with a vague excuse', 'Desmarcar tarde com desculpa', 'Desmarcar em cima com desculpa', 'Annuler tard avec une excuse', 'Cancelar tarde con excusa'], loc), run: 'tx:rehearse:dinner:1:bail' },
          { label: L(['Name my budget early & warmly', 'Dizer o orçamento cedo com calma', 'Falar do orçamento cedo', 'Dire mon budget tôt simplement', 'Decir mi presupuesto temprano'], loc), run: 'tx:rehearse:dinner:1:honest' },
        ],
      };
    }
    return {
      tourStep: 2,
      tourTotal: 2,
      stage: dStage,
      text: L([
        'When everyone nods “fine,” the stretched person goes silent and carries resentment all night. Naming your budget early keeps both your friendship and your bank account intact:',
        'Quando todos dizem “está óptimo”, quem está apertado cala-se e carrega o desconforto a noite toda. Nomear o teu orçamento cedo protege a amizade e a tua carteira:',
        'Quando todo mundo concorda, quem está apertado se cala e carrega o peso a noite inteira. Falar do seu orçamento cedo protege a amizade e o seu bolso:',
        'Quand tout le monde dit « parfait », la personne serrée se tait et rumine toute la soirée. Nommer ton budget tôt protège à la fois l’amitié et ton compte :',
        'Cuando todos dicen “genial”, quien va justo calla y carga el resentimiento toda la noche. Nombrar tu presupuesto temprano cuida la amistad y tu bolsillo:',
      ], loc),
      draft: L([
        'I’d love to celebrate you! That menu is outside my budget this month, so I’ll skip dinner and join you all for drinks after—or treat you to coffee this week.',
        'Adorava celebrar contigo! Este menu foge ao meu orçamento este mês, por isso salto o jantar e junto-me a vocês depois—ou pago-te um café esta semana.',
        'Quero muito celebrar com você! Esse menu foge do meu orçamento este mês, então vou pular o jantar e encontro vocês depois—ou pago um café essa semana.',
        'J’ai vraiment envie de fêter ça avec toi ! Ce menu dépasse mon budget ce mois-ci, je passe donc le dîner et je vous rejoins après—ou je t’offre un café cette semaine.',
        'Me encantaría celebrarlo contigo. Ese menú se sale de mi presupuesto este mes, así que me salto la cena y me uno luego—o te invito a un café esta semana.',
      ], loc),
      actions: draftControls(loc, [moreBtn]),
    };
  }

  // 7d. Family On Call
  if (sub.startsWith('family:')) {
    const step = sub.slice(7);
    const fStage = L([
      'Rehearsal · Family On Call',
      'Ensaio · Família em Alerta',
      'Ensaio · Família no Plantão',
      'Mise en situation · Famille en Urgence',
      'Ensayo · Familia de Guardia',
    ], loc);
    if (step === '0') {
      return {
        tourStep: 1,
        tourTotal: 2,
        stage: fStage,
        text: L([
          'Family On Call · Three texts arrive during your workday asking for an instant call about a non-urgent family issue. What’s your reflex?',
          'Família em Alerta · Chegam três mensagens durante o trabalho a pedir chamada imediata sobre algo que não é urgente. Qual é o teu reflexo?',
          'Família no Plantão · Chegam três mensagens no meio do trabalho pedindo ligação imediata sobre algo que não é urgente. Qual seu reflexo?',
          'Famille en urgence · Trois messages arrivent pendant ta journée de travail pour un appel immédiat sur un sujet non urgent. Ton réflexe ?',
          'Familia de guardia · Llegan tres mensajes en mitad de tu jornada pidiendo una llamada ya por algo no urgente. ¿Cuál es tu reflejo?',
        ], loc),
        actions: [
          { label: L(['Drop work to keep the peace', 'Largar tudo para evitar conflito', 'Largar tudo para manter a paz', 'Tout lâcher pour éviter la tension', 'Soltar todo para evitar roce'], loc), run: 'tx:rehearse:family:1:drop', primary: true },
          { label: L(['Ignore & feel guilty all day', 'Ignorar com culpa o dia todo', 'Ignorar e sentir culpa o dia todo', 'Ignorer et culpabiliser tout le jour', 'Ignorar con culpa todo el día'], loc), run: 'tx:rehearse:family:1:guilt' },
          { label: L(['Name a real window to talk', 'Dar uma hora real para falar', 'Dar um horário real para ligar', 'Donner un vrai créneau d’appel', 'Dar una hora real para llamar'], loc), run: 'tx:rehearse:family:1:window' },
        ],
      };
    }
    return {
      tourStep: 2,
      tourTotal: 2,
      stage: fStage,
      text: L([
        'Being dependable easily turns into being on call 24/7. Loving them and naming when you’re actually available belong in the same warm sentence:',
        'Ser a pessoa de confiança transforma-se depressa em estar de plantão 24 horas. Amar a família e dizer claramente quando podes ouvir cabem na mesma frase:',
        'Ser a pessoa confiável vira plantão 24 horas muito rápido. Amar a família e dizer claramente quando você pode ouvir cabem na mesma frase:',
        'Être fiable se transforme vite en astreinte permanente. Les aimer et nommer quand tu es vraiment disponible tiennent dans la même phrase :',
        'Ser la persona confiable se vuelve guardia 24/7 sin darte cuenta. Quererlos y decir cuándo puedes escuchar de verdad caben en la misma frase:',
      ], loc),
      draft: L([
        'I saw your messages and love you—I’m heads-down at work right now, so I’ll call you tonight at 7:30 when I can really listen.',
        'Vi as tuas mensagens e gosto muito de ti—estou focado no trabalho agora, por isso ligo-te hoje às 19h30 quando te puder ouvir com atenção.',
        'Vi suas mensagens e amo você—estou focado no trabalho agora, então te ligo hoje às 19h30 quando puder ouvir com atenção.',
        'J’ai bien vu tes messages et je t’aime—je suis plongé dans le travail là, je t’appelle ce soir à 19 h 30 quand je pourrai vraiment t’écouter.',
        'Vi tus mensajes y te quiero—estoy a tope en el trabajo ahora, así que te llamo hoy a las 19:30 cuando pueda escucharte de verdad.',
      ], loc),
      actions: draftControls(loc, [moreBtn]),
    };
  }

  // 7e. Short / Late Replies (Facts vs. Assumptions)
  if (sub.startsWith('short:')) {
    const step = sub.slice(6);
    const sStage = L([
      'Rehearsal · Shorter Replies (Facts vs. Story)',
      'Ensaio · Respostas Curtas (Factos vs. História)',
      'Ensaio · Respostas Curtas (Fatos vs. História)',
      'Mise en situation · Réponses Courtes',
      'Ensayo · Respuestas Cortas (Hechos vs. Historia)',
    ], loc);
    if (step === '0') {
      return {
        tourStep: 1,
        tourTotal: 2,
        stage: sStage,
        text: L([
          'Shorter Replies · Three slow, brief replies in a row from someone close. Your mind jumps to a cold verdict. What’s your impulse?',
          'Respostas Mais Curtas · Três respostas lentas e secas seguidas de alguém próximo. A cabeça salta logo para um veredicto frio. Qual é o teu impulso?',
          'Respostas Mais Curtas · Três respostas lentas e curtas seguidas de alguém próximo. Sua mente corre para o pior cenário. Qual seu impulso?',
          'Réponses plus courtes · Trois réponses lentes et brèves d’affilée d’un proche. Ta tête file vers le pire scénario. Ton impulsion ?',
          'Respuestas más cortas · Tres respuestas lentas y breves seguidas de alguien cercano. Tu mente corre al peor veredicto. ¿Cuál es tu impulso?',
        ], loc),
        actions: [
          { label: L(['Send a cold test reply back', 'Responder frio para testar', 'Responder seco para testar', 'Répondre froidement pour tester', 'Responder frío para tantear'], loc), run: 'tx:rehearse:short:1:test', primary: true },
          { label: L(['Ask “Are you mad at me??”', 'Perguntar “Estás zangado comigo?”', 'Perguntar “Você tá bravo comigo?”', 'Demander « Tu m’en veux ? »', 'Preguntar “¿Estás enfadado?”'], loc), run: 'tx:rehearse:short:1:anxious' },
          { label: L(['Check in plainly, zero test', 'Perguntar simples, sem testar', 'Checar com leveza, sem teste', 'Prendre des nouvelles sans tester', 'Escribir directo, sin tantear'], loc), run: 'tx:rehearse:short:1:plain' },
        ],
      };
    }
    return {
      tourStep: 2,
      tourTotal: 2,
      stage: sStage,
      text: L([
        'Testing someone’s silence turns a busy week into a standoff. Separate facts (three short texts) from assumptions (“they’re pulling away”), and check in plainly:',
        'Testar o silêncio transforma uma semana cheia num braço-de-ferro. Separa os factos (três mensagens curtas) das suposições e fala com simplicidade:',
        'Testar o silêncio transforma uma semana corrida em afastamento real. Separe os fatos (três mensagens curtas) das suposições e fale com leveza:',
        'Tester le silence transforme une semaine chargée en bras de fer. Sépare les faits (trois messages brefs) des suppositions et écris simplement :',
        'Tantear el silencio convierte una semana ocupada en distancia real. Separa los hechos (tres mensajes breves) de las suposiciones y escribe claro:',
      ], loc),
      draft: L([
        'Hey—you’ve seemed pretty slammed this week. No rush on texting, just let me know when you have space to catch up.',
        'Olá—pareces estar com uma semana cheia. Sem pressa para responderes, avisa quando tiveres espaço para pôrmos a conversa em dia.',
        'Oi—você parece estar numa semana corrida. Sem pressa para responder, me avise quando tiver espaço pra gente conversar.',
        'Coucou—tu as l’air bien pris cette semaine. Aucune urgence pour répondre, dis-moi juste quand tu auras un moment pour qu’on se parle.',
        'Hola—parece que llevas una semana intensa. Sin prisa por responder, avísame cuando tengas un hueco para ponernos al día.',
      ], loc),
      actions: draftControls(loc, [moreBtn]),
    };
  }

  return {
    stage: L([
      '30-Second Rehearsals · Practice Safely First',
      'Ensaios de 30s · Praticar Sem Risco',
      'Ensaios de 30s · Praticar Sem Risco',
      'Mises en Situation · S’Entraîner Sans Risque',
      'Ensayos de 30 s · Practicar Sin Riesgo',
    ], loc),
    text: L([
      'Rehearse tricky real-life moments right here before they happen in your inbox. Pick a scenario, test your first instinct, and see a calmer script you can reuse:',
      'Ensaia momentos delicados aqui mesmo antes de acontecerem nas tuas mensagens. Escolhe um cenário, testa o teu impulso inicial e vê uma frase mais calma que podes reutilizar:',
      'Ensaie momentos delicados aqui mesmo antes de acontecerem nas suas conversas. Escolha um cenário, teste seu impulso inicial e veja uma frase mais calma para reutilizar:',
      'Entraîne-toi sur des situations réelles ici avant qu’elles n’arrivent dans tes messages. Choisis un cas, teste ton réflexe et repars avec une formulation calme :',
      'Practica momentos delicados aquí antes de que ocurran en tus chats. Elige un escenario, prueba tu primer impulso y llévate una frase más serena:',
    ], loc),
    why: L([
      'Practicing while calm makes it much easier to recognize an anxious impulse when a real text hits at 10 pm.',
      'Praticar quando estás calmo torna muito mais fácil reconhecer um impulso ansioso quando chega uma mensagem real à noite.',
      'Praticar com calma facilita muito reconhecer um impulso ansioso quando chega uma mensagem real à noite.',
      'T’entraîner à froid rend beaucoup plus facile de repérer un réflexe anxieux quand un vrai message arrive tard le soir.',
      'Practicar en calma hace mucho más fácil detectar un impulso ansioso cuando llega un mensaje real por la noche.',
    ], loc),
    actions: [
      { label: L(['The Last Locker (fairness)', 'O Último Cacifo (justiça)', 'O Último Armário (justiça)', 'Le dernier casier (équité)', 'La última taquilla (justicia)'], loc), run: 'tx:rehearse:locker:0', primary: true },
      { label: L(['Quiet Group Chat', 'Grupo Silencioso', 'Grupo Silencioso', 'Le groupe silencieux', 'Chat silencioso'], loc), run: 'tx:rehearse:group:0' },
      { label: L(['Expensive Dinner Split', 'Jantar Caro em Grupo', 'Jantar Caro em Grupo', 'Dîner hors budget', 'Cena cara en grupo'], loc), run: 'tx:rehearse:dinner:0' },
      { label: L(['Family Expecting Instant Calls', 'Família em Alerta', 'Família no Plantão', 'Famille en urgence', 'Familia de guardia'], loc), run: 'tx:rehearse:family:0' },
      { label: L(['Short / Late Replies', 'Respostas Mais Curtas', 'Respostas Mais Curtas', 'Réponses plus courtes', 'Respuestas más cortas'], loc), run: 'tx:rehearse:short:0' },
    ],
  };
}

// ── MODULE 8: In-Bubble 12-Sign Patterns & Polite Ambiguity Mirror (`tx:pattern:*`) ──
function runPatterns(sub: string, loc?: AppLocale): AvatarReply {
  if (sub.startsWith('sign:')) {
    const idx = Math.max(0, Math.min(11, Number(sub.slice(5)) || 0));
    const arch = getArchetypeByCore(idx);
    const mirror = getPoliteAmbiguityMirror(idx);
    const coreName = t(arch.core.name);
    const balA = t(arch.internals[0].name);
    const balB = t(arch.internals[1].name);
    const extName = t(arch.exterior.name);
    const nextIdx = (idx + 1) % 12;
    const slug = SIGN_SLUGS[idx];

    const text = L([
      `${coreName} pattern · Inside, you’re guided by ${coreName} values checked by ${balA} & ${balB}—yet on someone else’s screen your polite wording can land like ${extName}. Typical text: ${t(mirror.politeLine)}`,
      `Padrão ${coreName} · Por dentro, guiam-te valores de ${coreName} equilibrados por ${balA} e ${balB}—mas no ecrã do outro as tuas palavras educadas podem soar a ${extName}. Frase típica: ${t(mirror.politeLine)}`,
      `Padrão ${coreName} · Por dentro, você se guia por valores de ${coreName} equilibrados por ${balA} e ${balB}—mas na tela do outro suas palavras educadas podem soar como ${extName}. Frase típica: ${t(mirror.politeLine)}`,
      `Schéma ${coreName} · Intérieurement, tu es porté par ${coreName} équilibré par ${balA} et ${balB}—pourtant sur leur écran, ta politesse peut sonner comme ${extName}. Phrase typique : ${t(mirror.politeLine)}`,
      `Patrón ${coreName} · Por dentro te guían valores de ${coreName} equilibrados por ${balA} y ${balB}—pero en su pantalla tu amabilidad puede sonar como ${extName}. Frase típica: ${t(mirror.politeLine)}`,
    ], loc);

    return {
      tourStep: idx + 1,
      tourTotal: 12,
      stage: L([
        `Pattern ${idx + 1} of 12 · ${coreName} Tone Mirror`,
        `Padrão ${idx + 1} de 12 · Espelho ${coreName}`,
        `Padrão ${idx + 1} de 12 · Espelho ${coreName}`,
        `Schéma ${idx + 1} sur 12 · Miroir ${coreName}`,
        `Patrón ${idx + 1} de 12 · Espejo ${coreName}`,
      ], loc),
      text,
      why: L([
        `How it lands from outside: ${t(mirror.outsideReading)} Compare that against the clearer rewrite in the box below—you can edit or copy it directly.`,
        `Como chega do lado de lá: ${t(mirror.outsideReading)} Compara com a reescrita mais clara na caixa abaixo—podes editá-la ou copiá-la directamente.`,
        `Como soa do lado de lá: ${t(mirror.outsideReading)} Compare com a reescrita mais clara na caixa abaixo—você pode editar ou copiar direto.`,
        `Comment c’est perçu dehors : ${t(mirror.outsideReading)} Compare avec la version claire dans le cadre ci-dessous—modifiable et prête à copier.`,
        `Cómo se lee desde fuera: ${t(mirror.outsideReading)} Compáralo con la versión clara abajo—puedes editarla o copiarla directamente.`,
      ], loc),
      draft: t(mirror.cleanRewrite),
      actions: [
        { label: L(STUDIO_UI.copyDraft, loc), run: 'act:copy-inline-draft', primary: true },
        { label: L(['Next pattern →', 'Padrão seguinte →', 'Próximo padrão →', 'Schéma suivant →', 'Siguiente patrón →'], loc), run: `tx:pattern:sign:${nextIdx}` },
        { label: L(STUDIO_UI.readAloud, loc), run: 'act:read-inline-draft' },
        { label: L(['All 12 patterns', 'Os 12 padrões', 'Os 12 padrões', 'Les 12 schémas', 'Los 12 patrones'], loc), run: 'tx:pattern:0' },
        { label: t('Open {sign} portrait').replace('{sign}', coreName), run: `go:/signs/${slug}/` },
      ],
    };
  }

  if (sub === 'list:0' || sub === 'list:1') {
    const offset = sub === 'list:1' ? 6 : 0;
    const actions: AvatarAction[] = [];
    for (let i = offset; i < offset + 6; i++) {
      const signName = t(getArchetypeByCore(i).core.name);
      actions.push({ label: signName, run: `tx:pattern:sign:${i}`, primary: i === offset });
    }
    actions.push({
      label: offset === 0
        ? L(['Signs 7–12 →', 'Signos 7–12 →', 'Signos 7–12 →', 'Signes 7–12 →', 'Signos 7–12 →'], loc)
        : L(['← Signs 1–6', '← Signos 1–6', '← Signos 1–6', '← Signes 1–6', '← Signos 1–6'], loc),
      run: offset === 0 ? 'tx:pattern:list:1' : 'tx:pattern:list:0',
    });
    actions.push({ label: L(['By habit instead', 'Por hábito emocional', 'Por hábito emocional', 'Par habitude', 'Por hábito'], loc), run: 'tx:pattern:0' });
    return {
      stage: L([
        '12 Communication Mirrors · Choose a Sign',
        '12 Espelhos de Comunicação · Escolhe um Signo',
        '12 Espelhos de Comunicação · Escolha um Signo',
        '12 Miroirs de Communication · Choisis un Signe',
        '12 Espejos de Comunicación · Elige un Signo',
      ], loc),
      text: L([
        'Pick any of the 12 communication mirrors—or type any birthday (like “Oct 14”) in the box below to jump straight to yours:',
        'Escolhe qualquer um dos 12 espelhos de comunicação—ou escreve uma data de nascimento (ex.: “14 de outubro”) abaixo:',
        'Escolha qualquer um dos 12 espelhos de comunicação—ou digite uma data de nascimento (ex.: “14 de outubro”) abaixo:',
        'Choisis l’un des 12 miroirs de communication—ou tape une date d’anniversaire (ex. « 14 octobre ») ci-dessous :',
        'Elige cualquiera de los 12 espejos de comunicación—o escribe un cumpleaños (ej. “14 de octubre”) abajo:',
      ], loc),
      actions,
    };
  }

  return {
    stage: L([
      '12 Communication Mirrors · How Polite Words Land',
      '12 Espelhos · Como Palavras Educadas Chegam',
      '12 Espelhos · Como Palavras Educadas Soam',
      '12 Miroirs · Ce Qui Est Lu Derrière la Politesse',
      '12 Espejos · Cómo Suenan las Frases Amables',
    ], loc),
    text: L([
      'Each mirror uses a familiar zodiac archetype to show one gap: what you meant inside (Core), two reality checks (Balance), and how your polite wording lands on someone else’s screen (Exterior). Pick a habit that feels familiar, or type your birthday below:',
      'Cada espelho usa um arquétipo zodiacal conhecido para mostrar uma diferença simples: o que pretendes por dentro (Núcleo), dois travões realistas (Equilíbrio) e como as tuas palavras educadas chegam ao ecrã do outro (Exterior). Escolhe um hábito familiar ou escreve o teu aniversário abaixo:',
      'Cada espelho usa um arquétipo conhecido para mostrar uma diferença prática: o que você quer dizer por dentro (Núcleo), dois freios realistas (Equilíbrio) e como suas palavras educadas soam na tela do outro (Exterior). Escolha um hábito familiar ou digite seu aniversário abaixo:',
      'Chaque miroir utilise un archétype familier pour montrer un écart concret : ton intention intérieure (Cœur), deux vérifications réalistes (Équilibre) et ce que l’autre lit sur son écran (Extérieur). Choisis une habitude familière ou tape ta date ci-dessous :',
      'Cada espejo usa un arquetipo conocido para mostrar una brecha concreta: tu intención interna (Núcleo), dos ajustes realistas (Equilibrio) y cómo suena tu amabilidad en la pantalla ajena (Exterior). Elige un hábito familiar o escribe tu cumpleaños abajo:',
    ], loc),
    why: L([
      'You don’t need to know astrology to use this—pick whichever texting habit sounds most like you and you’ll immediately see a before-and-after rewrite.',
      'Não precisas de saber astrologia para usar isto—escolhe o hábito de mensagem que mais te lembra a ti e vês logo o antes e o depois.',
      'Você não precisa entender de astrologia para usar isso—escolha o hábito de conversa mais parecido com o seu e veja o antes e depois na hora.',
      'Pas besoin de connaître l’astrologie : choisis simplement l’habitude de message qui te ressemble et vois tout de suite un avant/après concret.',
      'No hace falta saber astrología: elige el hábito de mensajería que más se parezca a ti y verás al instante un antes y después claro.',
    ], loc),
    actions: [
      { label: L(['Softening boundaries', 'Suavizar limites', 'Suavizar limites', 'Adoucir mes limites', 'Suavizar límites'], loc), run: 'tx:pattern:sign:6', primary: true },
      { label: L(['Carrying invisible load', 'Carregar trabalho invisível', 'Carregar peso invisível', 'Porter la charge invisible', 'Cargar peso invisible'], loc), run: 'tx:pattern:sign:5' },
      { label: L(['Reading silence / holding back', 'Ler silêncios / recuar', 'Ler silêncios / recuar', 'Lire les silences / retenue', 'Leer silencios / contenerme'], loc), run: 'tx:pattern:sign:3' },
      { label: L(['Sounding sharper than meant', 'Soar mais seco do que quis', 'Soar mais duro que quis', 'Paraître plus sec que prévu', 'Sonar más seco de lo querido'], loc), run: 'tx:pattern:sign:7' },
      { label: L(['Rushing answers / abruptness', 'Responder depressa demais', 'Responder rápido demais', 'Répondre trop vite', 'Responder con prisa'], loc), run: 'tx:pattern:sign:0' },
      { label: L(['Going quiet when stretched', 'Calar-me sob pressão', 'Me fechar sob pressão', 'Me taire sous pression', 'Callarme bajo presión'], loc), run: 'tx:pattern:sign:1' },
      { label: L(['Browse all 12 signs', 'Ver os 12 signos', 'Ver os 12 signos', 'Parcourir les 12 signes', 'Ver los 12 signos'], loc), run: 'tx:pattern:list:0' },
    ],
  };
}

/** Central dispatcher for all in-bubble therapy flows (`tx:*`). Zero AI, 100% preset, 5 languages. */
export function runTherapyCommand(
  cmd: string,
  opts: {
    name?: string;
    locale?: AppLocale;
    currentDraft?: string;
    originalDraft?: string;
    sourceNote?: string;
  } = {},
): { reply: AvatarReply; tab: QuickTabId } | null {
  if (!cmd.startsWith('tx:')) return null;
  const loc = opts.locale;
  const body = cmd.slice(3);

  if (body === 'menu') {
    return { reply: getTherapyStudioMenu(opts.name || 'Vesper', loc), tab: 'studio' };
  }
  if (body.startsWith('ground:')) {
    return { reply: runGrounding(body.slice(7), loc), tab: 'ground' };
  }
  if (body.startsWith('check:')) {
    return { reply: runReplyCheck(body.slice(6), loc), tab: 'check' };
  }
  if (body.startsWith('draft:')) {
    const sub = body.slice(6);
    if (sub === 'soft' || sub === 'firm' || sub === 'ask' || sub === 'repair' || sub === 'reset') {
      return {
        reply: transformInlineDraft(sub, opts.currentDraft || '', opts.originalDraft || '', opts.sourceNote || '', loc),
        tab: 'draft',
      };
    }
    return { reply: runDrafter(sub, loc), tab: 'draft' };
  }
  if (body.startsWith('bound:')) {
    return { reply: runBoundaries(body.slice(6), loc), tab: 'bound' };
  }
  if (body.startsWith('repair:')) {
    return { reply: runRepair(body.slice(7), loc), tab: 'repair' };
  }
  if (body.startsWith('decide:')) {
    return { reply: runDecision(body.slice(7), loc), tab: 'decide' };
  }
  if (body.startsWith('rehearse:')) {
    return { reply: runRehearsal(body.slice(9), loc), tab: 'rehearse' };
  }
  if (body.startsWith('pattern:')) {
    return { reply: runPatterns(body.slice(8), loc), tab: 'pattern' };
  }
  return { reply: getTherapyStudioMenu(opts.name || 'Vesper', loc), tab: 'studio' };
}

/** Extract a clean, recipient-ready invitation or strip meta "draft/write a message" wrappers. */
function draftInvitationOrPrompt(rawInput: string, loc?: AppLocale): AvatarReply | null {
  const input = rawInput.trim();
  const activeLoc = activeAppLocale(loc);

  // 1. Direct invitation prompts ("draft a coffee invitation", "coffee invitation for Thursday after 6", "invite Maya for coffee")
  const inviteMatch = input.match(
    /^(?:(?:please|can you|could you|help me)\s+)?(?:(?:draft|write|compose|make|create|send)\s+(?:me\s+)?(?:a|an|one)?\s*(?:quick|short|casual|warm|simple|calm|friendly)?\s*)?(?:(?:(coffee|tea|lunch|dinner|drinks?|walk|brunch|catch[- ]?up)\s+(?:invitation|invite|text|message|note))|(?:(?:invitation|invite|text|message)\s+(?:for|to)\s+(?:grab\s+|get\s+|have\s+|go for\s+)?(?:a\s+)?(coffee|tea|lunch|dinner|drinks?|walk|brunch|catch[- ]?up))|(?:invite\s+(?:[\p{L}'’-]+\s+){0,3}(?:for|to)\s+(?:a\s+)?(coffee|tea|lunch|dinner|drinks?|walk|brunch|catch[- ]?up)))\b(.*)$/iu,
  );
  if (inviteMatch) {
    const rawAct = (inviteMatch[1] || inviteMatch[2] || inviteMatch[3] || 'coffee').toLowerCase();
    const rest = (inviteMatch[4] || '')
      // Strip private worries / meta instructions so they never leak into the invitation
      .replace(/(?:,?\s*(?:and\s+)?(?:i(?:'m|’m| am)?\s+)?(?:worr(?:y|ies|ied|ying)|afraid|scared|nervous)\b.*)$/iu, '')
      .replace(/(?:,?\s*without\s+(?:sounding|seeming|looking|appearing|being)\b.*)$/iu, '')
      // Strip recipient meta labels like "to Maya" / "for a friend" / "for my coworker" while keeping time/day/duration
      .replace(/^\s*(?:to|for|with)\s+(?:my\s+(?:friend|date|crush|colleague|coworker|sister|brother|neighbor|neighbour|partner|boss|manager)|a\s+(?:friend|colleague|coworker|neighbor|neighbour)|someone|him|her|them)\b/iu, '')
      .replace(/^\s*to\s+[A-Z][\p{L}'’-]+\b/u, '')
      .replace(/^[\s,—–:-]+/, '')
      .replace(/[.!?]+$/, '')
      .trim();

    // Extract clean timing phrase if present (day, time, duration, week, weekend, tomorrow, tonight)
    const timingMatch = rest.match(
      /\b((?:(?:on|for|this|next)\s+)?(?:(?:mon|tue(?:s)?|wed(?:nes)?|thu(?:rs)?|fri|sat(?:ur)?|sun)(?:day)?|today|tonight|tomorrow|this week|next week|this weekend|next weekend|sometime this week|sometime next week)(?:\s+(?:morning|afternoon|evening|night|(?:at|after|around|before)\s+\d+(?::\d\d)?(?:\s*(?:am|pm))?))?(?:\s+for\s+(?:about\s+)?(?:an?\s+hour|\d+\s*(?:min(?:utes?)?|hours?|hrs?)))?)\b/i,
    );
    const when = timingMatch ? timingMatch[1].replace(/^(?:on|for)\s+/i, '').trim() : '';

    const actPhrase =
      rawAct === 'coffee' ? L(['grab coffee', 'tomar um café', 'tomar um café', 'prendre un café', 'tomar un café'], activeLoc)
      : rawAct === 'tea' ? L(['grab tea', 'tomar um chá', 'tomar um chá', 'prendre un thé', 'tomar un té'], activeLoc)
      : rawAct === 'lunch' ? L(['grab lunch', 'almoçar', 'almoçar', 'déjeuner ensemble', 'comer juntos'], activeLoc)
      : rawAct === 'dinner' ? L(['get dinner', 'jantar', 'jantar', 'dîner ensemble', 'cenar juntos'], activeLoc)
      : rawAct.startsWith('drink') ? L(['grab a drink', 'beber um copo', 'tomar um drink', 'prendre un verre', 'tomar algo'], activeLoc)
      : rawAct === 'walk' ? L(['go for a walk', 'dar uma volta', 'dar uma caminhada', 'aller marcher', 'dar un paseo'], activeLoc)
      : rawAct === 'brunch' ? L(['get brunch', 'ir ao brunch', 'tomar um brunch', 'faire un brunch', 'ir a un brunch'], activeLoc)
      : L(['catch up', 'pôr a conversa em dia', 'colocar o papo em dia', 'se voir un moment', 'ponernos al día'], activeLoc);

    const line = when
      ? L([
          `Would you like to ${actPhrase} ${when}?`,
          `Queres ${actPhrase} ${when}?`,
          `Você topa ${actPhrase} ${when}?`,
          `Ça te dirait de ${actPhrase} ${when} ?`,
          `¿Te apetece ${actPhrase} ${when}?`,
        ], activeLoc)
      : L([
          `Would you like to ${actPhrase} sometime this week?`,
          `Queres ${actPhrase} esta semana?`,
          `Você topa ${actPhrase} essa semana?`,
          `Ça te dirait de ${actPhrase} cette semaine ?`,
          `¿Te apetece ${actPhrase} esta semana?`,
        ], activeLoc);

    return buildInlineDraftReply(line, loc);
  }

  // 2. General explicit drafting requests ("draft a text to my friend about...", "I need to write a message asking...", "draft a reply saying...")
  const wrapMatch = input.match(
    /^(?:(?:please|can you|could you|help me|i\s+(?:want|need|would like)\s+to)\s+)?(?:help me\s+)?(?:draft|write|compose)\s+(?:me\s+)?(?:a|an|one)?\s*(?:quick|short|casual|warm|calm|simple|polite|clear|friendly|direct)?\s*(?:text|message|reply|note|email|line|dm)\b(.*)$/iu,
  );
  if (wrapMatch && wrapMatch[1]) {
    const rawTail = wrapMatch[1].trim();
    const cleaned = rawTail
      .replace(/^(?:to\s+(?:my\s+[\p{L}'’-]+|a\s+[\p{L}'’-]+|him|her|them|[A-Z][\p{L}'’-]+)(?:\s*[:—-]\s*|\s+))?(?:(?:saying|that\s+says|that|to\s+say|about|for)\s+|[:—-]\s*)?/iu, '')
      .replace(/^to\s+(?=(?:ask|tell|cancel|decline|say|let|check|confirm|explain|apologize|invite|reschedule|thank)\b)/iu, '')
      .trim();
    if (cleaned.length >= 6) {
      const candidates = [cleaned];
      if (/^(?:ask|tell|cancel|decline|say|let|check|confirm|explain|apologize|invite|reschedule|thank|keep|set|stop)\b/i.test(cleaned)) {
        candidates.push(`I want to ${cleaned}`);
      }
      for (const cand of candidates) {
        const res = messageDraft(cand, t);
        if (res.line && !unsafeRecipientDraft(res.line) && (res.kind === 'draft' || res.kind === 'clear')) {
          return buildInlineDraftReply(res.line, loc);
        }
      }
      if (unsafeRecipientDraft(cleaned) || unsafeRecipientDraft(rawTail)) {
        return {
          stage: L([
            'Private Note · Needs Direct Wording',
            'Nota Privada · Precisa de Voz Directa',
            'Nota Privada · Precisa de Voz Direta',
            'Note Privée · À Reformuler Directement',
            'Nota Privada · Necesita Voz Directa',
          ], loc),
          text: L([
            'I carried your request forward as a private note so third-person details or worries aren’t copied as a reply. Edit into one direct line—or rewrite with opt-in AI:',
            'Mantive o teu pedido como nota privada para não copiar detalhes na terceira pessoa ou receios. Edita para uma frase directa—ou reescreve com IA opcional:',
            'Mantive seu pedido como nota privada para não copiar detalhes em terceira pessoa ou medos. Edite para uma frase direta—ou reescreva com IA opcional:',
            'J’ai gardé ta demande en note privée pour éviter de copier des notes à la troisième personne ou des craintes. Réécris en une phrase directe—ou utilise l’IA optionnelle :',
            'Guardé tu pedido como nota privada para no copiar detalles en tercera persona ni miedos. Edita una frase directa—o reescribe con IA opcional:',
          ], loc),
          draft: rawTail.replace(/^[:—-\s]+/, '') || input,
          privateDraft: true,
          actions: [
            {
              label: L([
                'Rewrite with opt-in AI',
                'Reescrever com IA opcional',
                'Reescrever com IA opcional',
                'Reformuler avec l’IA optionnelle',
                'Reescribir con IA opcional',
              ], loc),
              run: 'act:compose-notes',
              primary: true,
            },
          ],
        };
      }
      // Safe non-empty topic/sentence: carry directly into Vesper's editable draft box rather than opening empty!
      const starter = cleaned.charAt(0).toUpperCase() + cleaned.slice(1) + (/[.!?]$/.test(cleaned) ? '' : '.');
      return buildInlineDraftReply(starter, loc);
    }
  }

  return null;
}

/** Try turning freeform messy user notes or constraint-bearing questions directly into an in-bubble draft. */
export function tryInlineDraftFromNotes(rawInput: string, loc?: AppLocale): AvatarReply | null {
  const input = rawInput.trim();
  if (input.length < 12) return null;
  const directPrompt = draftInvitationOrPrompt(input, loc);
  if (directPrompt) return directPrompt;
  if (input.length < 24) return null;
  // Pure short coaching questions without personal facts/recipients belong to guided coaching, not auto-drafting.
  const isQuestion = /\?$/.test(input) || /^(?:how|what|should|can|is|do|como|comment|que|qu['’]|est-ce)\b/i.test(input);
  const hasPersonalDetails =
    /(?:\b(?:tell|let|ask|text|message|email|remind|explain to|dizer|falar|dire|decir|contar)\s+(?:my\s+|a\s+|o\s+|à\s+|al\s+)?[a-zà-ÿ]{2,}|\b(?:my|meu|minha|mon|ma|mi)\s+(?:boss|manager|mom|mum|mother|dad|father|sister|brother|friend|partner|roommate|coworker|colleague|chef|chefe|mãe|mae|pai|mère|mere|madre|padre|amig|hermana|hermano)\b|\b(?:can['’]?t|cannot|won['’]?t|because|since|burned out|exhausted|budget|keeps\s+\w+ing|não posso|não consigo|ne peux pas|no puedo)\b|[\r\n])/iu.test(
      input,
    );
  if (isQuestion && !hasPersonalDetails) return null;
  const res = messageDraft(input, t);
  if (res.kind === 'draft' && res.line && res.line.length >= 16) {
    return buildInlineDraftReply(res.line, loc);
  }
  return null;
}
