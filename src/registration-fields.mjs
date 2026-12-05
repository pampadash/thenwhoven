// Contrato de entrada para novos registros; não modifica a leitura dos manifestos antigos.
import {MAX_FILES} from './core.mjs';
import {MAX_EVIDENCE_BYTES} from './file-hash.mjs';
export const FIELD_LIMITS={name:300,professionalName:300,documentType:100,document:120,contact:300,location:300,relation:300,title:500,category:200,description:10000,statement:10000,text:100000,notes:10000,evidenceDescription:2000};
const labels={name:'Nome / razão social',professionalName:'Nome profissional / fantasia',documentType:'Tipo de documento',document:'Documento',contact:'Contato',location:'Localidade',relation:'Relação declarada',title:'Título',category:'Categoria',description:'Descrição / finalidade',statement:'Declaração',text:'Conteúdo textual',notes:'Observações',evidenceDescription:'Descrição da evidência'};
function value(raw,key,exact=false){const v=raw??'';if(typeof v!=='string'||v.length>FIELD_LIMITS[key])throw Error(labels[key]+': limite de '+FIELD_LIMITS[key]+' caracteres.');return exact?v:v.trim();}
export function prepareRegistration(raw,files,descriptions={}){
 const d={name:value(raw.name,'name'),professionalName:value(raw.professionalName,'professionalName'),documentType:value(raw.documentType,'documentType'),document:value(raw.document,'document'),contact:value(raw.contact,'contact'),location:value(raw.location,'location'),relation:value(raw.relation,'relation')};
 const o={title:value(raw.title,'title'),category:value(raw.category,'category'),description:value(raw.description,'description',true),statement:value(raw.statement,'statement',true),text:value(raw.text,'text',true)};
 if(!d.name)throw Error('Informe o nome ou razão social do declarante.');
 if(!o.title)throw Error('Informe o título do objeto registrado.');
 if(Boolean(d.documentType)!==Boolean(d.document))throw Error('Preencha tipo e número do documento juntos, ou deixe ambos em branco.');
 if(!Array.isArray(files)||files.length>MAX_FILES)throw Error('Selecione até 1000 arquivos.');
 if(!files.length&&!o.text.trim())throw Error('Forneça pelo menos um arquivo ou conteúdo textual não vazio.');
 const seen=new Set(),evidenceDescriptions=[];
 for(const [i,f] of files.entries()){
  const path=f.webkitRelativePath||f.name;
  if(typeof path!=='string'||!path.trim()||path.length>1024||/[\\:\u0000-\u001f\u007f]/u.test(path)||path.split('/').some(s=>!s||s==='.'||s==='..'))throw Error('Caminho de arquivo inválido.');
  if(seen.has(path))throw Error('Caminho duplicado: '+path);seen.add(path);
  if(!Number.isSafeInteger(f.size)||f.size<0||f.size>MAX_EVIDENCE_BYTES)throw Error('Arquivo acima de 2 GiB ou inválido: '+path);
  evidenceDescriptions.push(value(descriptions[i],'evidenceDescription',true));
 }
 return {declarant:d,object:o,notes:value(raw.notes,'notes',true),evidenceDescriptions};
}
