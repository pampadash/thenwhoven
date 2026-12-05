// Fontes locais licenciadas; usadas tanto na SPA como nas páginas HTML estáticas.
import {mkdirSync,copyFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
const dir='public/brand/fonts';mkdirSync(dir,{recursive:true});
for(const [pkg,file,name] of [['@fontsource-variable/inter','inter-latin-wght-normal.woff2','inter'],['@fontsource/anton','anton-latin-400-normal.woff2','anton']]){
 const root=join('node_modules',pkg);
 copyFileSync(join(root,'files',file),join(dir,name+'.woff2'));
 const license=['LICENSE','LICENSE.txt','OFL.txt','LICENSE.md'].map(p=>join(root,p)).find(existsSync);
 if(!license)throw new Error('Licença de fonte não encontrada: '+pkg);
 copyFileSync(license,join(dir,name+'-LICENSE.txt'));
}
