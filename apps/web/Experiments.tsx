import React,{useState} from 'react'
import data from './lab06.json'
import prior from './lab05.json'
import original from './lab04.json'
import {useDetailed} from './Reading'
import Report from './Report'

const names=['Integrantes','Personas ocupadas','Tamaño de localidad','Tipo de hogar','Escolaridad de la jefatura','Proporción que trabaja','Proporción menor de 12 años','Proporción de 65 años o más']
const bins=[['','1','2','3','4','5 o más'],['0','1','2','3 o más'],['','100,000 habitantes o más','15,000 a 99,999','2,500 a 14,999','Menos de 2,500'],['','Una persona','Nuclear','Ampliado','Compuesto','Sin parentesco'],['','Sin instrucción','Preescolar','Primaria incompleta','Primaria completa','Secundaria incompleta','Secundaria completa','Preparatoria incompleta','Preparatoria completa','Profesional incompleta','Profesional completa','Posgrado']]
const proportions=['Nadie','Más de 0 a 25 %','Más de 25 a 50 %','Más de 50 a 75 %','Más de 75 a 100 %']
const pct=(x:number)=>(100*x).toFixed(2)+' %'
const pp=(x:number)=>(x>0?'+':'')+(100*x).toFixed(2)+' pp'
const options=['Original','Ampliado','Calibrado']
const models=[...data.models,...prior.models.flatMap((v,i)=>v.results.map((r,j)=>({...r,name:original.models[i].name+' · '+options[j]})))]
const order=data.drift.map((d,i)=>({...d,i})).sort((a,b)=>b.tv-a.tv)
const metrics=['Error de las estimaciones','Porcentaje nacional','Capacidad de distinguir hogares','Precisión promedio']
function value(m:typeof models[number],k:number){
 return [m.brier,m.predicted,m.auc,m.ap][k]
}
const fmt=(n:number,k:number)=>k===1?pct(n):n.toFixed(k===0?6:4)
export default function Experiments(){
 const detail=useDetailed()
 const [i,pick]=useState(1),[j,compare]=useState(7),[field,change]=useState(order[0].i)
 const [key,sort]=useState(0)
 const k=detail?key:0
 const a=models[i],b=models[j],current=data.drift[field]
 const ranking=[...models].sort((l,r)=>k===1?Math.abs(l.predicted-data.test)-Math.abs(r.predicted-data.test):(k===0?1:-1)*(value(l,k)-value(r,k)))
 const text=i===j?'Elige dos versiones distintas para ver la diferencia.':a.brier===b.brier?'El error es igual.':(a.brier<b.brier?a.name:b.name)+' tuvo un error '+pct(Math.abs(a.brier-b.brier)/Math.max(a.brier,b.brier))+' menor que la otra versión.'
 const select=(label:string,index:number,set:(v:number)=>void)=><label>{label}<select value={index} onChange={e=>set(+e.target.value)}>{models.map((m,n)=><option value={n} key={n}>{m.name}</option>)}</select></label>
 const summary='En la encuesta de 2024, el '+pct(data.test)+' de los hogares gastó en dinero más de lo que recibió como ingreso corriente. En 2022 fue el '+pct(data.train)+'.'
 return <div id="experiments" role="region" aria-labelledby="historyTitle">
 <h2 id="historyTitle">¿Qué modelo se acercó más?</h2>
 <p>{summary} Comparamos 12 versiones entrenadas en 2022 con los mismos hogares de 2024.</p>
 <div className="labIntro">
 <div>{select('Primera versión',i,pick)}{select('Segunda versión',j,compare)}</div>
 <div role="status" aria-atomic="true">
 <b>{text}</b>
 {[a,b].map((m,n)=><div key={n} className="factor"><strong>{m.name}</strong><br/>Estimó {pct(m.predicted)} de los hogares.
 <div className="meter" aria-hidden="true"><i style={{width:pct(m.predicted).replace(' ','')}}/></div>
 {detail&&<p>Brier {fmt(m.brier,0)} · ROC-AUC {fmt(m.auc,2)} · AP {fmt(m.ap,3)}</p>}</div>)}
 </div></div>
 <p>Medimos el error hogar por hogar. Acercarse al porcentaje nacional no basta. Las diferencias pequeñas pueden deberse a la muestra. Estos resultados no indican si una familia dejará de pagar.</p>
 <article><h3>Resultados de las 12 versiones</h3>
 {detail?<><label>Ordenar por<select value={key} onChange={e=>sort(+e.target.value)}>{metrics.map((label,n)=><option key={n} value={n}>{label}</option>)}</select></label>
 <p>{['Brier de menor a mayor.','Primero la estimación más cercana al dato nacional.','ROC-AUC de mayor a menor. El azar equivale a 0.5.','AP de mayor a menor. Resume precisión y cobertura.'][k]}</p></>:<p>Primero aparece la versión con menor error. Al lado de cada nombre puedes leer cuánto aumentó el error respecto a la primera.</p>}
 <ol>{ranking.map((m,n)=><li key={m.name}><b>{m.name}</b>{detail?fmt(value(m,k),k):n?pct(m.brier/ranking[0].brier-1)+' más error':'Menor error'}</li>)}</ol>
 <details><summary>¿Qué significan las versiones?</summary>
 <p>La original usa cuatro características. La ampliada añade información sobre composición y escolaridad. La calibrada ajusta las probabilidades con resultados de 2022. Los tres modelos nuevos usan las mismas variables que la ampliada.</p>
 <p>Los tres algoritmos nuevos aprenden sumando árboles de decisión. Probamos cuatro configuraciones de cada modelo nuevo, separando los hogares en cinco partes por unidad de muestreo. Solo usamos 2022 para elegir los ajustes.</p>
 {detail&&data.models.map(m=><div className="finding" key={m.name}><b>{m.name} · 100 árboles</b>
 {m.grid.map((v,n)=><p key={n}>{m.best===n?'Elegida · ':''}Profundidad {v.depth}, tasa {v.rate} · Brier 2022 {fmt(v.score,0)}</p>)}
 <p>IC del 95 % de Brier en 2024 · {m.interval.map(x=>fmt(x,0)).join(' a ')}. Modelo fijo, por estratos y unidades de muestreo.</p></div>)}
 </details></article>
 <article><h3>¿Qué cambió en los hogares encuestados?</h3>
 <p>La distribución que más cambió fue la de {names[order[0].i].toLowerCase()}. Son encuestas de hogares distintos. Una diferencia no demuestra que el modelo haya empeorado.</p>
 <label>Característica que quieres explorar<select value={field} onChange={e=>change(+e.target.value)}>{order.map(row=><option key={row.i} value={row.i}>{names[row.i]}</option>)}</select></label>
 <div role="status"><b>{names[field]}</b>
 {detail?<p>Distancia de variación total · {pct(current.tv)}. Es la mitad de la suma de diferencias absolutas entre porcentajes ponderados.</p>:<p>Para igualar ambos repartos habría que redistribuir aproximadamente {pct(current.tv)} del total entre categorías.</p>}</div>
 {current.bins.map(([code,x,y])=><div className="finding" key={code}><b>{(bins[field]??proportions)[code]}</b>
 <div className="labRates">{[x,y].map((val,n)=><div key={n}><div className="labLine">{n?2024:2022}<strong>{pct(val)}</strong></div><div className="meter" aria-hidden="true"><i style={{width:pct(val).replace(' ','')}}/></div></div>)}</div>
 {detail&&<span>Cambio · {pp(y-x)}</span>}</div>)}
 {detail&&<p>Las ocho distribuciones son descriptivas, sin ajuste de significancia ni umbrales de alarma. La agrupación por intervalos puede ocultar cambios internos.</p>}
 </article>
 <details><summary>Fuentes y registro de experimentos</summary>
 <p>INEGI · <a href="https://www.inegi.org.mx/programas/enigh/nc/2022/">ENIGH 2022</a> y <a href="https://www.inegi.org.mx/programas/enigh/nc/2024/">ENIGH 2024</a>. El ingreso incluye conceptos en especie. No se mide dinero disponible ni mora.</p>
 <p>Esta copia funciona sin conexión. Los tres entrenamientos nuevos se registraron localmente con MLflow. DVC identifica las versiones de los datos y el proceso usado para generar los resultados. El navegador solo recibe cifras agregadas.</p></details>
 <Report title="experimentos" file={'experimentos_'+i+'_'+j} sections={[
 ['Evaluación ENIGH 2024',[summary,text,...[a,b].map(m=>m.name+' · '+pct(m.predicted)+(detail?' · Brier '+fmt(m.brier,0)+' · ROC-AUC '+fmt(m.auc,2):''))]],
 [names[field]+' · 2022 y 2024',current.bins.map(([code,x,y])=>(bins[field]??proportions)[code]+' · '+pct(x)+' y '+pct(y))],
 ['Fuente',['INEGI, ENIGH 2022 y 2024. Comparación descriptiva. No predice impagos.']]
 ]}/>
 </div>
}
