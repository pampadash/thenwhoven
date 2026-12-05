import {validateStored} from './backup.mjs';
import {makeTimestampQuery,PROOF_LIMIT} from './proof-format.mjs';
export {makeTimestampQuery,inspectOtsHeader,PROOF_LIMIT} from './proof-format.mjs';
export const TSA_URL='https://freetsa.org/tsr';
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
