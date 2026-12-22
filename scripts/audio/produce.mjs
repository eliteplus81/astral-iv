import { Mp3Encoder } from '@breezystack/lamejs';
import { existsSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { hash, save, workspace } from './shared.mjs';

const dialects = {
  en:['en-US','contemporary American English'], es:['es-ES','Spanish from Spain'],
  fr:['fr-FR','French from France'], 'pt-PT':['pt-PT','European Portuguese from Portugal'],
  'pt-BR':['pt-BR','Brazilian Portuguese']
};
const rate=24000;
const modelName='gemini-2.5-flash-tts';

export function plan(episode) {
  const [languageCode,dialect]=dialects[episode.lang];
  const lead=episode.lead||'Aoede', guest=episode.guest||'Kore';
  const style={
    solo:'An intimate solo reading. Leave space after each reflective question. Treat sign names as ordinary words.',
    essay:'An editorial audio essay. Slow down for the consequence. Let quoted messages sound like real texts.',
    conversation:'A thoughtful conversation between friends. Mia asks and wonders aloud. Jo responds with curiosity and a grounded perspective.'
  }[episode.format];
  if(!style) throw Error('Unknown format');
  const prompt='Speak in '+dialect+'. '+style+' Sound contemporary, warm and unhurried, without radio hype. Read exactly as written, with pauses at paragraph breaks. No introductions, improvisation, sound effects or music.';
  const requests=[];
  for (const [chapter,section] of episode.sections.entries()) {
    let turns=[];
    const flush=()=>{
      if(!turns.length)return;
      const voices=[...new Set(turns.map(t=>t.speaker))];
      const voice={languageCode,modelName};
      if(voices.length===1) voice.name=voices[0]==='Mia'?lead:guest;
      else voice.multiSpeakerVoiceConfig={speakerVoiceConfigs:[
        {speakerAlias:'Mia',speakerId:lead},{speakerAlias:'Jo',speakerId:guest}
      ]};
      const text=turns.map(t=>(voices.length>1?t.speaker+': ':'')+t.text).join('\n');
      const request={input:{text,prompt},voice,audioConfig:{audioEncoding:'LINEAR16',sampleRateHertz:rate}};
      if(Buffer.byteLength(text)>4000)throw Error('Chapter too long');
      requests.push({chapter,turns,request,key:hash(JSON.stringify(request))});
      turns=[];
    };
    const lines=[...(chapter===0&&section.heading!==episode.title?[episode.title]:[]),section.heading,...section.lines];
    let speaker='Mia';
    for(const [i,line] of lines.entries()) {
      if(typeof line!=='string'||!line.trim()) throw Error('Invalid script line');
      if(episode.format==='conversation' && i && (i===1 || lines[i-1].endsWith('?') || line.length>120)) speaker=speaker==='Mia'?'Jo':'Mia';
      const explicit=line.match(/^(Mia|Jo):\s+/);
      if(explicit) speaker=explicit[1];
      let remaining=line.slice(explicit?.[0].length||0).replace(/\bAstral IV\b/g,({en:'Astral Four',fr:'Astral Quatre',es:'Astral Cuatro'})[episode.lang]||'Astral Quatro');
      while(remaining) {
        let part=remaining;
        if(Buffer.byteLength(part)>3250) {
          let end=3000;
          while(Buffer.byteLength(part.slice(0,end))>3250)end-=100;
          const cut=part.lastIndexOf(' ',end);
          if(cut<1) throw Error('Unbroken text in script');
          part=remaining.slice(0,cut);
        }
        if(turns.reduce((n,t)=>n+Buffer.byteLength(t.text)+8,0)+Buffer.byteLength(part)>3600)flush();
        turns.push({speaker,text:part});
        remaining=remaining.slice(part.length).trim();
      }
    }
    flush();
  }
  if(!requests.length)throw Error('Empty script');
  return requests;
}

export function samples(wav) {
  if(wav.toString('ascii',0,4)!=='RIFF'||wav.toString('ascii',8,12)!=='WAVE')throw Error('Expected WAV');
  let valid=false;
  for(let i=12;i+8<=wav.length;){
    const tag=wav.toString('ascii',i,i+4),size=wav.readUInt32LE(i+4);
    i+=8;
    if(i+size>wav.length)throw Error('Truncated WAV');
    if(tag==='fmt ')valid=wav.readUInt16LE(i)===1&&wav.readUInt16LE(i+2)===1&&wav.readUInt32LE(i+4)===rate&&wav.readUInt16LE(i+14)===16;
    if(tag==='data'&&valid&&size>0&&size%2===0)return new Int16Array(wav.buffer,wav.byteOffset+i,size/2);
    i+=size+size%2;
  }
  throw Error('Expected mono 24 kHz 16-bit PCM');
}

async function synthesize(request) {
  const {GOOGLE_CLOUD_PROJECT,GOOGLE_ACCESS_TOKEN}=process.env;
  if(!GOOGLE_CLOUD_PROJECT||!GOOGLE_ACCESS_TOKEN)throw Error('Set GOOGLE_CLOUD_PROJECT and a short-lived GOOGLE_ACCESS_TOKEN in this shell.');
  const response=await fetch('https://texttospeech.googleapis.com/v1/text:synthesize',{
    method:'POST',signal:AbortSignal.timeout(180000),
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+GOOGLE_ACCESS_TOKEN,'x-goog-user-project':GOOGLE_CLOUD_PROJECT},
    body:JSON.stringify(request)
  });
  if(!response.ok)throw Error('Google Cloud TTS returned HTTP '+response.status+'. Stopped without automatic retries.');
  const wav=Buffer.from((await response.json()).audioContent,'base64');
  samples(wav);
  return wav;
}

