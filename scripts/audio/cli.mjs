import { cpSync, copyFileSync, existsSync, mkdirSync, readFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { hash, read, save, workspace } from './shared.mjs';
import { prepare } from './prepare.mjs';
import { plan, produce } from './produce.mjs';
import { stageAudio } from './stage.mjs';

const [command,...args]=process.argv.slice(2);
const id=args[0]?.startsWith('--')?undefined:args.shift();
const option=name=>args.includes(name)?args[args.indexOf(name)+1]:undefined;
const catalog=()=>read(workspace+'/catalog.json');
function script(row){
  const source=read(workspace+'/scripts/'+row.id+'.json');
  const override='journal/audio/scripts/'+row.id+'.json';
  if(!existsSync(override))return source;
  const edited=read(override);
  if(edited.revision!==source.revision||edited.id!==source.id||edited.lang!==source.lang||edited.path!==source.path)
    throw Error('Review edited script against the latest article: '+row.id);
  return edited;
}
function selected(){
  const row=catalog().find(e=>e.id===id);
  if(!row)throw Error('Choose one ID from '+workspace+'/catalog.json');
  return script(row);
}
const registry='journal/audio/releases.json';
if(command==='prepare')await prepare(id);
else if(command==='plan'){
  const rows=id?[selected()]:catalog().map(script);
  const jobs=rows.flatMap(plan);
  const keys=new Set(jobs.map(j=>j.key));
  const missing=[...keys].filter(k=>!existsSync(workspace+'/parts/'+k+'.wav'));
  console.log({episodes:rows.length,segments:jobs.length,uncachedCalls:missing.length,
    words:jobs.flatMap(j=>j.turns).reduce((a,t)=>a+t.text.split(/\s+/).length,0)});
  if(id)save(workspace+'/requests/'+id+'.json',jobs.map(j=>j.request));
}else if(command==='sample'){
  const original=selected();
  const section=original.sections[0];
  const sample={...original,id:'samples/'+id,sections:[{...section,lines:section.lines.slice(0,9)}]};
  if(plan(sample).length!==1)throw Error('Shorten the opening for a single sample request.');
  await produce(sample,Number(option('--max-calls')));
  console.log('Audition only:',workspace+'/renders/'+sample.id+'.mp3');
}else if(command==='render'){
  const row=selected();
  const result=await produce(row,Number(option('--max-calls')));
  console.log('Review',workspace+'/renders/'+id+'.mp3','and its transcript. Recording ID:',result.digest);
}else if(command==='approve'){
  const row=selected();
  const file=workspace+'/renders/'+id;
  const info=read(file+'.json'),bytes=readFileSync(file+'.mp3');
  if(info.fixture||info.id!==id||info.revision!==row.revision||info.digest!==args[0]||hash(bytes)!==info.digest||
      info.scriptHash!==hash(JSON.stringify(plan(row))))throw Error('Recording or script changed. Review before approval.');
  if(args.includes('--r2')){
    const {VENUS_R2_BUCKET:bucket,VENUS_AUDIO_ORIGIN:origin}=process.env;
    if(!/^[a-z0-9-]{3,63}$/.test(bucket||'')||!origin||!/^https:\/\/[a-z0-9.-]+$/i.test(origin))throw Error('Set VENUS_R2_BUCKET and VENUS_AUDIO_ORIGIN.');
    const key='episodes/'+info.digest+'.mp3';
    execFileSync(process.execPath,[process.env.npm_execpath,'exec','--yes','--package=wrangler@4.169.0','--','wrangler','r2','object','put',bucket+'/'+key,'--remote','--file',file+'.mp3','--content-type','audio/mpeg','--cache-control','public, max-age=31536000, immutable'],{stdio:'inherit'});
    info.remote=origin+'/'+key;
    const probe=await fetch(info.remote,{headers:{Range:'bytes=0-31'}});
    if(probe.status!==206||!Buffer.from(await probe.arrayBuffer()).equals(bytes.subarray(0,32)))throw Error('R2 range check failed. Not registered.');
  }else{
    if(bytes.length>24*1024*1024)throw Error('Use --r2 for long episodes.');
    mkdirSync(workspace+'/approved',{recursive:true});
    copyFileSync(file+'.mp3',workspace+'/approved/'+info.digest+'.mp3');
  }
  const releases=read(registry);
  releases[id]=info;
  save(registry,releases);
  console.log('Approved locally. Build with VENUS_AUDIO=1 to include the player.');
}else if(command==='demo'||command==='preview'){
  const rows=catalog();
  const chosen=id?[selected()]:rows.map(script);
  const versions={};
  let tone;
  for(const row of chosen){
    if(command==='demo'){
      const sections=row.sections.slice(0,2).map(s=>({...s,lines:s.lines.slice(0,2)}));
      if(!tone)tone=await produce({...row,sections:[{heading:'One',lines:['Test']},{heading:'Two',lines:['Test']}]},0,true);
      const target=workspace+'/fixtures/'+row.id+'.mp3';
      mkdirSync(resolve(target,'..'),{recursive:true});
      if(tone.id!==row.id)copyFileSync(workspace+'/fixtures/'+tone.id+'.mp3',target);
      versions[row.id]={...tone,id:row.id,path:row.path,lang:row.lang,chapters:sections.map((s,i)=>({...s,title:s.heading,at:tone.chapters[i].at}))};
    }else{
      const file=workspace+'/renders/'+row.id;
      if(!existsSync(file+'.json'))continue;
      const meta=read(file+'.json');
      if(meta.scriptHash!==hash(JSON.stringify(plan(row))))throw Error('Stale recording '+row.id);
      mkdirSync(workspace+'/approved',{recursive:true});
      copyFileSync(file+'.mp3',workspace+'/approved/'+meta.digest+'.mp3');
      versions[row.id]=meta;
    }
  }
  const dir=mkdtempSync(workspace+'/preview-');
  cpSync('dist-journal',dir,{recursive:true});
  stageAudio(dir,rows.map(e=>e.path),versions);
  console.log('Preview folder',dir);
  if(!args.includes('--build-only')){
    const {preview}=await import('vite');
    const server=await preview({configFile:false,build:{outDir:resolve(dir)},preview:{host:'127.0.0.1',port:4376,strictPort:true}});
    server.printUrls();
  }
}else console.log('Use prepare, plan, sample, render, demo, preview or approve. See journal/audio/README.md.');
