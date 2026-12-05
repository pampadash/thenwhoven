import {canonicalVerifierAddress} from './public-origin.mjs';
import {VERSION_LABEL} from './version.mjs';
import {certificateDefinition} from './certificate.mjs';
import {validateStored} from './backup.mjs';
import symbol from './brand-symbol.mjs';
import {artifactBytes,proofPath} from './proofs.mjs';
import {parseRecord} from './manifest.mjs';
import {sha256,MAX_BUFFER_BYTES} from './core.mjs';
import {PACKAGE_LIMIT,readStoredZip} from './package-reader.mjs';
const enc=new TextEncoder();
export async function renderCertificate(record,context={packaged:false}){
 const [pdfModule,fontModule]=await Promise.all([import('pdfmake/build/pdfmake.js'),import('pdfmake/build/vfs_fonts.js')]);
 const pdf=pdfModule.default??pdfModule,fonts=fontModule.default??fontModule;
 pdf.addVirtualFileSystem(fonts);
 const definition=await certificateDefinition(record,symbol,new Date().toISOString(),{...context,origin:canonicalVerifierAddress()});
 return new Uint8Array(await pdf.createPdf(definition).getBuffer());
}
export async function createPackage(record,originals=[]){
 const r=await validateStored(record),manifest=parseRecord(enc.encode(r.manifest)),expected=new Map(manifest.evidence.map(e=>[e.path,e]));
 if(!Array.isArray(originals)||originals.length>1000)throw new Error('Quantidade de originais inválida.');
 if(originals.length&&originals.length!==expected.size)throw new Error('Selecione todos os arquivos do registro, ou exporte sem originais.');
 let total=0;const archive=Object.create(null),seen=new Set();
 for(const file of originals){
  const path=file.webkitRelativePath||file.name,e=expected.get(path);
  if(!e||seen.has(path)||file.size!==e.size||file.size>MAX_BUFFER_BYTES||('evidencias/'+path).length>1024)throw new Error('Original ausente, duplicado ou divergente: '+path);
  seen.add(path);total+=file.size;if(total>PACKAGE_LIMIT-8*1024*1024)throw new Error('Originais excedem limite experimental do pacote.');
  const bytes=new Uint8Array(await file.arrayBuffer());if(await sha256(bytes)!==e.sha256)throw new Error('Hash do original diverge: '+path);archive['evidencias/'+path]=bytes;
 }
 const pdf=await renderCertificate(r,{packaged:true}),{zipSync}=await import('fflate');
 archive['certificado.pdf']=pdf;archive['manifesto.json']=enc.encode(r.manifest);
 archive['LEIA-ME.txt']=enc.encode('THENWHOVEN — pacote '+VERSION_LABEL+'.\nPreserve os bytes de manifesto.json.\nNenhuma prova temporal independente foi validada.\nAnexos temporais, quando presentes, não representam validação.\n'+(originals.length?'Originais incluídos e comparados com o manifesto.':'Arquivos originais não incluídos.')+'\nO PDF não autentica autoria nem todos os seus próprios bytes.\n');
 for(const a of r.artifacts??[])archive[proofPath(a)]=artifactBytes(a);
 const payload=Object.values(archive).reduce((sum,b)=>sum+b.length,0);
 if(payload>PACKAGE_LIMIT-1024*1024||pdf.length>MAX_BUFFER_BYTES)throw new Error('Pacote excede limite de memória.');
 const zip=zipSync(archive,{level:0});readStoredZip(zip);return zip;
}
