// Build-only: rasteriza exclusivamente os SVGs versionados da marca.
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Resvg} from '@resvg/resvg-js';
export function validOrigin(value){
 if(!value)return null;
 const url=new URL(value);
 if(url.protocol!=='https:'||url.username||url.password||url.pathname!=='/'||url.search||url.hash||url.port)throw new Error('THENWHOVEN_PUBLIC_ORIGIN deve ser uma origem HTTPS, sem caminho, porta, credenciais ou parâmetros.');
 return url.origin;
}
export function ogMetadata(origin,path,theme){
 const url=new URL(path,origin).href,image=new URL('/brand/og-'+theme+'.png',origin).href;
 return '<meta property="og:url" content="'+url+'"><meta property="og:image" content="'+image+'"><meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="THENWHOVEN — O tempo passa. A evidência permanece"><meta name="twitter:image" content="'+image+'">';
}
export function prepareOg(dir,value){
 const origin=validOrigin(value);
 for(const theme of ['light','dark']){
  const svg=readFileSync(join(dir,'brand','og-'+theme+'.svg'),'utf8');
  const renderer=new Resvg(svg,{font:{loadSystemFonts:true,defaultFontFamily:'sans-serif'}});
  const png=renderer.render();if(png.width!==1200||png.height!==630)throw new Error('Dimensões OG divergentes.');
  writeFileSync(join(dir,'brand','og-'+theme+'.png'),png.asPng());
 }
 if(!origin){console.log('OG: PNGs gerados; origem definitiva ainda não configurada.');return;}
 for(const [file,path,theme] of [['index.html','/','light'],['compartilhar/claro/index.html','/compartilhar/claro/','light'],['compartilhar/escuro/index.html','/compartilhar/escuro/','dark']]){
  const target=join(dir,file),html=readFileSync(target,'utf8');
  if(!html.includes('</head>')||html.includes('property="og:image"'))throw new Error('HTML OG inválido ou já processado: '+file);
  writeFileSync(target,html.replace('</head>',ogMetadata(origin,path,theme)+'</head>'));
 }
 console.log('OG: PNGs e metadados absolutos preparados; bloqueio de indexação preservado.');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))prepareOg(resolve('dist'),process.env.THENWHOVEN_PUBLIC_ORIGIN);
