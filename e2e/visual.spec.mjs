import {test,expect} from '@playwright/test';
import {mkdir} from 'node:fs/promises';
test('captura visual desktop e mobile em ambos os temas',async({page})=>{
 await mkdir('test-results/visual',{recursive:true});
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');await expect(page.getByRole('button',{name:'THENWHOVEN ANTERIORIDADE — início'})).toBeVisible();
 for(const [name,width,height] of [['desktop',1366,768],['mobile',390,844]]){
  await page.setViewportSize({width,height});
  for(const theme of ['light','dark']){
   await page.getByLabel('Tema',{exact:true}).selectOption(theme);await page.evaluate(()=>document.fonts.ready);
   await expect(page.locator('html')).toHaveAttribute('data-resolved-theme',theme);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
   await page.screenshot({path:'test-results/visual/home-'+name+'-'+theme+'.png',fullPage:true,animations:'disabled'});await page.locator('.tw-footer-inner').screenshot({path:'test-results/visual/rodape-'+name+'-'+theme+'.png',animations:'disabled'});await page.locator('.tw-chrome-controls').screenshot({path:'test-results/visual/tema-'+name+'-'+theme+'.png',animations:'disabled'});
   await page.getByRole('button',{name:'Criar registro',exact:true}).click();
   await expect(page.getByRole('heading',{name:'Criar registro',exact:true})).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
   await page.screenshot({path:'test-results/visual/certificar-'+name+'-'+theme+'.png',fullPage:true,animations:'disabled'});
   await page.getByRole('navigation',{name:'Principal'}).getByRole('button',{name:'Início',exact:true}).click();
  }
 }
});
