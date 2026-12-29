import {chromium} from 'playwright-core';
const base=process.argv[2]||'https://venus-in-drafts.pages.dev/';
const b=await chromium.launch({channel:'chrome'});
try{
const context=await b.newContext({viewport:{width:390,height:844}});
const p=await context.newPage();
p.setDefaultTimeout(12000);
p.on('pageerror',e=>console.error(e.message));
await p.addInitScript(()=>{
 window.busy=[];
 new PerformanceObserver(list=>window.busy.push(...list.getEntries().map(x=>Math.round(x.duration)))).observe({type:'longtask',buffered:true});
});
for(const path of ['','#archive','plan/#own','signs/libra/','the-quietest-person-already-decided/','casebook/#sample']){
 if(path.startsWith('#'))await p.goto('about:blank');
 await p.goto(base+path,{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>performance.getEntriesByName('first-contentful-paint').length>0,null,{timeout:6500}).catch(()=>{});await p.waitForTimeout(950);
 console.log(path||'home',await p.evaluate(()=>({
 dcl:Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd),
 paint:Math.round(performance.getEntriesByName('first-contentful-paint')[0]?.startTime),
 busy:window.busy.slice(0,5),over:document.documentElement.scrollWidth-innerWidth,
 jsKB:Math.round(performance.getEntriesByType('resource').filter(x=>x.name.endsWith('.js')).reduce((n,a)=>n+a.transferSize,0)/1000)
 })));
 if(path===''){
  await p.locator('.replay-panel>summary').first().click();
  console.log('draft keystroke ms',await p.locator('[id$=-meant]:visible').first().evaluate(box=>{
   const times=[];
   for(const c of "I can cover two shifts but I need Sunday off."){
    const start=performance.now();
    box.value+=c;
    box.dispatchEvent(new Event('input',{bubbles:true}));void box.offsetHeight;
    times.push(performance.now()-start);
   }
   times.sort((a,b)=>a-b);
   return {median:Math.round(times[Math.floor(times.length*.5)]),p95:Math.round(times[Math.floor(times.length*.95)]),worst:Math.round(times.at(-1))};
  }));
 }
 if(path==='#archive')console.log('search ms',await p.evaluate(()=>{
 const box=document.querySelector('#journal-search');const times=[];
 for(const letter of 'birthday dinner'){const t=performance.now();box.value+=letter;box.dispatchEvent(new Event('input',{bubbles:true}));void document.body.offsetHeight;times.push(performance.now()-t)}
 return {max:Math.round(Math.max(...times)),mean:Math.round(times.reduce((a,b)=>a+b)/times.length),count:document.querySelectorAll('.catalogue li:not([hidden])').length};
 }));
}
await p.goto(base,{waitUntil:'domcontentloaded'});
for(const id of ['fr','pt-PT','pt-BR','es','en','fr']){
 const t=await p.evaluate(()=>performance.now());
 await p.locator('.language-control select').first().selectOption(id);
 await p.waitForFunction(id=>document.documentElement.lang===id,id);
 const end=await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(performance.now())))));
 console.log(id,'switch ms',Math.round(end-t));
}
}finally{await b.close()}