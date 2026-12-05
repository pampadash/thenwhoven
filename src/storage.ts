import {mergeArtifacts,normalizeArtifacts} from './proofs.mjs';
import {validateStored} from './backup.mjs';
import {checkCapacity,hasChildren} from './limits.mjs';
export type ProofArtifact={kind:'ots'|'tsq'|'tsr';sha256:string;hex:string};
export type StoredRecord={id:string;manifest:string;sha256:string;title:string;createdAt:string;artifacts?:ProofArtifact[]};

function open():Promise<IDBDatabase>{
 return new Promise((resolve,reject)=>{
  const r=indexedDB.open('thenwhoven',1);
  r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('records'))r.result.createObjectStore('records',{keyPath:'id'});};
  r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(new Error('Feche outras abas para atualizar o armazenamento.'));
 });
}
// Leitura e validação de capacidade na mesma transação de escrita, inclusive entre abas.
async function changeRecords<T>(change:(store:IDBObjectStore,records:StoredRecord[])=>T):Promise<T>{
 const db=await open();
 try{return await new Promise<T>((resolve,reject)=>{
  const tx=db.transaction('records','readwrite'),store=tx.objectStore('records');let result:T,reason='';
  tx.oncomplete=()=>resolve(result);tx.onabort=()=>reject(new Error(reason||tx.error?.message||'Operação cancelada.'));tx.onerror=()=>{};
  const req=store.getAll();req.onsuccess=()=>{try{result=change(store,req.result as StoredRecord[]);}catch(e){reason=e instanceof Error?e.message:String(e);tx.abort();}};
 });}finally{db.close();}
}
export async function saveRecord(record:StoredRecord):Promise<void>{
 const valid=await validateStored(record) as StoredRecord;
 await changeRecords((store,current)=>{
  checkCapacity([...current,valid]);store.add(valid);
 });
}
export async function listRecords():Promise<StoredRecord[]>{
 const db=await open();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('records','readonly'),r=tx.objectStore('records').getAll();r.onsuccess=()=>resolve((r.result as StoredRecord[]).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)));r.onerror=()=>reject(r.error);tx.onabort=()=>reject(tx.error);});}finally{db.close();}
}
export async function restoreRecords(records:StoredRecord[]):Promise<{added:number;skipped:number}>{
 const verified:StoredRecord[]=[];for(const r of records)verified.push(await validateStored(r) as StoredRecord);
 return changeRecords((store,current)=>{
  const merged=new Map(current.map(r=>[r.id,r])),writes:StoredRecord[]=[];let added=0,skipped=0;const seen=new Set<string>();
  for(const record of verified){
   if(seen.has(record.id))throw Error('Identificador duplicado no backup.');seen.add(record.id);
   const existing=merged.get(record.id);
   if(!existing){merged.set(record.id,record);writes.push(record);added++;}
   else if(existing.manifest===record.manifest&&existing.sha256===record.sha256){
    const artifacts=mergeArtifacts(existing.artifacts,record.artifacts) as ProofArtifact[];
    if(artifacts.length>(existing.artifacts?.length??0)){const updated={...existing,artifacts};merged.set(record.id,updated);writes.push(updated);added++;}else skipped++;
   }else throw Error('Conflito de identificador: '+record.id+'; nenhum registro restaurado.');
  }
  if(writes.length)checkCapacity([...merged.values()]);
  for(const r of writes)store.put(r);return {added,skipped};
 });
}
export async function attachArtifacts(record:StoredRecord,incoming:ProofArtifact[]):Promise<StoredRecord>{
 const valid=await normalizeArtifacts(incoming,record.sha256) as ProofArtifact[];
 return changeRecords((store,current)=>{
  const existing=current.find(r=>r.id===record.id);
  if(!existing||existing.manifest!==record.manifest||existing.sha256!==record.sha256)throw Error('Registro ausente ou alterado.');
  const updated={...existing,artifacts:mergeArtifacts(existing.artifacts,valid) as ProofArtifact[]};
  if(updated.artifacts.length!==(existing.artifacts?.length??0)){checkCapacity(current.map(r=>r.id===updated.id?updated:r));store.put(updated);}
  return updated;
 });
}
// Exclusão exclusivamente local, solicitada explicitamente pelo usuário. Não rompe vínculos locais.
export async function removeLocalRecord(record:StoredRecord):Promise<void>{
 await changeRecords((store,current)=>{
  const existing=current.find(r=>r.id===record.id);
  if(!existing||existing.sha256!==record.sha256||existing.manifest!==record.manifest||JSON.stringify(existing.artifacts??[])!==JSON.stringify(record.artifacts??[]))throw Error('Registro alterado em outra aba. Atualize e tente novamente.');
  if(hasChildren(current,record.id))throw Error('Remova primeiro as revisões dependentes, preservando cópias externas.');
  store.delete(record.id);
 });
}
