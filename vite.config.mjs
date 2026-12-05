import {defineConfig} from 'vite';

// Páginas estáticas: o middleware publicDir não resolve consistentemente índices
// de subdiretórios em desenvolvimento. Somente rotas públicas conhecidas.
const pages=new Set(['/termos','/privacidade','/cookies','/compartilhar','/compartilhar/claro','/compartilhar/escuro']);
function staticPage(req,_res,next){
 if((req.method==='GET'||req.method==='HEAD')&&req.url){
  const query=req.url.indexOf('?'),path=query<0?req.url:req.url.slice(0,query),suffix=query<0?'':req.url.slice(query);
  const route=path.endsWith('/')?path.slice(0,-1):path;
  if(pages.has(route))req.url=route+'/index.html'+suffix;
 }
 next();
}
export default defineConfig({
 appType:'mpa',
 server:{host:'127.0.0.1'},
 preview:{host:'127.0.0.1'},
 plugins:[{name:'thenwhoven-static-pages',configureServer(server){server.middlewares.use(staticPage);},configurePreviewServer(server){server.middlewares.use(staticPage);}}]
});
