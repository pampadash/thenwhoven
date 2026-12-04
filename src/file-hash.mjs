import {sha256} from '@noble/hashes/sha2.js';
export const CHUNK_BYTES=1024*1024;
export const MAX_EVIDENCE_BYTES=2*1024*1024*1024;
/** @param {Blob} blob @param {(done: number,total: number) => void} progress */
export async function hashBlob(blob,progress=(_done,_total)=>{}){
 if(!blob||!Number.isSafeInteger(blob.size)||blob.size<0||blob.size>MAX_EVIDENCE_BYTES||typeof blob.slice!=='function')throw new Error('Arquivo inválido ou acima de 2 GiB.');
 const state=sha256.create();
 try{for(let offset=0;offset<blob.size;offset+=CHUNK_BYTES){
  const end=Math.min(blob.size,offset+CHUNK_BYTES),bytes=new Uint8Array(await blob.slice(offset,end).arrayBuffer());
  if(bytes.length!==end-offset)throw new Error('Leitura incompleta de evidência.');
  state.update(bytes);progress(end,blob.size);
 }return Array.from(state.digest(),b=>b.toString(16).padStart(2,'0')).join('');
 }finally{state.destroy();}
}
