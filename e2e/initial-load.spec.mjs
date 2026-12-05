import {test,expect} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
test('abertura não carrega bibliotecas pesadas e preserva prévias OG',async({page})=>{
 const requests=[];page.on('request',r=>requests.push(new URL(r.url()).pathname));
 await page.goto('/');await expect(page.getByRole('button',{name:'Criar registro',exact:true})).toBeVisible();
 await page.evaluate(()=>document.fonts.ready);
 expect(requests.filter(p=>/\/assets\/.*(?:pdfmake|pdf-inspection|pdf\.worker|vfs_fonts|lenis|export-)/i.test(p))).toEqual([]);
 await mkdir('test-results/documentos',{recursive:true});
 for(const theme of ['light','dark']){const r=await page.request.get('/brand/og-'+theme+'.png');expect(r.ok()).toBeTruthy();await writeFile('test-results/documentos/og-'+theme+'.png',await r.body());}
});
