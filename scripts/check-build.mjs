import {readFile,stat} from 'node:fs/promises';
import {join} from 'node:path';
import {validOrigin} from './prepare-og.mjs';
import {indexedRoutes,draftPattern} from './prepare-site.mjs';
const release=process.argv.includes('--release'),origin=validOrigin(process.env.THENWHOVEN_PUBLIC_ORIGIN),routes=['/','/termos/','/privacidade/','/cookies/','/compartilhar/','/compartilhar/claro/','/compartilhar/escuro/'];
const read=p=>readFile(join('dist',p),'utf8');
const file=async p=>{if(!(await stat(join('dist',p))).isFile())throw Error('Arquivo ausente: '+p)};
for(const path of routes){const p=path.slice(1)+'index.html',html=await read(p);if(!html.includes('id="tw-favicon"')||!html.includes('/brand/theme.js'))throw Error('Identidade adaptativa ausente: '+p);
 if(path!=='/'&&!html.includes('ANTERIORIDADE'))throw Error('Assinatura visual ausente: '+p);
 if(origin&&!html.includes('rel="canonical" href="'+origin+path+'"'))throw Error('Canonical divergente: '+p);
 if(release&&indexedRoutes.includes(path)&&(!html.includes('content="index,follow,max-image-preview:large"')||draftPattern.test(html)))throw Error('Publicação bloqueada por minuta ou indexação: '+p);
 if(release&&!indexedRoutes.includes(path)&&!html.includes('content="noindex,follow"'))throw Error('Página de compartilhamento deve permanecer fora do índice: '+p);
 if(!release&&!/noindex,nofollow/.test(html))throw Error('Prévia deve permanecer não indexável: '+p);
 for(const match of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g))await file(match[1].slice(1));
}
for(const p of ['brand/favicon-light.svg','brand/favicon-dark.svg','brand/og-light.png','brand/og-dark.png','brand/fonts/inter.woff2','brand/fonts/anton.woff2','brand/fonts/inter-LICENSE.txt','brand/fonts/anton-LICENSE.txt','robots.txt','sitemap.xml','llms.txt','third-party-notices.txt','_headers'])await file(p);
const headers=await read('_headers');for(const key of ['X-Content-Type-Options: nosniff','X-Frame-Options: DENY',"frame-ancestors 'none'"])if(!headers.includes(key))throw Error('Cabeçalho ausente: '+key);
const robots=await read('robots.txt'),notices=await read('third-party-notices.txt'),xml=await read('sitemap.xml');
if(!notices.startsWith('THENWHOVEN — Avisos de terceiros'))throw Error('Avisos de terceiros inválidos.');
if(!release&&!robots.includes('Disallow: /'))throw Error('Prévia deve bloquear crawlers.');
if(release){const locs=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);if(JSON.stringify(locs)!==JSON.stringify(indexedRoutes.map(p=>origin+p)))throw Error('Sitemap divergente.');}
else if(xml.includes('<loc>'))throw Error('Prévia não deve incluir URLs no sitemap.');
if(release){if(process.env.THENWHOVEN_RELEASE!=='1')throw Error('Modo de publicação não selecionado.');if(!origin||robots.includes('Disallow: /')||!robots.includes('Sitemap: '+origin+'/sitemap.xml'))throw Error('Publicação bloqueada: SEO/origem não finalizados.');
 if(notices.includes('[REVISÃO PENDENTE:'))throw Error('Publicação bloqueada: licenças pendentes.');
 const pkg=JSON.parse(await readFile('package.json','utf8'));if(pkg.version!=='1.0.0')throw Error('Publicação bloqueada: versão estável não autorizada.');
}
console.log('PASS: entradas HTML, identidade adaptativa, fontes/licenças, metadados, avisos e cabeçalhos.');
