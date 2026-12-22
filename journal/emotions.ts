// Local edits for two thoughts in one text. Never infer why somebody reacted,
// whether a family relationship is safe, or what a reader is willing to do.
export function separateThoughts(raw: string) {
  if (/https?:\/\/|@|[\r\n]/.test(raw)) return raw;
  const english = /\b(?:i|you|the|my|her|his|we|they|our|your)\b/i.test(raw);
  const s = raw
    .replace(/^que (sí (?:quiero|puedo|voy|necesito)\b)/i,'$1')
    .replace(/([^.!?,]) pero (me sentí |me dolió |me quedé )/gi,(_,last,next)=>last+'. '+capital(next))
    .replace(/([^.!?,]) (j['’]avais (?:plus|pas|peur|besoin) |je t['’]en veux pas |je voulais juste |j['’]étais en |je me suis senti)/gi,
      (_,last,next)=>last+'. '+capital(next))
    .replace(/([^.!?,]) mais (putain |franchement |sérieux )/gi,(_,last,next)=>last+'. '+capital(next))
    .replace(/^tou /i,'Estou ')
    .replace(/\bctg\b/gi,'contigo')
    .replace(/\bgira discos\b/gi,'gira-discos')
    .replace(/ pá n (quero|posso|tenho|vou|sei)\b/gi,', pá. Não $1')
    .replace(/\bfingir q /gi,'fingir que ')
    .replace(/([^.,!?]) só fiquei meio (mal|triste) /gi,'$1. Fiquei meio $2 ')
    .replace(/([^.,!?]) só (fiquei |senti |gostava |queria )/gi,(_,last,next)=>last+'. Só '+next)
    .replace(/\b(só|eu|mas|e|ainda) n (quero|aguento|consigo|vou|sei|tô|estou)\b/gi,'$1 não $2')
    .replace(/\bhj\b/gi,'hoje')
    .replace(/([^.!?,]) sim só /gi,'$1, sim. Só ')
    .replace(/([^.!?,]) e (fiquei sem jeito|tive medo|não soube|não sabia)/gi,(_,last,next)=>last+'. '+capital(next))
    .replace(/\b(dad|mum|mom|gran|grandma|grandpa|sunday|saturdays?|sundays?)\b/gi,
      (word, _match, offset, value) => !english || /(?:\bmy|\byour|\ba|\bhis|\bher) $/i.test(value.slice(0, offset)) && !/day/i.test(word) ? word : capital(word))
    .replace(/([^.,!?]) but i (do |don['’]t |won['’]t |need |feel |still |want )/gi, '$1. I $2')
    .replace(/,? e (não te quero |não quero |não posso )/gi,(_,part)=>'. '+capital(part))
    .replace(/([^.,!?]) mas (ainda |só |preciso |não aguento |não estou |não tô )/gi,(_,last,part)=>last+'. '+capital(part))
    .replace(/ e pronto (?:tb|também) me (custou|doeu) /gi,'. Também me $1 ')
    .replace(/(depuis (?:ma|ta|sa|la|mon|ton|son|le) [\p{L}’-]+(?: couche)?) (les [^.!?,]+) j[’']y arrive pas trop/giu,'$1, j’ai du mal avec $2')
    .replace(/, achei que /gi,'. Achei que ')
    .replace(/^(ma|mamá|papá|amiga|amor) (sí |quiero |no )/i,'$1, $2')
    .replace(/,? pero (con |ya |no puedo |me duele |me da |no estoy )/gi,(_,part)=>'. '+capital(part))
    .replace(/, o sea (puedo |podemos |quiero |necesito )/gi,(_,part)=>'. '+capital(part))
    .replace(/, tampoco /gi,'. Tampoco ')
    .replace(/ y (perdón por )/gi,'. Perdón por ')
    .replace(/([^.,!?]) es que (sigo |estoy |me cuesta )/gi,(_,last,part)=>last+'. '+capital(part))
    .replace(/([.!?] )?(can we|could we|would you|could you|can you|should we|do you want to)\s+([^.!?]+)[.]?$/i,
      (all, prefix, ask, rest, offset) => prefix || offset === 0 ? (prefix || '') + capital(ask)+' '+rest.trim()+'?' : all)
    .replace(/\btil we\b/gi,'until we')
    .replace(/\b(q|que) vc\b/gi,'que você')
    .replace(/\bvc\b/gi,'você')
    .replace(/\b(sei|quero|queria|acho|fingir|espero|prefiro|medo de) q /gi,'$1 que ')
    .replace(/\bque você (desconvida|convida|fala|conta|muda|cancela)\b/gi, (all,verb,offset,text) =>
      /quero $/i.test(text.slice(0,offset)) ? 'que você '+verb.slice(0,-1)+'e' : all)
    .replace(/^(amig[ao]|mãe|amor) (?=quero |eu |não |preciso |sei )/i,'$1, ')
    .replace(/([^.,!?]) (só (?:queria|não|preciso|quero) |mas (?:doeu|eu |preciso |me |ainda |tô |quero ))/gi,(_,last,part)=>last+'. '+capital(part.replace(/^mas /i,'')))
    .replace(/([^.,!?]) e (não quero que |preciso que )/gi,(_,last,part)=>last+'. '+capital(part))
    .replace(/([^.,!?]) (mais (?:si |depuis |moi |ça |j['’]|quand ))/gi,(_,last,part)=>last+'. '+capital(part.replace(/^mais /i,'')))
    .replace(/([^.,!?]) (?:et )?(j['’]aurais (?:pas|jamais) dû |je n['’]aurais pas dû )/gi,(_,last,part)=>last+'. '+capital(part))
    .replace(/\b(moi|toi) ça /gi,'$1, ça ')
    .replace(/\b(si (?:papa|maman|tu viens|elle vient|il vient)(?: vient)?) (je |j['’])/gi,'$1, $2')
    .replace(/\b(contente?|heureuse?|fier|fière) pour (toi|vous) vraiment\b/gi,'vraiment $1 pour $2')
    .replace(/([.!?] )(?:i |I )/g,'$1I ');
  if (s === raw) return raw;
  return capital(s)+(/[\p{L}\p{N}]$/u.test(s)?'.':'');
}
function capital(s:string) {return s.charAt(0).toUpperCase()+s.slice(1);}

export function needsCare(s: string) {
  return /(?:\b(?:hurt|jealous|grie\w+|heartbroken|ashamed|afraid|scared|betray\w*|upset|privacy|lied|lie|lying|permission|consent|pressur\w*|regret|sorry|apolog\w*|injust\w*|doeu|mentir|magoad\w*|vergonha|triste|medo|ciúmes|perdón|duele|dolió|miedo|culpa|tristeza|pena|mentir|peur|désolée?|mal|bless\w*|mensonge|pardon)\b|je viens pas|pas dû|não (?:quero|estou pronta|tô pronta)|me fait mal|fausse couche|por mi culpa|me dolió|no puedo|not ready|i can['’]t|i won['’]t|i don['’]t want|i shouldn['’]t|not comfortable)/iu.test(s);
}

export function multiplePeople(text:string) {
  return /\b(?:you|your|yours|toi|tu|te|ta|ton|tes|vous|votre|você|vc|contigo|teu|tua|seu|sua|tú|usted|ustedes)\b/iu.test(text);
}

export function isPersonal(text:string) {
  return /(?:\b(?:family|parents|mum|mom|dad|papa|mam[aã]e?|mãe|famille|família|familia|padres|pai|papá|maman|partner|couple|privado|private|secret|segredo|secreto|coming out|closeted|casamento|namoramos|bague|alone|a sós|a solas)\b|em casa|en casa|à minha avó|tête-à-tête)/iu.test(text);
}
export function conflict(text:string) {
  return /(?:\b(?:but|mais|mas|pero|although|yet|though|ainda|sin embargo|pourtant|só queria|preciso|tampoco|também|quand même|sauf|aussi)\b|i just don|te quiero y|j['’]aurais|ao mesmo tempo|al mismo tiempo)/iu.test(text);
}
