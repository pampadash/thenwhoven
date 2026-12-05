import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createRecord,encodeRecord} from '../src/manifest.mjs';
import {sha256} from '../src/core.mjs';
import {makeTimestampQuery} from '../src/proof-format.mjs';
const script=fileURLToPath(new URL('../scripts/verify-tsa.mjs',import.meta.url));
test('RFC 3161: autoridade fictícia assina e CLI rejeita solicitação divergente',async()=>{
 const cwd=mkdtempSync(join(tmpdir(),'tw tsa test-'));
 const run=(args)=>{const r=spawnSync('openssl',args,{cwd,encoding:'utf8',timeout:15000});assert.equal(r.status,0,r.stderr||r.error?.message);};
 const put=(name,data)=>writeFileSync(join(cwd,name),data);
 try{
 run(['req','-x509','-newkey','rsa:2048','-nodes','-keyout','ca.key','-out','ca.pem','-subj','/CN=THENWHOVEN synthetic root','-days','1','-addext','basicConstraints=critical,CA:TRUE','-addext','keyUsage=critical,keyCertSign,cRLSign']);
 run(['req','-new','-newkey','rsa:2048','-nodes','-keyout','tsa.key','-out','tsa.csr','-subj','/CN=THENWHOVEN synthetic TSA']);
 put('ext.cnf','basicConstraints=critical,CA:FALSE\nkeyUsage=critical,digitalSignature\nextendedKeyUsage=critical,timeStamping\n');
 run(['x509','-req','-in','tsa.csr','-CA','ca.pem','-CAkey','ca.key','-CAcreateserial','-out','tsa.crt','-days','1','-extfile','ext.cnf']);
 put('serial','01\n');put('tsa.cnf','[ tsa ]\ndefault_tsa = test\n[ test ]\nserial = serial\nsigner_cert = tsa.crt\ncerts = ca.pem\nsigner_key = tsa.key\nsigner_digest = sha256\ndefault_policy = 1.2.3.4.1\ndigests = sha256\naccuracy = secs:1\nordering = no\ntsa_name = yes\ness_cert_id_chain = no\ness_cert_id_alg = sha256\n');
 const d={name:'Teste',professionalName:'',documentType:'',document:'',contact:'',location:'',relation:''},o={title:'Teste',category:'',description:'',statement:'',text:'fixture fictício'};
 const bytes=encodeRecord(createRecord(d,o,[])),hash=await sha256(bytes);put('manifesto.json',bytes);put('req.tsq',makeTimestampQuery(hash,new Uint8Array(16).fill(128)));
 run(['ts','-reply','-config','tsa.cnf','-queryfile','req.tsq','-out','reply.tsr']);
 const verify=(root='ca.pem')=>spawnSync(process.execPath,[script,'manifesto.json','req.tsq','reply.tsr',root,'tsa.crt'],{cwd,encoding:'utf8',timeout:30000});
 const good=verify();assert.equal(good.status,0,good.stderr||good.error?.message);assert.match(good.stdout,/Verificação RFC 3161 aprovada/);
 run(['req','-x509','-newkey','rsa:2048','-nodes','-keyout','wrong.key','-out','wrong.pem','-subj','/CN=Untrusted synthetic root','-days','1','-addext','basicConstraints=critical,CA:TRUE']);
 assert.notEqual(verify('wrong.pem').status,0,'Uma raiz diferente não pode validar a resposta.');
 put('req.tsq',makeTimestampQuery(hash,new Uint8Array(16).fill(17)));assert.notEqual(verify().status,0);
 put('req.tsq',makeTimestampQuery('ab'.repeat(32)));assert.notEqual(verify().status,0);
 }finally{rmSync(cwd,{recursive:true,force:true});}
});
