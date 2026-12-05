import {test,expect} from '@playwright/test';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
const original={name:'evidencia.txt',mimeType:'text/plain',buffer:Buffer.from('THENWHOVEN — evidência fictícia')};
async function download(page,button){const [d]=await Promise.all([page.waitForEvent('download'),button.click()]);return {name:d.suggestedFilename(),bytes:await readFile(await d.path())};}
async function create(page){
 await page.goto('/');await page.getByRole('button',{name:'Criar registro',exact:true}).click();
 await page.getByLabel('Nome / razão social',{exact:true}).fill('Declarante fictício');
 await page.getByLabel('Título',{exact:true}).fill('Projeto de teste');
 await page.getByLabel('Arquivos (até 2 GiB por arquivo; ZIP possui limites próprios)').setInputFiles(original);
 await page.getByRole('button',{name:'Salvar registro local'}).click();
 await expect(page.getByRole('heading',{name:'Registro criado'})).toBeVisible();
}
test('criação com Worker, PDF/ZIP, persistência, comparação e restauração',async({page,context})=>{
 const errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));await context.route('**/*',route=>{const u=new URL(route.request().url());if(u.protocol==='http:'&&u.hostname==='127.0.0.1')return route.continue();external.push(u.origin);return route.abort();});
 await create(page);
 const manifest=await download(page,page.getByRole('button',{name:'Baixar manifesto',exact:true}));const m=JSON.parse(manifest.bytes.toString('utf8'));expect(m.evidence[0].path).toBe(original.name);
 const pdf=await download(page,page.getByRole('button',{name:'Baixar PDF experimental'}));expect(pdf.bytes.subarray(0,5).toString()).toBe('%PDF-');await mkdir('test-results/documentos',{recursive:true});await writeFile('test-results/documentos/certificado-fixture.pdf',pdf.bytes);
 const zip=await download(page,page.getByRole('button',{name:'Baixar pacote ZIP',exact:true}));expect(zip.bytes.readUInt32LE(0)).toBe(0x04034b50);
 await page.reload();await page.getByRole('button',{name:'Registros',exact:true}).click();await expect(page.getByRole('heading',{name:'Projeto de teste'})).toBeVisible();
 const backup=await download(page,page.getByRole('button',{name:'Exportar backup JSON'}));
 await page.getByRole('button',{name:'Verificar',exact:true}).click();
 await page.getByLabel('Manifesto JSON ou pacote ZIP sem compressão').setInputFiles({name:manifest.name,mimeType:'application/json',buffer:manifest.bytes});
 await page.getByLabel('Certificado PDF (opcional)').setInputFiles({name:pdf.name,mimeType:'application/pdf',buffer:pdf.bytes});
 await page.getByLabel('Arquivos correspondentes').setInputFiles(original);
 await page.getByRole('main').getByRole('button',{name:'Verificar',exact:true}).click();await expect(page.getByText('correspondente',{exact:true})).toBeVisible();await expect(page.getByRole('heading',{name:'Inspeção documental — ocorrências textuais'})).toBeVisible();await expect(page.getByRole('listitem').filter({hasText:'SHA-256 do manifesto:'}).locator('strong')).toHaveText('localizado');
 await page.getByLabel('Arquivos correspondentes').setInputFiles({...original,buffer:Buffer.from('alterado')});await page.getByRole('main').getByRole('button',{name:'Verificar',exact:true}).click();await expect(page.getByText('divergente',{exact:true})).toBeVisible();await expect(page.getByRole('heading',{name:'Inspeção documental — ocorrências textuais'})).toBeVisible();await expect(page.getByRole('main').getByRole('button',{name:'Verificar',exact:true})).toBeEnabled();
 await page.getByLabel('Manifesto JSON ou pacote ZIP sem compressão').setInputFiles({name:zip.name,mimeType:'application/zip',buffer:zip.bytes});await page.getByLabel('Arquivos correspondentes').setInputFiles(original);await page.getByRole('main').getByRole('button',{name:'Verificar',exact:true}).click();await expect(page.getByRole('heading',{name:'Inventário do pacote'})).toBeVisible();await expect(page.getByRole('heading',{name:'Inspeção documental — ocorrências textuais'})).toBeVisible();
 await expect(page.getByRole('main').getByRole('button',{name:'Verificar',exact:true})).toBeEnabled();
 const modified=Buffer.from(JSON.stringify({...m,object:{...m.object,title:'Título alterado para teste documental'}}));
 await page.getByLabel('Manifesto JSON ou pacote ZIP sem compressão').setInputFiles({name:'divergente.json',mimeType:'application/json',buffer:modified});
 await page.getByLabel('Certificado PDF (opcional)').setInputFiles({name:pdf.name,mimeType:'application/pdf',buffer:pdf.bytes});
 await page.getByRole('main').getByRole('button',{name:'Verificar',exact:true}).click();
 await expect(page.getByRole('listitem').filter({hasText:'SHA-256 do manifesto:'}).locator('strong')).toHaveText('não localizado');
 await expect(page.getByRole('listitem').filter({hasText:'Título do objeto:'}).locator('strong')).toHaveText('não localizado');
 await expect(page.getByRole('main').getByRole('button',{name:'Verificar',exact:true})).toBeEnabled();
 await page.getByRole('button',{name:'Registros',exact:true}).click();await page.getByLabel('Restaurar backup sem sobrescrever registros').setInputFiles({name:backup.name,mimeType:'application/json',buffer:backup.bytes});await expect(page.getByText('0 registros restaurados ou complementados; 1 já existentes.')).toBeVisible();
 expect(errors).toEqual([]);expect(external).toEqual([]);
});
test('restauração em navegador limpo e prova TSQ preservada',async({page,browser})=>{
 await create(page);
 await page.getByText('Provas temporais externas (experimental)',{exact:true}).click();
 const q=await download(page,page.getByRole('button',{name:'Baixar solicitação RFC 3161'}));expect(q.bytes[0]).toBe(0x30);
 await expect(page.getByText('Solicitação RFC 3161 arquivada e exportada. Nenhum dado enviado.')).toBeVisible();
 await page.getByRole('button',{name:'Registros',exact:true}).click();const b=await download(page,page.getByRole('button',{name:'Exportar backup JSON'}));
 const isolated=await browser.newContext();try{const p=await isolated.newPage();await p.goto('http://127.0.0.1:4173/');await p.getByRole('button',{name:'Registros',exact:true}).click();await expect(p.getByText('Nenhum registro local.')).toBeVisible();await p.getByLabel('Restaurar backup sem sobrescrever registros').setInputFiles({name:b.name,mimeType:'application/json',buffer:b.bytes});await expect(p.getByRole('heading',{name:'Projeto de teste'})).toBeVisible();await p.getByText('Provas temporais externas (experimental)',{exact:true}).click();await expect(p.getByText('Solicitação RFC 3161 vinculada; não é prova')).toBeVisible();}finally{await isolated.close();}
});
test('temas, favicon, páginas jurídicas e PNG de compartilhamento em viewport móvel',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/');
 await page.emulateMedia({colorScheme:'light'});await page.getByLabel('Tema',{exact:true}).selectOption('dark');await expect(page.locator('#tw-favicon')).toHaveAttribute('href','/brand/favicon-light.svg');await page.emulateMedia({colorScheme:'dark'});await expect(page.locator('#tw-favicon')).toHaveAttribute('href','/brand/favicon-dark.svg');
 await page.getByRole('link',{name:'Privacidade',exact:true}).click();await expect(page.getByRole('heading',{name:'Política de privacidade',exact:true})).toBeVisible();await expect(page.locator('#tw-favicon')).toHaveAttribute('href','/brand/favicon-dark.svg');
 await page.goto('/compartilhar/');await expect(page.getByText('Tema atual: escuro.')).toBeVisible();await expect(page.getByRole('button',{name:'Copiar link do tema atual'})).toBeVisible();
 for(const t of ['light','dark']){const response=await page.request.get('/brand/og-'+t+'.png');expect(response.ok()).toBeTruthy();const bytes=await response.body();expect(bytes.readUInt32BE(16)).toBe(1200);expect(bytes.readUInt32BE(20)).toBe(630);}
 await page.goto('/');await page.getByLabel('Tema',{exact:true}).selectOption('system');await page.emulateMedia({colorScheme:'light'});await expect(page.locator('#tw-favicon')).toHaveAttribute('href','/brand/favicon-light.svg');await page.emulateMedia({colorScheme:'dark'});await expect(page.locator('#tw-favicon')).toHaveAttribute('href','/brand/favicon-dark.svg');
});
