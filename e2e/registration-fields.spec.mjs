import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
test('campos opcionais, validação condicional e descrições por arquivo',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');await page.getByRole('button',{name:'Criar registro',exact:true}).click();
 await page.getByLabel('Nome / razão social',{exact:true}).fill('Declarante fictício');await page.getByLabel('Título',{exact:true}).fill('Projeto de teste');
 await page.getByRole('button',{name:'Salvar registro local'}).click();await expect(page.getByText('Forneça pelo menos um arquivo ou conteúdo textual não vazio.',{exact:true})).toBeVisible();
 await page.getByLabel('Tipo de documento',{exact:true}).fill('Outro');await page.getByRole('button',{name:'Salvar registro local'}).click();await expect(page.getByText('Preencha tipo e número do documento juntos, ou deixe ambos em branco.',{exact:true})).toBeVisible();await page.getByLabel('Tipo de documento',{exact:true}).fill('');
 const files=Array.from({length:11},(_,i)=>({name:'arquivo-'+i+'.txt',mimeType:'text/plain',buffer:Buffer.from('exemplo '+i)}));
 await page.getByLabel('Arquivos (até 2 GiB por arquivo; ZIP possui limites próprios)').setInputFiles(files);
 await page.getByText('Conferir seleção e descrever evidências (11)',{exact:true}).click();await page.getByLabel('Descrição da evidência 1 (opcional)',{exact:true}).fill('Primeira evidência');await page.getByRole('button',{name:'Próxima',exact:true}).click();await page.getByLabel('Descrição da evidência 11 (opcional)',{exact:true}).fill('Última evidência');
 await page.getByRole('button',{name:'Salvar registro local'}).click();await expect(page.getByRole('heading',{name:'Registro criado'})).toBeVisible();
 const [dl]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Baixar manifesto',exact:true}).click()]);const m=JSON.parse(await readFile(await dl.path(),'utf8'));expect(m.evidence.find(e=>e.path==='arquivo-0.txt').description).toBe('Primeira evidência');expect(m.evidence.find(e=>e.path==='arquivo-10.txt').description).toBe('Última evidência');expect(m.declarant.document).toBe('');
});
