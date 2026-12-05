import {getDocument,GlobalWorkerOptions} from 'pdfjs-dist/legacy/build/pdf.mjs';
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';
import {PDF_LIMIT,TEXT_LIMIT,PAGE_LIMIT,compareDocumentText} from './document-check.mjs';
import {sha256} from './core.mjs';
GlobalWorkerOptions.workerSrc=workerUrl;
// Apenas extração textual: não renderiza páginas, não executa ações ou scripts,
// não segue links, não extrai anexos e não solicita URLs presentes no PDF.
export async function inspectPdf(bytes,manifestBytes){
 if(!(bytes instanceof Uint8Array)||bytes.length<5||bytes.length>PDF_LIMIT||String.fromCharCode(...bytes.subarray(0,5))!=='%PDF-')throw new Error('PDF inválido ou acima de 16 MiB.');
 const hash=await sha256(bytes);
 const task=getDocument({data:new Uint8Array(bytes),disableFontFace:true,useSystemFonts:false,useWasm:false,disableWorkerRendering:true,isEvalSupported:false,stopAtErrors:true,enableXfa:false});
 let timer;
 try{
  const result=await Promise.race([(async()=>{
   const doc=await task.promise;if(doc.numPages<1||doc.numPages>PAGE_LIMIT)throw new Error('PDF excede o limite de 50 páginas.');
   const parts=[];let length=0;
   for(let p=1;p<=doc.numPages;p++){const page=await doc.getPage(p),reader=page.streamTextContent().getReader();
    try{while(true){const {done,value}=await reader.read();if(done)break;for(const item of value.items){if(typeof item.str!=='string')continue;length+=item.str.length+1;if(length>TEXT_LIMIT)throw new Error('Texto do PDF excede limite.');parts.push(item.str);}}}
    finally{await reader.cancel().catch(()=>{});page.cleanup();}
   }
   return compareDocumentText(parts.join(' '),manifestBytes,hash,doc.numPages);
  })(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Tempo limite de inspeção PDF excedido.')),20000);})]);
  return result;
 }finally{clearTimeout(timer);await task.destroy().catch(()=>{});}
}