export async function produce(episode,limit,fixture=false) {
  const jobs=plan(episode), dir=workspace+'/parts';
  const missing=new Set(jobs.filter(j=>!existsSync(dir+'/'+j.key+'.wav')).map(j=>j.key));
  if(!fixture&&(!Number.isInteger(limit)||limit<0||missing.size>limit)) throw Error(missing.size+' uncached requests. Supply --max-calls N to allow at most N requests.');
  mkdirSync(dir,{recursive:true});
  const encoder=new Mp3Encoder(1,rate,80), blocks=[], chapters=[];
  let frames=0;
  function encode(pcm) {
    for(let i=0;i<pcm.length;i+=1152) blocks.push(Buffer.from(encoder.encodeBuffer(pcm.subarray(i,i+1152))));
    frames+=pcm.length;
  }
  for(const job of jobs){
    const file=dir+'/'+job.key+'.wav';
    if(!chapters[job.chapter]) chapters.push({at:frames/rate,title:episode.sections[job.chapter].heading,lines:[]});
    let pcm;
    if(fixture) {
      pcm=Int16Array.from({length:rate*4},(_,i)=>Math.round(600*Math.sin(2*Math.PI*(220+job.chapter*40)*i/rate)));
    } else {
      if(!existsSync(file))writeFileSync(file,await synthesize(job.request));
      pcm=samples(readFileSync(file));
      if(pcm.length/rate>=650) throw Error('Possible truncation. Shorten chapter and review.');
    }
    encode(pcm);
    encode(new Int16Array(rate*.42));
    chapters.at(-1).lines.push(...job.turns.map(t=>t.text));
  }
  blocks.push(Buffer.from(encoder.flush()));
  const mp3=Buffer.concat(blocks),digest=hash(mp3);
  const meta={scriptHash:hash(JSON.stringify(jobs)),id:episode.id,path:episode.path,lang:episode.lang,revision:episode.revision,fixture,
    digest,duration:frames/rate,chapters};
  const dest=workspace+(fixture?'/fixtures/':'/renders/')+episode.id;
  save(dest+'.json',meta);
  writeFileSync(dest+'.mp3',mp3);
  return meta;
}
