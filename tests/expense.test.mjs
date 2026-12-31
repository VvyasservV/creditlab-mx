import test from 'node:test'
import assert from 'node:assert/strict'
import d from '../apps/web/lab04.json' with {type:'json'}
test('comparación temporal de tres modelos con referencia constante',()=>{
 assert.equal(d.models.length,3)
 for(const m of d.models){
  assert.equal(m.n,91414)
  assert.ok(Math.abs(m.brier-d.reference-m.delta)<1e-10)
  assert.ok(m.contrast[1]<0&&m.gap>0)
  assert.ok(m.auc>.5&&m.auc<1)
  assert.equal(Object.entries(m.importance).sort((a,b)=>b[1]-a[1])[0][0],'Personas ocupadas')
 }
})
test('particiones de equidad y contrastes por diseño',()=>{
 for(const m of d.models)for(const [group,rows] of Object.entries(m.audit)){
  assert.equal(rows.reduce((n,r)=>n+r.n,0),d.test)
  const diff=rows.at(-1).gap-rows[0].gap
  assert.equal(diff,m.contrasts[group].delta)
  for(const r of rows){
   assert.ok(r.interval[0]<r.gap&&r.gap<r.interval[1])
   assert.ok(Math.abs(r.gap-r.predicted+r.observed)<1e-10)
  }
 }
})
