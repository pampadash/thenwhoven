// Usa apenas a URL canônica pública definida pelo build, nunca o endereço local.
export function publicVerifierAddress(value){
 try{const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password||u.port||u.pathname!=='/'||u.search||u.hash||u.hostname==='localhost'||!u.hostname.includes('.')||/^\d+\.\d+\.\d+\.\d+$/.test(u.hostname))return null;return u.origin+'/';}catch{return null;}
}
export function canonicalVerifierAddress(){
 if(typeof document==='undefined')return null;
 return publicVerifierAddress(document.querySelector('link[rel="canonical"]')?.getAttribute('href'));
}
