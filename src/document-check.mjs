import {parseRecord} from './manifest.mjs';
import {sha256} from './core.mjs';
export const PDF_LIMIT=16*1024*1024;
export const TEXT_LIMIT=500000;
export const PAGE_LIMIT=50;
const normal=s=>s.normalize('NFC').replace(/\s+/gu,' ').trim();
const compact=s=>normal(s).replace(/\s+/gu,'');
export async function compareDocumentText(text,manifestBytes,pdfHash,pageCount){
 if(typeof text!=='string'||text.length>TEXT_LIMIT||typeof pdfHash!=='string'||!/^[0-9a-f]{64}$/.test(pdfHash)||!Number.isSafeInteger(pageCount)||pageCount<1||pageCount>PAGE_LIMIT)throw new Error('Dados de inspeção documental inválidos.');
 const m=parseRecord(manifestBytes),hash=await sha256(manifestBytes),flat=normal(text),joined=compact(text);
 const checks=[];
 const add=(label,value,isHash=false)=>{
  if(!value)return;
  const expected=String(value);
  const found=isHash?joined.includes(compact(expected)):flat.includes(normal(expected));
  checks.push({field:label,state:found?'localizado':'não localizado'});
 };
 add('Identificador do registro',m.id,true);
 add('SHA-256 do manifesto',hash,true);
 add('Nome do declarante',m.declarant.name);
 add('Título do objeto',m.object.title);
 add('Data UTC declarada',m.declaredAt,true);
 for(const [label,value] of [['Nome profissional / fantasia',m.declarant.professionalName],['Tipo de documento',m.declarant.documentType],['Documento',m.declarant.document],['Contato',m.declarant.contact],['Localidade',m.declarant.location],['Relação declarada',m.declarant.relation],['Categoria',m.object.category],['Descrição / finalidade',m.object.description],['Declaração',m.object.statement],['Conteúdo textual',m.object.text],['Observações',m.notes]])if(value.trim())add(label,value);
 if(m.previous){add('Identificador do manifesto anterior',m.previous.id,true);add('SHA-256 do manifesto anterior',m.previous.sha256,true);}
 for(const [i,e] of m.evidence.entries()){add('Evidência '+(i+1)+' — caminho',e.path);add('Evidência '+(i+1)+' — SHA-256',e.sha256,true);if(e.type.trim())add('Evidência '+(i+1)+' — tipo',e.type);if(e.description.trim())add('Evidência '+(i+1)+' — descrição',e.description);}
 return {pdfSha256:pdfHash,pages:pageCount,checks,scope:'ocorrências textuais; posição, significado, assinatura, aparência e autenticidade não verificados',temporalStatus:'nao-verificado'};
}
