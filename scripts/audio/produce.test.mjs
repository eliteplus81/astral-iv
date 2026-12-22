import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, readFileSync, copyFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { plan, produce, samples } from './produce.mjs';
import { stageAudio } from './stage.mjs';
import { languages, workspace, save } from './shared.mjs';

const source={id:'en/example',title:'A conversation',lang:'en',path:'/example/',format:'conversation',
  sections:[{heading:'A conversation',lines:['Mia: Would you text again?','Jo: I would ask about the booking.']}]};
test('Audio preserves locale and splits on a UTF-8 budget',()=>{
  for(const lang of languages){
    const episode={...source,lang,format:'solo',sections:[{heading:'A conversation',lines:['où '.repeat(3000)]}]};
    const jobs=plan(episode);
    assert(jobs.length>1);
    assert.equal(jobs.flatMap(j=>j.turns).map(t=>t.text).join(' ').trim(),'A conversation '+'où '.repeat(3000).trim());
    for(const {request} of jobs){
      assert(Buffer.byteLength(request.input.text)<=4000);
      assert.equal(request.voice.languageCode,({en:'en-US',fr:'fr-FR',es:'es-ES'})[lang]||lang);
      assert.equal(request.voice.name,'Aoede');
    }
  }
  const [{request}]=plan(source);
  assert.deepEqual(request.voice.multiSpeakerVoiceConfig.speakerVoiceConfigs.map(v=>v.speakerAlias),['Mia','Jo']);
  assert.throws(()=>samples(Buffer.from('invalid')));
});
test('Rendering stops at the request limit, validates WAV and reuses unchanged parts',async()=>{
  const cwd=process.cwd(),sandbox=mkdtempSync(join(tmpdir(),'venus-voice-'));
  const previous=globalThis.fetch;
  const env=process.env;
  let calls=0;
  try{
    process.chdir(sandbox);
    process.env={...env,GOOGLE_ACCESS_TOKEN:'test-only',GOOGLE_CLOUD_PROJECT:'test-only'};
    globalThis.fetch=async (url,opts)=>{
      calls++;
      assert.equal(url,'https://texttospeech.googleapis.com/v1/text:synthesize');
      assert.equal(JSON.parse(opts.body).voice.modelName,'gemini-2.5-flash-tts');
      const wav=Buffer.alloc(48044);
      wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);
      wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);
      wav.writeUInt32LE(24000,24);wav.writeUInt32LE(48000,28);wav.writeUInt16LE(2,32);
      wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(48000,40);
      for(let i=0;i<24000;i++)wav.writeInt16LE(Math.round(2000*Math.sin(i/15)),44+i*2);
      return Response.json({audioContent:wav.toString('base64')});
    };
    await assert.rejects(produce(source,0),/uncached/);
    assert.equal(calls,0);
    const render=await produce(source,1);
    assert.equal(calls,1);
    assert(readFileSync(workspace+'/renders/en/example.mp3').length>5000);
    assert.equal(render.duration,1.42);
    // Simulate an approved Pages master in an isolated root, never in the working catalogue.
    mkdirSync('journal/audio',{recursive:true});
    for(const file of ['player.js','player.css'])copyFileSync(join(cwd,'journal/audio',file),'journal/audio/'+file);
    mkdirSync('out/example',{recursive:true});
    const shell='<html><head></head><body></body></html>';
    writeFileSync('out/example/index.html',shell);
    mkdirSync(workspace+'/approved',{recursive:true});
    copyFileSync(workspace+'/renders/en/example.mp3',workspace+'/approved/'+render.digest+'.mp3');
    save('journal/audio/releases.json',{[source.id]:render});
    process.env.VENUS_AUDIO='0';
    stageAudio('out',[source.path]);
    assert.equal(readFileSync('out/example/index.html','utf8'),shell);
    process.env.VENUS_AUDIO='1';
    stageAudio('out',[source.path]);
    const page=readFileSync('out/example/index.html','utf8');
    const manifest=JSON.parse(page.match(/id="listening-editions">([^<]+)</)[1]);
    assert.deepEqual(Object.keys(manifest),['en']);
    assert.equal(manifest.en.digest,render.digest);
    assert.equal(JSON.parse(readFileSync(join('out',manifest.en.transcript),'utf8'))[0].title,source.title);
    assert(!page.includes('test-only'));
    writeFileSync('out/example/index.html',shell);
    save('journal/audio/releases.json',{[source.id]:{...render,fixture:true}});
    assert.throws(()=>stageAudio('out',[source.path]),/Invalid audio edition/);
    const remote='https://audio.example.org/episodes/'+render.digest+'.mp3';
    save('journal/audio/releases.json',{[source.id]:{...render,remote}});
    stageAudio('out',[source.path]);
    assert(readFileSync('out/example/index.html','utf8').includes(remote));
    assert.equal((await produce(source,0)).digest,render.digest);
    assert.equal(calls,1);
    await assert.rejects(produce({...source,guest:'Leda'},0),/uncached/);
  }finally{
    globalThis.fetch=previous;process.env=env;process.chdir(cwd);
    rmSync(sandbox,{recursive:true,force:true});
  }
});
