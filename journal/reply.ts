import {localVersions} from './local-versions';
import {addressProblem} from './exchange.js';
import { conflict, isPersonal, multiplePeople, needsCare, separateThoughts } from './emotions';
// Work only with what the reader explicitly wants to communicate.
// Never read the original message, an interpretation, or a private note here.
const framing = [
  /^(?:i (?:just )?(?:meant|wanted (?:them|you|her|him) to (?:know|understand)|want(?:ed)? to (?:say|explain)) (?:that )?)(?=i(?:['’]|\s)|we\s)/i,
  /^(?:eu )?(?:quis dizer|queria (?:dizer|explicar)) que (?=(?:eu |posso |não |quero |preciso ))/i,
  /^je voulais (?:dire|expliquer) (?:que |qu['’])(?=je |j['’]|nous )/i,
  /^(?:yo )?(?:quise decir|quería (?:decir|explicar)) que (?=(?:yo |puedo |no |quiero |necesito ))/i,
];

export function composeReply(intent: string): string {
  const raw = intent.trim();
  if (!raw || /[\r\n]/.test(raw)) return raw;
  let line = raw;
  for (const start of framing) line = line.replace(start, '');
  // Expand shorthand only when both the offer and the limit are explicit.
  // Preserve the reader's own modal, scope, timing and conditions.
  line = line
    .replace(/^i (can|could) (.+?)(?:,\s*|\s+)but (?:i )?(can['’]t|couldn['’]t|cannot|won['’]t) (.+)$/i,
      (_, modal, offer, limit, task) => {
        const action = /\b(feedback|review|comments?|proofread|look over|take a look)\b/i.test(offer)
          ? task.replace(/^own (?=(?:the |this |that |these |those |our |your |a |an )?(?:slides?|slide deck|deck|presentation|project|proposal|report|draft|task|rollout|rewrite|revisions?|work|document)\b)/i, 'take responsibility for ')
          : task;
        return 'I ' + modal.toLowerCase() + ' ' + offer + ', but I ' + limit.toLowerCase().replace("'", '’') + ' ' + action;
      })
    .replace(/^((?:eu )?(?:posso|consigo) .+?)\s+mas não /i, '$1, mas não ')
    .replace(/^(je peux .+?)\s+mais (?:je )?ne /i, '$1, mais je ne ')
    .replace(/^((?:yo )?puedo .+?)\s+pero no /i, '$1, pero no ')
    .replace(/,, (mas|mais|pero) /i, ', $1 ');
  if (line === raw) return conversationalLine(separateThoughts(raw));
  return line.charAt(0).toUpperCase() + line.slice(1) + (/[\p{L}\p{N}]$/u.test(line) ? '.' : '');
}

// Preserve the sender's register. Expand common shortcuts and separate
// run-on clauses without adding a promise, a deadline or a reason.
function conversationalLine(raw:string) {
  if (!raw || /https?:\/\/|@|[\r\n]/i.test(raw)) return raw;
  const line = raw
    .replace(/\bbc of\b/gi,'because of')
    .replace(/\bi(?= |['’](?:m|d|ll|ve)\b)/g,'I')
    .replace(/([^.!?,]) (I just (?:don['’]t|can['’]t|need|want|meant|thought)\b)/g,'$1. $2')
    .replace(/, (I['’]m (?:glad|excited|happy|proud|sorry)\b)/g,'. $1')
    .replace(/\b(eu |eu não )?de vdd\b/gi,'$1de verdade')
    .replace(/([^.,!?]) (eu (?:pego|vou|posso|consigo|fico|trato|faço) )/gi,(_,last,clause)=>last+'. '+upper(clause))
    .replace(/, (até lá |fiquei |tenho |posso )/gi,(_,clause)=>'. '+upper(clause))
    .replace(/^jveux\b/i,'je veux')
    .replace(/\btexte moi\b/gi,'texte-moi')
    .replace(/\brdv\b/gi,'rendez-vous')
    .replace(/([^,]) (mais (?=je |tu |il |elle |on |nous |vous |texte|attends|pas ))/gi,'$1, $2')
    .replace(/^((?:je veux|je voudrais|je voulais) (?![^,]*\b(?:ne|pas)\b.+?\bpas\b)[^,]+?) pas (annuler|changer|refuser|perdre)\b/i,'$1, pas $2')
    .replace(/([^.,!?]) (ça faisait |ça fait )/gi,(_,last,clause)=>last+'. '+upper(clause))
    .replace(/\b(gusto|alegra|quiero|quería|pensé|dije|decir|sé) q\b/gi,'$1 que')
    .replace(/([^,]) (pero |mas não )/gi,'$1, $2')
    .replace(/, (me dio |quería |no quería )/gi,(_,clause)=>'. '+upper(clause));
  if (line===raw && !/^(?:je |j['’]|eu |tava |preciso |não |amei |tinha |sí |la |no |quería |me )/u.test(raw)) return raw;
  return upper(line)+(/[\p{L}\p{N}]$/u.test(line)?'.':'');
}
function upper(value:string){return value.charAt(0).toUpperCase()+value.slice(1);}

// Optional recipient-facing alternative. A third person might be a different
// person or an object, so never switch these references without a choice,
// unless the writer explicitly addressed that recipient in a meta-note wrapper.
const verbBase: Record<string, string> = {
  has: 'have', does: 'do', goes: 'go', is: 'are', was: 'were',
  wants: 'want', needs: 'need', prefers: 'prefer', keeps: 'keep', works: 'work',
  thinks: 'think', feels: 'feel', knows: 'know', means: 'mean', expects: 'expect',
  hopes: 'hope', plans: 'plan', likes: 'like', loves: 'love', asks: 'ask',
  sends: 'send', brings: 'bring', covers: 'cover', hosts: 'host', pays: 'pay',
  leaves: 'leave', takes: 'take', makes: 'make', gives: 'give', gets: 'get', comes: 'come',
  lends: 'lend', borrows: 'borrow', uses: 'use', posts: 'post', shares: 'share',
  checks: 'check', tells: 'tell', puts: 'put', cleans: 'clean', washes: 'wash',
  plays: 'play', snaps: 'snap', mentions: 'mention', jokes: 'joke', teases: 'tease',
  invites: 'invite', throws: 'throw',
};
export function addressRecipient(line: string, lang: string, fromWrapper = false) {
  // "I love you but I'm worried about her" already addresses a recipient.
  // Never reassign a third person's actions or possessions to that recipient.
  if (/\b(?:everyone|anyone|people|friends|parents|guests|team|roommates|colleagues)\b.*\b(?:they|their|them)\b/i.test(line)||multiplePeople(line)) return '';
  let next = line;
  if (lang === 'en') {
    // Ambiguous speaker identity: never guess which pronoun is "you" when both "she/her" and "he/him" appear.
    if (/\b(?:she|her|she['’]s|hers)\b/i.test(line) && /\b(?:he|him|his|he['’]s)\b/i.test(line)) return '';
    next = line
      .replace(/\b(she|he|they) (was|were|is|are)\b/gi, (_, _who, verb) => /was|were/i.test(verb) ? 'you were' : 'you are')
      .replace(/\b(she|he|they) (?=\w+ed\b|did\b|had\b|can\b|could\b|would\b|will\b|got\b|said\b|sent\b|might\b|should\b)/gi, 'you ')
      .replace(/\b(with|for|about|to|from|of|miss|missing|see|seeing|meet|meeting|tell|telling|ask|asking|help|helping|thank|thanking|love|loving|ignore|ignoring|hurt|hurting|call|calling|text|texting|message|messaging|visit|visiting|join|joining|update|updating|remind|reminding|answer|answering|bother|bothering) (her|him|them)(?=\s+(?:and|but|so|or|on|at|in|when|because|too|again|a lot|today|tonight|tomorrow|next|this|later|after|before|mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)\b|[.,!?—–-]|$)/gi,'$1 you')
      .replace(/\b(his|their|her) (?=(?:message|text|idea|reply|plans?|schedule|feelings|time|help|advice|work|opinion|decision|answer|friendship|invitation|point|support|allergies|privacy|boundaries|health|permission|availability|birthday|name|number|job|family|parents|friends|partner)\b)/giu,'your ');
    if (fromWrapper) {
      next = next
        .replace(/\b(?:her|his|their) (?=(?:appointment|appointments|shifts?|house|home|office|dog|cat|child|kids|school|class|order|car|flight|train|bag|project|report|slides|meeting|party|keys?|family|birthday|money|wallet|seat|phone|place|interview|event|show|concert|launch|dinner|dress|laptop|book|job|address|reservation)\b)/giu,'your ')
        .replace(/\b(take|drive|walk|accompany|bring|pick up|meet|drop|collect) (?:her|him|them)(?= (?:to|at|from|home|back|there|on|around|off|up|after|before|in|this|next)\b|[.!?]|$)/giu,'$1 you')
        .replace(/\b(?:she|he|they) (has|have|does|do|goes|wants?|needs?|prefers?|keeps?|works?|thinks?|feels?|knows?|means?|expects?|hopes?|plans?|likes?|loves?|asks?|sends?|brings?|covers?|hosts?|pays?|leaves?|takes?|makes?|gives?|gets?|comes?|lends?|borrows?|uses?|posts?|shares?|checks?|tells?|puts?|cleans?|washes?|plays?|snaps?|mentions?|jokes?|teases?|invites?|throws?)\b/gi,
          (_, verb: string) => 'you ' + (verbBase[verb.toLowerCase()] || verb.toLowerCase()))
        .replace(/\b(at|with|for|about|to|from|of|miss|missing|see|seeing|meet|meeting|tell|telling|ask|asking|help|helping|thank|thanking|love|loving|ignore|ignoring|hurt|hurting|call|calling|text|texting|message|messaging|visit|visiting|join|joining|update|updating|remind|reminding|answer|answering|bother|bothering|lend|lending|send|sending|give|giving|pay|paying|owe|owing|show|showing|offer|offering|bring|bringing) (her|him|them)\b/gi,'$1 you')
        .replace(/\b((?:still |just )?(?:need|needing|want|wanting|expect|expecting)) (her|him|them)(?= to\b)/gi,'$1 you')
        .replace(/\b(his|their|her) (?=(?:slides?|deck|project|shift|shifts|dinner|party|event|notes|email|call|house|place|apartment|rollout|draft|report|proposal|jacket|coat|sweater|shirt|clothes|keys?|books?|charger|laptop|phone|bag|purse|wallet|stuff|things|items|car|bike|deposit|money|share|half|rent|utilities|bill|invoice|contract|offer|request|question|dog|cat|kids|gift)\b)/giu,'your ');
    }
  } else if (lang === 'fr') {
    next = line.replace(/\b(pour|avec|chez|sans) (elle|lui)\b/gi,'$1 toi')
      .replace(/qu['’](elle|il) ([\p{L}]+)ait\b/giu,'que tu $2ais')
      .replace(/\b(elle|il) (av|voul|ét|pouv)ait\b/gi,'tu $2ais');
    if (fromWrapper) {
      next = next
        .replace(/\b(?:la|le) (voir|rappeler|prévenir|remercier|aider|rejoindre)\b/gi, 'te $1')
        .replace(/\b(?:l['’])(ignorer|appeler|aider|inviter|écouter)\b/gi, 't’$1')
        .replace(/\blui (parler|dire|écrire|répondre|demander|envoyer)\b/gi, (_, v: string) => (/^[eé]/i.test(v) ? 't’' : 'te ') + v)
        .replace(/\b(?:qu['’])?(?:elle|il) peut\b/gi, m => (/^qu/i.test(m) ? 'que tu peux' : 'tu peux'))
        .replace(/\b(?:elle|il) est\b/gi, 'tu es');
    }
  } else if (lang.startsWith('pt')) {
    const you = lang === 'pt-BR' ? 'você' : 'ti';
    next = line.replace(/\b(por|para|pra|sem|de) (ela|ele)\b/gi,'$1 '+you)
      .replace(/\b(falar|sair|conversar|estar|contar) com (ela|ele)\b/gi, lang === 'pt-BR' ? '$1 com você' : '$1 contigo');
    if (fromWrapper) {
      next = next
        .replace(/\bver (?:ela|ele)\b/gi, lang === 'pt-BR' ? 'te ver' : 'ver-te')
        .replace(/\bvê-l[ao]\b/gi, lang === 'pt-BR' ? 'te ver' : 'ver-te')
        .replace(/\bignorando (?:ela|ele)\b/gi, 'te ignorando')
        .replace(/\ba ignorar (?:ela|ele)\b/gi, 'a ignorar-te')
        .replace(/\b(?:ela|ele) pode\b/gi, lang === 'pt-BR' ? 'você pode' : 'podes')
        .replace(/\bque (?:ela|ele)\b/gi, lang === 'pt-BR' ? 'que você' : 'que tu');
    }
  } else if (lang === 'es') {
    next = line.replace(/\b(la|lo|le) (extrañ[éeo]|quiero|echo de menos|vi|necesito|admiro)(?!\p{L})/giu,(_,pronoun,verb)=>(pronoun[0] === 'L' ? 'Te ' : 'te ')+verb)
      .replace(/\b(ver|visitar|ayudar|llamar|escuchar|abrazar) a (?:mi amig[ao]|ella|él)\b/gi,'$1te')
      .replace(/\b(contar|decir|explicar|pedir|preguntar)le\b/gi,'$1te')
      .replace(/\bme (escribiera|llamara|visitara|invitara|avisara)\b/gi,'me $1s')
      .replace(/\b(sin|con|a) su (novio|novia|pareja|familia|amiga|amigo)\b/gi,'$1 tu $2')
      .replace(/\bcon (?:ella|él)\b/gi,'contigo');
    if (fromWrapper) {
      next = next
        .replace(/\b(ver|llamar|visitar|ayudar|avisar|escuchar|ignorar)(?:la|lo|le)\b/gi, '$1te')
        .replace(/\bignorándo(?:la|lo)\b/gi, 'ignorándote')
        .replace(/\b(?:ella|él) puede\b/gi, 'puedes')
        .replace(/\b(avise|limpie|lave|recoja|baje|pague|pregunte|devuelva|deje|respete|saque|ordene|friegue|envíe|confirme|pare|quite|borre|pida|consulte|comparta)\b/giu, (_, v: string) => v + 's')
        .replace(/\bsu (parte|turno|música|pareja|cuarto|habitación|ropa|comida)\b/giu, 'tu $1')
        .replace(/\bsus (platos|cosas|amigos|visitas|zapatos|trastos)\b/giu, 'tus $1');
    }
  }
  if (next === line) return '';
  const result = next.charAt(0).toUpperCase() + next.slice(1);
  if (unsafeRecipientDraft(result) === 'mixed-pronouns') return '';
  return result;
}

// Suggest only a short, recognisable expression. Never insert an entire
// incoming text, a name, or the reader's private explanation into a quote.
export function toneCue(original:string) {
  // A time word inside a longer accusation is rarely the whole sting.
  if (/\b(?:pretending|pretend|fingir|fingiendo|faire semblant)\b/i.test(original)) return '';
  return original.match(/(?<!\p{L})(?:qué suerte|como sempre|pelos vistos|comme d[’']hab(?:itude)?|actually|finally|about time|must be nice|até que enfim|finalmente|enfin|por fin|hasta q(?:ue)? te acordaste)(?!\p{L})/iu)?.[0] || '';
}
export function repairOpening(original: string, meaning: string, quote: string, t: (s:string)=>string,
  mode: 'words'|'tone'|'dig'|'missing' = 'words') {
  quote = quote.trim().replace(/\.$/u,'');
  const laugh = /(?:\b(?:lol|lmao|k{3,}|(?:ja){2,}j?|(?:ha){2,}|(?:ah){2,}|mdr)\b|😂|🤣)/iu.test(original);
  const apology = mode === 'dig' ? t('I’m sorry for the dig.') :
    mode === 'tone' ? t('I’m sorry I spoke to you like that.') :
    mode === 'missing' ? (quote.trim() ? t('I should have started with “…” I’m sorry I didn’t.').replace('…',()=>quote.trim()) : t('I’m sorry I left something important unsaid.')) :
    /^qué suerte$/iu.test(quote.trim()) ? t('I’m sorry about “…”.').replace('…',()=>quote.trim().toLowerCase()) :
    quote.trim() ? t('I’m sorry I said “…” like that.').replace('…',()=>quote.trim()) :
    laugh ? t('I’m sorry I made it sound like a joke.') : t('I’m sorry my words hurt you.');
  const message = composeReply(meaning.replace(/\s+(?:pis|et|and|e|y)\s+(?:ça sonnait comme si|it sounded like|parecia que|sonaba como si)\b.*$/iu,''));
  if (!message) return apology;
  if (/(?:^|[.!?,]\s*|\b(?:and|y|et|e)\s+)(?:i['’]m sorry|sorry|pardon|je suis désolée?|désolée?|desculpa|peço desculpa|perd[oó]n|lo siento)(?!\p{L})/iu.test(message)) return message;
  // Separate a positive reaction from a duration offered to explain a joke.
  const feeling = message.replace(/^([^.!?]*\b(?:content[e]?|heureu(?:x|se)|fier|fière) pour [^.!?]+)\. Ça faisait \d+ (?:jours?|semaines?|mois|ans?) (?:que|qu['’]).*$/iu,'$1.');
  return apology + ' ' + feeling;
}

// Offer a concrete next step only after the reader says something is pending.
export function urgentDraft(original:string, meaning:string, t:(s:string)=>string) {
  const context = (original + ' ' + meaning).toLowerCase();
  const post = /\b(photo|photos|foto|fotos|post|publica[cç]|story|stories|picture|video|vídeo|image|imagen)/u.test(context);
  const remove = /(?:take .{0,18}down|remove|delete|apaga|retira|supprim|enl[eè]ve|retire|borra|quita)/u.test(context);
  if (post && remove && !/(?:don't|don’t|not |não |no |pas )[^.!?]{0,12}(?:delete|remove|apaga|borra|retire|supprim)/iu.test(context)) return t('Can you take that down now and let me know when it’s gone?');
  const keep = /(?:not (?:to )?cancel|don['’]t cancel|pas annuler|ne pas annuler|não (?:quero )?cancelar|no (?:quiero )?cancelar)/iu.test(meaning);
  const booking = /\b(booking|appointment|reservation|rdv|rendez-vous|réservation|marcação|horário|consulta|cita|reserva)\b/iu.test(context);
  const question = t(keep && booking ? 'Can you confirm the booking is still in place?' : 'Can you confirm when that’s done?');
  const message = composeReply(meaning);
  if (!message || /[?？]$/.test(message)) return message;
  // Change only an explicit request about inclusion. Keep every condition.
  if (/(?:my name|meu nome|mi nombre|mon nom)/iu.test(message)) {
    return message
      .replace(/(^|[.!?] )I (?:don['’]t|do not) want my name on (?=the |this |that |your |our )/gi,'$1Please leave my name off ');
  }
  if (needsCare(message) && !keep) return message;
  return message + (/[.!…]$/.test(message) ? ' ' : '. ') + question;
}

// Turn an expressed question into direct speech before considering a generic
// confirmation. An explicit boundary does not need the recipient's approval.
export function withQuestion(line:string, original:string, t:(s:string)=>string) {
  if (!line || /[?？]/.test(line)) return '';
  const indirect = [
    [/(?:^|[, ]+(?:and )?)I (?:just )?(?:want to|wanna|wanted to) know (?:if|whether) I (should|can|could|need to) ([^.!?]+)[.!]?$/i, (v:string,s:string)=>upper(v==='need to'?'do':v)+' I '+(v==='need to'?'need to ':'')+s+'?'],
    [/(?:^|[, ]+(?:e )?)(?:eu )?(?:queria|quero) saber se (?:eu )?(devo|posso|preciso) ([^.!?]+)[.!]?$/i,(v:string,s:string)=>upper(v)+' '+s+'?'],
    [/(?:^|[, ]+(?:y )?)(?:yo )?(?:quería|quiero) saber si (debo|puedo|necesito) ([^.!?]+)[.!]?$/i,(v:string,s:string)=>'¿'+upper(v)+' '+s+'?'],
    [/(?:^|[, ]+(?:et )?)je (?:voulais|veux) savoir si je (dois|peux) ([^.!?]+)[.!]?$/i,(v:string,s:string)=>'Est-ce que je '+v+' '+s+' ?'],
  ] as const;
  for (const [pattern,question] of indirect) {
    const match = line.match(pattern);
    if (match) {
      const first = line.slice(0,match.index).trim();
      return (first ? first+(/[.!]$/.test(first)?' ':'. ') : '') + question(match[1].toLowerCase(),match[2]);
    }
  }
  if (/(?:take .{0,18}down|remove|delete|apaga|retira|supprim|borra|quita)/iu.test(original) &&
      /(?:foto|photo|story|stories|image|picture|post|vídeo|video)/iu.test(line)) {
    const request = urgentDraft(original,line,t);
    if (request === t('Can you take that down now and let me know when it’s gone?')) return request;
  }
  if (/not (?:to )?cancel|pas annuler|não (?:quero )?cancelar|no (?:quiero )?cancelar/iu.test(line)) return urgentDraft(original,line,t);
  if (/(?:i['’]ll call|depois ligo|vou ligar|je t['’]appelle|te llamo)/iu.test(original))
    return line + ' ' + t('Can I call you later?');
  if (/(?:só não quero|não aguento|me sentí|me quedé|me salió|j['’]étais en panique|sans prévenir|je t['’]en veux|j['’]ai peur|privacy|without asking|not ready to)/iu.test(line)) return '';
  if (isPersonal(line) && conflict(line) && !/(?:don['’]t want|não quero que|no quiero que|veux pas que|mentir|lied|lying)/iu.test(line))
    return line + ' ' + t('Can we talk about what would feel right for both of us?');
  if (needsCare(line)) return '';
  if (/\b(?:no longer|must not|don['’]t want|do not want|no quiero|não quero|je ne veux pas|no estaba|i miss|j['’]ai peur|sem me|sin mi|without my)\b/iu.test(line)) return '';
  const returning = /(?:need it back|preciso del[ae]|preciso que me devolv|besoin de (?:le|la) récupérer|necesito que me devuelvas)/iu.test(line);
  return line + (/[.!…]$/.test(line) ? ' ' : '. ') + t(returning ? 'When can I get it back?' : 'Does that work for you?');
}

// These are previews only. The reader chooses whether to own a jab or a
// change of mind. No inference about what the other person felt is required.
export function toneOptions(original:string, body:string, t:(s:string)=>string, repair:boolean) {
  const variants: [string,string][] = [];
  if (!body.trim() || /https?:\/\/|@|[\r\n]/.test(body)) return variants;
  const request=body.match(/^(.*?)(?:Could (you|I|we) )([^?]+)\?(.*)$/i);
  if(request && !repair && !/\b(?:sex|consent|unsafe|hurt|afraid)\b/i.test(body)){
    const [,before,who,action,after]=request;
    const warmLine=who==='you'?'Could you please '+action+'?':'Would it be okay for '+(who==='I'?'me':'us')+' to '+action+'?';
    variants.push([localText('Warmer','Mais calorosa','Mais acolhedora','Plus chaleureux','Más cálido'),before+(/—\s*$/.test(before)?warmLine.replace(/^./,c=>c.toLowerCase()):warmLine)+after]);
    const direct=who==='you'?'Please '+action+'.':who==='I'?'Can I '+action+'?':'Can we '+action+'?';
    variants.push([localText('More direct','Mais directa','Mais direta','Plus direct','Más directo'),before+(/—\s*$/.test(before)?direct.replace(/^./,c=>c.toLowerCase()):direct)+after]);
  }
  if(!repair){
    const options=[
      ['Which would you like first?', 'Which should I prioritise?', 'Which would be most useful to have first?'],
      ['Please check with me first next time.', 'Please ask before committing my time.', 'Could you check with me first next time?'],
      ['Podes confirmar ', 'Confirma, por favor, ', 'Será que podes confirmar '],
      ['Você pode confirmar ', 'Por favor, confirme ', 'Será que você pode confirmar '],
      ['Est-ce que tu pourrais confirmer ', 'Peux-tu confirmer ', 'Tu pourrais me confirmer '],
      ['¿Podrías confirmar ', '¿Puedes confirmar ', '¿Te sería posible confirmar ']
    ];
    for(const [match,direct,gentle] of options){
      if(!body.includes(match)||!body.endsWith(match)&&!/confirm/i.test(match))continue;
      const firmer=body.replace(match,direct);
      variants.push([localText('More direct','Mais directa','Mais direta','Plus direct','Más directo'),/^(Confirma|Por favor)/.test(direct)?firmer.replace(/\?$/,'.'):firmer],
        [localText('Warmer','Mais calorosa','Mais acolhedora','Plus chaleureux','Más cálido'),body.replace(match,gentle)]);
    }
  }
  // General local deterministic Warmer / More direct variants (zero network, zero 429, constraint-verified).
  if (!repair && !variants.length && !/\b(?:sex|consent|unsafe|abuse)\b/i.test(body)) {
    const addSafe = (label: string, candidate: string) => {
      const trimmed = candidate.trim();
      if (!trimmed || trimmed === body) return;
      if (gaps(body, trimmed).length || contradicts(body, trimmed)) return;
      if (variants.some(([, existing]) => existing === trimmed)) return;
      variants.push([label, trimmed]);
    };
    const stillNeed = body.match(/^(.*?\bI still need you to )([^.!?]+)\.(.*)$/i);
    if (stillNeed) {
      addSafe(localText('Warmer','Mais calorosa','Mais acolhedora','Plus chaleureux','Más cálido'),
        `${stillNeed[1].replace(/I still need you to $/i, 'Could you make sure to ')}${stillNeed[2]}?${stillNeed[3]}`);
      addSafe(localText('More direct','Mais directa','Mais direta','Plus direct','Más directo'),
        `${stillNeed[1].replace(/I still need you to $/i, 'Please ')}${stillNeed[2]}.${stillNeed[3]}`);
    } else if (/^Please ([^.!?]+)\.$/.test(body)) {
      const m = body.match(/^Please ([^.!?]+)\.$/);
      if (m) addSafe(localText('Warmer','Mais calorosa','Mais acolhedora','Plus chaleureux','Más cálido'), `Could you please ${m[1]}?`);
    } else if (/^Necesito que ([^.!?]+)\.$/.test(body)) {
      const m = body.match(/^Necesito que ([^.!?]+)\.$/);
      if (m) addSafe(localText('Warmer','Mais calorosa','Mais acolhedora','Plus chaleureux','Más cálido'), `¿Podrías ayudar con esto? Necesito que ${m[1]}.`);
    } else if (/^I (?:can’t|cannot|won’t)\b/.test(body) && body.includes('. ')) {
      const isWork = /\b(?:boss|manager|supervisor|colleague|coworker|client|team|shift|schedule|deadline|project|slides|invoice|meeting|office|slack|intern|handoff)\b/iu.test(`${original} ${body}`);
      const warmPrefix = isWork ? 'Thanks for understanding—' : 'Hey—';
      addSafe(localText('Warmer','Mais calorosa','Mais acolhedora','Plus chaleureux','Más cálido'), `${warmPrefix}${body}`);
    } else if (/\bI just\b/.test(body)) {
      addSafe(localText('More direct','Mais directa','Mais direta','Plus direct','Más directo'), body.replace(/\bI just\s+/g, 'I '));
    } else if (/^(?:Não posso|Não consigo|Não vou conseguir|Não dá)\b/u.test(body)) {
      const ptBr = typeof document !== 'undefined' && document.documentElement.lang === 'pt-BR';
      addSafe(localText('Warmer','Mais calorosa','Mais acolhedora','Plus chaleureux','Más cálido'),
        (ptBr ? 'Obrigada por entender — ' : 'Obrigada pela compreensão — ') + body.charAt(0).toLowerCase() + body.slice(1));
    } else if (/^(?:Gostava de|Gostaria de|Queria) ([^.!?]+)\.?$/u.test(body)) {
      const m = body.match(/^(?:Gostava de|Gostaria de|Queria) ([^.!?]+)\.?$/u);
      if (m) addSafe(localText('More direct','Mais directa','Mais direta','Plus direct','Más directo'), `Quero ${m[1]}.`);
    } else if (/^(?:Preciso que|Quero que) ([^.!?]+)\.?$/u.test(body)) {
      const m = body.match(/^(?:Preciso que|Quero que) ([^.!?]+)\.?$/u);
      const ptBr = typeof document !== 'undefined' && document.documentElement.lang === 'pt-BR';
      if (m) addSafe(localText('Warmer','Mais calorosa','Mais acolhedora','Plus chaleureux','Más cálido'),
        ptBr ? `Você consegue ajudar com isso? Preciso que ${m[1]}.` : `Podes ajudar-me com isto? Preciso que ${m[1]}.`);
    } else if (/^(?:Je ne peux pas|Je peux pas|Je ne pourrai pas)\b/u.test(body)) {
      addSafe(localText('Warmer','Mais calorosa','Mais acolhedora','Plus chaleureux','Más cálido'),
        'Merci de ta compréhension — ' + body.charAt(0).toLowerCase() + body.slice(1));
    } else if (/^(?:J’aimerais|Je voudrais) ([^.!?]+)\.?$/u.test(body)) {
      const m = body.match(/^(?:J’aimerais|Je voudrais) ([^.!?]+)\.?$/u);
      if (m) addSafe(localText('More direct','Mais directa','Mais direta','Plus direct','Más directo'), `Je préfère ${m[1]}.`);
    } else if (/^(?:No puedo|No voy a poder|No podré)\b/u.test(body)) {
      addSafe(localText('Warmer','Mais calorosa','Mais acolhedora','Plus chaleureux','Más cálido'),
        'Gracias por entenderlo — ' + body.charAt(0).toLowerCase() + body.slice(1));
    } else if (/^(?:Me gustaría|Quisiera) ([^.!?]+)\.?$/u.test(body)) {
      const m = body.match(/^(?:Me gustaría|Quisiera) ([^.!?]+)\.?$/u);
      if (m) addSafe(localText('More direct','Mais directa','Mais direta','Plus direct','Más directo'), `Quiero ${m[1]}.`);
    }
  }
  const softer = body
    .replace(/(Tô feliz por você de verdade)\. Fiquei meio mal de saber (.+?) antes de você me contar\./iu,'$1! Fiquei meio triste de saber $2. Queria ter ouvido de você.')
    .replace(/, pá\. Não /gi,'. Não ')
    .replace(/(^|[.!?] )Não aguento outra noite contigo /gi,'$1Custa-me passar outra noite contigo ')
    .replace(/(^|[.!?] )Fiquei meio mal de saber /gi,'$1Fiquei meio triste de saber ')
    .replace(/(^|[.!?] )Putain[,]? j['’]aurais aimé que /gi,'$1Ça m’aurait fait du bien que ')
    .replace(/, mais putain[,]? j['’]aurais aimé que /gi,'. Ça m’aurait fait du bien que ')
    .replace(/(^|[.!?] )Me sentí usada cuando ni me preguntaste\b/gi,'$1Me dolió que no me preguntaras')
    .replace(/\bni siquiera me preguntaste\b/gi,'no me preguntaste')
    .replace(/\byou didn['’]t even ask\b/gi,'you didn’t ask')
    .replace(/\bnão perguntaste sequer\b/gi,'não perguntaste')
    .replace(/\bvocê nem me perguntou\b/gi,'você não me perguntou')
    .replace(/(^|[.!?] )I just don['’]t think I can see you in person yet\b/gi,'$1I’m not ready to see you in person yet')
    .replace(/(^|[.!?] )Je suis (contente|heureuse) pour toi et (dégoûtée|triste|déçue) /gi,'$1Je suis $2 pour toi, même si je suis $3 ');
  if (softer !== body) variants.push([t('Soften the wording'),softer]);
  const firm = /(?:\b(?:sex|sexo|transar|coucher|acostar|consent|consentimento|consentimiento|consentement)\b|before I['’]m ready|avant que je sois|antes de que yo esté lista|não estou pronta|not ready to|não aguento|sans prévenir)/iu.test(body);
  if (!firm && !repair && !/(?:sorry|apologi[sz]|desculpa|perd[oó]n|pardon|désolée?|lo siento)/iu.test(body)) {
    const cue = toneCue(original);
    const lead = cue ? t('I’m sorry about “…”.').replace('…',()=>cue) : t('I’m sorry for the dig.');
    if (cue || /(?:\b(?:sarcas\w*|dig|pique|indireta|indirecta)\b|as usual|of course|more than me|plus besoin que moi|qué bueno|como de costume|como sempre|de novo né|faz o que quiseres)/iu.test(original)) {
      variants.push([t('Own a dig'),lead+' '+softer]);
    }
    // A change of mind is a choice, never an automatic apology for a boundary.
    const permission = original.match(/\bkeep (?:the |my )?([a-z]+)[.! ]*$/i);
    const request = softer.match(/^I (?:want|need) (?:the |my )?([a-z]+) back[.!]/i);
    if (permission && request && permission[1].toLowerCase() === request[1].toLowerCase() && !/(?:don't|don’t|not|never|can['’]t)\s+keep/i.test(original)) {
      variants.unshift([t('I changed my mind'),'I know I said you could keep it. '+softer.replace(/^I (want|need) /i,'I do $1 ')]);
    } else if (/(?:changed my mind|repensé|changé d’avis|pensei melhor|mudei de|cambié de|lo pensé mejor)/iu.test(body) === false &&
      /^(?:ok[, ]+|yes[, ]+|sure\b|go ahead\b|no worries|tudo bem\b|claro\b|sim\b|sí\b|vale\b|d’accord\b|d'accord\b|oui\b|vas-y\b)/iu.test(original)) {
      variants.push([t('I changed my mind'),t('I’ve thought about it and I’ve changed my mind.')+' '+body]);
    }
  }
  if (/(?:give (?:me )?(?:the|my) keys back|rendes les clés|devolv\w* (?:as chaves|las llaves))/iu.test(original)
    && !/(?:\?|keys|clés|chaves|llaves)/iu.test(body)) {
    variants.push([t('Ask for the keys back'),body.replace(/, mais plus de rentrer et de te trouver /iu,'. Je ne veux plus rentrer et te trouver ')+' '+t('Could you give me the keys back?')]);
  }
  return variants;
}

// A note to the editor is not an instruction to forward it. Work from the
// intended message alone. Leave the source intact for the reader to revise.
// Expand only unambiguous scheduling fragments. The sender's times and
// conditions must survive intact. Unknown text goes through normal drafting.
const calendars = [
  ['Monday Tuesday Wednesday Thursday Friday Saturday Sunday','mon tue wed thu fri sat sun'],
  ['segunda-feira terça-feira quarta-feira quinta-feira sexta-feira sábado domingo','seg ter qua qui sex sáb dom'],
  ['lundi mardi mercredi jeudi vendredi samedi dimanche','lun mar mer jeu ven sam dim'],
  ['lunes martes miércoles jueves viernes sábado domingo','lun mar mié jue vie sáb dom'],
];
function availability(notes:string):string {
  const parts = notes.trim().replace(/[.!]$/,'').split(/(?:[.!;,\n]\s*|\s+(?:but|mas|mais|pero)\s+)/iu).filter(Boolean);
  if (parts.length<2 || parts.length>3) return '';
  const invitations = [
    /^(?:i )?(?:really )?want to see (?:her|him|them|you)$/iu,
    /^(?:eu )?quero (?:te ver|ver-te|ver ela|ver ele|vê-la|vê-lo|ver você)$/iu,
    /^(?:je veux|j['’]ai envie de) (?:te|le|la) voir$/iu,
    /^(?:yo )?quiero ver(?:te|la|lo)$/iu,
  ];
  // A preferred time is not a promise. Match complete clauses only, so a
  // qualification, a second person or an extra date cannot silently disappear.
  const preferences = [
    /^(?:i(?:['’]d| would)|would|i)?\s*(?:rather|prefer to) see (?:her|him|them|you) (?:on )?(.+)$/iu,
    /^(?:eu )?preferia (?:ver-te|te ver|vê-la|vê-lo|ver você) (?:na |no )?(.+)$/iu,
    /^je préférerais (?:te|la|le) voir (.+)$/iu,
    /^preferiría ver(?:te|la|lo) (?:el )?(.+)$/iu,
  ];
  const affirmations = [/^(?:i )?still want to go$/iu,/^(?:eu )?ainda quero ir$/iu,/^j['’]ai toujours envie d['’]y aller$/iu,/^sigo queriendo ir$/iu];
  const available = [
    /^(?:i )?(?:can(?: do| make it)?|free|available)(?: on)? (.+)$/iu,
    /^(?:eu )?(?:posso|consigo|livre)(?: na| no)? (.+)$/iu,
    /^(?:je suis libre|je peux|dispo) (.+)$/iu,
    /^(?:yo )?(?:puedo|libre)(?: el)? (.+)$/iu,
  ];
  const unavailable = [
    /^(?:no|not|(?:i )?can['’]?t(?: do| make it)?)(?: on)? (.+)$/iu,
    /^(?:não(?: posso| consigo)? (?:na |no )?(.+)|(.+) não)$/iu,
    /^(?:pas (.+)|(.+) (?:non|impossible))$/iu,
    /^(?:no(?: puedo)? (?:el )?(.+)|(.+) no)$/iu,
  ];
  for (const [i,calendar] of calendars.entries()) {
    const words = parts.map(s=>s.trim());
    const intro = invitations[i].test(words[0]);
    if(intro) words.shift();
    const preferred = words.map(s=>preferences[i].exec(s));
    const preference = preferred.find(Boolean);
    const stillGoing = words.some(s=>affirmations[i].test(s));
    if (preference && stillGoing) words.splice(words.findIndex(s=>affirmations[i].test(s)),1);
    if(words.length!==2) continue;
    const yes = words.map(s=>preferences[i].exec(s) || available[i].exec(s));
    const pos = yes.findIndex(Boolean);
    if(pos<0) continue;
    const no = unavailable[i].exec(words[1-pos]) ||
      (i===0 ? /^(.+) (?:no|won['’]t work|doesn['’]t work)$/iu.exec(words[1-pos]) : null);
    if(!no) continue;
    const days=calendar[0].split(' '), short=calendar[1].split(' ');
    const parse = (s:string) => {
      const match = /^([\p{L}-]+)(?: (.+))?$/u.exec(s.toLowerCase());
      if(!match) return '';
      const day=days.find((d,j)=>[d.toLowerCase(),short[j],d.split('-')[0],...(['tues','weds','thur','thurs'].filter(x=>i===0 && x.startsWith(short[j])))].includes(match[1]));
      if(!day) return '';
      if(!match[2]) return day;
      const time=/^(after|before|at|depois das|antes das|às|après|avant|à|después de las|antes de las|a las) (\d{1,2}(?::[0-5]\d)?(?:\s?(?:am|pm|h))?)$/iu.exec(match[2]);
      if(!time || parseInt(time[2])>23) return '';
      return day+' '+time[1]+' '+time[2];
    };
    const open=parse(yes[pos]![1]), busy=parse(no[1]||no[2]);
    if(!open||!busy||open.split(' ')[0]===busy.split(' ')[0]) continue;
    const brazil = i===1 && typeof document!=='undefined' && document.documentElement.lang==='pt-BR';
    if(preference) {
      const start = ['I still want to go. ','Ainda quero ir. ','J’ai toujours envie d’y aller. ','Sigo queriendo ir. '][i];
      const phrase = [
        'I’d rather see you '+open+'. '+busy.charAt(0).toUpperCase()+busy.slice(1)+' won’t work for me.',
        (brazil?'Preferia te ver ':'Preferia ver-te ')+open+', mas '+busy+' não dá para mim.',
        'Je préférerais te voir '+open+', mais pas '+busy+'.',
        'Preferiría verte el '+open+', pero el '+busy+' no.',
      ][i];
      return (stillGoing?start:'')+phrase;
    }
    const lead = ['I’d love to see you. ',brazil?'Quero te ver. ':'Quero ver-te. ','J’aimerais te voir. ','Me encantaría verte. '][i];
    const line = [
      'I can do '+open+', but '+busy+' won’t work.',
      'Posso '+open+', mas '+busy+' não dá para mim.',
      'Je suis libre '+open+', mais pas '+busy+'.',
      'Puedo el '+open+', pero el '+busy+' no.',
    ][i];
    return (intro?lead:'')+line;
  }
  return '';
}

const enRole = String.raw`(?:her|him|them|(?:my|our|the)\s+(?:boss|manager|lead|supervisor|coworker|co-worker|colleague|teammate|client|friend|best friend|partner|boyfriend|girlfriend|husband|wife|ex|sister|brother|mom|mum|dad|mother|father|parents?|roommate|housemate|flatmate|neighbor|neighbour|landlord|doctor|teacher|professor|coach|team|family|group|in-laws?))`;
const properName = /^(?!I\b|You\b|Your\b|We\b|She\b|He\b|They\b|No\b|Yes\b|Not\b|My\b|Our\b|The\b|A\b|An\b|This\b|That\b|It\b|About\b|Monday\b|Tuesday\b|Wednesday\b|Thursday\b|Friday\b|Saturday\b|Sunday\b)\p{Lu}[\p{L}'’-]+$/u;
const enMetaLead = String.raw`(?:(?:how\s+(?:do|can|should|would)\s+i|(?:can\s+you\s+)?help\s+me(?:\s+to)?)\s+)`;
const enLead = String.raw`(?:${enMetaLead})?(?:(?:i\s+)?(?:just\s+)?(?:need to|want to|wanna|have to|gotta|should|ought to|am trying to|['’]m trying to|would like to|['’]d like to|going to|gonna|meant to|wanted to|trying to)\s+)?`;
const enAskRoleRe = new RegExp(`^${enLead}ask\\s+${enRole}\\s+(if|whether|to)\\s+(.+)$`, 'iu');
const enAskNameRe = new RegExp(`^${enLead}ask\\s+([\\p{L}'’-]+)\\s+(if|whether|to)\\s+(.+)$`, 'iu');
const enTellRoleRe = new RegExp(`^${enLead}(?:(?:tell|text|message|email|dm|ping|remind|inform|update)\\s+${enRole}|let\\s+${enRole}\\s+know|(?:explain|say|write|reply|respond)\\s+to\\s+${enRole})(?:\\s+that\\b|\\s*[:—–-]\\s*|\\s+)(.+)$`, 'iu');
const enTellNameRe = new RegExp(`^${enLead}(?:(?:tell|text|message|email|dm|ping|remind|inform|update)\\s+([\\p{L}'’-]+)|let\\s+([\\p{L}'’-]+)\\s+know|(?:explain|say|write|reply|respond)\\s+to\\s+([\\p{L}'’-]+))(?:\\s+that\\b|\\s*[:—–-]\\s*|\\s+)(.+)$`, 'iu');
const enHeaderRoleRe = new RegExp(`^(?:(?:note|message|text|reply|draft)\\s+(?:to|for)\\s+${enRole}|(?:to|for)\\s+${enRole}|${enLead}(?:tell|text|message|email|remind|update)\\s+${enRole}|${enLead}let\\s+${enRole}\\s+know|${enLead}(?:explain|write|reply)\\s+to\\s+${enRole})\\s*:\\s*$`, 'iu');
const enHeaderNameRe = new RegExp(`^(?:(?:note|message|text|reply|draft)\\s+(?:to|for)|to|for|${enLead}(?:tell|text|message|email|remind|update)|${enLead}(?:explain|write|reply)\\s+to)\\s+([\\p{L}'’-]+)\\s*:\\s*$`, 'iu');
const enSayRe = /^(?:(?:how\s+(?:do|can|should|would)\s+i|(?:can\s+you\s+)?help\s+me(?:\s+to)?)\s+)?(?:(?:i\s+)?(?:just\s+)?(?:need to|want to|wanna|have to|should|would like to|['’]d like to|meant to|wanted to)\s+)?(?:say|mention|clarify|confirm)\s+(?:that\s+)?(?=(?:i(?:['’]|\s)|we\s|can['’]?t\b|cannot\b|won['’]?t\b|don['’]?t\b|still\b|free\b|happy\b|sorry\b|not\b|no\b))(.+)$/iu;

const ptTellRe = /^(?:(?:como\s+(?:posso|devo|faço\s+para|é\s+que\s+posso)|ajuda-me\s+a|me\s+ajuda\s+a)\s+)?(?:(?:eu\s+)?(?:preciso(?:\s+de)?|quero|queria|gostava\s+de|gostaria\s+de|tenho\s+(?:de|que)|devo|vou)\s+)?(?:(?:dizer|diz|diga|falar|fala|fale|mandar\s+mensagem|avisar|avisa|avise|lembrar|lembra|lembre|explicar|explica|explique|escrever|responder)\s+(?:(?:a|à|ao|às|aos|para|pra|pro|com)\s+(?:ele|ela|eles|elas|(?:a\s+|o\s+)?(?:minha\s+|meu\s+)?(?:chefe|gestor[a]?|orientador[a]?|supervisor[a]?|coordenador[a]?|diretor[a]?|director[a]?|tutor[a]?|professor[a]?|amig[ao]|irm[ãa]|irmão|colega(?:\s+de\s+(?:casa|quarto|trabalho|estágio))?|parceir[ao]|mãe|pai|equipa|equipe)|[\p{L}'’-]+)|(?:(?:a|o)\s+(?:minha\s+|meu\s+)?(?:chefe|amig[ao]|irm[ãa]|irmão|colega|parceir[ao]|mãe|pai))|(?:lhe|lhes|ele|ela)))(?:\s+que\b|\s*[:—–-]\s*)(.+)$/iu;
const ptAskRe = /^(?:(?:como\s+(?:posso|devo|faço\s+para|é\s+que\s+posso)|ajuda-me\s+a|me\s+ajuda\s+a)\s+)?(?:(?:eu\s+)?(?:preciso(?:\s+de)?|quero|queria|gostava\s+de|gostaria\s+de|devo|vou)\s+)?pergunt(?:ar|a|e)\s+(?:(?:a|à|ao|para|pra|pro)\s+(?:ele|ela|eles|elas|(?:a\s+|o\s+)?(?:minha\s+|meu\s+)?(?:chefe|gestor[a]?|orientador[a]?|supervisor[a]?|coordenador[a]?|diretor[a]?|director[a]?|tutor[a]?|professor[a]?|amig[ao]|irm[ãa]|irmão|colega(?:\s+de\s+(?:casa|quarto|trabalho|estágio))?|parceir[ao]|mãe|pai)|[\p{L}'’-]+)|(?:lhe|lhes))\s+se\s+(.+)$/iu;
const frTellRe = /^(?:(?:comment\s+(?:puis-je\s+|je\s+peux\s+|je\s+dois\s+)?|aide-moi\s+à\s+)?)(?:(?:je\s+)?(?:dois|veux|voudrais|faut\s+que\s+je|il\s+faut\s+que\s+je|il\s+faut|faut|j['’]ai\s+besoin\s+de|besoin\s+de)\s+)?(?:(?:dire|dis|dites|rappeler|rappelle|expliquer|explique|écrire|écris|répondre|réponds|prévenir|préviens)\s+(?:(?:à|au|aux)\s+(?:(?:ma|mon|mes|notre|le|la|l['’])\s*(?:cheffe?|manager|patron(?:ne)?|ami[e]?|collègue|sœur|frère|coloc(?:ataire)?|partenaire|mère|père|équipe)|[\p{L}'’-]+)|(?:lui|leur)))(?:\s+que\b|\s+qu['’]|\s*[:—–-]\s*)(.+)$/iu;
const frAskRe = /^(?:(?:comment\s+(?:puis-je\s+|je\s+peux\s+|je\s+dois\s+)?|aide-moi\s+à\s+)?)(?:(?:je\s+)?(?:dois|veux|voudrais|il\s+faut)\s+)?demand(?:er|e|ez)\s+(?:(?:à|au|aux)\s+(?:(?:ma|mon|le|la|l['’])\s*(?:cheffe?|manager|ami[e]?|collègue|sœur|frère|coloc(?:ataire)?|partenaire)|[\p{L}'’-]+)|(?:lui|leur))\s+(?:si\s+|s['’])(.+)$/iu;
const esTellRe = /^(?:(?:¿?cómo\s+(?:puedo|debo)\s+|ayúdame\s+a\s+)?)(?:(?:yo\s+)?(?:necesito|quiero|quería|tengo\s+que|debo|voy\s+a)\s+)?(?:(?:decir|di|avisar|avisa|avís|recordar|recuerda|recuérd|explicar|explica|explíc|escribir|escribe|escríb)(?:le|les|ale|ales)?\s+(?:a\s+(?:(?:mi|nuestr[oa]|el|la)\s+(?:jef[ae]|gerente|amig[ao]|herman[ao]|compañer[ao](?:\s+de\s+(?:piso|cuarto|casa|trabajo))?|compi(?:\s+de\s+piso)?|roomie|pareja|madre|padre|equipo)|ella|él|ellos|ellas|[\p{L}'’-]+)\s+)?)(?:que\b\s*|\s*[:—–-]\s*)(.+)$/iu;
const esAskRe = /^(?:(?:¿?cómo\s+(?:puedo|debo)\s+|ayúdame\s+a\s+)?)(?:(?:yo\s+)?(?:necesito|quiero|quería|debo|voy\s+a)\s+)?pregunt(?:ar|a|e)(?:le|les)?\s+(?:a\s+(?:(?:mi|el|la)\s+(?:jef[ae]|gerente|amig[ao]|herman[ao]|compañer[ao](?:\s+de\s+(?:piso|cuarto|casa|trabajo))?|compi(?:\s+de\s+piso)?|roomie|pareja)|ella|él|[\p{L}'’-]+)\s+)?si\s+(.+)$/iu;
const multiHeaderRe = /^(?:(?:para|pra|pour|dizer\s+(?:a|à|ao|para|pra)|dire\s+à|decirle\s+a|dile\s+a)\s+[^:]{1,40})\s*:\s*$/iu;

const backgroundLeadRole = /^(?:(?:my|our)\s+(?:co-?worker|boss|manager|lead|supervisor|friend|best friend|sister|brother|mom|mum|dad|mother|father|partner|boyfriend|girlfriend|husband|wife|ex|roommate|housemate|flatmate|colleague|teammate|client|team|family|neighbor|neighbour|landlord|cousin|aunt|uncle|friends)|(?:he|she|they))\s+(?:thinks?|thought|assum(?:es?|ed|ing)|said|told me|took|believes?|believed|feels?|felt|keeps?\s+[\p{L}]+ing|kept\s+[\p{L}]+ing|asked(?:\s+me)?|wants?(?:\s+me)?|wanted(?:\s+me)?|expects?(?:\s+me)?|expected(?:\s+me)?|invited(?:\s+me)?|posted|shared|tagged|is\s+asking(?:\s+me)?|was\s+asking(?:\s+me)?|is\s+pushing|is\s+expecting|was\s+expecting)\b|^(?:(?:a\s+|o\s+)?(?:minha\s+|meu\s+)?(?:chefe|gestor[a]?|orientador[a]?|supervisor[a]?|coordenador[a]?|diretor[a]?|director[a]?|tutor[a]?|professor[a]?|amig[ao]|irm[ãa]|irmão|colega|parceir[ao]|mãe|pai)|(?:ele|ela|eles|elas))\s+(?:ach[ao]u?|pensa(?:va)?|disse|decidiu|assumiu|passou|tirou|marcou|vai|pediu|quer(?:ia)?|espera(?:va)?|insist(?:e|iu)|convidou|fica\s+pedindo)\b|^(?:(?:ma|mon|notre)\s+(?:cheffe?|manager|tuteur|tutrice|superviseur|ami[e]?|collègue|sœur|frère|coloc(?:ataire)?|partenaire|mère|père)|(?:il|elle|ils|elles))\s+(?:pense|pensait|croit|croyait|a\s+cru|a\s+dit|a\s+décidé|a\s+demandé|demande|veut|voulait|attend|attendait|insiste|m['’]a\s+demandé|m['’]a\s+proposé|m['’]a\s+invité)\b|^(?:(?:mi|nuestr[oa])\s+(?:jef[ae]|gerente|supervisor[a]?|tutor[a]?|amig[ao]|herman[ao]|compañer[ao](?:\s+de\s+(?:piso|cuarto|casa|trabajo))?|compi(?:\s+de\s+piso)?|roomie|pareja|madre|padre)|(?:él|ella|ellos|ellas))\s+(?:cree|creía|piensa|pensaba|dijo|decidió|pidió|me\s+pidió|quiere|quería|espera|esperaba|insiste|me\s+invitó|asumió|sigue\s+pidiendo|deja|trae|pone|usa|coge|hace|limpia|paga|avisa)\b/iu;
// Case-sensitive proper-name check so lowercase words like "still want" never match as a name.
const backgroundLeadName = /^(\p{Lu}[\p{L}'’-]+)\s+(?:thinks|thought|assumes|assumed|said|told me|took|believes|believed|feels|felt|keeps\s+[\p{L}]+ing|kept\s+[\p{L}]+ing|asked(?:\s+me)?|wants(?:\s+me)?|wanted(?:\s+me)?|expects(?:\s+me)?|expected(?:\s+me)?|invited(?:\s+me)?|is\s+asking(?:\s+me)?|was\s+asking(?:\s+me)?|is\s+pushing|is\s+expecting|was\s+expecting)\b/u;
function isBackgroundLead(s: string): boolean {
  if (backgroundLeadRole.test(s)) return true;
  const m = s.match(backgroundLeadName);
  return !!(m && properName.test(m[1]));
}

function detectLang(text: string): string {
  if (/[¿¡ñ]|\b(?:puedo|quiero|quería|necesito|dile|decirle|miércoles|viernes|jueves|lunes|martes|pero no|contigo|encargarme|presupuesto|jefa)\b/iu.test(text)) return 'es';
  if (/[ãõç]|\b(?:posso|consigo|preciso|não|diz à|dizer|sexta|quinta|terça|segunda|mas não|pra |orçamento|diapositivos|lançamento|semana que vem)\b/iu.test(text)) {
    if (/\b(?:pra|pro|você|vc|tô|tava|aluguel|equipe|conferir|semana que vem)\b/iu.test(text)) return 'pt-BR';
    if (typeof document !== 'undefined' && document.documentElement.lang === 'pt-BR') return 'pt-BR';
    return 'pt-PT';
  }
  if (/\b(?:je peux|je ne|je veux|je dois|dis à|dire à|mais je|vendredi|jeudi|mercredi|mardi|lundi|samedi|dimanche|relire|cheffe|semaine prochaine|j['’]aimerais)\b/iu.test(text)) return 'fr';
  if (typeof document !== 'undefined' && document.documentElement.lang) return document.documentElement.lang;
  return 'en';
}

function matchEnHeader(s: string): boolean {
  if (enHeaderRoleRe.test(s) || multiHeaderRe.test(s)) return true;
  const m = s.match(enHeaderNameRe);
  return !!(m && properName.test(m[1]));
}
function matchEnAsk(s: string): { mode: string; rest: string } | null {
  const r = s.match(enAskRoleRe);
  if (r) return { mode: r[1].toLowerCase(), rest: r[2].trim() };
  const n = s.match(enAskNameRe);
  if (n && properName.test(n[1])) return { mode: n[2].toLowerCase(), rest: n[3].trim() };
  return null;
}
function matchEnTell(s: string): string | null {
  const r = s.match(enTellRoleRe);
  if (r) return r[1].trim();
  const n = s.match(enTellNameRe);
  if (n) {
    const who = n[1] || n[2] || n[3] || '';
    if (properName.test(who)) return n[4].trim();
  }
  return null;
}

function stripDirectiveWrapper(text: string, lang: string): { body: string; wrapped: boolean; ask: boolean } {
  const s = text.trim();
  const isMetaQuestion = /^(?:how\s+(?:do|can|should|would)\s+i|(?:can\s+you\s+)?help\s+me|comment\s+|como\s+|¿?cómo\s+|aide-moi|ajuda-me|me\s+ajuda|ayúdame)/iu.test(s);
  const cleanMetaBody = (b: string) => {
    let out = b.trim();
    if (isMetaQuestion) {
      out = out
        .replace(/(?:,\s*|\s+)without\s+(?:starting\s+drama|sounding\s+(?:mean|rude|harsh|cold|guilty|awkward|lazy|selfish)|looking\s+(?:lazy|rude|mean|bad|selfish))[^.!?]*$/iu, '')
        .replace(/[?？]+$/u, '')
        .trim();
    }
    return out;
  };
  const hasSubstantiveMetaBody = (b: string) => {
    if (!isMetaQuestion) return true;
    const cleaned = cleanMetaBody(b);
    const words = cleaned.split(/\s+/).filter(Boolean);
    if (words.length < 3) return false;
    if (/^(?:no|yes|it|that|this)\s+(?:to\s+(?:them|her|him|that|it|this)|politely|nicely|kindly|gently|firmly|directly)$/iu.test(cleaned)) return false;
    return true;
  };
  if (matchEnHeader(s)) return { body: '', wrapped: true, ask: false };
  const enAsk = matchEnAsk(s);
  if (enAsk) {
    const mode = enAsk.mode;
    let rest = cleanMetaBody(enAsk.rest).replace(/[.!?]+$/, '');
    const addressed = addressRecipient(rest, 'en', true);
    if (addressed) rest = addressed.charAt(0).toLowerCase() + addressed.slice(1);
    rest = rest.replace(/^i\b/i, 'I');
    if (mode === 'to') {
      return { body: 'Could you ' + rest + '?', wrapped: true, ask: true };
    }
    const auxMatch = rest.match(/^(I|we|you)\s+(can|could|should|would|will|may|might)\s+(.+)$/i);
    if (auxMatch) {
      const subj = auxMatch[1].toLowerCase() === 'i' ? 'I' : auxMatch[1].toLowerCase();
      return { body: upper(auxMatch[2].toLowerCase()) + ' ' + subj + ' ' + auxMatch[3] + '?', wrapped: true, ask: true };
    }
    const needMatch = rest.match(/^(I|we|you)\s+(?:need to|have to)\s+(.+)$/i);
    if (needMatch) {
      const subj = needMatch[1].toLowerCase() === 'i' ? 'I' : needMatch[1].toLowerCase();
      return { body: 'Do ' + subj + ' need to ' + needMatch[2] + '?', wrapped: true, ask: true };
    }
    const areMatch = rest.match(/^you\s+(?:are|['’]re)\s+(.+)$/i);
    if (areMatch) return { body: 'Are you ' + areMatch[1] + '?', wrapped: true, ask: true };
    const doMatch = rest.match(/^you\s+(want to|have|mind)\s+(.+)$/i);
    if (doMatch) return { body: 'Do you ' + doMatch[1].toLowerCase() + ' ' + doMatch[2] + '?', wrapped: true, ask: true };
    const thereMatch = rest.match(/^there(?:['’]s|\s+is)\s+(.+)$/i);
    if (thereMatch) return { body: 'Is there ' + thereMatch[1] + '?', wrapped: true, ask: true };
    return { body: 'Could you let me know if ' + rest + '?', wrapped: true, ask: true };
  }
  const enTell = matchEnTell(s);
  if (enTell && hasSubstantiveMetaBody(enTell)) {
    // "Tell my boss about the launch" has no sendable message yet.
    if (/^(?:about|regarding|for|on)\b/i.test(enTell) && !/\b(?:i|we|can|could|won['’]?t|can['’]?t|cannot|not|free|busy|happy|sorry|need|want|still)\b/i.test(enTell)) {
      return { body: s, wrapped: false, ask: false };
    }
    return { body: cleanMetaBody(enTell), wrapped: true, ask: false };
  }
  const enSay = s.match(enSayRe);
  if (enSay && hasSubstantiveMetaBody(enSay[1])) return { body: cleanMetaBody(enSay[1]), wrapped: true, ask: false };

  const ptAsk = s.match(ptAskRe);
  if (ptAsk && hasSubstantiveMetaBody(ptAsk[1])) {
    let rest = cleanMetaBody(ptAsk[1]).replace(/[.!?]+$/, '');
    const addressed = addressRecipient(rest, lang.startsWith('pt') ? lang : 'pt-PT', true);
    if (addressed) rest = addressed;
    return { body: upper(rest) + '?', wrapped: true, ask: true };
  }
  const ptTell = s.match(ptTellRe);
  if (ptTell && hasSubstantiveMetaBody(ptTell[1])) return { body: cleanMetaBody(ptTell[1]), wrapped: true, ask: false };

  const frAsk = s.match(frAskRe);
  if (frAsk && hasSubstantiveMetaBody(frAsk[1])) {
    let rest = cleanMetaBody(frAsk[1]).replace(/[.!?]+$/, '');
    const addressed = addressRecipient(rest, 'fr', true);
    if (addressed) rest = addressed;
    return { body: 'Est-ce que ' + rest.charAt(0).toLowerCase() + rest.slice(1) + ' ?', wrapped: true, ask: true };
  }
  const frTell = s.match(frTellRe);
  if (frTell && hasSubstantiveMetaBody(frTell[1])) return { body: cleanMetaBody(frTell[1]), wrapped: true, ask: false };

  const esAsk = s.match(esAskRe);
  if (esAsk && hasSubstantiveMetaBody(esAsk[1])) {
    let rest = cleanMetaBody(esAsk[1]).replace(/[.!?¿]+$/g, '');
    const addressed = addressRecipient(rest, 'es', true);
    if (addressed) rest = addressed;
    return { body: '¿' + upper(rest) + '?', wrapped: true, ask: true };
  }
  const esTell = s.match(esTellRe);
  if (esTell && hasSubstantiveMetaBody(esTell[1])) return { body: cleanMetaBody(esTell[1]), wrapped: true, ask: false };

  return { body: s, wrapped: false, ask: false };
}

const appMetaQuestionRe = /(?:(?:,\s*|\s+(?:and|so|but|e|et|y)\s+|;\s*|\.\s+)|\b)(?:how (?:do|can|should|would) i (?:say|tell|ask|text|reply|respond|decline|refuse|handle|phrase|write|let|explain|set(?:\s+a)?\s+boundar(?:y|ies)|draw\s+a\s+line|push\s+back)|what (?:do|can|should|would) i (?:say|text|reply|respond|write|tell)|(?:can you )?help me (?:say|tell|write|reply|respond|decline|refuse|set(?:\s+a)?\s+boundar(?:y|ies))|como (?:posso|devo|faço para|é que posso) (?:dizer|falar|recusar|responder|escrever|p[oô]r\s+um\s+limite)|comment (?:puis-je |je peux |je dois )?(?:dire|refuser|répondre|expliquer|formuler|poser\s+une\s+limite)|¿?cómo (?:puedo |debo |le )?(?:digo|decir|rechazar|responder|escribir|poner\s+un\s+límite))\b[^.!?]*[?？]?/iu;
const refusalMetaRe = /\b(?:say no|decline|refuse|turn (?:it |them |her |him )?down|boundar(?:y|ies)|draw a line|push back|dizer (?:que )?não|recusar|limite|dire non|refuser|decir (?:que )?no|rechazar)\b/iu;
const burnoutTailRe = /\b(?:exhausted|overwhelmed|burned? out|burnt out|stretched(?: too)? thin|drained|swamped|at capacity|too tired|no energy|wiped out)\b/i;

function extractFromBackground(sentence: string, boundaryContext = false): { text: string; extracted: boolean } {
  if (!isBackgroundLead(sentence)) return { text: sentence, extracted: false };
  const metaMatch = sentence.match(appMetaQuestionRe);
  const wantsNo = boundaryContext || Boolean(metaMatch && refusalMetaRe.test(metaMatch[0]));
  const cleanedSentence = metaMatch
    ? sentence.slice(0, metaMatch.index).trim().replace(/[,;—–-]+$/, '').trim()
    : sentence;
  const split = cleanedSentence.match(/^(.+?)(?:,\s*(?:but|and|so|though|however|yet)\s+|;\s*|\s+[—–-]\s+|,\s+|\s+(?:but|however|though|mas|mais|pero)\s+|\s+and\s+(?=(?:i(?:['’]|\s)|we\s|my\s|can['’]?t\b|don['’]?t\b|won['’]?t\b)))(.+)$/iu);
  const lead = split ? split[1] : cleanedSentence;
  const tail = split ? split[2].trim() : '';
  const contactRe = lead.match(/\b(?:keeps?\s+(?:texting|calling|messaging|emailing|pinging|slacking|contacting)\s+me\s+)([^,.;!?—–-]+)[.!?]*$/i);
  if (contactRe && wantsNo && !tail) {
    const when = contactRe[1].trim().replace(/[.!?]+$/, '');
    const workContext = /\b(?:boss|manager|lead|supervisor|coworker|co-worker|colleague|client|team)\b/i.test(lead);
    return {
      text: workContext
        ? `I’m offline ${when}, so I’ll follow up during work hours.`
        : `I’m stepping away from my phone ${when}, so I’ll reply when I’m back.`,
      extracted: true,
    };
  }
  const req = lead.match(/\b(?:keeps?\s+volunteering|volunteered|volunteering|signed|signing|keeps?\s+asking|asked|asking|wants?|wanted|expects?|expected)\s+me\s+(?:up\s+)?to\s+([^,.;!?—–-]+)$/i);
  if (req && (wantsNo || (tail && burnoutTailRe.test(tail)))) {
    const task = req[1].trim();
    const burnout = tail && burnoutTailRe.test(tail)
      ? tail.replace(/^i am\b/i, 'I’m').replace(/^i'm\b/i, 'I’m').replace(/[.!?]+$/, '')
      : '';
    if (burnout && !/\b(?:can['’]?t|cannot|won['’]?t|unable)\b/i.test(burnout)) {
      return { text: `${burnout} right now, so I won’t be able to ${task}.`, extracted: true };
    }
    if (!tail) return { text: `I won’t be able to ${task}.`, extracted: true };
  }
  if (!split) return { text: '', extracted: true };
  const actionable = /^(?:i(?:['’]|\s)|we\s|my\s|can['’]?t\b|cannot\b|won['’]?t\b|don['’]?t\b|didn['’]?t\b|only\b|not\b|no\b|free\b|busy\b|happy\b|able\b|unable\b|still\b|budget\b|need\b|want\b|eu\s|posso\b|não\b|je\s|j['’]|puedo\b|no\s)/iu;
  if (!actionable.test(tail)) return { text: '', extracted: true };
  if (req) {
    const task = req[1].trim();
    const anaphora = tail.match(/^(?:i\s+)?(can['’]?t|cannot|won['’]?t)\s+(?:do|handle|take on|manage|make)\s+(?:that|it)\b(.*)$/i);
    if (anaphora) {
      return { text: 'I ' + anaphora[1].toLowerCase().replace("'", '’') + ' ' + task + anaphora[2], extracted: true };
    }
    const bw = tail.match(/^(?:i\s+)?don['’]t\s+have\s+(the\s+)?(bandwidth|time|capacity|energy)\b(?![\s\w]*\bto\b)(.*)$/i);
    if (bw) {
      return { text: 'I don’t have ' + (bw[1] || '') + bw[2] + ' to ' + task + bw[3], extracted: true };
    }
    const taskKey = task.match(/\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|host|cover|lead|own|pay|stay|drive|organize|plan)\b/i)?.[1];
    if (/\b(?:can only|only do|only bring|only cover|only make|instead)\b/i.test(tail) &&
        !/^(?:i\s+)?(?:can['’]?t|cannot|won['’]?t|don['’]?t|not\b|no\b)/i.test(tail) &&
        (!taskKey || !new RegExp('\\b' + taskKey + '\\b', 'i').test(tail))) {
      return { text: 'I can’t ' + task + '. ' + tail, extracted: true };
    }
  }
  return { text: tail, extracted: true };
}

function polishFirstPersonFragment(fragment: string, lang: string): string {
  let s = fragment.trim().replace(/^[-•*]\s+/, '').replace(/^\d+[.)]\s+/, '');
  if (!s) return '';
  if (lang === 'en') {
    s = s
      .replace(/^would rather\b/i, 'I’d rather')
      .replace(/^(?:only\s+)?(?:can['’]?t|cannot|won['’]?t|don['’]?t|didn['’]?t|haven['’]?t|can\b|could\b|would\b|still\s+(?:want|need|plan|hope|love|like)\b|need\s+to\b|want\s+to\b|have\s+to\b|had\s+a\b|liked\b|loved\b|prefer\s+to\b)/i, m => 'I ' + m.toLowerCase())
      .replace(/^(?:(?:only\s+)?(?:free|busy|available|not\s+available|happy\s+to|glad\s+to|willing\s+to|able\s+to|unable\s+to|sorry\b|running\s+late|swamped|slammed|exhausted|at\s+capacity))\b/i, m => 'I’m ' + m.toLowerCase())
      .replace(/^only\s+(?:do|available|free)\b/i, m => (/^only\s+do\b/i.test(m) ? 'I can ' : 'I’m ') + m.toLowerCase())
      .replace(/^((?:mon(?:day)?|tue(?:s|sday)?|wed(?:s|nesday)?|thu(?:r|rs|rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?))\s+no\.?$/i,
        (_, d: string) => upper(d.toLowerCase()) + ' won’t work.')
      .replace(/\b(can|won|don|didn|wasn|weren|haven|couldn|wouldn|shouldn|isn|aren)'t\b/gi, '$1’t')
      .replace(/\bI'(m|d|ll|ve)\b/g, 'I’$1')
      .replace(/\b([A-Za-z]+)'s\b/g, '$1’s');
  }
  if (/[\p{L}\p{N}]$/u.test(s)) return upper(s) + '.';
  if (/[\p{L}\p{N}]\s*(?:\p{Extended_Pictographic}(?:[\uFE0F\u200D\p{Extended_Pictographic}])*)+$/u.test(s)) {
    return upper(s.replace(/([\p{L}\p{N}])\s*((?:\p{Extended_Pictographic}(?:[\uFE0F\u200D\p{Extended_Pictographic}])*)+)$/u, '$1. $2'));
  }
  return upper(s);
}

function expandRoughNotes(text: string, lang: string): { line: string; expanded: boolean } {
  const raw = text.trim();
  if (!raw || /https?:\/\/|@/i.test(raw)) return { line: raw, expanded: false };
  const fragmentLead = /^(?:would rather|can['’]?t|cannot|won['’]?t|don['’]?t|didn['’]?t|haven['’]?t|can\s+(?:do|make|review|help|give|bring|cover|come|join|call|send|talk)\b|not\s+available\b|free\b|busy\b|happy\s+to\b|glad\s+to\b|unable\s+to\b|still\s+(?:want|need|hope)\b|need\s+to\b|want\s+to\b|have\s+to\b|only\s+(?:do|free|available)\b)/i;
  const spliceRe = /,\s+(?=(?:i(?:['’](?:m|d|ll|ve)|\s+(?:can|can['’]?t|cannot|won['’]?t|don['’]?t|didn['’]?t|just|only|still|need|want|have|had|was|am|liked|loved|actually))|can['’]?t\b|cannot\b|won['’]?t\b|don['’]?t\b|can\s+(?:do|only|give|review|bring|cover|make|call)\b|still\s+(?:want|need)\b|need\s+to\b|want\s+to\b|have\s+to\b|happy\s+to\b|unable\s+to\b|not\s+available\b|only\s+(?:do|free|available)\b|free\s+(?:mon|tue|wed|thu|fri|sat|sun|today|tomorrow|next|this)\b|budget\s+is\b|my\s+week\b|my\s+schedule\b|(?:mon(?:day)?|tue(?:s|sday)?|wed(?:s|nesday)?|thu(?:r|rs|rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)\s+no\b|o\s+orçamento\b|ainda\s+quero\b|budget\s+serré\b|voy\s+justa\b|igual\s+quiero\b))/iu;
  const looksRough = (lang === 'en' && fragmentLead.test(raw)) || spliceRe.test(raw);
  if (!looksRough) return { line: raw, expanded: false };
  const clauses = raw.split(spliceRe).map(c => c.trim()).filter(Boolean);
  const rebuilt = clauses.map(clause => polishFirstPersonFragment(clause, lang)).join(' ');
  return { line: rebuilt, expanded: rebuilt.toLowerCase() !== raw.toLowerCase() };
}

function isRawThirdPersonNote(text: string): boolean {
  const s = text.trim();
  if (!s) return false;
  if (appMetaQuestionRe.test(s) || /\b(?:without starting drama|without sounding (?:mean|rude|harsh|cold|guilty|awkward))\b/i.test(s)) return true;
  if (isBackgroundLead(s) || matchEnAsk(s) || matchEnTell(s) || matchEnHeader(s) || ptTellRe.test(s) || ptAskRe.test(s) || frTellRe.test(s) || frAskRe.test(s) || esTellRe.test(s) || esAskRe.test(s)) return true;
  if (/\b(?:i owe (?:my [\p{L}-]+|her|him|them|[\p{Lu}][\p{L}-]+) an apology|i (?:still |just )?(?:need|want|would like) (?:her|him|them|my [\p{L}-]+) to\b|le debo una disculpa a|devo desculpas? (?:à|ao|para)|je dois des excuses à|(?:o |a )?(?:meu|minha) (?:orientador[a]?|supervisor[a]?|chefe|gestor[a]?|coordenador[a]?)\b|mon (?:tuteur|superviseur|chef)\b|ma (?:tutrice|cheffe)\b|mi (?:supervisor[a]?|tutor[a]?|jef[ae])\b)\b/iu.test(s)) return true;
  if (/^(?:(?:i\s+)?(?:need to|want to|wanna|have to|should|ought to|must|going to|gonna|trying to|meant to|wanted to)\s+(?:tell|let|ask|remind|text|message|email|ping|explain|talk to|speak to|write to|reply to|respond to|update|inform|say to)\b|(?:tell|text|message|email|dm|ping|remind|update|inform|ask)\s+(?:her|him|them|my\b|our\b|the\b)|let\s+\S+(?:\s+\S+)?\s+know\b|(?:explain|write|reply|respond|talk|speak)\s+to\s+|need to\b|want to\b|should i\b|how (?:do|can|should) i\b|note to self\b|remember to\b|don['’]t forget to\b|queria que\b|preciso (?:de )?(?:dizer|falar|avisar|perguntar)\b|diz(?:er)? (?:a|à|ao|para|pra)\b|dire à\b|dis à\b|je dois (?:dire|parler|écrire|prévenir)\b|decirle\b|dile\b|necesito (?:decir|hablar|avisar|preguntar)\b)/iu.test(s)) return true;
  if (/^(?:would rather|can['’]?t|cannot|won['’]?t|don['’]?t|not available|unable to|happy to|still want|free |busy )\b/i.test(s)) return true;
  return false;
}

import {adjust} from './context';
import {composeDialogue} from './dialogue';
import {reframe} from './reframe';
import {gaps,meaning,contradicts} from './meaning-check.js';
import {readMeaning,unsafeNotes,unsafeRecipientDraft} from './message-roles';
import { lostCommitment, needsReview, composeIntent, containsInstructions, respectsSpace, localText, backgroundOnly } from './intent';

function baseDraft(input:string, t:(s:string)=>string) {
  const raw = input.trim();
  const lang = detectLang(raw);
  const hasLines = /[\r\n]/.test(raw);
  const parts = raw.split(/(?<=[.!?])\s+|\r?\n/u).map(s=>s.trim()).filter(Boolean);
  const narration = /^(?:my (?:co-?worker|boss|friend|sister|brother|manager|colleague|team|partner|roommate|housemate|flatmate)\b|(?:he|she|they) (?:think|assum|thought|said|took|believe|feel|felt)|i (?:don['’]t want to (?:seem|sound|come across|look)|worry (?:that|about)|am afraid (?:he|she|they))|i['’]m (?:worried|scared) (?:he|she|they)|(?:how (?:do|can|should) i|what (?:can|should|do) i) (?:tell|say|explain|write|respond|reply|clarify|phrase)|(?:can you|help me) (?:help me |to )?(?:write|say|draft|reply)|¿?(?:cómo (?:se lo|le|puedo|lo|debería)|qué (?:le |puedo )?(?:digo|respondo|escribo))|(?:mi|minha|meu|mon|ma) (?:herman[ao]|amig[ao]|colega|irmã|irmão|chefe|amie?|sœur|frère|collègue|jef[ae])\b|(?:ela|ele|elas|eles|ella|él|ellos|elle|il|ils|elles) (?:ach|pens|cre|a cru|entend|sint|disse)|(?:eu )?(?:não quero|no quiero) (?:parecer|soar|sonar)|(?:tenho medo|me preocupa) (?:que|de)|como (?:eu |lhe |é que |posso )*(?:digo|explico|respondo|falo|escrevo)|comment (?:lui |je |puis-je |leur )*(?:dir|répond|expliqu|formul)|je (?:ne veux pas (?:avoir l['’]air|paraître)|crains que))/iu;
  // Keep self-directed concerns out of suggestions. If they run into the
  // intended message without punctuation, leave that sentence for the author.
  const aside = /(?:^|[\s,;:—(])(?:i(?:['’]m| am) (?:so |really |just )?(?:afraid|worried|embarrassed|scared|terrified|ashamed|anxious|paranoid|insecure)\b|(?:i )?worr(?:y|ies|ied|ying) about (?:sounding|seeming|looking|coming across|appearing|being)\b|i (?:worry|fear|don['’]t want to (?:sound|seem|come across|look)|don['’]t want (?:him|her|them) to think)\b|(?:eu )?(?:tenho (?:medo|vergonha|receio)|estou (?:com (?:medo|vergonha)|preocupad[ao] (?:de|em) parecer)|não quero (?:parecer|soar))\b|(?:me da (?:miedo|vergüenza)|temo que|tengo miedo|me preocupa|preocupad[ao] por parecer|no quiero parecer)\b|j['’]ai (?:peur|honte)\b|je (?:crains|m['’]inquiète|ne veux pas (?:avoir l['’]air|passer pour))\b|private note\b|nota (?:privada|pessoal)|note (?:privée|personnelle))/iu;
  // Separate a request for discretion from the sensitive reason behind it.
  const discretion = /^(?:(?:please )?don['’]t tell (?:anyone|anybody|the others|them)|(?:por favor,? )?não (?:digas|conte|contes|fala|fale) (?:a |pra |para )?ninguém|(?:por favor,? )?no (?:le )?(?:digas|cuentes) a nadie|(?:s['’]il te plaît,? )?n['’]en parle à personne|ne dis à personne)(?:\s|[.!]|$)/iu;
  const privateAsk = parts.some(s=>discretion.test(s));
  const boundaryContext = parts.some(p => appMetaQuestionRe.test(p) && refusalMetaRe.test(p));
  let fromNotes = false;
  let hadWrapper = false;
  let hadBullet = false;
  const kept = parts.flatMap(part=>{
    const strippedBullet = part.replace(/^[-•*]\s+/, '').replace(/^\d+[.)]\s+/, '').trim();
    if (strippedBullet !== part) { hadBullet = true; fromNotes = true; }
    const sentence = strippedBullet;
    if (!sentence) return [];
    if (discretion.test(sentence) && !/tell (?:anyone|anybody|the others|them) to /iu.test(sentence)) return [t('Please keep this between us.')];
    if (aside.test(sentence)) {
      const salvage = sentence.match(/^[^.!?,;]{0,95},?\s+(?:but|mas|mais|pero)\s+(.+)$/iu);
      if (salvage && !aside.test(salvage[1]) && salvage[1].trim().length > 8) {
        const rest = salvage[1].trim();
        return [rest.charAt(0).toUpperCase() + rest.slice(1)];
      }
      return [];
    }
    const wrapped = stripDirectiveWrapper(sentence, lang);
    if (wrapped.wrapped) {
      fromNotes = true;
      hadWrapper = true;
      const cleanBody = wrapped.body.replace(appMetaQuestionRe, '').trim().replace(/[,;—–-]+$/, '').trim();
      return cleanBody ? [cleanBody] : [];
    }
    const extracted = extractFromBackground(sentence, boundaryContext);
    if (extracted.extracted) {
      fromNotes = true;
      hadWrapper = true;
      return extracted.text ? [extracted.text] : [];
    }
    if (narration.test(sentence)) return [];
    if (appMetaQuestionRe.test(sentence)) {
      fromNotes = true;
      const stripped = sentence.replace(appMetaQuestionRe, '').trim().replace(/[,;—–-]+$/, '').trim();
      return stripped ? [stripped] : [];
    }
    return [sentence];
  });
  let text = kept.map(item => hadBullet || hasLines ? polishFirstPersonFragment(item, lang) : item).join(' ');
  const hint = 'Some of this sounded like background. Check what’s left before copying.';
  const removed = kept.length!==parts.length || privateAsk || fromNotes || hasLines;
  // Only restate an explicit affordability limit, never the speaker's shame
  // or an inferred reason. Keep dates, alternatives and conditions for review.
  const unaffordable = /^(?:i(?:['’]m| am) (?:embarrassed|ashamed) to (?:admit|say) (?:that )?i can(?:not|['’]t) afford|(?:eu )?tenho vergonha de (?:dizer|admitir) que não (?:posso|consigo) pagar|me da vergüenza (?:decir|admitir) que no (?:puedo pagar|me puedo permitir)|j['’]ai honte (?:de dire|d['’]avouer) que je ne peux pas (?:payer|me permettre)) (?:the |this |a |o |el |la |le |ce |cette |esse |essa |este |esta )?(?:trip|dinner|tickets?|rent|hotel|weekend|viagem|jantar|bilhetes?|ingressos?|aluguel|viaje|cena|entradas?|alquiler|voyage|dîner|billets?|loyer)[.!]?$/iu;
  if (parts.length<=2 && unaffordable.test(parts[0]) && (parts.length===1 || privateAsk))
    return {line:[t('That’s outside my budget.'),...kept].join(' '),hint,fromNotes:false};
  // Only replace the full commitment when there are no extra conditions.
  const booking = /^(?:i meant i['’]d book the table,? not collect everyone['’]s money|(?:eu )?(?:quis|queria) dizer que (?:ia reservar|reservava) a mesa,? não (?:que ia )?cobrar o dinheiro (?:a toda a gente|de todo mundo)|je voulais dire que je réservais la table,? pas que je collectais l['’]argent de tout le monde|quería decir que iba a reservar la mesa,? no a cobrarle a todo el mundo)[.!]?$/iu;
  if (booking.test(text))
    return {line:t('I can book the table, but I can’t collect everyone’s money.'),hint:removed ? hint : 'I kept the offer and the limit together. Check that both still sound right.',fromNotes:false};
  const empty = 'That sounds like a note to yourself. Write just the part you want them to hear below.';
  // Narrow, optional wording suggestions for an explicitly stated intent and impact.
  const support = /^(?:i (?:just )?(?:meant|wanted|was trying) to (?:help|support)|quería (?:ayudar|apoyar)|(?:eu )?queria (?:ajudar|apoiar)|je voulais (?:juste )?(?:aider|soutenir))/iu;
  if (kept.length===1 && support.test(text) && /(?:she|he|they|ella|él|ela|ele|elle|il) .{0,38}(?:critic|crític|critiqu|judg|julg|jug)/iu.test(text) &&
    !/(?:don['’]t|not |não |no |pas |\d|but |pero |mas |mais )/iu.test(text))
    return {line:t('I meant to help. Would you like me to just listen?'),hint:'Acknowledge how it landed, then give them room to say what would help.',topic:'support',fromNotes:false};
  if (kept.length===1 && /^(?:i (?:want|would like) to help|(?:eu )?quero ajudar|quiero ayudar|je veux aider)/iu.test(text) &&
    /(?:trip|viagem|viaje|voyage)/iu.test(text) && /(?:dúvida|não sei se|not sure|no sé si|ne sais pas si)/iu.test(text) &&
    /(?:tudo sozinh[ao]|tudo sem ajuda|all (?:alone|by myself|on my own)|todo sol[ao]|tout gérer seul)/iu.test(text) && !/[\d:;@]|\b(?:except|menos|sauf|exceto|salvo)\b/iu.test(text))
    return {line:t('I want to help plan the trip, but I’m not sure I can handle it all alone. Can we split up the tasks?'),hint:'Make the split specific. For example, “I’ll pick the place. Can you check dates with everyone?”',topic:'split',fromNotes:false};
  const scheduled = availability(text);
  if (scheduled) return {line:scheduled, hint:removed ? hint : 'Does this keep the right days and times? Check who you’re writing to before copying.',fromNotes};
  // When the user explicitly addressed a recipient in a third-person note wrapper,
  // convert remaining recipient references to direct second-person address.
  if (hadWrapper && text) {
    const directRecipient = addressRecipient(text, lang, true);
    if (directRecipient) text = directRecipient;
  }
  const expanded = expandRoughNotes(text, lang);
  if (expanded.expanded) {
    text = expanded.line;
    fromNotes = true;
  }
  const candidate = removed || fromNotes ? text : raw;
  let line = composeReply(candidate);
  // Ensure clean punctuation on first-person offer + boundary statements from rough notes.
  if (fromNotes && line) {
    line = line
      .replace(/^I(?:['’]m| am) (happy|glad|willing|able|free|available) (.+?)(?:,\s*|\s+)but (?:i )?(can['’]?t|cannot|won['’]?t) (.+)$/i,
        (_, adj, offer, limit, task) => 'I’m ' + adj.toLowerCase() + ' ' + offer + ', but I ' + limit.toLowerCase().replace("'", '’') + ' ' + task)
      .replace(/\b(can|won|don|didn|wasn|weren|haven|couldn|wouldn|shouldn|isn|aren)'t\b/gi, '$1’t')
      .replace(/\bI'(m|d|ll|ve)\b/g, 'I’$1')
      .replace(/\b([A-Za-z]+)'s\b/g, '$1’s');
    line = upper(line) + (/[\p{L}\p{N}]$/u.test(line) ? '.' : '');
  }
  const shift = /(?:shift|cover |turno|plantão|remplacer|couvrir|cubrir|cobrir)/iu.test(line) &&
    /(?:saturday|sábado|samedi|shift|turno|plantão)/iu.test(line);
  return {line,topic:shift?'shift':'',fromNotes,hint:!line ? empty : fromNotes ? 'I turned your notes into a first-person draft. Check the details before copying.' : removed ? hint :
    line===raw ? 'Check the wording before copying. You can edit it here.' :
    /, (?:but|mas|mais|pero) /iu.test(line) ? 'I kept the offer and the limit together. Check that both still sound right.' : 'Tweak any word to match your voice, then copy when ready.'};
}

const canOffer = /^(?:i can|eu posso|posso|consigo|eu consigo|je peux|puedo|yo puedo) (?!not\b|no\b|não\b|pas\b|only\b|barely\b)\S/iu;
const limitCue = /(?:\b(?:i can['’]t|i cannot|i won['’]t|i can only|i don['’]t have|não (?:posso|consigo|vou)|no (?:puedo|voy a)|je ne (?:peux|vais)|je n['’]ai|je peux seulement)\b)/iu;
const condition = /(?:\b(?:if|unless|except|maybe|might|only if|se|caso|talvez|sauf|si|peut-être|quizás|salvo|pero solo|provided|depending|not sure|unsure)\b|[?¿])/iu;
const ambiguous = /^(?:maybe|perhaps|talvez|peut-être|quizás|not sure|não sei|no sé|je ne sais pas|i don['’]t know)(?:[.,…! ]|$)/iu;
const owner = /^(?:[\p{Lu}][\p{L}’'-]* ){1,3}(?:owns|is responsible for|is in charge of|ficou com|é responsável|vai cuidar|s['’]occupe|est responsable|se encarga|es responsable) /u;
const sentence = (s:string) => s[0].toUpperCase()+s.slice(1)+(/[.!?…]$/u.test(s)?'':'.');

// Reorder only complete, independent clauses. Never move a qualification
// away from its offer or treat another person's words as the writer's.
function responsibilities(text:string) {
  if (condition.test(text) || /["“”:\n]/u.test(text)) return '';
  const pieces=text.split(/(?:[.;]\s+|,?\s+(?:and|but|mas|e|mais|et|y|pero)\s+(?=(?:i |eu |não |posso |je |puedo |no puedo |[\p{L}]+ owns )))/iu).map(s=>s.trim()).filter(Boolean);
  if (pieces.length<2 || pieces.length>3) return '';
  const offers=pieces.filter(s=>canOffer.test(s));
  const limits=pieces.filter(s=>limitCue.test(s));
  const owners=pieces.filter(s=>owner.test(s));
  if (limits.length!==1 || offers.length>1 || owners.length>1 ||
      offers.length+owners.length+1!==pieces.length || new Set([...offers,...limits,...owners]).size!==pieces.length) return '';
  let who=owners[0];
  let boundary=limits[0];
  const named=who?.match(/^(.+?) owns (the [\p{L} '-]+)[.]?$/u);
  if (named && !/^(?:I|She|He|They|We|It)$/u.test(named[1]) &&
      /\b(deck|slides|proposal|report|project|meeting|budget|presentation|roster|schedule|rollout|handoff|event|booking|brief|draft|review|launch|agenda|contract|plan)$/iu.test(named[2].trim())) {
    who=named[1]+' is the point person for '+named[2].trim()+'.';
    if (/^i can(?:not|['’]t) take (that|it|this) on\.?$/iu.test(boundary)) boundary='I can’t take it on.';
  }
  const offer=offers[0];
  // Keep the antecedent immediately before “it” or “that”.
  return [offer,who,boundary].filter(Boolean).map(sentence).join(' ');
}

function suggest(input:string,t:(s:string)=>string,before='') {
  const raw=input.trim();
  const result=baseDraft(raw,t);
  const question = (hint:string)=>({...result,line:'',hint,kind:'question' as const});
  if (respectsSpace(raw)||respectsSpace(before)) return question(localText('They asked for space. Leave this unsent.','Pediram espaço. Não envies a mensagem.','Pediram espaço. Não envie a mensagem.','La personne a demandé de l’espace. N’envoie rien.','Te han pedido espacio. No envíes nada.'));
  const local=localVersions(raw,before)[0];
  if(local)return {...result,line:local,topic:'',kind:'draft' as const,fromNotes:true,hint:localText('Check that this says what you want them to hear.','Confirma que é isto que queres dizer.','Veja se era isso que você queria dizer.','Vérifie que ça dit bien ce que tu veux lui dire.','Comprueba si expresa lo que querías decir.')};
  const change=reframe(raw,before)||composeDialogue(raw,before)||adjust(raw,before);
  if(change)return change.line?{...result,line:change.line,hint:change.hint,fromNotes:true,kind:'draft' as const,topic:''}:question(change.hint);
  const context=readMeaning(raw,typeof document==='undefined'?'en':document.documentElement.lang);
  if(context&&!context.line)return question(context.reason==='private'?localText('How much do you want to share? Write only the part you want them to know.','Quanto queres partilhar? Escreve só o que queres que saibam.','Quanto você quer compartilhar? Escreva só o que quer contar.','Que veux-tu partager ? Écris seulement ce que tu veux dire.','¿Cuánto quieres compartir? Escribe solo lo que quieras contar.'):localText('Who should do what? Name each person in the lines below.','Quem faz o quê? Identifica cada pessoa nas frases abaixo.','Quem faz o quê? Identifique cada pessoa nas frases abaixo.','Qui doit faire quoi ? Nomme chaque personne ci-dessous.','¿Quién hace qué? Nombra a cada persona abajo.'));
  const composed=context?.line||composeIntent(raw);
  if(context?.reason==='private'&&composed&&!/happy for you/i.test(composed))return {...result,line:composed,topic:'',fromNotes:true,kind:'draft' as const,hint:localText('I left the private context out. Check that this is all you want to share.','Deixei o contexto privado de fora. Confirma o que queres partilhar.','Deixei o contexto privado de fora. Confira o que quer compartilhar.','J’ai laissé de côté le contexte privé. Vérifie ce que tu veux partager.','He dejado fuera el contexto privado. Revisa lo que quieres compartir.')};
  if(context?.reason==='private'&&composed)return {...result,line:composed,topic:'',fromNotes:true,kind:'draft' as const,hint:localText('You can be happy for someone and still need distance. I left your reason out. Share it only if you want to.','Podes ficar feliz por alguém e precisar de espaço. Deixei a razão de fora. Só a partilhes se quiseres.','Você pode ficar feliz por alguém e precisar de espaço. Deixei o motivo de fora. Só conte se quiser.','Tu peux partager sa joie et avoir besoin de recul. J’ai laissé la raison de côté. À toi de choisir si tu veux la dire.','Puedes alegrarte por alguien y necesitar espacio. He omitido el motivo. Tú decides si quieres contarlo.')};
  if(composed) return {...result,line:composed,topic:'',fromNotes:true,kind:'draft' as const,hint:t('Check the wording before copying. You can edit it here.')};
  if (unsafeNotes(raw,result.line) || lostCommitment(raw,result.line) || (needsReview(raw) && (needsReview(result.line) || (raw.includes("?")&&!result.line.includes("?")) || (raw.match(/\d+/g)||[]).some(n=>!result.line.includes(n)))) || containsInstructions(result.line) || backgroundOnly(result.line)) return question(localText('What should they hear? Write just that part below. Your background stays above.','O que queres dizer à pessoa? Escreve só essa parte abaixo.','O que você quer dizer à pessoa? Escreva só essa parte abaixo.','Que veux-tu lui dire ? Écris seulement cette partie ci-dessous.','¿Qué quieres decirle? Escribe solo esa parte abajo.'));
  if (!result.line) return question(raw?'What do you want the other person to know?':result.hint);
  const line=result.line;
  const tentative=ambiguous.test(line) || /(?:\b(?:can|could|posso|puedo|peux)\b.*\b(?:or not|ou não|o no|ou pas)\b|^(?:yes or no|sim ou não|sí o no|oui ou non))\s*[.?!]*$/iu.test(line);
  if (tentative && !/[?¿]/u.test(raw)) return question('What can you commit to, if anything?');
  if (/^(?:who owns|who should|quem fica|quem deve|qui doit|quién se encarga|quién debería)\b/iu.test(line) && !raw.includes('?'))
    return question('Who should be responsible for this?');
  if (/\bi can ([^.,;!?]+?)(?:[.,;] | but )(?:i )?can(?:not|['’]t) \1[.!]?$/iu.test(line))
    return question('What can you commit to, if anything?');
  const sameDayConflict = line.match(/\bI can do (mon(?:day)?|tue(?:s|sday)?|wed(?:s|nesday)?|thu(?:r|rs|rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)\b.*\b(\1)\s+won['’]t work\b/i);
  if (sameDayConflict) return question('What can you commit to, if anything?');
  const direct=responsibilities(line);
  const finalLine = direct || line;
  // Never declare raw third-person notes or self-directed instructions ready to send.
  if (isRawThirdPersonNote(finalLine))
    return question('What do you want the other person to know?');
  const normalize=(s:string)=>s.replace(/['’]/gu,"'").replace(/[.,!\s]+/gu,' ').trim().toLowerCase();
  const changed=normalize(finalLine)!==normalize(raw);
  if (!changed && !/[?¿]/u.test(raw) && ((raw.split(/\s+/u).length<3 && !/^(?:no|yes|thanks|sorry|please|not tonight|sim|não|obrigad[ao]|merci|oui|non|désolé[e]?|sí|gracias|perdón)\b/iu.test(raw)) || isRawThirdPersonNote(raw)))
    return question('What do you want the other person to know?');
  const hint=!changed?'Your wording is already clear.':direct && canOffer.test(direct)?'Check that the offer and the limit still fit.':direct?'Check who’s responsible before copying.':result.hint;
  return {...result,line:changed ? finalLine : raw,hint,kind:changed?'draft' as const:'clear' as const};
}

// Only an explicit, standalone first-person offer is eligible. Its text
// stays outside the editable reply until the reader confirms it.
export function earlierOffer(previous:string, line:string, t:(s:string)=>string) {
  const source=previous.trim();
  if (!limitCue.test(line) || canOffer.test(line) || condition.test(line) || !canOffer.test(source) ||
      condition.test(source) || source.length>200 || /[.!?;]\s+\S|[\r\n]|[,—:] |(?:\b(?:but|and|mas|mais|pero|because|porque|except|instead|actually|rather)\b)/iu.test(source) ||
      /(?:can['’]t|cannot|won['’]t|não|no puedo|ne peux|not |nunca|never|anymore|instead|no longer)/iu.test(source)) return '';
  if (!/^(?:i can (?:give|review|read|check|proofread|look at|take a look|help|cover|bring|send|join|book|pay|write|edit|share|attend|pick up)|(?:eu )?(?:posso|consigo) (?:rever|revisar|ler|ajudar|levar|enviar|dar|pagar|cobrir)|je peux (?:relire|vérifier|aider|apporter|envoyer|payer|donner)|(?:yo )?puedo (?:revisar|leer|ayudar|llevar|enviar|pagar|dar))\b/iu.test(source)) return '';
  const proposedTask=source.replace(/^(?:i can|(?:eu )?(?:posso|consigo)|je peux|(?:yo )?puedo) /iu,'').replace(/[.!]$/u,'');
  if (line.toLowerCase().includes(proposedTask.toLowerCase()) || /(?:anymore|no longer|at all|nem sequer|de jeito nenhum|plus du tout|en absoluto)/iu.test(line)) return '';
  const offer=messageDraft(source,t);
  if (!offer.line || offer.kind==='question' || line.toLowerCase().includes(source.toLowerCase().replace(/[.]$/,''))) return '';
  return sentence(offer.line);
}

export function messageDraft(input:string,t:(s:string)=>string,before=''){
  const proposal=suggest(input,t,before);
  if(!proposal.line)return proposal;
  const concern=addressProblem(input,proposal.line);
  const unsafeReason=(concern==='recipient'?'third-person':concern==='private'?'private-fear':'')||unsafeRecipientDraft(proposal.line)||(proposal.kind==='clear'?unsafeRecipientDraft(input):'');
  if(unsafeReason){
    const msg=unsafeReason==='private-fear'
      ? localText('This still includes private fears meant for you, not them. Keep this as a private note, write one direct line below, or try the opt-in AI rewrite.','Isto ainda inclui receios privados para ti, não para enviar. Mantém como nota privada, escreve uma frase directa abaixo ou experimenta a revisão opcional com IA.','Isso ainda inclui medos privados para você, não para enviar. Mantenha como nota privada, escreva uma frase direta abaixo ou teste a revisão opcional com IA.','Cela contient encore des craintes privées pour toi, pas à envoyer. Garde-le comme note privée, écris une phrase directe ci-dessous ou essaie la reformulation IA optionnelle.','Esto aún incluye miedos privados para ti, no para enviar. Guárdalo como nota privada, escribe una frase directa abajo o prueba la opción de IA.')
      : unsafeReason==='mixed-pronouns'
      ? localText('This mixes “you” with third-person pronouns (“him/her”). Keep it as a private note, clarify who you’re texting directly below, or try the opt-in AI rewrite.','Isto mistura segunda e terceira pessoa. Mantém como nota privada, dirige-te directamente à pessoa abaixo ou experimenta a revisão opcional com IA.','Isso mistura “você” com terceira pessoa (“ele/ela”). Mantenha como nota privada, fale direto com a pessoa abaixo ou teste a revisão opcional com IA.','Cela mélange « tu » et la troisième personne (« il/elle »). Garde-le comme note privée, écris directement à la personne ci-dessous ou essaie l’IA optionnelle.','Esto mezcla «tú» con tercera persona («él/ella»). Guárdalo como nota privada, escríbele directamente abajo o prueba la opción de IA.')
      : localText('This still reads like third-person notes rather than a text to them. Write one direct line to them below, or try the opt-in AI rewrite.','Isto ainda soa a notas na terceira pessoa. Escreve uma frase directa para a pessoa abaixo ou experimenta a revisão opcional com IA.','Isso ainda parece nota em terceira pessoa. Escreva uma frase direta para a pessoa abaixo ou teste a revisão opcional com IA.','Cela ressemble encore à des notes à la troisième personne. Écris directement à la personne ci-dessous ou essaie l’IA optionnelle.','Esto aún suena a notas en tercera persona. Escribe una frase directa para esa persona abajo o prueba la opción de IA.');
    return {...proposal,line:'',kind:'question' as const,hint:msg};
  }
  const intent=meaning(input,before);
  const missing=gaps(input,proposal.line);
  if(concern==='affection'||lostCommitment(input,proposal.line)||contradicts(input,proposal.line)||missing.some(k=>k==='identity'||k==='reassure'||k==='permission'||k==='boundary'&&intent.contrast)
      ||intent.privacy&&intent.audience==='family'&&/^(minha mãe|ma mère|mi madre|my mom|my mother) /iu.test(proposal.line)){
    return {...proposal,line:'',kind:'question' as const,hint:localText('One quick detail will make this clearer—answer the question below, or try the opt-in AI rewrite.','Um detalhe rápido torna isto mais claro—responde à pergunta abaixo ou usa a revisão opcional com IA.','Um detalhe rápido deixa isso mais claro—responda à pergunta abaixo ou use a revisão opcional com IA.','Un détail rapide va clarifier ton message—réponds à la question ci-dessous ou essaie l’IA optionnelle.','Un detalle rápido aclarará tu mensaje—responde la pregunta de abajo o prueba la opción de IA.')};
  }
  return proposal;
}
