import Experiments from "./Experiments"
import ModelReview from "./ModelReview"
import Vulnerability from "./Vulnerability"
import {useDetailed} from './Reading'
import Report from './Report'
import React,{useState} from 'react'
import models from './lab02.json'
import './lab.css'
import {Drift,Recalibration,ModelCard} from './Study'
import study from './lab03.json'

const fmt=(v:number,d=2)=>v.toFixed(d)
const pct=(v:number)=>fmt(v*100)+' %'
const pp=(v:number)=>(v>0?'+':'')+fmt(v*100)+' pp'
const tabs=['Resultados','Calibración','Variables','Edad y sexo','Cambios entre años','Recalibración','Ficha del modelo']
type Rate={observed:number,predicted:number}
function Rates({r}:{r:Rate}){
 return <div className="labRates">
 {([['Encuesta',r.observed],['Modelo',r.predicted]] as const).map(([label,v])=>
 <div key={label}><div className="labLine">{label}<b>{pct(v)}</b></div>
 <div className="meter" aria-hidden="true"><i style={{width:v*100+'%'}}/></div></div>)}
 </div>
}
function band(r:{lo:number,hi:number}){
 return 'Intervalo del 95 % de '+pp(r.lo)+' a '+pp(r.hi)+'.'
}
function exportLab(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({experimento02:models,experimento03:study},null,2)],{type:'application/json'}))
 a.download='CreditLab_ENIF_laboratorio.json'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
