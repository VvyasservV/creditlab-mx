import test from 'node:test'
import assert from 'node:assert/strict'
import d from '../apps/web/lab06.json' with {type:'json'}
import previous from '../apps/web/lab05.json' with {type:'json'}
test('mismos hogares y selección exclusivamente por 2022',()=>{
 assert.equal(d.test,previous.observed)
 assert.deepEqual(d.models.map(m=>m.name),['XGBoost','LightGBM','CatBoost'])
 for(const m of d.models){
  assert.equal(m.grid.length,4)
  assert.equal(m.grid[m.best].score,Math.min(...m.grid.map(c=>c.score)))
  for(const c of m.grid)assert.equal(c.folds.length,5)
  assert.ok(m.interval[0]<m.brier&&m.brier<m.interval[1])
  for(const n of [m.brier,m.auc,m.ap,m.predicted])assert.ok(n>=0&&n<=1)
 }
})
test('las distribuciones ponderadas y la distancia coinciden',()=>{
 assert.equal(d.drift.length,8)
 for(const {bins,tv} of d.drift){
  for(const j of [1,2])assert.ok(Math.abs(bins.reduce((a,v)=>a+v[j],0)-1)<1e-9)
  assert.ok(Math.abs(tv-bins.reduce((s,[,a,b])=>s+Math.abs(a-b)/2,0))<1e-10)
 }
})
