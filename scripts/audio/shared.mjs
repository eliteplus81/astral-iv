import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
export const workspace='.cache/venus-audio';
export const languages=['en','fr','es','pt-BR','pt-PT'];
export const idFor=(path,lang)=>lang+'/'+(path.slice(1,-1)||'home');
export const hash=data=>createHash('sha256').update(data).digest('hex').slice(0,24);
export const read=file=>JSON.parse(readFileSync(file,'utf8'));
export function save(file,obj){
  mkdirSync(dirname(file),{recursive:true});
  writeFileSync(file,JSON.stringify(obj,null,2)+'\n');
}
