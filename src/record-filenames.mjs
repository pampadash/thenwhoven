import {parseRecord} from './manifest.mjs';
const enc=new TextEncoder();
const extensions=new Set(['pdf','zip','json','tsq','tsr','ots','backup.json']);
// Nome estável, sem dados pessoais, sem depender do título declarado.
export function recordFilename(record,extension){
 if(!extensions.has(extension))throw Error('Extensão não permitida.');
 const m=parseRecord(enc.encode(record.manifest));
 return 'CERT-'+m.declaredAt.slice(0,4)+'-'+m.id.toUpperCase()+'-R'+String(m.revision).padStart(2,'0')+'.'+extension;
}
