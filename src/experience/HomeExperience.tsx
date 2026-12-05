import {useEffect,useRef,useState,type CSSProperties} from 'react'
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
  let pending=0,pointerFrame=0,displayed=0,target=0,departure=0,lastTime=0,lastChapter=-1,px=0,py=0,visible=true,measure=0,lastFrame=''
  const apply=(p:number)=>{
   const f=heroFrame(p,departure),s=el.style,key=p.toFixed(4)+':'+departure.toFixed(4);if(key===lastFrame)return;lastFrame=key
   const values:Record<string,number>={progress:f.p,'mark-side':f.side,'mark-down':f.down,'mark-scale':f.scale,'mark-rotation':f.rotation,'mark-tilt':f.tilt,'mark-depth':f.depth,'stage-exit':f.exit,'frame-alpha':f.frame,'chart-draw':f.draw}
   f.opacity.forEach((a,i)=>{values['alpha-'+i]=a;values['y-'+i]=f.y[i];values['blur-'+i]=4*(1-a)})
   Object.entries(values).forEach(([k,v])=>s.setProperty('--tw-'+k,v.toFixed(4)))
   if(lastChapter!==f.chapter){layers.forEach((layer,i)=>{layer.inert=i!==f.chapter;layer.setAttribute('aria-hidden',String(i!==f.chapter))});el.dataset.chapter=String(f.chapter+1);lastChapter=f.chapter}
  }
  const tick=(now:number)=>{pending=0;displayed=approach(displayed,target,now-lastTime);lastTime=now;apply(displayed);if(displayed!==target)pending=requestAnimationFrame(tick);else el.dataset.animating='false'}
  const schedule=()=>{if(reduced||document.hidden||measure)return;measure=requestAnimationFrame(()=>{measure=0;const b=el.getBoundingClientRect(),h=viewport.getBoundingClientRect().height;target=storyProgress(b.top,b.height,h);departure=clamp((h-b.bottom)/Math.max(1,h));visible=b.bottom>0&&b.top<innerHeight;if(!visible){if(pending)cancelAnimationFrame(pending);pending=0;displayed=target;apply(displayed);el.dataset.animating='false';return;}el.dataset.animating='true';if(!pending){lastTime=performance.now();pending=requestAnimationFrame(tick)}})}
  const onPointer=(e:PointerEvent)=>{if(reduced||!visible||document.hidden||!pointer.matches)return;px=(e.clientX/Math.max(1,innerWidth)-.5)*26;py=(e.clientY/Math.max(1,innerHeight)-.5)*18;if(!pointerFrame)pointerFrame=requestAnimationFrame(()=>{pointerFrame=0;el.style.setProperty('--tw-pointer-x',px+'px');el.style.setProperty('--tw-pointer-y',py+'px')})}
  el.style.setProperty('--tw-pointer-x','0px');el.style.setProperty('--tw-pointer-y','0px')
  apply(0);el.dataset.animating='false';if(!reduced)schedule()
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});addEventListener('pointermove',onPointer,{passive:true})
  const visibility=()=>{if(document.hidden){if(pending)cancelAnimationFrame(pending);if(measure)cancelAnimationFrame(measure);if(pointerFrame)cancelAnimationFrame(pointerFrame);pending=measure=pointerFrame=0;el.dataset.animating='false'}else schedule()};document.addEventListener('visibilitychange',visibility);
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(schedule):undefined;observer?.observe(viewport)
  return()=>{removeEventListener('scroll',schedule);removeEventListener('resize',schedule);removeEventListener('pointermove',onPointer);observer?.disconnect();document.removeEventListener('visibilitychange',visibility);if(measure)cancelAnimationFrame(measure);if(pending)cancelAnimationFrame(pending);if(pointerFrame)cancelAnimationFrame(pointerFrame)}
 },[reduced])
 const toggleMotion=()=>{const next=!optIn;try{if(next)sessionStorage.setItem('thenwhoven:full-motion-consent','yes');else sessionStorage.removeItem('thenwhoven:full-motion-consent')}catch{}setOptIn(next)}
 const skip=()=>bridge.current?.scrollIntoView({behavior:'instant',block:'start'})
 const nextScene=()=>{const el=ref.current,h=stage.current?.getBoundingClientRect().height;if(!el||!h)return;if(reduced){skip();return}const b=el.getBoundingClientRect(),travel=Math.max(1,b.height-h),p=storyProgress(b.top,b.height,h);const next=[.31,.60,.91,1].find(x=>x>p+.025);if(next===undefined){skip();return}window.scrollTo({top:window.scrollY+b.top+travel*next,behavior:'smooth'})}
 return <div className="tw-home">
 <div className="tw-story" ref={ref} data-reduced={reduced} data-chapter="1" role="group" aria-label="Experiência de abertura THENWHOVEN">
  <div className="tw-stage" ref={stage}>
   <div className="tw-environment" aria-hidden="true"><div className="tw-glow"/><svg className="tw-time-field" viewBox="0 0 1200 720" preserveAspectRatio="xMidYMid slice"><g className="tw-time-orbits"><circle cx="600" cy="360" r="130"/><circle cx="600" cy="360" r="205" strokeDasharray="2 12"/><circle cx="600" cy="360" r="282"/><path d="M600 55V76 M600 644V665 M295 360H316 M884 360H905 M384 144L400 160 M800 560L816 576 M384 576L400 560 M800 160L816 144"/></g><g className="tw-evidence-lines"><path d="M0 110H140L220 190H340 M0 560H155L250 465H330 M1200 150H1040L960 230H850 M1200 570H1040L950 480H860"/><rect x="330" y="180" width="20" height="20" rx="4"/><rect x="320" y="455" width="20" height="20" rx="4"/><rect x="840" y="220" width="20" height="20" rx="4"/><rect x="850" y="470" width="20" height="20" rx="4"/></g><g className="tw-time-ticks"><path d="M120 85V635 M1080 85V635"/>{Array.from({length:19},(_,i)=><path key={i} d={'M120 '+(90+i*30)+'h'+(i%3===0?22:10)+' M1080 '+(90+i*30)+'h-'+(i%3===0?22:10)}/>)}</g></svg><div className="tw-fingerprint" aria-hidden="true">{Array.from({length:36},(_,i)=><i key={i} data-bit={(i*i+3*i+7)%11<5?'on':'off'}/>)}</div><div className="tw-frame"><span>TW / 01</span><span>ANTERIORIDADE · EVIDÊNCIAS</span></div></div>
   <div className="tw-visual" aria-hidden="true">
    <div className="tw-mark-position"><div className="tw-mark-arrival"><div className="tw-mark-turn"><img className="tw-mark-front" src="/brand/symbol.svg" alt="" width="378" height="373"/></div></div></div>
    <div className="tw-rail tw-rail-time"><span className="tw-rail-caption">SEQUÊNCIA / REFERÊNCIA TEMPORAL</span><div className="tw-time-stack">{['Existência declarada','Compromisso SHA-256','Prova independente'].map((label,i)=><div className="tw-time-event" key={label}><i>0{i+1}</i><span>{label}</span><b/></div>)}</div><small>Sequência conceitual · não representa carimbo validado</small></div>
    <div className="tw-rail tw-rail-value"><span className="tw-rail-caption">COMPARAÇÃO / IMPRESSÃO DIGITAL</span><div className="tw-hash-visual"><div className="tw-hash-row"><span>Referência</span><code>8f2a · 7c10 · b6e9 · 0d42</code></div><div className="tw-hash-row"><span>Arquivo</span><code>8f2a · 7c10 · b6e9 · 0d42</code></div><div className="tw-hash-row tw-hash-change"><span>Alteração</span><code>8f2a · 7c10 · <b>c4a1</b> · 0d42</code></div></div><small>Hashes abreviados, meramente ilustrativos</small></div>
    <div className="tw-rail tw-rail-action"><span className="tw-rail-caption">PRESERVAÇÃO / CADEIA DOCUMENTAL</span><div className="tw-document-stack">{['Manifesto','Certificado','Anexos temporais'].map((label,i)=><div key={label} style={{'--sheet':i} as CSSProperties}><span>0{i+1}</span><strong>{label}</strong><i/><i/></div>)}</div><small>Pacote de evidências · exemplo visual</small></div>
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
