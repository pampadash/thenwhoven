// Configura metadados somente no build. Não autoriza publicação nem remove noindex.
import {readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {validOrigin} from './prepare-og.mjs';
export const publicRoutes=['/','/termos/','/privacidade/','/cookies/','/compartilhar/','/compartilhar/claro/','/compartilhar/escuro/'];
export const indexedRoutes=['/','/termos/','/privacidade/','/cookies/'];
export const pageFile=path=>path.slice(1)+'index.html';
const origin=validOrigin(process.env.THENWHOVEN_PUBLIC_ORIGIN);
if(origin){for(const p of publicRoutes){const file=join('dist',pageFile(p)),html=await readFile(file,'utf8');if(!html.includes('</head>')||html.includes('rel="canonical"'))throw Error('Metadados inválidos: '+p);await writeFile(file,html.replace('</head>','<link rel="canonical" href="'+origin+p+'"></head>'));}const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+indexedRoutes.map(p=>'  <url><loc>'+origin+p+'</loc></url>').join('\n')+'\n</urlset>\n';await writeFile('dist/sitemap.xml',sitemap);}
console.log('Metadados de pré-publicação: '+(origin?'origem configurada':'aguardando origem')+'; indexação permanece bloqueada.');
