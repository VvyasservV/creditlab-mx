import {Reading,ReadingSwitch,useDetailed} from './Reading'
import Report from './Report'
import React,{useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {project,quote} from './model.ts'
import './style.css'
const sample=['15000','10000','1000','2500','0','0']
const fields=['Ingreso del mes después de impuestos','Gastos del mes sin deudas','Pagos de deudas actuales','Pago mensual del nuevo crédito','Dinero al empezar el mes','Gasto inesperado del día 20']
const money=(n:number)=>new Intl.NumberFormat('es-MX',{style:'currency',currency:'MXN',minimumFractionDigits:n%100?2:0}).format(n/100)
const valid=(s:string)=>/^\d{1,9}([.,]\d{1,2})?$/.test(s)
const cents=(s:string)=>Math.round(Number(s.replace(',','.'))*100)
function Compare({apply}:{apply:(value:string)=>void}){
 const detailed=useDetailed()
 const [data,update]=useState(['50000','4900','12','0','2950','24','0'])
 const field=(i:number,label:string)=><label className="quoteField">{label}<input inputMode={i===2||i===5?'numeric':'decimal'} value={data[i]} autoComplete="off" onChange={e=>update(data.map((v,j)=>j===i?e.target.value:v))}/></label>
 const options=[1,4].map(i=>{
  const months=Number(data[i+1])
  if(![0,i,i+2].every(j=>valid(data[j]))||!cents(data[0])||!cents(data[i])||!/^([1-9]\d{0,2})$/.test(data[i+1])||months>600)return null
  return quote(cents(data[0]),cents(data[i]),months,cents(data[i+2]))
 })
 const [a,b]=options
 return <article id="offers" tabIndex={-1}><h2>Compara dos créditos</h2>
 {!detailed&&<p className="easyText">Compara lo que pagarías cada mes y lo que acabarías pagando en total. Una mensualidad más baja puede costarte más si pagas durante más meses.</p>}
 <p>Ejemplo independiente de tu presupuesto. Usa el mismo monto recibido en ambas ofertas y pagos mensuales fijos, incluidos seguros. Agrega solo cargos que pagarías aparte una vez.</p>
 {field(0,'Dinero recibido en pesos')}
 <div className="quotes">{options.map((q,k)=><fieldset key={k}><legend>Oferta {k?'B':'A'}</legend>
 {field(1+k*3,'Mensualidad ($)')}{field(2+k*3,'Número de meses')}{field(3+k*3,'Cargo adicional ($)')}
 {q?<><p>Total a pagar <b>{money(q.total)}</b></p><p>{detailed?'Diferencia sobre lo recibido':'Pagarías de más'} {money(q.cost)}</p>
 {q.cost<0?<p className="error">Revisa los pagos. Suman menos de lo recibido.</p>:<button onClick={()=>apply(data[1+k*3])}>Usar mensualidad {k?'B':'A'}</button>}</>:<p className="error">Revisa el monto y el pago (mayores a cero), el cargo (cero o más) y el plazo (1 a 600 meses enteros).</p>}</fieldset>)}</div>
 <p role="status">{a&&b&&a.cost>=0&&b.cost>=0?(a.total===b.total?'Ambas suman lo mismo.':'Con la oferta '+(a.total<b.total?'A':'B')+' pagarías '+money(Math.abs(a.total-b.total))+' menos en total.'):'Comparación pendiente.'}</p>
 {a&&b&&a.cost>=0&&b.cost>=0&&<Report title="ofertas" file="ofertas" sections={[
 [detailed?'Comparación en pesos mexicanos':'¿Cuál cuesta menos en total?',['Dinero recibido '+money(cents(data[0])),a.total===b.total?'Ambas ofertas suman lo mismo.':'La oferta '+(a.total<b.total?'A':'B')+' cuesta '+money(Math.abs(a.total-b.total))+' menos en total.']],
 ['Oferta A',[data[2]+' pagos mensuales de '+money(cents(data[1])), 'Cargo adicional '+money(cents(data[3])), 'Total '+money(a.total)+' · Costo sobre lo recibido '+money(a.cost)]],
 ['Oferta B',[data[5]+' pagos mensuales de '+money(cents(data[4])), 'Cargo adicional '+money(cents(data[6])), 'Total '+money(b.total)+' · Costo sobre lo recibido '+money(b.cost)]],
 ['Alcance',['Pagos fijos. El cálculo incluye el cargo adicional una sola vez. No calcula el CAT ni la tasa de interés.']]
 ]}/>}
 <p>Al elegir una oferta, solo cambia la mensualidad del presupuesto. El cargo único queda fuera de la proyección mensual. Esta suma no calcula el CAT ni una tasa de interés.</p></article>
}
import Mexico from './Mexico'
import Lab from './Lab'
import './release.css'
import Home from './Home'
import Scenarios from './Scenarios'
const tools=['Simulador','México en datos','Laboratorio','Escenarios','Inicio']
const routes=['#simulador','#mexico','#laboratorio','#escenarios','#inicio']
function currentTool(){return !location.hash&&!pilot?4: location.hash==='#pruebas'?3:location.hash==='#experimento'?2:location.hash==='#indicadores'?1:Math.max(0,routes.indexOf(location.hash))}
import Pilot from './Pilot'
const pilot=new URLSearchParams(location.search).has('piloto') || document.body.hasAttribute('data-pilot')
function App(){
 const [detailed,setDetailed]=useState(false)
 const [tab,show]=useState(currentTool())
 useEffect(()=>{const route=()=>show(currentTool());window.addEventListener('hashchange',route);return()=>window.removeEventListener('hashchange',route)},[])
 useEffect(()=>{document.title=(tab?tools[tab]:'¿Me alcanza?')+' · CreditLab MX'},[tab])
 function visit(i:number,id?:string){
  show(i)
  const anchor=id||['simulador','indicadores','experimento','pruebas','inicio'][i]
  const hash=id?'#'+id:routes[i]
  if(location.hash!==hash)history.pushState(null,'',hash)
  requestAnimationFrame(()=>document.getElementById(anchor)?.focus())
 }
 const [v,set]=useState(sample),[cut,reduce]=useState(0),[due,move]=useState(5)
 const [payFirst,order]=useState(true)
 const [month,calendar]=useState("2027-01")
 const days=new Date(Date.UTC(Number(month.slice(0,4)),Number(month.slice(5)),0)).getUTCDate()
 const [large,size]=useState(false),[contrast,tone]=useState(false),[live,say]=useState('')
 const [undo,backup]=useState<[string[],number,number,string,boolean]|null>(null)
 function reset(data:string[]){backup([v,cut,due,month,payFirst]);set(data);reduce(0);move(5);if(data===sample){calendar("2027-01");order(true)}}
 const ok=v.every(valid)
 const values=ok?v.map(cents):sample.map(()=>0)
 const m=project(values,cut,due,payFirst,days),opening=values[4]
 const points=[{day:1,balance:opening},...m.rows,{day:days,balance:m.balance}]
 const low=Math.min(0,m.minimum),high=Math.max(100,...points.map(p=>p.balance))
 const y=(b:number)=>16+123*(high-b)/(high-low),x=(d:number)=>12+450*(d-1)/(days-1)
 const path='M12 '+y(opening)+points.slice(1).map(p=>' H'+x(p.day)+' V'+y(p.balance)).join('')
 const gap=m.firstGap
 const title=gap?'El día '+gap.day+' te faltarían '+money(-gap.balance):m.rows.some(r=>r.balance===0)?'Cubres los pagos, pero llegas a cero':'Alcanzas a cubrir los pagos previstos'
 const other=project(values,cut,due,!payFirst,days)
 const comparison=project(values,cut,due===15?5:15,payFirst,days)
 const share=m.debtShare===null?'Porcentaje de ingreso destinado a deudas sin calcular porque el ingreso es cero.':
  'Los pagos de tus deudas actuales y del nuevo crédito representan el '+(100*m.debtShare).toLocaleString('es-MX',{maximumFractionDigits:2})+' % de tu ingreso del mes.'
 const finish=m.balance<0?'Al final del mes te faltarían '+money(-m.balance)+'.':m.balance===0?'Terminarías el mes justo en cero.':'Al final del mes te quedarían '+money(m.balance)+'.'
 const why=gap&&m.balance>=0?'En algún momento tendrías que pagar antes de reunir el dinero, aunque al cierre del mes te alcance.':!gap?'Con estas fechas podrías cubrir todos los pagos.':'Los pagos superarían el dinero disponible este mes.'
 const simpleShare=m.debtShare===null?'Sin ingresos no podemos calcular qué parte pagarías en deudas.':'Por cada $100 de ingreso, tus pagos de deuda sumarían '+money(Math.round(m.debtShare*10000))+'.'
 const message=ok?title+'. '+finish+' '+(detailed?share:simpleShare):'Revisa los importes para ver el resultado.'
 useEffect(()=>{const id=setTimeout(()=>say(message),550);return()=>clearTimeout(id)},[message])
 return <Reading.Provider value={detailed}><div className={'app'+(large?' large':'')+(contrast?' contrast':'')}>
 <a className="skip" href={tab===4?"#inicio":tab===3?"#pruebas":tab===2?"#experimento":tab?"#indicadores":"#res"}>{tab===4?"Saltar al inicio":tab===3?"Saltar a los escenarios":tab===2?"Saltar al laboratorio":tab?"Saltar a los indicadores":"Saltar al resultado"}</a>
 <header><b><i/> CreditLab <small>MX</small></b><ReadingSwitch detailed={detailed} change={setDetailed}/><nav aria-label="Lectura"><button aria-pressed={large} onClick={()=>size(!large)}>Texto grande</button><button aria-pressed={contrast} onClick={()=>tone(!contrast)}>Alto contraste</button></nav></header>
 <nav className="views" aria-label="Herramientas">{[4,0,3,1,2].map(i=><button key={i} aria-pressed={tab===i} onClick={()=>visit(i)}>{tools[i]}</button>)}</nav>
 {pilot&&<Pilot/>}
 {tab===4&&<Home go={visit}/>}
 <div hidden={tab!==1}><Mexico/></div>
 <div hidden={tab!==2}><Lab/></div>
 <Scenarios active={tab===3} budget={ok?{values,cut,due,payFirst,days}:null} month={month} edit={()=>{visit(0);requestAnimationFrame(()=>document.getElementById('v0')?.focus())}}/>
 <main id="simulador" tabIndex={-1} hidden={tab!==0}><h1>¿Me alcanza?</h1><p>Revisa si tu dinero llega a tiempo para pagar. Usa el ejemplo o cambia los importes. Tus datos se quedan en este dispositivo.</p>
 <p className="sr" role="status" aria-atomic="true">{live}</p>
 <div className="actions"><a href="#offers">Comparar dos créditos ↓</a><button onClick={()=>{visit(3);requestAnimationFrame(()=>document.getElementById('pruebas')?.focus())}}>Probar 10,000 escenarios</button></div><div className="grid"><article><h2>Tu presupuesto</h2><p>Pesos mexicanos · Escribe 0 si no aplica.</p>
 {fields.map((f,i)=><div key={f} className="field"><label htmlFor={'v'+i}>{f}</label><div className="amount"><span aria-hidden="true">$</span><input id={'v'+i} inputMode="decimal" autoComplete="off" value={v[i]} aria-invalid={!valid(v[i])} aria-describedby={!valid(v[i])?'err'+i:undefined} onChange={e=>{set(v.map((a,j)=>j===i?e.target.value:a));backup(null)}}/></div>
 {!valid(v[i])&&<div className="error" id={'err'+i}>Usa de 1 a 9 dígitos, sin separar miles y con hasta dos decimales. Ejemplo: 1250.50</div>}</div>)}
 <label>Mes de la simulación<select value={month} onChange={e=>{calendar(e.target.value);backup(null)}}>{Array.from({length:36},(_,i)=>{const date=new Date(2026,11+i,1);return <option key={i} value={date.getFullYear()+"-"+String(date.getMonth()+1).padStart(2,"0")}>{date.toLocaleDateString("es-MX",{month:"long",year:"numeric"})}</option>})}</select></label>
 <label htmlFor="due">¿Qué día vence el nuevo pago?</label><select id="due" value={due} onChange={e=>{move(+e.target.value);backup(null)}}>{Array.from({length:31},(_,i)=><option key={i} value={i+1}>Día {i+1}</option>)}</select>
 {days<31&&<p role="status">Este mes termina el día {days}. Los movimientos posteriores pasan al último día. {payFirst?"Todos los cargos se aplican antes de los depósitos.":"Los depósitos se aplican antes de los cargos."}{due>days?" Tu mensualidad pasa al día "+days+".":""}</p>}
 <label>Si coinciden cargos y depósitos<select value={payFirst?"pay":"receive"} onChange={e=>{order(e.target.value==="pay");backup(null)}}><option value="receive">Primero recibo mi quincena</option><option value="pay">Primero me cobran</option></select></label>
 <fieldset><legend>¿Y si baja tu ingreso?</legend>{[0,10,20].map(n=><button key={n} aria-pressed={n===cut} onClick={()=>{reduce(n);backup(null)}}>{n?'−'+n+' %':'Sin cambios'}</button>)}</fieldset>
 <a className="primary" href="#res">Ver resultado ↓</a>
 <div className="actions"><button onClick={()=>reset(sample)}>Usar ejemplo</button><button onClick={()=>reset(sample.map(()=>'0'))}>Poner en cero</button>{undo&&<button onClick={()=>{set(undo[0]);reduce(undo[1]);move(undo[2]);calendar(undo[3]);order(undo[4]);backup(null)}}>Deshacer</button>}</div>
 </article>
 <div><section id="res" tabIndex={-1} aria-labelledby="result"><small>PROYECCIÓN DE {days} DÍAS</small><h2 id="result" className={ok&&gap?"alert":""}>{ok?title:'Revisa las cantidades marcadas'}</h2>
 {ok&&<>{!detailed&&<><p className="easyText">{finish}</p><p>{why}</p></>}{detailed&&<div className="totals"><p>Ingresos menos salidas <strong>{money(m.flow)}</strong></p><p>Saldo final con dinero inicial <strong>{money(m.balance)}</strong></p></div>}<p id="debt-share">{detailed?share:simpleShare}</p>{other.minimum!==m.minimum&&<p>El orden importa. Si {payFirst?"recibes primero":"te cobran primero"}, el saldo mínimo sería {money(other.minimum)}.</p>}
 {detailed&&<><svg viewBox="0 0 474 170" aria-hidden="true"><defs><clipPath id="neg"><rect y={y(0)} width="474" height="150"/></clipPath></defs>
 <line x1="0" x2="474" y1={y(0)} y2={y(0)} stroke="#bcd5da" strokeDasharray="4 4"/>
 {['#87efcf','#ffc194'].map((color,i)=><path key={i} d={path} stroke={color} strokeWidth="4" fill="none" clipPath={i?'url(#neg)':undefined}/>)}
 {gap&&<circle cx={x(gap.day)} cy={y(gap.balance)} r="6" fill="#fff"/>}
 {[1,5,10,15,20,25,days].map(d=><text key={d} x={x(d)} y="164" fill="white" fontSize="17" textAnchor="middle">{d}</text>)}</svg>
 <div className="foot">Saldo por día · La línea punteada indica cero.</div></>}
 <p>Saldo más bajo del mes <strong>{money(m.minimum)}</strong></p>
 <Report title="presupuesto" file={'presupuesto_'+month} sections={!detailed?[
 ['Tu mes en pesos · '+month,[title,finish,why,simpleShare]],
 ['Fechas y pagos',m.rows.length?m.rows.map(t=>'Día '+t.day+' · '+t.label+' · '+money(t.amount)+' · Saldo '+money(t.balance)):['Sin movimientos.']],
 ['Cómo se calculó',['Empiezas con '+money(opening)+'. Reducción de ingresos del '+cut+' %. Si coinciden movimientos, primero van los '+(payFirst?'cargos.':'depósitos.'),'El ejemplo no incluye cargos únicos de las ofertas.']]
 ]:[
 ['Proyección mensual en MXN · '+month,[title, 'Ingresos menos salidas '+money(m.flow)+' · Saldo final '+money(m.balance),'Saldo mínimo '+money(m.minimum),share]],
 ['Datos del escenario',fields.map((f,i)=>f+' · '+money(values[i]))],
 ['Calendario',['Vencimiento el día '+Math.min(due,days)+(due>days?' (ajustado desde el '+due+')':'')+'. Reducción de ingresos del '+cut+' %.', payFirst?'Los cargos van antes que los depósitos del mismo día.':'Los depósitos van antes que los cargos del mismo día.']],
 ['Movimientos y saldos',m.rows.length?m.rows.map(t=>'Día '+t.day+' · '+t.label+' · '+money(t.amount)+' · Saldo '+money(t.balance)):['Sin movimientos.']],
 ['Supuestos',['Dos quincenas. Las fechas inexistentes pasan al último día. Los saldos negativos representan faltantes teóricos. La proyección no incluye cargos únicos de las ofertas.']]
 ]}/></>}
 </section>
 {ok&&<><article className="compare"><h2>¿Y si pagas el día {due===15?5:15}?</h2><p>{comparison.firstGap?'El primer faltante sería de '+money(-comparison.firstGap.balance)+' el día '+comparison.firstGap.day+'.':'Cubrirías el mes sin quedarte en negativo.'} El saldo final sería el mismo.</p><button onClick={()=>{move(due===15?5:15);backup(null)}}>Probar el día {due===15?5:15}</button></article>
 <article><h2>Tu mes paso a paso</h2><p>Empiezas con {money(opening)}.</p>
 <ol>{m.rows.map(r=><li key={r.label+r.day}><span>Día {r.day} · {r.label}</span> <b>{r.amount>0?'+':''}{money(r.amount)}</b><div className={r.balance<0?'error':''}>{r.balance<0?'Faltan '+money(-r.balance):'Saldo '+money(r.balance)}</div></li>)}</ol>
 <p>Ingresos menos gastos y pagos: {money(m.flow)}. Al sumar el dinero inicial, terminas con {money(m.balance)}.</p></article></>}
 <a href="#v0">Volver al presupuesto ↑</a></div></div>
 <Compare apply={value=>{backup([v,cut,due,month,payFirst]);set(v.map((x,i)=>i===3?value:x));document.getElementById('res')?.focus()}}/><footer>Simulación educativa en tu dispositivo. Cobras los días 15 y 30 en el orden que elijas. Dividimos tus gastos entre el 16 y el 31. Las deudas actuales vencen el 31. Si falta dinero, seguimos contando los pagos previstos. Al recargar se recupera el ejemplo.</footer></main></div></Reading.Provider>
}
createRoot(document.getElementById('root')!).render(<App/>)
