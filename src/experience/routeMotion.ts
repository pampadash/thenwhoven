import {useEffect,useRef} from 'react'
import {flushSync} from 'react-dom'
import {supportsNativeRoute,type Page} from './routes'
export function useRouteMotion(page:Page,commitPage:(p:Page)=>void){
 const epoch=useRef(0),transition=useRef<ViewTransition|null>(null),animation=useRef<Animation|null>(null)
 const cleanup=()=>{delete document.documentElement.dataset.twRouteMotion;delete document.documentElement.dataset.twMorph}
 useEffect(()=>()=>{epoch.current++;transition.current?.skipTransition();animation.current?.cancel();cleanup()},[])
 return (next:Page,intent:'standard'|'hero-create'='standard')=>{
  const generation=++epoch.current;transition.current?.skipTransition();transition.current=null;animation.current?.cancel();animation.current=null;cleanup()
  const top=()=>window.scrollTo({top:0,behavior:'instant'})
  const focus=()=>{if(epoch.current===generation)document.querySelector<HTMLElement>(next==='Início'?'.tw-chapter-0 h1':'.tw-inner-main h1')?.focus({preventScroll:true})}
  if(next===page){top();focus();return}
  const commit=()=>{if(epoch.current!==generation)return;flushSync(()=>commitPage(next));top()}
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){commit();focus();return}
  const fallback=()=>{const old=document.querySelector<HTMLElement>(page==='Início'?'.tw-stage':'.tw-inner-main')
   const enter=()=>{if(epoch.current!==generation)return;commit();const incoming=document.querySelector<HTMLElement>(next==='Início'?'.tw-stage':'.tw-inner-main');if(!incoming?.animate){focus();return}const a=incoming.animate([{opacity:0,translate:'0 14px',filter:'blur(4px)'},{opacity:1,translate:'0 0',filter:'blur(0px)'}],{duration:340,easing:'cubic-bezier(.22,.76,.18,1)'});animation.current=a;void a.finished.then(focus,()=>{})}
   if(!old?.animate){enter();return}const a=old.animate([{opacity:1,translate:'0 0',filter:'blur(0px)'},{opacity:0,translate:'0 -10px',filter:'blur(4px)'}],{duration:160,easing:'ease-in',fill:'forwards'});animation.current=a;void a.finished.then(()=>{a.cancel();enter()},()=>{})
  }
  if(!supportsNativeRoute(navigator.userAgent,typeof document.startViewTransition==='function')){fallback();return}
  const source=intent==='hero-create'&&page==='Início'&&next==='Certificar'?document.querySelector<HTMLElement>('.tw-chapter-0:not([inert]) .tw-create-anchor'):null
  const root=document.documentElement;root.dataset.twRouteMotion='native';root.dataset.twMorph=source&&source.getBoundingClientRect().width>0?'hero-create':page!=='Início'&&next!=='Início'?'internal':'scene'
  try{const t=document.startViewTransition(commit);transition.current=t;void t.finished.catch(()=>{}).finally(()=>{if(epoch.current===generation){transition.current=null;cleanup();focus()}})}catch{cleanup();fallback()}
 }
}
