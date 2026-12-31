import {useDetailed} from './Reading'
import Report from './Report'
import React,{useState} from 'react'
import data from './mexico.json'
import './mexico.css'
import paths from './paths.json'
import license from './map-license.json'

const states=[
 '',
 'Baja California, Baja California Sur, Chihuahua, Durango, Sinaloa y Sonora',
 'Coahuila, Nuevo León, San Luis Potosí y Tamaulipas',
 'Aguascalientes, Colima, Guanajuato, Jalisco, Michoacán, Nayarit, Querétaro y Zacatecas',
 'Ciudad de México',
 'Estado de México, Hidalgo, Morelos, Puebla, Tlaxcala y Veracruz',
 'Campeche, Chiapas, Guerrero, Oaxaca, Quintana Roo, Tabasco y Yucatán'
]
const palette=['','#249387','#738dce','#dea047','#b74161','#9472ba','#60abae']
const pins=[[0,0],[264,147],[421,197],[363,297],[348,428],[491,347],[679,318]]
const regions=['México · Nacional','Noroeste','Noreste','Occidente y Bajío','Ciudad de México','Centro Sur y Oriente','Sur']
const topics=['Inclusión financiera','Acceso al crédito','Atrasos en pagos','Capacidad de ahorro','Resiliencia económica','Comparar regiones']
const metrics=[
 ['accounts','Alguna cuenta o inversión','Tienen al menos una cuenta, depósito a plazo o fondo de inversión de los nueve tipos consultados. Es una dimensión de la inclusión financiera.','P5_4_1 a P5_4_9'],
 ['savingAccount','Cuenta de ahorro','Tienen una cuenta de ahorro. Tenerla no indica cuánto dinero hay disponible.','P5_4_4'],
 ['credit','Algún crédito formal','Tienen al menos uno de los nueve tipos de crédito consultados. Se mide tenencia, no la posibilidad de obtener un préstamo.','P6_2_1 a P6_2_9'],
 ['bankCard','Tarjeta bancaria','Tienen tarjeta de crédito bancaria. Las tarjetas departamentales se preguntan por separado.','P6_2_2'],
 ['lateBank','Atraso en tarjeta bancaria','Dijeron que se atrasaron al menos una vez en el pago de esa tarjeta.','2021: P6_4_2 · 2024: P6_3_2'],
 ['lateStore','Atraso en tarjeta de tienda','Reportaron algún atraso en su tarjeta departamental o de autoservicio.','2021: P6_4_1 · 2024: P6_3_1'],
 ['informal','Ahorro informal','Usaron alguna de las seis formas de ahorro informal, como una tanda o guardar dinero en casa. No mide cuánto podrían ahorrar.','P5_1_1 a P5_1_6'],
 ['home','Dinero guardado en casa','Declararon haber guardado dinero en casa durante el periodo de referencia.','P5_1_6'],
 ['month','Ahorros para un mes o más','Estiman que podrían cubrir al menos un mes de gastos con sus ahorros si dejaran de recibir ingresos.','P4_10 · respuestas 3 a 5'],
 ['quarter','Ahorros para tres meses o más','Estiman que podrían cubrir tres meses o más con sus ahorros si dejaran de recibir ingresos.','P4_10 · respuestas 4 y 5']
]
type Row=typeof data[number]
const num=(n:number)=>n.toLocaleString('es-MX',{minimumFractionDigits:2,maximumFractionDigits:2})
const pct=(n:number)=>num(n)+' %'
const ci=(r:Row)=>num(r.lo)+' a '+pct(r.hi)
const count=(n:number)=>n.toLocaleString('es-MX')
const change=(n:number)=>Math.abs(n)<.005?'0.00':(n>0?'+':'−')+num(Math.abs(n))
function difference(r:Row){
 const d=r.vsCountry
 if(!d)return ''
 return d.clear?(d.pp>0?'Por encima':'Por debajo')+' del promedio nacional':'Sin diferencia clara con el promedio nacional'
}
function interval(d:NonNullable<Row['vsCountry']>){
 return change(d.pp)+' puntos porcentuales. Intervalo del 95 % de '+change(d.lo)+' a '+change(d.hi)+' puntos.'
}
function download(rows:Row[]){
 const csv=['Indicador,Región,Edición,Porcentaje,IC95_inferior,IC95_superior,Error_estándar_pp,CV_porcentaje,Precisión,Muestra,No_aplica,Excluidas_sin_respuesta_válida,Respuestas_válidas,Sí_muestra,Peso_válido,Peso_sí,Dif_nacional_pp,EE_dif,IC_dif_inf,IC_dif_sup,Cambio_2024_2021_pp,EE_cambio,IC_cambio_inf,IC_cambio_sup,Fuente',...rows.map(r=>[metrics.find(m=>m[0]===r.key)![1],regions[r.area],r.year,r.p,r.lo,r.hi,r.se,r.cv,r.quality,r.sample,r.skipped,r.excluded,r.n,r.hits,r.weight,r.yesWeight,r.vsCountry?.pp,r.vsCountry?.se,r.vsCountry?.lo,r.vsCountry?.hi,r.vs2021?.pp,r.vs2021?.se,r.vs2021?.lo,r.vs2021?.hi,'ENIF INEGI y CNBV - cálculo CreditLab MX'].join(','))].join('\r\n')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}))
 a.download='CreditLab_ENIF_'+rows[0].key+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
