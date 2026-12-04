const current=document.getElementById('share-current'),status=document.getElementById('share-status');
const resolved=()=>document.documentElement.dataset.resolvedTheme==='dark'?'escuro':'claro';
function update(){if(current)current.textContent='Tema atual: '+resolved()+'.';}
update();window.addEventListener('storage',update);const system=window.matchMedia('(prefers-color-scheme: dark)');if(system.addEventListener)system.addEventListener('change',update);else system.addListener(update);
for(const button of document.querySelectorAll('[data-share-path]'))button.addEventListener('click',async()=>{
 const path=button.dataset.sharePath==='current'?'/compartilhar/'+resolved()+'/':button.dataset.sharePath;
 const url=new URL(path,location.origin).href;
 try{await navigator.clipboard.writeText(url);status.textContent='Link copiado.';}catch{status.textContent='Copie este endereço: '+url;}
});
