import React,{useState} from 'react'
import d from './temporal.json'
import {useDetailed} from './Reading'
const money=(n:number)=>n.toLocaleString('es-MX',{style:'currency',currency:'MXN'})
const pct=(n:number)=>n.toFixed(2)+' %'
export default function Trends({labels,names}:{labels:string[],names:string[]}){
 const detail=useDetailed()
 const [year,setYear]=useState(1),[two,setTwo]=useState(false)
 const [index,pick]=useState(0),[item,choose]=useState(0)
 const years=two?d.simple:d.years
 const titles=two?['Gasto más repartido','Mayor peso de alimentos']:names
 const selected=years[year],g=selected.groups[index]
 const [a,b]=years.map(y=>y.means[item])
 const [before,after]=years.map(y=>y.groups[index].share)
 return <article id="trends" tabIndex={-1}>
 <h2>¿Cómo cambió el gasto en México?</h2>
 <p>Comparamos dos encuestas nacionales. Los hogares de 2022 y 2024 pueden ser distintos. Todas las cantidades son promedios mensuales por hogar en pesos de 2024.</p>
 <label>Gasto que quieres comparar<select value={item} onChange={e=>choose(+e.target.value)}>
 {['Gasto total en dinero',...labels].map((v,i)=><option key={v} value={i}>{v}</option>)}</select></label>
 <div className="finding" role="status"><b>2022 · {money(a)}<br/>2024 · {money(b)}</b>
 <p>El gasto promedio {b>=a?'subió':'bajó'} {money(Math.abs(b-a))} al mes ({pct(Math.abs(b/a-1)*100)}), después de ajustar por inflación.</p></div>
 <p>Usamos un ajuste general de precios para todos los gastos. Cada rubro puede haber cambiado de precio de forma distinta. Las diferencias son aproximadas.</p>
 {detail&&<p>Multiplicamos 2022 por {d.ratio.toFixed(6)} para igualar el gasto trimestral publicado de $44,166 en pesos de 2024. Incluimos los hogares sin gasto. No probamos significancia estadística de los cambios.</p>}
 <h3>Explora los patrones de gasto</h3>
 <p>Elige un perfil para ver dónde se concentran los hogares que gastan de forma parecida. Puedes leer los resultados sin usar la gráfica.</p>
 <div className="econPair">
 <label>Cómo agrupar<select value={Number(two)} onChange={e=>{setTwo(!!+e.target.value);pick(0)}}>
 <option value="0">4 perfiles del comparador</option><option value="1">2 grupos generales</option></select></label>
 <label>Año de la gráfica<select value={year} onChange={e=>setYear(+e.target.value)}><option value="0">2022</option><option value="1">2024</option></select></label>
 </div>
 <label>Perfil de gasto<select value={index} onChange={e=>pick(+e.target.value)}>{titles.map((v,i)=><option key={v} value={i}>{v}</option>)}</select></label>
 <div role="status" className="finding"><b>{titles[index]} · {year?2024:2022}</b>
 <p>De cada 100 hogares con gasto, unos {Math.round(g.share)} se parecen a este perfil.</p>
 <p>2022 · {pct(before)}<br/>2024 · {pct(after)}</p>
 {two&&<p>En este grupo, el hogar promedio dedicó unos ${Math.round(d.centers[index][0]*100)} de cada $100 a alimentos, bebidas y tabaco en el modelo de 2024.</p>}
 {detail&&<p>Cambio de {(after-before).toFixed(2)} puntos porcentuales. Muestra seleccionada de {g.n.toLocaleString('es-MX')} hogares. Referencia fija de 2024.</p>}</div>
 <div className="econPair">
 <figure style={{margin:0}}>
 <svg viewBox="0 0 300 300" width="100%" role="img" aria-label={'Distribución del perfil '+titles[index]+'. Un círculo más grande representa más hogares con gastos parecidos.'}>
 <path d="M12 8V287H294" stroke="currentColor" fill="none" strokeWidth="2"/>
 {g.cells.map(([x,y,p])=><circle key={x+'-'+y} cx={26+(x-6)*25} cy={270-(y-7)*25} r={Math.max(1,Math.sqrt(p)*2.6)} fill="var(--brand)"/>)}
 </svg>
 <figcaption>Hacia la derecha destaca la alimentación. Hacia arriba destaca el transporte y las comunicaciones.</figcaption>
 </figure>
 <div><p>Cada círculo reúne hogares con gastos parecidos. Cuanto más grande es, más hogares representa dentro del perfil.</p>
 <p>El dibujo resume nueve tipos de gasto y pierde parte de la información. La distancia entre círculos es orientativa.</p>
 {detail&&<p>PCA ponderado de 2024, con los mismos ejes para 2022. Los dos componentes explican {d.variance} % de la variación. Porcentaje del perfil por celda, con radio mínimo para visibilidad.</p>}
 <details><summary>Leer la gráfica en texto</summary>
 <p>La mayor concentración se encuentra en la zona {(()=>{const [x,y,p]=g.cells.reduce((a,b)=>a[2]>b[2]?a:b);return (y>=14?'superior':y<=10?'inferior':'media')+(x>=13?' derecha':x<=9?' izquierda':' central')+' y reúne '+pct(p)})()} del perfil.</p>
 {titles.map((v,i)=><p key={v}>{v} · {pct(selected.groups[i].share)}</p>)}</details></div>
 </div>
 <h3>¿Por qué dos o cuatro grupos?</h3>
 <p>Probamos entre 2 y 8 grupos. Al combinar tres criterios, ganó la división en dos. La de cuatro permite distinguir vivienda, transporte y educación. Es la que usamos en el comparador personal.</p>
 {detail&&<details><summary>Ver resultados de los siete modelos</summary>
 <p>Silhouette y Calinski-Harabasz favorecen valores altos. Davies-Bouldin favorece valores bajos. Sumamos posiciones con el mismo peso y gana la suma menor. Usamos los mismos 3,000 sorteos con reemplazo según el factor de expansión de 2024.</p>
 {d.scores.map(([k,s,db,ch],i)=><p key={k}><b>{k} grupos · suma {d.ranks[i]}</b><br/>Silhouette {s.toFixed(4)}<br/>Davies-Bouldin {db.toFixed(4)}<br/>Calinski-Harabasz {ch.toFixed(2)}</p>)}</details>}
 <p>Al volver a formar {titles.length} grupos con datos de 2022, ambas versiones coincidieron en {pct(selected.validation[1])} de los hogares representados de {year?2024:2022} con gasto. Esto mide coincidencia entre modelos, no la capacidad de predecir el futuro.</p>
 {detail&&<p>Índice Rand ajustado sin pesos {selected.validation[0]}. Acuerdo ponderado tras emparejar los centros por distancia mínima total.</p>}
 <details><summary>Ficha del modelo y sus límites</summary>
 <p>CreditLab MX · versión 1.0.0. Exploración educativa del gasto de los hogares en México. No usar para otorgar créditos, predecir impagos o juzgar a una familia.</p>
 <p>Fuentes del INEGI · <a href="https://www.inegi.org.mx/programas/enigh/nc/2022/">ENIGH 2022</a> y <a href="https://www.inegi.org.mx/programas/enigh/nc/2024/">ENIGH 2024</a>. De 90,102 y 91,414 hogares, respectivamente, dejamos fuera de los perfiles 69 y 46 que no registraron gastos. Sin gasto no se puede calcular cómo se reparte.</p>
 <p>Agrupamos por proporciones de nueve gastos. Dos familias con ingresos muy distintos pueden quedar juntas. Las compras ocasionales y los errores al recordar gastos pueden cambiar el resultado. Los grupos nacionales pueden ocultar diferencias locales.</p>
 {detail&&<p>K-means ponderado, 10 inicializaciones, semilla 42. PCA solo visual. Los modelos se entrenaron por separado. Las participaciones se estiman con factor de expansión y centros de 2024. La comparación no es una evaluación externa independiente.</p>}</details>
 </article>
}
