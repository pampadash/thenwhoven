import test from 'node:test';
import assert from 'node:assert/strict';
import {createRecord,createRevision,encodeRecord} from '../src/manifest.mjs';
import {recordFilename} from '../src/record-filenames.mjs';
const d={name:'Pessoa fictícia',professionalName:'',documentType:'',document:'',contact:'',location:'',relation:''},o={title:'Projeto / pessoal',category:'',description:'',statement:'',text:'Teste'};
test('nomes de exportação sem dados pessoais, com UUID completo e revisão',async()=>{const a=encodeRecord(createRecord(d,o,[])),r={manifest:new TextDecoder().decode(a)},b=encodeRecord(await createRevision(a,d,o,[]));assert.match(recordFilename(r,'pdf'),/^CERT-\d{4}-[0-9A-F-]{36}-R01\.pdf$/);assert.match(recordFilename({manifest:new TextDecoder().decode(b)},'backup.json'),/-R02\.backup\.json$/);assert.throws(()=>recordFilename(r,'../exe'));});
