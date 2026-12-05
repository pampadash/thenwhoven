// Diagnóstico pontual: somente lockfile de dependências públicas, sem variáveis de ambiente.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const bytes=readFileSync('package-lock.json'),lock=JSON.parse(bytes);
for(const info of Object.values(lock.packages)){if(info.resolved){const url=new URL(info.resolved);if(url.protocol!=='https:'||url.hostname!=='registry.npmjs.org'||url.username||url.password||url.search||url.hash)throw Error('Origem não pública no lockfile.');}}
const base64=bytes.toString('base64'),parts=base64.match(/.{1,1800}/g);console.log('TW_LOCK_META '+bytes.length+' '+createHash('sha256').update(bytes).digest('hex')+' '+parts.length);
for(const [i,part] of parts.entries())console.log('TW_LOCK_PART '+i+' '+part);
