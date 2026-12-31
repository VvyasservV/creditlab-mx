import React from 'react'
import {useDetailed} from './Reading'
const actions=[
 ['¿Qué crédito cuesta menos?','Compara la mensualidad y el total de dos ofertas.','Incluye plazo y comisión inicial.',0],
 ['¿Y si me pagan tarde?','Prueba retrasos, gastos extra y distintas cantidades de ahorro.','Simula 10,000 escenarios a uno, tres, seis o doce meses.',3],
 ['¿Cómo manejan el dinero en México?','Consulta el mapa de ahorro y crédito por región.','Compara las encuestas ENIF de 2021 y 2024.',1],
 ['¿Qué tan bien funcionan los modelos?','Explora cómo se hicieron las estimaciones y dónde fallan.','Revisa modelos, métricas y resultados de las encuestas.',2]
] as const
export default function Home({go}:{go:(i:number,id?:string)=>void}){
 const detail=useDetailed()
 return <main id="inicio" tabIndex={-1}>
 <div className="welcome">
 <div><h1>¿Me alcanza para pagar?</h1>
 <p>Revisa qué día podría faltarte dinero, incluso si al final del mes te sobra.</p>
 <button onClick={()=>go(0)}>Revisar mi presupuesto <span aria-hidden="true">→</span></button>
 <p className="private">Empieza con un ejemplo. Tus cantidades se quedan en este dispositivo.</p></div>
 <figure>
 <figcaption>Ejemplo · Empiezas con $500</figcaption>
 <div className="timeline"><div><b>Día 5</b><span>Pagas $2,500</span><strong>Faltan $2,000</strong></div>
 <div><b>Día 15</b><span>Recibes $7,500</span><strong>Quedan $5,500</strong></div></div>
 <p>{detail?'Saldo mínimo de −$2,000 el día 5. Saldo de $5,500 después del depósito.':'El pago llega diez días antes de que cobres.'}</p>
 </figure>
 </div>
 <h2>¿Qué más quieres revisar?</h2>
 <div className="pathways">{actions.map(([title,hint,extra,n])=><button key={title} onClick={()=>go(n,n===0?'offers':undefined)}>
 <span><b>{title}</b><span>{detail?extra:hint}</span></span><span aria-hidden="true">→</span></button>)}</div>
 <footer>CreditLab MX · Educación financiera con datos del INEGI. Las simulaciones son ejemplos, sin evaluación crediticia.</footer>
 </main>
}
