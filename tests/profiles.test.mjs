import test from 'node:test'
import assert from 'node:assert/strict'
import p from '../apps/web/profiles.json' with {type:'json'}
import old from '../apps/web/households.json' with {type:'json'}
import {compare} from '../apps/web/match.ts'
const centers=p.groups.map(g=>g.center)
test('perfiles estables y nombres coherentes',()=>{
 assert.equal(p.groups.reduce((a,g)=>a+g.n,p.excluded),91414)
 assert.ok(p.stability.every(x=>x>.95))
 for(const [i,k] of [2,5,6,0].entries()){
  assert.equal(centers[i][k],Math.max(...centers.map(c=>c[k])))
  assert.ok(Math.abs(centers[i].reduce((a,b)=>a+b)-1)<.0001)
  assert.equal(compare(centers[i].map(x=>x*123),centers).first.i,i)
 }
})
test('medias de dominio e intervalos consistentes',()=>{
 for(const [k,r] of Object.entries(p.geo)){
  assert.equal(r.n,old[k].n)
  assert.ok(Math.abs(r.mean-old[k].stats[1][0]/100)<.011)
  assert.ok(r.low<r.mean&&r.mean<r.high)
 }
 for(const r of Object.values(p.homes)){
  assert.ok(Math.abs(r.mix.reduce((x,y)=>x+y)-100)<.03)
  assert.ok(r.per<=r.mean)
 }
 assert.equal(p.homes['1-0'].mean,p.homes['1-0'].per)
})
test('explicación y casos sin gasto',()=>{
 assert.equal(compare(Array(9).fill(0),centers),null)
 const r=compare([4000,500,2000,450,300,1200,600,700,250],centers)
 assert.ok(Math.abs(r.gains.reduce((a,v)=>a+v.gain,0)-(r.next.d-r.first.d))<1e-9)
})
