// Build-only: rasteriza exclusivamente os SVGs versionados da marca.
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Resvg} from '@resvg/resvg-js';
import {create as createFont} from 'fontkit';
const fontFile=resolve('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2');
// Converte a tipografia da marca em contornos vetoriais, sem fontes do sistema.
export function outlineOg(svg){
 const font=createFont(readFileSync(fontFile)),regular=font.getVariation({wght:400}),heavy=font.getVariation({wght:750});
 return svg.replace(/<text ([^>]+)>([^<]+)<\/text>/g,(_tag,attrs,label)=>{
  const num=(key,fallback=0)=>Number(attrs.match(new RegExp('(?:^| )'+key+'="([0-9.]+)"'))?.[1]??fallback);
  const selected=attrs.includes('font-weight="900"')?heavy:regular,run=selected.layout(label),size=num('font-size',18),scale=size/selected.unitsPerEm,spacing=num('letter-spacing'),width=run.positions.reduce((sum,p)=>sum+p.xAdvance*scale,0)+Math.max(0,run.glyphs.length-1)*spacing;
  let x=num('x')-width/2;const y=num('y'),paths=[];
  for(let i=0;i<run.glyphs.length;i++){const p=run.positions[i],d=run.glyphs[i].path.toSVG();if(d)paths.push('<path d="'+d+'" transform="translate('+(x+p.xOffset*scale)+' '+(y-p.yOffset*scale)+') scale('+scale+' '+(-scale)+')"/>');x+=p.xAdvance*scale+spacing;}
  return '<g aria-label="'+label.replaceAll('&','&amp;').replaceAll('"','&quot;')+'">'+paths.join('')+'</g>';
 });
}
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
  const outlined=outlineOg(svg);if(outlined.includes('<text '))throw Error('Texto OG não convertido em contorno.');
  const renderer=new Resvg(outlined,{font:{loadSystemFonts:false}});
  const png=renderer.render();if(png.width!==1200||png.height!==630)throw new Error('Dimensões OG divergentes.');
  writeFileSync(join(dir,'brand','og-'+theme+'.png'),png.asPng());
  writeFileSync(join(dir,'brand','og-'+theme+'.svg'),outlined);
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
