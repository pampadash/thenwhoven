// Diagnóstico explícito, não executado nos testes normais. Somente fixture fictícia.
import {chromium} from '@playwright/test';
import {createHash,X509Certificate} from 'node:crypto';
import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {createRecord,encodeRecord} from '../src/manifest.mjs';
import {sha256} from '../src/core.mjs';
import {makeTimestampQuery} from '../src/proof-format.mjs';
import {requestFreeTsa,TSA_URL} from '../src/temporal.mjs';
const dir=resolve('diagnostico-temporal');
mkdirSync(dir,{recursive:true});
const report={fixture:'fictícia; nenhum arquivo ou dado pessoal real',provider:'FreeTSA',origin:'http://127.0.0.1:4179',browser:'nao-testado',signature:'nao-verificada',revocation:'nao-verificada',trust:'certificados e SHA-256 publicados pelo provedor em 05/12/2026',errors:[]};
const put=(name,bytes)=>writeFileSync(join(dir,name),bytes);
const pins=[
 ['cacert.pem','2151b61137ffa86bf664691ba67e7da0b19f98c758e3d228d5d8ebf27e044438'],
 ['tsa.crt','8bfb0305bb64e2571ca507552ef3245cb1c2fee8728e0ff8689225081ea13467']
];
async function cert(name,expected){
 const res=await fetch('https://freetsa.org/files/'+name,{redirect:'error',signal:AbortSignal.timeout(15000)});
 if(!res.ok||!res.body)throw new Error('Certificado indisponível: '+name);
 const reader=res.body.getReader(),chunks=[];let total=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>65536)throw new Error('Certificado acima de 64 KiB.');chunks.push(value);}}finally{await reader.cancel().catch(()=>{});}
 const bytes=Buffer.concat(chunks.map(x=>Buffer.from(x))),x509=new X509Certificate(bytes),fileHash=createHash('sha256').update(bytes).digest('hex'),derHash=createHash('sha256').update(x509.raw).digest('hex');
 if(expected!==fileHash&&expected!==derHash)throw new Error('SHA-256 publicado diverge: '+name);
 put(name,bytes);return {name,fileHash,derHash,subject:x509.subject,validTo:x509.validTo};
}
async function probe(){
 const d={name:'Declarante fictício de teste',professionalName:'',documentType:'',document:'',contact:'',location:'',relation:''},o={title:'Fixture de interoperabilidade THENWHOVEN',category:'',description:'',statement:'',text:'Conteúdo sintético exclusivo para homologação técnica.'};
 const manifest=encodeRecord(createRecord(d,o,[])),hash=await sha256(manifest),query=makeTimestampQuery(hash);put('manifesto.json',manifest);put('fixture.tsq',query);
 report.manifestSha256=hash;
 report.certificates=[];for(const [name,pin] of pins)report.certificates.push(await cert(name,pin));
 let response;
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage();
  await page.route('http://127.0.0.1:4179/',r=>r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><title>Fixture de teste</title>'}));
  await page.goto('http://127.0.0.1:4179/');
  const result=await page.evaluate(async({url,query})=>{
   try{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/timestamp-query'},body:new Uint8Array(query),credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(20000)});
    if(!r.ok||!r.body||!/^application\/timestamp-reply(?:\s*;|$)/i.test(r.headers.get('content-type')??''))throw new Error('Resposta HTTP ou tipo de conteúdo inválido: '+r.status);
    const reader=r.body.getReader(),chunks=[];let total=0;try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>1024*1024)throw new Error('Resposta excede limite.');chunks.push(...value);}}finally{await reader.cancel().catch(()=>{});}
    return {bytes:chunks};
   }catch(e){return {error:String(e)};}
  },{url:TSA_URL,query:Array.from(query)});
  if(result.bytes?.length){response=Uint8Array.from(result.bytes);report.browser='resposta-recebida';}
  else{report.browser='falha-na-consulta';report.errors.push(result.error??'Resposta vazia no navegador.');}
 }finally{await browser.close();}
 if(!response){
  // Uma única tentativa alternativa fora do navegador, sem loop de reenvio.
  await new Promise(resolve=>setTimeout(resolve,1500));
  response=(await requestFreeTsa(query)).bytes;report.transport='Node (alternativa; não confirma CORS)';
 }else report.transport='Chromium';
 put('fixture.tsr',response);
 const result=spawnSync(process.execPath,['scripts/verify-tsa.mjs',join(dir,'manifesto.json'),join(dir,'fixture.tsq'),join(dir,'fixture.tsr'),join(dir,'cacert.pem'),join(dir,'tsa.crt')],{encoding:'utf8',timeout:40000,maxBuffer:1024*1024});
 put('openssl.txt',(result.stdout??'')+'\n'+(result.stderr??''));
 if(result.error||result.status!==0)throw new Error('Resposta externa recebida, mas OpenSSL não confirmou assinatura/imprint/nonce: '+(result.error?.message??result.stderr??'falha'));
 report.signature='verificada-no-CLI-com-ancora-publicada';
 console.log(result.stdout);
}
try{await probe();}catch(e){report.errors.push(e instanceof Error?e.message:String(e));process.exitCode=1;}finally{put('resultado.json',JSON.stringify(report,null,2)+'\n');console.log('DIAGNOSTICO_FREETSA '+JSON.stringify(report));}
