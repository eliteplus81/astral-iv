import {cases,misses} from './venus-contract.mjs';
const origin=new URL(process.argv[2]).origin;
const jobs=cases.map((c,i)=>[i,...c]).filter(([i])=>!process.argv[3]||process.argv[3].split(',').includes(String(i+1)));
const total=jobs.length,times=[];
let pass=0;
async function run(){
 while(jobs.length){
 const [i,lang,before,text]=jobs.shift();
 const t=Date.now();
 try{
 const res=await fetch(origin+'/api/studio',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({action:'draft',consent:true,text,before,shareBefore:true,lang}),signal:AbortSignal.timeout(35000)});
 const body=await res.json(),ms=Date.now()-t;
 const lines=[body.warm,body.direct].filter(Boolean);
 const failures=lines.map(l=>misses(i,l));
 const ok=res.ok&&lines.length&&failures.every(f=>!f.length);
 if(ok){pass++;times.push(ms)}
 console.log(i+1,lang,res.headers.get('x-editor-revision'),ms,ok?'PASS':'FAIL',body.reason||'',JSON.stringify(failures),ok&&!process.env.SHOW_LINES?'':JSON.stringify(body));
 }catch(e){console.log(i+1,e.message)}
 }
}
await Promise.all([run(),run()]);
console.log({pass,total,median:times.sort((a,b)=>a-b)[Math.floor(pass/2)],max:times.at(-1)});
if(pass!==total)process.exitCode=1;