import {calendar,project,roundPercent} from './model.ts'

export const runs=10000
export const seed=20261230
export const defaults={
 loss:10, rise:5, delayChance:20, delayDays:3, emergencyChance:15, emergency:200000,
 priceBP:0, reserve:350000
}
export type Assumptions=typeof defaults
export type Budget={values:number[],cut:number,due:number,payFirst:boolean,days:number}

// Mulberry32 for repeatable paired comparisons. Draw count stays fixed per trial.
export function generator(initial=seed){
 let state=initial
 return ()=>{
  state=(state+0x6D2B79F5)>>>0
  let t=Math.imul(state^(state>>>15),state|1)
  t^=t+Math.imul(t^(t>>>7),t|61)
  return ((t^(t>>>14))>>>0)/4294967296
 }
}
export function simulate(b:Budget,a:Assumptions){
 const {values,cut,due,payFirst,days}=b
 const base=project(values,cut,due,payFirst,days)
 const limits={loss:100,rise:100,delayChance:100,delayDays:15,emergencyChance:100,
  emergency:99999999999,reserve:99999999999,priceBP:1000}
 for(const k of Object.keys(limits) as (keyof Assumptions)[]){
  if(!Number.isSafeInteger(a[k])||a[k]<(k==='priceBP'?-1000:0)||a[k]>limits[k])throw Error('Supuesto fuera del rango')
 }
 const [income,expenses,debt,payment,opening,shock]=values
 const net=roundPercent(income,100-cut)
 const adjusted=Math.round(expenses*(10000+a.priceBP)/10000)
 const random=generator()
 const delay=()=>{
  const occurs=random()*100<a.delayChance
  const length=Math.floor(random()*a.delayDays)+1
  return occurs && a.delayDays?length:0
 }
 const deficits:number[]=[]
 let gaps=0,coveredGaps=0,negative=0,late=0
 for(let i=0;i<runs;i++){
  const pay=Math.round(net*(1-random()*a.loss/100))
  const spend=Math.round(adjusted*(1+random()*a.rise/100))
  const delays=[delay(),delay()]
  const cost=random()*100<a.emergencyChance?a.emergency:0
  const day=1+Math.floor(random()*days)
  const m=calendar(pay,spend,debt,payment,opening,shock,due,payFirst,days,delays,cost,day)
  const gap=Math.max(0,-m.minimum)
  deficits.push(gap)
  if(gap>0)gaps++
  if(gap>a.reserve)coveredGaps++
  if(m.balance<0)negative++
  if((Math.min(30,days)+delays[1]>days && pay>0)||(15+delays[0]>days && pay>1))late++
 }
 deficits.sort((x,y)=>x-y)
 return {baseGap:Math.max(0,-base.minimum),gaps,coveredGaps,negative,late,adjusted,
  p50:deficits[runs/2-1],p90:deficits[runs*9/10-1],p95:deficits[runs*95/100-1]}
}
