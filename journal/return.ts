import {localText as l,contextualLens} from './intent';
import {installPatterns,tracker,returnPrompt} from './patterns';
import {t} from '../src/locale';
export const signNames='Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces'.split(' ');
const profile='venus.lens.v1',key='venus.reply.v1',vote='venus.friends5.v1';
const read=(name:string)=>{try{return localStorage.getItem(name)||''}catch{return ''}};
const store=(name:string,value:string)=>{try{if(value)localStorage.setItem(name,value);else localStorage.removeItem(name);return true}catch{return false}};
const update=()=>window.dispatchEvent(new Event('venus-return'));
export function savedSign(){const v=read(profile);return signNames.indexOf(v)<0?'':String(signNames.indexOf(v))}
export function rememberSign(index:string){const ok=store(profile,index===''?'':signNames[+index]||'');update();return ok}
export function saveForLater(text:string){
  const ok=store(key,JSON.stringify({text,until:Date.now()+86400000}));update();return ok;
}
function latest(){
  try{
    const data=JSON.parse(read(key)||'null');
    if(data&&data.until>Date.now()&&typeof data.text==='string')return data as {text:string,until:number};
    if(data)store(key,'');
  }catch{store(key,'')}
  return null;
}
const node=<T extends keyof HTMLElementTagNameMap>(tag:T,value='')=>{const el=document.createElement(tag);el.textContent=value;return el};
const action=(label:string,click:()=>void)=>{const el=node('button',label);el.type='button';el.onclick=click;return el};
const remove=()=>l('Remove','Apagar','Apagar','Supprimer','Eliminar');
const noStorage=()=>l('Couldn’t save on this browser.','Não foi possível guardar.','Não foi possível salvar.','Enregistrement impossible.','No se pudo guardar.');
export function installReturn(){
  const home=document.querySelector('.quick-paths');
  const portrait=document.querySelector<HTMLElement>('[data-portrait-sign]')?.dataset.portraitSign||'';
  const index=signNames.indexOf(portrait);
  const shelf=node('section');shelf.className='vd-return';shelf.hidden=true;
  if(home && location.pathname==='/')home.after(shelf);
  const profileRow=node('div');profileRow.className='vd-links';
  installPatterns(home,index>=0?profileRow:null);
  const done=document.querySelector('.check-closure-done');
  if(done){
    const unsent=tracker(done,document.createElement('textarea'),()=>-1,()=>document.documentElement.classList.contains('keeping-space'),true);
    done.closest('.reply-check')?.addEventListener('toggle',unsent.render);
  }
  const privacy=node('details');privacy.className='vd-practice vd-about';privacy.translate=false;
  document.querySelector('.signature')?.before(privacy);
  const explain=()=>{
    privacy.replaceChildren(node('summary',l('Privacy & how this works','Privacidade e funcionamento','Privacidade e funcionamento','Confidentialité et fonctionnement','Privacidad y funcionamiento')),
    node('p',l('This is a writing and reflection tool. Signs offer questions, not predictions or diagnoses. The research guide explains the evidence. This isn’t therapy.','Ferramenta de escrita e reflexão. Os signos sugerem perguntas, sem previsões ou diagnósticos. O guia explica os estudos. Não é terapia.','Ferramenta de escrita e reflexão. Os signos sugerem perguntas, sem previsões ou diagnósticos. O guia explica as pesquisas. Não é terapia.','Un outil d’écriture et de réflexion. Les signes proposent des questions, sans prédiction ni diagnostic. Le guide présente les études. Ce n’est pas une thérapie.','Una herramienta para escribir y reflexionar. Los signos plantean preguntas, sin predicciones ni diagnósticos. La guía explica los estudios. No es terapia.')),
    node('p',l('Drafting starts in your browser. An AI rewrite sends your reviewed text (including the earlier message if selected) and language to Cloudflare Workers AI only when you press Send. AI can miss details. Nothing goes to your contact.','O rascunho começa no navegador. Só ao carregares em Enviar seguem o texto revisto (incluindo a mensagem anterior se a seleccionares) e o idioma para o Cloudflare Workers AI. A IA pode omitir pormenores. Nada segue para o teu contacto.','O rascunho começa no navegador. Só ao tocar em Enviar o texto revisado (com a mensagem anterior se você marcar a opção) e o idioma vão para o Cloudflare Workers AI. A IA pode omitir detalhes. Nada vai para seu contato.','Tu rédiges dans le navigateur. Seuls le texte relu (avec ton message précédent si tu le coches) et la langue partent vers Cloudflare Workers AI quand tu appuies sur Envoyer. L’IA peut oublier des détails. Rien ne part vers ton contact.','Redactas en el navegador. Solo al pulsar Enviar se envían el texto revisado (con tu mensaje anterior si lo seleccionas) y el idioma a Cloudflare Workers AI. La IA puede omitir detalles. No se envía nada a tu contacto.')),
    node('p',l('Shared device? A saved reply is available for 24 hours. Your sign and up to 24 check-ins stay until erased or browser data is cleared. Manage them on Home. The price poll records a choice for 30 days. It never charges you.','Num dispositivo partilhado, a resposta guardada fica disponível 24 horas. O signo e até 24 registos ficam até os apagares no início ou limpares os dados do navegador. A sondagem guarda a escolha 30 dias, sem cobrança.','Em um aparelho compartilhado, a resposta salva fica disponível por 24 horas. O signo e até 24 registros ficam até você apagar no início ou limpar os dados do navegador. A pesquisa guarda a escolha por 30 dias, sem cobrança.','Sur un appareil partagé, la réponse enregistrée reste accessible 24 h. Le signe et jusqu’à 24 bilans restent jusqu’à leur suppression sur l’accueil ou dans le navigateur. Le sondage garde le choix 30 jours, sans paiement.','En un dispositivo compartido, la respuesta guardada está disponible 24 h. El signo y hasta 24 registros se conservan hasta borrarlos en Inicio o limpiar los datos del navegador. La encuesta guarda la elección 30 días, sin cobro.')));
    const guide=node('a',l('Read the research','Ver os estudos','Ver as pesquisas','Voir les études','Ver los estudios'));guide.href='/research/';privacy.append(guide);
  };explain();window.addEventListener('astral-language',explain);
  const story=document.querySelector<HTMLDetailsElement>('details.portrait-story');
  if(index>=0)document.querySelector('.portrait-copy > p')?.after(profileRow);
  let timer=0;
  const refresh=()=>{
    const sign=savedSign(),saved=latest();
    clearTimeout(timer);
    if(saved)timer=window.setTimeout(refresh,Math.min(86400030,Math.max(30,saved.until-Date.now()+30)));
    profileRow.replaceChildren();
    if(index>=0){
      const remember=action(sign===String(index)?l('Forget my sign','Esquecer o signo','Esquecer meu signo','Oublier mon signe','Olvidar mi signo'):l('Remember my sign on this device','Guardar o signo neste dispositivo','Salvar meu signo neste dispositivo','Mémoriser mon signe sur cet appareil','Recordar mi signo en este dispositivo'),()=>{
        if(!rememberSign(sign===String(index)?'':String(index)))remember.textContent=noStorage();
      });
      const own=document.querySelector<HTMLElement>('.own-reading');
      if(own)profileRow.append(action(l('Use my own situation','Usar a minha situação','Usar minha situação','Partir de ma situation','Usar mi situación'),()=>{
        for(let n:HTMLElement|null=own;n;n=n.parentElement)if(n instanceof HTMLDetailsElement)n.open=true;
        own.scrollIntoView({block:'start'});own.querySelector('textarea')?.focus({preventScroll:true});
      }));
      if(story)profileRow.append(action(l('Try the 30-second dilemma','Dilema de 30 segundos','Dilema de 30 segundos','Dilemme de 30 secondes','Dilema de 30 segundos'),()=>{
        let parent:HTMLElement|null=story;
        while(parent){if(parent instanceof HTMLDetailsElement)parent.open=true;parent=parent.parentElement}
        story.scrollIntoView({block:'start'});story.querySelector('summary')?.focus({preventScroll:true});
      }));
      profileRow.append(remember);
    }
    if(!shelf.isConnected)return;
    shelf.replaceChildren();shelf.hidden=sign===''&&!saved;
    if(sign!==''){
      const link=node('a',t(signNames[+sign])+' · '+l('My pattern','O meu padrão','Meu padrão','Mon profil','Mi patrón'));
      link.href='/signs/'+signNames[+sign].toLowerCase()+'/';
      const next=returnPrompt(+sign);
      shelf.append(link,node('p',next||dailyLens(+sign)));
      if(next)shelf.append(action(l('Open my check-ins','Ver os meus registos','Ver meus registros','Voir mon historique','Ver mis registros'),()=>{
        const target=document.querySelector<HTMLDetailsElement>('#my-patterns');
        if(target){target.open=true;target.scrollIntoView({block:'start'});target.querySelector('summary')?.focus({preventScroll:true})}
      }));
      shelf.append(action(remove(),()=>rememberSign('')));
    }
    if(saved){
      const holder=node('details');
      const summary=node('summary');
      summary.className='vd-saved-summary';
      const expTime=new Date(saved.until).toLocaleString(document.documentElement.lang,{dateStyle:'short',timeStyle:'short'});
      const expSpan=node('span',l('Expires ','Expira ','Expira ','Expire ','Caduca ')+expTime);
      expSpan.className='vd-saved-exp';
      const labelSpan=node('span',l('Saved reply','Resposta guardada','Resposta salva','Réponse enregistrée','Respuesta guardada'));
      labelSpan.className='vd-saved-label';
      summary.append(labelSpan,expSpan);
      holder.append(summary);
      holder.ontoggle=()=>{
        holder.replaceChildren(summary);
        if(!holder.open||!latest())return;
        const content=node('textarea');content.rows=4;content.value=saved.text;content.translate=false;content.dataset.personal='';content.setAttribute('aria-label',summary.textContent||'');
        const message=node('p');message.setAttribute('role','status');
        const erase=action(l('Erase reply','Apagar resposta','Apagar resposta','Effacer le texte','Borrar respuesta'),()=>{if(store(key,''))refresh();else message.textContent=noStorage()});
        const close=action(l('I’ve dealt with this · erase','Já resolvi · apagar','Já resolvi · apagar','C’est réglé · effacer','Ya lo resolví · borrar'),()=>erase.click());
        const copy=action(l('Copy reply','Copiar resposta','Copiar resposta','Copier la réponse','Copiar respuesta'),async()=>{
          if(document.documentElement.classList.contains('keeping-space')||!latest()||!content.value.trim())return;
          try{await navigator.clipboard.writeText(content.value);message.textContent=l('Copied','Copiado','Copiado','Copié','Copiado')}
          catch{content.select();message.textContent=t('Use Copy on your device')}
        });
        holder.append(content,copy,action(l('Save changes for 24h','Guardar alterações por 24 h','Salvar alterações por 24 h','Garder les changements 24 h','Guardar cambios por 24 h'),()=>{
          if(content.value.trim()&&!saveForLater(content.value))message.textContent=noStorage();
        }),erase,node('p',l('How did it go? If you’re still waiting, what actually needs a decision?','Como correu? Se ainda esperas, o que precisa de uma decisão?','Como foi? Se ainda espera, o que precisa de uma decisão?','Comment ça s’est passé ? Si tu attends encore, que reste-t-il à décider ?','¿Cómo fue? Si aún esperas, ¿qué queda por decidir?')),close,message);
      };
      shelf.append(holder);
    }
  };
  window.addEventListener('storage',e=>{if(!e.key||e.key===profile||e.key===key||e.key==='venus.patterns.v1')refresh()});
  window.addEventListener('pageshow',refresh);
  window.addEventListener('venus-return',refresh);
  window.addEventListener('venus-history',refresh);
  window.addEventListener('astral-language',refresh);
  refresh();
  const group=document.querySelector('.case-page .group-case');
  if(group)practice(group);
}

