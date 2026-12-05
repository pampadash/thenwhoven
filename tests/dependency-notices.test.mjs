import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,rm,copyFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';

test('avisos Canvas 1.2.1 cobrem Windows e Linux sem aprovar versões desconhecidas',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'tw-notices-'));
 try{
  const names=['canvas-win32-x64-msvc','canvas-linux-x64-gnu','canvas-win32-arm64-msvc'];
  const packages={'':{name:'fixture'}};
  for(const [i,name] of names.entries()){
   const path='node_modules/@napi-rs/'+name;
   await mkdir(join(dir,path),{recursive:true});
   packages[path]={version:i===2?'9.9.9':'1.2.1',license:'MIT',optional:true};
  }
  await writeFile(join(dir,'package-lock.json'),JSON.stringify({packages}));
  await mkdir(join(dir,'dist'));await mkdir(join(dir,'licenses','third-party'),{recursive:true});
  await copyFile(fileURLToPath(new URL('../licenses/third-party/napi-rs-canvas-1.2.1.txt',import.meta.url)),join(dir,'licenses','third-party','napi-rs-canvas-1.2.1.txt'));
  const output=execFileSync(process.execPath,[fileURLToPath(new URL('../scripts/dependency-notices.mjs',import.meta.url))],{cwd:dir,encoding:'utf8',stdio:['ignore','pipe','pipe']});
  assert.match(output,/3 pacotes; 1 pendências/);
  const notices=await readFile(join(dir,'dist','third-party-notices.txt'),'utf8');
  for(const name of names.slice(0,2)){
   const entry=notices.split('====================').find(x=>x.includes('@napi-rs/'+name+'@1.2.1'));
   assert.ok(entry);assert.match(entry,/Chromium Authors/);assert.doesNotMatch(entry,/REVISÃO PENDENTE/);
  }
  const unknown=notices.split('====================').find(x=>x.includes('canvas-win32-arm64-msvc@9.9.9'));
  assert.match(unknown,/REVISÃO PENDENTE/);
 }finally{await rm(dir,{recursive:true,force:true});}
});
