import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {gzipSync} from 'node:zlib';
// Orçamento da entrada HTML: não inclui downloads acionados pelo usuário.
const html=readFileSync('dist/index.html','utf8');
const urls=new Set();
for(const tag of html.matchAll(/<(?:script|link)\b[^>]*>/gi)){
 const value=tag[0].match(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/i)?.[1];
 if(value)urls.add(value);
}
if(![...urls].some(p=>p.endsWith('.js'))||![...urls].some(p=>p.endsWith('.css')))throw Error('Entradas JS/CSS do build não encontradas.');
let total=0;
for(const url of urls){
 const bytes=readFileSync(join('dist',url.slice(1)));
 const size=gzipSync(bytes).length;total+=size;
 console.log(url+' — '+size+' bytes gzip');
}
console.log('Entrada JS/CSS referenciada diretamente: '+total+' bytes gzip.');
if(total>150*1024)throw Error('Orçamento de entrada excedido (150 KiB gzip). Verifique dependências e imports estáticos.');