export default function Lab(){
 const detailed=useDetailed()
 const titles=detailed?tabs:['Resultados','¿Cuánto acierta?','Qué influye','Edad y sexo','Cambios entre años','Ajustes','Ficha del modelo']
 const [index,choose]=useState(3),[tab,go]=useState(0)
 const [studyIndex,showStudy]=useState(0)
 const [group,setGroup]=useState<'Edad'|'Sexo'>('Edad')
 const [metric,setMetric]=useState<'shap'|'perm'>('shap')
 const m=models[index], r=m.test, audit=m.audit[group]
 const factors=[...m.factors].sort((a,b)=>b[metric]-a[metric])
 const max=Math.max(...factors.map(v=>Math.abs(v[metric])),1e-12)
 const gap=r.predicted-r.observed
 const per100=(v:number)=>Math.round(100*v)+' de cada 100'
 const simple='La encuesta encontró atrasos en unas '+per100(r.observed)+' personas. '+m.name+' estimó '+per100(r.predicted)+'.'
 const conclusion=index===0?'Usamos el porcentaje de 2021 para comparar los demás modelos.':m.comparisons[0].lo>0?'El modelo tuvo más error que si usáramos la cifra de 2021.':m.comparisons[0].hi<0?'El modelo tuvo menos error que si usáramos la cifra de 2021.':'No hay suficiente evidencia para decir que este modelo acierta más que usar la cifra de 2021.'
 const ranked=[...m.factors].sort((a,b)=>b.shap-a.shap)
 const influence=index?'La característica que más influyó en promedio fue '+ranked[0].name.toLowerCase()+'.':'La referencia usa el mismo porcentaje para todos.'

 return <main className="lab" id="experimento" tabIndex={-1}>
 <h1>Laboratorio de datos</h1>
 <nav aria-label="Estudio">{["Atrasos en tarjetas","Gasto de hogares","Comparar modelos","Experimentos"].map((title,i)=><button key={title} aria-pressed={studyIndex===i} onClick={()=>showStudy(i)}>{title}</button>)}</nav>
 {studyIndex===3?<Experiments/>:studyIndex===2?<ModelReview/>:studyIndex===1?<Vulnerability/>:<>
 {!detailed?<p>Un modelo usa información de una encuesta para calcular cuántas personas podrían haber tenido atrasos. Comparamos su cálculo con lo que respondieron otras personas en 2024.</p>:<p>¿Qué tan bien describen los modelos los atrasos en tarjetas bancarias? Los entrenamos con la ENIF 2021 y los probamos con otras personas en 2024.</p>}
 <div className="labIntro">
 <div><label htmlFor="labModel">Modelo que quieres explorar</label>
 <select id="labModel" value={index} onChange={e=>choose(+e.target.value)}>
 {models.map((v,i)=><option value={i} key={v.name}>{v.name}</option>)}</select>
 <p>{!detailed?simple:['Usa la misma tasa de atrasos de 2021 para todos. Es el punto de comparación.','Combina cuatro características financieras con una regresión logística.','Usa las mismas cuatro características y añade tres más.','Promedia las estimaciones de 250 árboles de decisión.','Combina 80 árboles que corrigen errores de etapas anteriores.'][index]}</p></div>
 <div><b>Modelo sin ajustar · 2024</b><Rates r={r}/>
 <p hidden={!detailed}>El modelo {gap>=0?'sobreestima':'subestima'} la tasa en <b>{fmt(Math.abs(gap)*100)} puntos porcentuales</b>.</p></div>
 </div>
 <nav aria-label="Secciones del laboratorio">{titles.map((t,i)=><button key={t} aria-pressed={i===tab} onClick={()=>go(i)}>{t}</button>)}</nav>
 <div className="sr" role="status">{titles[tab]} · {m.name}. Estimación {pct(r.predicted)}, encuesta {pct(r.observed)}. {tab===3?group:tab===2&&detailed?metric:''}</div>
 {!detailed&&tab===0&&<article><h2>¿Qué aprendimos?</h2>
 <p className="easyText">{conclusion}</p><p>El cálculo se refiere a grupos de personas. No te dice si tú tendrás un atraso.</p>
 <h3>¿Cuántas personas estimó cada modelo?</h3>
 <p>La encuesta registró {pct(r.observed)}. Elige un modelo para saber más. Acercarse al promedio es solo una parte de la evaluación.</p>
 {models.map((v,i)=><button key={v.name} className="labLine modelRow" aria-pressed={index===i} onClick={()=>choose(i)}>{v.name}<b>{pct(v.test.predicted)}</b></button>)}</article>}
 {!detailed&&tab===1&&<article><h2>¿Dónde se acerca el cálculo a la encuesta?</h2>
 <p>Agrupamos a las personas con estimaciones parecidas. Compara cuántas de cada 100 dijeron que se atrasaron con lo que calculó el modelo.</p>
 {m.calibration.map(b=><div key={b.start} className="finding"><b>Grupo de {b.n} personas</b><p>El modelo estimó que unas {Math.round(b.predicted*100)} de cada 100 personas se habían atrasado. La encuesta registró cerca de {Math.round(b.observed*100)} personas con atrasos por cada 100.</p><Rates r={b}/></div>)}
 {m.omitted>0&&<p>Se dejaron fuera de esta gráfica {m.omitted} respuestas de grupos pequeños.</p>}</article>}
 {!detailed&&tab===2&&<article><h2>¿Qué influyó más en el cálculo?</h2><p>{influence}</p>
 {index>0&&<><p>Las características aparecen de mayor a menor influencia en el cálculo. Esto no indica qué causó los atrasos.</p><ol>{ranked.map((v,i)=><li key={v.name}>{i+1}. {v.name}</li>)}</ol></>}</article>}
 {!detailed&&tab===3&&<article><h2>¿Dónde se equivocó más el modelo?</h2>
 <label>Comparar por<select value={group} onChange={e=>setGroup(e.target.value as typeof group)}><option>Edad</option><option>Sexo</option></select></label>
 <p>Solo usamos la edad y el sexo para revisar los resultados. Una diferencia entre grupos no demuestra por sí sola discriminación.</p>
 {audit.rows.map(b=><div key={b.label} className="finding"><b>{b.label}</b><p>El modelo calculó {b.gap>0?'más':'menos'} atrasos de los que registró la encuesta.</p><Rates r={b}/></div>)}</article>}
 {detailed&&tab===0&&<article><h2>¿Mejora frente a la referencia?</h2>
 {index===0?<p>La referencia usa la tasa ponderada de 2021. Elige otro modelo para comparar sus errores.</p>:m.comparisons.map(c=><div className="finding" key={c.name}>
 <b>Frente a {c.name} · {c.lo<=0&&c.hi>=0?'Sin diferencia clara':c.hi<0?'Menor error':'Mayor error'}</b>
 <p>Diferencia de Brier {fmt(c.delta,6)}. Intervalo del 95 % de {fmt(c.lo,6)} a {fmt(c.hi,6)}.</p></div>)}
 <p>El error de Brier mide cuánto se alejan las probabilidades de las respuestas individuales. Menor es mejor. Si el intervalo de la diferencia incluye cero, la muestra no permite distinguir los resultados con claridad.</p>
 <h3>Error de cada modelo en 2024</h3>
 {models.map((v,i)=><button key={v.name} className="labLine modelRow" aria-pressed={index===i} onClick={()=>choose(i)}>{v.name}<b>{fmt(v.test.brier,6)}</b></button>)}
 <details><summary>Métricas de {m.name} y validación en 2021</summary>
 <p>En 2024, el área bajo la curva ROC fue {fmt(r.roc,3)} y la precisión promedio fue {fmt(r.ap,3)}. La primera mide el ordenamiento entre casos con y sin atraso. La segunda resume la relación entre precisión y sensibilidad. En ambas, más es mejor.</p>
 <p>Brier de 2021 en cinco particiones por unidad de muestreo · {fmt(m.cv.brier,6)}. Cada partición se evaluó sin entrenar con sus respuestas.</p></details></article>}
 {detailed&&tab===1&&<article><h2>¿Coinciden los porcentajes?</h2>
 <p>Agrupamos las respuestas por el porcentaje que estimó el modelo. En cada grupo, compara la estimación media con la frecuencia observada. Las barras van de 0 a 100 %.</p>
 {m.calibration.map(b=><div key={b.start} className="finding"><b>De {b.start} a menos de {b.start+10} % · {b.n} casos</b><Rates r={b}/></div>)}
 <p>Se omiten grupos con menos de 30 respuestas. Casos omitidos · {m.omitted}.</p></article>}
 {detailed&&tab===2&&<article><h2>¿Qué influye en las estimaciones?</h2>
 {!index?<p>La referencia siempre usa el mismo porcentaje. Elige otro modelo para explorar las variables.</p>:<>
 <label>Cómo medir la importancia<select value={metric} onChange={e=>setMetric(e.target.value as typeof metric)}>
 <option value="shap">Aporte medio absoluto (SHAP)</option><option value="perm">Cambio del error al sustituir datos</option></select></label>
 <p>{metric==='shap'?'Cada barra muestra cuánto cambia en promedio la estimación por esa variable, en puntos porcentuales (pp), sin distinguir si sube o baja.':'Reemplazamos cada variable 30 veces con valores sorteados. Un aumento del error de Brier indica que el modelo aprovechaba esa información. Un valor negativo indica que el error bajó al sustituirla.'}</p>
 {factors.map(f=><div className="factor" key={f.name}><div className="labLine">{f.name}<b>{metric==='shap'?fmt(f.shap*100)+' pp':fmt(f.perm,6)}</b></div>
 {metric==='shap'&&<div className="meter" aria-hidden="true"><i style={{width:100*f.shap/max+'%'}}/></div>}</div>)}
 <p>Estos resultados describen el modelo. No prueban causas.{metric==='shap'?' La barra más larga corresponde al mayor aporte de este modelo.':''}</p>
 <details><summary>Qué incluyen las variables</summary><p>El modelo original usa cuenta de ahorro, tarjeta de tienda, ahorro en casa y duración de los ahorros. Los ampliados añaden cuenta de nómina, participación en una tanda y cantidad de otros tipos de crédito, agrupados en cero, uno o dos y más.</p></details></>}</article>}
 {detailed&&tab===3&&<article><h2>¿El error cambia entre grupos?</h2>
 <label>Comparar por<select value={group} onChange={e=>setGroup(e.target.value as typeof group)}><option>Edad</option><option>Sexo</option></select></label>
 <p>Usamos edad y sexo solo para revisar los resultados. Un error positivo indica que el modelo estima más atrasos que los declarados. Un error negativo indica menos. Las diferencias se expresan en puntos porcentuales (pp).</p>
 {audit.rows.map(b=><div key={b.label} className="finding"><div className="labLine"><b>{b.label} · {b.n} casos</b><strong>Error {pp(b.gap)}</strong></div><Rates r={b}/><p>{band(b)}</p></div>)}
 <h3>Diferencia entre errores medios</h3>
 {audit.contrasts.map(c=><div key={c.label} className="finding"><b>{c.label} · {pp(c.gap)}</b><p>{band(c)} {c.lo<=0&&c.hi>=0?'Sin diferencia clara.':'El intervalo excluye cero.'}</p></div>)}
 <p>Estas diferencias no demuestran discriminación ni explican su causa. Se muestran grupos con al menos 100 respuestas y 20 por clase. Grupos omitidos · {audit.omitted}.</p></article>}
 {tab===4&&<Drift index={index}/>}
 {tab===5&&<Recalibration index={index}/>}
 {tab===6&&<ModelCard index={index}/>}
 <details hidden={!detailed}><summary>Fuentes, método y límites de los experimentos 02 y 03</summary>
 <p>Los cambios de población usan muestras independientes. Los intervalos de recalibración comparan pares de errores en 2024 y mantienen fijos el modelo y el ajuste.</p>
 <p>Usamos {m.cv.n} respuestas válidas de 2021 y {r.n} de 2024 de titulares de tarjeta bancaria. La encuesta pregunta por atrasos pasados. La situación financiera pudo cambiar después. No se estima el riesgo futuro de una persona.</p>
 <p>Los resultados usan ponderadores. Los intervalos consideran estratos y unidades primarias de muestreo de 2024, con modelos fijos y sin ajuste por comparaciones múltiples. Ya conocíamos los resultados de 2024 del primer experimento. Esta comparación es exploratoria.</p>
 <p>SHAP evalúa todas las combinaciones de variables con los perfiles ponderados de 2021 como referencia. Sustituir variables puede producir combinaciones poco frecuentes.</p>
 <p>INEGI y CNBV · <a href="https://www.inegi.org.mx/programas/enif/2021/#microdatos">ENIF 2021</a> · <a href="https://www.inegi.org.mx/programas/enif/2024/#microdatos">ENIF 2024</a></p></details>
 <Report title="laboratorio" file={'laboratorio_'+index} sections={!detailed?[
 [m.name+' · 2024',[simple,conclusion]],['Qué influye',[influence,'Estos datos no explican por qué alguien se atrasó.']],
 ['Comparación por grupo',audit.rows.map(b=>b.label+' · Encuesta '+pct(b.observed)+' · Modelo '+pct(b.predicted))],
 ['Fuente',['ENIF 2021 y 2024, INEGI y CNBV. Este análisis no predice si una persona se atrasará.']]
 ]:[
 [m.name+' · ENIF 2024',['Encuesta '+pct(r.observed)+' · Modelo original '+pct(r.predicted),'Brier '+fmt(r.brier,6)+' · ROC-AUC '+fmt(r.roc,3)+' · Precisión promedio '+fmt(r.ap,3),...m.comparisons.map(c=>'Diferencia de Brier frente a '+c.name+' '+fmt(c.delta,6)+' · IC 95 % de '+fmt(c.lo,6)+' a '+fmt(c.hi,6))]],
 ['Calibración',study.models[index].scores.map(v=>v.name+' · Brier '+fmt(v.brier,6)+' · Error medio '+pp(v.gap))],
 ['Auditoría por edad y sexo',Object.values(m.audit).flatMap(g=>g.contrasts.map(c=>c.label+' · '+pp(c.gap)+' · '+band(c)))],
 ['Cambios de población',['Atrasos en 2021 '+pct(study.prevalence.before)+' y en 2024 '+pct(study.prevalence.after)+'. '+band(study.prevalence)]],
 ['Interpretación',['pp significa puntos porcentuales. Las diferencias entre grupos comparan errores medios. Resultados exploratorios con encuestas distintas. No utilizar para aprobar préstamos ni estimar impagos futuros.','Fuente: ENIF 2021 y 2024, INEGI y CNBV.']]
 ]}/>
 <button hidden={!detailed} onClick={exportLab}>Descargar resultados agregados (JSON)</button>
 </>}
 <footer>Experimento exploratorio · El laboratorio no utiliza los datos de tu simulador.</footer>
 </main>
}
