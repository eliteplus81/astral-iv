// This file is staged only for approved editions. Nothing is sent to a speech service.
(() => {
  const editions=JSON.parse(document.getElementById('listening-editions').textContent);
  const labels={
    en:['Listen','AI narration','Chapter','Speed','Transcript','Resume','Audio unavailable. You can still read this page.','Retry','Test tone'],
    'pt-PT':['Ouvir','Narração por IA','Capítulo','Velocidade','Transcrição','Retomar','Áudio indisponível. Podes continuar a ler.','Tentar de novo','Som de teste'],
    'pt-BR':['Ouvir','Narração por IA','Capítulo','Velocidade','Transcrição','Continuar','Áudio indisponível. Você pode continuar lendo.','Tentar novamente','Som de teste'],
    fr:['Écouter','Narration par IA','Chapitre','Vitesse','Transcription','Reprendre','Audio indisponible. Vous pouvez continuer à lire.','Réessayer','Son de test'],
    es:['Escuchar','Narración con IA','Capítulo','Velocidad','Transcripción','Continuar','Audio no disponible. Puedes seguir leyendo.','Reintentar','Tono de prueba']
  };
  const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n};
  const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  let cleanup=()=>{},current;
  function mount(){
    const lang=document.documentElement.lang;
    if(current===lang)return;
    cleanup();cleanup=()=>{};current=lang;
    const info=editions[lang];
    if(!info)return;
    const [listen,ai,chapter,speed,transcript,resume,fail,retry,test]=labels[lang];
    const root=el('details');
    root.className='voice-edition';root.translate=false;
    const summary=el('summary');
    const glyph=el('span');glyph.className='voice-record';glyph.setAttribute('aria-hidden','true');
    const key='venus.listen.'+lang+'.'+location.pathname+'.'+info.digest;
    const get=()=>{try{return Number(localStorage.getItem(key))||0}catch{return 0}};
    const start=get();
    const title=el('strong',start>0?resume+' · '+clock(start):listen);
    summary.append(glyph,title,el('span',(info.fixture?test:ai)+' · '+clock(info.duration)));
    root.append(summary);
    const home=document.querySelector('.library-intro');
    if(home)home.append(root);
    else {
      const at=document.querySelector('main .post-header,main .portrait-banner,main .portrait-index,main .case-heading,main.planner > header,main.research-guide > header,main.gallery h1,main .group-case h1');
      if(at)at.after(root);else document.querySelector('main')?.prepend(root);
    }
    const audio=el('audio');
    audio.controls=true;audio.preload='none';audio.setAttribute('aria-label',listen);
    const panel=el('div'),status=el('p'),again=el('button',retry);
    status.setAttribute('role','status');again.type='button';again.hidden=true;
    panel.className='voice-panel';
    const fields=el('div');fields.className='voice-fields';
    function select(name,opts) {
      const label=el('label',name),box=el('select');
      for (const [v,text] of opts)box.add(new Option(text,String(v)));
      label.append(box);fields.append(label);return box;
    }
    let chapters=[];
    const jumps=select(chapter,[]);
    jumps.parentElement.hidden=true;
    const rates=select(speed,[.75,1,1.15,1.25,1.5,1.75,2].map(n=>[n,n.toLocaleString(lang)+'×']));
    rates.value='1';
    const script=el('details');script.append(el('summary',transcript));
    script.hidden=true;
    async function getText(){
      if(chapters.length)return;
      try{
        const response=await fetch(info.transcript);
        if(!response.ok)throw Error();
        const rows=await response.json();
        if(removed||chapters.length)return;
        chapters=rows;
        for(const c of chapters){
          jumps.add(new Option(clock(c.at)+'  '+c.title,String(c.at)));
          const segment=el('div');segment.append(el('strong',c.title),...c.lines.map(s=>el('p',s)));script.append(segment);
        }
        jumps.parentElement.hidden=chapters.length<2;
        script.hidden=false;
        update();
      }catch{
        if(!removed){status.textContent=transcript+' · '+retry;again.hidden=false}
      }
    }
    panel.append(audio,status,again,fields,script);root.append(panel);
    let last=0,started=false,pending=start,removed=false;
    function save(){
      if(!started||audio.readyState===0)return;
      const time=Math.floor(audio.currentTime);
      try{
        if(audio.ended||time<2||audio.duration-time<1)localStorage.removeItem(key);
        else localStorage.setItem(key,String(time));
      }catch{}
    }
    function update(){
      const t=audio.currentTime;
      if(document.activeElement!==jumps)jumps.selectedIndex=Math.max(0,chapters.findLastIndex(c=>c.at<=t+.05));
      title.textContent=t>=2&&!audio.ended?(audio.paused?resume+' · ':'')+clock(t):listen;
      if(Math.abs(t-last)>=5){last=t;save()}
    }
    audio.onloadedmetadata=()=>{
      if(pending>0&&pending<audio.duration)audio.currentTime=pending;
      pending=0;audio.playbackRate=Number(rates.value);started=true;
    };
    audio.ontimeupdate=update;
    audio.onpause=()=>{save();update()};
    audio.onended=()=>{save();title.textContent=listen};
    audio.onratechange=()=>{if([...rates.options].some(o=>Number(o.value)===audio.playbackRate))rates.value=String(audio.playbackRate)};
    rates.onchange=()=>{audio.defaultPlaybackRate=audio.playbackRate=Number(rates.value)};
    jumps.onchange=()=>{
      if(audio.readyState)audio.currentTime=Number(jumps.value);else pending=Number(jumps.value);
      audio.play().catch(()=>{});
    };
    audio.onerror=()=>{if(!removed){status.textContent=fail;again.hidden=false}};
    function load(){
      status.textContent='';again.hidden=true;
      getText();
      if(!audio.hasAttribute('src')||audio.error){audio.preload='metadata';audio.src=info.url}
    }
    again.onclick=()=>{pending=get();load()};
    root.ontoggle=()=>{if(root.open&&!audio.hasAttribute('src'))load();else if(!root.open)audio.pause()};
    window.addEventListener('pagehide',save);
    cleanup=()=>{
      removed=true;save();started=false;audio.pause();audio.removeAttribute('src');audio.load();
      window.removeEventListener('pagehide',save);root.remove();
    };
  }
  window.addEventListener('astral-language',mount);
  mount();
})();
