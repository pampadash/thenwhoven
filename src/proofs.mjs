import {sha256} from './core.mjs';
import {inspectOtsHeader,PROOF_LIMIT,makeTimestampQuery} from './proof-format.mjs';
const HEX=/^[0-9a-f]+$/;
export const MAX_ARTIFACTS=8;
export const ARTIFACT_TOTAL_LIMIT=4*1024*1024;
const kinds=['ots','tsq','tsr'];
const toHex=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
export function artifactBytes(a){if(!a||typeof a.hex!=='string'||a.hex.length<2||a.hex.length>2*PROOF_LIMIT||a.hex.length%2||!HEX.test(a.hex))throw new Error('Bytes de prova inválidos.');return Uint8Array.from(a.hex.match(/../g),x=>parseInt(x,16));}
export function proofPath(a){if(!kinds.includes(a.kind)||typeof a.sha256!=='string'||!/^[0-9a-f]{64}$/.test(a.sha256))throw new Error('Identificador de anexo inválido.');return 'provas/'+a.sha256+'.'+a.kind;}
function checkQuery(bytes,hash){
 // Aceita o TimeStampReq estrito gerado pelo aplicativo, com SHA-256 e nonce de até 128 bits.
 const h=toHex(bytes),prefix='0201013031300d060960864801650304020105000420'+hash+'02';
 if(bytes.length>128||bytes[0]!==0x30||bytes[1]!==bytes.length-2||!h.slice(4).startsWith(prefix))throw new Error('Solicitação não corresponde ao manifesto.');
 const p=2+prefix.length/2,n=bytes[p],raw=bytes.subarray(p+1,p+1+n);
 if(n<1||n>17||raw.length!==n||p+1+n+3!==bytes.length||bytes[p+1+n]!==1||bytes[p+2+n]!==1||bytes[p+3+n]!==255||raw[0]&128)throw new Error('Solicitação RFC 3161 não reconhecida.');
 const magnitude=raw[0]===0&&n>1?raw.subarray(1):raw;
 if(magnitude.length>16)throw new Error('Nonce inválido.');
 const nonce=new Uint8Array(16);nonce.set(magnitude,16-magnitude.length);
 if(toHex(makeTimestampQuery(hash,nonce))!==h)throw new Error('Solicitação RFC 3161 não canônica.');
}
export async function createArtifact(kind,bytes,hash){
 if(!kinds.includes(kind)||!(bytes instanceof Uint8Array)||!bytes.length||bytes.length>PROOF_LIMIT||typeof hash!=='string'||!/^[0-9a-f]{64}$/.test(hash))throw new Error('Anexo temporal inválido.');
 if(kind==='ots'&&!inspectOtsHeader(bytes,hash).digestMatches)throw new Error('Digest OTS diverge do manifesto.');
 if(kind==='tsq')checkQuery(bytes,hash);
 if(kind==='tsr'&&(bytes.length<2||bytes[0]!==0x30))throw new Error('Resposta temporal não reconhecida.');
 return {kind,sha256:await sha256(bytes),hex:toHex(bytes)};
}
export function mergeArtifacts(existing=[],incoming=[]){
 if(!Array.isArray(existing)||!Array.isArray(incoming)||existing.length>MAX_ARTIFACTS||incoming.length>MAX_ARTIFACTS)throw new Error('Limite de anexos temporais excedido.');
 const map=new Map();for(const a of [...existing,...incoming]){const key=proofPath(a),prior=map.get(key);if(prior&&prior.hex!==a.hex)throw new Error('Conflito de anexo temporal.');map.set(key,a);}
 const list=[...map.values()];if(list.length>MAX_ARTIFACTS||list.reduce((s,a)=>s+artifactBytes(a).length,0)>ARTIFACT_TOTAL_LIMIT)throw new Error('Limite de anexos temporais excedido.');
 return list;
}
export async function normalizeArtifacts(list,hash){
 if(list===undefined)return [];
 if(!Array.isArray(list)||list.length>MAX_ARTIFACTS)throw new Error('Lista de anexos inválida.');
 const valid=[];for(const a of list){const v=await createArtifact(a.kind,artifactBytes(a),hash);if(v.sha256!==a.sha256)throw new Error('Hash de anexo divergente.');valid.push(v);}
 return mergeArtifacts([],valid);
}
export function artifactLabel(kind){return kind==='ots'?'Cabeçalho OTS correspondente; atestação não verificada':kind==='tsq'?'Solicitação RFC 3161 vinculada; não é prova':'Resposta RFC 3161 recebida; vínculo e assinatura não verificados';}
