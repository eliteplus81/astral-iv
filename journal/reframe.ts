import {sensitive} from './message-roles';
import {localText as l} from './intent';
import {frame} from './meaning-check.js';

// Use complete clauses. Only change the subject of a known verb.
export function reframe(raw:string,before:string){
  if(sensitive(raw)||sensitive(before))return;
  const f=frame(raw,before);
  const result=(line:string)=>({line,hint:l('Read it as the person receiving it. Does it say what changed?','Lê como se recebesses a mensagem. Percebe-se o que mudou?','Leia como se tivesse recebido a mensagem. Dá para entender o que mudou?','À la place de la personne qui te lit, comprendrais-tu ce qui a changé ?','Si recibieras este mensaje, ¿entenderías qué cambió?')});
  const lang=typeof document==='undefined'?'en':document.documentElement.lang;
  const text=raw.trim().replace(/’/g,"'");
  const spoken=f.parts.filter(p=>!p.private).map(p=>p.text);
  const direct=spoken.join(' ').replace(/’/g,"'");
  if(!direct)return;
  if(lang==='en'){
    const gratitude=direct.match(/^I(?:'m| am) (?:so |really )?(grateful|touched|thankful) (?:that )?(she|he|you) (.+?)[.!]?$/i);
    if(gratitude&&spoken.length===1&&!/\b(?:she|he|his|her|them|they|is|has|was)\b/i.test(gratitude[3]))
      return result('Thank you. '+(gratitude[1]==='touched'?'I’m so touched':'I’m really grateful')+' you '+gratitude[3]+'.');
    if(spoken.length===1&&/^(?:I meant )?I (?:admire|respect|appreciate) (her|him) for /i.test(direct)&&!/\b(?:she|he|his|they|them)\b/i.test(direct))
      return result(direct.replace(/^I meant /i,'').replace(/ (her|him) for /i,' you for '));
    const ask=direct.match(/^I (?:want|need) (?:him|her) to (.+?)[.!]?$/i);
    if(ask&&spoken.length===1&&!/\b(?:him|her|his|she|he|they|them)\b/i.test(ask[1])&&f.parts.some(p=>p.private))
      return result('Could you '+ask[1]+'?');
    const debt=direct.match(/^My (?:sister|brother|friend|roommate|flatmate|cousin) (?:still )?owes me ([$£€]\d+(?:[.,]\d+)?) for ([^.!?]+)[.!] (?:but )?I need it (?:for [^.!?]+? )?(by [^.!?]+)[.!]?$/i);
    if(debt)return result('Could you pay me back the '+debt[1]+' for '+debt[2]+' '+debt[3]+'?');
    const takeBack=direct.match(/^I (?:actually |really )?(?:want|need) (.+?) back( (?:by|before|on) [^.!?]+)?[.!]?$/i);
    if(f.shift==='return'&&takeBack&&spoken.length===1){
      const item=takeBack[1].split(/\s+/).pop()!;
      if(before.toLowerCase().includes(item.toLowerCase())||/\bkeep it\b/i.test(before))
        return result('I know I said you could keep it, but could I get '+takeBack[1]+' back'+(takeBack[2]||'')+'?');
    }
  }
  const location=before.match(/(?:olhada|olha|vê|confere) (n[ao] [^.!?]+?) (?:antes de|por favor|de novo)/iu);
  const subject=text.match(/^Quero mostrar (?:pra|para a|à|ao) (?:minha |meu )?colega onde (estão|está) ([^.!?]+?) sem [^.!?]+[.!]?$/iu);
  if(/^pt-/.test(lang)&&location&&subject&&!/\d/.test(text)&&!/\b(?:ela|ele|você|tu)\b/i.test(location[1]))
    return result('Só queria indicar onde '+subject[1]+' '+subject[2]+'. '+subject[1][0].toUpperCase()+subject[1].slice(1)+' '+location[1]+'.');
  if(lang==='pt-PT'&&spoken.length===2&&/^Fiz .+ e gostava de /i.test(spoken[0])&&/^Só preciso de .+ com (ela|ele) /i.test(spoken[1]))
    return result(spoken[0]+' '+spoken[1].replace(/ com (ela|ele) /i,' consigo '));
  if(f.shift==='timing'&&spoken.length===f.parts.length&&/^(?:I (?:do )?need |preciso |eu preciso |j.ai besoin |necesito )/iu.test(text)&&!/\b(?:him|her|she|he|elle|ela|ele|ella)\b/i.test(text))
    return result(l('I know I said there was no rush. ','Sei que disse que não havia pressa. ','Eu sei que disse que não tinha pressa. ','Je sais que j’ai dit que ça ne pressait pas. ','Sé que dije que no había prisa. ')+text);
}
