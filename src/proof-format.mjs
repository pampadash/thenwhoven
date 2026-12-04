const HEX=/^[0-9a-f]{64}$/;
const concat=(...parts)=>Uint8Array.from(parts.flatMap(x=>Array.from(x)));
function der(tag,body){if(body.length>=128)throw new Error('DER fora do limite da solicitação.');return concat([tag,body.length],body);}
export const PROOF_LIMIT=1024*1024;
// RFC 3161 TimeStampReq: SHA-256, nonce positivo de 128 bits e certReq TRUE.
export function makeTimestampQuery(hash,random=crypto.getRandomValues(new Uint8Array(16))){
 if(typeof hash!=='string'||!HEX.test(hash)||!(random instanceof Uint8Array)||random.length!==16)throw new Error('Hash ou nonce inválido.');
 const digest=Uint8Array.from(hash.match(/../g),v=>parseInt(v,16));
 const oid=der(6,[0x60,0x86,0x48,1,0x65,3,4,2,1]),algorithm=der(0x30,concat(oid,[5,0]));
 let nonce=Array.from(random);while(nonce.length>1&&nonce[0]===0)nonce.shift();if(nonce[0]&128)nonce.unshift(0);
 return der(0x30,concat([2,1,1],der(0x30,concat(algorithm,der(4,digest))),der(2,nonce),[1,1,255]));
}
// Cabeçalho DetachedTimestampFile v1 SHA-256. Não interpreta nem valida a árvore de atestações.
const OTS_PREFIX=Uint8Array.from('004f70656e54696d657374616d7073000050726f6f6600bf89e2e884e892940108'.match(/../g),x=>parseInt(x,16));
export function inspectOtsHeader(bytes,hash){
 if(!(bytes instanceof Uint8Array)||bytes.length<=OTS_PREFIX.length+32||bytes.length>PROOF_LIMIT||typeof hash!=='string'||!HEX.test(hash)||!OTS_PREFIX.every((x,i)=>bytes[i]===x))throw new Error('Cabeçalho OTS SHA-256 v1 não reconhecido.');
 const actual=Array.from(bytes.subarray(OTS_PREFIX.length,OTS_PREFIX.length+32),x=>x.toString(16).padStart(2,'0')).join('');
 return {digestMatches:actual===hash,status:'nao-verificado'};
}
