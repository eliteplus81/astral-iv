import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'vite';

// Each row is one intent across English, Portugal, Brazil, France and Spain.
const messages = [
  [
    "I can check the invoice on Wednesday.",
    "Posso rever a factura na quinta-feira.",
    "Posso conferir o orçamento amanhã.",
    "Je peux relire le devis lundi.",
    "Puedo revisar el presupuesto el martes."
  ],
  [
    "I miss our walks after class.",
    "Tenho saudades dos nossos cafés.",
    "Sinto falta dos nossos almoços.",
    "Nos promenades du soir me manquent.",
    "Echo de menos nuestras meriendas."
  ],
  [
    "I need the kitchen after seven.",
    "Preciso da sala a partir das oito.",
    "Preciso da garagem às seis.",
    "La cuisine me sert après neuf heures.",
    "Necesito la sala a las cinco."
  ],
  [
    "Please leave my name off the post.",
    "Por favor, não publiques a fotografia.",
    "Por favor, não marque meu perfil.",
    "Garde mon adresse pour toi.",
    "Por favor, no compartas mi número."
  ],
  [
    "Could we talk when the kids are asleep?",
    "Falamos depois do jantar?",
    "A gente pode conversar depois da aula?",
    "On peut se parler après le travail ?",
    "¿Hablamos después del ensayo?"
  ],
  [
    "I was disappointed when the call ended early.",
    "Fiquei triste quando saíste mais cedo.",
    "Fiquei chateada quando o encontro terminou.",
    "Ton départ précipité m’a fait de la peine.",
    "Me dolió que te fueras sin avisar."
  ],
  [
    "I can’t pay for everyone. I can cover my meal.",
    "Não posso pagar tudo. Posso pagar a minha parte.",
    "Não consigo pagar a conta toda. Posso pagar o meu almoço.",
    "Je ne peux pas tout payer. Je peux payer ma place.",
    "No puedo pagar todo. Puedo pagar mi entrada."
  ],
  [
    "I can’t run the event. I can bring the chairs.",
    "Não posso organizar a festa. Posso levar as bebidas.",
    "Não posso coordenar o encontro. Posso levar o gelo.",
    "Je ne peux pas organiser la fête. Je peux apporter le dessert.",
    "No puedo organizar la cena. Puedo llevar el pan."
  ],
  [
    "I cannot lead the call. I can send the notes.",
    "Não consigo dirigir a reunião. Posso enviar a acta.",
    "Não consigo liderar a chamada. Posso mandar as anotações.",
    "Je ne peux pas animer la réunion. Je peux envoyer le résumé.",
    "No puedo dirigir la llamada. Puedo enviar el resumen."
  ],
  [
    "I can’t stay overnight. I can visit at noon.",
    "Não posso ficar a dormir. Posso visitar à tarde.",
    "Não posso passar a noite. Posso visitar às quatro.",
    "Je ne peux pas dormir sur place. Je peux passer à midi.",
    "No puedo quedarme a dormir. Puedo ir a mediodía."
  ],
  [
    "free Wed after 4, no Mon",
    "livre ter depois das 5, seg não",
    "posso qui às 8, sex não",
    "dispo mar après 4, pas lun",
    "puedo mié después de las 3, no lun"
  ],
  [
    "want to see him. can do Sat at 5, no Tue",
    "quero ver-te. posso sáb às 6, dom não",
    "quero te ver. posso dom às 4, sáb não",
    "je veux te voir. dispo sam à 5, pas mar",
    "quiero verte. puedo sáb a las 4, no mar"
  ],
  [
    "I can bring the dog. I’m worried he’ll complain.",
    "Posso levar a cadela. Tenho medo que reclamem.",
    "Posso levar o cachorro. Tenho vergonha de perguntar.",
    "Je peux amener le chien. J’ai peur de gêner.",
    "Puedo llevar al perro. Me da miedo molestar."
  ],
  [
    "Please call tomorrow. I’m scared of looking needy.",
    "Liga-me amanhã. Não quero parecer carente.",
    "Me liga amanhã. Tenho medo de parecer carente.",
    "Appelle-moi demain. J’ai honte de demander.",
    "Llámame mañana. Me da miedo insistir."
  ],
  [
    "I need more time. Private note: rent is overdue.",
    "Preciso de mais tempo. Nota privada: falta dinheiro.",
    "Preciso de mais prazo. Nota pessoal: aluguel atrasado.",
    "Il me faut plus de temps. Note privée : le loyer est en retard.",
    "Necesito más tiempo. Nota privada: debo dinero."
  ],
  [
    "Maybe I could cover Sunday.",
    "Talvez consiga fazer o turno.",
    "Talvez eu possa ficar até tarde.",
    "Peut-être que je peux aider.",
    "Quizás pueda sustituirte."
  ],
  [
    "Not sure about the deposit.",
    "Não sei se posso pagar.",
    "Não sei se consigo reservar.",
    "Je ne sais pas si je peux avancer la somme.",
    "No sé si puedo pagar la señal."
  ],
  [
    "Who owns the guest list",
    "Quem deve enviar os convites",
    "Quem fica com as chaves",
    "Qui doit confirmer la liste",
    "Quién debería recoger las llaves"
  ],
  [
    "I can join if Jo drives.",
    "Posso ir se a Ana conduzir.",
    "Posso ir se a Bia dirigir.",
    "Je peux venir si Léa conduit.",
    "Puedo ir si conduce Ana."
  ],
  [
    "Sam can help, but Lee has the keys.",
    "A Rita pode ajudar, mas o Luís tem a chave.",
    "A Ana pode ajudar, mas a Lu tem a senha.",
    "Lina peut aider, mais Marc a les clés.",
    "Sara puede ayudar, pero Luis tiene la llave."
  ]
];
test('Replay handles 100 everyday messages in five languages',async()=>{
  const vite = await createServer({configFile:false,server:{middlewareMode:true,watch:null,ws:false},optimizeDeps:{noDiscovery:true,include:[]}});
  try {
    const {messageDraft,earlierOffer}=await vite.ssrLoadModule('/journal/reply.ts');
    const t=s=>s;
    const errors=[];
    for(const [n,row] of messages.entries()) for(const [i,words] of row.entries()){
      const {line,kind}=messageDraft(words,t);
      try {
        if(n<6 || n>=18) {
          assert.equal(line,words);
          assert.equal(kind,'clear');
        } else if(n<10) {
          const [limit,offer]=words.split('. ');
          assert.equal(line,offer+' '+limit+'.');
        } else if(n<12) {
          assert.equal(kind,'draft');
          assert.match(line,/\d/);
          assert.ok(line.includes([['Wednesday','terça-feira','quinta-feira','mardi','miércoles'],['Saturday','sábado','domingo','samedi','sábado']][n-10][i]));
          assert.ok(line.includes([['Monday','segunda-feira','sexta-feira','lundi','lunes'],['Tuesday','domingo','sábado','mardi','martes']][n-10][i]));
        } else if(n<15) {
          assert.equal(line,words.split('. ')[0]+'.');
        } else {
          assert.equal(line,'');
          assert.equal(kind,'question');
        }
      }catch{ errors.push({n,i,words,line,kind}); }
    }
    assert.deepEqual(errors,[]);
    const boundary = 'Priya owns the deck and I can’t take that on.';
    const draft = messageDraft(boundary,t);
    assert.equal(draft.line,'Priya is the point person for the deck. I can’t take it on.');
    const prior='I can give the slides a 15-minute review Thursday.';
    assert.equal(earlierOffer(prior,draft.line,t),prior);
    for(const unsafe of ['I can help if the client agrees.', 'I can help. I can’t run it.', 'I can help but not today.', 'She said I can help.', 'I can help. Private note: passwords.'])
      assert.equal(earlierOffer(unsafe,draft.line,t),'');
  } finally {await vite.close()}
});
