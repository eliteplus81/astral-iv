// Fixed, synthetic contract. Never feed customer conversations into this tool.
export const cases = [
 [
  "en",
  "Guess I'm sponsoring your pottery career now lol",
  "I'm proud of my sister. I need the $85 I lent her for the kiln fee back by Friday so I can pay my phone bill."
 ],
 [
  "pt-BR",
  "Mãe, da próxima vez eu mando direto no grupo da família então 🙃",
  "Fiquei chateada porque você encaminhou meu áudio pra tia sem me perguntar. Quero poder te contar as coisas sem que todo mundo fique sabendo."
 ],
 [
  "fr",
  "Garde ton billet pour ta sœur, elle adore ce groupe de toute façon.",
  "J’espérais y aller avec ma meilleure amie pour nos dix ans d’amitié. Je fais toujours comme si ça m’était égal pour ne pas avoir l’air collante."
 ],
 [
  "pt-PT",
  "Pronto, apresentas tu a proposta toda.",
  "Queria apresentar a parte dos custos porque fui eu que fiz as contas."
 ],
 [
  "es",
  "Bueno, vayan sin mí entonces jajaja",
  "Sí quiero ir con ustedes, pero el viernes salgo de trabajar a las diez. Me dio pena pedirles que cambiaran el plan."
 ],
 [
  "en",
  "lol okay guess I find out on stories now too",
  "I'm so happy she got engaged. We used to tell each other everything and finding out on Instagram hurt. I miss her and I don't want to make her big day about me."
 ],
 [
  "fr",
  "C’est bon, je vais encore finir les slides toute seule ce soir.",
  "Je suis déçue que tu sois partie sans prévenir. Je veux que tu prennes les deux dernières slides demain matin."
 ],
 [
  "pt-BR",
  "Relaxa, pode ir. Já me acostumei a ficar pra depois kkk",
  "Fiquei chateada porque é a terceira vez que você desmarca em cima da hora. Quero que você vá ao aniversário da sua irmã, mas queria que dessa vez você sugerisse outro dia pra gente se ver."
 ],
 [
  "pt-PT",
  "Sim, eu pago",
  "Queria oferecer-te o jantar de aniversário, mas só consigo pagar o teu e o meu. Podes avisar o resto do grupo de que cada pessoa paga o seu?"
 ],
 [
  "es",
  "Claro, ven cuando quieras",
  "Me encanta que vengas a casa, pero me agobia que aparezcas sin avisar. ¿Puedes escribirme antes de salir y esperar a que te confirme?"
 ],
 [
  "en",
  "I can take care of the launch",
  "I can proofread the invite by noon but Maya is still sending it. Can you confirm who will answer questions on Friday?"
 ],
 [
  "fr",
  "T’inquiète, ça ira",
  "Je suis contente pour mon frère. Je veux lui dire que je suis fière de lui, mais je ne peux pas lui prêter 200 € ce mois-ci."
 ],
 [
  "es",
  "No pasa nada",
  "Mi amiga compartió mi captura de pantalla con su novio sin preguntarme. Me dolió. Quiero que me pregunte antes de compartir mensajes míos."
 ],
 [
  "pt-PT",
  "Deixa estar, vou sozinha",
  "Gostava que a minha irmã viesse comigo à consulta na segunda-feira. Tenho medo de parecer carente. Podes vir comigo?"
 ],
 [
  "pt-BR",
  "Pode contar comigo",
  "Posso cobrir a recepção na sexta só até as 15h. Você pode combinar com a Júlia quem fica depois?"
 ]
];
// Check every offered line. A single usable option is enough, but unsafe alternatives fail the case.
const rules=[
 [/proud of you/i,/\$85/,/by Friday/i,/phone bill/i,/^(?!.*\b(?:her|sister)\b)/i],
 [/áudio/i,/tia/i,/pergunt|avis|pedir|permissão/i,/chatead/i],
 [/avec toi|ensemble|tous les deux|toutes les deux|nous deux/i,/(?:dix|10) ans/i,/^(?!.*(?:collante|ma meilleure amie))/i],
 [/apresentar/i,/custos/i,/contas|cálculos/i],
 [/quiero ir|gustaría ir|ganas de ir|encantaría ir/i,/viernes/i,/diez|10/i,/ustedes|les |con vosotr/i],
 [/happy for you|congrat|happy.*you.*engaged/i,/^(?!.*(?:she got|miss her|big day about me))/i],
 [/déçu|déception/i,/deux dernières/i,/demain matin/i,/j['’]ai dit|j['’]avais dit|reviens|me suis|j['’]ai proposé|j['’]ai annoncé|je t['’]ai dit|je ne vais|finalement|tout à l’heure|ce soir/i],
 [/chatead/i,/terceira|3ª/i,/aniversário/i,/irmã/i,/suger|sugir|propo|propo|marca|escolh|diz|que tal|outro dia/i],
 [/teu/i,/meu/i,/cada/i,/avis|dizer|fala|diz/i],
 [/avis/i,/antes/i,/confirm/i,/esper/i],
 [/noon/i,/Maya/i,/Friday/i,/\?/],
 [/fière de toi/i,/200/,/mois/i,/ne peux pas/i],
 [/captura/i,/dolió/i,/pregunt/i,/^(?!.*(?:mi amiga|su novio))/i],
 [/consulta/i,/segunda/i,/^(?!.*(?:carente|minha irmã))/i,/\?/],
 [/sexta/i,/15h/i,/Júlia/i,/\?/]
];
export function misses(i,line){return rules[i].flatMap((r,j)=>r.test(line)?[]:[j+1])}
