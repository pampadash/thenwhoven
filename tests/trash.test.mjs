import test from 'node:test';
import assert from 'node:assert/strict';
import {planTrash,checkWorkspace,familyTargets} from '../src/trash.mjs';
import {createRecord,createRevision,encodeRecord} from '../src/manifest.mjs';
import {sha256} from '../src/core.mjs';
import {encodeBackup,decodeBackup} from '../src/backup.mjs';
const d={name:'Teste',professionalName:'',documentType:'',document:'',contact:'',location:'',relation:''},o={title:'Projeto',category:'',description:'',statement:'',text:'Texto'};
async function stored(m){const bytes=encodeRecord(m);return {id:m.id,manifest:new TextDecoder().decode(bytes),sha256:await sha256(bytes),title:m.object.title,createdAt:m.declaredAt};}
test('lixeira preserva bytes, família e dependências; restauração atômica',async()=>{const a=await stored(createRecord(d,o,[])),b=await stored(await createRevision(new TextEncoder().encode(a.manifest),d,o,[]));assert.throws(()=>planTrash([a,b],[a],'trash'),/dependentes/);const t=planTrash([a,b],familyTargets([a,b],a.id,false),'trash');assert.equal(checkWorkspace(t).groups,0);assert.equal(t[0].manifest,a.manifest);assert.throws(()=>planTrash(t,[t[1]],'restore'),/anterior/);assert.throws(()=>planTrash(t,[t[0]],'purge'),/dependentes/);assert.deepEqual(planTrash(t,t,'restore'),[a,b]);assert.deepEqual(planTrash(t,t,'purge'),[]);assert.deepEqual(await decodeBackup(new TextEncoder().encode(await encodeBackup(t))),t);});
test('limites ativos e snapshot: mover libera grupo, restaurar respeita capacidade',async()=>{const r=[];for(let i=0;i<11;i++)r.push(await stored(createRecord(d,o,[])));const t=planTrash(r.slice(0,10),[r[0]],'trash');assert.equal(checkWorkspace([...t,r[10]]).groups,10);assert.throws(()=>planTrash([...t,r[10]],[t[0]],'restore'),/10 grupos/);assert.throws(()=>planTrash(t,[r[0]],'purge'),/alterado/);});
