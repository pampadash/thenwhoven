import {validateStored} from './backup.mjs';
const HEX=/^[0-9a-f]{64}$/;
const concat=(...parts)=>Uint8Array.from(parts.flatMap(x=>Array.from(x)));
function der(tag,body){if(body.length>=128)throw new Error('DER fora do limite da solicitação.');return concat([tag,body.length],body);}
export const TSA_URL='https://freetsa.org/tsr';
export const PROOF_LIMIT=1024*1024;
// RFC 3161 TimeStampReq: SHA-256, nonce positivo de 128 bits e certReq TRUE.
export function makeTimestampQuery(hash,random=crypto.getRandomValues(new Uint8Array(16))){
 if(typeof hash!=='string'||!HEX.test(hash)||!(random instanceof Uint8Array)||random.length!==16)throw new Error('Hash ou nonce inválido.');
 const digest=Uint8Array.from(hash.match(/../g),v=>parseInt(v,16));
 const oid=der(6,[0x60,0x86,0x48,1,0x65,3,4,2,1]),algorithm=der(0x30,concat(oid,[5,0]));
 let nonce=Array.from(random);while(nonce.length>1&&nonce[0]===0)nonce.shift();if(nonce[0]&128)nonce.unshift(0);
 return der(0x30,concat([2,1,1],der(0x30,concat(algorithm,der(4,digest))),der(2,nonce),[1,1,255]));
}
export async function queryForRecord(record){return makeTimestampQuery((await validateStored(record)).sha256);}
let lastRequest=0;
// Nunca classifica a resposta HTTP como carimbo validado; assinatura, cadeia e imprint ainda precisam de verificação.
export async function requestFreeTsa(query,fetcher=fetch){
 if(!(query instanceof Uint8Array)||query.length<50||query.length>128)throw new Error('Solicitação inválida.');
 if(Date.now()-lastRequest<1200)throw new Error('Aguarde entre solicitações ao serviço gratuito.');
 lastRequest=Date.now();const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
 try{
 const res=await fetcher(TSA_URL,{method:'POST',headers:{'Content-Type':'application/timestamp-query'},body:query,credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',cache:'no-store',signal:controller.signal});
 if(!res.ok||!/^application\/timestamp-reply(?:\s*;|$)/i.test(res.headers.get('content-type')??'')||Number(res.headers.get('content-length')??0)>PROOF_LIMIT||!res.body)throw new Error('Resposta temporal indisponível ou inválida.');
 const reader=res.body.getReader();const chunks=[];let total=0;try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>PROOF_LIMIT)throw new Error('Resposta temporal excede 1 MiB.');chunks.push(value);}}finally{await reader.cancel().catch(()=>{});}
 const bytes=new Uint8Array(total);let pos=0;for(const chunk of chunks){bytes.set(chunk,pos);pos+=chunk.length;}if(!total||bytes[0]!==0x30)throw new Error('Resposta não reconhecida.');
 return {bytes,status:'resposta-recebida-nao-verificada'};
 }finally{clearTimeout(timer);}
}
// Cabeçalho DetachedTimestampFile v1 SHA-256. Não interpreta nem valida a árvore de atestações.
const OTS_PREFIX=Uint8Array.from('004f70656e54696d657374616d7073000050726f6f6600bf89e2e884e892940108'.match(/../g),x=>parseInt(x,16));
export function inspectOtsHeader(bytes,hash){
 if(!(bytes instanceof Uint8Array)||bytes.length<=OTS_PREFIX.length+32||bytes.length>PROOF_LIMIT||typeof hash!=='string'||!HEX.test(hash)||!OTS_PREFIX.every((x,i)=>bytes[i]===x))throw new Error('Cabeçalho OTS SHA-256 v1 não reconhecido.');
 const actual=Array.from(bytes.subarray(OTS_PREFIX.length,OTS_PREFIX.length+32),x=>x.toString(16).padStart(2,'0')).join('');
 return {digestMatches:actual===hash,status:'nao-verificado'};
}
