import {test,expect} from '@playwright/test';
test('guia explica opções e sugestões podem ser escolhidas sem restringir texto',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');const nav=page.getByRole('navigation',{name:'Principal'});
 await nav.getByRole('button',{name:'Guia',exact:true}).click();await expect(page.getByRole('heading',{name:'Preenchimento, campo por campo'})).toBeVisible();await page.locator('summary').filter({hasText:'Tipo de documento'}).click();await expect(page.getByText('Cadastro de Pessoa Física, identificador brasileiro.',{exact:true})).toBeVisible();
 await nav.getByRole('button',{name:'Certificar',exact:true}).click();const field=page.locator('.tw-input-field').filter({has:page.getByLabel('Categoria',{exact:true})});await field.getByText('Ver opções sugeridas',{exact:true}).click();await field.getByRole('button',{name:'Software',exact:true}).click();await expect(page.getByLabel('Categoria',{exact:true})).toHaveValue('Software');await page.getByLabel('Categoria',{exact:true}).fill('Categoria própria');await expect(page.getByLabel('Categoria',{exact:true})).toHaveValue('Categoria própria');
 await nav.getByRole('button',{name:'Lixeira',exact:true}).click();await expect(page.getByRole('heading',{name:'Lixeira vazia'})).toBeVisible();
});
