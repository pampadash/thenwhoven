// Subconjunto ZIP STORE: não executa, extrai para disco ou descomprime conteúdo.
import {MAX_BUFFER_BYTES,MAX_MANIFEST_BYTES,sha256} from './core.mjs';
import {parseRecord,compareEntries} from './manifest.mjs';
import {createArtifact,proofPath,artifactLabel} from './proofs.mjs';
export const PACKAGE_LIMIT=64*1024*1024;
const decoder=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true});
const table=Uint32Array.from({length:256},(_,i)=>{let x=i;for(let j=0;j<8;j++)x=x&1?0xedb88320^(x>>>1):x>>>1;return x>>>0;});
function crc32(bytes){let c=0xffffffff;for(const b of bytes)c=table[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
function bad(){throw new Error('ZIP fora do formato STORE suportado, corrompido ou com limites excedidos.');}
function same(a,b){return a.length===b.length&&a.every((v,i)=>v===b[i]);}
export function readStoredZip(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.length<22||bytes.length>PACKAGE_LIMIT)bad();
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),u16=p=>v.getUint16(p,true),u32=p=>v.getUint32(p,true),end=bytes.length-22;
 if(u32(end)!==0x06054b50||u16(end+4)||u16(end+6)||u16(end+20))bad();
 const count=u16(end+10),start=u32(end+16);
 if(count!==u16(end+8)||count<1||count>1010||start>end||u32(end+12)!==end-start)bad();
 const entries=new Map(),ranges=[];let p=start;
 for(let i=0;i<count;i++){
  if(p+46>end||u32(p)!==0x02014b50)bad();
  const flags=u16(p+8),method=u16(p+10),crc=u32(p+16),compressed=u32(p+20),size=u32(p+24),nl=u16(p+28),extra=u16(p+30),comment=u16(p+32),disk=u16(p+34),offset=u32(p+42);
  if((flags&~0x800)||method||compressed!==size||size>MAX_BUFFER_BYTES||!nl||nl>4096||extra||comment||disk||p+46+nl>end||offset+30>start)bad();
  const raw=bytes.subarray(p+46,p+46+nl),name=decoder.decode(raw);
  if(!name||name.length>1024||/[\\:\u0000-\u001f\u007f]/u.test(name)||name.split('/').some(x=>!x||x==='.'||x==='..')||entries.has(name))bad();
  if(u32(offset)!==0x04034b50||u16(offset+6)!==flags||u16(offset+8)!==method||u32(offset+14)!==crc||u32(offset+18)!==size||u32(offset+22)!==size||u16(offset+26)!==nl||u16(offset+28))bad();
  const dataStart=offset+30+nl,dataEnd=dataStart+size;
  if(dataEnd>start||!same(raw,bytes.subarray(offset+30,dataStart)))bad();
  const data=bytes.subarray(dataStart,dataEnd);
  if(crc32(data)!==crc)bad();
  entries.set(name,data);ranges.push([offset,dataEnd]);p+=46+nl;
 }
 if(p!==end)bad();
 ranges.sort((a,b)=>a[0]-b[0]);let next=0;for(const [a,b] of ranges){if(a!==next)bad();next=b;}if(next!==start)bad();
 return entries;
}
export async function inspectPackage(bytes,external=[]){
 const zip=readStoredZip(bytes),manifest=zip.get('manifesto.json');
 if(!manifest||manifest.length>MAX_MANIFEST_BYTES)throw new Error('Manifesto obrigatório ausente ou excede limite.');
 parseRecord(manifest);
 const provided=[...external],inventory=[],digest=await sha256(manifest);
 for(const [name,data] of zip){
  if(name.startsWith('evidencias/')){provided.push({path:name.slice(11),size:data.length,sha256:await sha256(data),type:'',description:''});inventory.push({name,state:'evidência analisada'});}
  else if(name==='manifesto.json')inventory.push({name,state:'estrutura do manifesto válida'});
  else if(name==='certificado.pdf')inventory.push({name,state:data.length>=5&&String.fromCharCode(...data.subarray(0,5))==='%PDF-'?'cabeçalho PDF presente; conteúdo não verificado':'cabeçalho PDF divergente'});
  else if(/^provas\/[0-9a-f]{64}\.(ots|tsq|tsr)$/.test(name)){try{const a=await createArtifact(name.split('.').pop(),data,digest);inventory.push({name,state:proofPath(a)===name?artifactLabel(a.kind):'hash do anexo divergente'});}catch(e){inventory.push({name,state:'anexo divergente ou não reconhecido'});}}
  else inventory.push({name,state:'presente; conteúdo não verificado'});
 }
 for(const name of ['certificado.pdf','LEIA-ME.txt'])if(!zip.has(name))inventory.push({name,state:'ausente'});
 return {...await compareEntries(manifest,provided),inventory};
}
