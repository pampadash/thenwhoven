import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('documentos legais aprovados possuem navegação, versão e noindex na prévia',()=>{for(const p of ['termos','privacidade','cookies']){const h=read('public/'+p+'/index.html');assert.match(h,/lang="pt-BR"/);assert.match(h,/noindex,nofollow/);assert.match(h,/Versão 1.0.0/);assert.match(h,/href="\/" class="brand"/);assert.ok(h.includes('href="/'+p+'/" aria-current="page"'));}});
test('SEO provisório não expõe ambiente nem inventa domínio',()=>{assert.match(read('index.html'),/noindex,nofollow/);assert.match(read('public/robots.txt'),/Disallow: \//);assert.match(read('public/sitemap.xml'),/<urlset/);assert.doesNotMatch(read('public/sitemap.xml'),/<loc>/);assert.match(read('public/llms.txt'),/prévia não indexável/);});
test('política descreve armazenamento e tráfego externo sem prometer anonimato',()=>{const h=read('public/privacidade/index.html');for(const v of ['IndexedDB','FreeTSA','OpenTimestamps','Eurobase','retenção variável','não são necessariamente dados anônimos'])assert.ok(h.includes(v));});

test('identidade e canais públicos autorizados constam nos três documentos',()=>{for(const p of ['termos','privacidade','cookies']){const h=read('public/'+p+'/index.html');assert.ok(h.includes('Yan William Veloso da Costa (Amarath Pampadash)'));assert.ok(h.includes('mailto:yanveloso1611@gmail.com'));assert.ok(h.includes('tel:+5591980742854'));assert.ok(h.includes('Versão 1.0.0'));}});
