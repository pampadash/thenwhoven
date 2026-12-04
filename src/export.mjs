import {certificateDefinition} from './certificate.mjs';
import {validateStored} from './backup.mjs';
import symbol from './brand-symbol.mjs';
const enc=new TextEncoder();
export async function renderCertificate(record){
 const [pdfModule,fontModule]=await Promise.all([import('pdfmake/build/pdfmake.js'),import('pdfmake/build/vfs_fonts.js')]);
 const pdf=pdfModule.default??pdfModule,fonts=fontModule.default??fontModule;
 pdf.addVirtualFileSystem(fonts);
 const definition=await certificateDefinition(record,symbol);
 return new Uint8Array(await pdf.createPdf(definition).getBuffer());
}
export async function createPackage(record){
 const r=await validateStored(record),pdf=await renderCertificate(r),{zipSync}=await import('fflate');
 return zipSync({'certificado.pdf':pdf,'manifesto.json':enc.encode(r.manifest),'LEIA-ME.txt':enc.encode('THENWHOVEN — pacote de registro local experimental.\nPreserve os bytes de manifesto.json.\nNenhuma prova temporal independente foi validada.\nArquivos originais não incluídos. Compare-os no verificador.\nO certificado não autentica autoria nem todos os bytes do PDF.\n')},{level:0});
}
