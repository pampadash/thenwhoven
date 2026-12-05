import {test,expect} from '@playwright/test';
test('configurações, hash avulso e revisão sem sobrescrever registros',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
 const nav=page.getByRole('navigation',{name:'Principal'});
 await nav.getByRole('button',{name:'Configurações',exact:true}).click();await expect(page.getByRole('heading',{name:'Configurações',exact:true})).toBeVisible();
 await page.emulateMedia({colorScheme:'light'});await page.getByLabel('Tema preferido').selectOption('dark');await expect(page.locator('#tw-favicon')).toHaveAttribute('href','/brand/favicon-light.svg');
 await nav.getByRole('button',{name:'Verificar',exact:true}).click();await page.getByRole('button',{name:'Hash avulso',exact:true}).click();
 await page.getByLabel('Arquivo para hash').setInputFiles({name:'abc.txt',mimeType:'text/plain',buffer:Buffer.from('abc')});await page.getByLabel('SHA-256 de referência (opcional)').fill('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');await page.getByRole('button',{name:'Calcular SHA-256'}).click();await expect(page.getByText('Hash correspondente.',{exact:true})).toBeVisible();
 await nav.getByRole('button',{name:'Certificar',exact:true}).click();
 const fill=async(title,text)=>{await page.getByLabel('Nome / razão social',{exact:true}).fill('Pessoa fictícia');await page.getByLabel('Título',{exact:true}).fill(title);await page.getByLabel('Conteúdo textual (opcional)').fill(text);await page.getByRole('button',{name:'Salvar registro local'}).click();await expect(page.getByRole('heading',{name:'Registro criado'})).toBeVisible();await expect(page.getByRole('button',{name:'Salvar registro local'})).toBeEnabled();};
 await fill('Projeto inicial','Versão 1');
 await page.getByLabel('Registro inicial ou evolução').selectOption({index:1});await fill('Projeto atualizado','Versão 2');
 await nav.getByRole('button',{name:'Registros',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Projeto inicial',exact:true})).toBeVisible();await expect(page.getByRole('heading',{name:'Projeto atualizado',exact:true})).toBeVisible();
 await page.getByRole('article').filter({has:page.getByRole('heading',{name:'Projeto atualizado',exact:true})}).getByText('Dados e inventário do registro',{exact:true}).click();
 await expect(page.getByRole('heading',{name:'Manifesto anterior',exact:true})).toBeVisible();
});
