import test from 'node:test'
import assert from 'node:assert/strict'
import d from '../apps/web/temporal.json' with {type:'json'}
test('ENIGH y conciliación de gastos a precios comunes',()=>{
 assert.equal(d.years[0].means[0]*3,44166)
 assert.equal(Math.round(d.years[1].means[0]*3),47674)
 for(const years of [d.years,d.simple])for(const y of years){
  assert.ok(Math.abs(y.means[0]-y.means.slice(1).reduce((a,b)=>a+b))<.06)
  assert.equal(y.groups.reduce((n,g)=>n+g.n,y.zero),y.n)
  assert.ok(Math.abs(y.groups.reduce((n,g)=>n+g.share,0)-100)<.04)
  for(const g of y.groups){
   assert.ok(Math.abs(g.cells.reduce((n,c)=>n+c[2],0)-100)<.1)
   assert.ok(g.cells.every(([x,y])=>x>=6&&x<=16&&y>=7&&y<=17))
  }
 }
})
test('comparación de modelos y proyección común',()=>{
 assert.equal(d.best,d.ranks.indexOf(Math.min(...d.ranks))+2)
 assert.equal(d.best,2)
 assert.equal(d.scores.length,7)
 assert.equal(d.scores.toSorted((a,b)=>b[1]-a[1])[0][0],4)
 assert.ok(Math.abs(d.axes.reduce((s,[x,y])=>s+x*y,0))<.0001)
 for(const t of [...d.years,...d.simple]){
  assert.ok(t.validation[0]>0&&t.validation[0]<=1)
  assert.ok(t.validation[1]>0&&t.validation[1]<=100)
 }
})
