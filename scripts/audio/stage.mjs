import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { hash, workspace, read, idFor } from './shared.mjs';

export function stageAudio(output,routes,preview=null){
  if(!preview && process.env.VENUS_AUDIO!=='1')return;
  const available=preview||read('journal/audio/releases.json');
  const byPath=new Map();
  if(!Object.keys(available).length)throw Error('No approved recordings. Unset VENUS_AUDIO to ship text only.');
  const assets=join(output,'assets');
  mkdirSync(assets,{recursive:true});
  const addAsset=(name,ext,bytes)=>{
    const file=name+'-'+hash(bytes)+'.'+ext;
    writeFileSync(join(assets,file),bytes);
    return '/assets/'+file;
  };
  const css=addAsset('listen','css',readFileSync('journal/audio/player.css'));
  const js=addAsset('listen','js',readFileSync('journal/audio/player.js'));
  for(const [id,record] of Object.entries(available)){
    const {path,lang,digest,fixture,chapters,duration,remote}=record;
    if(!routes.includes(path)||idFor(path,lang)!==id||!chapters.length||!Number.isFinite(duration)||
       !/^[0-9a-f]{24}$/.test(digest)||(!preview&&fixture))throw Error('Invalid audio edition '+id);
    let url=remote;
    if(remote){
      if(new URL(remote).protocol!=='https:'||!remote.endsWith('/'+digest+'.mp3'))throw Error('Invalid audio URL');
    }else{
      const bytes=readFileSync(workspace+(fixture?'/fixtures/'+id:'/approved/'+digest)+'.mp3');
      if(hash(bytes)!==digest||bytes.length>24*1024*1024)throw Error('Check local file or use R2 for '+id);
      url=addAsset('listen','mp3',bytes);
    }
    if(!byPath.has(path))byPath.set(path,{});
    const transcript=addAsset('transcript','json',JSON.stringify(chapters));
    byPath.get(path)[lang]={digest,duration,transcript,url,fixture:!!fixture};
  }
  for(const [path,versions] of byPath){
    const data=JSON.stringify(versions).replaceAll('<','\\u003c');
    for(const prefix of ['','share/fr','share/es','share/pt-PT','share/pt-BR']){
      const file=join(output,prefix,path,'index.html');
      if(!existsSync(file))continue;
      const html=readFileSync(file,'utf8');
      if(html.includes('id="listening-editions"'))throw Error('Build a fresh text edition first');
      writeFileSync(file,html.replace('</head>',()=>'<link rel="stylesheet" href="'+css+'"></head>')
        .replace('</body>',()=>'<script type="application/json" id="listening-editions">'+data+'</script><script type="module" src="'+js+'"></script></body>'));
    }
  }
  console.log('Listening enabled on',byPath.size,'pages for',Object.keys(available).length,'recordings.');
}
