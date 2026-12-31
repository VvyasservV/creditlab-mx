import React,{useState} from 'react'
import {useDetailed} from './Reading'
import Report from './Report'
import data from './lab05.json'
import previous from './lab04.json'

const versions=['Original','Con más datos y ajustes','Con calibración']
const pct=(x:number)=>(100*x).toFixed(2)+' %'
const percentChange=(delta:number,base:number)=>pct(Math.abs(delta)/base)+(delta<0?" menos error":" más error")
const points=(x:number)=>(x>0?'+':'')+(100*x).toFixed(2)+' pp'
const score=(x:number)=>x.toFixed(6)
const interval=(x:number[])=>x.map(score).join(' a ')
const params=(i:number,a:number[])=>i===0?'C = '+a[0]:'Profundidad '+a[0]+(i===1?' · mínimo por hoja '+a[1]:' · tasa de aprendizaje '+a[1])
const difference=(x:number)=>Math.abs(x)<.00005?'coincidió al redondear':(x>0?'calculó de más por ':'calculó de menos por ')+(100*Math.abs(x)).toFixed(2)+' puntos porcentuales'
type Group=keyof typeof data.models[number]['results'][number]['groups']
export default function ModelReview(){
 const detail=useDetailed()
 const [index,select]=useState(0),[stage,change]=useState(1)
 const [group,setGroup]=useState<Group>('Edad de la jefatura')
 const m=data.models[index],name=previous.models[index].name
 const [base,expanded,cal]=m.results
 const r=m.results[stage],rows=r.groups[group]
 const worst=rows.reduce((a,b)=>Math.abs(a.gap)>=Math.abs(b.gap)?a:b)
 const verdict=(v:typeof r)=>v.delta===0?'Punto de partida':pct(Math.abs(v.delta)/base.brier)+(v.delta<0?' menos error':' más error')
 const conclusion='Con la calibración, el error '+(cal.brier<expanded.brier?'bajó':'subió')+' un '+pct(Math.abs(cal.brier/expanded.brier-1))+' frente a la versión con más datos.'
 const estimate='La encuesta registró '+pct(data.observed)+' y el modelo estimó '+pct(r.predicted)+'.'
 const limit='El ingreso corriente incluye beneficios en especie. Este estudio describe grupos y no predice impagos ni decide quién recibe crédito.'
 return <div id="review" role="region" aria-labelledby="reviewTitle">
 <h2 id="reviewTitle">¿Mejoraron las estimaciones de gasto?</h2>
 <p>Queremos estimar cuántos hogares gastaron en dinero más de lo que recibieron como ingreso corriente en el trimestre. Entrenamos con la ENIGH 2022 y comprobamos los resultados en hogares distintos de 2024.</p>
 <div className="labIntro">
 <div><label>Modelo para comparar<select value={index} onChange={e=>select(+e.target.value)}>{previous.models.map((v,i)=><option key={v.name} value={i}>{v.name}</option>)}</select></label>
 <label>Versión que quieres explorar<select value={stage} onChange={e=>change(+e.target.value)}>{versions.map((v,i)=><option key={v} value={i}>{v}</option>)}</select></label></div>
 <div role="status" aria-atomic="true"><b>{name} · {versions[stage]}</b><p>{estimate}</p>
 <p>Frente al original · {verdict(r)}</p><p>{conclusion}</p></div>
 </div>
 <p>{limit}</p>
 <details><summary>Comparar los tres modelos · {versions[stage]}</summary>
 {data.models.map((model,i)=>{const result=model.results[stage];return <div className="finding" key={i}><b>{previous.models[i].name}</b><p>Estimación {pct(result.predicted)} · {stage?percentChange(result.delta,model.results[0].brier):"Punto de partida"}</p>{detail&&<p>Brier {score(result.brier)} · ROC-AUC {result.auc.toFixed(4)}</p>}</div>})}
 <p>La reducción se calcula frente al original de cada modelo. Las diferencias pequeñas entre modelos no establecen un ganador.</p></details>
 <article><h3>Las tres versiones frente a la misma encuesta</h3>
 <p>Medimos el error de cada hogar y luego sacamos el promedio. Acertar el porcentaje nacional puede ocultar errores en ciertos grupos.</p>
 {m.results.map((v,i)=><div key={i} className="finding">
 <b>{versions[i]}{i===stage?' · elegida':''}</b>
 <p>Estimación nacional {pct(v.predicted)} · {verdict(v)}</p>
 {detail&&<><p>Brier {score(v.brier)} · ROC-AUC {v.auc.toFixed(4)} · Precisión promedio {v.ap.toFixed(4)}</p>
 {i>0&&<p>Diferencia de Brier frente al original {score(v.delta)}. IC del 95 % de {interval(v.interval)}.</p>}</>}
 </div>)}
 {detail&&<p>Menor Brier indica menor error cuadrático medio. Los porcentajes comparan la reducción relativa de ese error. La calibración cambia el Brier respecto de la versión ampliada en {score(cal.brier-expanded.brier)}. IC del 95 % de {interval(m.calibration)}.</p>}
 <details><summary>¿Qué cambiamos?</summary>
 <p>Al tamaño y tipo de hogar, la cantidad de personas ocupadas y el tamaño de localidad añadimos la escolaridad de quien encabeza el hogar y la proporción de integrantes que trabajan, tienen menos de 12 años o tienen 65 años o más. No incluimos los importes de ingresos ni gastos.</p>
 <p>Usamos cinco partes de la encuesta de 2022. Cada parte sirvió una vez de prueba y las otras cuatro de entrenamiento. Mantuvimos juntos los hogares de la misma unidad de muestreo. Elegimos entre cuatro configuraciones por modelo según el menor error.</p>
 <p>Para calibrar, comparamos las probabilidades estimadas con lo que ocurrió en los hogares que quedaron fuera de cada entrenamiento. Ajustamos la escala con esos resultados de 2022. No sabemos cuánto de la mejora corresponde a cada cambio por separado.</p>
 {detail&&<><h4>Validación cruzada agrupada · 2022</h4>
 <p>{data.units.toLocaleString('es-MX')} unidades de muestreo. Tamaños de los pliegues · {data.folds.map(n=>n.toLocaleString('es-MX')).join(' / ')}.</p>
 {m.grid.map((v,i)=><p key={i}><b>{i===m.best?'Elegida · ':''}{params(index,v.args)}</b><br/>Brier ponderado fuera de muestra {score(v.score)}</p>)}
 <p>Brier por pliegue de la elegida · {m.grid[m.best].errors.map(score).join(' / ')}.</p>
 <p>Calibración logística sobre el logit. Intercepto {m.intercept.toFixed(4)} y pendiente {m.slope.toFixed(4)}. La selección y la calibración comparten predicciones de 2022. El contraste temporal es exploratorio porque ya conocíamos resultados agregados de 2024.</p></>}
 </details></article>
 <article><h3>¿Dónde se alejó más de la encuesta?</h3>
 <label>Comparar hogares por<select value={group} onChange={e=>setGroup(e.target.value as Group)}>{Object.keys(r.groups).map(k=><option key={k}>{k}</option>)}</select></label>
 <p>La jefatura es la persona que el hogar reconoce como responsable. Comparamos la diferencia entre lo estimado y lo observado en cada grupo.</p>
 <p role="status"><b>{worst.label}</b> · En este grupo el modelo {difference(worst.gap)}. Es la mayor diferencia absoluta entre los grupos visibles.</p>
 {rows.map(v=><div key={v.label} className="finding"><b>{v.label}</b><p>Encuesta {pct(v.observed)} · Modelo {pct(v.predicted)}</p>
 <p>El modelo {difference(v.gap)}.</p>
 {detail&&<p>{v.n.toLocaleString('es-MX')} hogares · Brier {score(v.brier)}. Error medio {points(v.gap)} con IC del 95 % de {v.interval.map(points).join(' a ')}.</p>}</div>)}
 <p>Solo mostramos grupos con 100 hogares o más. Las diferencias por grupo no demuestran su causa ni garantizan equidad.</p>
 {detail&&<p>Los intervalos puntuales usan estratos, UPM y ponderadores de 2024 con modelos fijos, sin ajuste por comparaciones múltiples. Las bandas de estimación pueden contener hogares distintos al cambiar de versión.</p>}
 </article>
 <p>INEGI · <a href="https://www.inegi.org.mx/programas/enigh/nc/2022/">ENIGH 2022</a> y <a href="https://www.inegi.org.mx/programas/enigh/nc/2024/">ENIGH 2024</a>.</p>
 <Report title="comparación de modelos" file={'ENIGH_comparacion_'+index+'_'+stage} sections={[
 [name+' · '+versions[stage],[estimate,conclusion,limit]],
 ['Error frente al original',m.results.map((v,i)=>versions[i]+' · '+verdict(v)+(detail?' · Brier '+score(v.brier)+' · ROC-AUC '+v.auc.toFixed(4):''))],
 [group,rows.map(v=>v.label+' · Encuesta '+pct(v.observed)+' · Modelo '+pct(v.predicted)+(detail?' · IC del error '+v.interval.map(points).join(' a '):''))],
 ['Fuentes',['INEGI · ENIGH 2022 y 2024. Solo se muestran grupos con al menos 100 hogares.']]
 ]}/>
 </div>
}