export default function Mexico(){
 const detailed=useDetailed()
 const [topic,go]=useState(0),[index,pick]=useState(0),[area,region]=useState(0),[year,edition]=useState(2024)
 const [key,name,info,fields]=metrics[index]
 const rows=data.filter(r=>r.key===key)
 const get=(a:number,y:number)=>rows.find(r=>r.area===a&&r.year===y)!
 const r=get(area,year),delta=(a:number)=>get(a,2024).vs2021!
 const base=index===4?'Titulares de tarjeta bancaria con respuesta válida':index===5?'Titulares de tarjeta de tienda con respuesta válida':index>=8?'Personas adultas que indicaron una duración':'Personas de 18 años o más'
 const card=key==='lateBank'?'tarjeta de crédito bancaria':key==='lateStore'?'tarjeta de tienda':''
 const eligible=count(r.n+r.excluded)
 const reason=card
  ? 'De las '+count(r.sample)+' personas entrevistadas, '+eligible+' tenían '+card+'. Solo a ellas se les preguntó por atrasos.'
  : 'La pregunta correspondía a las '+eligible+' personas entrevistadas.'
 const omitted=r.excluded===0?'Nadie quedó fuera por falta de respuesta.':
  count(r.excluded)+(r.excluded===1?' persona quedó':' personas quedaron')+' fuera porque faltó una respuesta que se pudiera usar.'
 const used='Se usaron '+count(r.n)+' respuestas.'
 const weightNote='Cada persona entrevistada representa a un número distinto de personas en la población. Por eso el porcentaje puede diferir de una división simple.'
 const plain='Alrededor de '+Math.round(r.p)+' de cada 100 '+(card?'personas con '+card:'personas del grupo estudiado')+' '+info[0].toLowerCase()+info.slice(1)
 const changeText=delta(area).clear?(delta(area).pp>0?'El porcentaje fue mayor en 2024.':'El porcentaje fue menor en 2024.'):'Con estas encuestas no podemos asegurar que el porcentaje haya cambiado.'
 const compare=topic===5
 const [hover,preview]=useState<number|null>(null)
 const [intensity,setIntensity]=useState(false)
 // Keep the same color scale across editions of each indicator.
 const values=rows.filter(v=>v.area!==0).map(v=>v.p)
 const low=Math.min(...values), high=Math.max(...values)
 const tint=(p:number)=>{
  const t=high===low?0:(p-low)/(high-low)
  return 'rgb('+[198-190*t,235-167*t,230-143*t].map(Math.round).join(',')+')'
 }
 const colors=intensity?regions.map((_,i)=>tint(get(i,year).p)):palette
 const active=hover??area, local=get(active,year), country=get(0,year)
 function choose(i:number){preview(null);region(i)}

 return <main className="mx" id="indicadores" tabIndex={-1}>
 <h1>México en datos</h1>
 <p><strong>Personas de 18 años en adelante, incluidas las mayores de 70.</strong> Los tabulados de 18 a 70 años usan otra población y pueden dar cifras distintas.</p>
 <p>Explora el ahorro y el crédito en México con la Encuesta Nacional de Inclusión Financiera (ENIF).</p>
 <nav aria-label="Apartados de México en datos" className="topics">{topics.map((t,i)=><button key={t} aria-pressed={topic===i} onClick={()=>{go(i);if(i!==5&&Math.floor(index/2)!==i)pick(i*2)}}>{t}</button>)}</nav>
 <div className="filters"><label>Indicador<select value={index} onChange={e=>pick(+e.target.value)}>{metrics.map((m,i)=>compare||Math.floor(i/2)===topic?<option key={m[0]} value={i}>{m[1]}</option>:null)}</select></label>
 <label>Región<select value={area} onChange={e=>choose(+e.target.value)}>{regions.map((v,i)=><option key={i} value={i}>{v}</option>)}</select></label>
 <label>Edición<select value={year} onChange={e=>edition(+e.target.value)}><option>2024</option><option>2021</option></select></label></div>
 <div role="status" className="sr">{topics[topic]}, {name}, {regions[area]}, {year}: {pct(r.p)}. {detailed&&<>Intervalo de confianza del 95 % de {ci(r)}.</>} {area>0&&<>México {pct(country.p)}. {difference(r)}.</>} {used} {omitted}</div>
 {!detailed&&<div className="finding easyText"><b>{regions[area]} · {year} · {pct(r.p)}</b><p>{plain}</p>{area>0&&<p>En todo México, {pct(country.p)}. {difference(r)}.</p>}{r.quality!=='Alta'&&<p>Interpreta esta cifra con cautela.</p>}</div>}
 <article className="atlas" onKeyDown={e=>{if(e.key==='Escape')preview(null)}}>
 <h2>Explora las seis regiones</h2>
 <div className="mapModes" role="group" aria-label="Cómo colorear el mapa">
 {['Por región','Por intensidad'].map((label,i)=><button key={label} aria-pressed={intensity===Boolean(i)} onClick={()=>setIntensity(Boolean(i))}>{label}</button>)}
 </div>
 <div>{intensity?<div className="scale">
 <b>{name} · Escala conjunta de 2021 y 2024</b>
 <div aria-hidden="true" className="ramp" style={{background:'linear-gradient(to right,'+tint(low)+','+tint(high)+')'}}/>
 <div className="limits"><span>Menor · {pct(low)}</span><span>Mayor · {pct(high)}</span></div>
 <p>Más oscuro significa mayor porcentaje. La escala cambia con el indicador. Compara colores solo dentro del mismo indicador.</p>
 </div>:<p>Cada color identifica una región. Elige «Por intensidad» para comparar porcentajes.</p>}</div>
 <p>Toca una zona o elige su nombre para fijar la comparación.</p>
 <div className="geo">
 <svg aria-hidden="true" viewBox="0 0 770 490" onPointerLeave={()=>preview(null)} onPointerMove={e=>{if(e.target===e.currentTarget)preview(null)}}>
 {paths.map((d,j)=>{
 const i=j+1,[x,y]=pins[i]
 return <g key={i} onPointerEnter={e=>{if(e.pointerType==='mouse')preview(i)}} onClick={()=>choose(i)} className={active===i?'raised':''}>
 <path d={d} fill={colors[i]} stroke={intensity?"#234f57":"white"} strokeWidth="2" fillRule="evenodd" className="land" pointerEvents="none"/>
 <path d={d} fill="transparent" fillRule="evenodd"/>

 <circle className="pin" cx={x} cy={y} r="20" fill={active===i?'#133139':'white'} stroke="#133139" strokeWidth="3"/>
 <text x={x} y={y} dy=".34em" fontSize="27" textAnchor="middle" fontWeight="bold" fill={active===i?'white':'#133139'}>{i}</text>
 <circle cx={x} cy={y} r="29" fill="transparent"/>
 </g>})}
 <path d="M450 352L420 428H368" stroke="#133139" strokeWidth="3" fill="none" pointerEvents="none"/>
 <circle cx="450" cy="352" r="8" fill={colors[4]} stroke="white" strokeWidth="2" style={{cursor:'pointer'}} onClick={()=>choose(4)} onPointerEnter={e=>{if(e.pointerType==='mouse')preview(4)}}/>
 </svg>
 <div className="readout">
 <b>{hover&&hover!==area?"Vista previa · ":""}{name} · {year}</b>
 {(active?[local,country]:[country]).map(v=><div key={v.area}>
 <div className="pair"><span>{regions[v.area]}</span><b>{pct(v.p)}</b></div>
 <div className="rail" aria-hidden="true"><div style={{width:v.p+'%',background:v.area?colors[v.area]:'var(--ink)'}}/></div></div>)}
 {active>0?<><p><strong>{difference(local)}.</strong></p>
 <details hidden={!detailed}><summary>¿Qué tan precisa es la comparación?</summary><p>{interval(local.vsCountry!)} Si este rango incluye el cero, la encuesta no permite afirmar que exista una diferencia.</p><p>Intervalo de confianza regional del 95 % de {ci(local)}. Precisión {local.quality.toLowerCase()}.</p></details>
 <p>{states[active]}.</p></>:<p>Toca una región o elígela con Tab y Enter.</p>}
 </div></div>
 <div className="geoKeys" role="group" aria-label="Elegir región del mapa">
 {regions.slice(1).map((label,j)=><button key={label} aria-pressed={area===j+1} onClick={()=>choose(j+1)}><span aria-hidden="true" style={{borderColor:colors[j+1]}}>{j+1}</span><span className="regionLabel">{label}<b className="regionalValue">{pct(get(j+1,year).p)}</b>{area===j+1&&<small className="nearby">{difference(r)} · Nacional {pct(country.p)}</small>}</span></button>)}
 </div>
 <button onClick={()=>choose(0)} aria-pressed={!area}>Ver todo México</button>
 <p>El dato nacional incluye a todas las regiones. Una diferencia pequeña puede deberse a quiénes participaron en la encuesta.</p>
 <details><summary>Fuente del mapa y licencia</summary><a href="https://github.com/codeforamerica/click_that_hood/blob/master/public/data/mexico.geojson">Code for America · México</a>. Límites simplificados y agrupados según la ENIF.<pre lang="en">{license}</pre></details>
 </article>
 <article className="answers">
 <small>{regions[area]} · {year} · {name}</small>
 <h2>¿Cuántas personas quedaron fuera por falta de respuesta?</h2>
 <div className="answerCount"><strong>{count(r.excluded)}</strong><div><b>{omitted}</b><p>{used}</p></div></div>
 <p>{reason}</p>
 {card&&<p>Las {count(r.skipped)} personas que no tenían esa tarjeta no necesitaban contestar. No se cuentan como respuestas faltantes.</p>}
 <details className="sample"><summary>Ver el conteo completo</summary>
 <dl>{[['Personas entrevistadas',r.sample],['La pregunta no les correspondía',r.skipped],['Se quedaron fuera por falta de respuesta',r.excluded],['Respuestas que sí se usaron',r.n]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{count(Number(value))}</dd></div>)}</dl>
 <p>Una respuesta como «no» sí cuenta. Solo se deja fuera a quien debía responder y no dio información suficiente para calcular este dato.</p>
 </details></article>
 {compare&&<RegionTable/>}
 <div className="story"><section><small>{regions[area]} · {year}</small><h2>{name}</h2>
 <strong>{pct(r.p)}</strong><p>Incluye a mayores de 70 años. {area===0&&key==="accounts"&&<>Para personas de 18 a 70 años, el resultado es {year===2024?"63.0":"49.1"} %.</>}</p><p hidden={!detailed}>Intervalo de confianza del 95 %<br/><b>{ci(r)}</b></p>
 <p hidden={!detailed}>Precisión {r.quality.toLowerCase()}{r.quality!=='Alta'?' · Interpreta con cautela':''}</p></section>
 <article><h2>¿Qué significa?</h2>
 <p><b>Alrededor de {Math.round(r.p)} de cada 100</b> {card?'personas con '+card:'personas del grupo estudiado'} {info[0].toLowerCase()+info.slice(1)}</p>
 <details><summary>¿Cómo sale ese porcentaje?</summary>
 <p>{count(r.hits)} de las {count(r.n)} respuestas usadas cumplen la condición. {weightNote}</p>
 <p>Grupo estudiado · {base}.</p></details>
 {index>=4&&index<8&&<p>Desde {year===2024?'junio de 2023':'julio de 2020'} hasta la entrevista.</p>}</article></div>
 <article><h2>{regions[area]} · 2021 y 2024</h2>
 {detailed?<><p>La barra va de 0 a 100 %. Las dos marcas muestran el rango estimado. Cuanto más separadas están, menos precisa es la cifra.</p>
 {[2021,2024].map(y=>{const v=get(area,y);return <div className="series" key={y}><b>{y} · {pct(v.p)}</b><span>Intervalo del 95 % de {ci(v)} · Precisión {v.quality.toLowerCase()}</span><div aria-hidden="true" className="rail"><div style={{width:v.p+'%'}}/><div className="whisker" style={{left:v.lo+'%',width:v.hi-v.lo+'%'}}/></div></div>})}
 <p><b>{delta(area).clear?'Cambio estimado':'Sin cambio claro'} de 2021 a 2024.</b> {interval(delta(area))} Las personas encuestadas y el contexto cambian. Esta diferencia por sí sola no demuestra una tendencia.</p></>:<><p>{changeText}</p>{[2021,2024].map(y=><p key={y}><b>{y} · {pct(get(area,y).p)}</b> · Cerca de {Math.round(get(area,y).p)} de cada 100</p>)}</>}</article>
 {!compare&&<RegionTable/>}
 <Report title="indicadores" file={'ENIF_'+year+'_'+key+'_'+area} sections={!detailed?[
 [regions[area]+' · '+year,[name+' · '+pct(r.p),plain,'En todo México '+pct(country.p)+'. '+(area?difference(r):'')]],
 ['¿Quiénes respondieron?',[omitted,used,reason,weightNote]],
 ['Comparación en el tiempo',['2021 · '+pct(get(area,2021).p)+' / 2024 · '+pct(get(area,2024).p),changeText]],
 ['Fuente',['ENIF de INEGI y CNBV. Incluye a mayores de 70 años.']]
 ]:[
 [regions[area]+' · '+year,[name+' · '+pct(r.p),info,base,'Intervalo del 95 % de '+ci(r)+' · Precisión '+r.quality]],
 ['Comparación nacional',['Total nacional '+pct(country.p),...(r.vsCountry?[difference(r),interval(r.vsCountry)]:[])]],
 ['Cambio de 2021 a 2024',[interval(delta(area)),delta(area).clear?'El intervalo excluye cero.':'Sin cambio claro.']],
 ['¿Quiénes respondieron?',[omitted,used,reason,weightNote]],
 ['Fuentes y límites',['ENIF 2021 y 2024, INEGI y CNBV. Población de 18 años en adelante. Porcentajes ponderados. Los intervalos no se ajustan por comparaciones múltiples. No se estima riesgo individual.']]
 ]}/>
 <details hidden={!detailed}><summary>Cómo calculamos los resultados y qué límites tienen</summary>
 <p>Usamos TMODULO de la ENIF de INEGI y CNBV. Incluimos a personas de 18 años o más, también mayores de 70. Los resultados pueden diferir de tabulados para otras edades. Indicador seleccionado: {fields}.</p>
 <p>Dividimos la suma de los pesos de quienes respondieron afirmativamente entre la suma de los pesos de las respuestas válidas. Excluimos los saltos de cuestionario y las respuestas desconocidas. Cada indicador tiene su propio denominador.</p>
 <p>El intervalo refleja la incertidumbre de muestreo. Los más amplios indican mayor incertidumbre. No cubre errores de recuerdo o cambios en la forma de preguntar. Calculamos intervalos aproximados al 95 % mediante linealización de Taylor con estratos y unidades primarias de muestreo.</p>
 <p>Para comparar una región con el país usamos las mismas unidades de muestreo y consideramos que la región forma parte del total. Para comparar ediciones suponemos muestras independientes. Si el intervalo del 95 % incluye cero, no hay evidencia clara de diferencia. Eso tampoco demuestra igualdad. Los intervalos son individuales, sin ajuste por comparaciones múltiples.</p>
 <p>Error estándar: {num(r.se)} puntos porcentuales. Coeficiente de variación: {pct(r.cv)}. Precisión alta por debajo de 15 %, moderada de 15 % a menos de 30 % y baja desde 30 %.</p>
 <p>Fuentes: <a href="https://www.inegi.org.mx/programas/enif/2021/#microdatos">ENIF 2021</a> · <a href="https://www.inegi.org.mx/programas/enif/2024/#microdatos">ENIF 2024</a> · <a href="https://www.inegi.org.mx/contenidos/programas/enif/2024/doc/889463921127.pdf">Diseño muestral</a></p>
 </details><footer>Cálculos propios de CreditLab MX con datos públicos. El simulador personal está separado de estas estadísticas. No se calcula riesgo individual.</footer>
 </main>
 function RegionTable(){return <article className="areas"><h2>Comparación regional</h2><p>{name} · {year}. Elige una región en el filtro para consultar su detalle.</p>
 {!detailed?<div className="easyRegions">{regions.map((place,i)=><div key={place}><b>{place}</b><span>2021 · {pct(get(i,2021).p)}</span><span>2024 · {pct(get(i,2024).p)}</span></div>)}</div>:<><div className="compact">{regions.map((place,i)=><details key={place}><summary>{place}<br/><span>2021: {pct(get(i,2021).p)} · 2024: {pct(get(i,2024).p)}</span></summary>
 <p>{delta(i).clear?'Cambio estimado':'Sin cambio claro'} · {interval(delta(i))}</p>
 {[2021,2024].map(y=>{const item=get(i,y);return <p key={y}><b>{y}</b> · Intervalo del 95 % de {ci(item)}. Precisión {item.quality.toLowerCase()}. Respuestas válidas: {count(item.n)}.</p>})}</details>)}</div>
 <div className="scroll" tabIndex={0} role="region" aria-label="Tabla regional desplazable"><table><caption className="sr">{name} por región y año. El cambio se expresa en puntos porcentuales.</caption>
 <thead><tr>{['Región','2021','2024','Cambio (pp)','IC 95 % · '+year,'Respuestas · '+year,'Precisión · '+year].map(s=><th scope="col" key={s}>{s}</th>)}</tr></thead>
 <tbody>{regions.map((place,i)=>{const current=get(i,year);return <tr key={place} className={i===area?'selected':''}><th scope="row">{place}</th><td>{pct(get(i,2021).p)}</td><td>{pct(get(i,2024).p)}</td><td>{change(delta(i).pp)}{!delta(i).clear&&" *"}</td><td>{ci(current)}</td><td>{count(current.n)}</td><td>{current.quality}</td></tr>})}</tbody></table></div></>}
 <button onClick={()=>download(rows)}>Descargar indicador en CSV</button><p>Incluye ambas ediciones, el total nacional y las seis regiones. {detailed&&"Cambio en puntos porcentuales (pp). * Sin cambio claro al 95 %."}</p></article>}
}
