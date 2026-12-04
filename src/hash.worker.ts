import {hashBlob} from './file-hash.mjs';
self.onmessage=async(event:MessageEvent<Blob>)=>{try{const hash=await hashBlob(event.data,(done:number,total:number)=>self.postMessage({type:'progress',done,total}));self.postMessage({type:'done',hash});}catch(e){self.postMessage({type:'error',message:e instanceof Error?e.message:String(e)});}};
