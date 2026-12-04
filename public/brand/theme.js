/* Sincronização de tema e favicon nas páginas estáticas e na SPA. */
(function(){
 const system=window.matchMedia('(prefers-color-scheme: dark)');
 function preference(){try{const t=localStorage.getItem('tw-theme');return t==='dark'||t==='light'?t:'system';}catch{return 'system';}}
 function apply(theme){const t=theme==='light'||theme==='dark'?theme:'system',resolved=t==='system'?(system.matches?'dark':'light'):t;document.documentElement.dataset.theme=t;document.documentElement.dataset.resolvedTheme=resolved;const icon=document.getElementById('tw-favicon');if(icon)icon.setAttribute('href','/brand/favicon-'+resolved+'.svg');const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.setAttribute('content',resolved==='dark'?'#080809':'#f6f6f4');}
 window.addEventListener('thenwhoven:theme',e=>apply(e.detail));
 window.addEventListener('storage',e=>{if(e.key==='tw-theme'||e.key===null)apply(preference());});
 const changed=()=>{if(document.documentElement.dataset.theme==='system')apply('system');};
 if(system.addEventListener)system.addEventListener('change',changed);else system.addListener(changed);
 apply(preference());
})();
