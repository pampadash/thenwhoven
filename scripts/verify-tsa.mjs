// Verificador independente: somente arquivos locais e âncoras escolhidas pelo operador.
import {spawnSync} from 'node:child_process';
import {readFileSync,statSync,mkdtempSync,rmSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import {parseRecord} from '../src/manifest.mjs';
import {createArtifact} from '../src/proofs.mjs';
import {sha256,MAX_MANIFEST_BYTES} from '../src/core.mjs';
import {PROOF_LIMIT} from '../src/proof-format.mjs';
const bounded=(path,max)=>{if(!statSync(path).isFile()||statSync(path).size>max)throw new Error('Arquivo inválido ou acima do limite: '+path);return new Uint8Array(readFileSync(path));};
async function main(){
 const args=process.argv.slice(2);
 if(args.length!==5)throw new Error('Uso: npm run verify:tsa -- manifesto.json arquivo.tsq arquivo.tsr raiz-confiavel.pem tsa.crt');
 const [manifest,query,reply,root,signer]=args.map(x=>resolve(x));
 const bytes=bounded(manifest,MAX_MANIFEST_BYTES);parseRecord(bytes);const hash=await sha256(bytes);
 await createArtifact('tsq',bounded(query,PROOF_LIMIT),hash);
 bounded(reply,PROOF_LIMIT);bounded(root,PROOF_LIMIT);bounded(signer,PROOF_LIMIT);
 const empty=mkdtempSync(join(tmpdir(),'tw-trust-'));let result;
 try{result=spawnSync('openssl',['ts','-verify','-in',reply,'-queryfile',query,'-CAfile',root,'-CApath',empty,'-CAstore',pathToFileURL(root).href,'-untrusted',signer],{encoding:'utf8',timeout:20000,maxBuffer:1024*1024});}finally{rmSync(empty,{recursive:true,force:true});}
 if(result.error||result.status!==0)throw new Error('OpenSSL não confirmou a resposta: '+(result.error?.message??result.stderr??'falha'));
 const detail=spawnSync('openssl',['ts','-reply','-in',reply,'-text'],{encoding:'utf8',timeout:10000,maxBuffer:1024*1024});
 if(detail.status!==0)throw new Error('Não foi possível interpretar a resposta.');
 console.log('Verificação RFC 3161 aprovada pelo OpenSSL para a âncora fornecida. SHA-256 do manifesto: '+hash);
 console.log(detail.stdout);
 console.log('Confiança na autoridade e revogação devem ser avaliadas separadamente. O aplicativo não importa este resultado como prova validada.');
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
