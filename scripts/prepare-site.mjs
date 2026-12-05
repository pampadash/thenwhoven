// Prévia por padrão. Publicação requer versão estável, origem e aprovação jurídica no código.
import {readFile,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {validOrigin} from './prepare-og.mjs';
export const publicRoutes=['/','/termos/','/privacidade/','/cookies/','/compartilhar/','/compartilhar/claro/','/compartilhar/escuro/'];
export const indexedRoutes=['/','/termos/','/privacidade/','/cookies/'];
export const pageFile=path=>path.slice(1)+'index.html';
export const draftPattern=/Minuta para revisão|não vigente|dever[aã]o ser confirmad|a confirmar antes|bases definitivas|bases legais propostas/i;
export async function prepareSite(dir,{value,release=false,version='0.1.0'}={}){
 const origin=validOrigin(value),pages=new Map();
 if(release&&(!origin||version!=='1.0.0'))throw Error('Build de publicação exige origem HTTPS e versão 1.0.0 autorizada.');
 for(const p of publicRoutes){
  const html=await readFile(join(dir,pageFile(p)),'utf8');
  if(!html.includes('</head>')||html.includes('rel="canonical"')||!html.includes('content="noindex,nofollow"'))throw Error('Metadados de origem inválidos: '+p);
  if(release&&indexedRoutes.includes(p)&&draftPattern.test(html))throw Error('Documentação ainda não aprovada: '+p);
  let next=html;
  if(origin)next=next.replace('</head>','<link rel="canonical" href="'+origin+p+'"></head>');
  if(release)next=next.replace('content="noindex,nofollow"',indexedRoutes.includes(p)?'content="index,follow,max-image-preview:large"':'content="noindex,follow"');
  pages.set(p,next);
 }
 const robots=release?'User-agent: *\nAllow: /\nSitemap: '+origin+'/sitemap.xml\n':'User-agent: *\nDisallow: /\n# Prévia não publicada.\n';
 const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+(release?indexedRoutes.map(p=>'  <url><loc>'+origin+p+'</loc></url>').join('\n'):'  <!-- Prévia: nenhuma URL indexável. -->')+'\n</urlset>\n';
 for(const [p,html] of pages)await writeFile(join(dir,pageFile(p)),html);
 await writeFile(join(dir,'robots.txt'),robots);await writeFile(join(dir,'sitemap.xml'),sitemap);
 if(release){const llms=await readFile(join(dir,'llms.txt'),'utf8');await writeFile(join(dir,'llms.txt'),llms.replace('Versão 1.0.0 — prévia não indexável.','Versão 1.0.0.').replace('Em desenvolvimento, não publicada.','Versão 1.0.0.').replaceAll(': minuta.', '.'));}
 console.log(release?'SEO de publicação preparado.':'SEO de prévia: indexação bloqueada.');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){const pkg=JSON.parse(await readFile('package.json','utf8'));await prepareSite('dist',{value:process.env.THENWHOVEN_PUBLIC_ORIGIN,release:process.env.THENWHOVEN_RELEASE==='1',version:pkg.version});}
