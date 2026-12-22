// Short spoken reactions connect the two decisions in the Casebook.
// Keep the source scenario, quoted reply and reasoning in the reader's own edition.
const bridge = {
  en: [
    'I’d be tempted to send a joke. Just to see if anyone’s still there.',
    'And if they laugh, do you know how many seats to book?',
    'No. I could get three laughing faces and still be guessing.',
    'I was about to say half each. But you said each team needs the whole thing.',
  ],
  fr: [
    'J’aurais envie de faire une blague, juste pour voir si quelqu’un est encore là.',
    'Et si tout le monde rit, tu réserves pour combien ?',
    'Aucune idée. Même avec trois émojis qui rigolent, je ne saurais toujours pas.',
    'J’allais dire moitié-moitié. Mais chaque équipe a besoin du casier entier.',
  ],
  es: [
    'A mí me saldría mandar un chiste, por ver si sigue habiendo alguien ahí.',
    'Y si se ríen, ¿para cuántas reservas?',
    'Ni idea. Podría recibir tres caritas de risa y seguir sin saberlo.',
    'Iba a decir mitad y mitad. Pero cada equipo necesita la taquilla entera.',
  ],
  'pt-BR': [
    'Eu ia mandar uma piada, só pra ver se ainda tem alguém ali.',
    'E se todo mundo rir, você reserva pra quantas pessoas?',
    'Pois é. Posso receber três risadas e continuar sem saber.',
    'Eu ia dizer metade pra cada um. Mas cada equipe precisa do armário inteiro.',
  ],
  'pt-PT': [
    'Apetecia-me mandar uma piada, só para ver se ainda lá estava alguém.',
    'E se todas se rirem, reservas para quantas pessoas?',
    'Pois. Podia receber três gargalhadas e ficar na mesma.',
    'Ia dizer metade para cada um. Mas cada equipa precisa do cacifo inteiro.',
  ],
};
export function direct(episode) {
  if (episode.path !== '/casebook/') return episode;
  const [first,locker]=episode.sections;
  if(first.lines.length!==6||!locker)throw Error('Review Casebook dialogue after source change');
  const [reaction,question,answer,split]=bridge[episode.lang];
  const [setup,deadline,wait,ask,reply,lesson]=first.lines;
  first.lines=['Mia: '+setup,'Jo: '+reaction,'Mia: '+question,'Jo: '+answer,
    'Mia: '+deadline,'Jo: '+wait,'Mia: '+ask,'Jo: '+reply,'Mia: '+lesson];
  locker.lines.splice(1,0,'Jo: '+split);
  return episode;
}
