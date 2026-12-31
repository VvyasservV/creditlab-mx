import React,{useState} from 'react'
import data from './profiles.json'
import {compare} from './match.ts'
import {useDetailed} from './Reading'

const names=['Vivienda y servicios','Transporte y comunicaciones','Educación y esparcimiento','Alimentos, bebidas y tabaco']
const keys=[2,5,6,0]
const cash=(x:number)=>x.toLocaleString('es-MX',{style:'currency',currency:'MXN'})
const pct=(x:number)=>x.toFixed(1)+' %'
type Estimate=typeof data.homes['0-0']
function Range({r}:{r:Omit<Estimate,'mix'>}){
 const detail=useDetailed()
 return <p>{detail?'IC del 95 % para la media mensual':'El promedio es aproximado. Por el tamaño y la selección de la muestra, podría estar entre'} {cash(r.low)} y {cash(r.high)}. Es un rango para el promedio del grupo, no para el gasto de una familia.{detail&&' '+r.n.toLocaleString('es-MX')+' hogares en '+r.upm.toLocaleString('es-MX')+' unidades primarias de muestreo. Linealización de Taylor por estrato y UPM.'}</p>
}
export function GeoRange({id}:{id:string}){
 const r=data.geo[id as keyof typeof data.geo]
 return r?<Range r={r}/>:<p>La muestra es pequeña para calcular un intervalo aquí.</p>
}
const empty=()=>Array<string>(9).fill('')
export default function Profiles({labels}:{labels:string[]}){
 const detailed=useDetailed()
 const [size,setSize]=useState(0),[dep,setDep]=useState(0)
 const [inputs,setInputs]=useState(empty)
 const [answers,save]=useState<number[]|null>(null)
 const [error,warn]=useState('')
 const r=data.homes[(size+'-'+dep) as keyof typeof data.homes]
 const match=answers&&compare(answers,data.groups.map(g=>g.center))
 const highlighted=match?.first.i
 const edit=(v:string[])=>{setInputs(v);save(null);warn('')}
 function submit(e:React.FormEvent){
  e.preventDefault()
  const invalid=inputs.findIndex(v=>!/^\d{1,9}([.,]\d{1,2})?$/.test(v))
  if(invalid!==-1){
   warn('Revisa '+labels[invalid]+'. Escribe pesos sin separadores de miles o 0 si no gastaste.')
   document.getElementById('rub'+invalid)?.focus()
   return
  }
  const values=inputs.map(v=>Number(v.replace(',','.')))
  if(!values.some(Boolean)){warn('Necesitas al menos un gasto mayor que cero.');return}
  save(values)
 }
 return <article id="profiles" tabIndex={-1}>
 <h2>¿Cómo reparten su dinero los hogares?</h2>
 <p>Compara hogares de todo México en 2024. Aquí solo cuentan las personas que viven juntas y comparten gastos. Los filtros de estado e ingreso de la otra sección no se aplican aquí.</p>
 <div className="econPair">
 <label>Personas en el hogar<select value={size} onChange={e=>{setSize(+e.target.value);setDep(0)}}>
 {['Cualquier tamaño','1 persona','2 personas','3 personas','4 personas','5 o más'].map((v,i)=><option key={i} value={i}>{v}</option>)}</select></label>
 <label>Personas sin ingreso propio<select aria-describedby="proxy" value={dep} onChange={e=>setDep(+e.target.value)}>
 {['Cualquier cantidad','Ninguna','1 persona','2 personas','3 o más'].map((v,i)=>(!size||i<=size+1)&&<option key={i} value={i}>{v}</option>)}</select></label>
 </div>
 <p id="proxy">Usamos la falta de ingresos propios para aproximar cuántas personas dependen de otras. Alguien con ingresos también puede necesitar apoyo.</p>
 <div className="finding" role="status" aria-atomic="true">{r?<><b>Gasto mensual promedio por hogar · {cash(r.mean)}</b>
 <p>Por persona, al dividir los gastos de cada hogar entre sus integrantes y luego promediar, son {cash(r.per)}.</p>
 <Range r={r}/></>:<p>Hay pocos hogares encuestados con esa combinación. Prueba con «Cualquier cantidad» para ver un grupo más amplio.</p>}</div>
 <h3>Cuatro formas de gastar</h3>
 <p>El nombre indica qué rubro destaca frente a los otros grupos. Puede que no sea su gasto más grande. Solo incluimos hogares con gasto registrado mayor que cero.</p>
 {r&&data.groups.map((g,i)=><div className="scenarioBar" key={i}>
 <b>{names[i]}</b> · {pct(r.mix[i])} del grupo elegido
 <div aria-hidden="true"><span style={{width:r.mix[i]+'%'}}/></div>
 En este perfil nacional, de cada $100 se destinan unos ${Math.round(g.center[keys[i]]*100)} a este rubro.
 {detailed&&<details><summary>Ver distribución del perfil de {names[i].toLowerCase()}</summary>
 {labels.map((v,j)=><p key={v}>{v} · {pct(100*g.center[j])}</p>)}</details>}
 </div>)}
 {detailed&&<p>K-means ponderado por factor de expansión sobre nueve proporciones de gasto. Cuatro grupos exploratorios. Se excluyeron {data.excluded} hogares con gasto cero solo del agrupamiento. Las barras son proporciones descriptivas sin intervalos. Cambiar la composición filtra los hogares, no entrena otro modelo.</p>}
 <h3>¿A qué perfil se parece mi gasto?</h3>
 <p>Escribe los gastos de un mes en pesos. Usa 0 si no hubo gasto. Esta comparación usa solo tus nueve cantidades y los perfiles nacionales. No cambia tu presupuesto ni evalúa tu crédito.</p>
 <form onSubmit={submit} noValidate>
 <div className="methods"><button type="button" onClick={()=>edit(['4000','500','2000','450','300','1200','600','700','250'])}>Usar ejemplo</button>
 <button type="button" onClick={()=>edit(empty())}>Borrar gastos</button></div>
 <div className="econPair">{labels.map((v,i)=><label key={v}>{v}<input inputMode="decimal" autoComplete="off" id={'rub'+i} value={inputs[i]} aria-describedby="profileError" onChange={e=>edit(inputs.map((x,k)=>k===i?e.target.value:x))}/></label>)}</div>
 <p id="profileError" role="alert">{error}</p>
 <button type="submit">Comparar mis gastos</button></form>
 <div role="status" aria-atomic="true">{match&&highlighted!==undefined&&<div className="finding">
 <b>{match.next.d-match.first.d<0.000001?'Hay un empate aproximado entre '+names[highlighted]+' y '+names[match.next.i]:'El perfil más cercano es '+names[highlighted]}</b>
 <p>Comparamos cómo repartes {cash(match.total)}. El siguiente perfil más cercano es {names[match.next.i]}. Estas son las diferencias que más favorecen al primero.</p>
 {match.gains.filter(v=>v.gain>0).slice(0,2).map(({k})=><p key={k}>{labels[k]} · tú {pct(match.shares[k]*100)}, primer perfil {pct(data.groups[highlighted].center[k]*100)}, segundo {pct(data.groups[match.next.i].center[k]*100)}.</p>)}
 {detailed&&<p>Distancias euclidianas al cuadrado · {match.first.d.toFixed(5)} y {match.next.d.toFixed(5)}. Ordenamos los rubros por su contribución positiva a la diferencia entre ambas distancias.</p>}
 <p>Es una semejanza entre proporciones. Incluso el perfil más cercano puede ser muy diferente de tu hogar.</p>
 </div>}</div>
 </article>
}
