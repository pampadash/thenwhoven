// Limites de gestão local; não alteram o contrato criptográfico dos manifestos existentes.
export const MAX_GROUPS=10;
export const MAX_VERSIONS=10;
export const HISTORY_PAGE_SIZE=10;
export const LOCAL_PAYLOAD_LIMIT=16*1024*1024-1024;
const enc=new TextEncoder();
export function recordGroups(records){
 const nodes=new Map();
 for(const r of records){
  if(nodes.has(r.id))throw Error('Identificador duplicado no armazenamento.');
  const m=JSON.parse(r.manifest);
  if(m.id!==r.id||!Number.isSafeInteger(m.revision)||m.revision<1)throw Error('Metadados de registro inválidos.');
  nodes.set(r.id,{record:r,manifest:m});
 }
 const roots=new Map(),members=new Map();
 function root(id,trail=new Set()){
  if(roots.has(id))return roots.get(id);
  if(trail.has(id))throw Error('Ciclo de revisões não permitido.');
  trail.add(id);
  const {record,manifest}=nodes.get(id),p=manifest.previous;
  let key=record.id+'@'+record.sha256;
  if(p){const parent=nodes.get(p.id);
   if(parent){if(parent.record.sha256!==p.sha256||parent.manifest.revision!==p.revision)throw Error('Vínculo de revisão divergente no histórico.');key=root(p.id,trail);}
   else key=p.id+'@'+p.sha256;
  }
  roots.set(id,key);return key;
 }
 for(const [id,node] of nodes){const key=root(id),group=members.get(key)??[];group.push(node);members.set(key,group);}
 return {roots,members};
}
export function checkCapacity(records){
 const {members}=recordGroups(records);
 if(members.size>MAX_GROUPS)throw Error('Limite de 10 grupos de registros atingido. Exporte e remova cópias locais antes de adicionar outro.');
 for(const group of members.values())if(group.length>MAX_VERSIONS||group.some(n=>n.manifest.revision>MAX_VERSIONS))throw Error('Limite de 10 versões por grupo (incluindo a inicial) atingido.');
 let bytes=0;for(const r of records){bytes+=enc.encode(JSON.stringify(r)).byteLength+1;if(bytes>LOCAL_PAYLOAD_LIMIT)throw Error('Capacidade local de aproximadamente 16 MiB atingida. Exporte e remova cópias locais antes de adicionar mais dados.');}
 return {groups:members.size,versions:records.length,bytes};
}
export function summarizeCapacity(records){try{const {members}=recordGroups(records);return {groups:members.size,versions:records.length,overLimit:members.size>MAX_GROUPS||[...members.values()].some(g=>g.length>MAX_VERSIONS||g.some(n=>n.manifest.revision>MAX_VERSIONS))};}catch{return {groups:null,versions:records.length,overLimit:true};}}
export function hasChildren(records,id){return records.some(r=>JSON.parse(r.manifest).previous?.id===id);}
