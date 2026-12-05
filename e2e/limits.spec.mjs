import {test,expect} from '@playwright/test';
import {createRecord,encodeRecord} from '../src/manifest.mjs';
import {sha256} from '../src/core.mjs';
import {encodeBackup} from '../src/backup.mjs';
const d={name:'Pessoa fictícia',professionalName:'',documentType:'',document:'',contact:'',location:'',relation:''};
async function fixture(i){const m=createRecord(d,{title:'Grupo '+i,category:'',description:'',statement:'',text:'Fixture'},[]),b=encodeRecord(m);return {id:m.id,manifest:new TextDecoder().decode(b),sha256:await sha256(b),title:m.object.title,createdAt:m.declaredAt};}
test('restauração respeita limites atômicos e remoção exige confirmação',async({page})=>{
 const records=[];for(let i=1;i<=11;i++)records.push(await fixture(i));
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');await page.getByRole('navigation',{name:'Principal'}).getByRole('button',{name:'Registros',exact:true}).click();
 const upload=async list=>page.getByLabel('Restaurar backup sem sobrescrever registros').setInputFiles({name:'teste.json',mimeType:'application/json',buffer:Buffer.from(await encodeBackup(list))});
 await upload(records.slice(0,10));await expect(page.getByText('10 registros restaurados ou complementados; 0 já existentes.')).toBeVisible();
 await upload(records.slice(10));await expect(page.getByRole('status').filter({hasText:'Limite de 10 grupos'})).toBeVisible();
 await expect(page.getByRole('heading',{name:'Grupo 11',exact:true})).toHaveCount(0);
 const card=page.getByRole('article').filter({has:page.getByRole('heading',{name:'Grupo 1',exact:true})});
 page.once('dialog',d=>d.dismiss());await card.getByRole('button',{name:'Remover cópia local'}).click();await expect(card).toBeVisible();
 page.once('dialog',d=>d.accept());await card.getByRole('button',{name:'Remover cópia local'}).click();await expect(page.getByText('Cópia local removida.',{exact:true})).toBeVisible();
 await upload(records.slice(10));await expect(page.getByRole('heading',{name:'Grupo 11',exact:true})).toBeVisible();
});
