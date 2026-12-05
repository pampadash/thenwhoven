import {sha256,MAX_FILES,MAX_MANIFEST_BYTES} from './core.mjs';
import {hashBlob,MAX_EVIDENCE_BYTES} from './file-hash.mjs';
const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true});
const HEX=/^[0-9a-f]{64}$/;
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
export const SCHEMA='thenwhoven-manifest/1';
export const REVISION_SCHEMA='thenwhoven-manifest/2';
function str(v,limit,required=false){if(typeof v!=='string'||v.length>limit||(required&&!v.trim()))throw new Error('Campo textual inválido.');return v;}
function utc(v){if(typeof v!=='string'||!Number.isFinite(Date.parse(v))||new Date(v).toISOString()!==v)throw new Error('Data inválida.');return v;}
function pathOf(v){str(v,1024,true);if(/[\\:\u0000-\u001f\u007f]/u.test(v)||v.split('/').some(s=>!s||s==='.'||s==='..'))throw new Error('Caminho inválido.');return v;}
function entries(list){if(!Array.isArray(list)||list.length>MAX_FILES)throw new Error('Quantidade de evidências inválida.');const seen=new Set();return list.map(e=>{const path=pathOf(e.path);if(seen.has(path))throw new Error('Caminho duplicado: '+path);seen.add(path);if(!Number.isSafeInteger(e.size)||e.size<0||e.size>MAX_EVIDENCE_BYTES||typeof e.sha256!=='string'||!HEX.test(e.sha256))throw new Error('Evidência inválida.');return {path,size:e.size,type:str(e.type,255),sha256:e.sha256,description:str(e.description,2000)};}).sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);}
export function normalize(m){
 if(!m||![SCHEMA,REVISION_SCHEMA].includes(m.schema)||typeof m.id!=='string'||!UUID.test(m.id)||typeof m.nonce!=='string'||!HEX.test(m.nonce)||!Number.isSafeInteger(m.revision)||m.revision<1)throw new Error('Formato ou identificação inválidos.');
 let previous;
 if(m.schema===SCHEMA){if(m.revision!==1||m.previous!==undefined)throw new Error('Formato inicial inválido.');}
 else{const p=m.previous;if(m.revision<2||!p||typeof p.id!=='string'||!UUID.test(p.id)||p.id===m.id||typeof p.sha256!=='string'||!HEX.test(p.sha256)||p.revision!==m.revision-1)throw new Error('Referência de revisão inválida.');previous={id:p.id,sha256:p.sha256,revision:p.revision};}
 const d=m.declarant,o=m.object;if(!d||!o)throw new Error('Dados obrigatórios ausentes.');
 const declarant={name:str(d.name,300,true),professionalName:str(d.professionalName,300),documentType:str(d.documentType,100),document:str(d.document,120),contact:str(d.contact,300),location:str(d.location,300),relation:str(d.relation,300)};
 const object={title:str(o.title,500,true),category:str(o.category,200),description:str(o.description,10000),statement:str(o.statement,10000),text:str(o.text,100000)};
 const evidence=entries(m.evidence);if(!evidence.length&&!object.text.trim())throw new Error('Adicione arquivos ou conteúdo textual.');
 return {schema:m.schema,id:m.id,revision:m.revision,nonce:m.nonce,declaredAt:utc(m.declaredAt),declarant,object,evidence,notes:str(m.notes,10000),...(previous?{previous}:{})};
}
export function createRecord(declarant,object,evidence,notes=''){return normalize({schema:SCHEMA,id:crypto.randomUUID(),revision:1,nonce:Array.from(crypto.getRandomValues(new Uint8Array(32)),v=>v.toString(16).padStart(2,'0')).join(''),declaredAt:new Date().toISOString(),declarant,object,evidence,notes});}
export function encodeRecord(m){const data=enc.encode(JSON.stringify(normalize(m)));if(data.byteLength>MAX_MANIFEST_BYTES)throw new Error('Manifesto muito grande.');return data;}
export function parseRecord(data){if(!(data instanceof Uint8Array)||data.byteLength>MAX_MANIFEST_BYTES)throw new Error('Manifesto inválido.');if(data[0]===0xef&&data[1]===0xbb&&data[2]===0xbf)throw new Error('BOM UTF-8 não permitido.');const text=dec.decode(data),m=normalize(JSON.parse(text));if(text!==dec.decode(encodeRecord(m)))throw new Error('Manifesto não corresponde à representação original do formato 1.');return m;}
export async function inspectFile(file,hashFile=hashBlob){const path=pathOf(file.webkitRelativePath||file.name);if(!Number.isSafeInteger(file.size)||file.size<0||file.size>MAX_EVIDENCE_BYTES)throw new Error('Arquivo acima de 2 GiB ou inválido: '+path);const hash=await hashFile(file);if(typeof hash!=='string'||!HEX.test(hash))throw new Error('Hash inválido.');return {path,size:file.size,sha256:hash,type:file.type||'',description:''};}
export async function compareEntries(data,provided){const manifest=parseRecord(data),actual=entries(provided),expected=new Map(manifest.evidence.map(e=>[e.path,e])),seen=new Set();const results=actual.map(e=>{seen.add(e.path);const x=expected.get(e.path);return {path:e.path,status:!x?'extra':x.sha256===e.sha256&&x.size===e.size?'correspondente':'divergente'};});for(const e of manifest.evidence)if(!seen.has(e.path))results.push({path:e.path,status:'ausente'});return {manifestSha256:await sha256(data),results,temporalStatus:'nao-verificado',identityStatus:'nao-verificada'};}

export async function createRevision(previousBytes,declarant,object,evidence,notes=''){
 const p=parseRecord(previousBytes),base=createRecord(declarant,object,evidence,notes);
 if(p.revision>=Number.MAX_SAFE_INTEGER)throw new Error('Limite de revisões.');
 return normalize({...base,schema:REVISION_SCHEMA,revision:p.revision+1,previous:{id:p.id,sha256:await sha256(previousBytes),revision:p.revision}});
}
export async function compareRevision(currentBytes,previousBytes){
 const current=parseRecord(currentBytes),previous=parseRecord(previousBytes),p=current.previous;
 return {linked:!!p&&p.id===previous.id&&p.revision===previous.revision&&p.sha256===await sha256(previousBytes),scope:'Vínculo criptográfico entre manifestos; não comprova sequência temporal independente.'};
}
