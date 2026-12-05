import {test,expect} from '@playwright/test';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {createRecord,encodeRecord} from '../src/manifest.mjs';
import {sha256} from '../src/core.mjs';
import {encodeBackup} from '../src/backup.mjs';
test('certificado multipágina preserva inventário e hash do manifesto',async({page})=>{
 const evidence=Array.from({length:32},(_,i)=>({path:'projeto/arquivo-'+String(i).padStart(2,'0')+'.txt',size:i+1,type:'text/plain',sha256:'a'.repeat(64),description:'Descrição fictícia de evidência '+i+'.'}));
 const m=createRecord({name:'Pessoa fictícia',professionalName:'',documentType:'',document:'',contact:'',location:'',relation:''},{title:'Homologação multipágina',category:'',description:'',statement:'',text:'Texto fictício para revisão documental. '.repeat(120)},evidence,'Observações fictícias.'),bytes=encodeRecord(m),record={id:m.id,manifest:new TextDecoder().decode(bytes),sha256:await sha256(bytes),title:m.object.title,createdAt:m.declaredAt};
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');await page.getByRole('navigation',{name:'Principal'}).getByRole('button',{name:'Registros',exact:true}).click();
 await page.getByLabel('Restaurar backup sem sobrescrever registros').setInputFiles({name:'fixture.json',mimeType:'application/json',buffer:Buffer.from(await encodeBackup([record]))});
 await expect(page.getByRole('heading',{name:'Homologação multipágina'})).toBeVisible();
 const [d]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Baixar PDF experimental'}).click()]),pdf=await readFile(await d.path());
 expect(pdf.subarray(0,5).toString()).toBe('%PDF-');await mkdir('test-results/documentos',{recursive:true});await writeFile('test-results/documentos/certificado-multipagina.pdf',pdf);
 await page.getByRole('navigation',{name:'Principal'}).getByRole('button',{name:'Verificar',exact:true}).click();await page.getByLabel('Manifesto JSON ou pacote ZIP sem compressão').setInputFiles({name:'manifesto.json',mimeType:'application/json',buffer:Buffer.from(bytes)});await page.getByLabel('Certificado PDF (opcional)').setInputFiles({name:'certificado.pdf',mimeType:'application/pdf',buffer:pdf});await page.getByRole('main').getByRole('button',{name:'Verificar',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Inspeção documental — ocorrências textuais'})).toBeVisible();await expect(page.getByRole('listitem').filter({hasText:'SHA-256 do manifesto:'}).locator('strong')).toHaveText('localizado');await expect(page.getByRole('listitem').filter({hasText:'Evidência 32 — SHA-256:'}).locator('strong')).toHaveText('localizado');
});
