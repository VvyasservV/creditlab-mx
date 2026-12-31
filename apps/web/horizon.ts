import {calendar,roundPercent} from './model.ts'
import {generator,runs,seed,type Budget,type Assumptions} from './monte.ts'

// INPC nacional mensual, diciembre 2025 a noviembre 2026, centésimas de punto.
export const historyBP=[28,38,50,86,20,-21,-27,3,20,42,65,78]
export const factors=['Menor ingreso','Gastos más altos','Cobros tardíos','Gasto extra','Cambio de precios']
export function* batches(b:Budget,a:Assumptions,start:string,length:number,historical:boolean,n=runs){
 const [year,month]=start.split('-').map(Number)
 const dates=Array.from({length},(_,i)=>new Date(year,month+i,0))
 const [income,expenses,debt,payment,opening,shock]=b.values
 const net=roundPercent(income,100-b.cut)
 const series=dates.map(date=>({date,gaps:0,negative:0,ever:0,protectedGaps:0}))
 const totals=Array(6).fill(0)
 const streams=dates.map((_,i)=>generator(seed+i)),prices=dates.map((_,i)=>generator(seed+100+i))
 for(let i=0;i<n;i++){
  if(i%250===0)yield i
  const states=totals.map(()=>({balance:opening,carry:0,day:1,early:0,earlyDay:1,low:opening}))
  let index=1
  for(const [j,row] of series.entries()){
   const random=streams[j]
   const days=row.date.getDate()
   const pay=Math.round(net*(1-random()*a.loss/100))
   const rise=1+random()*a.rise/100
   const delays=[0,1].map(()=>{
    const hit=random()*100<a.delayChance, size=1+Math.floor(random()*a.delayDays)
    return hit&&a.delayDays?size:0
   })
   const extra=random()*100<a.emergencyChance?a.emergency:0
   const day=1+Math.floor(random()*days)
   if(historical)index*=1+historyBP[Math.floor(prices[j]()*12)]/10000
   else index=1+a.priceBP/10000
   for(const [k,s] of states.entries()){
    const wages=k===1?net:pay, lag=k===3?[0,0]:delays
    const spend=Math.round(Math.round(expenses*(k===5?1:index))*(k===2?1:rise))
    const m=calendar(wages,spend,debt,payment,s.balance,j?0:shock,b.due,b.payFirst,days,lag,k===4?0:extra,day,s.carry,s.day,s.early,s.earlyDay)
    s.balance=m.balance
    s.low=Math.min(s.low,m.minimum)
    s.day=Math.min(30,days)+lag[1]-days
    s.carry=s.day>0?Math.ceil(wages/2):0
    // La primera quincena también puede cruzar febrero con retrasos de 14 o 15 días.
    const first=15+lag[0]-days
    s.earlyDay=first; s.early=first>0?Math.floor(wages/2):0
    if(!k){
     if(m.minimum<0)row.gaps++
     if(m.balance<0)row.negative++
     if(s.low<0)row.ever++
     if(s.low+a.reserve<0)row.protectedGaps++
    }
   }
  }
  states.forEach((s,k)=>totals[k]+=Math.max(0,-s.low))
 }
 return {series,mean:Math.round(totals[0]/n),effects:factors.map((label,i)=>({label,value:Math.round((totals[0]-totals[i+1])/n)})).sort((a,b)=>b.value-a.value)}
}
export function horizon(...args:Parameters<typeof batches>){
 const job=batches(...args)
 while(true){
  const step=job.next()
  if(step.done)return step.value
 }
}
