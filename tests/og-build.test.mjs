import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,copyFileSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {validOrigin,prepareOg,outlineOg} from '../scripts/prepare-og.mjs';
test('origem OG aceita apenas HTTPS sem dados adicionais',()=>{assert.equal(validOrigin('https://example.invalid/'),'https://example.invalid');assert.equal(validOrigin(''),null);for(const s of ['http://example.invalid','https://example.invalid/path','https://example.invalid/?x=1','https://user@example.invalid'])assert.throws(()=>validOrigin(s));});
test('gera PNGs 1200x630 e metadados distintos sem liberar indexação',()=>{
 const dir=mkdtempSync(join(tmpdir(),'tw-og-'));
 try{
 mkdirSync(join(dir,'brand'));mkdirSync(join(dir,'compartilhar','claro'),{recursive:true});mkdirSync(join(dir,'compartilhar','escuro'),{recursive:true});
 for(const theme of ['light','dark'])copyFileSync(new URL('../public/brand/og-'+theme+'.svg',import.meta.url),join(dir,'brand','og-'+theme+'.svg'));
 const html='<html><head><meta name="robots" content="noindex,nofollow"></head><body></body></html>';
 for(const p of ['index.html','compartilhar/claro/index.html','compartilhar/escuro/index.html'])writeFileSync(join(dir,p),html);
 prepareOg(dir,'https://example.invalid');
 for(const t of ['light','dark']){const b=readFileSync(join(dir,'brand','og-'+t+'.png'));assert.equal(b.readUInt32BE(16),1200);assert.equal(b.readUInt32BE(20),630);}
 const light=readFileSync(join(dir,'compartilhar/claro/index.html'),'utf8'),dark=readFileSync(join(dir,'compartilhar/escuro/index.html'),'utf8');
 assert.ok(light.includes('https://example.invalid/brand/og-light.png'));assert.ok(dark.includes('https://example.invalid/brand/og-dark.png'));assert.ok(dark.includes('https://example.invalid/compartilhar/escuro/'));assert.ok(dark.includes('noindex,nofollow'));
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test('OG usa contornos da fonte local, não fontes do sistema',()=>{const svg=readFileSync(new URL('../public/brand/og-light.svg',import.meta.url),'utf8'),a=outlineOg(svg),b=outlineOg(svg);assert.equal(a,b);assert.ok(!a.includes('<text '));assert.ok(a.includes('aria-label="THENWHOVEN"'));assert.ok(a.includes('<path d="'));});
