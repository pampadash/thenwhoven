import {sha256} from './core.mjs';
import {parseRecord} from './manifest.mjs';
import {normalizeArtifacts} from './proofs.mjs';
const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
export const BACKUP_LIMIT=16*1024*1024;
export async function validateStored(r){
 if(!r||typeof r.manifest!=='string'||typeof r.sha256!=='string')throw new Error('Registro inválido.');
 const bytes=enc.encode(r.manifest),m=parseRecord(bytes),hash=await sha256(bytes);
 if(hash!==r.sha256||m.id!==r.id)throw new Error('Hash ou identificador do registro divergente.');
 const artifacts=await normalizeArtifacts(r.artifacts,hash);
 if(r.deletedAt!==undefined&&(typeof r.deletedAt!=='string'||!Number.isFinite(Date.parse(r.deletedAt))||new Date(r.deletedAt).toISOString()!==r.deletedAt))throw Error('Data de lixeira inválida.');
 return {id:m.id,manifest:r.manifest,sha256:hash,title:m.object.title,createdAt:m.declaredAt,...(artifacts.length?{artifacts}:{}),...(r.deletedAt?{deletedAt:r.deletedAt}:{})};
}
export async function encodeBackup(records){
 if(!Array.isArray(records)||records.length>1000)throw new Error('Limite de 1000 registros por backup.');
 const valid=[],seen=new Set();for(const r of records){const v=await validateStored(r);if(seen.has(v.id))throw new Error('Registro duplicado.');seen.add(v.id);valid.push(v);}
 const text=JSON.stringify({schema:'thenwhoven-backup/1',records:valid});
 if(enc.encode(text).byteLength>BACKUP_LIMIT)throw new Error('Backup excede 16 MiB.');
 return text;
}
export async function decodeBackup(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.byteLength>BACKUP_LIMIT)throw new Error('Backup inválido ou muito grande.');
 const b=JSON.parse(dec.decode(bytes));if(!b||b.schema!=='thenwhoven-backup/1'||!Array.isArray(b.records)||b.records.length>1000)throw new Error('Formato de backup inválido.');
 const valid=[],seen=new Set();for(const r of b.records){const v=await validateStored(r);if(seen.has(v.id))throw new Error('Registro duplicado no backup.');seen.add(v.id);valid.push(v);}return valid;
}
