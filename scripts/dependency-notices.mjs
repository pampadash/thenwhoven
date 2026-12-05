// Inventário conservador conforme o processo WHEEKFLOW. Preserva textos de licença originais.
import {readFile,readdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const lock=JSON.parse(await readFile('package-lock.json','utf8'));
const entries=[],missing=[];
for(const [path,info] of Object.entries(lock.packages).sort(([a],[b])=>a.localeCompare(b))){
 if(!path||info.dev)continue;
 const folder=resolve(path);let files;
 try{files=await readdir(folder,{withFileTypes:true});}catch(e){if(info.optional&&e.code==='ENOENT')continue;throw e;}
 const names=files.filter(f=>f.isFile()&&/^(licen[cs]e|copying|notice|copyright|ofl)([-_.].*|$)/i.test(f.name)).map(f=>f.name).sort();
 const label=path.split('node_modules/').at(-1)+'@'+info.version,texts=[];
 for(const name of names){const body=await readFile(resolve(folder,name),'utf8');if(body.trim())texts.push('--- '+name+' ---\n'+body.trim());}
 if(!texts.length&&['@napi-rs/canvas-linux-x64-gnu@1.2.1','@napi-rs/canvas-win32-x64-msvc@1.2.1'].includes(label)&&info.license==='MIT'){const reviewed=await readFile('licenses/third-party/napi-rs-canvas-1.2.1.txt','utf8');texts.push('--- LICENSE da versão v1.2.1 do projeto https://github.com/Brooooooklyn/canvas/blob/v1.2.1/LICENSE ---\n'+reviewed.trim());}
 const reviewedFallbacks={'dfa@2.0.0':'dfa-2.0.0.txt','brotli@2.2.0':'brotli-2.2.0.txt'};
 if(!texts.length&&info.license==='MIT'&&reviewedFallbacks[label])texts.push('--- Aviso revisado: declaração upstream e texto SPDX, não arquivo LICENSE upstream ---\n'+(await readFile('licenses/third-party/'+reviewedFallbacks[label],'utf8')).trim());
 if(!texts.length)missing.push(label);
 entries.push(label+' | '+(info.license??'não declarada')+'\n'+(texts.join('\n\n')||'[REVISÃO PENDENTE: aviso original não localizado]'));
}
await writeFile('dist/third-party-notices.txt','THENWHOVEN — Avisos de terceiros\nInventário conservador das dependências de execução instaladas. Cada componente conserva sua licença original.\n\n'+entries.join('\n\n====================\n\n')+'\n','utf8');
console.log('Avisos de terceiros: '+entries.length+' pacotes; '+missing.length+' pendências.');
if(missing.length)console.warn('Revisar antes da publicação: '+missing.join(', '));
