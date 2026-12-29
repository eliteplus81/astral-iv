// One session per consented request. A successful inference is the availability
// check. Never retry refusals or negative reviews on a more permissive model.
const primary='@cf/deepseek-ai/deepseek-v4.1-flash-1214';
const backup='@cf/openai/gpt-oss-120b';

function unavailable(error){
  const message=String(error?.message||'');
  if(/quota|neurons|daily limit|insufficient credit|rate limit|safety|moderation|refus|policy|blocked/i.test(message))return false;
  return [403,404,502,503].includes(Number(error?.status))||
    /model.*(?:not found|unavailable|not available|not enabled|not deployed|not supported|access denied)|permission denied|not authorized|requires? (?:a )?paid|upgrade.*plan|no such model|capacity|overloaded|temporarily unavailable/i.test(message);
}

function finalValue(result){
  // Do not use reasoning, tool calls or arbitrary nested JSON as a final reply.
  const message=result?.choices?.[0]?.message;
  if(message?.refusal||result?.incomplete_details||result?.choices?.[0]?.finish_reason==='length')return null;
  const final=result?.output?.find?.(part=>part.type==='message'&&part.role==='assistant');
  return result?.response??message?.content??final?.content?.find?.(part=>part.type==='output_text')?.text??null;
}

// Accept a complete final object only. Never extract a verdict from prose.
export function parseFinal(value){
  if(typeof value==='string'){
    try{value=JSON.parse(value)}catch{return null}
  }
  return value&&typeof value==='object'&&!Array.isArray(value)?value:null;
}

export function editorSession(ai,headers,signal){
  let selected=primary;
  const started=Date.now();
  return async(stage,options)=>{
    for(;;){
      if(signal?.aborted)throw Error('Request cancelled');
      const at=Date.now();
      const remaining=30000-(at-started);
      if(remaining<1000)throw Error('Editor timeout');
      const preferred=selected===primary;
      const label=selected.split('/').at(-1);
      headers['X-Editor-'+stage]=label;
      let timer;
      try{
        const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Editor timeout')),remaining)});
        const result=await Promise.race([timeout,ai.run(selected,{
          ...options,reasoning_effort:preferred?'none':'low',max_tokens:stage==='Writer'?(preferred?600:1536):(preferred?120:1024),
          messages:options.messages.map(m=>m.role!=='system'?m:{...m,content:m.content+
            ' Be concise. Distinguish relief at being told something from relief about the event. Never revive a joke the writer is trying to repair. Return only the final JSON object with these fields: '+options.response_format.json_schema.required.join(', ')+'.'})
        })]);
        return {response:finalValue(result)};
      }catch(error){
        if(!preferred||!unavailable(error))throw error;
        selected=backup;
      }finally{
        clearTimeout(timer);
        const timing=stage.toLowerCase()+'-'+(preferred?'primary':'fallback')+';dur='+(Date.now()-at);
        headers['Server-Timing']=[headers['Server-Timing'],timing].filter(Boolean).join(', ');
      }
    }
  };
}
