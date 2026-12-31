import Households from "./Households"
import Outlook from "./Outlook"
import React,{useState,useEffect,useMemo} from 'react'
import {defaults,runs,seed,simulate,type Budget} from './monte.ts'
import {roundPercent} from './model.ts'
import economy from './economy.json'
import Report from './Report'
import {useDetailed} from './Reading'
import './scenarios.css'

const {prices,rate}=economy
const currency=new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN',minimumFractionDigits:2})
const money=(c:number)=>currency.format(c/100)
const count=(n:number)=>n.toLocaleString('es-MX')
const percent=(bp:number)=>(bp/100).toFixed(2)+' %'
const valid=(s:string)=>/^\d{1,9}([.,]\d{1,2})?$/.test(s)
const cents=(s:string)=>Math.round(Number(s.replace(',','.'))*100)
const total=count(runs)
const warning='Son ejemplos con los supuestos que elegiste. No miden tu probabilidad real de dejar de pagar.'
function frequency(n:number,detail:boolean){
 if(detail)return count(n)+' de '+total+' ('+(100*n/runs).toFixed(2)+' %)'
 if(n===0)return 'Ninguno'
 if(n===runs)return 'Todos'
 if(n<100)return 'Menos de 1 de cada 100'
 if(n>9900)return 'Más de 99 de cada 100'
 return 'Unos '+Math.round(100*n/runs)+' de cada 100'
}

