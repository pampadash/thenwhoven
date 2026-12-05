import {useEffect,useRef,useState} from 'react'
import {storyProgress,heroFrame,approach,clamp} from './motion'
const chapters=[
 {kicker:'THENWHOVEN / ANTERIORIDADE',title:'O tempo passa. A evidência permanece',text:'Registre, preserve e compare evidências digitais no seu dispositivo.'},
 {kicker:'01 / O TEMPO',title:'A existência deixa evidências.',text:'Organize seus registros, arquivos e declarações em um manifesto criptográfico.'},
 {kicker:'02 / A INTEGRIDADE',title:'Cada byte importa.',text:'Compare hashes SHA-256, detecte divergências e preserve referências temporais.'},
 {kicker:'03 / AÇÃO',title:'Registre. Preserve. Verifique.',text:'Exporte documentos e anexos; diferencie integridade de comprovação temporal independente.'}
]
function sessionMotion(){try{return sessionStorage.getItem('thenwhoven:full-motion-consent')==='yes'}catch{return false}}
export function HomeExperience({onCreate,onHistory,onVerify,active}:{onCreate:()=>void;onHistory:()=>void;onVerify:()=>void;active:number}){
 const ref=useRef<HTMLDivElement>(null),stage=useRef<HTMLDivElement>(null),bridge=useRef<HTMLDivElement>(null)
 const [systemReduced,setSystemReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),[optIn,setOptIn]=useState(sessionMotion)
 const reduced=systemReduced&&!optIn
 useEffect(()=>{const mq=matchMedia('(prefers-reduced-motion: reduce)'),change=()=>setSystemReduced(mq.matches);mq.addEventListener('change',change);return()=>mq.removeEventListener('change',change)},[])
 useEffect(()=>{
  const el=ref.current,viewport=stage.current;if(!el||!viewport)return
  const layers=Array.from(el.querySelectorAll<HTMLElement>('[data-tw-chapter]'))
  const pointer=matchMedia('(hover:hover) and (pointer:fine) and (min-width:960px)')
  let pending=0,pointerFrame=0,displayed=0,target=0,departure=0,lastTime=0,lastChapter=-1,px=0,py=0
  const apply=(p:number)=>{
   const f=heroFrame(p,departure),s=el.style
   const values:Record<string,number>={progress:f.p,'mark-side':f.side,'mark-down':f.down,'mark-scale':f.scale,'mark-rotation':f.rotation,'mark-tilt':f.tilt,'mark-depth':f.depth,'stage-exit':f.exit,'frame-alpha':f.frame,'chart-draw':f.draw}
   f.opacity.forEach((a,i)=>{values['alpha-'+i]=a;values['y-'+i]=f.y[i];values['blur-'+i]=4*(1-a)})
   Object.entries(values).forEach(([k,v])=>s.setProperty('--tw-'+k,v.toFixed(4)))
   if(lastChapter!==f.chapter){layers.forEach((layer,i)=>{layer.inert=i!==f.chapter;layer.setAttribute('aria-hidden',String(i!==f.chapter))});el.dataset.chapter=String(f.chapter+1);lastChapter=f.chapter}
  }
  const tick=(now:number)=>{pending=0;displayed=approach(displayed,target,now-lastTime);lastTime=now;apply(displayed);if(displayed!==target)pending=requestAnimationFrame(tick);else el.dataset.animating='false'}
  const schedule=()=>{if(reduced)return;const b=el.getBoundingClientRect(),h=viewport.getBoundingClientRect().height;target=storyProgress(b.top, b.height,h);departure=clamp((h-b.bottom)/Math.max(1,h));el.dataset.animating='true';if(!pending){lastTime=performance.now();pending=requestAnimationFrame(tick)}}
  const onPointer=(e:PointerEvent)=>{if(reduced||!pointer.matches)return;px=(e.clientX/Math.max(1,innerWidth)-.5)*26;py=(e.clientY/Math.max(1,innerHeight)-.5)*18;if(!pointerFrame)pointerFrame=requestAnimationFrame(()=>{pointerFrame=0;el.style.setProperty('--tw-pointer-x',px+'px');el.style.setProperty('--tw-pointer-y',py+'px')})}
  el.style.setProperty('--tw-pointer-x','0px');el.style.setProperty('--tw-pointer-y','0px')
  apply(0);el.dataset.animating='false';if(!reduced)schedule()
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});addEventListener('pointermove',onPointer,{passive:true})
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(schedule):undefined;observer?.observe(viewport)
  return()=>{removeEventListener('scroll',schedule);removeEventListener('resize',schedule);removeEventListener('pointermove',onPointer);observer?.disconnect();if(pending)cancelAnimationFrame(pending);if(pointerFrame)cancelAnimationFrame(pointerFrame)}
 },[reduced])
 const toggleMotion=()=>{const next=!optIn;try{if(next)sessionStorage.setItem('thenwhoven:full-motion-consent','yes');else sessionStorage.removeItem('thenwhoven:full-motion-consent')}catch{}setOptIn(next)}
 const skip=()=>bridge.current?.scrollIntoView({behavior:'instant',block:'start'})
 const nextScene=()=>{const el=ref.current,h=stage.current?.getBoundingClientRect().height;if(!el||!h)return;if(reduced){skip();return}const b=el.getBoundingClientRect(),travel=Math.max(1,b.height-h),p=storyProgress(b.top,b.height,h);const next=[.31,.60,.91,1].find(x=>x>p+.025);if(next===undefined){skip();return}window.scrollTo({top:window.scrollY+b.top+travel*next,behavior:'smooth'})}
 return <div className="tw-home">
 <div className="tw-story" ref={ref} data-reduced={reduced} data-chapter="1" role="group" aria-label="Experiência de abertura THENWHOVEN">
  <div className="tw-stage" ref={stage}>
   <div className="tw-environment" aria-hidden="true"><div className="tw-glow"/><div className="tw-grid"/><div className="tw-fog tw-fog-far"/><div className="tw-fog tw-fog-near"/><div className="tw-frame"><span>TW / 01</span><span>ANTERIORIDADE · EVIDÊNCIAS</span></div></div>
   <div className="tw-visual" aria-hidden="true">
    <div className="tw-mark-position"><div className="tw-mark-arrival"><div className="tw-mark-turn"><img className="tw-mark-front" src="/brand/symbol.svg" alt="" width="378" height="373"/></div></div></div>
    <div className="tw-rail tw-rail-time"><span className="tw-rail-caption">TEMPO / REGISTRO / EVIDÊNCIA</span>{['Arquivo original','Hash SHA-256','Manifesto','Anexo temporal'].map((label,i)=><div className="tw-track" key={label}><i>0{i+1}</i><b/><span>{label}</span><em>0{i+1} / 04</em></div>)}</div>
    <div className="tw-rail tw-rail-value"><span className="tw-rail-caption">INTEGRIDADE / COMPARAÇÃO</span><svg viewBox="0 0 480 150" aria-hidden="true"><path className="tw-chart-base" d="M8 132H472 M8 90H472 M8 48H472"/><path className="tw-chart-fill" d="M8 132H100V105H190V75H280V46H365V22H472V132Z"/><path className="tw-chart-line" pathLength="1" d="M8 132H100V105H190V75H280V46H365V22H472"/></svg><div className="tw-rail-labels"><span>Arquivo</span><span>Hash</span><span>Manifesto</span><span>Conferência</span></div></div>
    <div className="tw-rail tw-rail-action"><span className="tw-rail-caption">DO REGISTRO À VERIFICAÇÃO</span><div className="tw-workflow">{['Registrar','Preservar','Verificar'].map((label,i)=><span key={label}><i>0{i+1}</i>{label}</span>)}</div></div>
   </div>
   <div className="tw-editorial" aria-hidden="true"><span>01 — EVIDÊNCIA DIGITAL</span><span>02 — INTEGRIDADE</span></div>
   <div className="tw-chapters">{chapters.map((c,i)=><div className={'tw-chapter tw-chapter-'+i} key={c.kicker} data-tw-chapter={i} inert={i!==0} aria-hidden={i!==0}><span className="tw-kicker">{c.kicker}</span>{i===0?<h1 tabIndex={-1}>{c.title}</h1>:<h2>{c.title}</h2>}<p>{c.text}</p>{i===0&&<div className="tw-hero-actions"><button className="primary tw-create-anchor" onClick={onCreate}>Criar registro <span aria-hidden="true">↗</span></button><button onClick={onVerify}>Verificar evidências</button></div>}{i===3&&<div className="tw-hero-actions"><button className="primary" onClick={onVerify}>Verificar evidências ↗</button></div>}</div>)}</div>
   <div className="tw-stage-footer"><button onClick={nextScene}>{reduced?'Ir ao espaço de trabalho':'Explorar a experiência ↓'}</button><div className="tw-steps" aria-hidden="true"><span>01</span><i><b/></i><span>04</span></div><button onClick={skip}>Ir ao espaço de trabalho</button></div>
   {(systemReduced||optIn)&&<button className="tw-motion-choice" onClick={toggleMotion} aria-pressed={optIn}>{optIn?'Desativar efeitos extras':'Ativar animações nesta sessão'}</button>}
  </div>
 </div>
 <div className="tw-bridge" ref={bridge}><span className="tw-kicker">SEU ESPAÇO DE TRABALHO</span><h2>Do registro à evidência.</h2><p>Seus manifestos, documentos e anexos em um só lugar.</p></div>
  <div className="tw-home-content"><p className="eyebrow">SEU ESPAÇO DE TRABALHO</p><h2>Preserve o que importa.</h2><div className="tw-home-cards"><section><p className="eyebrow">01 / HISTÓRICO</p><strong className="tw-stat">{active}</strong><p>Registros locais</p><button onClick={onHistory}>Consultar histórico ↗</button></section><section><p className="eyebrow">02 / CERTIFICAÇÃO</p><h3>Registre suas evidências.</h3><p>Manifestos, hashes e documentos gerados localmente.</p><button onClick={onCreate}>Criar evidência ↗</button></section><section><p className="eyebrow">03 / VERIFICAÇÃO</p><h3>Compare com precisão.</h3><p>Confronte arquivos e documentos com o manifesto.</p><button onClick={onVerify}>Verificar evidências ↗</button></section></div><p className="tw-local-note">LOCAL-FIRST / Sem conta · Sem banco remoto de registros · PDF gerado no dispositivo</p><p className="tw-local-note">Integridade não equivale a autoria ou anterioridade comprovada. Provas externas exigem validação independente.</p></div>
 </div>
}
