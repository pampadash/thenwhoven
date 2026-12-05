import test from 'node:test';
import assert from 'node:assert/strict';
import {createRecord,encodeRecord} from '../src/manifest.mjs';
import {sha256} from '../src/core.mjs';
import {encodeBackup,decodeBackup,validateStored} from '../src/backup.mjs';
import {certificateDefinition} from '../src/certificate.mjs';
import symbol from '../src/brand-symbol.mjs';
const enc=new TextEncoder(),dec=new TextDecoder();
async function sample(){const m=createRecord({name:'Pessoa fictícia',professionalName:'',documentType:'',document:'',contact:'',location:'',relation:''},{title:'Projeto teste',category:'',description:'',statement:'',text:'Exemplo de conteúdo'},[]),b=encodeRecord(m);return {id:m.id,manifest:dec.decode(b),sha256:await sha256(b),title:m.object.title,createdAt:m.declaredAt};}
test('backup preserva bytes e hash',async()=>{const r=await sample();assert.deepEqual(await decodeBackup(enc.encode(await encodeBackup([r]))),[r]);});
test('backup rejeita hash divergente',async()=>{const r=await sample();await assert.rejects(validateStored({...r,sha256:'0'.repeat(64)}));});
test('backup rejeita id divergente',async()=>{const r=await sample();await assert.rejects(validateStored({...r,id:'outro'}));});
test('backup rejeita duplicata',async()=>{const r=await sample();await assert.rejects(encodeBackup([r,r]));});
test('backup rederiva metadados e rejeita formato desconhecido',async()=>{const r=await sample();assert.equal((await validateStored({...r,title:'falso'})).title,r.title);await assert.rejects(decodeBackup(enc.encode('{"schema":"outro","records":[]}')));});
test('definição do PDF contém as oito seções e estado sem comprovação',async()=>{const r=await sample(),d=await certificateDefinition(r,symbol),s=JSON.stringify(d.content);for(let i=1;i<=8;i++)assert.ok(s.includes('0'+i+' |'));assert.ok(s.includes(r.sha256));assert.ok(s.includes('sem prova temporal independente validada'));assert.ok(s.includes('Exemplo de conteúdo'));assert.equal(d.pageSize,'A4');});

test('renderiza PDF real e cria ZIP com manifesto intacto',async()=>{const {renderCertificate,createPackage}=await import('../src/export.mjs'),{unzipSync}=await import('fflate');const r=await sample(),pdf=await renderCertificate(r);assert.equal(dec.decode(pdf.subarray(0,5)),'%PDF-');assert.ok(pdf.length>1000);const zip=unzipSync(await createPackage(r));assert.deepEqual(Object.keys(zip).sort(),['LEIA-ME.txt','certificado.pdf','manifesto.json']);assert.equal(dec.decode(zip['manifesto.json']),r.manifest);assert.equal(dec.decode(zip['certificado.pdf'].subarray(0,5)),'%PDF-');});

test('PDF individual e pacote identificam os arquivos efetivamente exportados',async()=>{const r=await sample(),{recordFilename}=await import('../src/record-filenames.mjs');const a=JSON.stringify((await certificateDefinition(r,symbol)).content),b=JSON.stringify((await certificateDefinition(r,symbol,new Date().toISOString(),{packaged:true})).content);assert.ok(a.includes(recordFilename(r,'json')));assert.ok(a.includes(recordFilename(r,'pdf')));assert.ok(b.includes('manifesto.json'));assert.ok(b.includes('certificado.pdf'));assert.ok(a.includes('Nenhum anexo temporal arquivado'));assert.ok(a.includes('endereço público ainda não definido'));});

test('certificado usa origem canônica HTTPS sem incorporar caminho privado',async()=>{const r=await sample(),{publicVerifierAddress}=await import('../src/public-origin.mjs');assert.equal(publicVerifierAddress('https://example.invalid/'),'https://example.invalid/');for(const x of ['http://localhost:5173/','https://localhost/','https://127.0.0.1/','https://example.invalid/registro','https://example.invalid/?id=1','https://user@example.invalid/'])assert.equal(publicVerifierAddress(x),null);const d=await certificateDefinition(r,symbol,new Date().toISOString(),{origin:'https://example.invalid/'});assert.ok(JSON.stringify(d.content).includes('https://example.invalid/ — área Verificar'));});
