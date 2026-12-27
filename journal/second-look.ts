import {localText as l,respectsSpace,backgroundOnly,containsInstructions} from './intent';
import {unsafeNotes,sensitive} from './message-roles';
import {observe,lineLabels} from './context';
import {gaps,contradicts} from './meaning-check.js';
import {gapLabel,candidateParts} from './dialogue';
import {tracker} from './patterns';
import {rememberSign,saveForLater,savedSign,signNames} from './return';
import {messageDraft,toneOptions} from './reply';
import {t} from '../src/locale';

export function installSecondLook(panel:HTMLElement,goal:HTMLTextAreaElement,draft:HTMLTextAreaElement,paused:HTMLElement,put:(s:string)=>void,blocked:()=>boolean){

  const earlier=panel.querySelector<HTMLTextAreaElement>('[id$="-said"]')!;
  const scene=()=>observe(goal.value,earlier?.value||'');
  const sign=panel.querySelector<HTMLSelectElement>('.sign-view select');
  const lens=panel.querySelector<HTMLDetailsElement>('.sign-view')!;

  const compare=document.createElement('details'),caption=document.createElement('summary'),mirror=document.createElement('blockquote');
  compare.translate=false;compare.className='vd-compare-reply';mirror.className='vd-mirror';mirror.dataset.personal='';
  compare.append(caption,mirror);lens.append(compare);
  const updateMirror=()=>{
    caption.textContent=l('Read my reply alongside these questions','Reler a resposta com estas perguntas','Reler minha resposta com essas perguntas','Relire ma réponse à la lumière de ces questions','Releer mi respuesta con estas preguntas');
    compare.hidden=blocked()||!draft.value.trim()||respectsSpace(goal.value);
    if(compare.hidden||!lens.open)compare.open=false;
    mirror.textContent=compare.hidden||!lens.open?'':draft.value;
  };
  lens.addEventListener('toggle',updateMirror);draft.addEventListener('input',updateMirror);
  const remember=document.createElement('button');
  remember.type='button';
  remember.className='vd-link';
  sign?.after(remember);
  const ai=document.createElement('details');
  ai.className='vd-inline';
  ai.innerHTML='<summary></summary><p></p><textarea rows="4" data-personal translate="no" maxlength="900" autocomplete="off"></textarea><button type="button"></button><small role="status"></small><div></div>';
  const summary=ai.querySelector('summary')!,preview=ai.querySelector('textarea')!,run=ai.querySelector('button')!,status=ai.querySelector('small')!,results=ai.querySelector('div')!;
  const choices=document.createElement('fieldset');
  choices.className='vd-source';
  const legend=document.createElement('legend');
  const notes=document.createElement('button'),edited=document.createElement('button');
  notes.type=edited.type='button';
  choices.append(legend,notes,edited);preview.before(choices);
  const undo=document.createElement('button');
  undo.type='button';undo.hidden=true;
  const quick=panel.querySelector<HTMLButtonElement>('.draft-now')!;
  const start=document.createElement('button');
  start.type='button';start.translate=false;start.className='vd-preview';quick.after(start);
  const log=tracker(lens,goal,()=>sign?.value?+sign.value:-1,blocked);
  lens.before(ai,undo);
  const parts=document.createElement('details');
  parts.className='vd-parts vd-links';parts.translate=false;
  parts.innerHTML='<summary></summary><p></p>'+Array.from({length:4},()=>'<label><span></span><input data-personal translate="no" maxlength="160" autocomplete="off"></label>').join('')+'<blockquote data-personal translate="no"></blockquote><button type="button" disabled></button>';
  ai.after(parts);
  const hideParts=()=>{parts.hidden=blocked()||!goal.value.trim()||respectsSpace(goal.value)||(!parts.open&&!!draft.value.trim()&&!ai.open)};
  ai.addEventListener('toggle',hideParts);parts.addEventListener('toggle',hideParts);
  const fields=Array.from(parts.querySelectorAll('input'));
  const assemble=parts.querySelector('button')!,sample=parts.querySelector('blockquote')!;
  const renderParts=()=>{
    const [name,...clauses]=fields.map(f=>f.value.trim());
    const message=clauses.filter(Boolean).map(v=>v[0].toUpperCase()+v.slice(1)+(/[.!?…]$/.test(v)?'':v===clauses[2]&&/^(can |could |would |podes |pode |você pode |tu peux |est-ce |¿)/i.test(v)?'?':'.')).join(' ');
    sample.textContent=message?(name?name.replace(/[, ]+$/,'')+', ':'')+message:'';
    assemble.disabled=!message||respectsSpace(sample.textContent)||containsInstructions(sample.textContent)||(draft.maxLength>0&&sample.textContent.length>draft.maxLength);
  };
  fields.forEach(f=>f.oninput=renderParts);
  assemble.onclick=()=>{if(!blocked()&&!assemble.disabled&&!respectsSpace(goal.value)){const old=draft.value;put(sample.textContent||'');previous=old;undo.hidden=false;draft.focus()}};
  const refreshParts=()=>{
    const captions=lineLabels(scene());
    fields.slice(1).forEach((field,i)=>{field.parentElement!.querySelector('span')!.textContent=captions[i]});
  };
  const seed=()=>{
    if(blocked()||fields.some(x=>x.value)||sensitive(goal.value)||respectsSpace(goal.value))return;
    const clauses=candidateParts(goal.value,earlier?.value||'');
    if(!clauses.some(Boolean))return;
    clauses.forEach((value,i)=>fields[i+1].value=value);
    renderParts();
    const info=parts.querySelector('p')!;
    info.textContent=l('I picked out the lines that already sound addressed to them. Check what’s missing before using this preview.','Separei as frases que já parecem dirigidas à pessoa. Vê o que falta antes de usares a pré-visualização.','Separei as frases que já parecem dirigidas à pessoa. Veja o que falta antes de usar a prévia.','J’ai repéré les phrases qui semblent déjà s’adresser à cette personne. Vérifie ce qui manque avant d’utiliser cet aperçu.','He seleccionado las frases que parecen dirigidas a esa persona. Revisa lo que falta antes de usar la vista previa.');
  };
  let emptyHelp='';
  const clearParts=()=>{parts.open=false;if(emptyHelp)parts.querySelector('p')!.textContent=emptyHelp;fields.forEach(f=>f.value='');renderParts()};
  quick.addEventListener('click',()=>queueMicrotask(()=>{
    if(blocked()||draft.value.trim()||!goal.value.trim()||respectsSpace(goal.value)||ai.open)return;
    if(!panel.querySelector('.intent-helper:not([hidden])')){
      seed();parts.open=true;
      parts.querySelector('summary')?.focus({preventScroll:true});
      parts.scrollIntoView({block:'center'});
    }
  }));
  const review=document.createElement('p');review.translate=false;review.className='vd-review';review.setAttribute('role','status');draft.before(review);
  const check=()=>{
    const raw=goal.value.trim(),line=draft.value.trim();
    const tokens=(s:string):string[]=>s.toLowerCase().match(/(?:[$£€]\s*)?\d+(?:[:.,]\d+)*|\b(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|today|segunda|terça|quarta|quinta|sexta|sábado|domingo|lunes|martes|miércoles|jueves|viernes|mañana|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|demain)\b|amanhã/giu)||[];
    const missing=tokens(raw).filter(x=>!tokens(line).includes(x));
    if(raw.includes('?')&&!line.includes('?'))missing.push(l('the question','a pergunta','a pergunta','la question','la pregunta'));
    if(!sensitive(raw))missing.push(...gaps(raw,line).map(gapLabel));
    review.hidden=!line||!missing.length||blocked();
    review.textContent=review.hidden?'':l('Check what’s missing','Confirma o que falta','Confira o que falta','Vérifie ce qui manque','Revisa lo que falta')+' · '+missing.join(', ');
  };
  start.onclick=()=>{
    if(quick.hidden||respectsSpace(goal.value))return;
    quick.click();
    if(blocked()||!goal.value.trim())return;
    ai.hidden=false;ai.open=true;summary.focus({preventScroll:true});ai.scrollIntoView({block:'start'});
  };
  const syncStart=()=>{start.hidden=quick.hidden||!goal.value.trim()||respectsSpace(goal.value)||document.documentElement.classList.contains('keeping-space')};
  new MutationObserver(syncStart).observe(quick,{attributes:true,attributeFilter:['hidden']});
  goal.addEventListener('input',()=>{clearParts();refreshParts();syncStart();check()});
  earlier?.addEventListener('input',()=>{clear();clearParts();refreshParts();syncStart();check()});
  draft.addEventListener('input',check);
  panel.querySelector('.confirm button:last-child')?.addEventListener('click',()=>{clearParts();log.render()});
  ai.translate=false;
  const save=document.createElement('button');
  save.type='button';
  const saved=document.createElement('small');
  saved.setAttribute('role','status');
  paused.append(save,saved);
  const note=panel.querySelector(':scope > div > small');
  const updateSign=()=>{
    remember.hidden=!sign?.value;
    remember.textContent=savedSign()===sign?.value?l('Forget this sign','Esquecer este signo','Esquecer este signo','Oublier ce signe','Olvidar este signo'):l('Remember my sign here','Guardar o meu signo','Salvar meu signo','Mémoriser mon signe','Recordar mi signo');
  };
  remember.onclick=()=>{if(sign){if(!rememberSign(savedSign()===sign.value?'':sign.value))remember.textContent=storageError();else updateSign()}};
  const storageError=()=>l('Browser storage unavailable','Armazenamento indisponível','Armazenamento indisponível','Stockage indisponible','Almacenamiento no disponible');
  const labels=()=>{
    updateSign();
    legend.textContent=l('Which text should AI review?','Que texto queres rever com IA?','Qual texto a IA deve revisar?','Quel texte veux-tu faire relire ?','¿Qué texto debe revisar la IA?');
    notes.textContent=l('What I meant','O que quis dizer','O que quis dizer','Mon intention','Lo que quise decir');
    edited.textContent=l('Current draft','Rascunho actual','Rascunho atual','Brouillon actuel','Borrador actual');
    start.textContent=l('Review notes for AI','Rever notas para IA','Revisar notas para IA','Relire avant l’IA','Revisar notas para IA');
    parts.querySelector('summary')!.textContent=l('Build it line by line','Escrever frase a frase','Escrever frase por frase','Écrire phrase par phrase','Escribir frase a frase');
    parts.querySelector('p')!.textContent=l('Write directly to them. Skip any line you don’t need. Only the preview becomes your draft.','Escreve à pessoa. Salta o que não se aplica. Só a pré-visualização passa ao rascunho.','Escreva para a pessoa. Pule o que não precisar. Só a prévia vira rascunho.','Écris à la personne. Saute les lignes inutiles. Seul l’aperçu devient ton brouillon.','Escríbele directamente. Omite lo que no necesites. Solo la vista previa pasa al borrador.');
    emptyHelp=parts.querySelector('p')!.textContent||'';
    const labels=[l('To · optional name','Para · nome opcional','Para · nome opcional','À · prénom facultatif','Para · nombre opcional'),...lineLabels(scene())];
    parts.querySelectorAll('span').forEach((s,i)=>s.textContent=labels[i]);
    assemble.textContent=l('Use these lines','Usar estas frases','Usar essas frases','Utiliser ces phrases','Usar estas frases');
    syncStart();
    if(note)note.textContent=l('Local by default. AI only if you ask.','Local por defeito. IA só se pedires.','Local por padrão. IA só se você pedir.','En local par défaut. IA sur demande.','Local por defecto. IA solo si la pides.');
    summary.textContent=l('Try an AI rewrite','Experimentar uma versão com IA','Testar uma versão com IA','Essayer une version avec IA','Probar otra versión con IA');
    ai.querySelector('p')!.textContent=l('When you press Send, Cloudflare Workers AI uses only this box to draft and check replies. Remove names and sensitive details. Check the reply before using it.','Ao carregares em Enviar, o Cloudflare Workers AI usa só o texto abaixo para redigir e rever as respostas. Retira nomes e dados sensíveis. Revê a resposta.','Ao tocar em Enviar, o Cloudflare Workers AI usa só o texto abaixo para escrever e revisar as respostas. Remova nomes e dados sensíveis. Confira a resposta.','Quand tu appuies sur Envoyer, Cloudflare Workers AI utilise uniquement le texte ci-dessous pour rédiger et vérifier les réponses. Retire les noms et les informations sensibles. Vérifie la réponse.','Al pulsar Enviar, Cloudflare Workers AI usa solo el texto de abajo para redactar y revisar las respuestas. Quita nombres y datos sensibles. Revisa la respuesta.');
    preview.setAttribute('aria-label',l('Text to share with AI','Texto para a IA','Texto para a IA','Texte pour l’IA','Texto para la IA'));
    run.textContent=l('Send this text to AI','Enviar este texto à IA','Enviar este texto à IA','Envoyer ce texte à l’IA','Enviar este texto a la IA');
    undo.textContent=l('Restore my wording','Repor a minha versão','Restaurar minha versão','Rétablir mon texte','Recuperar mi versión');
    paused.querySelector('p')!.textContent=l('This pause lasts until you refresh or leave. Save just this reply on this browser for 24 hours? Anyone using it could read it. Saving replaces the last saved reply.','Esta pausa termina ao sair ou recarregar. Guardar só a resposta neste navegador por 24 horas? Quem o usar poderá lê-la. Substitui a anterior.','A pausa acaba ao sair ou recarregar. Salvar só a resposta neste navegador por 24 horas? Quem usar poderá ler. Substitui a anterior.','Cette pause prend fin si tu quittes ou actualises la page. Garder seulement la réponse dans ce navigateur pendant 24 h ? Elle remplacera la précédente et sera lisible par toute personne qui utilise ce navigateur.','Esta pausa termina al salir o recargar. ¿Guardar solo la respuesta en este navegador durante 24 h? Sustituye a la anterior y quien use este navegador podrá leerla.');
    save.textContent=l('Save reply for 24 hours','Guardar por 24 horas','Salvar por 24 horas','Garder pendant 24 h','Guardar durante 24 h');
  };
  save.onclick=()=>{
    if(!draft.value.trim()||paused.hidden||document.documentElement.classList.contains('keeping-space'))return;
    saved.textContent=saveForLater(draft.value)?l('Saved. Reopen or erase it on Home.','Guardado. Consulta ou apaga no início.','Salvo. Veja ou apague no início.','Enregistré. Retrouve ou efface le texte sur l’accueil.','Guardado. Puedes verlo o borrarlo en Inicio.'):storageError();
  };
  const preferred=savedSign();
  if(sign&&preferred!==''&&signNames[+preferred]&&!sign.value){sign.value=preferred;sign.dispatchEvent(new Event('change'))}
  let previous='',request:AbortController|undefined;
  function reset(){
    request?.abort();request=undefined;run.disabled=false;
    results.replaceChildren();status.textContent='';
  }
  function clear(){reset();ai.open=false;preview.value='';previous='';undo.hidden=true;saved.textContent=''}
  const choose=(original:boolean)=>{
    reset();
    preview.value=original?goal.value.trim():draft.value.trim();
    notes.setAttribute('aria-pressed',String(original));
    edited.setAttribute('aria-pressed',String(!original));
  };
  notes.onclick=()=>choose(true);
  edited.onclick=()=>choose(false);
  preview.oninput=()=>{reset();notes.setAttribute('aria-pressed','false');edited.setAttribute('aria-pressed','false')};
  ai.ontoggle=()=>{
    reset();
    refreshParts();
    if(!ai.open){preview.value='';return}
    const hasDraft=!!draft.value.trim();
    choices.hidden=!hasDraft||draft.value.trim()===goal.value.trim();
    choose(!hasDraft||(!sensitive(goal.value)&&goal.value.length<=900));
    if(!hasDraft&&sensitive(goal.value)){
      preview.value='';
      status.textContent=l('Add only the details you want to share.','Inclui só os pormenores que queres partilhar.','Inclua só os detalhes que quiser compartilhar.','Ajoute seulement ce que tu veux partager.','Incluye solo los detalles que quieras compartir.');
    }
  };
  const unavailable=()=>l('No reliable rewrite this time. Your original is unchanged.','Sem versão fiável desta vez. O original mantém-se.','Não foi possível criar uma versão confiável. O original está intacto.','Pas de proposition fiable cette fois. Ton texte reste inchangé.','No hay una versión fiable esta vez. Tu texto no ha cambiado.');
  run.onclick=async()=>{
    if(blocked()||!ai.open||respectsSpace(goal.value))return;
    if(respectsSpace(preview.value)){reset();status.textContent=l('Respect the pause. Nothing was sent.','Respeita a pausa. Nada foi enviado.','Respeite a pausa. Nada foi enviado.','Respecte la pause. Rien n’a été envoyé.','Respeta la pausa. No se envió nada.');return}
    const text=preview.value.trim();
    reset();
    if(text.length<6||text.length>900){status.textContent=l('Use 6–900 characters.','Usa 6 a 900 caracteres.','Use de 6 a 900 caracteres.','Utilise 6 à 900 caractères.','Usa de 6 a 900 caracteres.');return}
    const abort=new AbortController();request=abort;run.disabled=true;
    const timer=setTimeout(()=>abort.abort(),34000);
    status.textContent=l('Writing…','A escrever…','Escrevendo…','Rédaction…','Redactando…');
    try{
      const response=await fetch('/api/studio',{method:'POST',credentials:'omit',referrerPolicy:'origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'draft',consent:true,text,lang:document.documentElement.lang}),signal:abort.signal});
      if(response.status===429||response.status===503){
        if(request!==abort||blocked()||!ai.open)return;
        const normalized=(v:string)=>v.toLowerCase().replace(/[’']/g,"'").replace(/[.,!?\s]+/g,' ').trim();
        const localMain=messageDraft(text,t,earlier?.value||'');
        const baseForTones=localMain.line||draft.value.trim()||text;
        const localCandidates:[string,string][]=[];
        if(localMain.line&&normalized(localMain.line)!==normalized(text)){
          localCandidates.push([l('Clear','Clara','Clara','Clair','Claro'),localMain.line]);
        }
        for(const [label,line] of toneOptions(earlier?.value||'',baseForTones,t,false)){
          if(line&&!localCandidates.some(([,seen])=>normalized(seen)===normalized(line))){
            localCandidates.push([label,line]);
          }
        }
        for(const [name,line] of localCandidates.slice(0,2)){
          if(!line||(text===draft.value.trim()&&gaps(goal.value.trim(),line).length)||contradicts(text,line)||gaps(text,line).length||unsafeNotes(text,line)||backgroundOnly(line)||containsInstructions(line)||respectsSpace(line)||(line.length>draft.maxLength&&draft.maxLength>0))continue;
          if(normalized(line)===normalized(text))continue;
          const copy=document.createElement('blockquote'),use=document.createElement('button');
          copy.translate=false;copy.dataset.personal='';copy.textContent=line;
          use.type='button';use.textContent=name+' · '+l('Use this version','Usar esta versão','Usar esta versão','Choisir cette version','Usar esta versión');
          use.onclick=()=>{if(blocked()||!ai.open)return;const orig=draft.value;put(line);previous=orig;undo.hidden=false;draft.focus()};
          results.append(copy,use);
        }
        if(results.childElementCount){
          status.textContent=l('Shared AI is busy right now—here are instant local options on your device. Nothing changes until you pick one.','A IA partilhada está ocupada agora—aqui tens opções locais instantâneas no teu dispositivo. Nada muda sem escolheres.','A IA compartilhada está ocupada agora—aqui estão opções locais instantâneas no seu aparelho. Nada muda até você escolher.','L’IA partagée est très sollicitée—voici des versions locales instantanées sur ton appareil. Rien ne change sans ton choix.','La IA compartida está ocupada ahora—aquí tienes opciones locales al instante en tu dispositivo. Nada cambia hasta que elijas.');
        }else{
          status.textContent=l('Shared AI is busy right now. You can keep editing privately here or build line by line below.','A IA partilhada está ocupada agora. Podes continuar a editar aqui ou montar frase a frase abaixo.','A IA compartilhada está ocupada agora. Você pode continuar editando aqui ou montar frase por frase abaixo.','L’IA partagée est très sollicitée. Tu peux continuer à écrire ici ou composer phrase par phrase ci-dessous.','La IA compartida está ocupada ahora. Puedes seguir editando aquí o armar la respuesta frase a frase abajo.');
          if(!draft.value.trim()){seed();parts.open=true}
        }
        return;
      }
      if(!response.ok)throw Error();
      const data=await response.json();
      if(request!==abort||blocked()||!ai.open)return;
      status.textContent='';
      let same=false;
      const normalized=(v:string)=>v.toLowerCase().replace(/[’']/g,"'").replace(/[.,!?\s]+/g,' ').trim();
      for(const [name,line] of [[l('Warm','Afectuosa','Acolhedora','Chaleureux','Cálido'),data.warm],[l('Direct','Directa','Direta','Direct','Directo'),data.direct]]){
        if(!line || (text===draft.value.trim()&&gaps(goal.value.trim(),line).length)||contradicts(text,line)||gaps(text,line).length||unsafeNotes(text,line)||backgroundOnly(line)||containsInstructions(line)||respectsSpace(line)||line.length>draft.maxLength&&draft.maxLength>0)continue;
        if(normalized(line)===normalized(text)){same=true;continue}
        const copy=document.createElement('blockquote'),use=document.createElement('button');
        copy.translate=false;copy.dataset.personal='';copy.textContent=line;
        use.type='button';use.textContent=name+' · '+l('Use this version','Usar esta versão','Usar esta versão','Choisir cette version','Usar esta versión');
        use.onclick=()=>{if(blocked()||!ai.open)return;const original=draft.value;put(line);previous=original;undo.hidden=false;draft.focus()};
        results.append(copy,use);
      }
      if(!results.childElementCount&&same){
        status.textContent=l('No wording changes suggested. Check that the offer, limit and question match what you meant.','Sem alterações sugeridas. Confirma a oferta, o limite e a pergunta.','Sem mudanças sugeridas. Confira a oferta, o limite e a pergunta.','Aucun changement proposé. Vérifie ton offre, ta limite et ta demande.','Sin cambios sugeridos. Revisa la oferta, el límite y la pregunta.');
        return;
      }
      if(!results.childElementCount)throw Error();
      // Only report a property that can be verified from the displayed alternatives.
      if(results.querySelectorAll('blockquote').length>1){
        const hint=document.createElement('p');hint.translate=false;
        hint.textContent=l('Read both aloud. Which one sounds like you?','Lê as duas em voz alta. Qual dirias tu?','Leia as duas em voz alta. Qual parece mais com você?','Lis les deux à voix haute. Laquelle te ressemble ?','Lee las dos en voz alta. ¿Cuál suena más a ti?');
        results.append(hint);
      }
    }catch{if(request===abort){status.textContent=unavailable()+' '+l('Use the prompts below to shape your own reply.','Usa as sugestões abaixo para escrever a tua resposta.','Use as sugestões abaixo para escrever sua resposta.','Aide-toi des pistes ci-dessous pour rédiger ta réponse.','Usa las pistas de abajo para escribir tu respuesta.');if(!draft.value.trim())seed();parts.open=true;}}
    finally{clearTimeout(timer);if(request===abort){run.disabled=false;request=undefined}}
  };
  undo.onclick=()=>{if(!blocked()){put(previous);draft.focus()}};
  goal.addEventListener('input',clear);
  draft.addEventListener('input',clear);
  sign?.addEventListener('change',updateSign);
  window.addEventListener('astral-language',()=>{clear();labels()});
  panel.querySelector('.confirm button:last-child')?.addEventListener('click',clear);
  labels();
  new MutationObserver(()=>{if(document.documentElement.classList.contains('keeping-space'))clear()}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  return {sync(){
    const hide=blocked()||respectsSpace(goal.value)||!goal.value.trim();
    if(hide && (ai.open||previous))clear();
    ai.hidden=log.box.hidden=hide;hideParts();
    const tip=panel.querySelector('.reply-insight');
    if(tip&&tip.previousElementSibling!==lens)lens.after(tip);
    if(hide&&parts.open)clearParts();
    syncStart();check();updateMirror();refreshParts();
    if(lens.hidden)remember.hidden=true;else updateSign();
    save.hidden=!draft.value.trim();
  }};
}
