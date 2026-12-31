import {useDetailed} from './Reading'
import React,{useState} from 'react'
import study from './lab03.json'
import original from './lab02.json'

type Model = typeof study.models[number]
type Score = Model['scores'][number]
const pct=(n:number)=>(100*n).toFixed(2)+' %'
const points=(n:number)=>(n>0?'+':'')+(100*n).toFixed(2)+' pp'
const error=(v:number)=>v.toFixed(6)
const interval=(r:{lo:number,hi:number})=>points(r.lo)+' a '+points(r.hi)
const verdict=({lo,hi}:Score['contrast'])=>lo>0?'Mayor error':hi<0?'Menor error':'Sin diferencia clara'
const observed=study.prevalence
const version='1.0.0'

function YearBars({row}:{row:{before:number,after:number}}){
 return <div className="labRates">{[row.before,row.after].map((n,i)=><div key={i}>
  <div className="labLine">{i===0?'2021':'2024'}<b>{pct(n)}</b></div>
  <div aria-hidden="true" className="meter"><i style={{width:pct(n).replace(' ','')}}/></div>
 </div>)}</div>
}

export function Drift({index}:{index:number}){
 const detailed=useDetailed()
 const [field,setField]=useState(0)
 const item=study.drift[field]
 const model=study.models[index]
 const delta=model.scores[0].predicted-model.before
 if(!detailed)return <article><h2>¿Qué cambió de 2021 a 2024?</h2>
 <p>Las dos encuestas entrevistaron a personas distintas con tarjeta bancaria.</p>
 <div className="finding"><b>Personas que se atrasaron</b><YearBars row={observed}/><p>La cifra de 2024 es menor, pero no podemos asegurar que haya bajado en todo el país.</p></div>
 <label>¿Qué quieres comparar?<select value={field} onChange={e=>setField(+e.target.value)}>{study.drift.map((f,i)=><option value={i} key={f.name}>{f.name}</option>)}</select></label>
 <p>Las barras muestran el porcentaje de personas que dieron cada respuesta.</p>
 {item.rows.map(row=><div key={row.name} className="finding"><b>{row.name}</b><YearBars row={row}/></div>)}</article>
 return <article>
 <h2>¿Qué cambió entre las dos encuestas?</h2>
 <p>Comparamos grupos distintos de personas con tarjeta bancaria. Los porcentajes usan los pesos de la encuesta. Las barras van de 0 a 100 % y los cambios se indican en puntos porcentuales (pp).</p>
 <div className="finding"><b>Personas que declararon atrasos</b><YearBars row={observed}/>
 <p>Cambio estimado de {points(observed.delta)}. El intervalo del 95 % va de {interval(observed)} e incluye cero. La diferencia no es concluyente.</p></div>
 <h3>Explora las siete características</h3>
 <p>El orden refleja cuánto cambió la distribución de respuestas, de mayor a menor. Esta comparación es la misma para todos los modelos.</p>
 <label>Característica<select value={field} onChange={e=>setField(+e.target.value)}>{study.drift.map((f,i)=><option value={i} key={f.name}>{f.name}</option>)}</select></label>
 <div aria-live="polite" aria-atomic="true"><strong>{item.name} · distancia de {points(item.distance).replace('+','')}</strong></div>
 {item.rows.map(row=><div className="finding" key={row.name}><div className="labLine"><b>{row.name}</b><strong>{points(row.delta)}</strong></div>
 <YearBars row={row}/><p>Intervalo del 95 % de {interval(row)}.</p></div>)}
 <details><summary>¿Qué significa la distancia?</summary><p>Sumamos los cambios de todas las categorías sin sus signos y dividimos entre dos para evitar contar dos veces el mismo movimiento. Cero indica distribuciones iguales. En preguntas de sí o no basta tomar el cambio de una de las respuestas sin su signo.</p></details>
 <h3>¿Cuánto cambia la estimación de {model.name}?</h3>
 <p>Al aplicar el mismo modelo a ambos grupos, la media estimada pasa de {pct(model.before)} a {pct(model.scores[0].predicted)} ({points(delta)}). El cambio en el error medio es de {points(delta-observed.delta)}.</p>
 <p>El modelo se entrenó con 2021. Esta comparación describe cómo responde a la mezcla de perfiles. No prueba qué causó los atrasos ni mide su desempeño en personas nuevas de 2021.</p>
 </article>
}

