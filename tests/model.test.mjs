import test from 'node:test'
import assert from 'node:assert/strict'
import {project} from '../apps/web/model.ts'
const base=[1500000,1000000,100000,250000,0,0]
for(const [name,cut,expected] of [['base',0,150000],['10%',10,0],['20%',20,-150000]]) test(name,()=>assert.equal(project(base,cut,5).balance,expected))
test('due date changes liquidity but not flow',()=>{
 const early=project(base,0,5),later=project(base,0,15,false)
 assert.equal(early.minimum,-250000);assert.equal(later.minimum,0);assert.equal(early.flow,later.flow)
})
test('opening balance is not income',()=>assert.equal(project([...base.slice(0,4),250000,0],0,5).flow,150000))
test('emergency',()=>assert.equal(project([...base.slice(0,5),500000],0,5).balance,-350000))
test('odd cents',()=>assert.equal(project([101,51,0,0,0,0],0,1).balance,50))
import {quote} from '../apps/web/model.ts'
test('fixed payment comparison',()=>assert.deepEqual(quote(5000000,490000,12,0),{total:5880000,cost:880000}))
test('one-time fee',()=>assert.equal(quote(5000000,295000,24,10000).total,7090000))
test('reject fractional term',()=>assert.throws(()=>quote(100,10,1.5,0)))
test('same day order matters',()=>{
 const a=project(base,0,15,true),b=project(base,0,15,false)
 assert.equal(a.minimum,-250000);assert.equal(b.minimum,0);assert.equal(a.balance,b.balance)
})
test('P04 flow vs cumulative balance',()=>{
 const shock=project([...base.slice(0,5),500000],0,5)
 assert.equal(shock.balance+project(base,0,5).flow,-200000)
})
test('P08 included vs separate',()=>{
 assert.equal(quote(5000000,490000,12,0).total,5880000)
 assert.equal(quote(5000000,490000,12,60000).total,5940000)
})
test('half cent rounds up',()=>assert.equal(project([5,0,0,0,0,0],10,5).flow,5))

test('February and leap year',()=>{
 for(const days of [28,29,30,31]){
 const m=project(base,0,31,true,days)
 assert.equal(m.rows.find(r=>r.label==='Nuevo crédito').day,days)
 assert.equal(m.balance,150000)
 }
})
test('debits first by default',()=>assert.equal(project(base,0,15).minimum,-250000))
test('el título refleja el saldo mínimo del primer día en negativo',()=>{
 const result=project([950000,1000000,100000,0,30000,0],0,5)
 assert.equal(result.firstGap.balance,-120000)
 assert.equal(result.firstGap.day,31)
 for(const days of [28,29,30]){
  const short=project([1500000,1000000,100000,0,0,0],0,5,true,days)
  assert.equal(short.firstGap.balance,-350000)
  assert.equal(short.firstGap.day,days)
  assert.equal(short.balance,400000)
 }
})
test('P07 conserva el faltante y omite la proporción si no hay ingreso',()=>{
 const m=project([0,0,0,250000,0,0],0,5)
 assert.equal(m.debtShare,null)
 assert.equal(m.firstGap.balance,-250000)
})
test('la proporción incluye ambas deudas y solo el ingreso ajustado',()=>{
 assert.equal(project([100000,0,10000,10000,90000,0],20,5).debtShare,0.25)
})
