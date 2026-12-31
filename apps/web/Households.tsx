import Trends from "./Trends"
import Profiles,{GeoRange} from "./Profiles"
import React,{useState} from 'react'
import groups from './households.json'
import {useDetailed} from './Reading'
import {roundPercent} from './model.ts'
import type {Budget,Assumptions} from './monte.ts'
import Outlook from './Outlook'

const states='Todo México|Aguascalientes|Baja California|Baja California Sur|Campeche|Coahuila|Colima|Chiapas|Chihuahua|Ciudad de México|Durango|Guanajuato|Guerrero|Hidalgo|Jalisco|Estado de México|Michoacán|Morelos|Nayarit|Nuevo León|Oaxaca|Puebla|Querétaro|Quintana Roo|San Luis Potosí|Sinaloa|Sonora|Tabasco|Tamaulipas|Tlaxcala|Veracruz|Yucatán|Zacatecas'.split('|')
const bands=['Todos los ingresos','Menos de $15,000','$15,000–$29,999','$30,000 o más']
const labels=['Alimentos, bebidas y tabaco','Ropa y calzado','Vivienda y servicios','Limpieza y artículos del hogar','Salud','Transporte y comunicaciones','Educación y esparcimiento','Cuidados personales y otros','Transferencias a otros hogares e instituciones']
const mx=(c:number)=>(c/100).toLocaleString('es-MX',{style:'currency',currency:'MXN'})
const profile=(s:number,i:number)=>groups[(s+'-'+i) as keyof typeof groups]
export default function Households({b,a,start}:{b:Budget|null,a:Assumptions,start:string}){
 const detail=useDetailed()
 const [state,region]=useState(0),[band,income]=useState(0),[level,choose]=useState(2)
 const {stats,n,weight}=profile(state,band)
 const [mean,low,mid,high]=stats[1]
 const country=profile(0,band).stats[1][0]
 const spend=stats[1][level]
 const margin=b?roundPercent(b.values[0],100-b.cut)-b.values[2]-b.values[3]-spend:0
 const ordered=labels.map((label,i)=>({label,v:stats[i+2]})).sort((x,y)=>y.v[0]-x.v[0])
 const select=(label:string,value:number,options:string[],set:(v:number)=>void)=><label>{label}<select value={value} onChange={e=>set(+e.target.value)}>{options.map((o,i)=><option key={i} value={i}>{o}</option>)}</select></label>
 return <><Profiles labels={labels}/><article id="homes" tabIndex={-1}>
 <h2>¿Cuánto gastan otros hogares?</h2>
 <p>Elige a quién comparar. Son pesos de 2024 por hogar al mes, no por persona. El tamaño de las familias puede variar.</p>
 <div className="econPair">
 {select('Lugar donde viven',state,states,region)}
 {select('Ingreso mensual del hogar',band,bands,income)}
 </div>
 <p>{band===2&&"Este tramo incluye desde $15,000 hasta antes de $30,000. "}El ingreso incluye beneficios en especie y el valor de vivir en una casa propia. Por eso te dejamos elegir el grupo en vez de asignarlo con tu sueldo.</p>
 <div role="status" aria-atomic="true" className="finding">
 <b>{states[state]} · {bands[band]}</b>
 <p>El gasto promedio fue de <strong>{mx(mean)}</strong> al mes.</p>
 {state>0&&<p>En todo México, para ese grupo de ingresos, fue de {mx(country)}. La diferencia observada es de {mx(Math.abs(mean-country))} {mean>country?'más':'menos'} en {states[state]}.</p>}
 <p>La mitad de los hogares gastó hasta {mx(mid)}. La mitad central se encuentra entre {mx(low)} y {mx(high)}.</p>
 </div>
 <GeoRange id={state+"-"+band}/>
 <p>Son referencias de una encuesta. Las diferencias pequeñas pueden deberse a qué hogares participaron. Estos montos no son metas de gasto.</p>
 {detail&&<p>ENIGH 2024 · {n.toLocaleString('es-MX')} hogares encuestados representan {weight.toLocaleString('es-MX')} hogares. Usamos el factor de expansión y dividimos las cifras trimestrales entre tres. Ingreso corriente medio {mx(stats[0][0])}. Cortes de ingreso propios. Comparación descriptiva sin pruebas de significancia.</p>}
 <details><summary>Ver en qué se va el dinero</summary>
 <p>Por cada $100 de gasto del grupo, así se repartió el dinero. Los montos son promedios mensuales e incluyen hogares que no gastaron en ese rubro.</p>
 {ordered.map(({label,v})=><div className="scenarioBar" key={label}>
 <b>{label}</b>
 <div aria-hidden="true"><span style={{width:100*v[0]/mean+'%'}}/></div>
 {mx(v[0])} al mes · {(100*v[0]/mean).toFixed(1)} %
 {detail&&<p>P25 {mx(v[1])} · Mediana {mx(v[2])} · P75 {mx(v[3])}</p>}
 </div>)}
 {detail&&<p>P25 y P75 marcan los límites del 50 % central. Los percentiles por rubro no se suman.</p>}
 </details>
 <h3>¿Y si mi hogar gastara esa cantidad?</h3>
 {select('Gasto mensual para probar',level,['Promedio','Bajo','Intermedio','Alto'].map((label,i)=>label+' · '+mx(stats[1][i])),choose)}
 {level>0&&<p>Al menos {level*25} de cada 100 hogares gastaron esa cantidad o menos.</p>}
 {b?<><div className="finding" role="status">
 <p>Al cambiar tus gastos de {mx(b.values[1])} a {mx(spend)}, {margin<0?'te faltarían '+mx(-margin):margin===0?'quedarías justo en cero':'te quedarían '+mx(margin)} al mes después de pagar tus deudas.</p>
 <p>{margin<0?'El ingreso mensual no cubriría todos esos pagos. Prueba otro gasto para ver cuánto cambia el faltante.':'Aunque el mes cierre cubierto, puede faltarte dinero si un pago vence antes de que cobres.'}</p></div>
 <p>Este cálculo inicial no incluye saldo previo, imprevistos ni cambios de precios. La simulación de abajo sí usa tu calendario y tus supuestos. Solo sustituye el gasto, sin modificar tu presupuesto. Los importes de 2024 no se han actualizado a precios de hoy.</p>
 <Outlook profile key={JSON.stringify([state,band,level,b,a,start])} b={{...b,values:b.values.map((v,i)=>i===1?spend:v)}} a={a} start={start}/>
 </>:<p>Corrige los datos del presupuesto y los supuestos para simular.</p>}
 <a href="https://www.inegi.org.mx/programas/enigh/nc/2024/">Fuente · INEGI, ENIGH 2024</a>
 </article><Trends labels={labels} names={[labels[2],labels[5],labels[6],labels[0]]}/></>
}
