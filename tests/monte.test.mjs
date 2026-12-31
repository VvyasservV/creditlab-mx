import test from 'node:test'
import assert from 'node:assert/strict'
import {calendar,project} from '../apps/web/model.ts'
import {defaults,simulate,runs} from '../apps/web/monte.ts'
const b={values:[1500000,1000000,100000,250000,0,0],cut:0,due:5,payFirst:true,days:31}
const zero={...defaults,loss:0,rise:0,delayChance:0,emergencyChance:0,reserve:0}
test('sin perturbaciones se replica el calendario y sus reglas de coincidencia',()=>{
 for(const days of [28,29,30,31])for(const payFirst of [true,false]){
  const s=simulate({...b,days,payFirst,due:15,cut:10},zero)
  assert.equal(s.p95,Math.max(0,-project(b.values,10,15,payFirst,days).minimum))
  assert.equal(s.gaps,s.coveredGaps)
 }
})
test('un retraso real no se adelanta al cierre de febrero',()=>{
 const m=calendar(10001,0,0,0,0,0,5,true,28,[1,1])
 assert.equal(m.balance,5000)
 assert.equal(m.rows[0].day,16)
 const s=simulate({...b,days:28},{...zero,delayChance:100,delayDays:1})
 assert.equal(s.late,runs)
 assert.equal(s.negative,runs)
})
test('un saldo de cero es suficiente, los gastos adicionales se suman al previsto',()=>{
 const input={...b,values:[0,0,0,0,101,100]}
 const s=simulate(input,{...zero,emergencyChance:100,emergency:2,reserve:1})
 assert.equal(s.gaps,runs)
 assert.equal(s.p50,1)
 assert.equal(s.coveredGaps,0)
 assert.equal(simulate(input,{...zero,emergencyChance:100,emergency:1}).gaps,0)
})
test('mismos sorteos, reserva adicional y percentiles ordenados',()=>{
 const s=simulate(b,defaults)
 assert.deepEqual(s,simulate(b,defaults))
 assert.ok(s.negative<=s.gaps && s.coveredGaps<=s.gaps)
 assert.ok(s.p50<=s.p90 && s.p90<=s.p95)
 assert.ok(simulate(b,{...defaults,reserve:s.p95}).coveredGaps<=500)
 assert.throws(()=>simulate(b,{...defaults,loss:101}))
})
test('el aumento opcional se aplica solo a gastos y una vez',()=>{
 assert.equal(simulate(b,{...zero,priceBP:78}).adjusted,1007800)
 assert.equal(simulate(b,zero).adjusted,1000000)
})
import {horizon,historyBP} from '../apps/web/horizon.ts'
test('primer mes idéntico y reserva sin duplicación',()=>{
 const a=simulate(b,defaults),r=horizon(b,defaults,'2027-01',3,false)
 assert.deepEqual([r.series[0].gaps,r.series[0].negative,r.series[0].protectedGaps],[a.gaps,a.negative,a.coveredGaps])
 assert.ok(r.series.every((v,i)=>v.protectedGaps<=v.ever&&(!i||v.ever>=r.series[i-1].ever)))
})
test('febrero bisiesto y depósitos arrastrados',()=>{
 const x={...b,values:[10000,0,0,0,0,9000]}
 const r=horizon(x,{...zero,delayChance:100,delayDays:1},'2028-02',3,false,100)
 assert.equal(r.series[0].date.getDate(),29)
 assert.deepEqual(r.series.map(v=>v.negative),[100,0,0])
 assert.equal(r.mean,4000)
})
test('doce meses con déficit fijo y reserva única',()=>{
 const r=horizon({...b,values:[0,100,0,0,0,0]},{...zero,reserve:300},'2026-12',12,false,50)
 assert.equal(r.mean,1200)
 assert.deepEqual(r.series.map(v=>v.protectedGaps),[0,0,0,...Array(9).fill(50)])
 assert.ok(r.effects.every(v=>v.value===0))
})
test('INPC compuesto y reproducción',()=>{
 assert.ok(Math.abs(historyBP.reduce((x,v)=>x*(1+v/10000),1)-1.0388)<.0005)
 const run=()=>horizon(b,defaults,'2027-01',6,true,100)
 assert.deepEqual(run(),run())
})
test('contra probabilidad exacta de al menos una emergencia, sin otros movimientos',()=>{
 const r=horizon({...b,values:[0,0,0,0,0,0]},{...zero,emergencyChance:20,emergency:100},'2027-01',12,false)
 r.series.forEach((v,i)=>{
  const p=1-.8**(i+1)
  assert.ok(Math.abs(v.ever/runs-p)<4*Math.sqrt(p*(1-p)/runs))
 })
})
test('los primeros meses no cambian con el horizonte',()=>{
 const run=m=>horizon(b,defaults,'2027-01',m,true,400).series.slice(0,3)
 assert.deepEqual(run(3),run(12))
})
