import test from 'node:test'
import assert from 'node:assert/strict'
import d from '../apps/web/lab05.json' with {type:'json'}
import old from '../apps/web/lab04.json' with {type:'json'}
test('agrupación y búsqueda reproducible',()=>{
 assert.equal(d.folds.reduce((a,b)=>a+b),old.train)
 assert.equal(d.units,10211)
 for(const m of d.models){
  assert.equal(m.grid.length,4)
  assert.equal(m.grid[m.best].score,Math.min(...m.grid.map(t=>t.score)))
  for(const t of m.grid)assert.equal(t.errors.length,5)
 }
})
test('comparación pareada contra el experimento anterior',()=>{
 d.models.forEach((m,i)=>{
  const [base,extended,cal]=m.results
  assert.ok(Math.abs(base.brier-old.models[i].brier)<1e-10)
  assert.ok(Math.abs(cal.auc-extended.auc)<1e-10)
  for(const r of m.results){
   assert.ok(Math.abs(r.brier-base.brier-r.delta)<1e-10)
   assert.ok(r.interval[0]<=r.delta&&r.delta<=r.interval[1])
   for(const [key,rows] of Object.entries(r.groups)){
    assert.ok(rows.every(t=>t.n>=100&&Math.abs(t.predicted-t.observed-t.gap)<1e-10))
    if(key!=='Estimación del modelo')assert.equal(rows.reduce((s,t)=>s+t.n,0),old.test)
   }
  }
 })
})
