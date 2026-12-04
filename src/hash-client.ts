import {MAX_EVIDENCE_BYTES} from './file-hash.mjs';
export function hashInWorker(file:Blob,progress:(done:number,total:number)=>void):Promise<string>{
 if(file.size>MAX_EVIDENCE_BYTES)return Promise.reject(new Error('Arquivo acima de 2 GiB.'));
 return new Promise((resolve,reject)=>{
  const worker=new Worker(new URL('./hash.worker.ts',import.meta.url),{type:'module'});
  const fail=(message:string)=>{worker.terminate();reject(new Error(message));};
  worker.onerror=()=>fail('Falha no processamento do arquivo.');
  worker.onmessageerror=()=>fail('Resposta inválida do processador de arquivos.');
  worker.onmessage=(e:MessageEvent<{type:string;hash?:string;message?:string;done?:number;total?:number}>)=>{
   const m=e.data;if(m.type==='progress'&&typeof m.done==='number'&&typeof m.total==='number')progress(m.done,m.total);
   else if(m.type==='done'&&typeof m.hash==='string'&&/^[0-9a-f]{64}$/.test(m.hash)){worker.terminate();resolve(m.hash);}
   else if(m.type==='error')fail(m.message??'Falha ao ler arquivo.');
   else fail('Resposta inválida do processador.');
  };
  try{worker.postMessage(file);}catch(e){fail(e instanceof Error?e.message:String(e));}
 });
}