export function Recalibration({index}:{index:number}){
 const detailed=useDetailed()
 const [method,setMethod]=useState(1)
 const model=study.models[index]
 const [base]=model.scores
 const adjusted=model.scores[method]
 if(!adjusted)return <article><h2>La referencia es una tasa fija</h2><p>Usamos la frecuencia de 2021 para todos. Elige cualquiera de los otros cuatro modelos en el selector superior para probar los ajustes.</p></article>
 const ci=adjusted.contrast
 if(!detailed)return <article><h2>¿Ayudó cambiar la forma de calcular?</h2>
 <p>Probamos dos maneras de corregir las estimaciones usando datos de 2021. Revisamos cómo funcionaron con las respuestas de 2024.</p>
 <div className="methods" role="group" aria-label="Elegir ajuste">{['Curva suave','Por escalones'].map((label,i)=><button key={label} aria-pressed={method===i+1} onClick={()=>setMethod(i+1)}>{label}</button>)}</div>
 <div className="finding" role="status"><b>{ci.lo>0?'El ajuste aumentó el error.':ci.hi<0?'El ajuste redujo el error.':'No hay una diferencia clara.'}</b>
 <p>Antes del ajuste, el modelo estimó {pct(base.predicted)}. Después estimó {pct(adjusted.predicted)}. La encuesta registró {pct(observed.after)}.</p></div>
 <p>Para medir el error comparamos cada estimación con la respuesta de esa persona. Por eso acercarse al promedio general no siempre significa acertar más.</p></article>
 const metrics:[string,string,string][]=[
 ['Tasa estimada',pct(base.predicted),pct(adjusted.predicted)],
 ['Error medio',points(base.gap),points(adjusted.gap)],
 ['Error de Brier',error(base.brier),error(adjusted.brier)],
 ['Error de calibración',pct(base.ece),pct(adjusted.ece)]]
 return <article>
 <h2>¿Sirvió ajustar las probabilidades?</h2>
 <p>Recalibrar cambia la escala de las probabilidades. Para comprobar si ayuda, usamos solo 2021 para ajustar y medimos el error en 2024.</p>
 <div className="methods" role="group" aria-label="Ajuste de probabilidades">{model.scores.slice(1).map((s,i)=><button key={s.name} aria-pressed={method===i+1} onClick={()=>setMethod(i+1)}>{s.name}</button>)}</div>
 <p>{method===1?'El ajuste logístico usa una curva suave para corregir el nivel y la dispersión de las estimaciones.':'El ajuste isotónico agrupa estimaciones en escalones que mantienen el orden. Puede ser sensible a los grupos con pocos casos.'}</p>
 <div className="finding" aria-live="polite" aria-atomic="true"><b>{model.name} · {verdict(ci)} frente al modelo sin ajustar</b>
 <p>El Brier cambia en {error(ci.delta)}. Intervalo del 95 % de {error(ci.lo)} a {error(ci.hi)}. Un cambio negativo indica menos error.</p></div>
 <p>La encuesta registró {pct(observed.after)} de atrasos. El modelo del encabezado conserva los valores originales.</p>
 <table className="adjust"><caption>Comparación en 2024</caption><thead><tr><th scope="col">Medida</th><th scope="col">Original</th><th scope="col">{adjusted.name}</th></tr></thead>
 <tbody>{metrics.map(([name,a,b])=><tr key={name}><th scope="row">{name}</th><td data-label="Original">{a}</td><td data-label={adjusted.name}>{b}</td></tr>)}</tbody></table>
 <details><summary>Cómo leer los errores</summary>
 <p>El error medio es la tasa estimada menos la observada en puntos porcentuales (pp). Si es positivo, el modelo sobreestima los atrasos.</p>
 <p>El Brier promedia los errores individuales al cuadrado. El error de calibración (ECE) promedia las diferencias absolutas dentro de diez franjas de probabilidad, según el peso de cada franja. Ambos mejoran al acercarse a cero. El ECE puede cambiar al elegir otras franjas.</p></details>
 <details><summary>Cómo se separaron los datos</summary><p>Para ajustar la escala, cada persona de 2021 recibió una estimación de un modelo que no vio su unidad de muestreo. Repetimos el proceso en cinco grupos. Después entrenamos el modelo base con todo 2021 y aplicamos la escala a 2024. Ya conocíamos resultados de esa edición, por lo que sigue siendo una evaluación exploratoria.</p></details>
 </article>
}

