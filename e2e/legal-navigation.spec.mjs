import {test,expect} from '@playwright/test';
const pages=[['/termos/','Termos de uso','Termos de uso'],['/privacidade/','Política de privacidade','Privacidade'],['/cookies/','Aviso de cookies e armazenamento local','Cookies e armazenamento local']];
for(const [environment,origin] of [['desenvolvimento','http://127.0.0.1:4174'],['build','http://127.0.0.1:4173']]){
 test('documentos jurídicos e compartilhamento — '+environment,async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const [path,title,label] of pages){
   await page.goto(origin+'/');
   await page.getByRole('navigation',{name:'Documentos e compartilhamento'}).getByRole('link',{name:label,exact:true}).click();
   await expect(page).toHaveURL(origin+path);
   await expect(page.getByRole('heading',{name:title,exact:true})).toBeVisible();
   await expect(page.locator('main .draft')).toContainText('Minuta para revisão');
   await expect(page.locator('a[href^="mailto:"]')).not.toHaveCount(0);
   await expect(page.locator('#root')).toHaveCount(0);
   await page.reload();await expect(page.getByRole('heading',{name:title,exact:true})).toBeVisible();
   const response=await page.request.get(origin+path.slice(0,-1)+'?check=1');
   expect(response.ok()).toBeTruthy();expect(await response.text()).toContain('<h1>'+title+'</h1>');
   await page.getByRole('link',{name:'Voltar à aplicação',exact:true}).click();await expect(page).toHaveURL(origin+'/');
  }
  await page.getByRole('navigation',{name:'Documentos e compartilhamento'}).getByRole('link',{name:'Compartilhar o THENWHOVEN',exact:true}).click();
  await expect(page.getByRole('heading',{name:'Compartilhar o THENWHOVEN'})).toBeVisible();
  for(const path of ['/compartilhar/claro/','/compartilhar/escuro/']){const response=await page.request.get(origin+path);expect(response.ok()).toBeTruthy();expect(await response.text()).toContain('OG_ABSOLUTE_URLS');}
  const unknown=await page.request.get(origin+'/rota-inexistente-teste/');expect(unknown.status()).toBe(404);
 });
}
