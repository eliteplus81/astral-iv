import { t } from '../src/locale';
import { getArchetypeByCore } from '../src/framework/zodiac';
import { getPoliteAmbiguityMirror } from '../src/framework/politeAmbiguity';
import { messageDraft, repairOpening, toneOptions, withQuestion } from './reply';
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
      'Drop shoulders & calm the urge',
      'Acalmar o corpo antes de agir',
      'Acalmar o corpo antes de agir',
      'Relâcher la pression avant d’agir',
      'Calmar el cuerpo antes de actuar',
    ],
    icon: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"><circle cx="12" cy="12" r="8.5" opacity=".38"/><circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2"/></svg>',
  },
  {
    id: 'check',
    run: 'tx:check:0',
    aura: 'iris',
    title: ['Do I need to reply?', 'Preciso de responder?', 'Preciso responder?', 'Dois-je répondre ?', '¿Tengo que responder?'],
    sub: [
      'Permission to pause without guilt',
      'Permissão para pausar sem culpa',
      'Permissão para pausar sem culpa',
      'Droit de faire pause sans culpabilité',
      'Permiso para pausar sin culpa',
    ],
    icon: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12a7.5 7.5 0 1 1 2.7 5.8L4 19l1-3.2A7.4 7.4 0 0 1 4.5 12Z"/><path d="M10 9.5v5M14 9.5v5"/></svg>',
  },
  {
    id: 'draft',
    run: 'tx:draft:0',
    aura: 'rose',
    title: ['Clarify a message', 'Clarificar mensagem', 'Clarificar mensagem', 'Clarifier un message', 'Aclarar un mensaje'],
    sub: [
      'Turn rough notes into one calm line',
      'Transformar notas numa frase calma',
      'Transformar notas em uma frase calma',
      'Transformer tes notes en phrase claire',
      'Convertir notas en una frase serena',
    ],
    icon: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4.5L19 9.5a2.1 2.1 0 0 0-3-3L5.5 17 4 20Z"/><path d="M13.5 7.5l3 3"/></svg>',
  },
  {
    id: 'bound',
    run: 'tx:bound:0',
    aura: 'lagoon',
    title: ['Set a boundary', 'Pôr um limite', 'Impor um limite', 'Poser une limite', 'Poner un límite'],
    sub: [
      'Say no cleanly + refusal backup',
      'Dizer não com plano de reserva',
      'Dizer não com plano reserva',
      'Dire non nettement + plan B',
      'Decir no con respaldo propio',
    ],
    icon: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5 5 6.5v5.2c0 4.5 3 7.6 7 8.8 4-1.2 7-4.3 7-8.8V6.5l-7-3Z"/><path d="M9 12h6"/></svg>',
  },
  {
    id: 'repair',
    run: 'tx:repair:0',
    aura: 'rose',
    title: ['Repair trust', 'Reparar confiança', 'Reparar confiança', 'Réparer la confiance', 'Reparar confianza'],
    sub: [
      'Own harm calmly or honour space',
      'Assumir o erro ou respeitar espaço',
      'Assumir o erro ou respeitar espaço',
      'Assumer sans excuses ou laisser l’espace',
      'Asumir sin excusas o dar espacio',
    ],
    icon: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-10a4.2 4.2 0 0 1 7-3.1A4.2 4.2 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg>',
  },
  {
    id: 'decide',
    run: 'tx:decide:0',
    aura: 'iris',
    title: ['Untangle a choice', 'Destrinçar escolha', 'Desembaraçar escolha', 'Démêler un choix', 'Aclarar decisión'],
    sub: [
      'Weigh real limits & lock a fallback',
      'Pesar limites reais e plano B',
      'Pesar limites reais e plano B',
      'Peser tes limites + plan de secours',
      'Pesar límites reales y respaldo',
    ],
    icon: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2.2 5.2-5.2 2.2 2.2-5.2 5.2-2.2Z"/></svg>',
  },
  {
    id: 'rehearse',
    run: 'tx:rehearse:0',
    aura: 'garden',
    title: ['30-sec rehearsals', 'Ensaios de 30s', 'Ensaios de 30s', 'Mises en situation', 'Ensayos de 30 s'],
    sub: [
      'Practice real chats & Last Locker',
      'Treinar chats reais e o Cacifo',
      'Treinar chats reais e o Armário',
      'Pratiquer des cas réels en 30 s',
      'Practicar casos reales en 30 s',
    ],
    icon: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><polygon points="8,6 19,12 8,18"/></svg>',
  },
  {
    id: 'pattern',
    run: 'tx:pattern:0',
    aura: 'lagoon',
    title: ['12 patterns', '12 padrões', '12 padrões', '12 schémas', '12 patrones'],
    sub: [
      'See how polite wording lands outside',
      'Como o teu tom chega do outro lado',
      'Como seu tom soa do outro lado',
      'Comment ton ton est perçu dehors',
      'Cómo suena tu tono desde fuera',
    ],
    icon: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"><circle cx="12" cy="12" r="8.5" stroke-dasharray="3 3"/><circle cx="12" cy="12" r="3"/><circle cx="18.2" cy="7.5" r="1.4" fill="currentColor"/></svg>',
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
  copyShort: ['Copy', 'Copiar', 'Copiar', 'Copier', 'Copiar'] as L5,
  copiedShort: ['Copied', 'Copiado', 'Copiado', 'Copié', 'Copiado'] as L5,
  listenShort: ['Listen', 'Ouvir', 'Ouvir', 'Écouter', 'Escuchar'] as L5,
  segBase: ['Base', 'Base', 'Base', 'Base', 'Base'] as L5,
  segSoft: ['Soft', 'Suave', 'Suave', 'Doux', 'Suave'] as L5,
  segFirm: ['Firm', 'Firme', 'Firme', 'Ferme', 'Firme'] as L5,
  segAsk: ['+?', '+?', '+?', '+?', '+?'] as L5,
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
    text: L([
      `I’m ${safeName}. What feels heaviest right now? Swipe a session below or just type it out.`,
      `Sou ${safeName}. O que te pesa mais agora? Desliza uma sessão abaixo ou escreve livremente.`,
      `Sou ${safeName}. O que pesa mais agora? Deslize uma sessão abaixo ou escreva livremente.`,
      `Je suis ${safeName}. Qu’est-ce qui te pèse le plus ? Glisse une séance ou écris ci-dessous.`,
      `Soy ${safeName}. ¿Qué te pesa más ahora? Desliza una sesión o escribe abajo.`,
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
      text: L([
        'Anchor your body first: press both feet flat on the floor, rest your hands off the keyboard, and spot 3 steady objects in the room. Your nervous system settles faster through physical grounding than through re-reading the thread.',
        'Ancora primeiro o corpo: assenta os dois pés no chão, afasta as mãos do teclado e repara em 3 objectos firmes à tua volta. O sistema nervoso acalma mais depressa pelo corpo do que a reler a conversa.',
        'Ancore primeiro o corpo: apoie os dois pés no chão, solte as mãos do teclado e observe 3 objetos firmes à sua volta. O sistema nervoso acalma mais rápido pelo corpo do que relendo a conversa.',
        'Ancre d’abord ton corps : pose les deux pieds bien à plat au sol, éloigne tes mains du clavier et repère 3 objets stables autour de toi. Ton système nerveux s’apaise plus vite par le corps qu’en relisant le fil.',
        'Ancla primero el cuerpo: apoya ambos pies en el suelo, suelta el teclado y ubica 3 objetos firmes a tu alrededor. Tu sistema nervioso se calma antes a través del cuerpo que releyendo el chat.',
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
      text: L([
        'Separate what is literally on the screen from the story fear is adding. Ask honestly: is someone waiting on a concrete time or plan—or are you texting just to quiet discomfort?',
        'Separa o que está literalmente no ecrã da história que o receio acrescenta. Pergunta-te com franqueza: há alguém à espera de uma hora ou plano concreto—ou vais escrever só para calar o desconforto?',
        'Separe o que está literalmente na tela da história que o medo acrescenta. Pergunte com sinceridade: alguém está esperando um horário ou plano concreto—ou você quer mandar mensagem só para aliviar o desconforto?',
        'Sépare ce qui est réellement écrit à l’écran du scénario que la peur ajoute. Demande-toi honnêtement : quelqu’un attend-il une heure ou un plan concret, ou écris-tu juste pour calmer ton malaise ?',
        'Separa lo que dice literalmente la pantalla de la historia que añade el miedo. Pregúntate con honestidad: ¿alguien espera una hora o un plan concreto, o escribes solo para calmar la incomodidad?',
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
      text: L([
        'You only need one steady move right now: check whether to send at all, draft one clear line, build a clean boundary, or leave the thread closed until morning. Which feels lightest?',
        'Só precisas de um gesto firme agora: confirmar se deves responder, redigir uma frase clara, pôr um limite limpo ou deixar a conversa fechada até amanhã. O que te parece mais leve?',
        'Você só precisa de um passo firme agora: checar se precisa responder, escrever uma frase clara, impor um limite limpo ou deixar a conversa fechada até amanhã. O que parece mais leve?',
        'Tu n’as besoin que d’un seul geste juste maintenant : vérifier s’il faut répondre, rédiger une phrase claire, poser une limite nette ou fermer la discussion jusqu’à demain. Qu’est-ce qui t’allège le plus ?',
        'Solo necesitas un paso sereno ahora: comprobar si hace falta responder, redactar una frase clara, poner un límite limpio o dejar el chat cerrado hasta mañana. ¿Qué se siente más ligero?',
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
    text: L([
      'Take thirty slow seconds—drop your shoulders and unclench your jaw. Urgency in your chest does not mean anyone needs a reply this minute.',
      'Tira trinta segundos sem pressa—baixa os ombros e descontrai o maxilar. A urgência no peito não significa que alguém precise de resposta neste instante.',
      'Tire trinta segundos sem pressa—solte os ombros e relaxe o maxilar. A urgência no peito não significa que alguém precise de resposta neste minuto.',
      'Prends trente secondes lentes—relâche tes épaules et desserre la mâchoire. L’urgence dans ta poitrine ne veut pas dire que quelqu’un attend une réponse à la minute.',
      'Tómate treinta segundos lentos—baja los hombros y relaja la mandíbula. La urgencia en el pecho no significa que alguien necesite respuesta en este minuto.',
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
  switch (sub) {
    case 'plan':
      return {
        tourStep: 2,
        tourTotal: 2,
        text: L([
          'When a real time, seat, or deadline depends on you, send just the clear logistical answer—no long apology. Pick what fits best:',
          'Quando uma hora, lugar ou prazo depende de ti, envia só a resposta prática—sem desculpas longas. Escolhe o que encaixa melhor:',
          'Quando um horário, lugar ou prazo depende de você, envie só a resposta prática—sem desculpas longas. Escolha o que encaixa melhor:',
          'Quand une heure, une place ou une échéance dépend de toi, envoie uniquement la réponse concrète—sans t’excuser longuement. Choisis ce qui correspond :',
          'Cuando una hora, lugar o plazo depende de ti, envía solo la respuesta práctica—sin disculpas largas. Elige lo que mejor encaje:',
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
        text: L([
          'Short, reliable, zero over-explaining. Tweak the detail if needed and copy:',
          'Curto, claro e sem explicações a mais. Ajusta o detalhe se quiseres e copia:',
          'Curto, claro e sem explicações demais. Ajuste o detalhe se quiser e copie:',
          'Court, fiable, sans sur-expliquer. Ajuste un détail si besoin et copie :',
          'Corto, claro y sin explicar de más. Ajusta el detalle si quieres y copia:',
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
        text: L([
          'Buying yourself clean breathing room beats rushing into a yes you’ll regret:',
          'Ganhar margem com clareza é muito melhor do que dizer sim à pressa e arrependeres-te:',
          'Ganhar espaço com clareza é muito melhor do que dizer sim correndo e se arrepender:',
          'Te donner un vrai délai vaut mieux qu’un oui précipité que tu regretteras :',
          'Darte un plazo claro vale mucho más que decir sí con prisa y arrepentirte:',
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
        text: L([
          'Hold the pause—do not send a message right now. When someone asks for space, texting to explain or reassure adds pressure. Keep your next step private until they reopen the door.',
          'Mantém a pausa—não envies mensagem agora. Quando alguém pede espaço, escrever para explicar ou acalmar aumenta a pressão. Guarda o teu próximo passo em privado até que voltem a abrir a porta.',
          'Sustente a pausa—não envie mensagem agora. Quando alguém pede espaço, mandar texto para explicar ou acalmar aumenta a pressão. Guarde seu próximo passo em privado até reabrirem a porta.',
          'Respecte la pause—n’envoie rien maintenant. Quand quelqu’un demande de l’espace, écrire pour expliquer ou rassurer ajoute de la pression. Garde ta démarche privée jusqu’à ce qu’il ou elle revienne.',
          'Mantén la pausa—no envíes nada ahora. Cuando alguien pide espacio, escribir para explicar o calmar añade presión. Guarda tu siguiente paso en privado hasta que vuelva a abrir la puerta.',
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
        text: L([
          'You have full permission NOT to send anything. A read receipt or quiet chat is not an emergency. Wait 24 hours—or, only if a real deadline is passing, send one calm logistical line with zero guilt.',
          'Tens plena permissão para NÃO enviar nada. Uma leitura sem resposta não é uma emergência. Espera 24 horas—ou, só se houver um prazo real a passar, envia uma única frase prática sem culpa.',
          'Você tem total permissão para NÃO enviar nada. Uma mensagem visualizada sem resposta não é emergência. Espere 24 horas—ou, só se houver um prazo real passando, envie uma frase prática sem culpa.',
          'Tu as tout à fait le droit de NE RIEN envoyer. Un message lu sans réponse n’est pas une urgence. Attends 24 heures—ou, seulement si une vraie date approche, envoie une seule ligne concrète sans culpabilité.',
          'Tienes pleno permiso para NO enviar nada. Un leído sin respuesta no es una emergencia. Espera 24 horas—o, solo si pasa un plazo real, envía una línea práctica sin culpa.',
        ], loc),
        actions: [
          { label: L(['Wait 24h & close thread', 'Esperar 24h e fechar', 'Esperar 24h e fechar', 'Attendre 24 h et fermer', 'Esperar 24 h y cerrar'], loc), run: 'tx:check:wait', primary: true },
          { label: L(['Calm deadline check-in', 'Frase calma de prazo', 'Frase calma de prazo', 'Relance logistique calme', 'Mensaje calmo por plazo'], loc), run: 'tx:check:silence-line' },
          { label: L(['Rehearse “Short replies”', 'Ensaiar “Respostas curtas”', 'Ensaiar “Respostas curtas”', 'Pratiquer « Réponses courtes »', 'Ensayar “Respuestas cortas”'], loc), run: 'tx:rehearse:short:0' },
        ],
      };
    case 'silence-line':
      return {
        text: L([
          'Send this only if you genuinely need the time slot sorted—zero chasing, zero passive tension:',
          'Envia isto só se precisares mesmo de organizar o teu horário—sem perseguir nem pressionar:',
          'Envie isso só se precisar mesmo organizar sua agenda—sem cobrar nem pressionar:',
          'Envoie ceci uniquement si tu as besoin d’organiser ton planning—zéro pression, zéro reproche :',
          'Envía esto solo si de verdad necesitas organizar tu semana—sin perseguir ni presionar:',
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
        text: L([
          'Pause before replying. Answering while stung turns a passing moment into permanent screenshots. Let your heart rate drop first, then decide whether to drop it or name your boundary once.',
          'Faz uma pausa antes de responderes. Responder a quente transforma um momento tenso em palavras permanentes. Deixa o pulso baixar primeiro e decide depois se vale resposta ou um limite calmo.',
          'Faça uma pausa antes de responder. Responder no calor do momento transforma tensão passageira em texto permanente. Deixe o pulso baixar primeiro e decida depois se vale resposta ou um limite calmo.',
          'Fais une pause avant de répondre. Répondre à vif grave une tension passagère dans le marbre. Laisse ton pouls redescendre d’abord, puis choisis entre laisser passer ou poser une limite calme.',
          'Haz una pausa antes de responder. Contestar en caliente convierte un mal momento en texto permanente. Deja que baje el pulso primero y luego decide si dejarlo pasar o poner un límite sereno.',
        ], loc),
        actions: [
          { label: L(['30-sec grounding breath', 'Respirar 30 segundos', 'Respirar 30 segundos', 'Respirer 30 secondes', 'Respirar 30 segundos'], loc), run: 'tx:ground:0', primary: true },
          { label: L(['Get a calm breather line', 'Frase para ganhar tempo', 'Frase para ganhar fôlego', 'Phrase pour prendre du recul', 'Frase para tomar aire'], loc), run: 'tx:check:stung-line' },
          { label: L(['Turn my vent into a draft', 'Transformar desabafo em texto', 'Transformar desabafo em texto', 'Transformer mes notes', 'Convertir mis notas'], loc), run: 'tx:draft:0' },
        ],
      };
    case 'stung-line':
      return {
        text: L([
          'Names the sting cleanly without escalating or defending yourself:',
          'Nomeia o impacto com calma, sem escalar nem te justificares:',
          'Nomeia o impacto com calma, sem escalar nem entrar na defensiva:',
          'Nomme l’impact avec calme, sans escalade ni justification :',
          'Nombra el impacto con serenidad, sin escalar ni justificarte:',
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
        text: L([
          'Resist the double-text. Sending a second paragraph to cushion a clear message teaches both of you to second-guess your words. Only follow up if you truly crossed a line or got a concrete fact wrong.',
          'Resiste à segunda mensagem. Enviar outro parágrafo para suavizar o que já estava claro faz-te duvidar das tuas próprias palavras. Só escrevas de novo se tiveres magoado alguém ou errado um facto concreto.',
          'Resista à segunda mensagem. Mandar outro parágrafo para amortecer algo já claro enfraquece seu próprio limite. Só escreva de novo se tiver machucado alguém ou errado um fato concreto.',
          'Résiste au double message. Envoyer un second paragraphe pour adoucir une phrase claire affaiblit tes propres limites. Ne relance que si tu as vraiment blessé quelqu’un ou commis une erreur de fait.',
          'Resiste al doble mensaje. Enviar otro párrafo para suavizar algo ya claro debilita tu propio límite. Solo vuelve a escribir si heriste a alguien o diste mal un dato concreto.',
        ], loc),
        actions: [
          { label: L(['It was clear—I’ll leave it', 'Estava claro—deixo assim', 'Estava claro—vou deixar', 'C’était clair—je laisse ainsi', 'Quedó claro—lo dejo así'], loc), run: 'tx:check:wait', primary: true },
          { label: L(['I crossed a line / repair', 'Passei dos limites / reparar', 'Passei do ponto / reparar', 'J’ai dépassé la borne / réparer', 'Me pasé / quiero reparar'], loc), run: 'tx:repair:0' },
          { label: L(['Check my tone pattern', 'Ver o meu padrão de tom', 'Ver meu padrão de tom', 'Voir mon schéma de ton', 'Ver mi patrón de tono'], loc), run: 'tx:pattern:0' },
        ],
      };
    case 'anxious':
      return {
        text: L([
          'You do not need to send anything tonight. Notice how much lighter your shoulders feel when you take “managing their mood right now” off your to-do list.',
          'Não precisas de enviar nada esta noite. Repara como os ombros ficam mais leves quando tiras da tua lista a obrigação de gerir o humor de outra pessoa agora.',
          'Você não precisa enviar nada hoje à noite. Note como seus ombros ficam mais leves ao tirar da sua lista a tarefa de controlar o humor de outra pessoa agora.',
          'Tu n’as rien besoin d’envoyer ce soir. Remarque à quel point tes épaules s’allègent dès que tu retires de ta liste le besoin de gérer leur humeur à la minute.',
          'No necesitas enviar nada esta noche. Nota cuánto se relajan tus hombros al quitar de tu lista la urgencia de calmar el ánimo de otra persona ahora.',
        ], loc),
        actions: [
          { label: L(['Hold the pause & close', 'Manter a pausa e fechar', 'Manter a pausa e fechar', 'Garder la pause et fermer', 'Mantener pausa y cerrar'], loc), run: 'act:close', primary: true },
          { label: L(['30-sec grounding breath', 'Respirar 30 segundos', 'Respirar 30 segundos', 'Respirer 30 secondes', 'Respirar 30 segundos'], loc), run: 'tx:ground:0' },
          { label: L(['Write an unsent note', 'Escrever nota privada', 'Escrever nota privada', 'Écrire une note privée', 'Escribir nota privada'], loc), run: 'tx:draft:private' },
        ],
      };
    case 'wait':
      return {
        text: L([
          'Pause locked in. Choosing not to send is a complete, grounded decision. Put the phone face-down for 20 minutes and let tomorrow’s calmer version of you decide if anything still needs words.',
          'Pausa assumida. Escolher não enviar é uma decisão completa e sensata. Pousa o telemóvel virado para baixo durante 20 minutos e deixa que amanhã decidas com calma se ainda faz falta dizer algo.',
          'Pausa escolhida. Decidir não enviar é uma resposta completa e madura. Deixe o celular virado para baixo por 20 minutos e deixe sua versão mais calma de amanhã decidir se algo ainda precisa de resposta.',
          'Pause validée. Choisir de ne pas envoyer est une décision complète et saine. Pose ton téléphone face contre table 20 minutes et laisse ta version plus calme de demain décider si des mots restent nécessaires.',
          'Pausa confirmada. Elegir no enviar es una decisión completa y sana. Deja el teléfono boca abajo 20 minutos y deja que tu versión más serena de mañana decida si aún hacen falta palabras.',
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
        text: L([
          'Before you type a single word, check what is actually happening right now. Often the healthiest reply is no reply at all:',
          'Antes de escreveres uma só palavra, verifica o que se passa de facto agora. Muitas vezes a resposta mais saudável é não responder:',
          'Antes de digitar uma palavra, cheque o que está acontecendo de fato agora. Muitas vezes a resposta mais saudável é não enviar nada:',
          'Avant d’écrire un seul mot, vérifie ce qui se passe vraiment maintenant. Souvent, la meilleure réponse est de ne rien envoyer :',
          'Antes de escribir una sola palabra, revisa qué ocurre de verdad ahora. Muchas veces la respuesta más sana es no enviar nada:',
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
    let softened = opts.find(([lbl]) => /soft|suav|doux/i.test(lbl))?.[1] || '';
    if (!softened || softened === base) {
      const warmLead = L([
        'Thanks for reaching out—',
        'Obrigado pela mensagem—',
        'Obrigada por falar comigo—',
        'Merci de m’avoir écrit—',
        'Gracias por escribir—',
      ], loc);
      const alreadyWarm = /^(?:thanks|thank you|hey|hi|obrigad|merci|gracias|hola|olá|oi|coucou)/i.test(base);
      softened = alreadyWarm
        ? base.replace(/\bcan’t\b|\bcan't\b/g, 'won’t be able to').replace(/\bwon’t\b/g, 'am not able to')
        : `${warmLead}${base.charAt(0).toLowerCase()}${base.slice(1)}`;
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
      .replace(/^(?:thanks for (?:asking|reaching out|checking in)[—–,.\s]+|obrigad[oa] por (?:perguntares|perguntar|falar comigo)[—–,.\s]+|obrigad[oa] pela mensagem[—–,.\s]+|merci de m['’]avoir écrit[—–,.\s]+|merci de me demander[—–,.\s]+|gracias por (?:escribir|preguntar)[—–,.\s]+)/iu, '')
      .replace(/\b(?:i’m really sorry,?\s*|i'm really sorry,?\s*|just wanted to say\s+|i just\s+|maybe\s+|perhaps\s+|hopefully\s+|talvez\s+|peut-être\s+|quizás\s+)/giu, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
    // If multi-sentence with filler apology at end, tighten to max 2 crisp sentences
    const sentences = firmer.split(/(?<=[.!?])\s+/).filter(Boolean);
    if (sentences.length > 2) firmer = sentences.slice(0, 2).join(' ');
    if (firmer) firmer = firmer.charAt(0).toUpperCase() + firmer.slice(1);
    if (!firmer || firmer === base) {
      firmer = base.replace(/\s*[—–]\s*let’s .*$/iu, '.').replace(/\s+if that’s okay\.?$/iu, '.');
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
    if (!asked) {
      const q = L([
        'Does that work for you?',
        'Isto funciona para ti?',
        'Isso funciona para você?',
        'Est-ce que ça te convient ?',
        '¿Te funciona así?',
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
  if (sub.startsWith('tpl:')) {
    const key = sub.slice(4);
    const tpl = DRAFT_TEMPLATES[key] || DRAFT_TEMPLATES.dinner;
    return {
      text: L(tpl.intro, loc),
      draft: L(tpl.line, loc),
      actions: draftControls(loc, [
        { label: L(STUDIO_UI.addQuestion, loc), run: 'tx:draft:ask' },
        { label: L(['More templates', 'Mais modelos', 'Mais modelos', 'Autres modèles', 'Más plantillas'], loc), run: 'tx:draft:0' },
      ]),
    };
  }
  if (sub === 'private') {
    return {
      text: L([
        'Unsent Space: type whatever messy, unfiltered feeling is looping in your head into the box below—it stays strictly on your device and you don’t have to send a single word. When you feel lighter, pick a next step or close.',
        'Espaço não enviado: escreve abaixo tudo o que te pesa sem filtros—fica apenas no teu dispositivo e não tens de enviar uma única palavra. Quando te sentires mais leve, escolhe o passo seguinte ou fecha.',
        'Espaço não enviado: digite abaixo tudo o que está pesando sem filtros—fica só no seu aparelho e você não precisa enviar nada. Quando sentir alívio, escolha o próximo passo ou feche.',
        'Espace non envoyé : écris ci-dessous tout ce qui te pèse sans filtre—ça reste uniquement sur ton appareil et tu n’as rien à envoyer. Quand tu te sens plus léger, choisis la suite ou ferme.',
        'Espacio no enviado: escribe abajo todo lo que te pesa sin filtros—queda solo en tu dispositivo y no tienes que enviar nada. Cuando te sientas más ligero, elige el siguiente paso o cierra.',
      ], loc),
      actions: [
        { label: L(['30-sec grounding breath', 'Respirar 30 segundos', 'Respirar 30 segundos', 'Respirer 30 secondes', 'Respirar 30 segundos'], loc), run: 'tx:ground:0', primary: true },
        { label: L(['Do I need to reply?', 'Preciso de responder?', 'Preciso responder?', 'Dois-je répondre ?', '¿Tengo que responder?'], loc), run: 'tx:check:0' },
        { label: L(STUDIO_UI.donePause, loc), run: 'act:close' },
      ],
    };
  }
  return {
    text: L([
      'Paste your rough notes or messy vent right in the box below (even third-person like “Need to tell Sarah I can’t make dinner Saturday, budget is tight”) and I’ll turn it into one calm, editable text right here—or start from a ready template:',
      'Cola as tuas notas soltas na caixa abaixo (mesmo na terceira pessoa, ex.: “Preciso dizer à Sara que não posso ir sábado, orçamento apertado”) e transformo-as já numa mensagem calma e editável—ou parte de um modelo:',
      'Cole suas notas soltas na caixa abaixo (mesmo em terceira pessoa, ex.: “Preciso dizer pra Sara que não posso sábado, grana curta”) e transformo agora numa mensagem calma e editável—ou comece de um modelo:',
      'Colle tes notes en vrac dans le champ ci-dessous (même à la 3e personne, ex. « Il faut dire à Alex que je ne peux pas samedi, je suis épuisée ») et j’en fais un message clair et modifiable ici—ou pars d’un modèle :',
      'Pega tus notas sueltas en la caja de abajo (incluso en tercera persona, ej. “Decirle a Sara que no puedo cenar el sábado, presupuesto ajustado”) y las convierto en un mensaje claro aquí—o parte de una plantilla:',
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
    text: L([
      'Here’s a calmer first-person version that keeps every limit intact—edit any word below before copying:',
      'Aqui tens uma versão mais calma na primeira pessoa que mantém todos os teus limites—edita qualquer palavra abaixo antes de copiares:',
      'Aqui está uma versão mais calma em primeira pessoa que mantém todos os seus limites—edite qualquer palavra abaixo antes de copiar:',
      'Voici une version plus calme à la première personne qui garde chaque limite intacte—modifie un mot ci-dessous si besoin avant de copier :',
      'Aquí tienes una versión más serena en primera persona que mantiene cada límite intacto—edita cualquier palabra abajo antes de copiar:',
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

  switch (sub) {
    case 'decline':
      return {
        tourStep: 1,
        tourTotal: 2,
        text: L([
          'One clean sentence beats a long apology. Keep private reasons to yourself so they don’t become debate points. Pick the firmness you need:',
          'Uma frase limpa vale mais do que um pedido de desculpas longo. Guarda os teus motivos privados para não virarem debate. Escolhe a firmeza que precisas:',
          'Uma frase limpa vale mais que um textão de desculpas. Guarde seus motivos privados para não virarem debate. Escolha a firmeza que precisa:',
          'Une phrase nette vaut mieux qu’une longue excuse. Garde tes raisons privées pour qu’elles ne deviennent pas un débat. Choisis la fermeté voulue :',
          'Una frase limpia vale más que una disculpa larga. Guarda tus motivos privados para que no se vuelvan debate. Elige la firmeza que necesitas:',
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
        text: L([
          'Warm without leaving room for guilt. Self-controlled next step: once sent, stop justifying and protect the evening you cleared.',
          'Cordial sem abrir espaço para culpa. Passo que controlas sozinho: depois de enviares, não te justifiques mais e protege o tempo que libertaste.',
          'Cordial sem abrir brecha para culpa. Passo sob seu controle: depois de enviar, pare de se justificar e proteja o tempo que você liberou.',
          'Chaleureux sans laisser place à la culpabilité. Étape que tu contrôles : une fois envoyé, ne te justifie plus et protège ton temps.',
          'Cálido sin abrir puerta a la culpa. Paso bajo tu control: una vez enviado, deja de justificarte y protege el tiempo que liberaste.',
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
        text: L([
          'Closes the door cleanly—no “maybe next time” that invites another round of pressure. Self-controlled next step: if they negotiate, repeat once and end the loop.',
          'Fecha a porta com nitidez—sem “talvez da próxima vez” que convida nova pressão. Passo que controlas: se insistirem, repete uma vez e encerra o ciclo.',
          'Fecha a porta com clareza—sem “talvez numa próxima” que convida nova cobrança. Passo sob seu controle: se insistirem, repita uma vez e encerre.',
          'Ferme la porte nettement—pas de « peut-être une autre fois » qui relance la pression. Étape que tu contrôles : s’ils négocient, répète une fois et clos l’échange.',
          'Cierra la puerta con limpieza—sin “tal vez la próxima” que invite a más presión. Paso bajo tu control: si negocian, repite una vez y cierra el tema.',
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
        text: L([
          'Names your limit calmly without apologizing for having capacity limits. Self-controlled next step: keep your calendar blocked.',
          'Nomeia o teu limite com calma sem pedires desculpa por teres limites reais. Passo que controlas: mantém o teu calendário protegido.',
          'Nomeia seu limite com calma sem pedir desculpa por ter limites reais. Passo sob seu controle: mantenha sua agenda protegida.',
          'Nomme ta limite sereinement sans t’excuser d’avoir une capacité réelle. Étape que tu contrôles : garde ton agenda bloqué.',
          'Nombra tu límite con serenidad sin disculparte por tener límites reales. Paso bajo tu control: mantén tu agenda protegida.',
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
        text: L([
          'When someone pushes back or guilt-trips, don’t add new excuses—new reasons become targets to argue with. Repeat your limit once, then follow your self-controlled step: stop replying to persuasion and keep the time you protected.',
          'Quando alguém insiste ou tenta criar culpa, não acrescentes novas desculpas—motivos novos viram alvos de discussão. Repete o limite uma só vez e cumpre o passo que controlas: deixa de responder à insistência e mantém o tempo protegido.',
          'Quando alguém insiste ou tenta gerar culpa, não acrescente novas desculpas—motivos novos viram munição para debate. Repita o limite uma vez e siga o passo sob seu controle: pare de responder à insistência e proteja seu tempo.',
          'Quand quelqu’un insiste ou culpabilise, n’ajoute pas de nouvelles excuses—chaque raison devient un angle d’attaque. Répète ta limite une seule fois, puis garde le contrôle : ne réponds plus aux relances et protège ton temps.',
          'Cuando alguien insiste o busca culpa, no añadas excusas nuevas—cada motivo se vuelve blanco de debate. Repite tu límite una sola vez y sigue tu paso propio: deja de responder a la insistencia y protege tu tiempo.',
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
        text: L([
          'Stretched too thin? State your real bandwidth clearly instead of silently burning out. Pick the boundary you need:',
          'Com sobrecarga? Declara a tua capacidade real com clareza em vez de te esgotares em silêncio. Escolhe o limite:',
          'Sobrecarregado? Declare sua capacidade real com clareza em vez de se esgotar em silêncio. Escolha o limite:',
          'Débordé ? Énonce ta vraie disponibilité clairement au lieu de t’épuiser en silence. Choisis ta limite :',
          '¿Sobrecargado? Expresa tu capacidad real con claridad en vez de agotarte en silencio. Elige el límite:',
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
        text: L([
          'Sets a calm, professional line. Self-controlled next step: silence work notifications after your cutoff time—don’t wait for their permission to log off.',
          'Define um limite calmo e profissional. Passo que controlas: silencia as notificações de trabalho depois da tua hora—não esperes permissão para desligar.',
          'Define um limite calmo e profissional. Passo sob seu controle: silencie notificações do trabalho após o horário—não espere permissão para desconectar.',
          'Pose une limite calme et professionnelle. Étape que tu contrôles : coupe les notifications pro après ton heure—n’attends pas leur feu vert pour déconnecter.',
          'Marca un límite profesional y sereno. Paso bajo tu control: silencia notificaciones laborales tras tu hora—no esperes permiso para desconectar.',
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
        text: L([
          'Separates helping from taking over the whole project. Self-controlled next step: send only the review notes you promised—do not rewrite their file.',
          'Separa ajudar de assumir o projecto inteiro. Passo que controlas: envia só os comentários que prometeste—não reescrevas o ficheiro deles.',
          'Separa ajudar de assumir o projeto inteiro. Passo sob seu controle: envie apenas os comentários prometidos—não refaça o arquivo deles.',
          'Sépare un coup de main d’une prise en charge totale. Étape que tu contrôles : n’envoie que les remarques promises—ne réécris pas leur document.',
          'Separa echar una mano de cargar con todo el proyecto. Paso bajo tu control: envía solo las notas prometidas—no rehagas su archivo.',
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
        text: L([
          'Puts the prioritization back where it belongs instead of absorbing invisible overtime. Self-controlled next step: hold your normal stop time until they confirm what shifts.',
          'Devolve a prioridade a quem decide em vez de absorveres horas extra invisíveis. Passo que controlas: mantém a tua hora de saída até confirmarem o que muda.',
          'Devolve a priorização para quem decide em vez de absorver hora extra invisível. Passo sob seu controle: mantenha seu horário normal até confirmarem o que sai.',
          'Replace l’arbitrage au bon endroit au lieu d’absorber des heures cachées. Étape que tu contrôles : garde ton heure de fin tant qu’ils ne confirment pas ce qui décale.',
          'Devuelve la priorización a su sitio en lugar de absorber horas extra invisibles. Paso bajo tu control: mantén tu hora de cierre hasta que confirmen qué se mueve.',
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
        text: L([
          'When you’re still sending reminders, the work isn’t actually shared. Pick what matches your home right now:',
          'Se ainda és tu quem manda lembretes, o trabalho não está realmente dividido. Escolhe o que retrata a tua situação:',
          'Se você ainda precisa mandar lembretes, a tarefa não está dividida de verdade. Escolha o que retrata sua casa agora:',
          'Si tu envoies encore des rappels, la charge n’est pas vraiment partagée. Choisis ce qui correspond à ta situation :',
          'Si sigues mandando recordatorios, la carga no está realmente repartida. Elige lo que pasa en tu casa ahora:',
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
        text: L([
          'Stop negotiating turns they already refused. Self-controlled next step: handle ONLY your own share, stop sending reminders, and let the unfinished part stay with them.',
          'Deixa de negociar turnos que já recusaram. Passo que controlas sozinho: faz APENAS a tua parte, pára de mandar lembretes e deixa o que faltar do lado deles.',
          'Pare de negociar turnos que já recusaram. Passo sob seu controle: faça APENAS a sua parte, pare de mandar lembretes e deixe o restante com eles.',
          'Arrête de négocier un partage qu’ils ont déjà refusé. Étape que tu contrôles : gère UNIQUEMENT ta part, arrête les rappels et laisse le reste de leur côté.',
          'Deja de negociar turnos que ya rechazaron. Paso bajo tu control: haz SOLO tu parte, deja de enviar recordatorios y deja lo pendiente de su lado.',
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
        text: L([
          'Resets the agreement cleanly without keeping score. Self-controlled next step: if it slips again after this check-in, switch to handling only your own share without chasing reminders.',
          'Volta a alinhar o combinado sem guardar rancor. Passo que controlas: se voltar a falhar depois disto, passa a tratar apenas da tua parte sem mandar lembretes.',
          'Realinha o combinado sem fazer cobrança passiva. Passo sob seu controle: se falhar de novo, passe a cuidar apenas da sua parte sem mandar lembretes.',
          'Recadre l’accord proprement sans tenir de comptes. Étape que tu contrôles : si ça glisse encore après ça, passe à ta seule part sans relances.',
          'Reajusta el acuerdo con calma sin llevar la cuenta. Paso bajo tu control: si vuelve a fallar, pasa a ocuparte solo de tu parte sin recordatorios.',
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
        text: L([
          'Makes invisible work visible in one calm question. Self-controlled next step: if they avoid setting a split, define what you will cover on your own.',
          'Torna o trabalho invisível claro numa única pergunta calma. Passo que controlas: se evitarem combinar, define o que vais cobrir por tua conta.',
          'Torna o trabalho invisível claro em uma pergunta calma. Passo sob seu controle: se evitarem combinar, defina o que você vai cobrir sozinho.',
          'Rend visible la charge invisible en une question calme. Étape que tu contrôles : s’ils évitent de trancher, fixe ce que tu prends seul.',
          'Hace visible la carga invisible en una sola pregunta serena. Paso bajo tu control: si evitan acordar, define qué cubrirás por tu cuenta.',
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
        text: L([
          'Keep group plans clear without carrying everyone else’s hesitation:',
          'Mantém os planos de grupo claros sem carregares a indecisão de toda a gente:',
          'Mantenha os planos em grupo claros sem carregar a indecisão de todo mundo:',
          'Garde un plan de groupe net sans porter l’hésitation de tout le monde :',
          'Mantén el plan grupal claro sin cargar con la indecisión de todos:',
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
        text: L([
          'Replaces endless group-chat nudging with one clear clock. Self-controlled next step: book only for the people who replied by the cutoff.',
          'Substitui insistências sem fim por uma hora clara. Passo que controlas: reserva só para quem respondeu até ao prazo.',
          'Substitui cobranças sem fim por um horário claro. Passo sob seu controle: reserve só para quem respondeu até o prazo.',
          'Remplace les relances sans fin par un repère net. Étape que tu contrôles : réserve uniquement pour celles et ceux qui ont répondu à temps.',
          'Cambia los recordatorios infinitos por una hora clara. Paso bajo tu control: reserva solo para quienes respondan antes del plazo.',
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
        text: L([
          'Steps out of default hosting gracefully. Self-controlled next step: let someone else pick up the logistics instead of quietly rescuing it.',
          'Sai do papel automático de anfitrião com leveza. Passo que controlas: deixa outra pessoa pegar na organização em vez de salvares tudo em silêncio.',
          'Sai do papel automático de anfitrião com leveza. Passo sob seu controle: deixe outra pessoa assumir a organização em vez de salvar tudo em silêncio.',
          'Quitte le rôle d’hôte par défaut avec élégance. Étape que tu contrôles : laisse quelqu’un d’autre prendre le relais sans tout rattraper en silence.',
          'Sale del rol automático de anfitrión con calma. Paso bajo tu control: deja que otra persona organice en lugar de rescatarlo en silencio.',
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
        text: L([
          'Build a boundary right here—complete with a copyable line and a self-controlled backup if they push back:',
          'Constrói um limite aqui mesmo—com frase pronta a copiar e um plano de reserva que controlas sozinho se insistirem:',
          'Construa um limite aqui mesmo—com frase pronta para copiar e um plano sob seu controle se insistirem:',
          'Construis ta limite ici—avec une phrase prête à copier et un plan de secours que tu contrôles s’ils insistent :',
          'Construye tu límite aquí—con una frase lista para copiar y un respaldo bajo tu control si insisten:',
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
      text: L([
        'Private Repair Plan (do not send). Respecting their request for space IS the repair right now. Follow through quietly on what you control, and let them decide if and when they reopen the conversation.',
        'Plano privado de reparação (não enviar). Respeitar o pedido de espaço É a verdadeira reparação agora. Cumpre em silêncio o que depende de ti e deixa-os decidir se e quando querem voltar a falar.',
        'Plano privado de reparo (não enviar). Respeitar o pedido de espaço É o verdadeiro reparo agora. Cumpra em silêncio o que depende de você e deixe que decidam se e quando querem conversar.',
        'Plan privé de réparation (ne pas envoyer). Respecter leur demande d’espace EST la réparation en ce moment. Agis discrètement sur ce que tu contrôles et laisse-les décider quand rouvrir le dialogue.',
        'Plan privado de reparación (no enviar). Respetar su pedido de espacio ES la reparación ahora mismo. Cumple en silencio lo que depende de ti y déjales decidir cuándo reabrir la charla.',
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
      text: L([
        'Step 2 of 3: Real repair pairs an apology with concrete action. What can you actually put right?',
        'Passo 2 de 3: Uma reparação real junta pedido de desculpa e acção concreta. O que podes corrigir de facto?',
        'Passo 2 de 3: Um reparo real une desculpa e ação concreta. O que você pode corrigir de fato?',
        'Étape 2 sur 3 : Une vraie réparation associe des excuses à un geste concret. Que peux-tu réellement réparer ?',
        'Paso 2 de 3: Una reparación real une disculpa y acción concreta. ¿Qué puedes enmendar de verdad?',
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
      text: L([
        'Step 3 of 3: Where are they right now regarding contact?',
        'Passo 3 de 3: Como estão em relação a falar agora?',
        'Passo 3 de 3: Como eles estão em relação a conversar agora?',
        'Étape 3 sur 3 : Où en sont-ils par rapport au contact ?',
        'Paso 3 de 3: ¿Cómo están respecto a hablar ahora?',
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
      text: L([
        'Zero excuses, clear accountability, zero pressure on their timeline. Self-controlled next step: follow through on what you offered even if they don’t reply right away.',
        'Sem desculpas, responsabilidade clara e respeito pelo tempo deles. Passo que controlas: cumpre o que prometeste mesmo que não respondam já.',
        'Sem desculpas, responsabilidade clara e respeito ao tempo deles. Passo sob seu controle: cumpra o que ofereceu mesmo que não respondam logo.',
        'Zéro excuse, responsabilité claire, aucune pression sur leur rythme. Étape que tu contrôles : tiens ton geste même sans réponse immédiate.',
        'Sin excusas, responsabilidad clara y respeto a su tiempo. Paso bajo tu control: cumple lo que ofreciste aunque no respondan enseguida.',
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
    text: L([
      'Step 1 of 3: Real repair names what happened cleanly without defensiveness. What do you want to take responsibility for?',
      'Passo 1 de 3: Reparar bem começa por nomear o que aconteceu sem defensiva. Pelo que queres assumir responsabilidade?',
      'Passo 1 de 3: Reparar bem começa nomeando o que aconteceu sem se defender. Pelo que você quer assumir responsabilidade?',
      'Étape 1 sur 3 : Une vraie réparation nomme les faits simplement, sans te défendre. De quoi veux-tu prendre la responsabilité ?',
      'Paso 1 de 3: Reparar bien empieza nombrando lo ocurrido sin justificarte. ¿De qué quieres hacerte responsable?',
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
        'Step 2 of 3: Imagine saying yes today—how will you feel the night before? Now compare that to letting them feel mildly disappointed for one afternoon.',
        'Passo 2 de 3: Imagina dizeres sim hoje—como te vais sentir na véspera? Agora compara isso com deixá-los ligeiramente desapontados durante uma tarde.',
        'Passo 2 de 3: Imagine dizer sim hoje—como você vai se sentir na véspera? Agora compare com deixá-los um pouco decepcionados por uma tarde.',
        'Étape 2 sur 3 : Imagine dire oui aujourd’hui—comment te sentiras-tu la veille ? Compare cela au fait de les laisser un peu déçus un après-midi.',
        'Paso 2 de 3: Imagina decir sí hoy—¿cómo te sentirás la víspera? Ahora compáralo con dejarlos algo decepcionados una tarde.',
      ],
      two: [
        'Step 2 of 3: Separate what sounds impressive from what actually fits your real week, sleep, and budget. Which test wins right now?',
        'Passo 2 de 3: Separa o que parece brilhante do que cabe de facto na tua semana, sono e orçamento. Que critério pesa mais agora?',
        'Passo 2 de 3: Separe o que parece brilhante do que realmente cabe na sua semana, sono e orçamento. Qual critério pesa mais agora?',
        'Étape 2 sur 3 : Sépare ce qui brille sur le papier de ce qui tient vraiment dans ta semaine, ton sommeil et ton budget. Quel critère l’emporte ?',
        'Paso 2 de 3: Separa lo que suena brillante de lo que de verdad cabe en tu semana, sueño y presupuesto. ¿Qué pesa más ahora?',
      ],
      wait: [
        'Step 2 of 3: Ask whether waiting actually brings a new concrete fact—or just prolongs dread. What is true here?',
        'Passo 2 de 3: Pergunta-te se esperar traz mesmo um facto novo—ou se apenas prolonga a angústia. O que é verdade neste caso?',
        'Passo 2 de 3: Pergunte se esperar traz mesmo um fato novo—ou só prolonga o desgaste. O que é verdade aqui?',
        'Étape 2 sur 3 : Demande-toi si attendre apporte vraiment un fait nouveau—ou prolonge juste l’angoisse. Quelle est la réalité ici ?',
        'Paso 2 de 3: Pregúntate si esperar trae un dato nuevo real—o solo alarga la angustia. ¿Qué es cierto aquí?',
      ],
      speak: [
        'Step 2 of 3: If you stay quiet today, will resentment quietly bill you later? Pick the honest path that fits your energy:',
        'Passo 2 de 3: Se ficares calado hoje, o ressentimento vai cobrar a factura mais tarde? Escolhe o caminho honesto que cabe na tua energia:',
        'Passo 2 de 3: Se ficar calado hoje, o ressentimento vai cobrar a conta depois? Escolha o caminho honesto que cabe na sua energia:',
        'Étape 2 sur 3 : Si tu te tais aujourd’hui, le ressentiment te présentera-t-il la facture plus tard ? Choisis la voie honnête adaptée à ton énergie :',
        'Paso 2 de 3: Si callas hoy, ¿el resentimiento te pasará factura después? Elige el camino honesto que cabe en tu energía:',
      ],
    };
    return {
      tourStep: 2,
      tourTotal: 3,
      text: L(promptByKind[kind] || promptByKind.guilt, loc),
      actions: [
        { label: L(['Protect my real limits', 'Proteger os meus limites', 'Proteger meus limites', 'Protéger mes limites réelles', 'Proteger mis límites reales'], loc), run: `tx:decide:2:${kind}:limit`, primary: true },
        { label: L(['Have one direct, calm ask', 'Fazer um pedido directo e calmo', 'Fazer um pedido direto e calmo', 'Faire une demande claire et calme', 'Hacer una petición directa'], loc), run: `tx:decide:2:${kind}:talk` },
        { label: L(['Wait for one missing fact', 'Esperar por um facto em falta', 'Esperar um fato que falta', 'Attendre un fait manquant', 'Esperar un dato que falta'], loc), run: `tx:decide:2:${kind}:pause` },
      ],
    };
  }
  if (parts[0] === '2' && parts[1] && parts[2]) {
    const [, , stance] = parts;
    if (stance === 'limit') {
      return {
        tourStep: 3,
        tourTotal: 3,
        text: L([
          'Decision locked: choose real capacity over guilt. Self-controlled fallback: if they push back or stay silent, hold your choice without renegotiating.',
          'Decisão firme: escolhe a tua capacidade real em vez da culpa. Plano de reserva sob o teu controlo: se insistirem ou ficarem em silêncio, mantém a escolha sem renegociar.',
          'Decisão firme: escolha sua capacidade real em vez da culpa. Plano reserva sob seu controle: se insistirem ou ficarem em silêncio, mantenha sua escolha sem renegociar.',
          'Décision posée : choisis ta capacité réelle plutôt que la culpabilité. Plan B sous ton contrôle : s’ils insistent ou se taisent, tiens ton choix sans renégocier.',
          'Decisión tomada: elige tu capacidad real sobre la culpa. Respaldo bajo tu control: si insisten o callan, sostén tu elección sin renegociar.',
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
        text: L([
          'Decision locked: make one concrete, calm ask—and pre-decide your self-controlled fallback: if they say no, accept the answer cleanly and move to Option B on your own.',
          'Decisão firme: faz um único pedido claro e calmo—e define já o teu plano de reserva: se disserem não, aceita sem insistir e avança sozinho para a Opção B.',
          'Decisão firme: faça um pedido claro e calmo—e já defina seu plano reserva: se disserem não, aceite com leveza e siga sozinho para a Opção B.',
          'Décision posée : formule une demande claire et calme—avec ton plan B déjà prêt : s’ils disent non, accepte-le simplement et passe seul à l’option B.',
          'Decisión tomada: haz una petición clara y serena—con tu respaldo ya listo: si dicen que no, acéptalo con calma y pasa por tu cuenta a la Opción B.',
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
      text: L([
        'Decision locked: pause on purpose until the one missing fact arrives. Self-controlled fallback: set a clear personal deadline (e.g. tomorrow at 6 pm)—if no update arrives by then, choose the lighter option automatically.',
        'Decisão firme: pausa de propósito até chegar o facto em falta. Plano de reserva sob o teu controlo: define um prazo pessoal (ex.: amanhã às 18h)—se nada mudar até lá, escolhe automaticamente a opção mais leve.',
        'Decisão firme: pause de propósito até chegar o fato que falta. Plano reserva sob seu controle: defina um prazo pessoal (ex.: amanhã às 18h)—se nada chegar até lá, escolha automaticamente a opção mais leve.',
        'Décision posée : fais pause volontairement jusqu’à ce que le fait manquant arrive. Plan B sous ton contrôle : fixe-toi une limite (ex. demain 18 h)—sans nouvelle d’ici là, choisis automatiquement l’option la plus légère.',
        'Decisión tomada: pausa a propósito hasta tener el dato que falta. Respaldo bajo tu control: fíjate un límite personal (ej. mañana a las 18 h)—si no hay novedad, elige automáticamente la opción más ligera.',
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
    text: L([
      'Step 1 of 3: Let’s untangle your choice and lock in a backup you still control even if someone says no. What’s the tension?',
      'Passo 1 de 3: Vamos destrinçar a tua escolha e garantir um plano de reserva que controlas mesmo que alguém diga não. Qual é o dilema?',
      'Passo 1 de 3: Vamos desembaraçar sua escolha e travar um plano reserva sob seu controle mesmo se alguém disser não. Qual é o dilema?',
      'Étape 1 sur 3 : Démêlons ton choix et préparons un plan B que tu contrôles même en cas de refus. Quelle est la tension ?',
      'Paso 1 de 3: Aclaremos tu decisión y dejemos un respaldo que controles incluso si dicen que no. ¿Cuál es la tensión?',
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
        text: L([
          'The Last Locker · One locker is left for two school clubs (Track & Drama). Go with your gut right now—who gets it?',
          'O Último Cacifo · Sobra apenas um cacifo para dois clubes (Atletismo e Teatro). Vai pelo instinto agora—quem fica com ele?',
          'O Último Armário · Sobrou um único armário para dois grupos (Atletismo e Teatro). Vá pelo instinto agora—quem fica com ele?',
          'Le dernier casier · Il ne reste qu’un casier pour deux clubs (Athlétisme et Théâtre). À l’instinct, tu fais quoi ?',
          'La última taquilla · Queda una sola taquilla para dos clubes (Atletismo y Teatro). Por instinto ahora mismo, ¿qué decides?',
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
        text: L([
          'New fact arrives: both teams take their gear home every evening, and Track trains Mon/Wed while Drama rehearses Tue/Thu! Notice how instantly the problem stopped being “space” and became “time”.',
          'Chega um facto novo: ambas as equipas levam o material para casa ao fim do dia, e o Atletismo treina 2.ª/4.ª enquanto o Teatro ensaia 3.ª/5.ª! Repara como o problema deixou logo de ser “espaço” e passou a ser “tempo”.',
          'Chega um fato novo: as duas equipes levam o material para casa todo dia, e o Atletismo treina seg/qua enquanto o Teatro ensaia ter/qui! Note como o gargalo deixou de ser “espaço” e virou “tempo”.',
          'Un fait nouveau arrive : les deux équipes ramènent leurs affaires chez elles chaque soir, et l’Athlétisme s’entraîne lun/mer tandis que le Théâtre répète mar/jeu ! Le problème n’était plus l’espace, mais le temps.',
          'Llega un dato nuevo: ambos grupos llevan su equipo a casa cada tarde, y Atletismo entrena lun/mié mientras Teatro ensaya mar/jue. Mira cómo el cuello de botella dejó de ser “espacio” y pasó a ser “tiempo”.',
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
    if (step === '0') {
      return {
        tourStep: 1,
        tourTotal: 2,
        text: L([
          'The Quiet Group Chat · You suggested Saturday dinner. Four read receipts, zero replies after 6 hours. What’s your first impulse?',
          'O Grupo Silencioso · Sugeriste jantar sábado. Quatro visualizações, zero respostas ao fim de 6 horas. Qual é o teu primeiro impulso?',
          'O Grupo Silencioso · Você sugeriu jantar sábado. Quatro visualizações, zero respostas depois de 6 horas. Qual é seu primeiro impulso?',
          'Le groupe silencieux · Tu as proposé un dîner samedi. Quatre « vu », zéro réponse après 6 heures. Quel est ton premier réflexe ?',
          'El chat silencioso · Propusiste cenar el sábado. Cuatro vistos, cero respuestas tras 6 horas. ¿Cuál es tu primer impulso?',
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
    if (step === '0') {
      return {
        tourStep: 1,
        tourTotal: 2,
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
    if (step === '0') {
      return {
        tourStep: 1,
        tourTotal: 2,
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
    if (step === '0') {
      return {
        tourStep: 1,
        tourTotal: 2,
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
    text: L([
      'Practice handling tricky moments right here in 30 seconds—pick a real-life rehearsal:',
      'Treina situações delicadas aqui mesmo em 30 segundos—escolhe um ensaio real:',
      'Treine situações delicadas aqui mesmo em 30 segundos—escolha um ensaio real:',
      'Entraîne-toi sur des situations réelles ici en 30 secondes—choisis un scénario :',
      'Practica momentos delicados aquí mismo en 30 segundos—elige un ensayo real:',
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
      `${coreName} pattern · Core motive balanced by ${balA} & ${balB}, landing outside like ${extName}. Typical polite line: ${t(mirror.politeLine)} — ${t(mirror.outsideReading)} Cleaner rewrite below:`,
      `Padrão ${coreName} · Impulso central equilibrado por ${balA} e ${balB}, chegando fora como ${extName}. Frase típica: ${t(mirror.politeLine)} — ${t(mirror.outsideReading)} Reescrita mais clara abaixo:`,
      `Padrão ${coreName} · Impulso central equilibrado por ${balA} e ${balB}, soando fora como ${extName}. Frase típica: ${t(mirror.politeLine)} — ${t(mirror.outsideReading)} Reescrita mais clara abaixo:`,
      `Schéma ${coreName} · Élan central équilibré par ${balA} et ${balB}, perçu dehors comme ${extName}. Phrase typique : ${t(mirror.politeLine)} — ${t(mirror.outsideReading)} Version claire ci-dessous :`,
      `Patrón ${coreName} · Impulso central equilibrado por ${balA} y ${balB}, percibido fuera como ${extName}. Frase típica: ${t(mirror.politeLine)} — ${t(mirror.outsideReading)} Versión clara abajo:`,
    ], loc);

    return {
      tourStep: idx + 1,
      tourTotal: 12,
      text,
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
      text: L([
        'Pick any of the 12 communication mirrors—or type a birthday (like “Oct 14”) in the box below:',
        'Escolhe qualquer um dos 12 espelhos de comunicação—ou escreve uma data de nascimento (ex.: “14 de outubro”) abaixo:',
        'Escolha qualquer um dos 12 espelhos de comunicação—ou digite uma data de nascimento (ex.: “14 de outubro”) abaixo:',
        'Choisis l’un des 12 miroirs de communication—ou tape une date d’anniversaire (ex. « 14 octobre ») ci-dessous :',
        'Elige cualquiera de los 12 espejos de comunicación—o escribe un cumpleaños (ej. “14 de octubre”) abajo:',
      ], loc),
      actions,
    };
  }

  return {
    text: L([
      'Explore how polite wording can land differently than you meant—pick the habit that feels most familiar right now, or type any birthday below:',
      'Explora como palavras educadas podem soar diferente do que pretendias—escolhe o hábito que mais te soa familiar, ou escreve um aniversário abaixo:',
      'Veja como palavras educadas podem soar diferente do que você quis dizer—escolha o hábito mais familiar agora, ou digite um aniversário abaixo:',
      'Découvre comment une formulation polie peut sonner autrement que prévu—choisis l’habitude qui te parle le plus, ou tape une date ci-dessous :',
      'Explora cómo una frase amable puede sonar distinto a lo que querías—elige el hábito que más te resuene, o escribe un cumpleaños abajo:',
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

/** Try turning freeform messy user notes or constraint-bearing questions directly into an in-bubble draft. */
export function tryInlineDraftFromNotes(rawInput: string, loc?: AppLocale): AvatarReply | null {
  const input = rawInput.trim();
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
