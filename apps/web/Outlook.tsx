import React,{useState,useEffect} from 'react'
import {horizon,historyBP,batches} from './horizon.ts'
import type {Budget,Assumptions} from './monte.ts'
import {useDetailed} from './Reading'
const cash=(n:number)=>(n/100).toLocaleString('es-MX',{style:'currency',currency:'MXN'})
export default function Outlook({b,a,start,profile=false}:{profile?:boolean,b:Budget,a:Assumptions,start:string}){
 const detailed=useDetailed()
 const [months,set]=useState(3),[historic,toggle]=useState(true)
 const [data,save]=useState<ReturnType<typeof horizon>>()
 const [busy,wait]=useState(false)
 useEffect(()=>{
  if(!busy)return
  const job=batches(b,a,start,months,historic)
  function advance(){
   const step=job.next()
   if(step.done){save(step.value);wait(false)}else timer=setTimeout(advance,5)
  }
  let timer=setTimeout(advance,30)
  return ()=>clearTimeout(timer)
 },[busy])
 const freq=(n:number)=>detailed?n.toLocaleString('es-MX')+' de 10,000 ('+(n/100).toFixed(2)+' %)':n===0?'ninguno':n<100?'menos de 1 de cada 100':n>9900&&n<10000?'más de 99 de cada 100':'unos '+Math.round(n/100)+' de cada 100'
 const last=data?.series.at(-1)
 return <article id={profile?"profileFuture":"future"} tabIndex={-1}>
 <h2>{profile?"Proyección con el gasto elegido":"¿Y los próximos meses?"}</h2>
 <p>Empiezas en el mes elegido. Lo que sobra o falta pasa al mes siguiente. Si una quincena llega tarde, la sumamos el día que llega.</p>
 <p>Repetimos ingresos y pagos cada mes. El imprevisto del presupuesto ocurre solo el primer mes. El gasto extra puede repetirse. No sumamos intereses por atraso.</p>
 <label>¿Cuánto tiempo quieres ver?<select disabled={busy} value={months} onChange={e=>{set(+e.target.value);save(undefined)}}>{[3,6,12].map(m=><option key={m} value={m}>{m} meses</option>)}</select></label>
 <label>Precios de tus gastos sin deudas<select disabled={busy} value={+historic} onChange={e=>{toggle(!!+e.target.value);save(undefined)}}><option value="1">Usar cambios de precios de México</option><option value="0">Mantener el ajuste del primer mes</option></select></label>
 <p>{historic?'Cada mes sorteamos un cambio de precios observado por el INEGI entre diciembre de 2025 y noviembre de 2026. Reemplaza el ajuste de precios de abajo.':'Se mantiene el mismo nivel de precios durante todo el periodo, con el ajuste elegido abajo.'} El aumento aleatorio de gastos que elegiste arriba se aplica aparte.</p>
 {detailed&&historic&&<p>INPC mensual en orden cronológico, en % · {historyBP.map(v=>(v/100).toFixed(2)).join(' · ')}. Muestreo con reemplazo y acumulación compuesta, sin estacionalidad. Los demás supuestos son ficticios.</p>}
 <button disabled={busy} onClick={()=>{save(undefined);wait(true)}}>{profile?"Simular hogar durante ":"Simular "}{months} meses</button>
 <p role="status">{busy?'Calculando 10,000 escenarios…':last?'En '+freq(last.ever)+' escenarios faltó dinero alguna vez. Con el dinero adicional, en '+freq(last.protectedGaps)+'.':'Cambia las opciones y pulsa Simular para ver el resultado.'}</p>
 {data&&last&&<><h3>¿Cuándo faltaría dinero?</h3>
 <p>Un mismo escenario puede aparecer en varios meses. Incluimos los que empiezan con un faltante.</p>
 {data.series.map(r=><div className="scenarioBar" key={+r.date}><b>{r.date.toLocaleDateString('es-MX',{month:'long',year:'numeric'})}</b>
 <div aria-hidden="true"><span style={{width:r.gaps/100+'%'}}/></div>
 En algún momento del mes · {freq(r.gaps)}<br/>Al cerrar el mes · {freq(r.negative)}</div>)}
 <h3>¿Qué influye más en el faltante?</h3>
 <p>En promedio, el mayor faltante de cada escenario fue de {cash(data.mean)}. Así cambiaría ese promedio al quitar una sola cosa a la vez.</p>
 {data.effects.map(e=><p key={e.label}><b>{e.label}</b> · {e.value===0?'sin cambio apreciable':cash(Math.abs(e.value))+(e.value>0?' menos':' más')}</p>)}
 <p>Estos cambios no se suman. Son ejemplos, no predicciones.</p>
 {detailed&&<p>Sensibilidad por exclusión con sorteos idénticos. Medimos el máximo déficit por trayectoria, incluyendo ceros. La reserva se añade una sola vez. Una quincena posterior al último cierre queda pendiente.</p>}</>}
 </article>
}