function practice(group:Element){
  const block=node('section');block.className='vd-practice';group.after(block);
  let i=0;
  function render(){
    const cards=[
      [l('You said she could bring him. Now you want one last dinner together before moving.','Disseste que ela o podia levar. Agora queres um último jantar a duas antes de te mudares.','Você disse que ela podia levar o namorado. Agora quer um último jantar a duas antes da mudança.','Tu lui as dit qu’elle pouvait venir avec lui. Tu voudrais un dernier dîner à deux avant de déménager.','Le dijiste que podía traerlo. Ahora quieres una última cena a solas antes de mudarte.'),
       l('But I already invited him.','Mas já o convidei.','Mas já convidei ele.','Mais je l’ai déjà invité.','Pero ya lo invité.'),
       l('I know I said yes. I’ll miss our time together. Could we fit in a coffee just us before I go?','Sei que disse que sim. Vou ter saudades das nossas conversas. Podemos tomar café só as duas antes de eu partir?','Sei que disse que sim. Vou sentir falta das nossas conversas. Podemos tomar um café só nós duas antes de eu ir?','Je sais, j’avais dit oui. Nos moments ensemble vont me manquer. On se prend un café toutes les deux avant mon départ ?','Lo sé, dije que sí. Voy a extrañar nuestros ratos juntas. ¿Tomamos un café las dos antes de que me vaya?')],
      [l('You agreed to split dinner. The drinks doubled your share.','Aceitaste dividir a conta. As bebidas duplicaram a tua parte.','Você aceitou dividir a conta. As bebidas dobraram sua parte.','Tu as accepté de partager la note. Les boissons ont doublé ta part.','Aceptaste dividir la cuenta. Las bebidas duplicaron tu parte.'),
       l('We all agreed to split it.','Combinámos dividir a conta.','Todo mundo combinou dividir.','On avait dit qu’on partageait.','Habíamos quedado en dividirla.'),
       l('I did agree. I hadn’t seen the drinks total. Could we split the food and pay for our own drinks?','Sim. Ainda não tinha visto o valor das bebidas. Podemos dividir a comida e pagar as bebidas à parte?','Sim. Eu ainda não tinha visto o total das bebidas. Podemos dividir a comida e cada um pagar o que bebeu?','Oui. Je n’avais pas vu le prix des boissons. On partage les plats et chacun paie ses boissons ?','Sí. No había visto el total de las bebidas. ¿Compartimos la comida y cada cual paga lo que bebió?')],
      [l('A friend posted your photo. You thought the account was private.','Uma amiga publicou uma foto tua. Pensavas que a conta era privada.','Uma amiga publicou uma foto sua. Você achava que a conta era privada.','Une amie a publié ta photo. Tu croyais que son compte était privé.','Una amiga publicó tu foto. Creías que la cuenta era privada.'),
       l('But you look great!','Mas estás óptima!','Mas você ficou ótima!','Mais tu es magnifique !','¡Pero sales genial!'),
       l('Thanks. I’m uncomfortable with it being public. Please take it down.','Obrigada. Não me sinto bem com a foto pública. Podes retirá-la?','Obrigada. Não me sinto bem com a foto pública. Pode tirar do ar?','Merci. Ça me gêne qu’elle soit publique. Tu peux la retirer ?','Gracias. Me incomoda que sea pública. ¿Puedes quitarla?')]
    ];
    const [scene,pushback,reply]=cards[i];
    const details=node('details');
    details.append(node('summary',l('If they push back','Se houver resistência','Se houver resistência','En cas de désaccord','Si insiste')),node('blockquote','“'+pushback+'”'),node('p',reply));
    block.replaceChildren(node('h2',l('Friendship · the second message','Amizade · a segunda mensagem','Amizade · a segunda mensagem','Amitié · le deuxième message','Amistad · el segundo mensaje')),node('p',scene),details,action(l('Another situation','Outra situação','Outra situação','Autre situation','Otra situación')+' · '+(i+1)+'/3',()=>{i=(i+1)%cards.length;render();block.querySelector('button')?.focus()}));
    const voteBox=node('details');
    voteBox.append(node('summary',l('Would you use a friendship pack?','Usarias um caderno de amizade?','Usaria um guia de amizade?','Un carnet sur l’amitié te servirait-il ?','¿Usarías una guía de amistad?')));
    const status=node('p');status.setAttribute('role','status');
    const thanks=l('Response recorded. Thank you.','Resposta registada. Obrigada.','Resposta registrada. Obrigada.','Réponse enregistrée. Merci.','Respuesta registrada. Gracias.');
    if(!read(vote)){
      voteBox.append(node('p',l('Idea only. 12 friendship scripts with follow-ups for C$5 once. No purchase or signup. Tapping sends your choice only.','Proposta: 12 mensagens de amizade com seguimento por 5 dólares canadianos, uma só vez. Sem compra ou registo. Só envias a escolha.','Proposta de 12 mensagens de amizade com respostas por 5 dólares canadenses, uma vez. Sem compra ou cadastro. Só envia sua escolha.','Projet de 12 messages d’amitié avec relances pour 5 $ CA en une fois. Ni achat ni inscription. Seul ton choix est envoyé.','Propuesta de 12 mensajes de amistad con respuestas por 5 dólares canadienses, pago único. Sin compra ni registro. Solo se envía tu elección.')));
      [l('I’d consider C$5','Consideraria pagar','Consideraria pagar','Je l’envisagerais','Lo consideraría'),l('Free guides only','Só guias gratuitos','Só guias gratuitos','Guides gratuits','Solo guías gratis'),l('Neither','Nenhum','Nenhum','Ni l’un ni l’autre','Ninguno')].forEach((label,index)=>{
        voteBox.append(action(label,async()=>{
          voteBox.querySelectorAll('button').forEach(b=>b.disabled=true);
          try{
            const res=await fetch('/api/studio',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',referrerPolicy:'origin',body:JSON.stringify({action:'vote',choice:['once','free','neither'][index]})});
            if(!res.ok||!(await res.json()).ok)throw Error();
            store(vote,'1');status.textContent=thanks;voteBox.querySelectorAll('button').forEach(b=>b.remove());
          }catch{status.textContent=l('Not recorded. Try later.','Não registado. Tenta mais tarde.','Não registrado. Tente mais tarde.','Non enregistré. Réessaie plus tard.','No se guardó. Inténtalo después.');voteBox.querySelectorAll('button').forEach(b=>b.disabled=false)}
        }));
      });
    }else status.textContent=thanks;
    voteBox.append(status);block.append(voteBox);
  }
  window.addEventListener('astral-language',render);render();
}

// Sign-only readers can explore another question without saving an entry.
// This uses the local calendar, never a behavioural inference or visit log.
function dailyLens(index:number){
 const today=new Date();
 const day=Math.floor(Date.UTC(today.getFullYear(),today.getMonth(),today.getDate())/86400000);
 if(day%2===0)return contextualLens('reflection',index);
 return [
 l('What would you say if the first reply didn’t have to settle everything?','O que dirias se não tivesses de resolver tudo na primeira resposta?','O que você diria se não precisasse resolver tudo na primeira resposta?','Que dirais-tu si ta première réponse ne devait pas tout régler ?','¿Qué dirías si tu primera respuesta no tuviera que resolverlo todo?'),
 l('When did doing someone a favour become being on call?','Quando é que fazer um favor passou a significar estar sempre disponível?','Quando fazer um favor virou ficar de plantão?','Quand rendre service est-il devenu être disponible à toute heure ?','¿En qué momento hacer un favor se convirtió en estar siempre disponible?'),
 l('Did you say you were thinking aloud before offering three possibilities?','Disseste que estavas a pensar em voz alta antes de sugerires três hipóteses?','Você avisou que estava pensando em voz alta antes de sugerir três opções?','Avant de proposer trois pistes, as-tu dit que tu réfléchissais à voix haute ?','Antes de proponer tres opciones, ¿dijiste que estabas pensando en voz alta?'),
 l('Did you ask how they were when you wanted to say you missed them?','Perguntaste como estavam quando querias dizer que tinhas saudades?','Você perguntou como a pessoa estava quando queria dizer que sentia saudade?','As-tu demandé des nouvelles alors que tu voulais dire « tu me manques » ?','¿Preguntaste cómo estaba cuando querías decir que la echabas de menos?'),
 l('What would it sound like to ask for credit without playing down your work?','Como pedirias reconhecimento sem diminuir o teu trabalho?','Como pedir reconhecimento sem diminuir seu trabalho?','Comment demander qu’on reconnaisse ton travail sans le minimiser ?','¿Cómo pedirías reconocimiento sin quitarle valor a tu trabajo?'),
 l('Before you offer a fix, how could you find out whether they want company?','Antes de sugerires uma solução, como podes saber se a pessoa quer companhia?','Antes de sugerir uma solução, como saber se a pessoa quer companhia?','Avant de proposer une solution, comment savoir si l’autre voudrait ta présence ?','Antes de ofrecer una solución, ¿cómo averiguarías si quiere compañía?'),
 l('Which preference disappeared when you said “whatever works”?','Que preferência tua ficou por dizer quando disseste «tanto faz»?','O que você deixou de pedir quando disse “tanto faz”?','Qu’as-tu gardé pour toi en disant « comme tu veux » ?','¿Qué preferencia te guardaste al decir «me da igual»?'),
 l('If they believed your “I’m fine”, what might they still not know?','Se acreditaram no teu «estou bem», o que podem ainda não saber?','Se acreditaram no seu “tô bem”, o que ainda não sabem?','Si on t’a crue quand tu as dit « ça va », qu’est-ce qui reste à dire ?','Si te creyeron cuando dijiste «estoy bien», ¿qué les falta saber?'),
 l('When did “that sounds fun” turn into a firm yes?','Quando é que «parece divertido» passou a ser um sim?','Quando “parece legal” virou uma confirmação?','Quand « ça a l’air sympa » est-il devenu un oui ferme ?','¿Cuándo se convirtió «suena bien» en una confirmación?'),
 l('Who will remember the next step if you don’t send a reminder?','Quem se vai lembrar do próximo passo se não enviares um lembrete?','Quem vai lembrar do próximo passo se você não mandar um lembrete?','Qui pensera à la suite si tu n’envoies pas de rappel ?','¿Quién se acordará del siguiente paso si no mandas un recordatorio?'),
 l('Would you be comfortable asking for an exception to the rule you suggested?','Pedirias uma excepção à regra que sugeriste?','Você se sentiria à vontade para pedir uma exceção à regra que sugeriu?','Oserais-tu demander une exception à la règle que tu as proposée ?','¿Te sentirías cómoda pidiendo una excepción a la regla que propusiste?'),
 l('What did they actually say after you told them no?','O que te disseram de facto quando disseste que não?','O que a pessoa realmente disse quando você disse não?','Qu’a vraiment dit l’autre quand tu as dit non ?','¿Qué te dijeron exactamente cuando dijiste que no?')
 ][index];
}
