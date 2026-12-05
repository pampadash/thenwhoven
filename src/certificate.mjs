import {publicVerifierAddress} from './public-origin.mjs';
import {VERSION_LABEL} from './version.mjs';
import {validateStored} from './backup.mjs';
import {parseRecord} from './manifest.mjs';
import {artifactLabel,proofPath} from './proofs.mjs';
import {recordFilename} from './record-filenames.mjs';
const enc=new TextEncoder();
const ink='#18181A',muted='#606168';
const txt=(text,extra={})=>({text:String(text),...extra});
const field=(label,value)=>value?{stack:[txt(label,{fontSize:8.2,color:muted,bold:true}),txt(value,{margin:[0,2,0,7]})]}:null;
const columns=(...items)=>({columns:items.filter(Boolean).map(x=>({...x,width:'*'})),columnGap:12,margin:[0,0,0,5]});
const row=(...items)=>items.some(Boolean)?columns(...items):null;
const rule=(color='#18181A')=>({canvas:[{type:'line',x1:0,y1:0,x2:493,y2:0,lineWidth:.6,lineColor:color}],margin:[0,0,0,5]});
const band=(...items)=>({table:{widths:items.map(()=>'*'),body:[items]},layout:{hLineWidth:()=>.5,vLineWidth:()=>0,hLineColor:()=>'#D2D2D0',fillColor:()=>'#EFEFEE',paddingLeft:()=>6,paddingRight:()=>6,paddingTop:()=>5,paddingBottom:()=>2},margin:[0,0,0,5]});
const section=(title)=>({stack:[{canvas:[{type:'line',x1:0,y1:0,x2:493,y2:0,lineWidth:.6,lineColor:'#D2D2D0'}]},txt(title,{bold:true,fontSize:12,margin:[0,7,0,7]})],margin:[0,7,0,0]});
const joined=(...v)=>v.filter(Boolean).join(' · ');
export async function certificateDefinition(record,symbol,emittedAt=new Date().toISOString(),context={packaged:false}){
 const r=await validateStored(record),m=parseRecord(enc.encode(r.manifest)),d=m.declarant,o=m.object;
 const title='CERTIFICADO DE ANTERIORIDADE',status='Registrado localmente — sem prova temporal independente validada';
 const packaged=context.packaged===true,manifestName=packaged?'manifesto.json':recordFilename(r,'json'),pdfName=packaged?'certificado.pdf':recordFilename(r,'pdf');
 const attachmentName=a=>packaged?proofPath(a):proofPath(a).split('/').at(-1);
 const content=[
 {columns:[{svg:symbol,width:43,height:43},{stack:[txt('THENWHOVEN',{bold:true,fontSize:18}),txt('O tempo passa. A evidência permanece',{fontSize:9,color:muted})],width:'*'}],columnGap:9,margin:[0,0,0,16]},
 txt(title,{fontSize:27,bold:true,alignment:'center',margin:[0,0,0,7]}),
 rule(),
 txt('Registro particular de anterioridade, integridade e evidência temporal.',{color:muted,italics:true,fontSize:8.2,margin:[0,0,0,13]}),
 band(field('IDENTIFICADOR DO REGISTRO',m.id),field('REVISÃO / EMISSÃO',joined(m.revision,emittedAt))),
 columns(field('ESTADO DA PROVA TEMPORAL',status),field('VERSÃO DO FORMATO',m.schema)),
 section('01 | Identificação do declarante'),
 row(field('NOME / RAZÃO SOCIAL',d.name),field('NOME PROFISSIONAL / FANTASIA',d.professionalName)),
 row(field('TIPO E DOCUMENTO DE IDENTIFICAÇÃO',joined(d.documentType,d.document)),field('CONTATO / LOCALIDADE',joined(d.contact,d.location))),
 section('02 | Objeto do registro'),
 row(field('TÍTULO',o.title),field('CATEGORIA',o.category)),
 row(field('FINALIDADE / DESCRIÇÃO',o.description),field('RELAÇÃO DECLARADA',d.relation)),
 o.statement?txt('Declaração: '+o.statement,{margin:[0,3,0,5]}):null,
 o.text?txt('Conteúdo textual registrado: '+o.text,{margin:[0,3,0,5]}):null,
 section('03 | Síntese das evidências'),
 band(field('ARQUIVOS',String(m.evidence.length)),field('TAMANHO TOTAL',m.evidence.reduce((s,e)=>s+e.size,0)+' bytes'),field('ALGORITMO','SHA-256')),
 txt('O inventário e os hashes completos constam do anexo técnico.',{color:muted,fontSize:8.2}),
 section('04 | Referências temporais'),
 columns(field('REGISTRO LOCAL (UTC)',m.declaredAt),field('EXISTÊNCIA ATÉ (PROVA VALIDADA)','Não verificada')),
 txt('A data local é declarada pelo dispositivo. A referência temporal independente somente é apresentada como validada quando a prova correspondente for efetivamente verificada.',{color:muted,fontSize:8.2}),
 txt('THENWHOVEN / ANEXO TÉCNICO',{pageBreak:'before',color:muted,fontSize:10,bold:true}),
 txt('Evidências e verificação',{fontSize:22,bold:true,margin:[0,6,0,4]}),
 rule(),
 txt('Registro '+m.id+' · Revisão '+m.revision,{color:muted,italics:true,fontSize:8.2}),
 section('05 | Inventário de evidências digitais'),
 ...(m.evidence.length?m.evidence.flatMap(e=>[columns(field('ARQUIVO / CAMINHO RELATIVO',e.path),field('TAMANHO / TIPO',joined(e.size+' bytes',e.type))),field('HASH SHA-256 (64 CARACTERES)',e.sha256),e.description?txt('Descrição: '+e.description):null]):[txt('Registro exclusivamente textual, sem arquivos.')]),
 section('06 | Manifesto e provas temporais'),
 field('MANIFESTO ASSOCIADO',manifestName),field('HASH SHA-256 DO MANIFESTO',r.sha256),
 field('ESTADO DE VERIFICAÇÃO',status),
 ...(m.previous?[field('IDENTIFICADOR DO MANIFESTO ANTERIOR',m.previous.id),field('SHA-256 DO MANIFESTO ANTERIOR',m.previous.sha256)]:[]),
 ...(r.artifacts??[]).flatMap(a=>[columns(field('MÉTODO / PROVEDOR',a.kind==='ots'?'OpenTimestamps — calendário não confirmado':'RFC 3161 — autoridade não confirmada'),field('ESTADO DE VERIFICAÇÃO',artifactLabel(a.kind))),field('REFERÊNCIA TEMPORAL / FUSO','Não verificada'),field('ARQUIVO DE PROVA / REFERÊNCIA',attachmentName(a)),field('SHA-256 DO ANEXO',a.sha256)]),
 ...(!(r.artifacts??[]).length?[txt('Nenhum anexo temporal arquivado.',{color:muted,fontSize:8.2})]:[]),
 section('07 | Como verificar'),
 txt('1. Preserve o manifesto e os arquivos de prova originais. 2. Abra a área de verificação do THENWHOVEN e forneça os arquivos correspondentes. 3. Compare os hashes e consulte o estado de cada prova temporal.'),
 field('ENDEREÇO DO VERIFICADOR',publicVerifierAddress(context.origin)?publicVerifierAddress(context.origin)+' — área Verificar':'Área Verificar do THENWHOVEN (endereço público ainda não definido).'),
 field('ARQUIVOS ASSOCIADOS',joined(manifestName,pdfName,...(r.artifacts??[]).map(attachmentName))),
 section('08 | Observações e limites'),
 m.notes?txt(m.notes):null,
 txt('Este documento é um registro particular de evidências digitais. Os hashes permitem comparar conteúdos; as provas temporais validadas demonstram existência até a referência indicada, conforme o método utilizado. O registro não comprova, por si só, autoria, identidade, titularidade, veracidade das declarações ou registro oficial de propriedade intelectual. Não equivale automaticamente à certificação ICP-Brasil. A prova do manifesto não autentica, por si só, todos os bytes deste PDF.',{fontSize:8.2,color:muted,margin:[0,8,0,6]}),
 txt('Emitido por THENWHOVEN · '+VERSION_LABEL+' · '+emittedAt,{fontSize:8.2,color:muted})
 ].filter(Boolean);
 return {pageSize:'A4',pageMargins:[51,46.75,51,46.75],defaultStyle:{font:'Roboto',fontSize:9.8,color:ink},info:{title,author:'THENWHOVEN',subject:'Registro local sem prova temporal validada'},footer:(p,n)=>({columns:[txt('THENWHOVEN | Documento particular de evidência digital.',{width:'*'}),txt('Página '+p+' / '+n,{width:'auto',alignment:'right'})],fontSize:8,color:muted,margin:[51,12,51,0]}),content};
}