export default function Scenarios({budget,month,active,edit}:{budget:Budget|null,month:string,active:boolean,edit:()=>void}){
 const detailed=useDetailed()
 const [choices,change]=useState(defaults)
 const [emergency,setEmergency]=useState(String(defaults.emergency/100))
 const [reserve,setReserve]=useState(String(defaults.reserve/100))
 const [live,say]=useState('')
 const ok=valid(emergency)&&valid(reserve)
 const assumptions={...choices,emergency:cents(emergency),reserve:cents(reserve)}
 const signature=JSON.stringify([budget,assumptions])
 const r=useMemo(()=>active&&ok&&budget?simulate(budget,assumptions):null,[active,ok,signature])
 const summary=r?'Faltantes durante el mes en '+count(r.gaps)+' de '+total+' escenarios. Con dinero adicional, en '+count(r.coveredGaps)+'.':!budget?'Revisa los datos del simulador.':'Corrige las cantidades para ver los resultados.'
 useEffect(()=>{if(!active)return;const id=setTimeout(()=>say((choices.priceBP?"Con ajuste de precios. ":"Sin ajuste de precios. ")+summary),500);return()=>clearTimeout(id)},[summary,active,choices.priceBP])
 function reset(){
  change(defaults);setEmergency(String(defaults.emergency/100));setReserve(String(defaults.reserve/100))
 }
 function select(key:'loss'|'rise'|'delayChance'|'delayDays'|'emergencyChance',label:string,options:number[]){
  return <label>{label}<select value={choices[key]} onChange={e=>change({...choices,[key]:Number(e.target.value)})}>
   {options.map(v=><option key={v} value={v}>{key==='delayDays'?v+(v===1?' día':' días'):v+' %'}</option>)}</select></label>
 }
 function amount(label:string,id:string,value:string,set:(s:string)=>void){
  return <label>{label} (MXN)<input id={id} value={value} autoComplete="off" inputMode="decimal" aria-invalid={!valid(value)} aria-describedby={!valid(value)?id+'Error':undefined} onChange={e=>set(e.target.value)}/>
  {!valid(value)&&<span className="error" id={id+'Error'}>Escribe de 1 a 9 dígitos sin separar miles y hasta dos decimales. Usa 0 si no aplica.</span>}</label>
 }
 const expense=budget?.values[1]??0
 const extra=Math.round(expense*prices.monthBP/10000)
 const riskRows:[string,number][] =r?[
  ['Con tu dinero inicial',r.gaps],
  ['Con '+money(assumptions.reserve)+' adicionales al inicio',r.coveredGaps]
 ]:[]
 const monthName=new Date(month+'-01T12:00:00').toLocaleDateString('es-MX',{month:'long',year:'numeric'})
 return <main hidden={!active} className="scenarios" id="pruebas" tabIndex={-1}>
 <h1>¿Y si algo cambia?</h1>
 <p>Prueba {total} versiones de tu mes. Compara qué pasaría si cobras más tarde, recibes menos dinero o aparece un gasto inesperado.</p>
 <p><strong>{warning}</strong></p>
 <div className="planLine"><div><b>Tu presupuesto · {monthName}</b>
 {budget?<><p>Al inicio {money(budget.values[4])} · Ingreso {money(roundPercent(budget.values[0],100-budget.cut))} · Gastos sin deudas {money(expense)}</p>
 <p>Pagos de deuda {money(budget.values[2]+budget.values[3])} · Imprevisto ya previsto {money(budget.values[5])}</p>
 {budget.cut>0&&<p>Ya descontamos {budget.cut} % del ingreso. La caída que elijas aquí se aplica después.</p>}</>:<p className="error">Corrige las cantidades marcadas en el simulador.</p>}</div>
 <button onClick={edit}>Editar presupuesto</button></div>
 {r&&<p className="quickResult"><b>{summary}</b></p>}
 <div className="jumpLinks">
 <button onClick={()=>document.getElementById("trends")?.focus()}>Comparar 2022 y 2024 ↓</button>
 <button onClick={()=>document.getElementById("profiles")?.focus()}>Perfiles de gasto ↓</button>
 <button onClick={()=>document.getElementById("homes")?.focus()}>Comparar hogares ↓</button>
 {r&&<button onClick={()=>document.getElementById("future")?.focus()}>Simular varios meses ↓</button>}
 {r&&<button onClick={()=>document.getElementById('outcome')?.focus()}>Ver comparación ↓</button>}
 <button onClick={()=>document.getElementById('prices')?.focus()}>Indicadores de México ↓</button></div>
 <div role="status" className="sr" aria-atomic="true">{live}</div>
 <div className="scenarioGrid">
 <article><h2>Elige qué podría pasar</h2>
 <p>Los valores iniciales son ficticios. Cambia cualquier opción para actualizar el resultado.</p>
 {select('loss','¿Cuánto podría bajar tu ingreso como máximo?',[0,5,10,15,20,30,50,100])}
 {select('rise','¿Cuánto podrían subir tus gastos como máximo?',[0,5,10,15,20,30,50,100])}
 {select('delayChance','Posibilidad de retraso en cada quincena',[0,5,10,20,25,50,75,100])}
 {choices.delayChance>0&&select('delayDays','Retraso máximo',[1,2,3,5,7,10,15])}
 <p>Si cobras después del último día, ese depósito queda fuera del mes.</p>
 {select('emergencyChance','Posibilidad de un gasto extra este mes',[0,5,10,15,20,25,50,75,100])}
 {amount('Gasto extra, por ejemplo una reparación','emergency',emergency,setEmergency)}
 <p>Se suma al imprevisto del simulador solo cuando ocurre.</p>
 {amount('Dinero adicional para comparar','reserve',reserve,setReserve)}
 <p>Solo se añade a la segunda comparación. Tu presupuesto original se conserva.</p>
 <div className="methods"><button onClick={reset}>Restaurar supuestos</button>
 <button onClick={()=>change({...choices,loss:0,rise:0,delayChance:0,emergencyChance:0,priceBP:0})}>Sin cambios aleatorios</button></div>
 </article>
 <div>
 {r&&budget?<><article className="scenarioResult" id="outcome" tabIndex={-1}><h2>¿En cuántos escenarios faltó dinero?</h2>
 <p>Contamos cada mes una sola vez si el saldo baja de cero, aunque se recupere después.</p>
 {riskRows.map(([label,n])=><div className="scenarioBar" key={label}>
 <b>{label}</b><strong>{frequency(n,detailed)}</strong>
 <div aria-hidden="true"><span style={{width:(100*n/runs)+'%'}}/></div>
 {!detailed&&<small>{count(n)} de {total} escenarios</small>}</div>)}
 <p className="finding">{r.baseGap>0?'En tu calendario original ya faltarían hasta '+money(r.baseGap)+'. Revisa las fechas de pago y depósito en el simulador.':'El calendario original se cubre con el dinero disponible.'}</p>
 <h3>Con tu dinero inicial</h3>
 <p><b>{count(r.gaps-r.negative)}</b> escenarios tuvieron un faltante y después se recuperaron. <b>{count(r.negative)}</b> terminaron con saldo negativo.</p>
 <p>En {count(r.late)} escenarios, al menos una quincena se cobró después del cierre.</p>
 <h3>¿Qué cambiaría con un colchón de dinero?</h3>
 <p>Con <b>{money(r.p90)} adicionales</b> al empezar el mes, el saldo se mantendría en cero o más en al menos 9 de cada 10 escenarios simulados. Es una comparación, no una garantía.</p>
 <button onClick={()=>setReserve((r.p90/100).toFixed(2))} disabled={r.p90>99999999999}>Probar esa cantidad</button>
 {detailed&&<><h3>Simulación Monte Carlo</h3>
 <p>Dinero adicional para cubrir el mayor faltante en cada escenario, ordenado de menor a mayor.</p>
 <dl>{[[50,r.p50],[90,r.p90],[95,r.p95]].map(([k,n])=><div className="labLine" key={k}><dt>Percentil {k}</dt><dd>{money(n)}</dd></div>)}</dl>
 <p>Semilla fija {seed}. Usamos los mismos sorteos en ambas comparaciones. Variaciones uniformes independientes entre cero y los máximos seleccionados. Cada depósito se retrasa de forma independiente entre uno y el máximo de días cuando ocurre el retraso. El gasto extra ocurre como máximo una vez, en un día al azar.</p>
 <p>No se modelan correlaciones, intereses por mora ni arrastre al mes siguiente. Los porcentajes son frecuencias de esta simulación.</p></>}
 <Report title="escenarios" file={'escenarios_'+month} sections={[
 ['Escenarios de '+monthName,[summary,'Con tu dinero inicial, '+count(r.negative)+' cierres negativos y '+count(r.gaps-r.negative)+' meses con faltante que se recuperaron.',warning]],
 ['Datos del presupuesto en pesos',['Saldo inicial '+money(budget.values[4])+' · Ingreso después del recorte '+money(roundPercent(budget.values[0],100-budget.cut)),'Gastos sin deudas '+money(expense)+' · Deudas previas '+money(budget.values[2]),'Nuevo pago '+money(budget.values[3])+' el día '+Math.min(budget.due,budget.days)+' · Imprevisto '+money(budget.values[5]),budget.payFirst?'Cargos antes que depósitos.':'Depósitos antes que cargos.']],
 ['Supuestos ficticios',['Ingreso hasta '+choices.loss+' % menor y gastos hasta '+choices.rise+' % mayores.','Retraso de hasta '+choices.delayDays+' días con '+choices.delayChance+' % de posibilidad por quincena.','Gasto extra de '+money(assumptions.emergency)+' con '+choices.emergencyChance+' % de posibilidad.','Dinero adicional '+money(assumptions.reserve)+' · Ajuste de precios '+percent(choices.priceBP)]],
 ['Comparación',['Con '+money(r.p90)+' adicionales se cubriría al menos el 90 % de los casos simulados.',detailed?'Monte Carlo · Semilla '+seed+' · P50 '+money(r.p50)+' · P95 '+money(r.p95):'Un depósito fuera del mes no cubre los pagos de este mes.']],
 ['Referencia de precios',[choices.priceBP?'INEGI, cambio mensual del INPC de '+prices.period+' aplicado una vez.':'No se aplicó la variación del INPC.']]
 ]}/>
 </article></>:<article className="error">{summary}</article>}
 </div></div>
 {r&&budget&&<Outlook key={signature+month} b={budget} a={assumptions} start={month}/>}
 <Households b={r?budget:null} a={assumptions} start={month}/>
 <article className="economy" id="prices" tabIndex={-1}><h2>Indicadores de México</h2>
 <p>Datos históricos guardados en la aplicación. No se actualizan en tiempo real ni predicen el próximo mes.</p>
 <div className="econPair">
 <div><h3>Precios al consumidor · {prices.period}</h3>
 <b>{percent(prices.monthBP)} en un mes · {percent(prices.yearBP)} en un año</b>
 <p>Son cambios en los precios de una canasta nacional. Tus gastos pueden cambiar de otra forma.</p>
 {detailed&&<p>El INPC compara el último mes disponible con el anterior y con el mismo mes del año previo.</p>}
 <a href={prices.source}>INEGI · Referencia de {prices.release}</a></div>
 <div><h3>Tasa de referencia · {rate.release}</h3><b>{percent(rate.targetBP)} anual</b>
 <p>Es la referencia de política monetaria del Banco de México. No es la tasa que te cobra tu banco. No cambia tus mensualidades.</p>
 {detailed&&<p>Corresponde al objetivo de la tasa interbancaria a un día. Las tasas de los créditos también dependen del producto, plazo y condiciones de contratación.</p>}
 <a href={rate.source}>Banxico · Referencia del {rate.release}</a></div></div>
 <label className="priceCheck"><input type="checkbox" checked={!!choices.priceBP} onChange={e=>change({...choices,priceBP:e.target.checked?prices.monthBP:0})}/>
 Probar un cambio de {percent(prices.monthBP)} en mis gastos sin deudas</label>
 {budget&&<p>Con ese cambio pasarían de {money(expense)} a {money(expense+extra)}. Se aplica una vez, antes de los cambios aleatorios. Si tus gastos ya incluyen ese cambio, deja la casilla sin marcar.</p>}
 {r&&<p><b>Gastos de partida en esta simulación · {money(r.adjusted)}</b></p>}
 {r&&<p>{choices.priceBP?'Con el ajuste de precios. ':'Sin el ajuste de precios. '}{summary}</p>}
 <a href="#pruebas">Volver a los escenarios ↑</a>
 </article>
 <footer>Simulación educativa. Los cálculos se hacen en este dispositivo.</footer>
 </main>
}
