import test from 'node:test';
import assert from 'node:assert/strict';
import {sha256} from '../src/core.mjs';
import {createRecord,encodeRecord,parseRecord,compareEntries} from '../src/manifest.mjs';
const d={name:'Pessoa fictícia',professionalName:'',documentType:'',document:'',contact:'',location:'',relation:''},o={title:'Projeto',category:'',description:'',statement:'',text:'Texto fictício'},e={path:'a.txt',size:1,type:'text/plain',sha256:'a'.repeat(64),description:''};
const sample=()=>createRecord(d,o,[e]);
test('formato novo preserva os dados',()=>{const m=sample();assert.deepEqual(parseRecord(encodeRecord(m)),m);});
test('declarante vinculado ao compromisso',async()=>{const m=sample();assert.notEqual(await sha256(encodeRecord(m)),await sha256(encodeRecord({...m,declarant:{...m.declarant,name:'Outro'}})));});
test('texto sem arquivos é permitido',()=>assert.equal(createRecord(d,o,[]).evidence.length,0));
test('registro sem evidência nem texto é recusado',()=>assert.throws(()=>createRecord(d,{...o,text:''},[])));
test('rejeita caminhos duplicados',()=>assert.throws(()=>createRecord(d,o,[e,e])));
test('rejeita representação JSON alterada',()=>assert.throws(()=>parseRecord(new TextEncoder().encode(JSON.stringify(sample(),null,2)))));
test('detecta divergência e extra',async()=>{const r=await compareEntries(encodeRecord(sample()),[{...e,sha256:'b'.repeat(64)},{...e,path:'b.txt'}]);assert.deepEqual(r.results.map(x=>x.status),['divergente','extra']);assert.equal(r.temporalStatus,'nao-verificado');});
test('detecta ausência e correspondência',async()=>{const data=encodeRecord(sample());assert.equal((await compareEntries(data,[])).results[0].status,'ausente');assert.equal((await compareEntries(data,[e])).results[0].status,'correspondente');});

test('rejeita identificadores que não são strings',()=>{const m=sample();assert.throws(()=>encodeRecord({...m,id:[m.id]}));assert.throws(()=>encodeRecord({...m,nonce:[m.nonce]}));});
test('rejeita BOM antes dos bytes originais',()=>{const bytes=encodeRecord(sample()),withBom=new Uint8Array(bytes.length+3);withBom.set([0xef,0xbb,0xbf]);withBom.set(bytes,3);assert.throws(()=>parseRecord(withBom));});
