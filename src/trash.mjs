// Estado local separado dos bytes do manifesto; nenhuma exclusão automática.
import {recordGroups,MAX_GROUPS,MAX_VERSIONS,LOCAL_PAYLOAD_LIMIT} from './limits.mjs';
const enc=new TextEncoder();
export const activeRecords=records=>records.filter(r=>!r.deletedAt);
export const trashedRecords=records=>records.filter(r=>!!r.deletedAt);
export function checkWorkspace(records){
 const {roots,members}=recordGroups(records),active=activeRecords(records),activeGroups=new Map();
 if(records.length>1000)throw Error('Limite de 1000 cópias locais, incluindo a lixeira.');
 let bytes=0;
 for(const r of records){bytes+=enc.encode(JSON.stringify(r)).byteLength+1;if(bytes>LOCAL_PAYLOAD_LIMIT)throw Error('Capacidade local de aproximadamente 16 MiB atingida. Exporte e exclua definitivamente cópias da lixeira antes de adicionar dados.');}
 const byId=new Map(records.map(r=>[r.id,r]));
 for(const r of active){const m=JSON.parse(r.manifest),key=roots.get(r.id),count=(activeGroups.get(key)??0)+1;activeGroups.set(key,count);
  if(m.previous&&byId.get(m.previous.id)?.deletedAt)throw Error('Restaure primeiro o manifesto anterior.');
  if(count>MAX_VERSIONS||m.revision>MAX_VERSIONS)throw Error('Limite de 10 versões por grupo (incluindo a inicial) atingido.');
 }
 if(activeGroups.size>MAX_GROUPS)throw Error('Limite de 10 grupos de registros ativos atingido.');
 return {groups:activeGroups.size,versions:active.length,bytes};
}
export function summarizeWorkspace(records){try{const {roots}=recordGroups(records),a=activeRecords(records);let overLimit=false;try{checkWorkspace(records)}catch{overLimit=true;}return {groups:new Set(a.map(r=>roots.get(r.id))).size,versions:a.length,overLimit};}catch{return {groups:null,versions:activeRecords(records).length,overLimit:true};}}
export function familyTargets(records,id,deleted){const {roots}=recordGroups(records),root=roots.get(id);if(!root)throw Error('Registro não encontrado.');return records.filter(r=>roots.get(r.id)===root&&Boolean(r.deletedAt)===deleted);}
export function planTrash(records,targets,operation,at=new Date().toISOString()){
 if(!Array.isArray(targets)||!targets.length||new Set(targets.map(r=>r.id)).size!==targets.length)throw Error('Seleção inválida.');
 const ids=new Set(targets.map(r=>r.id)),map=new Map(records.map(r=>[r.id,r]));
 for(const target of targets){const current=map.get(target.id);if(!current||JSON.stringify(current)!==JSON.stringify(target))throw Error('Registro alterado em outra aba. Atualize e tente novamente.');if(Boolean(current.deletedAt)!==(operation!=='trash'))throw Error('Estado do registro alterado.');}
 if(operation==='trash'||operation==='purge')for(const r of records){const p=JSON.parse(r.manifest).previous;if(p&&ids.has(p.id)&&!ids.has(r.id)&&(operation==='purge'||!r.deletedAt))throw Error('Selecione também as revisões dependentes, ou mova primeiro as versões mais recentes.');}
 if(operation==='purge')return records.filter(r=>!ids.has(r.id));
 if(operation!=='trash'&&operation!=='restore')throw Error('Operação desconhecida.');
 const next=records.map(r=>{if(!ids.has(r.id))return r;if(operation==='trash')return {...r,deletedAt:at};const {deletedAt,...active}=r;return active;});
 if(operation==='restore')checkWorkspace(next);
 return next;
}