const inputs=['Tasa ponderada de 2021, sin características individuales.',
 'Cuenta de ahorro, tarjeta de tienda, ahorro en casa y duración de los ahorros.',
 'Cuenta de ahorro, tarjeta de tienda, ahorro en casa, duración de los ahorros, nómina, tanda y variedad de otros créditos.']
const specifications=['Porcentaje constante.','Regresión logística L2, C = 1.','Regresión logística L2, C = 1.',
 '250 árboles, profundidad máxima de 5 y mínimo de 35 casos por hoja.',
 '80 árboles de profundidad máxima 2, tasa de aprendizaje 0.04 y mínimo de 35 casos por hoja.']

export function ModelCard({index}:{index:number}){
 const m=original[index], profile=study.models[index]
 const detailed=useDetailed()
 const sections=!detailed?[
 ['Para qué sirve','Comparar lo que calculó el modelo con lo que declararon grupos de personas con tarjeta bancaria.'],
 ['Qué encontró','En 2024, la encuesta registró '+pct(m.test.observed)+' de personas con atrasos. El modelo estimó '+pct(m.test.predicted)+'.'],
 ['Qué información usó',inputs[Math.min(index,2)]],
 ['De dónde salen los datos','Encuestas de inclusión financiera de 2021 y 2024 de INEGI y CNBV. En cada año participaron personas distintas.'],
 ['Qué no se puede saber','Este análisis no dice si tú te atrasarás. No debe usarse para aprobar o rechazar un crédito.']
 ]:[
 ['Finalidad','Analizar atrasos declarados por grupos de titulares de tarjeta bancaria. Uso educativo y de investigación.'],
 ['Usos excluidos','No usar para aprobar préstamos, fijar tasas, puntuar personas ni predecir impagos futuros.'],
 ['Población y fuente','ENIF de INEGI y CNBV. Personas adultas con tarjeta bancaria y respuesta válida. Entrenamiento en 2021 con '+m.cv.n+' casos. Evaluación en 2024 con '+m.test.n+' casos distintos. Pesos FAC_ELE y FAC_PER, respectivamente.'],
 ['Qué se mide','Al menos un atraso declarado desde julio de 2020 en la primera encuesta o junio de 2023 en la segunda, hasta la entrevista. Preguntas P6_4_2 y P6_3_2.'],
 ['Variables',inputs[Math.min(2,index)]],
 ['Configuración',specifications[index]+' Validación en cinco grupos por unidad primaria de muestreo en 2021.'],
 ['Modelo original en 2024','Brier '+error(m.test.brier)+' · ROC-AUC '+m.test.roc.toFixed(3)+' · Precisión promedio '+m.test.ap.toFixed(3)+'. Estimación '+pct(m.test.predicted)+' frente a '+pct(m.test.observed)+' observado.'],
 ['Recalibración',profile.scores.slice(1).map(v=>v.name+' · '+verdict(v.contrast)+' en Brier frente al original.').join(' ')||'No aplica a la referencia constante.'],
 ['Revisión por grupos','Edad y sexo se usan solo para evaluar errores. Diferencias de error medio en 2024 con intervalos individuales del 95 % (pp = puntos porcentuales). '+Object.values(m.audit).flatMap(g=>g.contrasts.map(c=>c.label+' · '+points(c.gap)+' ('+interval(c)+').')).join(' ')],
 ['Límites','Muestras distintas y autorreporte. La situación financiera puede ser posterior al atraso. Las diferencias entre grupos no prueban discriminación. Los intervalos no incluyen variación del entrenamiento ni ajuste por comparaciones múltiples.'],
 ['Estado y revisión','Experimento exploratorio. Se conocían resultados de 2024 al diseñar esta fase. Revalidar con una nueva encuesta y revisar cambios del cuestionario antes de generalizar. No se utilizan datos del simulador.']
 ]
 function save(){
  const text=['CreditLab MX '+version+' · '+m.name,...sections.map(([h,p])=>h+'\n'+p),'https://www.inegi.org.mx/programas/enif/2021/\nhttps://www.inegi.org.mx/programas/enif/2024/'].join('\n\n')
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}))
  a.download='Ficha_'+m.name.replaceAll(' ','_')+'.txt'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),10000)
 }
 return <article><h2>Ficha de {m.name}</h2><p>CreditLab MX · {version} · Investigación exploratoria</p>
 <button className="saveCard" onClick={save}>Descargar ficha de {m.name} (TXT)</button>
 <dl className="cardList">{sections.map(([h,p])=><div key={h}><dt>{h}</dt><dd>{p}</dd></div>)}</dl></article>
}
