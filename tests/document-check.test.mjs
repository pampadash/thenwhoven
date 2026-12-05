import test from 'node:test';
import assert from 'node:assert/strict';
import {createRecord,encodeRecord} from '../src/manifest.mjs';
import {sha256} from '../src/core.mjs';
import {compareDocumentText,TEXT_LIMIT} from '../src/document-check.mjs';
const d={name:'Declarante fictício',professionalName:'',documentType:'',document:'',contact:'',location:'',relation:''},o={title:'Projeto de teste',category:'',description:'',statement:'',text:'texto'};
test('localiza ocorrências de referência e não afirma autenticidade',async()=>{const m=createRecord(d,o,[]),bytes=encodeRecord(m),hash=await sha256(bytes),text=[m.id,hash.slice(0,32),hash.slice(32),d.name,o.title,m.declaredAt,o.text].join('\n');const r=await compareDocumentText(text,bytes,'ab'.repeat(32),2);assert.equal(r.checks.length,6);assert.ok(r.checks.every(x=>x.state==='localizado'));assert.equal(r.temporalStatus,'nao-verificado');assert.match(r.scope,/autenticidade não verificados/);});
test('texto divergente ou ausente não é promovido a prova',async()=>{const b=encodeRecord(createRecord(d,o,[])),r=await compareDocumentText('Outro documento',b,'cd'.repeat(32),1);assert.ok(r.checks.every(x=>x.state==='não localizado'));await assert.rejects(compareDocumentText('a'.repeat(TEXT_LIMIT+1),b,'cd'.repeat(32),1));});
